import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, Heart, Lock, ShoppingBag, Tag, Trash2, Truck } from 'lucide-react'
import { FREE_SHIPPING_THRESHOLD, inr, PRODUCTS, PRODUCTS_BY_SLUG } from '../data/products'
import { DEMO_PROMO, useCart } from '../cart/CartContext'
import { useToast, useWishlist } from '../store/AppStores'
import { EmptyState, PageHeader, PlaceholderTag, Price, ProductImage, QtyStepper } from '../components/ui/kit'
import { ProductCard } from '../components/product/ProductCard'

export function OrderSummary({ extraShipping = 0, children }: { extraShipping?: number; children?: React.ReactNode }) {
  const { totals, promo } = useCart()
  const shipping = totals.shipping + extraShipping
  const total = totals.total + extraShipping
  return (
    <div className="space-y-3 text-[15px]" data-testid="order-summary">
      <div className="flex justify-between"><span className="text-ink-soft">Subtotal</span><span className="font-semibold">{inr(totals.subtotal)}</span></div>
      {totals.discount > 0 && <div className="flex justify-between text-forest"><span>Promo {promo}</span><span className="font-semibold">−{inr(totals.discount)}</span></div>}
      <div className="flex justify-between"><span className="text-ink-soft">Shipping</span><span className="font-semibold">{shipping === 0 ? 'Free' : inr(shipping)}</span></div>
      <div className="flex items-center justify-between border-t border-forest/10 pt-3 text-xl">
        <span className="font-semibold">Total</span>
        <span className="flex items-center gap-2 font-bold" data-testid="order-total">{inr(total)} {totals.isSample && <PlaceholderTag>Sample</PlaceholderTag>}</span>
      </div>
      <p className="text-xs text-ink-muted">Prices are sample values for the prototype. Taxes shown at checkout once confirmed.</p>
      {children}
    </div>
  )
}

export function CartPage() {
  const cart = useCart()
  const wishlist = useWishlist()
  const toast = useToast()
  const navigate = useNavigate()
  const [code, setCode] = useState('')
  const [codeError, setCodeError] = useState('')
  const after = cart.totals.subtotal - cart.totals.discount
  const toFree = Math.max(0, FREE_SHIPPING_THRESHOLD - after)
  const suggestions = PRODUCTS.filter((p) => !cart.has(p.slug)).slice(0, 4)

  return (
    <main className="pb-24" data-testid="cart-page">
      <PageHeader eyebrow="Your bag" title={cart.count ? `Your bag (${cart.count})` : 'Your bag'} crumbs={[{ label: 'Home', to: '/' }, { label: 'Bag' }]} />
      <div className="container-gh">
        {cart.lines.length === 0 ? (
          <EmptyState icon={<ShoppingBag size={26} />} title="Your bag is empty" text="Discover your rituals in the shop, the quiz or the body explorer." action={<div className="flex flex-wrap justify-center gap-3"><Link to="/shop" className="btn-primary">Shop all</Link><Link to="/quiz" className="btn-secondary">Take the quiz</Link></div>} />
        ) : (
          <div className="grid grid-cols-[minmax(0,1fr)] gap-10 lg:grid-cols-[minmax(0,1fr)_380px]">
            <section aria-label="Items in your bag">
              <div className="mb-6 rounded-2xl bg-white p-5">
                <p className="flex items-center gap-2 text-sm"><Truck size={18} className="text-forest" aria-hidden="true" />{toFree > 0 ? <>You’re <b>{inr(toFree)}</b> away from complimentary shipping</> : <b>Complimentary shipping unlocked</b>}</p>
                <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-forest/10"><motion.div className="h-full rounded-full bg-sage" animate={{ width: `${Math.min(100, (after / FREE_SHIPPING_THRESHOLD) * 100)}%` }} /></div>
              </div>
              <ul className="divide-y divide-forest/10 rounded-[24px] border border-forest/10 bg-white" data-testid="cart-lines">
                <AnimatePresence initial={false}>
                  {cart.lines.map((l) => {
                    const p = PRODUCTS_BY_SLUG[l.slug]
                    return (
                      <motion.li key={l.slug} layout exit={{ opacity: 0, height: 0 }} className="flex gap-4 p-4 md:gap-6 md:p-6" data-testid="cart-line" data-slug={l.slug}>
                        <Link to={`/products/${p.slug}`} className="shrink-0"><ProductImage product={p} className="h-28 w-22 rounded-2xl sm:h-32 sm:w-26 md:h-40 md:w-32" /></Link>
                        <div className="flex min-w-0 flex-1 flex-col gap-2">
                          <div className="flex flex-wrap items-start justify-between gap-2">
                            <div>
                              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-earth-ink">{p.category}</p>
                              <Link to={`/products/${p.slug}`} className="font-serif text-2xl font-semibold leading-tight md:text-3xl">{p.name}</Link>
                            </div>
                            <Price product={p} qty={l.qty} className="text-lg" />
                          </div>
                          <p className="text-sm text-ink-muted">Pack size: to be confirmed</p>
                          <div className="mt-auto flex flex-wrap items-center gap-x-3 gap-y-1">
                            <QtyStepper value={l.qty} onChange={(n) => cart.setQty(p.slug, n)} label={p.name} />
                            <div className="flex items-center">
                            <button type="button" onClick={() => { wishlist.has(p.slug) || wishlist.toggle(p.slug); cart.remove(p.slug); toast(`${p.name} saved for later`) }} className="-ml-2 inline-flex min-h-11 items-center gap-1.5 px-2 text-sm font-semibold sm:ml-0"><Heart size={16} aria-hidden="true" /> Save for later</button>
                            <button type="button" onClick={() => cart.remove(p.slug)} aria-label={`Remove ${p.name}`} className="inline-flex min-h-11 items-center gap-1.5 px-2 text-sm font-semibold text-ink-muted"><Trash2 size={16} aria-hidden="true" /> Remove</button>
                            </div>
                          </div>
                        </div>
                      </motion.li>
                    )
                  })}
                </AnimatePresence>
              </ul>
            </section>
            <aside className="h-fit space-y-5 rounded-[28px] bg-white p-7 lg:sticky lg:top-28" aria-label="Order summary">
              <p className="font-serif text-3xl">Order summary</p>
              <form
                className="space-y-2"
                onSubmit={(e) => {
                  e.preventDefault()
                  if (cart.applyPromo(code)) {
                    setCodeError('')
                    setCode('')
                    toast(`Promo ${DEMO_PROMO.code} applied`)
                  } else setCodeError('That code isn’t valid.')
                }}
              >
                {cart.promo ? (
                  <div className="flex items-center justify-between rounded-xl bg-sage/25 px-4 py-3 text-sm"><span className="flex items-center gap-2 font-semibold"><Tag size={16} aria-hidden="true" />{cart.promo} applied</span><button type="button" onClick={cart.removePromo} className="font-semibold underline">Remove</button></div>
                ) : (
                  <>
                    <label htmlFor="promo" className="text-sm font-semibold">Promo code</label>
                    <div className="flex gap-2">
                      <input id="promo" value={code} onChange={(e) => setCode(e.target.value)} placeholder="Enter code" className="h-12 flex-1 rounded-xl border border-forest/20 px-4 uppercase" />
                      <button type="submit" className="btn-secondary min-h-12">Apply</button>
                    </div>
                    {codeError && <p className="text-sm text-[#9B3B2B]" role="alert">{codeError}</p>}
                    <p className="text-xs text-ink-muted">Demo code: <b>{DEMO_PROMO.code}</b> ({DEMO_PROMO.percent}% off)</p>
                  </>
                )}
              </form>
              <OrderSummary />
              <button type="button" className="btn-primary w-full" onClick={() => navigate('/checkout')}><Lock size={16} aria-hidden="true" /> Secure checkout <ArrowRight size={16} aria-hidden="true" /></button>
              <p className="text-center text-xs text-ink-muted">UPI · Cards · Netbanking · Cash on delivery (demo)</p>
            </aside>
          </div>
        )}
        {suggestions.length > 0 && (
          <section className="mt-20">
            <h2 className="mb-8 font-serif text-4xl text-deep">You may also like</h2>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">{suggestions.map((p) => <ProductCard key={p.slug} product={p} />)}</div>
          </section>
        )}
      </div>
    </main>
  )
}
