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

test('the weeks mockup lists every week by month, empty ones included (D-032)', async ({
  page,
}) => {
  const errors = trackErrors(page)
  await page.goto('/mockups/weeks')
  await expect(page.getByRole('heading', { level: 1, name: 'Semaines' })).toBeVisible()
  // Week 49 (30 Nov – 6 Dec) goes to December, the month of its Thursday.
  await expect(page.getByRole('region', { name: 'Décembre' }).getByText('S49')).toBeVisible()
  await expect(page.getByRole('region', { name: 'Août' }).getByText('S32')).toBeVisible()
  // Race build-up (D-022): the current week is six weeks before the race week.
  await expect(page.getByText('S-6', { exact: true })).toBeVisible()
  await expect(page.getByText('J-42')).toBeVisible()
  expect(errors).toEqual([])
})

test('a week opens in a sheet driven by the URL, and back closes it (D-038)', async ({ page }) => {
  const errors = trackErrors(page)
  await page.goto('/mockups/weeks')
  await page.getByRole('link', { name: /S48/ }).click()
  const sheet = page.getByRole('dialog', { name: 'Semaine 48' })
  await expect(sheet).toBeVisible()
  await expect(page).toHaveURL(/week=2026-W48/)
  await expect(sheet.getByText('36,1', { exact: true })).toBeVisible()
  await expect(sheet.getByRole('heading', { name: 'Séances' })).toBeVisible()

  await page.goBack()
  await expect(sheet).toBeHidden()
  await expect(page).not.toHaveURL(/week=/)

  // Closing from the sheet goes back in history rather than adding an entry.
  await page.getByRole('link', { name: /S49/ }).click()
  await page
    .getByRole('dialog', { name: 'Semaine 49' })
    .getByRole('button', { name: 'Fermer' })
    .click()
  await expect(page.getByRole('dialog')).toBeHidden()
  await expect(page).not.toHaveURL(/week=/)
  expect(errors).toEqual([])
})

test('a deep link opens an empty week, and Escape closes it', async ({ page }) => {
  const errors = trackErrors(page)
  await page.goto('/mockups/weeks?week=2026-W46')
  const sheet = page.getByRole('dialog', { name: 'Semaine 46' })
  await expect(sheet.getByText('Aucune séance cette semaine.')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(sheet).toBeHidden()
  await expect(page).toHaveURL(/\/mockups\/weeks$/)
  expect(errors).toEqual([])
})
