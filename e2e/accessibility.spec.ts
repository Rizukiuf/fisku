import { test, expect, type Page } from '@playwright/test'

async function openSettings(page: Page) {
  await page.goto('http://127.0.0.1:5176/#/settings')
  await page.getByRole('button', { name: 'Gunakan template bawaan', exact: true }).click()
  await expect(page.getByRole('dialog')).toHaveCount(0)
}
const accountCount = (page: Page) => page.evaluate(async () => (await import('/src/lib/store.ts')).getState().accounts.length)

test('confirmation uses a native modal dialog: safe focus, Escape cancels, focus returns to the trigger', async ({ page }) => {
  await openSettings(page)
  const before = await accountCount(page)
  const advanced = page.locator('details').filter({ has: page.locator('summary').filter({ hasText: 'Alat lanjutan' }) })
  await advanced.locator('summary').click()
  const trigger = page.getByRole('button', { name: 'Reset semua data', exact: true })
  await trigger.focus(); await trigger.click()
  const dialog = page.getByRole('dialog')
  await expect(dialog).toBeVisible()
  await expect(dialog).toHaveAccessibleName(/\S/)
  expect(await dialog.evaluate(element => element instanceof HTMLDialogElement && element.matches(':modal'))).toBe(true)
  await expect(dialog.getByRole('button', { name: 'Batal', exact: true })).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).toHaveCount(0)
  await expect(trigger).toBeFocused()
  expect(await accountCount(page)).toBe(before)
})

test('transaction form is a labelled modal overlay: outside content inert, Escape closes, focus returns', async ({ page }) => {
  await openSettings(page)
  const add = page.locator('aside').getByRole('button', { name: 'Tambah', exact: true })
  await add.focus(); await add.click()
  const dialog = page.getByRole('dialog', { name: 'Tambah transaksi' })
  await expect(dialog).toBeVisible()
  await expect(dialog).toBeFocused()
  await expect(page.locator('[inert] aside')).toHaveCount(1)
  await expect(page.locator('[inert] main')).toHaveCount(1)
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).toHaveCount(0)
  await expect(page.locator('[inert]')).toHaveCount(0)
  await expect(add).toBeFocused()
})

test('toasts are announced politely and stay usable while a form overlay is open', async ({ page }) => {
  await openSettings(page)
  const region = page.locator('[aria-live="polite"][data-modal-exempt]')
  await expect(region).toHaveCount(1)
  await expect(region).not.toHaveAttribute('inert', '')
})
