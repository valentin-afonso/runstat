import { expect, test } from '@playwright/test'

test('a FIT file is decoded on the device, in a Web Worker (D-048, H-26)', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  await page.goto('/spike/platform')
  await page.getByRole('button', { name: 'FIT synthétique 1 h' }).click()
  const result = page.getByTestId('fit-decode-result')
  await expect(result).toContainText('3600 records', { timeout: 30_000 })
  await expect(result).toContainText('1er décodage')
  expect(errors).toEqual([])
})
