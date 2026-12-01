import { expect, type Page, test } from '@playwright/test'

/** Collects console errors and uncaught exceptions (hydration mismatches surface here). */
function trackErrors(page: Page): string[] {
  const errors: string[] = []
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text())
  })
  page.on('pageerror', (error) => errors.push(error.message))
  return errors
}

/** A path with no route yet: only the SPA fallback can answer it (the app has one screen in M0). */
const DEEP_LINK = '/semaines/2026-06-01'

test('the SPA shell renders the home page', async ({ page }) => {
  const errors = trackErrors(page)
  await page.goto('/')
  await expect(page.getByRole('heading', { level: 1, name: 'runstat' })).toBeVisible()
  await expect(page).toHaveTitle('runstat')
  expect(errors).toEqual([])
})

test('a deep link is served by the shell and rendered client-side (H-12)', async ({ page }) => {
  const errors = trackErrors(page)
  const response = await page.goto(DEEP_LINK)
  expect(response?.status()).toBe(200)
  await expect(page).toHaveTitle('runstat')
  await expect(page.locator('body')).not.toBeEmpty()
  expect(errors).toEqual([])
})

test('the app reloads offline from the service worker cache (H-10, H-11)', async ({
  page,
  context,
}) => {
  await page.goto('/')
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready
  })
  // The first visit installs the worker; the reload is the first controlled page.
  await page.reload()
  await expect
    .poll(() => page.evaluate(() => navigator.serviceWorker.controller !== null))
    .toBe(true)

  await context.setOffline(true)
  await page.reload()
  await expect(page.getByRole('heading', { level: 1, name: 'runstat' })).toBeVisible()
  // Offline deep links get the cached shell too.
  await page.goto(DEEP_LINK)
  await expect(page).toHaveTitle('runstat')
  await context.setOffline(false)
})
