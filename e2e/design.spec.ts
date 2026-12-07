import { expect, test } from '@playwright/test'

test('the design system page renders with the real fonts and tokens (D-057)', async ({ page }) => {
  const errors: string[] = []
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text())
  })
  page.on('pageerror', (error) => errors.push(error.message))

  await page.goto('/design')
  await expect(page.getByRole('heading', { level: 1, name: 'Design system' })).toBeVisible()

  // The four precached faces (D-054) are actually loaded, not replaced by a fallback.
  const faces = await page.evaluate(async () => {
    await document.fonts.ready
    return [
      '400 16px Barlow',
      '600 16px Barlow',
      '500 16px "Barlow Semi Condensed"',
      '600 16px "Barlow Semi Condensed"',
    ].map((font) => document.fonts.check(font))
  })
  expect(faces).toEqual([true, true, true, true])

  // Colours are read from the live stylesheet: the accent (D-056, D-058) shows with its measured value.
  await expect(page.getByText('#ff46c6')).toBeVisible()

  // The segmented control is a real radio group.
  const period = page.getByRole('radiogroup', { name: 'Période' })
  await period.getByText('4 sem.').click()
  await expect(period.getByRole('radio', { name: '4 sem.' })).toBeChecked()

  expect(errors).toEqual([])
})
