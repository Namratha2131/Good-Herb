import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'

// Regression checks for the UI/UX quality audit: accessibility, keyboard use and responsive fixes.

const PAGES = ['/', '/shop', '/products/night-mode', '/quiz', '/ingredients', '/ingredients/turmeric', '/journal', '/journal/meet-ashwagandha', '/about', '/our-story', '/wishlist', '/cart', '/checkout', '/account', '/nowhere']

async function seed(page: Page) {
  await page.addInitScript(() => {
    if (sessionStorage.getItem('seeded')) return
    sessionStorage.setItem('seeded', '1')
    localStorage.setItem('goodherb:bag', JSON.stringify([{ slug: 'night-mode', qty: 2 }, { slug: 'rooted', qty: 1 }]))
    localStorage.setItem('goodherb:wishlist', JSON.stringify(['prime']))
  })
}

test('no WCAG 2.1 AA violations found by axe on any page', async ({ page }) => {
  test.setTimeout(180_000)
  await seed(page)
  for (const path of PAGES) {
    await page.goto(path === '/' ? '/?explorer=2d' : path)
    await page.waitForTimeout(500)
    const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze()
    expect(violations.map((v) => `${path}: ${v.id} (${v.nodes.length})`)).toEqual([])
  }
})

test('every page has exactly one h1 and no skipped heading levels', async ({ page }) => {
  for (const path of PAGES) {
    await page.goto(path)
    const levels = await page.$$eval('h1, h2, h3, h4', (hs) => hs.map((h) => Number(h.tagName[1])))
    expect(levels.filter((l) => l === 1), path).toHaveLength(1)
    for (let i = 1; i < levels.length; i++) expect(levels[i] - levels[i - 1], `${path} heading ${i}`).toBeLessThanOrEqual(1)
  }
})

test('nothing is clipped off the right edge of the screen', async ({ page }) => {
  await seed(page)
  for (const path of ['/cart', '/checkout', '/account/orders/GH-SAMPLE-0042', '/shop', '/products/rooted']) {
    await page.goto(path)
    await page.waitForTimeout(300)
    const clipped = await page.evaluate(() =>
      Array.from(document.querySelectorAll('main *'))
        .filter((e) => !e.closest('.scroll-fade, [data-testid=region-list], svg'))
        .filter((e) => e.getBoundingClientRect().right > window.innerWidth + 1)
        .map((e) => e.tagName),
    )
    expect(clipped, path).toEqual([])
  }
})

test.describe('desktop', () => {
  test.skip(({ isMobile }) => isMobile, 'desktop only')

  test('the header fits from small laptops (1024px) up', async ({ page }) => {
    for (const width of [1024, 1180, 1440]) {
      await page.setViewportSize({ width, height: 800 })
      await page.goto('/shop')
      const overflow = await page.$$eval('header a, header button', (els) => els.filter((e) => e.getBoundingClientRect().right > window.innerWidth).length)
      expect(overflow, `${width}px`).toBe(0)
      await expect(page.getByTestId('bag-button')).toBeInViewport()
    }
  })

  test('product tabs and journal tabs work with arrow keys', async ({ page }) => {
    await page.goto('/products/prime')
    await page.getByRole('tab', { name: 'Description' }).focus()
    await page.keyboard.press('ArrowRight')
    await expect(page.getByRole('tab', { name: 'Ingredients' })).toHaveAttribute('aria-selected', 'true')
    await expect(page.getByRole('tab', { name: 'Ingredients' })).toBeFocused()
    await page.keyboard.press('End')
    await expect(page.getByRole('tab', { name: 'Certifications' })).toHaveAttribute('aria-selected', 'true')
    await expect(page.getByRole('tabpanel')).toHaveAttribute('aria-labelledby', 'pdp-tab-Certifications')

    await page.goto('/journal')
    await page.getByRole('tab', { name: 'All' }).focus()
    await page.keyboard.press('ArrowLeft')
    await expect(page.getByRole('tab', { name: 'Movement' })).toHaveAttribute('aria-selected', 'true')
  })

  test('dialogs keep focus inside and hand it back on close', async ({ page }) => {
    await page.goto('/')
    const search = page.getByRole('button', { name: 'Search' })
    await search.click()
    await expect(page.getByRole('dialog')).toBeVisible()
    for (let i = 0; i < 8; i++) await page.keyboard.press('Tab')
    expect(await page.evaluate(() => !!document.activeElement?.closest('[role=dialog]'))).toBe(true)
    await page.keyboard.press('Escape')
    await expect(page.getByRole('dialog')).toHaveCount(0)
    await expect(search).toBeFocused()
  })

  test('rating on a product page scrolls to the reviews (no hash link)', async ({ page }) => {
    await page.goto('/products/gut-reset')
    await page.getByRole('button', { name: /jump to reviews/ }).click()
    await expect(page).toHaveURL(/\/products\/gut-reset$/)
    await expect(page.getByRole('heading', { name: 'What customers say' })).toBeInViewport()
  })

  test('homepage quiz teaser carries the answer and continues at question 2 of 5', async ({ page }) => {
    await page.goto('/?explorer=2d')
    await expect(page.getByText('Question 1 of 5')).toBeVisible()
    await page.getByRole('button', { name: 'Digestion' }).click()
    await page.getByRole('link', { name: /Next question/ }).click()
    await expect(page.getByTestId('quiz-progress')).toHaveText('Question 2 of 5')
    await page.getByRole('button', { name: 'Back' }).click()
    await expect(page.getByRole('button', { name: /Digestive/ })).toHaveAttribute('aria-pressed', 'true')
  })
})

test.describe('mobile', () => {
  test.skip(({ isMobile }) => !isMobile, 'mobile only')

  test('checkout shows a collapsible order summary above the form', async ({ page }) => {
    await seed(page)
    await page.goto('/checkout')
    const toggle = page.getByRole('button', { name: /Show order summary · 3 items/ })
    await expect(toggle).toBeInViewport()
    await expect(page.getByText('In your bag')).toBeHidden()
    await toggle.tap()
    await expect(page.getByRole('button', { name: /Hide order summary/ })).toHaveAttribute('aria-expanded', 'true')
    await expect(page.getByText('Subtotal')).toBeVisible()
  })

  test('quick view is reachable without hover on touch screens', async ({ page }) => {
    await page.goto('/shop')
    const card = page.locator('[data-testid=product-card][data-slug="prime"]')
    await expect(card.getByRole('button', { name: 'Quick view' })).toHaveCSS('opacity', '1')
  })

  test('the WhatsApp bubble steps aside for the explorer selection sheet', async ({ page }) => {
    await page.goto('/?explorer=2d')
    const bubble = page.getByRole('button', { name: /WhatsApp/ })
    await expect(bubble).toBeVisible()
    await page.locator('#explore').scrollIntoViewIfNeeded()
    await page.locator('[data-hotspot="hair-scalp"]').tap()
    await expect(page.getByTestId('region-sheet')).toBeVisible()
    await expect(bubble).toBeHidden()
  })
})
