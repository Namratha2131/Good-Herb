import type { Product } from '../../data/products'
import { ALL_PARTS, type BodyPart, type BodyRegion, type ModelId } from './types'

/**
 * Multi-region selection, as pure functions so they're easy to test.
 *
 * The selection is a Set of region ids, kept in the order people picked them.
 * It is never replaced by a new click: a click adds or removes one id.
 */
export type Selection = ReadonlySet<string>

/** Highlight strength per body part, 0–1. `null` when nothing is selected. */
export type HighlightMap = ReadonlyMap<BodyPart, number> | null

/** Strength used for "whole body", so specific regions still stand out on top of it. */
export const WHOLE_BODY_STRENGTH = 0.45

export function toggleSelection(sel: Selection, id: string): Set<string> {
  const next = new Set(sel)
  if (next.has(id)) next.delete(id)
  else next.add(id)
  return next
}

export function removeFromSelection(sel: Selection, id: string): Set<string> {
  const next = new Set(sel)
  next.delete(id)
  return next
}

/** Selected regions that exist on this model, in the order they were picked. */
export function activeRegions(sel: Selection, regions: BodyRegion[], model: ModelId): BodyRegion[] {
  const byId = new Map(regions.map((r) => [r.id, r]))
  return [...sel].map((id) => byId.get(id)).filter((r): r is BodyRegion => !!r && r.models.includes(model))
}

/** Selected regions kept for the other model only (e.g. women's wellness while viewing the male model). */
export function inactiveRegions(sel: Selection, regions: BodyRegion[], model: ModelId): BodyRegion[] {
  const byId = new Map(regions.map((r) => [r.id, r]))
  return [...sel].map((id) => byId.get(id)).filter((r): r is BodyRegion => !!r && !r.models.includes(model))
}

export interface CombinedProduct {
  product: Product
  /** The selected regions this product was picked for. */
  regions: BodyRegion[]
}

/** One entry per product, never duplicated, in the order the regions were picked. */
export function combineProducts(regions: BodyRegion[], products: Record<string, Product>): CombinedProduct[] {
  const out = new Map<string, CombinedProduct>()
  for (const r of regions) {
    const product = products[r.productSlug]
    if (!product) continue
    const entry = out.get(product.slug)
    if (entry) entry.regions.push(r)
    else out.set(product.slug, { product, regions: [r] })
  }
  return [...out.values()]
}

/** Which parts glow, and how strongly, for a set of selected regions. */
export function highlightFor(regions: BodyRegion[]): HighlightMap {
  if (regions.length === 0) return null
  const map = new Map<BodyPart, number>()
  for (const r of regions) {
    const parts = r.highlight === 'all' ? ALL_PARTS : r.highlight
    const strength = r.highlight === 'all' ? WHOLE_BODY_STRENGTH : 1
    for (const p of parts) map.set(p, Math.max(map.get(p) ?? 0, strength))
  }
  return map
}
