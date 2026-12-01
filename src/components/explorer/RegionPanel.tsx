import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, ChevronUp, MousePointerClick, ShoppingBag, X } from 'lucide-react'
import { formatPrice } from '../../data/products'
import { ProductArt } from '../product/ProductArt'
import type { CombinedProduct } from './selection'
import type { BodyRegion } from './types'

export const DISCLAIMER =
  'For wellness discovery only. This experience does not diagnose, treat or prevent any condition. Speak to a qualified practitioner about health concerns.'

const EASE = [0.22, 1, 0.36, 1] as const

export interface SelectionPanelProps {
  regions: BodyRegion[]
  /** Selected regions that don't apply to the current model (kept for later). */
  hidden: BodyRegion[]
  products: CombinedProduct[]
  onRemove: (id: string) => void
  onClearAll: () => void
  onViewProduct: (slug: string) => void
  onViewAll: (slugs: string[]) => void
  /** Omit to hide the "Add selected to bag" action. */
  onAddAll?: (slugs: string[]) => void
}

const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`

function SelectedList(props: Pick<SelectionPanelProps, 'regions' | 'hidden' | 'onRemove'> & { compact?: boolean }) {
  return (
    <>
      <ul className={props.compact ? 'flex flex-wrap gap-2' : 'flex flex-col gap-2'} data-testid="selected-list">
        <AnimatePresence initial={false}>
          {props.regions.map((r) =>
            props.compact ? (
              <motion.li
                key={r.id}
                layout
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.15 } }}
                transition={{ duration: 0.25, ease: EASE }}
                className="flex items-center rounded-full border border-sage/60 bg-sage/25 py-0.5 pl-3.5 pr-0.5"
                data-region={r.id}
                title={r.description}
              >
                <span className="text-sm font-semibold text-deep">{r.category}</span>
                <button
                  type="button"
                  onClick={() => props.onRemove(r.id)}
                  aria-label={`Remove ${r.label}`}
                  className="flex h-10 w-10 items-center justify-center rounded-full text-forest transition-colors hover:bg-forest/10"
                >
                  <X size={15} aria-hidden="true" />
                </button>
              </motion.li>
            ) : (
              <motion.li
                key={r.id}
                layout
                initial={{ opacity: 0, y: 8, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, x: -16, transition: { duration: 0.18 } }}
                transition={{ duration: 0.3, ease: EASE }}
                className="flex items-start gap-3 rounded-2xl border border-sage/50 bg-sage/15 py-3 pl-4 pr-1.5"
                data-region={r.id}
              >
                <span className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full bg-sage ring-2 ring-sage/30" aria-hidden="true" />
                <div className="min-w-0 flex-1">
                  <p className="eyebrow">{r.category}</p>
                  <h3 className="font-serif text-[22px] font-semibold leading-tight text-deep">{r.label}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-ink-soft">{r.description}</p>
                </div>
                <button
                  type="button"
                  onClick={() => props.onRemove(r.id)}
                  aria-label={`Remove ${r.label}`}
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-forest transition-colors hover:bg-forest/10"
                >
                  <X size={16} aria-hidden="true" />
                </button>
              </motion.li>
            ),
          )}
        </AnimatePresence>
      </ul>
      {props.hidden.length > 0 && (
        <p className="text-xs leading-relaxed text-ink-muted" data-testid="hidden-selections">
          Kept for the other model: {props.hidden.map((r) => r.label).join(', ')}. It returns when you switch back.
        </p>
      )}
    </>
  )
}

function ProductCollection(props: Pick<SelectionPanelProps, 'products' | 'onViewProduct'>) {
  return (
    <div>
      <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-ink-muted">
        Your Good Herb rituals · <span data-testid="product-count">{props.products.length}</span>
      </p>
      <ul className="grid grid-cols-1 gap-2" data-testid="product-collection">
        <AnimatePresence initial={false}>
          {props.products.map(({ product, regions }) => (
            <motion.li
              key={product.slug}
              layout
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, transition: { duration: 0.15 } }}
              transition={{ duration: 0.3, ease: EASE }}
              className="flex min-w-0 items-center gap-3 rounded-2xl border border-forest/10 bg-white p-2.5"
              data-testid="region-product"
              data-slug={product.slug}
            >
              <div className="flex h-16 w-14 shrink-0 items-center justify-center rounded-xl" style={{ background: product.tone }}>
                <ProductArt name={product.name} shape={product.shape} className="h-13" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-serif text-xl font-semibold leading-tight text-deep">{product.name}</p>
                <p className="line-clamp-2 text-xs text-ink-muted">
                  For {regions.map((r) => r.label).join(', ')} · {formatPrice(product)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => props.onViewProduct(product.slug)}
                aria-label={`View product: ${product.name}`}
                className="min-h-11 shrink-0 rounded-full border border-forest/25 px-4 text-sm font-semibold text-forest transition-colors hover:bg-forest hover:text-cream"
              >
                View
              </button>
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
    </div>
  )
}

function Actions(props: Pick<SelectionPanelProps, 'products' | 'onViewAll' | 'onAddAll'>) {
  const [added, setAdded] = useState(0)
  const slugs = props.products.map((p) => p.product.slug)
  useEffect(() => {
    if (!added) return
    const t = window.setTimeout(() => setAdded(0), 3500)
    return () => window.clearTimeout(t)
  }, [added])
  return (
    <div className="flex flex-col gap-2">
      <button type="button" className="btn-primary w-full" onClick={() => props.onViewAll(slugs)}>
        View all selected products ({slugs.length}) <ArrowRight size={18} aria-hidden="true" />
      </button>
      {props.onAddAll && (
        <button
          type="button"
          className="btn-secondary w-full"
          onClick={() => {
            props.onAddAll!(slugs)
            setAdded(slugs.length)
          }}
        >
          <ShoppingBag size={17} aria-hidden="true" /> Add selected to bag
        </button>
      )}
      <p className="min-h-5 text-center text-sm font-semibold text-forest" role="status" data-testid="bag-status">
        {added ? `Added ${plural(added, 'ritual')} to your bag` : ''}
      </p>
    </div>
  )
}

function Header(props: { count: number; onClearAll: () => void }) {
  return (
    <div className="flex items-start justify-between gap-3">
      <div>
        <p className="eyebrow">Your wellness areas</p>
        <p className="mt-1 font-serif text-3xl font-medium text-deep" data-testid="selection-count">
          {plural(props.count, 'area')} selected
        </p>
      </div>
      <button type="button" onClick={props.onClearAll} className="min-h-11 rounded-full px-3 text-sm font-semibold text-forest underline-offset-4 hover:underline">
        Clear all
      </button>
    </div>
  )
}

/** Desktop and tablet: every selected area, the combined rituals and the actions. */
export function SelectionPanel(props: SelectionPanelProps) {
  const has = props.regions.length > 0
  return (
    <aside
      aria-label="Selected wellness areas"
      className="relative flex h-[540px] flex-col overflow-hidden rounded-[28px] bg-[#FBF8F1] shadow-[0_12px_40px_rgba(16,42,34,0.08)] md:h-[620px]"
      data-testid="region-panel"
    >
      <AnimatePresence mode="wait" initial={false}>
        {has ? (
          <motion.div key="list" className="flex min-h-0 flex-1 flex-col" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
            <div className="px-6 pt-6">
              <Header count={props.regions.length} onClearAll={props.onClearAll} />
            </div>
            <div className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto px-6 py-4">
              {/* One area: show its description. Several: keep them compact so the rituals stay in view. */}
              <SelectedList regions={props.regions} hidden={props.hidden} onRemove={props.onRemove} compact={props.regions.length > 1} />
              <ProductCollection products={props.products} onViewProduct={props.onViewProduct} />
              <p className="text-xs leading-relaxed text-ink-muted">{DISCLAIMER}</p>
            </div>
            <div className="border-t border-forest/10 px-6 pb-3 pt-4">
              <Actions products={props.products} onViewAll={props.onViewAll} onAddAll={props.onAddAll} />
            </div>
          </motion.div>
        ) : (
          <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex flex-1 flex-col justify-center gap-4 p-7 text-center">
            <MousePointerClick className="mx-auto text-earth" size={36} aria-hidden="true" />
            <p className="font-serif text-3xl text-deep">Choose your wellness areas</p>
            <p className="mx-auto max-w-[290px] text-[15px] leading-relaxed text-ink-soft">
              Tap one or more glowing points on the body, or pick from the list. Tap again to remove.
            </p>
            {props.hidden.length > 0 && <SelectedList regions={[]} hidden={props.hidden} onRemove={props.onRemove} />}
            <p className="mt-6 text-xs leading-relaxed text-ink-muted">{DISCLAIMER}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </aside>
  )
}

/**
 * Mobile: a bottom sheet that peeks while you keep selecting (count and rituals),
 * and expands to the full list. Drag up or tap to expand; drag down to tuck it away.
 */
export function SelectionSheet(props: SelectionPanelProps) {
  const [open, setOpen] = useState(false)
  const count = props.regions.length
  useEffect(() => {
    if (count === 0) setOpen(false)
  }, [count])
  // While the sheet is up, tell the page so floating buttons (the WhatsApp bubble) step aside.
  useEffect(() => {
    if (count === 0) return
    document.documentElement.dataset.explorerSheet = 'open'
    return () => { delete document.documentElement.dataset.explorerSheet }
  }, [count])

  return (
    <AnimatePresence>
      {count > 0 && (
        <motion.div
          key="sheet"
          role="region"
          aria-label="Selected wellness areas"
          data-testid="region-sheet"
          data-state={open ? 'open' : 'peek'}
          className="fixed inset-x-0 bottom-0 z-40 flex max-h-[78vh] flex-col rounded-t-[28px] bg-white shadow-[0_-12px_40px_rgba(16,42,34,0.16)]"
          initial={{ y: '100%' }}
          animate={{ y: 0 }}
          exit={{ y: '100%' }}
          transition={{ type: 'spring', damping: 32, stiffness: 320 }}
          drag="y"
          dragConstraints={{ top: 0, bottom: 0 }}
          dragElastic={{ top: 0.15, bottom: 0.6 }}
          onDragEnd={(_, info) => {
            if (info.offset.y > 60 || info.velocity.y > 500) setOpen(false)
            else if (info.offset.y < -40 || info.velocity.y < -500) setOpen(true)
          }}
        >
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            className="flex w-full flex-col items-center gap-2 px-5 pb-3 pt-2.5 text-left"
            data-testid="sheet-toggle"
          >
            <span className="h-1 w-10 rounded-full bg-[#D6CFC0]" aria-hidden="true" />
            <span className="flex w-full items-center justify-between gap-3">
              <span>
                <span className="block font-serif text-2xl font-semibold text-deep" data-testid="selection-count">
                  {plural(count, 'area')} selected
                </span>
                <span className="block text-sm text-ink-muted">
                  {plural(props.products.length, 'ritual')} · {props.regions.map((r) => r.label).join(', ')}
                </span>
              </span>
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-forest text-cream">
                <ChevronUp size={20} aria-hidden="true" className={`transition-transform duration-300 ${open ? 'rotate-180' : ''}`} />
              </span>
            </span>
          </button>
          <AnimatePresence initial={false}>
            {open && (
              <motion.div
                key="body"
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.3, ease: EASE }}
                className="flex min-h-0 flex-col overflow-hidden"
              >
                <div className="flex min-h-0 flex-col gap-4 overflow-y-auto px-5 pb-3" onPointerDownCapture={(e) => e.stopPropagation()}>
                  <div className="flex justify-end">
                    <button type="button" onClick={props.onClearAll} className="min-h-11 px-2 text-sm font-semibold text-forest underline underline-offset-4">
                      Clear all
                    </button>
                  </div>
                  <SelectedList regions={props.regions} hidden={props.hidden} onRemove={props.onRemove} compact />
                  <ProductCollection products={props.products} onViewProduct={props.onViewProduct} />
                  <p className="text-[11px] leading-snug text-ink-muted">{DISCLAIMER}</p>
                </div>
                <div className="border-t border-forest/10 px-5 pb-4 pt-3">
                  <Actions products={props.products} onViewAll={props.onViewAll} onAddAll={props.onAddAll} />
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
