/**
 * Web Worker side of FitDecodeWorker (decode.ts): extracts the FIT from a Garmin ZIP if needed,
 * decodes it and transfers the shared record buffer back.
 */
import type { FitDecodeRequest, FitDecodeResponse } from '#/client/fit/decode'
import { decodeFit } from '#/domain/fit/decoder'
import { fitBytesFrom, isZip } from '#/domain/fit/unzip'

/** The members of DedicatedWorkerGlobalScope used here (the app's tsconfig uses the DOM lib). */
interface WorkerScope {
  onmessage: ((event: MessageEvent<FitDecodeRequest>) => void) | null
  postMessage(message: FitDecodeResponse, transfer: Transferable[]): void
}

const scope = self as unknown as WorkerScope

async function handle({ id, bytes }: FitDecodeRequest): Promise<void> {
  try {
    const raw = new Uint8Array(bytes)
    const zipped = isZip(raw)
    const start = performance.now()
    const fit = await fitBytesFrom(raw)
    const unzipped = performance.now()
    const activity = decodeFit(fit)
    const decoded = performance.now()
    scope.postMessage(
      {
        id,
        ok: true,
        activity,
        zipped,
        unzipMs: zipped ? unzipped - start : 0,
        decodeMs: decoded - unzipped,
      },
      // Every record column is a view of this one buffer.
      [activity.records.timestamp.buffer as ArrayBuffer],
    )
  } catch (error) {
    scope.postMessage(
      { id, ok: false, error: error instanceof Error ? error.message : String(error) },
      [],
    )
  }
}

scope.onmessage = (event) => {
  void handle(event.data)
}
