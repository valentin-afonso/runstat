import type { Detent } from '#/client/ui/BottomSheet'

/**
 * What the mockups remember across route changes: a module-level memory, as the screens unmount
 * when the route changes and a reload starts afresh (deep links then take the fallbacks).
 */
export const mockupNavigation = {
  /** Week opened by a tap in the list: closing its sheet goes back in history (no new entry). */
  weekFromList: null as string | null,
  /**
   * Sheet a session page was pushed from: coming back, by the back button or the iOS swipe
   * (D-063), shows it again at the same detent and without animation, as iOS shows the page as it
   * was left.
   */
  sheet: null as { weekId: string; detent: Detent } | null,
  /** Session page pushed from inside the app, and the screen it was pushed from. */
  pushed: null as { sessionId: string; from: 'home' | 'week' } | null,
}
