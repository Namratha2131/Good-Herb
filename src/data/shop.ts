import { BODY_REGIONS } from './bodyRegions'
import { displayPrice, type Product } from './products'

/** Shop filters: wellness goals group the nine products (mapping from the body explorer data). */
export const SHOP_GOALS: { id: string; label: string; slugs: string[] }[] = [
  { id: 'hair-skin', label: 'Hair & skin', slugs: ['rooted', 'glow-daily'] },
  { id: 'digestion', label: 'Digestion', slugs: ['gut-reset'] },
  { id: 'sleep', label: 'Sleep & recovery', slugs: ['night-mode'] },
  { id: 'vitality', label: 'Daily vitality', slugs: ['prime'] },
  { id: 'women', label: "Women's wellness", slugs: ['her-balance'] },
  { id: 'whole-body', label: 'Whole-body wellness', slugs: ['daily-defence'] },
  { id: 'ageing-bones', label: 'Healthy ageing & bones', slugs: ['active-50-plus', 'bone-daily'] },
]

export const PRICE_BANDS = [
  { id: 'under-650', label: 'Under ₹650', test: (n: number) => n < 650 },
  { id: '650-750', label: '₹650 – ₹750', test: (n: number) => n >= 650 && n <= 750 },
  { id: 'over-750', label: 'Over ₹750', test: (n: number) => n > 750 },
] as const

export const SORTS = [
  { id: 'featured', label: 'Featured' },
  { id: 'name', label: 'Name A–Z' },
  { id: 'price-asc', label: 'Price: low to high (sample)' },
  { id: 'price-desc', label: 'Price: high to low (sample)' },
  { id: 'rating', label: 'Rating (sample)' },
] as const
export type SortId = (typeof SORTS)[number]['id']

export function sortProducts(list: Product[], sort: SortId) {
  const out = [...list]
  if (sort === 'name') out.sort((a, b) => a.name.localeCompare(b.name))
  if (sort === 'price-asc') out.sort((a, b) => displayPrice(a).amount - displayPrice(b).amount)
  if (sort === 'price-desc') out.sort((a, b) => displayPrice(b).amount - displayPrice(a).amount)
  if (sort === 'rating') out.sort((a, b) => b.sample.rating - a.sample.rating)
  return out
}

/** Body-explorer regions a product is recommended for. */
export const regionsForProduct = (slug: string) => BODY_REGIONS.filter((r) => r.productSlug === slug)
