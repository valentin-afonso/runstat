/**
 * Service worker registration and update flow (ui-ux.md §8): a new version waits until the user
 * accepts it from the "Nouvelle version" banner, then the page reloads once.
 */
export type ApplyUpdate = () => void

export function registerServiceWorker(onUpdateReady: (apply: ApplyUpdate) => void): void {
  if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return

  let acceptedUpdate = false
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    // Only reload for an update the user accepted, not for the very first installation.
    if (acceptedUpdate) window.location.reload()
  })

  const offer = (worker: ServiceWorker) =>
    onUpdateReady(() => {
      acceptedUpdate = true
      worker.postMessage({ type: 'SKIP_WAITING' })
    })

  void navigator.serviceWorker
    .register('/sw.js', { updateViaCache: 'none' })
    .then((registration) => {
      if (registration.waiting && navigator.serviceWorker.controller) offer(registration.waiting)
      registration.addEventListener('updatefound', () => {
        const installing = registration.installing
        installing?.addEventListener('statechange', () => {
          if (installing.state === 'installed' && navigator.serviceWorker.controller)
            offer(installing)
        })
      })
      // iOS keeps standalone apps alive for a long time: look for updates when they come back.
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') void registration.update()
      })
    })
    .catch((error: unknown) => console.warn('service worker registration failed', error))
}

/** Asks the active service worker for its build version (diagnostics page). */
export async function getServiceWorkerVersion(timeoutMs = 1000): Promise<string | null> {
  const controller = navigator.serviceWorker?.controller
  if (!controller) return null
  return new Promise((resolve) => {
    const channel = new MessageChannel()
    const timer = setTimeout(() => resolve(null), timeoutMs)
    channel.port1.onmessage = (event: MessageEvent<{ version?: string }>) => {
      clearTimeout(timer)
      resolve(event.data.version ?? null)
    }
    controller.postMessage({ type: 'GET_VERSION' }, [channel.port2])
  })
}

/** Whether the app runs from the home screen (standalone) rather than in Safari. */
export function isStandalone(): boolean {
  const legacy = (navigator as Navigator & { standalone?: boolean }).standalone
  return matchMedia('(display-mode: standalone)').matches || legacy === true
}
