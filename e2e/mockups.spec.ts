import { expect, type Page, test } from '@playwright/test'

function trackErrors(page: Page): string[] {
  const errors: string[] = []
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text())
  })
  page.on('pageerror', (error) => errors.push(error.message))
  return errors
}

test('the home mockup renders its blocks on fictitious data (D-060)', async ({ page }) => {
  const errors = trackErrors(page)
  await page.goto('/mockups/home')
  await expect(page.getByRole('heading', { level: 1, name: 'Accueil' })).toBeVisible()
  // Week total from the days, countdown computed from the fixture's "today".
  await expect(page.getByText('42,3', { exact: true })).toBeVisible()
  await expect(page.getByText('J-42')).toBeVisible()
  await expect(page.getByRole('navigation', { name: 'Navigation principale' })).toBeVisible()
  await expect(page.getByText('Maquette · données fictives')).toBeVisible()
  // Hybrid treatment (D-061): only the two blocks that open another screen are cards.
  await expect(page.locator('main .card')).toHaveCount(2)
  expect(errors).toEqual([])
})

test('the gestures test page navigates to its detail and back (H-24)', async ({ page }) => {
  const errors = trackErrors(page)
  await page.goto('/mockups')
  await page.getByRole('link', { name: 'Test des gestes natifs (H-24)' }).click()
  await expect(page.getByRole('heading', { level: 1, name: 'Gestes natifs' })).toBeVisible()
  await page.getByRole('link', { name: 'Ouvrir la page de détail' }).click()
  await expect(page.getByRole('heading', { level: 1, name: 'Page de détail' })).toBeVisible()
  await page.goBack()
  await expect(page.getByRole('heading', { level: 1, name: 'Gestes natifs' })).toBeVisible()
  expect(errors).toEqual([])
})
