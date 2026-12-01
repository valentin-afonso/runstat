/**
 * Minimal FIT decoder (D-027, architecture/overview.md §5.4).
 *
 * One forward pass over the bytes. Only the messages the app uses are decoded: file_id (0),
 * session (18), lap (19), record (20), workout (26), workout_step (27) and the undocumented
 * message 140 (VO2max, H-04). Every other message is skipped in O(1), developer fields included.
 *
 * Budget: < 3 ms of CPU for one hour of running, to fit the 10 ms of Workers Free (H-05). A Worker
 * isolate decodes a file or two in its lifetime, so this code mostly runs cold: in V8's
 * interpreter until the optimizing tier (Maglev) takes over the main loop by on-stack replacement,
 * part-way through the file. What counts is the work done per message before that, hence:
 * - no closures in the main loop (its locals stay in registers);
 * - skipped messages cost a header, a size and, when they have one, a lazy note of where their
 *   timestamp is (read only if a record or a compressed header needs it);
 * - records are read by a small function, through a layout compiled once per definition for the
 *   profile's base types; small and hot, it is optimized long before the main loop. Records whose
 *   fields deviate from the profile fall back to a generic read plan;
 * - one buffer for all the record columns, never pre-filled;
 * - session, lap and other object messages only read the fields the app uses.
 * Measurements: open-questions.md, H-05.
 *
 * Correctness oracle: `@garmin/fitsdk` (test dependency only), see decoder.test.ts.
 */
import { fitCrc16 } from '#/domain/fit/crc'
import {
  FILE_ID_FIELD,
  FIT_EPOCH_OFFSET_S,
  LAP_FIELD,
  MESG,
  MESSAGE_INDEX_FIELD,
  RECORD_FIELD,
  SESSION_FIELD,
  TIMESTAMP_FIELD,
  WORKOUT_FIELD,
  WORKOUT_STEP_FIELD,
} from '#/domain/fit/profile'
import {
  type FitActivity,
  type FitDecodeOptions,
  type FitFileId,
  type FitLap,
  type FitMessage140,
  type FitRecords,
  type FitSession,
  type FitValue,
  type FitWorkout,
  type FitWorkoutStep,
  NO_POSITION,
} from '#/domain/fit/types'

export class FitDecodeError extends Error {
  override name = 'FitDecodeError'
}

/** Size in bytes of each FIT base type, indexed by base type number (low 5 bits). */
const BASE_TYPE_SIZE = [1, 1, 1, 2, 2, 4, 4, 1, 4, 8, 1, 2, 4, 1, 8, 8, 8]
const BASE_TYPE_STRING = 7
const BASE_TYPE_UINT8 = 2
const BASE_TYPE_UINT16 = 4
const BASE_TYPE_SINT32 = 5
const BASE_TYPE_UINT32 = 6
/** Value of a missing sample in the float columns. */
const MISSING = Number.NaN

enum Kind {
  Skip,
  Record,
  Session,
  Lap,
  FileId,
  Workout,
  WorkoutStep,
  Message140,
}

const KIND_BY_GLOBAL = new Map<number, Kind>([
  [MESG.RECORD, Kind.Record],
  [MESG.SESSION, Kind.Session],
  [MESG.LAP, Kind.Lap],
  [MESG.FILE_ID, Kind.FileId],
  [MESG.WORKOUT, Kind.Workout],
  [MESG.WORKOUT_STEP, Kind.WorkoutStep],
  [MESG.UNDOCUMENTED_140, Kind.Message140],
])

/**
 * Fields read from the messages decoded into objects, by kind (null: every field, for the raw
 * discovery of message 140). A lap carries ~90 fields and a session ~120: reading only these keeps
 * their cost negligible.
 */
const WANTED_FIELDS: Partial<Record<Kind, ReadonlySet<number> | null>> = {
  [Kind.Session]: new Set([...Object.values(SESSION_FIELD), TIMESTAMP_FIELD]),
  [Kind.Lap]: new Set([...Object.values(LAP_FIELD), TIMESTAMP_FIELD, MESSAGE_INDEX_FIELD]),
  [Kind.FileId]: new Set(Object.values(FILE_ID_FIELD)),
  [Kind.Workout]: new Set(Object.values(WORKOUT_FIELD)),
  [Kind.WorkoutStep]: new Set([...Object.values(WORKOUT_STEP_FIELD), MESSAGE_INDEX_FIELD]),
  [Kind.Message140]: null,
}

/** Record columns targeted by the generic read plan. */
enum Column {
  Latitude,
  Longitude,
  Altitude,
  HeartRate,
  Cadence,
  FractionalCadence,
  Distance,
  Speed,
}

interface FieldDefinition {
  num: number
  offset: number
  size: number
  baseType: number
}

/**
 * Byte offsets of the record fields read by the fast path (-1 when absent), for a definition whose
 * fields all have the profile's base type and size. `altitude` / `speed` point to the enhanced
 * field when present; `wideAltitude` / `wideSpeed` say whether that field is a uint32 (enhanced)
 * or a uint16.
 */
interface RecordLayout {
  latitude: number
  longitude: number
  altitude: number
  wideAltitude: boolean
  heartRate: number
  cadence: number
  fractionalCadence: number
  distance: number
  speed: number
  wideSpeed: boolean
}

interface MessageDefinition {
  global: number
  kind: Kind
  littleEndian: boolean
  /** Total size of a data message body, developer fields included. */
  size: number
  /** Byte offset of field 253 (uint32 timestamp) in the body, or -1. */
  timestampOffset: number
  /** Fields to decode for the kinds decoded into objects (empty for records and skipped ones). */
  fields: FieldDefinition[]
  /** Records: fast-path layout, or null when the generic plan is needed. */
  recordLayout: RecordLayout | null
  /** Records whose layout is null: flat triplets [column, offset, baseType]. */
  recordPlan: Int32Array | null
}

/** Base type and size the profile gives to each record field read by the fast path. */
const RECORD_FIELD_TYPE = new Map<number, [baseType: number, size: number]>([
  [RECORD_FIELD.positionLat, [BASE_TYPE_SINT32, 4]],
  [RECORD_FIELD.positionLong, [BASE_TYPE_SINT32, 4]],
  [RECORD_FIELD.altitude, [BASE_TYPE_UINT16, 2]],
  [RECORD_FIELD.enhancedAltitude, [BASE_TYPE_UINT32, 4]],
  [RECORD_FIELD.heartRate, [BASE_TYPE_UINT8, 1]],
  [RECORD_FIELD.cadence, [BASE_TYPE_UINT8, 1]],
  [RECORD_FIELD.fractionalCadence, [BASE_TYPE_UINT8, 1]],
  [RECORD_FIELD.distance, [BASE_TYPE_UINT32, 4]],
  [RECORD_FIELD.speed, [BASE_TYPE_UINT16, 2]],
  [RECORD_FIELD.enhancedSpeed, [BASE_TYPE_UINT32, 4]],
])

/** Returns the fast-path layout, or null if a field deviates from the profile (or is repeated). */
function compileRecordLayout(fields: FieldDefinition[]): RecordLayout | null {
  const offsets = new Map<number, number>()
  for (const field of fields) {
    const expected = RECORD_FIELD_TYPE.get(field.num)
    if (expected === undefined) continue
    if (field.baseType !== expected[0] || field.size !== expected[1]) return null
    if (offsets.has(field.num)) return null
    offsets.set(field.num, field.offset)
  }
  const at = (num: number) => offsets.get(num) ?? -1
  const enhancedAltitude = at(RECORD_FIELD.enhancedAltitude)
  const enhancedSpeed = at(RECORD_FIELD.enhancedSpeed)
  return {
    latitude: at(RECORD_FIELD.positionLat),
    longitude: at(RECORD_FIELD.positionLong),
    altitude: enhancedAltitude >= 0 ? enhancedAltitude : at(RECORD_FIELD.altitude),
    wideAltitude: enhancedAltitude >= 0,
    heartRate: at(RECORD_FIELD.heartRate),
    cadence: at(RECORD_FIELD.cadence),
    fractionalCadence: at(RECORD_FIELD.fractionalCadence),
    distance: at(RECORD_FIELD.distance),
    speed: enhancedSpeed >= 0 ? enhancedSpeed : at(RECORD_FIELD.speed),
    wideSpeed: enhancedSpeed >= 0,
  }
}

function compileRecordPlan(fields: FieldDefinition[]): Int32Array {
  const has = (num: number) => fields.some((f) => f.num === num)
  const preferEnhancedSpeed = has(RECORD_FIELD.enhancedSpeed)
  const preferEnhancedAltitude = has(RECORD_FIELD.enhancedAltitude)
  const plan: number[] = []
  for (const field of fields) {
    // A plan entry is only valid for a scalar of the expected width.
    if (field.size !== BASE_TYPE_SIZE[field.baseType]) continue
    let column: Column | -1 = -1
    switch (field.num) {
      case RECORD_FIELD.positionLat:
        column = Column.Latitude
        break
      case RECORD_FIELD.positionLong:
        column = Column.Longitude
        break
      case RECORD_FIELD.altitude:
        column = preferEnhancedAltitude ? -1 : Column.Altitude
        break
      case RECORD_FIELD.enhancedAltitude:
        column = Column.Altitude
        break
      case RECORD_FIELD.heartRate:
        column = Column.HeartRate
        break
      case RECORD_FIELD.cadence:
        column = Column.Cadence
        break
      case RECORD_FIELD.fractionalCadence:
        column = Column.FractionalCadence
        break
      case RECORD_FIELD.distance:
        column = Column.Distance
        break
      case RECORD_FIELD.speed:
        column = preferEnhancedSpeed ? -1 : Column.Speed
        break
      case RECORD_FIELD.enhancedSpeed:
        column = Column.Speed
        break
    }
    if (column !== -1) plan.push(column, field.offset, field.baseType)
  }
  return Int32Array.from(plan)
}

/** Reads a scalar; returns NaN for the base type's invalid value (and for non-numeric types). */
function readNumber(view: DataView, pos: number, baseType: number, le: boolean): number {
  switch (baseType) {
    case 0: // enum
    case 2: // uint8
    case 13: {
      // byte
      const v = view.getUint8(pos)
      return v === 0xff ? Number.NaN : v
    }
    case 1: {
      const v = view.getInt8(pos)
      return v === 0x7f ? Number.NaN : v
    }
    case 10: {
      // uint8z
      const v = view.getUint8(pos)
      return v === 0 ? Number.NaN : v
    }
    case 3: {
      const v = view.getInt16(pos, le)
      return v === 0x7fff ? Number.NaN : v
    }
    case 4: {
      const v = view.getUint16(pos, le)
      return v === 0xffff ? Number.NaN : v
    }
    case 11: {
      // uint16z
      const v = view.getUint16(pos, le)
      return v === 0 ? Number.NaN : v
    }
    case 5: {
      const v = view.getInt32(pos, le)
      return v === 0x7fffffff ? Number.NaN : v
    }
    case 6: {
      const v = view.getUint32(pos, le)
      return v === 0xffffffff ? Number.NaN : v
    }
    case 12: {
      // uint32z
      const v = view.getUint32(pos, le)
      return v === 0 ? Number.NaN : v
    }
    case 8: // float32: the invalid pattern (all ones) reads as NaN
      return view.getFloat32(pos, le)
    case 9:
      return view.getFloat64(pos, le)
    default:
      // strings and 64-bit integers are never needed as numbers here
      return Number.NaN
  }
}

const textDecoder = new TextDecoder()

function readFieldValue(
  bytes: Uint8Array,
  view: DataView,
  pos: number,
  field: FieldDefinition,
  le: boolean,
): FitValue | undefined {
  if (field.baseType === BASE_TYPE_STRING) {
    let end = pos
    const limit = pos + field.size
    while (end < limit && bytes[end] !== 0) end++
    return end > pos ? textDecoder.decode(bytes.subarray(pos, end)) : undefined
  }
  const width = BASE_TYPE_SIZE[field.baseType]
  if (width === undefined || width === 8 || field.size % width !== 0) return undefined
  if (field.size === width) {
    const value = readNumber(view, pos, field.baseType, le)
    return Number.isNaN(value) ? undefined : value
  }
  const values: number[] = []
  for (let at = pos; at < pos + field.size; at += width) {
    values.push(readNumber(view, at, field.baseType, le))
  }
  return values.every(Number.isNaN) ? undefined : values
}

type FieldMap = Map<number, FitValue>

function readFields(
  bytes: Uint8Array,
  view: DataView,
  definition: MessageDefinition,
  pos: number,
): FieldMap {
  const map: FieldMap = new Map()
  for (const field of definition.fields) {
    const value = readFieldValue(bytes, view, pos + field.offset, field, definition.littleEndian)
    if (value !== undefined) map.set(field.num, value)
  }
  return map
}

function numberField(fields: FieldMap, num: number, scale = 1, offset = 0): number | undefined {
  const value = fields.get(num)
  return typeof value === 'number' ? value / scale - offset : undefined
}

function timeField(fields: FieldMap, num: number): number | undefined {
  const value = numberField(fields, num)
  return value === undefined ? undefined : value + FIT_EPOCH_OFFSET_S
}

function stringField(fields: FieldMap, num: number): string | undefined {
  const value = fields.get(num)
  return typeof value === 'string' ? value : undefined
}

/** Integer cadence + optional fractional_cadence (1/128 rpm). */
function cadenceField(fields: FieldMap, num: number, fractionalNum: number): number | undefined {
  const whole = numberField(fields, num)
  if (whole === undefined) return undefined
  return whole + (numberField(fields, fractionalNum, 128) ?? 0)
}

/** Drops undefined values so results compare cleanly and serialize compactly. */
function compact<T extends object>(value: T): T {
  for (const key of Object.keys(value) as (keyof T)[]) {
    if (value[key] === undefined) delete value[key]
  }
  return value
}

function toSession(f: FieldMap): FitSession {
  const S = SESSION_FIELD
  return compact({
    startTime: timeField(f, S.startTime),
    endTime: timeField(f, TIMESTAMP_FIELD),
    sport: numberField(f, S.sport),
    subSport: numberField(f, S.subSport),
    totalElapsedTime: numberField(f, S.totalElapsedTime, 1000),
    totalTimerTime: numberField(f, S.totalTimerTime, 1000),
    totalDistance: numberField(f, S.totalDistance, 100),
    avgSpeed: numberField(f, S.enhancedAvgSpeed, 1000) ?? numberField(f, S.avgSpeed, 1000),
    maxSpeed: numberField(f, S.enhancedMaxSpeed, 1000) ?? numberField(f, S.maxSpeed, 1000),
    avgHeartRate: numberField(f, S.avgHeartRate),
    maxHeartRate: numberField(f, S.maxHeartRate),
    avgCadence: cadenceField(f, S.avgCadence, S.avgFractionalCadence),
    maxCadence: numberField(f, S.maxCadence),
    totalAscent: numberField(f, S.totalAscent),
    totalDescent: numberField(f, S.totalDescent),
    totalTrainingEffect: numberField(f, S.totalTrainingEffect, 10),
    totalAnaerobicTrainingEffect: numberField(f, S.totalAnaerobicTrainingEffect, 10),
    numLaps: numberField(f, S.numLaps),
    totalCycles: numberField(f, S.totalCycles),
  })
}

function toLap(f: FieldMap): FitLap {
  const L = LAP_FIELD
  return compact({
    index: numberField(f, MESSAGE_INDEX_FIELD),
    startTime: timeField(f, L.startTime),
    endTime: timeField(f, TIMESTAMP_FIELD),
    totalElapsedTime: numberField(f, L.totalElapsedTime, 1000),
    totalTimerTime: numberField(f, L.totalTimerTime, 1000),
    totalDistance: numberField(f, L.totalDistance, 100),
    avgSpeed: numberField(f, L.enhancedAvgSpeed, 1000) ?? numberField(f, L.avgSpeed, 1000),
    maxSpeed: numberField(f, L.enhancedMaxSpeed, 1000) ?? numberField(f, L.maxSpeed, 1000),
    avgHeartRate: numberField(f, L.avgHeartRate),
    maxHeartRate: numberField(f, L.maxHeartRate),
    avgCadence: cadenceField(f, L.avgCadence, L.avgFractionalCadence),
    maxCadence: numberField(f, L.maxCadence),
    totalAscent: numberField(f, L.totalAscent),
    totalDescent: numberField(f, L.totalDescent),
    intensity: numberField(f, L.intensity),
    lapTrigger: numberField(f, L.lapTrigger),
    workoutStepIndex: numberField(f, L.wktStepIndex),
  })
}

function toFileId(f: FieldMap): FitFileId {
  // The device serial number (field 3) is deliberately not kept: it identifies the owner's watch.
  return compact({
    type: numberField(f, FILE_ID_FIELD.type),
    manufacturer: numberField(f, FILE_ID_FIELD.manufacturer),
    product: numberField(f, FILE_ID_FIELD.product),
    timeCreated: timeField(f, FILE_ID_FIELD.timeCreated),
  })
}

function toWorkout(f: FieldMap): FitWorkout {
  return compact({
    name: stringField(f, WORKOUT_FIELD.name),
    sport: numberField(f, WORKOUT_FIELD.sport),
    subSport: numberField(f, WORKOUT_FIELD.subSport),
    numValidSteps: numberField(f, WORKOUT_FIELD.numValidSteps),
  })
}

function toWorkoutStep(f: FieldMap): FitWorkoutStep {
  const W = WORKOUT_STEP_FIELD
  return compact({
    index: numberField(f, MESSAGE_INDEX_FIELD),
    name: stringField(f, W.name),
    durationType: numberField(f, W.durationType),
    durationValue: numberField(f, W.durationValue),
    targetType: numberField(f, W.targetType),
    targetValue: numberField(f, W.targetValue),
    customTargetValueLow: numberField(f, W.customTargetValueLow),
    customTargetValueHigh: numberField(f, W.customTargetValueHigh),
    intensity: numberField(f, W.intensity),
  })
}

function toMessage140(f: FieldMap): FitMessage140 {
  const maxMet = numberField(f, 7)
  return compact({
    fields: Object.fromEntries(f),
    vo2maxCandidate: maxMet === undefined ? undefined : (maxMet / 65536) * 3.5,
  })
}

/** The messages decoded into objects (everything but records). */
interface ObjectMessages {
  sessions: FitSession[]
  laps: FitLap[]
  workoutSteps: FitWorkoutStep[]
  message140: FitMessage140[]
  fileId?: FitFileId
  workout?: FitWorkout
}

function decodeObjectMessage(
  out: ObjectMessages,
  bytes: Uint8Array,
  view: DataView,
  definition: MessageDefinition,
  pos: number,
): void {
  switch (definition.kind) {
    case Kind.Session:
      out.sessions.push(toSession(readFields(bytes, view, definition, pos)))
      return
    case Kind.Lap:
      out.laps.push(toLap(readFields(bytes, view, definition, pos)))
      return
    case Kind.FileId:
      out.fileId ??= toFileId(readFields(bytes, view, definition, pos))
      return
    case Kind.Workout:
      out.workout ??= toWorkout(readFields(bytes, view, definition, pos))
      return
    case Kind.WorkoutStep:
      out.workoutSteps.push(toWorkoutStep(readFields(bytes, view, definition, pos)))
      return
    case Kind.Message140:
      out.message140.push(toMessage140(readFields(bytes, view, definition, pos)))
      return
  }
}

/** Bytes of one row across all columns (one float64, six 32-bit columns, one uint8). */
const ROW_BYTES = 8 + 6 * 4 + 1

/**
 * Record columns carved out of a single ArrayBuffer (one allocation instead of eight). Rows are
 * not pre-filled: every row written gets a value or a "missing" sentinel in every column.
 */
class RecordColumns {
  capacity = 0
  distance = new Float64Array(0)
  timestamp = new Uint32Array(0)
  speed = new Float32Array(0)
  cadence = new Float32Array(0)
  altitude = new Float32Array(0)
  latitude = new Int32Array(0)
  longitude = new Int32Array(0)
  heartRate = new Uint8Array(0)

  constructor(capacity: number) {
    this.allocate(capacity)
  }

  private allocate(capacity: number): void {
    const buffer = new ArrayBuffer(capacity * ROW_BYTES)
    // float64 first, so every column stays aligned on its element size.
    this.distance = new Float64Array(buffer, 0, capacity)
    let at = 8 * capacity
    const next32 = () => {
      const offset = at
      at += 4 * capacity
      return offset
    }
    this.timestamp = new Uint32Array(buffer, next32(), capacity)
    this.speed = new Float32Array(buffer, next32(), capacity)
    this.cadence = new Float32Array(buffer, next32(), capacity)
    this.altitude = new Float32Array(buffer, next32(), capacity)
    this.latitude = new Int32Array(buffer, next32(), capacity)
    this.longitude = new Int32Array(buffer, next32(), capacity)
    this.heartRate = new Uint8Array(buffer, at, capacity)
    this.capacity = capacity
  }

  /** Doubles the capacity, keeping the first `rows` rows; the caller reloads the columns. */
  grow(rows: number): void {
    const old = this.finish(rows)
    this.allocate(this.capacity * 2)
    this.distance.set(old.distance)
    this.timestamp.set(old.timestamp)
    this.speed.set(old.speed)
    this.cadence.set(old.cadence)
    this.altitude.set(old.altitude)
    this.latitude.set(old.latitude)
    this.longitude.set(old.longitude)
    this.heartRate.set(old.heartRate)
  }

  /** Marks every value of a row as missing (generic read path). */
  clearRow(row: number): void {
    this.distance[row] = Number.NaN
    this.speed[row] = Number.NaN
    this.cadence[row] = Number.NaN
    this.altitude[row] = Number.NaN
    this.latitude[row] = NO_POSITION
    this.longitude[row] = NO_POSITION
    this.heartRate[row] = 0
  }

  /** Views trimmed to `length` (no copy; they share one buffer). */
  finish(length: number): FitRecords {
    return {
      length,
      timestamp: this.timestamp.subarray(0, length),
      distance: this.distance.subarray(0, length),
      speed: this.speed.subarray(0, length),
      heartRate: this.heartRate.subarray(0, length),
      cadence: this.cadence.subarray(0, length),
      altitude: this.altitude.subarray(0, length),
      latitude: this.latitude.subarray(0, length),
      longitude: this.longitude.subarray(0, length),
    }
  }
}

/** Generic record read, for definitions whose fields deviate from the profile's types. */
function readRecordWithPlan(
  columns: RecordColumns,
  row: number,
  view: DataView,
  pos: number,
  plan: Int32Array,
  le: boolean,
): void {
  columns.clearRow(row)
  let cadence = Number.NaN
  let fraction = 0
  for (let k = 0; k < plan.length; k += 3) {
    const value = readNumber(view, pos + (plan[k + 1] as number), plan[k + 2] as number, le)
    if (Number.isNaN(value)) continue // FIT invalid value
    switch (plan[k] as Column) {
      case Column.Latitude:
        columns.latitude[row] = value
        break
      case Column.Longitude:
        columns.longitude[row] = value
        break
      case Column.Altitude:
        columns.altitude[row] = value / 5 - 500
        break
      case Column.HeartRate:
        columns.heartRate[row] = value
        break
      case Column.Cadence:
        cadence = value
        break
      case Column.FractionalCadence:
        fraction = value / 128
        break
      case Column.Distance:
        columns.distance[row] = value / 100
        break
      case Column.Speed:
        columns.speed[row] = value / 1000
        break
    }
  }
  if (!Number.isNaN(cadence)) columns.cadence[row] = cadence + fraction
}

/** Fast record read: every field has the profile's type, at the offsets of `layout`. */
function readRecord(
  columns: RecordColumns,
  row: number,
  view: DataView,
  bytes: Uint8Array,
  pos: number,
  layout: RecordLayout,
  le: boolean,
): void {
  // Rows are not pre-filled: every column gets a value or its "missing" sentinel, except heart
  // rate whose sentinel (0) is already there. The sint32 invalid value is the NO_POSITION
  // sentinel itself, so positions are stored as read.
  let at = layout.latitude
  columns.latitude[row] = at < 0 ? NO_POSITION : view.getInt32(pos + at, le)
  at = layout.longitude
  columns.longitude[row] = at < 0 ? NO_POSITION : view.getInt32(pos + at, le)
  at = layout.distance
  let value = at < 0 ? 0xffffffff : view.getUint32(pos + at, le)
  columns.distance[row] = value === 0xffffffff ? MISSING : value / 100
  at = layout.speed
  if (layout.wideSpeed) {
    value = view.getUint32(pos + at, le)
    columns.speed[row] = value === 0xffffffff ? MISSING : value / 1000
  } else {
    value = at < 0 ? 0xffff : view.getUint16(pos + at, le)
    columns.speed[row] = value === 0xffff ? MISSING : value / 1000
  }
  at = layout.altitude
  if (layout.wideAltitude) {
    value = view.getUint32(pos + at, le)
    columns.altitude[row] = value === 0xffffffff ? MISSING : value / 5 - 500
  } else {
    value = at < 0 ? 0xffff : view.getUint16(pos + at, le)
    columns.altitude[row] = value === 0xffff ? MISSING : value / 5 - 500
  }
  at = layout.heartRate
  if (at >= 0) {
    value = bytes[pos + at] as number
    if (value !== 0xff) columns.heartRate[row] = value
  }
  at = layout.cadence
  value = at < 0 ? 0xff : (bytes[pos + at] as number)
  if (value === 0xff) {
    columns.cadence[row] = MISSING
  } else {
    at = layout.fractionalCadence
    const fraction = at < 0 ? 0xff : (bytes[pos + at] as number)
    columns.cadence[row] = fraction === 0xff ? value : value + fraction / 128
  }
}

/** Parses a definition message body starting at `pos` (after the header byte). */
function parseDefinition(
  bytes: Uint8Array,
  view: DataView,
  pos: number,
  dataEnd: number,
  hasDeveloperFields: boolean,
): { definition: MessageDefinition; end: number } | null {
  if (pos + 5 > dataEnd) return null
  const littleEndian = bytes[pos + 1] === 0
  const global = view.getUint16(pos + 2, littleEndian)
  const fieldCount = bytes[pos + 4] as number
  pos += 5
  if (pos + fieldCount * 3 > dataEnd) return null
  const kind = KIND_BY_GLOBAL.get(global) ?? Kind.Skip
  const fields: FieldDefinition[] = []
  let size = 0
  let timestampOffset = -1
  for (let i = 0; i < fieldCount; i++, pos += 3) {
    const num = bytes[pos] as number
    const fieldSize = bytes[pos + 1] as number
    if (num === TIMESTAMP_FIELD && fieldSize === 4) timestampOffset = size
    if (kind !== Kind.Skip) {
      fields.push({
        num,
        offset: size,
        size: fieldSize,
        baseType: (bytes[pos + 2] as number) & 0x1f,
      })
    }
    size += fieldSize
  }
  if (hasDeveloperFields) {
    // Developer fields: never decoded, only skipped.
    if (pos + 1 > dataEnd) return null
    const developerCount = bytes[pos] as number
    pos += 1
    if (pos + developerCount * 3 > dataEnd) return null
    for (let i = 0; i < developerCount; i++, pos += 3) size += bytes[pos + 1] as number
  }
  let recordLayout: RecordLayout | null = null
  let recordPlan: Int32Array | null = null
  let objectFields: FieldDefinition[] = []
  if (kind === Kind.Record) {
    recordLayout = compileRecordLayout(fields)
    if (recordLayout === null) recordPlan = compileRecordPlan(fields)
  } else if (kind !== Kind.Skip) {
    const wanted = WANTED_FIELDS[kind]
    objectFields = wanted ? fields.filter((f) => wanted.has(f.num)) : fields
  }
  return {
    definition: {
      global,
      kind,
      littleEndian,
      size,
      timestampOffset,
      fields: objectFields,
      recordLayout,
      recordPlan,
    },
    end: pos,
  }
}

const FIT_SIGNATURE = [0x2e, 0x46, 0x49, 0x54] // ".FIT"

function hasSignature(bytes: Uint8Array, at: number): boolean {
  return FIT_SIGNATURE.every((byte, i) => bytes[at + 8 + i] === byte)
}

/** Decodes a FIT activity file. Throws FitDecodeError on malformed input. */
export function decodeFit(bytes: Uint8Array, options: FitDecodeOptions = {}): FitActivity {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength)
  if (bytes.length < 12 || !hasSignature(bytes, 0)) {
    throw new FitDecodeError('not a FIT file (missing .FIT signature)')
  }

  // A data message is rarely under ~24 bytes in activity files: a cheap capacity estimate that
  // avoids most re-allocations without over-allocating much.
  const columns = new RecordColumns(Math.max(1024, Math.ceil(bytes.length / 24)))
  const objects: ObjectMessages = { sessions: [], laps: [], workoutSteps: [], message140: [] }
  const inventory = options.inventory ? new Map<number, number>() : null
  // Read before the loop: a first property access after it would deoptimize the OSR code.
  const verifyCrc = options.verifyCrc === true

  let row = 0
  let protocolVersion = 0
  let profileVersion = 0
  let fileCount = 0
  let messageCount = 0
  let truncated = false
  let crcValid: boolean | null = null
  /** Last valid timestamp (FIT epoch seconds), reference for compressed timestamp headers. */
  let lastTimestamp = -1
  /**
   * Position of a more recent valid timestamp not read yet, or -1. Messages that are skipped only
   * note where their timestamp is; it is read when a record or a compressed header needs it.
   */
  let pendingTimestampAt = -1
  let pendingTimestampLe = true

  let fileStart = 0
  while (fileStart + 12 <= bytes.length && hasSignature(bytes, fileStart)) {
    fileCount++
    const headerSize = bytes[fileStart] as number
    if (headerSize < 12) throw new FitDecodeError(`invalid header size ${headerSize}`)
    protocolVersion = bytes[fileStart + 1] as number
    profileVersion = view.getUint16(fileStart + 2, true)
    const dataSize = view.getUint32(fileStart + 4, true)
    const dataStart = fileStart + headerSize
    let dataEnd = dataStart + dataSize
    if (dataEnd > bytes.length) {
      truncated = true
      dataEnd = bytes.length
    }

    const definitions: (MessageDefinition | undefined)[] = new Array(16)
    let pos = dataStart
    while (pos < dataEnd) {
      const header = bytes[pos++] as number
      let definition: MessageDefinition | undefined

      if (header < 0x40) {
        // Data message with a normal header.
        definition = definitions[header & 0x0f]
        if (definition === undefined) {
          throw new FitDecodeError(`data message for undefined local type ${header & 0x0f}`)
        }
        if (pos + definition.size > dataEnd) {
          truncated = true
          break
        }
        const timestampOffset = definition.timestampOffset
        if (timestampOffset >= 0) {
          // 0xFFFFFFFF (invalid, whatever the byte order) does not move the reference.
          const at = pos + timestampOffset
          if (
            bytes[at] !== 0xff ||
            bytes[at + 1] !== 0xff ||
            bytes[at + 2] !== 0xff ||
            bytes[at + 3] !== 0xff
          ) {
            pendingTimestampAt = at
            pendingTimestampLe = definition.littleEndian
          }
        }
      } else if (header >= 0x80) {
        // Compressed timestamp header: always a data message, local types 0-3.
        definition = definitions[(header >> 5) & 0x03]
        if (definition === undefined) {
          throw new FitDecodeError('data message with an undefined local type')
        }
        if (pos + definition.size > dataEnd) {
          truncated = true
          break
        }
        if (pendingTimestampAt >= 0) {
          lastTimestamp = view.getUint32(pendingTimestampAt, pendingTimestampLe)
          pendingTimestampAt = -1
        }
        if (lastTimestamp >= 0) {
          const offset = header & 0x1f
          let timestamp = (lastTimestamp & ~0x1f) + offset
          if (offset < (lastTimestamp & 0x1f)) timestamp += 0x20
          lastTimestamp = timestamp
        }
      } else {
        // Definition message.
        const parsed = parseDefinition(bytes, view, pos, dataEnd, (header & 0x20) !== 0)
        if (parsed === null) {
          truncated = true
          break
        }
        definitions[header & 0x0f] = parsed.definition
        pos = parsed.end
        continue
      }

      messageCount++
      if (inventory !== null) {
        inventory.set(definition.global, (inventory.get(definition.global) ?? 0) + 1)
      }
      const kind = definition.kind
      if (kind === Kind.Record) {
        if (pendingTimestampAt >= 0) {
          lastTimestamp = view.getUint32(pendingTimestampAt, pendingTimestampLe)
          pendingTimestampAt = -1
        }
        if (row === columns.capacity) columns.grow(row)
        columns.timestamp[row] = lastTimestamp >= 0 ? lastTimestamp + FIT_EPOCH_OFFSET_S : 0

        const recordLayout = definition.recordLayout
        if (recordLayout === null) {
          readRecordWithPlan(
            columns,
            row,
            view,
            pos,
            definition.recordPlan as Int32Array,
            definition.littleEndian,
          )
        } else {
          readRecord(columns, row, view, bytes, pos, recordLayout, definition.littleEndian)
        }
        row++
      } else if (kind !== Kind.Skip) {
        decodeObjectMessage(objects, bytes, view, definition, pos)
      }
      pos += definition.size
    }

    if (verifyCrc && !truncated && dataEnd + 2 <= bytes.length) {
      const expected = view.getUint16(dataEnd, true)
      const valid = fitCrc16(bytes, fileStart, dataEnd) === expected
      crcValid = crcValid === null ? valid : crcValid && valid
    }
    if (truncated) break
    fileStart = dataEnd + 2
  }

  return {
    fileId: objects.fileId,
    sessions: objects.sessions,
    laps: objects.laps,
    records: columns.finish(row),
    workout: objects.workout,
    workoutSteps: objects.workoutSteps,
    message140: objects.message140,
    info: {
      protocolVersion,
      profileVersion,
      fileCount,
      messageCount,
      truncated,
      crcValid,
      ...(inventory ? { inventory: Object.fromEntries(inventory) } : {}),
    },
  }
}
