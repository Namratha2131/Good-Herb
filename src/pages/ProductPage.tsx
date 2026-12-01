import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, Heart, Leaf, PenLine, ShieldCheck, Truck, ZoomIn } from 'lucide-react'
import { getProduct, PRODUCTS, type Product } from '../data/products'
import { regionsForProduct } from '../data/shop'
import { ProductCard } from '../components/product/ProductCard'
import { Botanical } from '../components/ui/Botanical'
import { Breadcrumbs, EASE, Modal, onTabListKeyDown, PlaceholderTag, Price, ProductImage, QtyStepper, Rating } from '../components/ui/kit'
import { useCart } from '../cart/CartContext'
import { useToast, useWishlist } from '../store/AppStores'
import { NotFoundPage } from './NotFoundPage'

const TABS = ['Description', 'Ingredients', 'How to use', 'Certifications'] as const

function Pending({ title, text }: { title: string; text: string }) {
  return (
    <div className="rounded-2xl border border-dashed border-forest/25 bg-white/50 p-6">
      <div className="flex flex-wrap items-center gap-3">
        <p className="font-semibold">{title}</p>
        <PlaceholderTag>Awaiting Good Herb</PlaceholderTag>
      </div>
      <p className="mt-2 text-ink-soft">{text}</p>
    </div>
  )
}

function TabContent({ tab, product }: { tab: (typeof TABS)[number]; product: Product }) {
  if (tab === 'Description')
    return product.description ? <p className="text-lg leading-relaxed text-ink-soft">{product.description}</p> : (
      <Pending title="Product description" text={`Approved copy for ${product.name} will appear here: what it is, who it’s for and how it fits a daily ritual.`} />
    )
  if (tab === 'Ingredients')
    return (
      <div className="space-y-4">
        <Pending title="Full ingredient list, exactly as on the label" text="Each ingredient with its quantity per serving. Ingredients will also link to their page in the ingredient library." />
        <ul className="divide-y divide-forest/10 rounded-2xl border border-forest/10 bg-white" aria-label="Ingredient table layout preview">
          {[1, 2, 3, 4].map((i) => (
            <li key={i} className="flex items-center justify-between gap-4 px-5 py-4 text-ink-muted">
              <span className="flex items-center gap-3"><span className="h-8 w-8 rounded-full bg-sage/25" aria-hidden="true" />Ingredient {i} <PlaceholderTag>Placeholder</PlaceholderTag></span>
              <span>— mg</span>
            </li>
          ))}
        </ul>
      </div>
    )
  if (tab === 'How to use')
    return product.usage ? <p className="text-lg text-ink-soft">{product.usage}</p> : <Pending title="Usage instructions" text="Directions exactly as printed on the pack: how much, when, and any cautions." />
  return (
    <div className="space-y-4">
      <Pending title="Certifications and licences" text="Only certifications Good Herb actually holds will be shown, each with its certificate." />
      <div className="flex flex-wrap gap-3" aria-label="Certification badge layout preview">
        {['Certification badge', 'Certification badge', 'Licence number'].map((c, i) => (
          <span key={i} className="flex min-h-12 items-center gap-2 rounded-full border border-dashed border-forest/25 px-4 text-sm text-ink-muted"><ShieldCheck size={16} aria-hidden="true" />{c}</span>
        ))}
      </div>
    </div>
  )
}

const SAMPLE_REVIEWS = [
  { name: 'Customer A', title: 'Sample review headline', stars: 5, text: 'Sample review text for layout. Real reviews will come from verified purchases after launch.' },
  { name: 'Customer B', title: 'Sample review headline', stars: 4, text: 'This card shows how a customer’s words, rating and date will be presented on the product page.' },
  { name: 'Customer C', title: 'Sample review headline', stars: 5, text: 'Placeholder copy. No review on this page is real.' },
]

function Reviews({ product }: { product: Product }) {
  const toast = useToast()
  const [open, setOpen] = useState(false)
  const dist = [68, 22, 6, 3, 1]
  return (
    <section className="container-gh py-20" aria-labelledby="reviews-title" id="reviews">
      <div className="mb-10 flex flex-wrap items-end justify-between gap-6">
        <div>
          <p className="eyebrow flex items-center gap-2">Customer reviews <PlaceholderTag>Sample content</PlaceholderTag></p>
          <h2 id="reviews-title" className="mt-3 font-serif text-5xl font-medium text-deep">What customers say</h2>
        </div>
        <button type="button" className="btn-secondary" onClick={() => setOpen(true)}><PenLine size={17} aria-hidden="true" /> Write a review</button>
      </div>
      <div className="grid gap-10 lg:grid-cols-[320px_minmax(0,1fr)]">
        <div className="rounded-[28px] bg-white p-7">
          <p className="font-serif text-7xl text-deep">{product.sample.rating.toFixed(1)}</p>
          <Rating product={product} />
          <ul className="mt-6 space-y-2" aria-label="Sample rating distribution">
            {dist.map((d, i) => (
              <li key={i} className="flex items-center gap-3 text-sm">
                <span className="w-10 text-ink-muted">{5 - i} ★</span>
                <span className="h-2 flex-1 overflow-hidden rounded-full bg-forest/10"><motion.span className="block h-full rounded-full bg-earth" initial={{ width: 0 }} whileInView={{ width: `${d}%` }} viewport={{ once: true }} transition={{ duration: 0.8, ease: EASE }} /></span>
                <span className="w-9 text-right text-ink-muted">{d}%</span>
              </li>
            ))}
          </ul>
        </div>
        <ul className="grid gap-4 md:grid-cols-3">
          {SAMPLE_REVIEWS.map((r, i) => (
            <li key={i} className="flex flex-col gap-3 rounded-[24px] border border-forest/10 bg-white p-6">
              <span className="flex text-earth" aria-label={`${r.stars} stars (sample)`}>{'★★★★★'.slice(0, r.stars)}<span className="text-forest/20">{'★★★★★'.slice(r.stars)}</span></span>
              <p className="font-serif text-2xl leading-tight">{r.title}</p>
              <p className="text-ink-soft">{r.text}</p>
              <p className="mt-auto flex items-center justify-between text-sm text-ink-muted">{r.name} · Verified buyer <PlaceholderTag>Sample</PlaceholderTag></p>
            </li>
          ))}
        </ul>
      </div>
      <Modal open={open} onClose={() => setOpen(false)} title="Write a review">
        <form
          className="space-y-4 p-7"
          onSubmit={(e) => {
            e.preventDefault()
            setOpen(false)
            toast('Thanks! (Demo only: reviews aren’t saved in the prototype)')
          }}
        >
          <p className="font-serif text-3xl">Review {product.name}</p>
          <p className="text-sm text-ink-muted">Prototype form: nothing is sent or stored.</p>
          <label className="block"><span className="mb-1 block text-sm font-semibold">Headline</span><input required className="h-12 w-full rounded-xl border border-forest/20 px-4" /></label>
          <label className="block"><span className="mb-1 block text-sm font-semibold">Your review</span><textarea required rows={4} className="w-full rounded-xl border border-forest/20 p-4" /></label>
          <button type="submit" className="btn-primary w-full">Submit review (demo)</button>
        </form>
      </Modal>
    </section>
  )
}

export function ProductPage() {
  const { slug } = useParams()
  const product = getProduct(slug)
  const cart = useCart()
  const wishlist = useWishlist()
  const toast = useToast()
  const [img, setImg] = useState(0)
  const [qty, setQty] = useState(1)
  const [tab, setTab] = useState<(typeof TABS)[number]>('Description')
  const [zoom, setZoom] = useState(false)
  if (!product) return <NotFoundPage />

  const regions = regionsForProduct(product.slug)
  const related = PRODUCTS.filter((p) => p.slug !== product.slug).slice(0, 4)
  const wished = wishlist.has(product.slug)
  const addToBag = () => {
    cart.add([product.slug], qty)
    toast(`${qty} × ${product.name} added to bag`, { label: 'View bag', onClick: cart.openDrawer })
  }
  const images = [0, 1]

  return (
    <main data-testid="product-page" data-slug={product.slug}>
      <div className="container-gh pt-6"><Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Shop all', to: '/shop' }, { label: product.name }]} /></div>

      <section className="container-gh grid gap-10 py-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-16">
        <div className="flex flex-col-reverse gap-4 md:flex-row">
          <div className="flex gap-3 md:flex-col" role="tablist" aria-label="Product images" onKeyDown={onTabListKeyDown}>
            {images.map((i) => (
              <button key={i} type="button" role="tab" aria-selected={img === i} tabIndex={img === i ? 0 : -1} aria-label={`Show image ${i + 1}`} onClick={() => setImg(i)} className={`h-24 w-20 overflow-hidden rounded-xl border-2 transition-colors ${img === i ? 'border-forest' : 'border-transparent opacity-70 hover:opacity-100'}`}>
                <ProductImage product={product} index={i} className="h-full w-full" />
              </button>
            ))}
            <div className="flex h-24 w-20 flex-col items-center justify-center rounded-xl border border-dashed border-forest/25 p-1 text-center text-[11px] leading-tight text-ink-muted">Lifestyle photo<br />to come</div>
          </div>
          <div className="relative flex-1 overflow-hidden rounded-[28px]" style={{ background: product.tone }}>
            <AnimatePresence mode="wait" initial={false}>
              <motion.div key={img} initial={{ opacity: 0, scale: 1.02 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.35, ease: EASE }}>
                <ProductImage product={product} index={img} eager className="aspect-[4/5] w-full" />
              </motion.div>
            </AnimatePresence>
            <button type="button" onClick={() => setZoom(true)} aria-label="Zoom image" className="absolute right-4 top-4 flex h-11 w-11 items-center justify-center rounded-full bg-white/90"><ZoomIn size={18} aria-hidden="true" /></button>
            <span className="absolute bottom-4 left-4 rounded-full bg-white/85 px-3 py-1.5 text-[11px] font-semibold text-ink-muted">3D-rendered placeholder packshot</span>
          </div>
        </div>

        <div className="flex flex-col gap-5 lg:sticky lg:top-28 lg:self-start">
          <p className="eyebrow">{product.category}</p>
          <h1 className="font-serif text-6xl font-medium leading-[0.95] text-deep md:text-7xl">{product.name}</h1>
          <p className="text-xl text-ink-soft">{product.tagline}</p>
          <button
            type="button"
            // A real scroll, not a #hash link: hash links would clash with the hash-based preview routing.
            onClick={() => document.getElementById('reviews')?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
            className="inline-flex min-h-9 items-center rounded-full hover:opacity-80"
          >
            <Rating product={product} /><span className="sr-only">: jump to reviews</span>
          </button>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <Price product={product} className="text-3xl" />
            <span className="flex items-center gap-2 text-sm text-ink-muted">Pack size: {product.packSize ?? '—'} {!product.packSize && <PlaceholderTag>To be confirmed</PlaceholderTag>}</span>
          </div>
          <div className="flex flex-wrap items-center gap-3 border-y border-forest/10 py-5">
            <QtyStepper value={qty} onChange={setQty} label={product.name} />
            <button type="button" onClick={addToBag} className="btn-primary min-h-12 flex-1">Add to bag</button>
            <button
              type="button"
              aria-label={wished ? 'Remove from wishlist' : 'Save to wishlist'}
              aria-pressed={wished}
              onClick={() => toast(wishlist.toggle(product.slug) ? 'Saved to wishlist' : 'Removed from wishlist')}
              className="flex h-12 w-12 items-center justify-center rounded-full border border-forest/20 bg-white"
            >
              <Heart size={20} fill={wished ? '#A87950' : 'none'} className={wished ? 'text-earth' : ''} aria-hidden="true" />
            </button>
          </div>
          <ul className="grid gap-3 text-sm sm:grid-cols-3">
            {[[Truck, 'Free shipping above ₹999'], [Leaf, 'Rooted in Ayurvedic tradition'], [ShieldCheck, 'Transparent label information']].map(([Icon, t], i) => {
              const I = Icon as typeof Truck
              return <li key={i} className="flex items-center gap-2 rounded-2xl bg-white px-3 py-3"><I size={18} className="shrink-0 text-forest" aria-hidden="true" />{t as string}</li>
            })}
          </ul>
          {regions.length > 0 && (
            <div className="rounded-2xl bg-sage/20 p-5">
              <p className="eyebrow">Wellness area</p>
              {regions.map((r) => (
                <div key={r.id} className="mt-2">
                  <p className="font-serif text-2xl">{r.category}</p>
                  <p className="mt-1 text-sm leading-relaxed text-ink-soft">{r.description}</p>
                </div>
              ))}
              <Link to="/" state={{ scrollTo: 'explore', select: regions.map((r) => r.id) }} className="mt-3 inline-flex items-center gap-2 font-semibold">
                See it on the body explorer <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </div>
          )}
        </div>
      </section>

      <section className="container-gh py-12" aria-label="Product details">
        <div className="scroll-fade lg:no-fade flex gap-1 overflow-x-auto border-b border-forest/15" role="tablist" aria-label="Product information" onKeyDown={onTabListKeyDown}>
          {TABS.map((t) => (
            <button key={t} id={`pdp-tab-${t}`} type="button" role="tab" aria-selected={tab === t} aria-controls="pdp-tabpanel" tabIndex={tab === t ? 0 : -1} onClick={() => setTab(t)} className="relative min-h-12 shrink-0 px-5 font-semibold text-ink-muted aria-selected:text-deep">
              {t}
              {tab === t && <motion.span layoutId="pdp-tab" className="absolute inset-x-3 -bottom-px h-0.5 bg-forest" />}
            </button>
          ))}
        </div>
        <div id="pdp-tabpanel" className="max-w-3xl py-8" role="tabpanel" aria-labelledby={`pdp-tab-${tab}`} tabIndex={0}>
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={tab} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
              <TabContent tab={tab} product={product} />
            </motion.div>
          </AnimatePresence>
        </div>
      </section>

      <section className="bg-forest py-20 text-cream">
        <div className="container-gh grid items-center gap-10 md:grid-cols-[1fr_auto]">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#D8B48F]">The ritual</p>
            <p className="mt-3 max-w-2xl font-serif text-4xl leading-tight md:text-5xl">Small, steady rituals are the heart of Ayurvedic living. {product.name} is made to fit yours.</p>
          </div>
          <Botanical motif="sprig" className="hidden h-48 w-40 opacity-80 [&_*]:stroke-[#D8B48F] md:block" />
        </div>
      </section>

      <Reviews product={product} />

      <section className="container-gh pb-24">
        <div className="mb-8 flex items-end justify-between gap-6">
          <h2 className="font-serif text-4xl text-deep md:text-5xl">You may also like</h2>
          <Link to="/shop" className="font-semibold">Shop all →</Link>
        </div>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">{related.map((p) => <ProductCard key={p.slug} product={p} />)}</div>
      </section>

      <div className="fixed inset-x-0 bottom-0 z-30 flex items-center gap-3 border-t border-forest/10 bg-cream/95 p-3 backdrop-blur md:hidden">
        <div className="min-w-0 flex-1">
          <p className="truncate font-serif text-xl">{product.name}</p>
          <Price product={product} className="text-sm" />
        </div>
        <button type="button" onClick={addToBag} className="btn-primary">Add to bag</button>
      </div>

      <Modal open={zoom} onClose={() => setZoom(false)} title={`${product.name} image`} wide>
        <ProductImage product={product} index={img} eager className="max-h-[88vh] w-full object-contain" />
      </Modal>
      <div className="h-20 md:hidden" aria-hidden="true" />
    </main>
  )
}
