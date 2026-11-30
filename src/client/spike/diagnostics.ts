/**
 * Browser-side probes for the M0 platform spike (H-09, H-10, H-11). Temporary: removed with the
 * diagnostics page once M0 conclusions are recorded in docs/open-questions.md.
 */
import { getServiceWorkerVersion } from '#/client/pwa'

export interface LaunchRecord {
  count: number
  firstSeen: string
}

export interface CacheSummary {
  name: string
  entries: number
}

export interface Diagnostics {
  standalone: boolean
  online: boolean
  userAgent: string
  swSupported: boolean
  swControlled: boolean
  swVersion: string | null
  caches: CacheSummary[]
  persisted: boolean | null
  usageBytes: number | null
  quotaBytes: number | null
  launches: LaunchRecord | null
  platformAuthenticator: boolean | null
  conditionalUi: boolean | null
}

const DB_NAME = 'runstat-spike'
const STORE = 'launches'

function requestToPromise<T>(request: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
}

/** Increments a launch counter stored in IndexedDB: a reset reveals storage eviction (H-10). */
export async function recordLaunch(): Promise<LaunchRecord | null> {
  if (!('indexedDB' in window)) return null
  const open = indexedDB.open(DB_NAME, 1)
  open.onupgradeneeded = () => open.result.createObjectStore(STORE)
  const db = await requestToPromise(open)
  try {
    const tx = db.transaction(STORE, 'readwrite')
    const store = tx.objectStore(STORE)
    const previous = (await requestToPromise(store.get('launches'))) as LaunchRecord | undefined
    const next: LaunchRecord = {
      count: (previous?.count ?? 0) + 1,
      firstSeen: previous?.firstSeen ?? new Date().toISOString(),
    }
    store.put(next, 'launches')
    await new Promise<void>((resolve, reject) => {
      tx.oncomplete = () => resolve()
      tx.onerror = () => reject(tx.error)
    })
    return next
  } finally {
    db.close()
  }
}

async function summarizeCaches(): Promise<CacheSummary[]> {
  if (!('caches' in window)) return []
  const names = await caches.keys()
  return Promise.all(
    names.map(async (name) => ({ name, entries: (await (await caches.open(name)).keys()).length })),
  )
}

function isStandalone(): boolean {
  const iosStandalone = (navigator as Navigator & { standalone?: boolean }).standalone === true
  return iosStandalone || window.matchMedia('(display-mode: standalone)').matches
}

async function webAuthnCapabilities(): Promise<
  Pick<Diagnostics, 'platformAuthenticator' | 'conditionalUi'>
> {
  if (typeof PublicKeyCredential === 'undefined') {
    return { platformAuthenticator: false, conditionalUi: false }
  }
  const [platformAuthenticator, conditionalUi] = await Promise.all([
    PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable().catch(() => null),
    typeof PublicKeyCredential.isConditionalMediationAvailable === 'function'
      ? PublicKeyCredential.isConditionalMediationAvailable().catch(() => null)
      : Promise.resolve(false),
  ])
  return { platformAuthenticator, conditionalUi }
}

export async function collectDiagnostics(launches: LaunchRecord | null): Promise<Diagnostics> {
  const swSupported = 'serviceWorker' in navigator
  const [swVersion, cacheSummaries, persisted, estimate, webauthn] = await Promise.all([
    swSupported ? getServiceWorkerVersion() : Promise.resolve(null),
    summarizeCaches(),
    navigator.storage?.persisted ? navigator.storage.persisted() : Promise.resolve(null),
    navigator.storage?.estimate ? navigator.storage.estimate() : Promise.resolve(null),
    webAuthnCapabilities(),
  ])
  return {
    standalone: isStandalone(),
    online: navigator.onLine,
    userAgent: navigator.userAgent,
    swSupported,
    swControlled: swSupported && navigator.serviceWorker.controller !== null,
    swVersion,
    caches: cacheSummaries,
    persisted,
    usageBytes: estimate?.usage ?? null,
    quotaBytes: estimate?.quota ?? null,
    launches,
    ...webauthn,
  }
}
