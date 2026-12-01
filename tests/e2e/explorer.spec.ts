import { expect, type Page, test } from '@playwright/test'
import { PNG } from 'pngjs'
import { BODY_REGIONS } from '../../src/data/bodyRegions'
import { PRODUCTS_BY_SLUG } from '../../src/data/products'

const stage = (page: Page) => page.getByTestId('explorer-stage')
const panel = (page: Page) => page.getByTestId('region-panel')
const canvas = (page: Page) => page.getByTestId('explorer-stage').locator('canvas')

async function open3d(page: Page, path = '/?explorer=3d') {
  await page.goto(path, { waitUntil: 'load' })
  await expect(page.locator('#explore')).toBeAttached()
  await page.locator('#explore').scrollIntoViewIfNeeded()
  await expect(canvas(page)).toBeVisible()
  await expect(page.getByTestId('explorer-loading')).toHaveCount(0)
  await page.waitForTimeout(1200)
}

async function shot(page: Page) {
  await page.waitForTimeout(1300) // let camera and highlight transitions settle
  return PNG.sync.read(await canvas(page).screenshot())
}

/** Share of pixels that differ noticeably between two canvas screenshots. */
function diff(a: PNG, b: PNG) {
  if (a.width !== b.width || a.height !== b.height) return 1
  let changed = 0
  for (let i = 0; i < a.data.length; i += 4) {
    const d = Math.abs(a.data[i] - b.data[i]) + Math.abs(a.data[i + 1] - b.data[i + 1]) + Math.abs(a.data[i + 2] - b.data[i + 2])
    if (d > 24) changed++
  }
  return changed / (a.width * a.height)
}

/** Share of pixels that are not transparent background (i.e. the body is drawn). */
function coverage(p: PNG) {
  let drawn = 0
  for (let i = 0; i < p.data.length; i += 4) {
    const [r, g, b, a] = [p.data[i], p.data[i + 1], p.data[i + 2], p.data[i + 3]]
    const stageBg = Math.abs(r - 0xed) + Math.abs(g - 0xe5) + Math.abs(b - 0xd5) < 18
    if (a > 0 && !stageBg) drawn++
  }
  return drawn / (p.width * p.height)
}

/** The product name as shown in text (not inside the pack illustration). */
const productName = (scope: ReturnType<Page['getByTestId']>, name: string) =>
  scope.getByTestId('region-product').locator('p').filter({ hasText: new RegExp(`^${name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`) })

const visible = (page: Page, id: string) =>
  page.locator(`[data-hotspot="${id}"]`).first().evaluate((el) => getComputedStyle(el).opacity)

test.describe('3D explorer (desktop)', () => {
  test.skip(({ isMobile }) => isMobile, 'desktop only')

  test('loads three.js only when the explorer approaches the screen', async ({ page }) => {
    const sceneRequests: string[] = []
    page.on('request', (r) => r.url().includes('BodyScene') && sceneRequests.push(r.url()))
    await page.setViewportSize({ width: 1440, height: 420 }) // explorer starts well below the fold
    await page.goto('/?explorer=3d')
    await page.waitForTimeout(1500)
    expect(sceneRequests).toHaveLength(0)
    await page.locator('#explore').scrollIntoViewIfNeeded()
    await expect(canvas(page)).toBeVisible()
    expect(sceneRequests.length).toBeGreaterThan(0)
  })

  test('renders a real WebGL body (not an image)', async ({ page }) => {
    await open3d(page)
    expect(await page.locator('#explore img').count()).toBe(0)
    const isWebGL = await canvas(page).evaluate((c: HTMLCanvasElement) => Boolean(c.getContext('webgl2') || c.getContext('webgl')))
    expect(isWebGL).toBe(true)
    expect(coverage(await shot(page))).toBeGreaterThan(0.05)
  })

  test('rotates a full 360° by dragging', async ({ page }) => {
    await open3d(page)
    const box = (await canvas(page).boundingBox())!
    const y = box.y + box.height * 0.45
    const drag = async (dx: number) => {
      await page.mouse.move(box.x + box.width / 2 - dx / 2, y)
      await page.mouse.down()
      await page.mouse.move(box.x + box.width / 2 + dx / 2, y, { steps: 20 })
      await page.mouse.up()
      await page.waitForTimeout(900)
    }
    const half = (box.height * 0.5) / 0.9 // 180° of drag at this rotate speed
    await drag(half)
    await expect(stage(page)).toHaveAttribute('data-view', 'back')
    await expect.poll(() => visible(page, 'bones')).toBe('1')
    await drag(half)
    await expect(stage(page)).toHaveAttribute('data-view', 'front')
    await expect.poll(() => visible(page, 'abdomen')).toBe('1')
  })

  test('zooms smoothly with the wheel and the zoom buttons', async ({ page }) => {
    await open3d(page)
    const start = await shot(page)
    const box = (await canvas(page).boundingBox())!
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
    const scrollBefore = await page.evaluate(() => window.scrollY)
    for (let i = 0; i < 4; i++) {
      await page.mouse.wheel(0, -300)
      await page.waitForTimeout(120)
    }
    const wheeled = await shot(page)
    expect(Math.abs((await page.evaluate(() => window.scrollY)) - scrollBefore), 'wheel zooms the model, not the page').toBeLessThan(3)
    expect(diff(start, wheeled), 'wheel').toBeGreaterThan(0.02)
    await page.getByRole('button', { name: 'Zoom out' }).click()
    const out = await shot(page)
    expect(diff(wheeled, out), 'zoom out').toBeGreaterThan(0.02)
    await page.getByRole('button', { name: 'Zoom in' }).click()
    expect(diff(out, await shot(page)), 'zoom in').toBeGreaterThan(0.02)
  })

  test('front and back buttons turn the body and swap hotspots', async ({ page }) => {
    await open3d(page)
    expect(await visible(page, 'abdomen')).toBe('1')
    expect(await visible(page, 'bones')).toBe('0')
    const front = await shot(page)
    await page.getByRole('button', { name: 'Back', exact: true }).click()
    await expect(stage(page)).toHaveAttribute('data-view', 'back')
    const back = await shot(page)
    expect(diff(front, back)).toBeGreaterThan(0.02)
    expect(await visible(page, 'bones')).toBe('1')
    expect(await visible(page, 'abdomen')).toBe('0')
    await page.getByRole('button', { name: 'Front', exact: true }).click()
    await expect.poll(() => visible(page, 'abdomen')).toBe('1')
  })

  test('clicking a hotspot highlights the region and fills the panel', async ({ page }) => {
    await open3d(page)
    const before = await shot(page)
    await page.locator('[data-hotspot="abdomen"] button').click()
    await expect(panel(page).locator('p.eyebrow', { hasText: 'Digestive wellness' })).toBeVisible()
    await expect(panel(page).getByRole('heading', { name: 'Abdomen' })).toBeVisible()
    await expect(productName(panel(page), 'Gut Reset')).toBeVisible()
    await expect(page.locator('[data-hotspot="abdomen"] button')).toHaveAttribute('aria-pressed', 'true')
    expect(diff(before, await shot(page))).toBeGreaterThan(0.02)
  })

  test('clicking the body itself selects the region under the pointer', async ({ page }) => {
    await open3d(page)
    const hb = (await page.locator('[data-hotspot="abdomen"] button').boundingBox())!
    await canvas(page).click({ position: await (async () => {
      const cb = (await canvas(page).boundingBox())!
      return { x: hb.x + hb.width / 2 - cb.x - 28, y: hb.y + hb.height / 2 - cb.y }
    })() })
    await expect(panel(page).getByRole('heading', { name: 'Abdomen' })).toBeVisible()
  })

  test('male and female toggle switches the model and its regions', async ({ page }) => {
    await open3d(page)
    const female = await shot(page)
    await page.getByRole('button', { name: 'Male', exact: true }).click()
    await expect(stage(page)).toHaveAttribute('data-model', 'male')
    expect(diff(female, await shot(page))).toBeGreaterThan(0.01)
    await expect(page.getByTestId('region-list').getByRole('button')).toHaveCount(8)
    await expect(page.locator('[data-hotspot="womens-wellness"]')).toHaveCount(0)
    await page.getByRole('button', { name: 'Female', exact: true }).click()
    await expect(page.getByTestId('region-list').getByRole('button')).toHaveCount(9)
  })

  test('reset returns the camera home and keeps selections', async ({ page }) => {
    await open3d(page)
    const home = await shot(page)
    await page.getByTestId('region-list').getByRole('button', { name: 'Bones' }).click()
    await page.getByRole('button', { name: 'Zoom in' }).click()
    expect(diff(home, await shot(page))).toBeGreaterThan(0.05)
    await page.getByRole('button', { name: 'Reset view' }).click()
    await expect(panel(page).getByTestId('selection-count')).toHaveText('1 area selected')
    // Compare against the home view with the same highlight, so only the camera is measured.
    await page.getByRole('button', { name: 'Remove Bones' }).click()
    // Wait for the eased camera move to finish, however slow the renderer is.
    await expect.poll(async () => diff(home, await shot(page)), { timeout: 15_000 }).toBeLessThan(0.01)
  })

  test('every region shows the right category and product, and "View product" opens its page', async ({ page }) => {
    test.setTimeout(240_000) // nine full 3D loads on a software renderer
    for (const region of BODY_REGIONS) {
      await open3d(page)
      await page.getByTestId('region-list').getByRole('button', { name: region.label }).click()
      await expect(panel(page).locator('p.eyebrow', { hasText: region.category })).toBeVisible()
      await expect(panel(page).getByText(region.description)).toBeVisible()
      const product = PRODUCTS_BY_SLUG[region.productSlug]
      await expect(productName(panel(page), product.name)).toBeVisible()
      await panel(page).getByRole('button', { name: /View product/ }).click()
      await expect(page).toHaveURL(new RegExp(`/products/${region.productSlug}$`))
      await expect(page.getByRole('heading', { level: 1, name: product.name })).toBeVisible()
    }
  })

  test('"Simple view" switches to the SVG fallback and back', async ({ page }) => {
    await open3d(page)
    await page.getByRole('button', { name: 'Simple view' }).click()
    await expect(page.getByTestId('body-svg')).toBeVisible()
    await expect(canvas(page)).toHaveCount(0)
    await page.locator('[data-hotspot="face-skin"]').click()
    await expect(productName(panel(page), 'Glow Daily')).toBeVisible()
    await page.getByRole('button', { name: '3D view' }).click()
    await expect(canvas(page)).toBeVisible()
    await expect(productName(panel(page), 'Glow Daily')).toBeVisible()
  })

  test('works from the keyboard', async ({ page }) => {
    await open3d(page)
    const first = page.getByTestId('region-list').getByRole('button').first()
    await first.focus()
    await page.keyboard.press('Enter')
    await expect(panel(page).getByRole('heading', { name: 'Hair & scalp' })).toBeVisible()
    await page.keyboard.press('Tab')
    await page.keyboard.press('Enter')
    await expect(panel(page).getByTestId('selection-count')).toHaveText('2 areas selected')
    await page.keyboard.press('Enter') // toggles Face & skin off again
    await expect(panel(page).getByTestId('selection-count')).toHaveText('1 area selected')
  })

  test('respects reduced motion', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await open3d(page)
    await page.getByTestId('region-list').getByRole('button', { name: 'Sleep & recovery' }).click()
    await expect(stage(page)).toHaveAttribute('data-view', 'back')
    await expect(productName(panel(page), 'Night Mode')).toBeVisible()
  })

  test('falls back to SVG when WebGL is unavailable', async ({ page }) => {
    await page.addInitScript(() => {
      const orig = HTMLCanvasElement.prototype.getContext
      HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, type: string, ...rest: unknown[]) {
        if (String(type).startsWith('webgl')) return null
        return (orig as (...a: unknown[]) => unknown).call(this, type, ...rest)
      } as typeof orig
    })
    await page.goto('/?explorer=3d')
    await page.locator('#explore').scrollIntoViewIfNeeded()
    await expect(page.getByTestId('body-svg')).toBeVisible()
    await expect(page.getByRole('button', { name: '3D view' })).toHaveCount(0)
  })

  test('runs without console errors', async ({ page }) => {
    const errors: string[] = []
    page.on('pageerror', (e) => errors.push(e.message))
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
    await open3d(page)
    for (const id of ['hair-scalp', 'abdomen', 'whole-body']) {
      await page.getByTestId('region-list').getByRole('button', { name: BODY_REGIONS.find((r) => r.id === id)!.label }).click()
      await page.waitForTimeout(500)
    }
    await page.getByRole('button', { name: 'Male', exact: true }).click()
    await page.getByRole('button', { name: 'Reset view' }).click()
    await page.waitForTimeout(800)
    expect(errors).toEqual([])
  })

  test('multi-select: several hotspots stay highlighted and every product is listed once', async ({ page }) => {
    await open3d(page)
    await page.locator('[data-hotspot="abdomen"] button').click()
    const one = await shot(page)
    await page.locator('[data-hotspot="hair-scalp"] button').click()
    await page.locator('[data-hotspot="daily-vitality"] button').click()
    await expect(panel(page).getByTestId('selection-count')).toHaveText('3 areas selected')
    for (const id of ['abdomen', 'hair-scalp', 'daily-vitality']) {
      await expect(page.locator(`[data-hotspot="${id}"] button`)).toHaveAttribute('aria-pressed', 'true')
    }
    expect(diff(one, await shot(page))).toBeGreaterThan(0.01) // more of the body is now sage
    await expect(panel(page).getByTestId('region-product')).toHaveCount(3)
    await page.locator('[data-hotspot="hair-scalp"] button').click() // toggle one off
    await expect(panel(page).getByTestId('selection-count')).toHaveText('2 areas selected')
    await expect(page.locator('[data-hotspot="abdomen"] button')).toHaveAttribute('aria-pressed', 'true')
  })

  test('multi-select survives rotation, front/back and model switches', async ({ page }) => {
    await open3d(page)
    const list = page.getByTestId('region-list')
    for (const name of ["Women's wellness", 'Abdomen', 'Bones']) await list.getByRole('button', { name }).click()
    await expect(stage(page)).toHaveAttribute('data-view', 'back')
    const count = panel(page).getByTestId('selection-count')
    await expect(count).toHaveText('3 areas selected')
    await expect.poll(() => visible(page, 'bones')).toBe('1')
    await expect(page.locator('[data-hotspot="bones"] button')).toHaveAttribute('aria-pressed', 'true')

    const box = (await canvas(page).boundingBox())!
    await page.mouse.move(box.x + box.width / 2 - 170, box.y + box.height * 0.45)
    await page.mouse.down()
    await page.mouse.move(box.x + box.width / 2 + 170, box.y + box.height * 0.45, { steps: 20 })
    await page.mouse.up()
    await expect(stage(page)).toHaveAttribute('data-view', 'front')
    await expect(count).toHaveText('3 areas selected')
    await expect.poll(() => visible(page, 'abdomen')).toBe('1')
    await expect(page.locator('[data-hotspot="abdomen"] button')).toHaveAttribute('aria-pressed', 'true')

    await page.getByRole('button', { name: 'Male', exact: true }).click()
    await expect(count).toHaveText('2 areas selected')
    await expect(panel(page).getByTestId('hidden-selections')).toContainText("Women's wellness")
    await page.getByRole('button', { name: 'Female', exact: true }).click()
    await expect(count).toHaveText('3 areas selected')
  })

  test('multi-select actions: remove, View all, Add to bag, Clear all', async ({ page }) => {
    await open3d(page)
    const list = page.getByTestId('region-list')
    for (const name of ['Hair & scalp', 'Face & skin', 'Abdomen']) await list.getByRole('button', { name }).click()
    await panel(page).getByRole('button', { name: 'Remove Face & skin' }).click()
    await expect(panel(page).getByTestId('region-product')).toHaveCount(2)
    await panel(page).getByRole('button', { name: 'Add selected to bag' }).click()
    await expect(page.getByTestId('bag-count')).toHaveText('2')
    await panel(page).getByRole('button', { name: 'Clear all' }).click()
    await expect(list.getByRole('button', { pressed: true })).toHaveCount(0)
    for (const name of ['Sleep & recovery', 'Healthy ageing']) await list.getByRole('button', { name }).click()
    await panel(page).getByRole('button', { name: /View all selected products \(2\)/ }).click()
    await expect(page).toHaveURL(/\/collection\?items=night-mode,active-50-plus$/)
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Your 2 rituals')
  })

  test('loads and highlights a GLB model (licensed-model path)', async ({ page }) => {
    const glb = page.waitForResponse((r) => r.url().endsWith('/tests/fixtures/test-body.glb'))
    await page.goto('/tests/e2e/glb-harness.html')
    expect((await glb).status()).toBe(200)
    await expect(canvas(page)).toBeVisible()
    await expect(page.getByTestId('explorer-loading')).toHaveCount(0)
    const before = await shot(page)
    expect(coverage(before)).toBeGreaterThan(0.03)
    await page.locator('[data-hotspot="abdomen"] button').click()
    expect(diff(before, await shot(page))).toBeGreaterThan(0.01)
    await panel(page).getByRole('button', { name: /View product/ }).click()
    await expect(page.locator('body')).toHaveAttribute('data-viewed', 'gut-reset')
  })
})

test.describe('Mobile', () => {
  test.skip(({ isMobile }) => !isMobile, 'mobile only')

  test('uses the SVG explorer by default and fits the screen', async ({ page }) => {
    await page.goto('/')
    await page.locator('#explore').scrollIntoViewIfNeeded()
    await expect(stage(page)).toHaveAttribute('data-mode', '2d')
    await expect(page.getByTestId('body-svg')).toBeVisible()
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
    expect(overflow).toBeLessThanOrEqual(0)
  })

  test('tapping a hotspot opens the bottom sheet; "View product" navigates', async ({ page }) => {
    await page.goto('/')
    await page.locator('#explore').scrollIntoViewIfNeeded()
    await page.locator('[data-hotspot="abdomen"]').tap()
    const sheet = page.getByTestId('region-sheet')
    await expect(sheet).toHaveAttribute('data-state', 'peek')
    await expect(sheet.getByTestId('selection-count')).toHaveText('1 area selected')
    await expect(page.locator('[data-part="abdomen"]').first()).toHaveAttribute('fill', '#A5B39A')
    await sheet.getByTestId('sheet-toggle').tap()
    await expect(sheet.getByTestId('selected-list').getByText('Digestive wellness')).toBeVisible()
    await expect(productName(sheet, 'Gut Reset')).toBeVisible()
    await sheet.getByRole('button', { name: 'View product: Gut Reset' }).tap()
    await expect(page).toHaveURL(/\/products\/gut-reset$/)
  })

  test('the sheet peeks, expands by tap or drag up, and tucks away by dragging down', async ({ page }) => {
    await page.goto('/')
    await page.locator('#explore').scrollIntoViewIfNeeded()
    await page.getByTestId('region-list').getByRole('button', { name: 'Hair & scalp' }).tap()
    const sheet = page.getByTestId('region-sheet')
    await expect(sheet).toHaveAttribute('data-state', 'peek')
    await sheet.getByTestId('sheet-toggle').tap()
    await expect(sheet).toHaveAttribute('data-state', 'open')
    await page.waitForTimeout(500)
    const drag = async (dy: number) => {
      const b = (await sheet.getByTestId('sheet-toggle').boundingBox())!
      await page.mouse.move(b.x + b.width / 2, b.y + 10)
      await page.mouse.down()
      await page.mouse.move(b.x + b.width / 2, b.y + 10 + dy, { steps: 12 })
      await page.mouse.up()
      await page.waitForTimeout(500)
    }
    await drag(220)
    await expect(sheet).toHaveAttribute('data-state', 'peek')
    await drag(-160)
    await expect(sheet).toHaveAttribute('data-state', 'open')
  })

  test('selects several areas, removes one, and clears all from the sheet', async ({ page }) => {
    await page.goto('/')
    await page.locator('#explore').scrollIntoViewIfNeeded()
    const list = page.getByTestId('region-list')
    for (const name of ['Hair & scalp', 'Face & skin', 'Abdomen']) await list.getByRole('button', { name }).tap()
    const sheet = page.getByTestId('region-sheet')
    await expect(sheet.getByTestId('selection-count')).toHaveText('3 areas selected')
    for (const part of ['hair', 'head', 'abdomen']) await expect(page.locator(`[data-part="${part}"]`).first()).toHaveAttribute('fill', '#A5B39A')
    await sheet.getByTestId('sheet-toggle').tap()
    await expect(sheet.getByTestId('region-product')).toHaveCount(3)
    await sheet.getByRole('button', { name: 'Remove Face & skin' }).tap()
    await expect(sheet.getByTestId('selection-count')).toHaveText('2 areas selected')
    await expect(sheet.getByTestId('region-product')).toHaveCount(2)
    await expect(list.getByRole('button', { name: 'Face & skin' })).toHaveAttribute('aria-pressed', 'false')
    await sheet.getByRole('button', { name: 'Clear all' }).tap()
    await expect(sheet).toHaveCount(0)
    await expect(list.getByRole('button', { pressed: true })).toHaveCount(0)
  })

  test('keeps selections across front/back and models on the phone', async ({ page }) => {
    await page.goto('/')
    await page.locator('#explore').scrollIntoViewIfNeeded()
    const list = page.getByTestId('region-list')
    for (const name of ["Women's wellness", 'Bones', 'Abdomen']) await list.getByRole('button', { name }).tap()
    const count = page.getByTestId('region-sheet').getByTestId('selection-count')
    await expect(count).toHaveText('3 areas selected')
    await page.getByRole('button', { name: 'Back', exact: true }).tap()
    await expect(page.locator('[data-part="spine"]')).toHaveAttribute('fill', '#A5B39A')
    await page.getByRole('button', { name: 'Male', exact: true }).tap()
    await expect(count).toHaveText('2 areas selected')
    await page.getByRole('button', { name: 'Female', exact: true }).tap()
    await expect(count).toHaveText('3 areas selected')
  })

  test('front/back and male/female work on the SVG view', async ({ page }) => {
    await page.goto('/')
    await page.locator('#explore').scrollIntoViewIfNeeded()
    await page.getByRole('button', { name: 'Back', exact: true }).tap()
    await expect(stage(page)).toHaveAttribute('data-view', 'back')
    await expect(page.locator('[data-hotspot="bones"]')).toBeVisible()
    await page.getByRole('button', { name: 'Male', exact: true }).tap()
    await expect(stage(page)).toHaveAttribute('data-model', 'male')
    await expect(page.locator('[data-hotspot="womens-wellness"]')).toHaveCount(0)
  })

  test('3D can be switched on and used with touch', async ({ page }) => {
    await page.goto('/')
    await page.locator('#explore').scrollIntoViewIfNeeded()
    await page.getByRole('button', { name: '3D view' }).tap()
    await expect(canvas(page)).toBeVisible()
    await expect(page.getByTestId('explorer-loading')).toHaveCount(0)
    await page.waitForTimeout(1200)
    await page.locator('[data-hotspot="daily-vitality"] button').tap()
    await page.locator('[data-hotspot="abdomen"] button').tap()
    const sheet = page.getByTestId('region-sheet')
    await expect(sheet.getByTestId('selection-count')).toHaveText('2 areas selected')
    await sheet.getByTestId('sheet-toggle').tap()
    await expect(productName(sheet, 'Prime')).toBeVisible()
    await expect(productName(sheet, 'Gut Reset')).toBeVisible()
  })
})
