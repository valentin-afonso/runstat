/** CRC-16 used by the FIT protocol (nibble-wise table, as in the FIT SDK). */
const CRC_TABLE = new Uint16Array([
  0x0000, 0xcc01, 0xd801, 0x1400, 0xf001, 0x3c00, 0x2800, 0xe401, 0xa001, 0x6c00, 0x7800, 0xb401,
  0x5000, 0x9c01, 0x8801, 0x4400,
])

export function fitCrc16(bytes: Uint8Array, start = 0, end = bytes.length, seed = 0): number {
  let crc = seed
  for (let i = start; i < end; i++) {
    const byte = bytes[i] as number
    let tmp = CRC_TABLE[crc & 0xf] as number
    crc = (crc >> 4) & 0x0fff
    crc = crc ^ tmp ^ (CRC_TABLE[byte & 0xf] as number)
    tmp = CRC_TABLE[crc & 0xf] as number
    crc = (crc >> 4) & 0x0fff
    crc = crc ^ tmp ^ (CRC_TABLE[(byte >> 4) & 0xf] as number)
  }
  return crc
}
