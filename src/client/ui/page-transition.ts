import type { AnyRouter } from '@tanstack/react-router'

export type PageTransition = 'push' | 'pop'

/** A click the app handles itself: not a new tab or window asked with a modifier or the wheel. */
export const isPlainClick = (
  event: Pick<MouseEvent, 'button' | 'metaKey' | 'ctrlKey' | 'shiftKey' | 'altKey'>,
) => event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey

/** The transition gives up waiting for the new page after this delay. */
const MAX_WAIT_MS = 1000

/**
 * Runs a navigation inside a view transition styled as an iOS push or pop (D-038: the session page
 * is pushed): the direction goes in `data-page-transition` on the root, which `src/styles.css`
 * animates. The new state is captured once the router has rendered the new page. Without View
 * Transitions (Safari before 18) or with reduced motion, the page simply changes.
 *
 * Only in-app navigations use it: the iOS back swipe animates by itself (D-063).
 */
export function navigateWithTransition(
  router: AnyRouter,
  direction: PageTransition,
  navigate: () => unknown,
): void {
  const root = document.documentElement
  if (
    typeof document.startViewTransition !== 'function' ||
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  ) {
    navigate()
    return
  }
  root.dataset.pageTransition = direction
  const transition = document.startViewTransition(
    () =>
      new Promise<void>((resolve) => {
        let timer = 0
        const unsubscribe = router.subscribe('onRendered', () => done())
        const done = () => {
          unsubscribe()
          window.clearTimeout(timer)
          resolve()
        }
        timer = window.setTimeout(done, MAX_WAIT_MS)
        navigate()
      }),
  )
  // A skipped transition rejects `ready`; the page has changed all the same.
  transition.ready.catch(() => {})
  const clear = () => {
    if (root.dataset.pageTransition === direction) delete root.dataset.pageTransition
  }
  transition.finished.then(clear, clear)
}
