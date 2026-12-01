/**
 * Decodes FIT files in a Web Worker, off the main thread (D-048: the client decodes, as planned by
 * the D-027 fallback, because a fresh Cloudflare isolate cannot do it within 10 ms of CPU).
 * Accepts a raw FIT or a Garmin ZIP. The record columns come back without a copy: they share one
 * buffer, which the worker transfers.
 */
import type { FitActivity } from '#/domain/fit/types'

export interface DecodedFit {
  activity: FitActivity
  /** True when the input was a ZIP archive. */
  zipped: boolean
  /** Time spent extracting the archive in the worker, ms (0 for a raw FIT). */
  unzipMs: number
  /** Time spent decoding in the worker, ms. */
  decodeMs: number
}

export interface FitDecodeRequest {
  id: number
  bytes: ArrayBuffer
}

export type FitDecodeResponse =
  | ({ id: number; ok: true } & DecodedFit)
  | { id: number; ok: false; error: string }

interface Pending {
  resolve: (result: DecodedFit) => void
  reject: (error: Error) => void
}

/** One dedicated worker; its first decode runs cold (fresh JS engine), later ones warm. */
export class FitDecodeWorker {
  private readonly worker: Worker
  private readonly pending = new Map<number, Pending>()
  private nextId = 1

  constructor() {
    this.worker = new Worker(new URL('./decode.worker.ts', import.meta.url), { type: 'module' })
    this.worker.onmessage = (event: MessageEvent<FitDecodeResponse>) => {
      const response = event.data
      const pending = this.pending.get(response.id)
      if (!pending) return
      this.pending.delete(response.id)
      if (response.ok) {
        const { id: _id, ok: _ok, ...result } = response
        pending.resolve(result)
      } else {
        pending.reject(new Error(response.error))
      }
    }
    this.worker.onerror = (event) => this.failAll(new Error(event.message || 'FIT worker error'))
  }

  /** Decodes a copy of `bytes` (the caller keeps its buffer). */
  decode(bytes: Uint8Array): Promise<DecodedFit> {
    const id = this.nextId++
    const copy = bytes.slice()
    return new Promise<DecodedFit>((resolve, reject) => {
      this.pending.set(id, { resolve, reject })
      const request: FitDecodeRequest = { id, bytes: copy.buffer }
      this.worker.postMessage(request, [copy.buffer])
    })
  }

  terminate(): void {
    this.worker.terminate()
    this.failAll(new Error('FIT worker terminated'))
  }

  private failAll(error: Error): void {
    for (const pending of this.pending.values()) pending.reject(error)
    this.pending.clear()
  }
}
