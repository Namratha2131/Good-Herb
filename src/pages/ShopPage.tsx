import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, Heart, Search, SlidersHorizontal, Sparkles, X } from 'lucide-react'
import { displayPrice, PRODUCTS, type Product } from '../data/products'
import { PRICE_BANDS, SHOP_GOALS, SORTS, sortProducts, type SortId } from '../data/shop'
import { ProductCard } from '../components/product/ProductCard'
import { EmptyState, Modal, PageHeader, PlaceholderTag, Price, ProductImage, QtyStepper, Rating } from '../components/ui/kit'
import { useCart } from '../cart/CartContext'
import { useToast, useWishlist } from '../store/AppStores'

function Filters(props: {
  goals: string[]
  toggleGoal: (id: string) => void
  band: string | null
  setBand: (id: string | null) => void
}) {
  return (
    <div className="space-y-8">
      <fieldset>
        <legend className="eyebrow mb-3">Wellness goal</legend>
        <div className="space-y-1">
          {SHOP_GOALS.map((g) => {
            const on = props.goals.includes(g.id)
            return (
              <label key={g.id} className="flex min-h-11 cursor-pointer items-center gap-3 rounded-xl px-2 hover:bg-white">
                <input type="checkbox" checked={on} onChange={() => props.toggleGoal(g.id)} className="h-[18px] w-[18px] accent-[#183F32]" />
                <span className="flex-1 text-[15px]">{g.label}</span>
                <span className="text-xs text-ink-muted">{g.slugs.length}</span>
              </label>
            )
          })}
        </div>
      </fieldset>
      <fieldset>
        <legend className="eyebrow mb-3 flex items-center gap-2">Price <PlaceholderTag>Sample</PlaceholderTag></legend>
        <div className="space-y-1">
          {[{ id: null, label: 'Any price' }, ...PRICE_BANDS].map((b) => (
            <label key={b.id ?? 'any'} className="flex min-h-11 cursor-pointer items-center gap-3 rounded-xl px-2 hover:bg-white">
              <input type="radio" name="price" checked={props.band === b.id} onChange={() => props.setBand(b.id)} className="h-[18px] w-[18px] accent-[#183F32]" />
              <span className="text-[15px]">{b.label}</span>
            </label>
          ))}
        </div>
      </fieldset>
    </div>
  )
}

export function QuickView({ product, onClose }: { product: Product | null; onClose: () => void }) {
  const cart = useCart()
  const wishlist = useWishlist()
  const toast = useToast()
  const [qty, setQty] = useState(1)
  const [img, setImg] = useState(0)
  return (
    <Modal open={!!product} onClose={onClose} title={product ? `${product.name} quick view` : 'Quick view'} wide>
      {product && (
        <div className="grid md:grid-cols-2" data-testid="quick-view">
          <div className="relative" style={{ background: product.tone }}>
            <ProductImage product={product} index={img} eager className="aspect-[4/5] w-full" />
            <div className="absolute bottom-4 left-4 flex gap-2">
              {[0, 1].map((i) => (
                <button key={i} type="button" aria-label={`Image ${i + 1}`} aria-pressed={img === i} onClick={() => setImg(i)} className={`h-16 w-13 overflow-hidden rounded-lg border-2 ${img === i ? 'border-forest' : 'border-white/70'}`}>
                  <ProductImage product={product} index={i} className="h-full w-full" />
                </button>
              ))}
            </div>
          </div>
          <div className="flex flex-col gap-4 p-7 md:p-9">
            <p className="eyebrow">{product.category}</p>
            <h2 className="font-serif text-5xl font-medium leading-none text-deep">{product.name}</h2>
            <p className="text-lg text-ink-soft">{product.tagline}</p>
            <Rating product={product} />
            <Price product={product} className="text-2xl" />
            <p className="rounded-2xl border border-dashed border-forest/25 p-4 text-sm text-ink-muted">Product description, ingredients and pack size will appear here once supplied by Good Herb.</p>
            <div className="mt-auto flex flex-wrap items-center gap-3">
              <QtyStepper value={qty} onChange={setQty} label={product.name} />
              <button
                type="button"
                className="btn-primary flex-1"
                onClick={() => {
                  cart.add([product.slug], qty)
                  toast(`${product.name} added to bag`, { label: 'View bag', onClick: cart.openDrawer })
                  onClose()
                }}
              >
                Add to bag
              </button>
              <button
                type="button"
                aria-label="Save to wishlist"
                aria-pressed={wishlist.has(product.slug)}
                onClick={() => wishlist.toggle(product.slug)}
                className="flex h-12 w-12 items-center justify-center rounded-full border border-forest/20"
              >
                <Heart size={20} fill={wishlist.has(product.slug) ? '#A87950' : 'none'} aria-hidden="true" />
              </button>
            </div>
            <Link to={`/products/${product.slug}`} onClick={onClose} className="inline-flex items-center gap-2 font-semibold">
              View full details <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>
        </div>
      )}
    </Modal>
  )
}

export function ShopPage() {
  const [params, setParams] = useSearchParams()
  // Filters live in local state so ticks respond instantly; the URL mirrors them for sharing and back/forward.
  const [goals, setGoals] = useState<string[]>(() => params.get('goal')?.split(',').filter(Boolean) ?? [])
  const [band, setBandState] = useState<string | null>(() => params.get('price'))
  const [sort, setSort] = useState<SortId>(() => (params.get('sort') as SortId) || 'featured')
  const [q, setQ] = useState('')
  const [sheet, setSheet] = useState(false)
  const [quick, setQuick] = useState<Product | null>(null)

  useEffect(() => {
    const next = new URLSearchParams()
    if (goals.length) next.set('goal', goals.join(','))
    if (band) next.set('price', band)
    if (sort !== 'featured') next.set('sort', sort)
    if (next.toString() !== params.toString()) setParams(next, { replace: true })
  }, [goals, band, sort]) // eslint-disable-line react-hooks/exhaustive-deps

  const update = (k: 'price' | 'sort', v: string | null) => (k === 'price' ? setBandState(v) : setSort((v as SortId) || 'featured'))
  const toggleGoal = (id: string) => setGoals((g) => (g.includes(id) ? g.filter((x) => x !== id) : [...g, id]))
  const clearAll = () => {
    setQ('')
    setGoals([])
    setBandState(null)
    setSort('featured')
  }

  const list = useMemo(() => {
    const t = q.trim().toLowerCase()
    const allowed = goals.length ? new Set(SHOP_GOALS.filter((g) => goals.includes(g.id)).flatMap((g) => g.slugs)) : null
    const b = PRICE_BANDS.find((x) => x.id === band)
    const filtered = PRODUCTS.filter(
      (p) =>
        (!allowed || allowed.has(p.slug)) &&
        (!b || b.test(displayPrice(p).amount)) &&
        (!t || `${p.name} ${p.category} ${p.tagline}`.toLowerCase().includes(t)),
    )
    return sortProducts(filtered, sort)
  }, [q, goals, band, sort])

  const active = [
    ...goals.map((g) => ({ key: `g-${g}`, label: SHOP_GOALS.find((x) => x.id === g)?.label ?? g, clear: () => toggleGoal(g) })),
    ...(band ? [{ key: 'band', label: PRICE_BANDS.find((b) => b.id === band)?.label ?? band, clear: () => update('price', null) }] : []),
    ...(q ? [{ key: 'q', label: `“${q}”`, clear: () => setQ('') }] : []),
  ]

  return (
    <main data-testid="shop-page">
      <PageHeader
        eyebrow="Shop all"
        title="The Good Herb collection"
        intro="Nine Ayurvedic rituals for modern life. Filter by wellness goal, or let the quiz suggest where to start."
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Shop all' }]}
      />

      <div className="container-gh grid gap-10 pb-24 lg:grid-cols-[240px_minmax(0,1fr)]">
        <aside className="hidden lg:block" aria-label="Filters">
          <div className="sticky top-28">
            <Filters goals={goals} toggleGoal={toggleGoal} band={band} setBand={(b) => update('price', b)} />
          </div>
        </aside>

        <section aria-label="Products">
          <div className="mb-5 flex flex-wrap items-center gap-3">
            <label className="flex min-h-12 flex-1 items-center gap-2 rounded-full border border-forest/15 bg-white px-5 focus-within:border-forest sm:max-w-sm">
              <Search size={18} aria-hidden="true" className="text-ink-muted" />
              <span className="sr-only">Search products</span>
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search products" className="w-full bg-transparent outline-none" />
            </label>
            <button type="button" onClick={() => setSheet(true)} className="btn-secondary lg:hidden">
              <SlidersHorizontal size={17} aria-hidden="true" /> Filters{active.length ? ` (${active.length})` : ''}
            </button>
            <label className="ml-auto flex items-center gap-2 text-sm">
              <span className="text-ink-muted">Sort</span>
              <select value={sort} onChange={(e) => update('sort', e.target.value)} className="min-h-11 rounded-full border border-forest/15 bg-white px-4 font-semibold">
                {SORTS.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
              </select>
            </label>
          </div>

          <div className="mb-6 flex min-h-9 flex-wrap items-center gap-2">
            <p className="mr-2 text-sm text-ink-muted" data-testid="result-count" aria-live="polite">
              {list.length} {list.length === 1 ? 'product' : 'products'}
            </p>
            <AnimatePresence initial={false}>
              {active.map((a) => (
                <motion.button key={a.key} layout initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }} type="button" onClick={a.clear} className="inline-flex min-h-9 items-center gap-1.5 rounded-full bg-sage/30 px-3 text-sm font-semibold">
                  {a.label} <X size={14} aria-label="Remove filter" />
                </motion.button>
              ))}
            </AnimatePresence>
            {active.length > 0 && <button type="button" onClick={clearAll} className="inline-flex min-h-9 items-center px-1 text-sm font-semibold underline underline-offset-4">Clear all</button>}
          </div>

          <h2 className="sr-only">Products</h2>
          {list.length === 0 ? (
            <EmptyState icon={<Search size={26} />} title="No matching rituals" text="Try removing a filter or searching for something else." action={<button type="button" className="btn-primary" onClick={clearAll}>Clear filters</button>} />
          ) : (
            <motion.div layout className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3" data-testid="product-grid">
              <AnimatePresence>
                {list.flatMap((p, i) => {
                  const card = <ProductCard key={p.slug} product={p} onQuickView={setQuick} />
                  if (!(i === 2 && list.length > 4)) return [card]
                  return [
                    card,
                    <motion.aside key="quiz-promo" layout className="flex flex-col justify-between gap-6 rounded-2xl bg-forest p-7 text-cream sm:col-span-2 xl:col-span-3 xl:flex-row xl:items-center">
                      <div className="flex items-center gap-4">
                        <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-cream/10"><Sparkles aria-hidden="true" /></span>
                        <div>
                          <p className="font-serif text-3xl">Not sure where to begin?</p>
                          <p className="text-cream/75">Answer five quick questions and we’ll suggest your rituals.</p>
                        </div>
                      </div>
                      <Link to="/quiz" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-cream px-7 font-semibold text-deep">Take the quiz <ArrowRight size={18} aria-hidden="true" /></Link>
                    </motion.aside>,
                  ]
                })}
              </AnimatePresence>
            </motion.div>
          )}
        </section>
      </div>

      <Modal open={sheet} onClose={() => setSheet(false)} title="Filters">
        <div className="p-6">
          <p className="mb-6 font-serif text-3xl">Filters</p>
          <Filters goals={goals} toggleGoal={toggleGoal} band={band} setBand={(b) => update('price', b)} />
          <div className="mt-8 grid grid-cols-2 gap-3">
            <button type="button" className="btn-secondary" onClick={clearAll}>Clear</button>
            <button type="button" className="btn-primary" onClick={() => setSheet(false)}>Show {list.length}</button>
          </div>
        </div>
      </Modal>
      <QuickView product={quick} onClose={() => setQuick(null)} />
    </main>
  )
}
