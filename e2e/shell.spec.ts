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

test('the SPA shell renders the home page', async ({ page }) => {
  const errors = trackErrors(page)
  await page.goto('/')
  await expect(page.getByRole('heading', { level: 1, name: 'runstat' })).toBeVisible()
  await expect(page).toHaveTitle('runstat')
  expect(errors).toEqual([])
})

test('a deep link is served by the shell and rendered client-side (H-12)', async ({ page }) => {
  const errors = trackErrors(page)
  await page.goto('/spike/platform')
  await expect(page.getByRole('heading', { level: 1, name: 'Diagnostic plateforme' })).toBeVisible()
  // `/_serverFn/*` and `/api/*` reach the Worker (run_worker_first).
  await expect(page.getByText(/^ok · /)).toBeVisible()
  await expect(page.getByText(/^200 · /)).toBeVisible()
  expect(errors).toEqual([])
})

test('the API route answers from the Worker', async ({ request }) => {
  const response = await request.get('/api/spike/status')
  expect(response.status()).toBe(200)
  expect(await response.json()).toMatchObject({ ok: true, runtime: 'worker' })
})

test('spike endpoints are disabled without SPIKE_TOKEN', async ({ request }) => {
  const response = await request.post('/api/spike/fit-decode', { data: new Uint8Array(16) })
  expect(response.status()).toBe(404)
})

test('the app reloads offline from the service worker cache (H-10, H-11)', async ({
  page,
  context,
}) => {
  await page.goto('/spike/platform')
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
  await expect(page.getByRole('heading', { level: 1, name: 'Diagnostic plateforme' })).toBeVisible()
  await page.goto('/')
  await expect(page.getByRole('heading', { level: 1, name: 'runstat' })).toBeVisible()
  await context.setOffline(false)
})
