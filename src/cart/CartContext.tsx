import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react'
import { useLocalState } from '../store/useLocalState'
import { displayPrice, FREE_SHIPPING_THRESHOLD, PRODUCTS_BY_SLUG, SAMPLE_SHIPPING_FEE } from '../data/products'

/**
 * Frontend-only bag for the prototype: product slug → quantity.
 * Totals use the labelled sample prices; no payment or order is ever sent anywhere.
 */
export interface CartLine {
  slug: string
  qty: number
}

/** Demo promo code shown on the bag page. */
export const DEMO_PROMO = { code: 'GOODHERB10', percent: 10 }

interface CartValue {
  lines: CartLine[]
  /** Kept for Phase 2 callers: slug → quantity. */
  items: ReadonlyMap<string, number>
  count: number
  has: (slug: string) => boolean
  add: (slugs: string[], qty?: number) => void
  setQty: (slug: string, qty: number) => void
  remove: (slug: string) => void
  clear: () => void
  promo: string | null
  applyPromo: (code: string) => boolean
  removePromo: () => void
  totals: { subtotal: number; discount: number; shipping: number; total: number; isSample: boolean }
  drawerOpen: boolean
  openDrawer: () => void
  closeDrawer: () => void
}

const CartContext = createContext<CartValue | null>(null)

export function CartProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useLocalState<CartLine[]>('bag', [], (raw) =>
    Array.isArray(raw) ? (raw as CartLine[]).filter((l) => PRODUCTS_BY_SLUG[l.slug] && l.qty > 0) : [],
  )
  const [promo, setPromo] = useLocalState<string | null>('promo', null)
  const [drawerOpen, setDrawerOpen] = useState(false)

  const add = useCallback(
    (slugs: string[], qty = 1) => {
      setLines((prev) => {
        const next = [...prev]
        for (const s of new Set(slugs)) {
          const i = next.findIndex((l) => l.slug === s)
          if (i >= 0) next[i] = { ...next[i], qty: Math.min(10, next[i].qty + qty) }
          else next.push({ slug: s, qty })
        }
        return next
      })
    },
    [setLines],
  )
  const setQty = useCallback(
    (slug: string, qty: number) =>
      setLines((prev) => (qty <= 0 ? prev.filter((l) => l.slug !== slug) : prev.map((l) => (l.slug === slug ? { ...l, qty: Math.min(10, qty) } : l)))),
    [setLines],
  )
  const remove = useCallback((slug: string) => setLines((prev) => prev.filter((l) => l.slug !== slug)), [setLines])
  const clear = useCallback(() => {
    setLines([])
    setPromo(null)
  }, [setLines, setPromo])

  const applyPromo = useCallback(
    (code: string) => {
      const ok = code.trim().toUpperCase() === DEMO_PROMO.code
      if (ok) setPromo(DEMO_PROMO.code)
      return ok
    },
    [setPromo],
  )

  const value = useMemo<CartValue>(() => {
    let subtotal = 0
    let isSample = false
    for (const l of lines) {
      const p = PRODUCTS_BY_SLUG[l.slug]
      const price = displayPrice(p)
      subtotal += price.amount * l.qty
      isSample ||= price.isSample
    }
    const discount = promo ? Math.round((subtotal * DEMO_PROMO.percent) / 100) : 0
    const shipping = subtotal === 0 || subtotal - discount >= FREE_SHIPPING_THRESHOLD ? 0 : SAMPLE_SHIPPING_FEE
    return {
      lines,
      items: new Map(lines.map((l) => [l.slug, l.qty])),
      count: lines.reduce((a, l) => a + l.qty, 0),
      has: (slug) => lines.some((l) => l.slug === slug),
      add,
      setQty,
      remove,
      clear,
      promo,
      applyPromo,
      removePromo: () => setPromo(null),
      totals: { subtotal, discount, shipping, total: subtotal - discount + shipping, isSample },
      drawerOpen,
      openDrawer: () => setDrawerOpen(true),
      closeDrawer: () => setDrawerOpen(false),
    }
  }, [lines, promo, add, setQty, remove, clear, applyPromo, setPromo, drawerOpen])

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

/** The bag, or null when rendered outside a CartProvider (e.g. the explorer used on its own). */
export function useCartOptional(): CartValue | null {
  return useContext(CartContext)
}

export function useCart(): CartValue {
  const c = useContext(CartContext)
  if (!c) throw new Error('useCart must be used inside CartProvider')
  return c
}
