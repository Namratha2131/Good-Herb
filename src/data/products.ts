/**
 * Good Herb product catalogue (frontend prototype).
 *
 * Two kinds of data live here:
 *  - Confirmed product facts (description, ingredients, usage, pack size,
 *    price, certifications). These are `null` until Good Herb supplies them.
 *  - `sample` values that exist only so the prototype can demonstrate
 *    prices, totals and ratings. The UI always labels them as samples.
 * Nothing here is a real price, rating, ingredient or claim.
 */
export type ProductShape = 'jar' | 'bottle' | 'dropper'

export interface Product {
  slug: string
  name: string
  /** Wellness category shown on cards and in the explorer. */
  category: string
  /** Short positioning line (design copy, not a claim). */
  tagline: string
  shape: ProductShape
  tone: string
  /** Approved copy and label data. `null` = not yet supplied. */
  description: string | null
  ingredients: string[] | null
  usage: string | null
  packSize: string | null
  priceInr: number | null
  certifications: string[] | null
  /** Placeholder values for the prototype only. Always shown with a "sample" label. */
  sample: { priceInr: number; rating: number; reviewCount: number; bestseller?: boolean; isNew?: boolean }
}

const pending = {
  description: null,
  ingredients: null,
  usage: null,
  packSize: null,
  priceInr: null,
  certifications: null,
} satisfies Partial<Product>

export const PRODUCTS: Product[] = [
  { slug: 'rooted', name: 'Rooted', category: 'Hair & scalp', tagline: 'A daily ritual of care, from the roots.', shape: 'dropper', tone: '#EFE3D2', ...pending, sample: { priceInr: 749, rating: 4.7, reviewCount: 128, isNew: true } },
  { slug: 'glow-daily', name: 'Glow Daily', category: 'Face & skin', tagline: 'Your everyday skin ritual, rooted in nature.', shape: 'dropper', tone: '#E9E6DF', ...pending, sample: { priceInr: 699, rating: 4.8, reviewCount: 214, bestseller: true } },
  { slug: 'gut-reset', name: 'Gut Reset', category: 'Digestive wellness', tagline: 'A gentle daily ritual for digestive comfort.', shape: 'bottle', tone: '#EFE3D2', ...pending, sample: { priceInr: 599, rating: 4.6, reviewCount: 187, bestseller: true } },
  { slug: 'night-mode', name: 'Night Mode', category: 'Sleep & recovery', tagline: 'Create a gentler evening rhythm.', shape: 'jar', tone: '#E3E7DB', ...pending, sample: { priceInr: 649, rating: 4.8, reviewCount: 241, bestseller: true } },
  { slug: 'prime', name: 'Prime', category: 'Daily vitality', tagline: 'A steady rhythm for everyday energy.', shape: 'bottle', tone: '#E9E6DF', ...pending, sample: { priceInr: 799, rating: 4.5, reviewCount: 96 } },
  { slug: 'her-balance', name: 'Her Balance', category: "Women's wellness", tagline: 'Balance and care through every phase.', shape: 'dropper', tone: '#EFE3D2', ...pending, sample: { priceInr: 749, rating: 4.7, reviewCount: 152 } },
  { slug: 'daily-defence', name: 'Daily Defence', category: 'Whole-body wellness', tagline: 'Herbal support for every season.', shape: 'jar', tone: '#E3E7DB', ...pending, sample: { priceInr: 549, rating: 4.6, reviewCount: 173, bestseller: true } },
  { slug: 'active-50-plus', name: 'Active 50+', category: 'Healthy ageing', tagline: 'Move through every decade with ease.', shape: 'bottle', tone: '#E3E7DB', ...pending, sample: { priceInr: 849, rating: 4.6, reviewCount: 88, isNew: true } },
  { slug: 'bone-daily', name: 'Bone Daily', category: 'Bone health', tagline: 'A daily foundation for an active life.', shape: 'jar', tone: '#E9E6DF', ...pending, sample: { priceInr: 699, rating: 4.5, reviewCount: 71 } },
]

export const PRODUCTS_BY_SLUG: Record<string, Product> = Object.fromEntries(
  PRODUCTS.map((p) => [p.slug, p]),
)

export function getProduct(slug: string | undefined): Product | undefined {
  return slug ? PRODUCTS_BY_SLUG[slug] : undefined
}

/** The price to show and whether it is a placeholder. */
export function displayPrice(p: Product): { amount: number; isSample: boolean } {
  return p.priceInr == null ? { amount: p.sample.priceInr, isSample: true } : { amount: p.priceInr, isSample: false }
}

export const inr = (n: number) => `₹${Math.round(n).toLocaleString('en-IN')}`

/** Price as text, marked when it is a sample. */
export function formatPrice(p: Product): string {
  const { amount, isSample } = displayPrice(p)
  return isSample ? `${inr(amount)} (sample)` : inr(amount)
}

/** Rendered packshot images (3D-rendered placeholders until real photography exists). */
export function productImages(p: Product): string[] {
  const base = `${import.meta.env.BASE_URL}images/products/${p.slug}`
  return [`${base}-1.webp`, `${base}-2.webp`]
}

export const FREE_SHIPPING_THRESHOLD = 999
export const SAMPLE_SHIPPING_FEE = 79
