import { test, expect } from '@playwright/test'

test('hovered donut ring is not clipped by the SVG viewport', async ({ page }) => {
  await page.goto('http://127.0.0.1:5176/#/dashboard')
  await page.getByRole('button', { name: 'Gunakan template bawaan', exact: true }).click()
  await page.locator('aside').getByRole('button', { name: 'Tambah', exact: true }).click()
  const form = page.getByRole('dialog', { name: 'Tambah transaksi' })
  await form.locator('input[inputmode="numeric"]').fill('500000')
  await form.locator('select[id$="-category"]').selectOption({ index: 1 })
  await form.getByRole('button', { name: 'Simpan', exact: true }).click()
  await expect(form).toHaveCount(0)
  const donut = page.locator('svg[viewBox="0 0 100 100"]:visible').first()
  const box = await donut.boundingBox()
  await page.mouse.move(box!.x + box!.width / 2, box!.y + box!.height * 0.1)
  const ring = donut.locator('circle').first()
  await expect(ring).toHaveAttribute('stroke-width', '22')
  const outer = await ring.evaluate(circle => Number(circle.getAttribute('r')) + Number(circle.getAttribute('stroke-width')) / 2)
  const overflow = await donut.evaluate(svg => getComputedStyle(svg).overflow)
  // Tepi luar melewati viewBox 0..100 (radius 50) hanya aman bila SVG tidak memotong.
  expect(outer <= 50 || overflow === 'visible').toBe(true)
})
