import { expect, test, type Page } from '@playwright/test'

const ROUTES = [
  '/', '/shop', '/products/night-mode', '/quiz', '/ingredients', '/ingredients/turmeric', '/journal',
  '/journal/dinacharya-daily-rhythm', '/about', '/our-story', '/wishlist', '/cart', '/checkout', '/account', '/nowhere',
]

const card = (page: Page, slug: string) => page.locator(`[data-testid=product-card][data-slug="${slug}"]`)

test.describe('Prototype pages (desktop)', () => {
  test.skip(({ isMobile }) => isMobile, 'desktop only')

  test('every page renders with shared navigation and no console errors', async ({ page }) => {
    const errors: string[] = []
    page.on('pageerror', (e) => errors.push(e.message))
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
    for (const r of ROUTES) {
      await page.goto(r)
      await expect(page.getByRole('navigation', { name: 'Main' })).toBeVisible()
      await expect(page.locator('main')).toBeVisible()
      await expect(page.locator('footer')).toBeVisible()
    }
    expect(errors).toEqual([])
  })

  test('header navigation reaches every section', async ({ page }) => {
    await page.goto('/')
    const nav = page.getByRole('navigation', { name: 'Main' })
    for (const [name, url, testid] of [['Shop', /\/shop$/, 'shop-page'], ['Wellness Quiz', /\/quiz$/, 'quiz-page'], ['Ingredients', /\/ingredients$/, 'ingredients-page'], ['Journal', /\/journal$/, 'journal-page'], ['About', /\/about$/, 'about-page']] as const) {
      await nav.getByRole('link', { name }).click()
      await expect(page).toHaveURL(url)
      await expect(page.getByTestId(testid)).toBeVisible()
    }
  })

  test('shop: goal filter, price filter, search, sort and quick view', async ({ page }) => {
    await page.goto('/shop')
    await expect(page.getByTestId('result-count')).toHaveText('9 products')
    await page.getByRole('complementary', { name: 'Filters' }).getByLabel('Healthy ageing & bones').check()
    await expect(page.getByTestId('result-count')).toHaveText('2 products')
    await expect(page).toHaveURL(/goal=ageing-bones/)
    await page.getByRole('button', { name: 'Clear all' }).click()
    await page.getByRole('complementary', { name: 'Filters' }).getByLabel('Over ₹750').check()
    await expect(page.getByTestId('result-count')).toHaveText('2 products')
    await page.getByRole('button', { name: 'Clear all' }).click()
    await page.getByPlaceholder('Search products').fill('glow')
    await expect(page.getByTestId('result-count')).toHaveText('1 product')
    await page.getByPlaceholder('Search products').fill('')
    await page.getByRole('combobox').selectOption('price-asc')
    await expect(page.getByTestId('product-card').first()).toHaveAttribute('data-slug', 'daily-defence')
    await card(page, 'prime').hover()
    await card(page, 'prime').getByRole('button', { name: 'Quick view' }).click()
    const qv = page.getByTestId('quick-view')
    await expect(qv.getByRole('heading', { name: 'Prime' })).toBeVisible()
    await qv.getByRole('button', { name: 'Increase quantity' }).click()
    await qv.getByRole('button', { name: 'Add to bag' }).click()
    await expect(page.getByTestId('bag-count')).toHaveText('2')
  })

  test('homepage goal cards open the filtered shop', async ({ page }) => {
    await page.goto('/')
    await page.getByRole('link', { name: /Digestive wellness/ }).first().click()
    await expect(page).toHaveURL(/\/shop\?goal=digestion/)
    await expect(page.getByTestId('result-count')).toHaveText('1 product')
  })

  test('product page: images, tabs, quantity, bag, wishlist and the body explorer link', async ({ page }) => {
    await page.goto('/products/rooted')
    await expect(page.getByRole('heading', { level: 1, name: 'Rooted' })).toBeVisible()
    await expect(page.getByText('Sample price').first()).toBeVisible()
    await page.getByRole('tab', { name: 'Show image 2' }).click()
    await expect(page.getByRole('tab', { name: 'Show image 2' })).toHaveAttribute('aria-selected', 'true')
    await page.getByRole('tab', { name: 'Ingredients' }).click()
    await expect(page.getByText('Full ingredient list, exactly as on the label')).toBeVisible()
    await page.getByRole('main').getByRole('button', { name: 'Increase quantity' }).first().click()
    await page.getByRole('main').getByRole('button', { name: 'Add to bag', exact: true }).first().click()
    await expect(page.getByTestId('bag-count')).toHaveText('2')
    await page.getByRole('button', { name: 'Save to wishlist' }).click()
    await expect(page.getByTestId('wishlist-count')).toHaveText('1')
    await page.getByRole('link', { name: /See it on the body explorer/ }).click()
    await expect(page.getByTestId('region-list').getByRole('button', { name: 'Hair & scalp' })).toHaveAttribute('aria-pressed', 'true')
  })

  test('all nine product pages exist', async ({ page }) => {
    for (const slug of ['rooted', 'glow-daily', 'gut-reset', 'night-mode', 'prime', 'her-balance', 'daily-defence', 'active-50-plus', 'bone-daily']) {
      await page.goto(`/products/${slug}`)
      await expect(page.getByTestId('product-page')).toHaveAttribute('data-slug', slug)
      await expect(page.locator('main img').first()).toHaveJSProperty('complete', true)
    }
  })

  test('quiz: five questions, results and add to bag', async ({ page }) => {
    await page.goto('/quiz')
    await page.getByRole('button', { name: /Start the quiz/ }).click()
    await expect(page.getByTestId('quiz-progress')).toHaveText('Question 1 of 5')
    await page.getByRole('button', { name: /Sleep & recovery/ }).click()
    await page.getByRole('button', { name: /Hair & scalp care/ }).click()
    await page.getByRole('button', { name: 'Continue' }).click()
    for (const a of ['Myself (man)', '60 and over', 'Active, I train most days', 'I wind down easily']) {
      await page.getByRole('button', { name: a }).click()
    }
    const results = page.getByTestId('quiz-results')
    await expect(results.getByRole('heading', { level: 1 })).toHaveText('Your 2 rituals')
    await expect(results.getByRole('link', { name: 'Night Mode', exact: true })).toBeVisible()
    await expect(results.getByRole('link', { name: 'Rooted', exact: true })).toBeVisible()
    await expect(results.getByRole('link', { name: 'Active 50+', exact: true })).toBeVisible()
    await results.getByRole('button', { name: /Add my rituals to bag/ }).click()
    await expect(page.getByTestId('bag-count')).toHaveText('2')
  })

  test('ingredients: filter, search and detail navigation', async ({ page }) => {
    await page.goto('/ingredients')
    await expect(page.getByTestId('ingredient-count')).toHaveText('15 ingredients')
    await page.getByRole('button', { name: 'Rhizome', exact: true }).click()
    await expect(page.getByTestId('ingredient-count')).toHaveText('3 ingredients')
    await page.getByRole('button', { name: 'All', exact: true }).click()
    await page.getByPlaceholder(/Search by name/).fill('withania')
    await expect(page.getByTestId('ingredient-card')).toHaveCount(1)
    await page.getByTestId('ingredient-card').click()
    await expect(page.getByRole('heading', { level: 1, name: 'Ashwagandha' })).toBeVisible()
    await expect(page.getByText('Awaiting label data')).toBeVisible()
    await page.getByRole('link', { name: /Next/ }).click()
    await expect(page.getByRole('heading', { level: 1, name: 'Turmeric' })).toBeVisible()
  })

  test('journal: category tabs and article page', async ({ page }) => {
    await page.goto('/journal')
    await page.getByRole('tab', { name: 'Herbal ingredients' }).click()
    await expect(page.getByTestId('article-card')).toHaveCount(1)
    await page.getByTestId('article-card').click()
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Meet ashwagandha')
    await expect(page.getByText('Draft article')).toBeVisible()
  })

  test('search overlay finds products, ingredients and articles', async ({ page }) => {
    await page.goto('/')
    await page.getByRole('button', { name: 'Search' }).click()
    await page.getByLabel('Search Good Herb').fill('ashwagandha')
    const results = page.getByTestId('search-results')
    await expect(results.getByText('Ingredients · 1')).toBeVisible()
    await results.getByRole('button', { name: /Ashwagandha/ }).first().click()
    await expect(page).toHaveURL(/\/ingredients\/ashwagandha$/)
  })

  test('wishlist: save, move to bag and empty state', async ({ page }) => {
    await page.goto('/shop')
    await card(page, 'night-mode').getByRole('button', { name: /Save Night Mode/ }).click()
    await card(page, 'prime').getByRole('button', { name: /Save Prime/ }).click()
    await expect(page.getByTestId('wishlist-count')).toHaveText('2')
    await page.getByTestId('wishlist-link').click()
    await expect(page.getByTestId('wishlist-item')).toHaveCount(2)
    await page.getByRole('button', { name: 'Move to bag' }).first().click()
    await expect(page.getByTestId('wishlist-item')).toHaveCount(1)
    await expect(page.getByTestId('bag-count')).toHaveText('1')
    await page.getByRole('button', { name: /Remove .* from wishlist/ }).click()
    await expect(page.getByText('Nothing saved yet')).toBeVisible()
  })

  test('bag → checkout → confirmation → order history', async ({ page }) => {
    await page.goto('/shop')
    await card(page, 'gut-reset').getByRole('button', { name: 'Add to bag' }).click()
    await card(page, 'prime').getByRole('button', { name: 'Add to bag' }).click()
    await page.getByTestId('bag-button').click()
    await page.getByRole('dialog', { name: 'Your bag' }).getByRole('button', { name: 'View bag' }).click()
    await expect(page.getByTestId('cart-line')).toHaveCount(2)
    await page.getByLabel('Promo code').fill('GOODHERB10')
    await page.getByRole('button', { name: 'Apply' }).click()
    await expect(page.getByTestId('order-total')).toContainText('₹1,258') // (599 + 799) − 10%
    await page.locator('[data-slug="prime"]').getByRole('button', { name: 'Increase quantity' }).click()
    await expect(page.getByTestId('order-total')).toContainText('₹1,977')
    await page.getByRole('button', { name: /Secure checkout/ }).click()
    await page.getByRole('button', { name: 'Continue to delivery' }).click()
    await expect(page.getByText('Enter a valid email address')).toBeVisible()
    await page.getByRole('button', { name: 'Fill with demo details' }).click()
    await page.getByRole('button', { name: 'Continue to delivery' }).click()
    await page.getByRole('radio', { name: /Express delivery/ }).click()
    await page.getByRole('button', { name: 'Continue to payment' }).click()
    await expect(page.getByText(/no card fields on purpose/)).toHaveCount(0)
    await page.getByRole('radio', { name: /Credit or debit card/ }).click()
    await expect(page.getByText(/no card fields on purpose/)).toBeVisible()
    await page.getByRole('button', { name: 'Review order' }).click()
    await page.getByTestId('place-order').click()
    await expect(page).toHaveURL(/\/checkout\/confirmation\/GH-DEMO-/)
    const id = await page.getByTestId('order-id').textContent()
    await expect(page.getByTestId('bag-count')).toHaveCount(0)
    await page.getByRole('link', { name: 'View order' }).click()
    await page.getByRole('button', { name: 'Continue as demo customer' }).click()
    await expect(page.getByTestId('order-detail').getByRole('heading', { level: 1 })).toHaveText(id!)
    await page.getByRole('link', { name: 'All orders' }).click()
    await expect(page.getByTestId('order-card')).toHaveCount(3) // the new demo order + two labelled samples
    await page.getByRole('button', { name: 'Sign out' }).click()
    await expect(page.getByTestId('sign-in')).toBeVisible()
  })

  test('the bag survives a page reload', async ({ page }) => {
    await page.goto('/products/glow-daily')
    await page.getByRole('main').getByRole('button', { name: 'Add to bag', exact: true }).first().click()
    await page.reload()
    await expect(page.getByTestId('bag-count')).toHaveText('1')
  })
})

test.describe('Prototype pages (mobile)', () => {
  test.skip(({ isMobile }) => !isMobile, 'mobile only')

  test('no page scrolls sideways on a phone', async ({ page }) => {
    for (const r of ROUTES) {
      await page.goto(r)
      await page.waitForTimeout(150)
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
      expect(overflow, r).toBeLessThanOrEqual(0)
    }
  })

  test('menu drawer navigates', async ({ page }) => {
    await page.goto('/')
    await page.getByRole('button', { name: 'Open menu' }).tap()
    await page.getByRole('navigation', { name: 'Mobile' }).getByRole('link', { name: 'Journal' }).tap()
    await expect(page).toHaveURL(/\/journal$/)
  })

  test('shop filter sheet and sticky product bar', async ({ page }) => {
    await page.goto('/shop')
    await page.getByRole('button', { name: /^Filters/ }).tap()
    await page.getByRole('dialog').getByText('Sleep & recovery').tap()
    await page.getByRole('button', { name: 'Show 1' }).tap()
    await expect(page.getByTestId('result-count')).toHaveText('1 product')
    await page.getByTestId('product-card').getByRole('link', { name: 'Night Mode' }).first().tap()
    await page.locator('.fixed.inset-x-0.bottom-0').getByRole('button', { name: 'Add to bag' }).tap()
    await expect(page.getByTestId('bag-count')).toHaveText('1')
  })
})
