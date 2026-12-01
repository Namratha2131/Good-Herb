import { describe, expect, it } from 'vitest'
import { act, renderHook } from '@testing-library/react'
import type { ReactNode } from 'react'
import { recommend, EMPTY_ANSWERS } from './quiz'
import { PRODUCTS, formatPrice, displayPrice } from './products'
import { sortProducts, SHOP_GOALS } from './shop'
import { INGREDIENTS } from './ingredients'
import { ARTICLES } from './journal'
import { CartProvider, useCart, DEMO_PROMO } from '../cart/CartContext'

describe('quiz recommendations', () => {
  it('recommends the mapped product for each chosen focus area', () => {
    const r = recommend({ ...EMPTY_ANSWERS, focus: ['hair-scalp', 'abdomen'], who: 'woman', age: 'under-30', day: 'varied', evening: 'easy' })
    expect(r.primary.map((p) => p.product.slug)).toEqual(['rooted', 'gut-reset'])
  })

  it("leaves women's wellness out for men and says so", () => {
    const r = recommend({ ...EMPTY_ANSWERS, focus: ['womens-wellness', 'abdomen'], who: 'man' })
    expect(r.primary.map((p) => p.product.slug)).toEqual(['gut-reset'])
    expect(r.excluded).toEqual(["Women's wellness"])
  })

  it('adds gentle extra suggestions from the other answers, never duplicating', () => {
    const r = recommend({ focus: ['face-skin'], who: 'woman', age: '60-plus', day: 'active', evening: 'late' })
    const slugs = [...r.primary, ...r.secondary].map((x) => x.product.slug)
    expect(new Set(slugs).size).toBe(slugs.length)
    expect(r.secondary.map((x) => x.product.slug)).toEqual(['night-mode', 'active-50-plus', 'bone-daily'])
  })
})

describe('labelled placeholders', () => {
  it('labels every sample price', () => {
    for (const p of PRODUCTS) {
      expect(displayPrice(p).isSample).toBe(true)
      expect(formatPrice(p)).toMatch(/\(sample\)$/)
    }
  })

  it('library and journal copy contain no claim words', () => {
    const banned = /\b(cure|cures|treat|treats|heals?|prevents?|disease|clinically|guarantee|boosts? immunity)\b/i
    for (const i of INGREDIENTS) expect([i.summary, ...i.story].join(' ')).not.toMatch(banned)
    for (const a of ARTICLES) {
      const text = a.body.map((b) => (b.type === 'list' ? b.items.join(' ') : b.text)).join(' ')
      expect(text).not.toMatch(banned)
    }
  })
})

describe('shop', () => {
  it('covers all nine products across the goal filters', () => {
    expect(new Set(SHOP_GOALS.flatMap((g) => g.slugs)).size).toBe(9)
  })
  it('sorts by sample price', () => {
    const asc = sortProducts(PRODUCTS, 'price-asc').map((p) => displayPrice(p).amount)
    expect(asc).toEqual([...asc].sort((a, b) => a - b))
  })
})

describe('bag totals', () => {
  const wrapper = ({ children }: { children: ReactNode }) => <CartProvider>{children}</CartProvider>

  it('adds, merges quantities, applies the demo promo and free shipping threshold', () => {
    const { result } = renderHook(() => useCart(), { wrapper })
    act(() => result.current.add(['gut-reset'])) // 599 sample
    expect(result.current.totals).toMatchObject({ subtotal: 599, shipping: 79, total: 678, isSample: true })
    act(() => result.current.add(['gut-reset']))
    expect(result.current.lines).toEqual([{ slug: 'gut-reset', qty: 2 }])
    expect(result.current.totals).toMatchObject({ subtotal: 1198, shipping: 0, total: 1198 })
    act(() => {
      expect(result.current.applyPromo('nope')).toBe(false)
    })
    act(() => {
      result.current.applyPromo(DEMO_PROMO.code.toLowerCase())
    })
    expect(result.current.totals).toMatchObject({ discount: 120, total: 1078 })
    act(() => result.current.setQty('gut-reset', 0))
    expect(result.current.count).toBe(0)
  })
})
