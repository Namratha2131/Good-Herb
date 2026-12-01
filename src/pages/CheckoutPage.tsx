import { useState, type ReactNode } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeft, Check, ChevronDown, CreditCard, Info, Landmark, Lock, Package, Smartphone, Truck, Wallet } from 'lucide-react'
import { displayPrice, inr, PRODUCTS_BY_SLUG } from '../data/products'
import { ORDER_STEPS } from '../data/demoAccount'
import { useCart } from '../cart/CartContext'
import { useAccount } from '../store/AppStores'
import { EASE, EmptyState, PlaceholderTag, ProductImage } from '../components/ui/kit'
import { OrderSummary } from './CartPage'
import { NotFoundPage } from './NotFoundPage'

const STEPS = ['Details', 'Delivery', 'Payment', 'Review'] as const
const STATES = ['Karnataka', 'Maharashtra', 'Tamil Nadu', 'Delhi', 'Kerala', 'Telangana', 'Gujarat', 'West Bengal', 'Other']
const DELIVERY = [
  { id: 'standard', label: 'Standard delivery', note: '[Timeline to be confirmed]', price: 0 },
  { id: 'express', label: 'Express delivery', note: '[Timeline to be confirmed]', price: 149 },
] as const
const PAYMENTS = [
  { id: 'upi', label: 'UPI', icon: Smartphone },
  { id: 'card', label: 'Credit or debit card', icon: CreditCard },
  { id: 'netbanking', label: 'Netbanking', icon: Landmark },
  { id: 'cod', label: 'Cash on delivery', icon: Wallet },
] as const

interface Details { email: string; phone: string; name: string; line1: string; line2: string; city: string; state: string; pin: string }
const EMPTY: Details = { email: '', phone: '', name: '', line1: '', line2: '', city: '', state: '', pin: '' }
const DEMO: Details = { email: 'demo.customer@example.com', phone: '9000000000', name: 'Demo Customer', line1: 'Sample address line 1', line2: 'Sample area', city: 'Bengaluru', state: 'Karnataka', pin: '560001' }

function validate(d: Details) {
  const e: Partial<Record<keyof Details, string>> = {}
  if (!/^\S+@\S+\.\S+$/.test(d.email)) e.email = 'Enter a valid email address'
  if (!/^\d{10}$/.test(d.phone.replace(/\s/g, ''))) e.phone = 'Enter a 10-digit mobile number'
  if (!d.name.trim()) e.name = 'Enter your full name'
  if (!d.line1.trim()) e.line1 = 'Enter your address'
  if (!d.city.trim()) e.city = 'Enter your city'
  if (!d.state) e.state = 'Choose your state'
  if (!/^\d{6}$/.test(d.pin)) e.pin = 'Enter a 6-digit PIN code'
  return e
}

function Field({ label, error, children, className = '' }: { label: string; error?: string; children: ReactNode; className?: string }) {
  return (
    <label className={`grid gap-1.5 text-sm font-semibold ${className}`}>
      {label}
      {children}
      {error && <span className="font-normal text-[#9B3B2B]" role="alert">{error}</span>}
    </label>
  )
}
const inputCls = (err?: string) => `h-12 rounded-xl border bg-white px-4 font-normal outline-none transition-colors focus:border-forest ${err ? 'border-[#9B3B2B]' : 'border-forest/20'}`

function Radio({ on, onClick, children }: { on: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button type="button" role="radio" aria-checked={on} onClick={onClick} className={`flex min-h-16 w-full items-center gap-4 rounded-2xl border px-5 py-4 text-left transition-colors ${on ? 'border-forest bg-white shadow-[0_0_0_1px_#183F32]' : 'border-forest/15 bg-white/60 hover:border-forest/40'}`}>
      <span className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 ${on ? 'border-forest' : 'border-forest/30'}`}>{on && <span className="h-2.5 w-2.5 rounded-full bg-forest" />}</span>
      {children}
    </button>
  )
}

export function CheckoutPage() {
  const cart = useCart()
  const account = useAccount()
  const navigate = useNavigate()
  const [step, setStep] = useState(0)
  const [summaryOpen, setSummaryOpen] = useState(false)
  const [d, setD] = useState<Details>(EMPTY)
  const [errors, setErrors] = useState<Partial<Record<keyof Details, string>>>({})
  const [delivery, setDelivery] = useState<(typeof DELIVERY)[number]['id']>('standard')
  const [payment, setPayment] = useState<(typeof PAYMENTS)[number]['id']>('upi')
  const [placing, setPlacing] = useState(false)
  const extra = DELIVERY.find((x) => x.id === delivery)!.price

  if (cart.lines.length === 0 && !placing) {
    return (
      <main className="container-gh py-16">
        <h1 className="mb-8 font-serif text-5xl text-deep md:text-6xl">Checkout</h1>
        <EmptyState icon={<Package size={26} />} title="Nothing to check out yet" text="Add a ritual or two to your bag first." action={<Link to="/shop" className="btn-primary">Shop all</Link>} />
      </main>
    )
  }

  const set = (k: keyof Details) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setD((x) => ({ ...x, [k]: e.target.value }))
  const next = () => {
    if (step === 0) {
      const e = validate(d)
      setErrors(e)
      if (Object.keys(e).length) return
    }
    setStep((s) => Math.min(3, s + 1))
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
  const place = () => {
    setPlacing(true)
    window.setTimeout(() => {
      const order = account.placeOrder({
        lines: cart.lines.map((l) => ({ slug: l.slug, qty: l.qty, unitPrice: displayPrice(PRODUCTS_BY_SLUG[l.slug]).amount })),
        total: cart.totals.total + extra,
        shipping: { name: d.name, line1: d.line1, city: d.city, pin: d.pin },
        payment: `${PAYMENTS.find((p) => p.id === payment)!.label} (demo)`,
      })
      cart.clear()
      navigate(`/checkout/confirmation/${order.id}`)
    }, 1100)
  }

  return (
    <main className="pb-24" data-testid="checkout-page">
      <div className="border-b border-forest/10 bg-[#FBF8F1]">
        <div className="container-gh flex flex-wrap items-center justify-between gap-4 py-5">
          <Link to="/cart" className="inline-flex min-h-11 items-center gap-2 font-semibold"><ArrowLeft size={16} aria-hidden="true" /> Back to bag</Link>
          <ol className="flex items-center gap-2 text-sm md:gap-4" aria-label="Checkout steps">
            {STEPS.map((s, i) => (
              <li key={s} className="flex items-center gap-2" aria-current={i === step ? 'step' : undefined}>
                <span className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold transition-colors ${i < step ? 'bg-sage text-deep' : i === step ? 'bg-forest text-cream' : 'bg-forest/10 text-ink-muted'}`}>{i < step ? <Check size={14} aria-hidden="true" /> : i + 1}</span>
                <span className={`hidden sm:inline ${i === step ? 'font-semibold' : 'text-ink-muted'}`}>{s}</span>
                {i < STEPS.length - 1 && <span className="hidden h-px w-6 bg-forest/20 md:block" aria-hidden="true" />}
              </li>
            ))}
          </ol>
          <span className="flex items-center gap-2 text-sm text-ink-muted"><Lock size={14} aria-hidden="true" /> Demo checkout</span>
        </div>
      </div>

      <div className="container-gh mt-6">
        <p className="flex items-start gap-3 rounded-2xl border border-dashed border-earth/60 bg-[#FBF3E8] px-5 py-4 text-sm" role="note">
          <Info size={18} className="mt-0.5 shrink-0 text-earth-ink" aria-hidden="true" />
          <span><b>Prototype checkout.</b> Nothing is charged, sent or stored on a server. Please don’t enter real card or bank details.</span>
        </p>
      </div>

      <div className="container-gh mt-8 grid gap-10 lg:grid-cols-[minmax(0,1fr)_400px]">
        <section>
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={step} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} transition={{ duration: 0.3, ease: EASE }}>
              {step === 0 && (
                <form className="space-y-8" onSubmit={(e) => { e.preventDefault(); next() }} noValidate>
                  <div className="flex flex-wrap items-end justify-between gap-3">
                    <h1 className="font-serif text-5xl text-deep">Your details</h1>
                    <button type="button" onClick={() => { setD(DEMO); setErrors({}) }} className="min-h-11 rounded-full border border-dashed border-forest/30 px-4 text-sm font-semibold">Fill with demo details</button>
                  </div>
                  <fieldset className="grid gap-4 sm:grid-cols-2">
                    <legend className="eyebrow mb-3">Contact</legend>
                    <Field label="Email" error={errors.email}><input type="email" value={d.email} onChange={set('email')} className={inputCls(errors.email)} autoComplete="email" /></Field>
                    <Field label="Mobile number" error={errors.phone}><input inputMode="numeric" value={d.phone} onChange={set('phone')} className={inputCls(errors.phone)} autoComplete="tel" /></Field>
                  </fieldset>
                  <fieldset className="grid gap-4 sm:grid-cols-2">
                    <legend className="eyebrow mb-3">Shipping address</legend>
                    <Field label="Full name" error={errors.name} className="sm:col-span-2"><input value={d.name} onChange={set('name')} className={inputCls(errors.name)} autoComplete="name" /></Field>
                    <Field label="Address line 1" error={errors.line1} className="sm:col-span-2"><input value={d.line1} onChange={set('line1')} className={inputCls(errors.line1)} /></Field>
                    <Field label="Address line 2 (optional)" className="sm:col-span-2"><input value={d.line2} onChange={set('line2')} className={inputCls()} /></Field>
                    <Field label="City" error={errors.city}><input value={d.city} onChange={set('city')} className={inputCls(errors.city)} /></Field>
                    <Field label="State" error={errors.state}>
                      <select value={d.state} onChange={set('state')} className={inputCls(errors.state)}>
                        <option value="">Choose…</option>
                        {STATES.map((s) => <option key={s}>{s}</option>)}
                      </select>
                    </Field>
                    <Field label="PIN code" error={errors.pin}><input inputMode="numeric" maxLength={6} value={d.pin} onChange={set('pin')} className={inputCls(errors.pin)} /></Field>
                  </fieldset>
                  <button type="submit" className="btn-primary w-full sm:w-auto">Continue to delivery</button>
                </form>
              )}
              {step === 1 && (
                <div className="space-y-6">
                  <h1 className="font-serif text-5xl text-deep">Delivery</h1>
                  <div className="space-y-3" role="radiogroup" aria-label="Delivery method">
                    {DELIVERY.map((o) => (
                      <Radio key={o.id} on={delivery === o.id} onClick={() => setDelivery(o.id)}>
                        <Truck size={20} className="text-forest" aria-hidden="true" />
                        <span className="flex-1"><span className="block font-semibold">{o.label}</span><span className="text-sm text-ink-muted">{o.note}</span></span>
                        <span className="flex items-center gap-2 font-semibold">{o.price === 0 ? (cart.totals.shipping === 0 ? 'Free' : inr(cart.totals.shipping)) : `+${inr(o.price)}`} {o.price > 0 && <PlaceholderTag>Sample</PlaceholderTag>}</span>
                      </Radio>
                    ))}
                  </div>
                  <div className="flex gap-3"><button type="button" onClick={() => setStep(0)} className="btn-secondary">Back</button><button type="button" onClick={next} className="btn-primary flex-1 sm:flex-none">Continue to payment</button></div>
                </div>
              )}
              {step === 2 && (
                <div className="space-y-6">
                  <h1 className="font-serif text-5xl text-deep">Payment</h1>
                  <div className="space-y-3" role="radiogroup" aria-label="Payment method">
                    {PAYMENTS.map((o) => (
                      <div key={o.id}>
                        <Radio on={payment === o.id} onClick={() => setPayment(o.id)}>
                          <o.icon size={20} className="text-forest" aria-hidden="true" />
                          <span className="flex-1 font-semibold">{o.label}</span>
                          <PlaceholderTag>Demo</PlaceholderTag>
                        </Radio>
                        <AnimatePresence initial={false}>
                          {payment === o.id && o.id !== 'cod' && (
                            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                              <div className="mx-2 mt-2 rounded-2xl border border-dashed border-forest/20 bg-white/60 p-5 text-sm text-ink-soft">
                                {o.id === 'upi' && 'In the live site, a UPI request or QR code from the payment provider appears here.'}
                                {o.id === 'card' && 'In the live site, the payment provider’s secure card form appears here. This prototype has no card fields on purpose.'}
                                {o.id === 'netbanking' && 'In the live site, a bank list from the payment provider appears here.'}
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    ))}
                  </div>
                  <div className="flex gap-3"><button type="button" onClick={() => setStep(1)} className="btn-secondary">Back</button><button type="button" onClick={next} className="btn-primary flex-1 sm:flex-none">Review order</button></div>
                </div>
              )}
              {step === 3 && (
                <div className="space-y-6">
                  <h1 className="font-serif text-5xl text-deep">Review and place order</h1>
                  <div className="grid gap-4 sm:grid-cols-3">
                    {[
                      ['Ship to', `${d.name}, ${d.line1}, ${d.city} ${d.pin}`, 0],
                      ['Delivery', DELIVERY.find((x) => x.id === delivery)!.label, 1],
                      ['Payment', `${PAYMENTS.find((x) => x.id === payment)!.label} (demo)`, 2],
                    ].map(([t, v, s]) => (
                      <div key={t as string} className="rounded-2xl bg-white p-5">
                        <p className="eyebrow">{t}</p>
                        <p className="mt-2 text-[15px]">{v}</p>
                        <button type="button" onClick={() => setStep(s as number)} className="mt-2 text-sm font-semibold underline underline-offset-4">Edit</button>
                      </div>
                    ))}
                  </div>
                  <button type="button" onClick={place} disabled={placing} className="btn-primary w-full text-lg disabled:opacity-80" data-testid="place-order">
                    {placing ? <><span className="h-5 w-5 animate-spin rounded-full border-2 border-cream/30 border-t-cream" aria-hidden="true" /> Placing order…</> : <>Place order · {inr(cart.totals.total + extra)} (demo)</>}
                  </button>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </section>

        <aside className="order-first h-fit rounded-[24px] bg-white p-5 md:p-7 lg:order-none lg:sticky lg:top-28 lg:rounded-[28px]" aria-label="Order summary">
          {/* Phones and tablets: the summary sits above the form as a collapsible bar, so the total is always in view. */}
          <button
            type="button"
            onClick={() => setSummaryOpen((o) => !o)}
            aria-expanded={summaryOpen}
            aria-controls="checkout-summary"
            className="flex min-h-11 w-full items-center justify-between gap-3 text-left lg:hidden"
          >
            <span className="font-semibold">{summaryOpen ? 'Hide' : 'Show'} order summary · {cart.count} {cart.count === 1 ? 'item' : 'items'}</span>
            <span className="flex items-center gap-2 font-bold">{inr(cart.totals.total + extra)}<ChevronDown size={18} className={`transition-transform ${summaryOpen ? 'rotate-180' : ''}`} aria-hidden="true" /></span>
          </button>
          <div id="checkout-summary" className={summaryOpen ? 'mt-5 lg:mt-0' : 'hidden lg:block'}>
          <p className="mb-5 hidden font-serif text-3xl lg:block">In your bag</p>
          <ul className="mb-6 space-y-3">
            {cart.lines.map((l) => {
              const p = PRODUCTS_BY_SLUG[l.slug]
              return (
                <li key={l.slug} className="flex items-center gap-3">
                  <span className="relative"><ProductImage product={p} className="h-16 w-14 rounded-xl" /><span className="absolute -right-2 -top-2 flex h-6 w-6 items-center justify-center rounded-full bg-forest text-xs font-bold text-cream">{l.qty}</span></span>
                  <span className="flex-1 font-serif text-lg">{p.name}</span>
                  <span className="font-semibold">{inr(displayPrice(p).amount * l.qty)}</span>
                </li>
              )
            })}
          </ul>
          <OrderSummary extraShipping={extra} />
          </div>
        </aside>
      </div>
    </main>
  )
}

export function ConfirmationPage() {
  const { id } = useParams()
  const account = useAccount()
  const order = account.orders.find((o) => o.id === id)
  if (!order) return <NotFoundPage />
  return (
    <main className="container-gh max-w-3xl py-16 text-center" data-testid="confirmation-page">
      <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 260, damping: 18 }} className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-sage">
        <motion.span initial={{ opacity: 0, scale: 0.5 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.25 }}><Check size={40} strokeWidth={2.5} className="text-deep" aria-hidden="true" /></motion.span>
      </motion.span>
      <p className="eyebrow mt-8">Order confirmed <PlaceholderTag className="ml-1">Demo</PlaceholderTag></p>
      <h1 className="mt-3 font-serif text-5xl font-medium text-deep md:text-6xl">Thank you, {order.shipping.name.split(' ')[0]}.</h1>
      <p className="mt-4 text-lg text-ink-soft">Your order <b data-testid="order-id">{order.id}</b> has been placed in the prototype. In the live site, a confirmation email and WhatsApp update would follow.</p>
      <ol className="mx-auto mt-10 grid max-w-xl grid-cols-5 gap-1 text-xs" aria-label="Order progress">
        {ORDER_STEPS.map((s, i) => (
          <li key={s} className="flex flex-col items-center gap-2">
            <span className={`h-1.5 w-full rounded-full ${i === 0 ? 'bg-forest' : 'bg-forest/10'}`} />
            <span className={i === 0 ? 'font-semibold' : 'text-ink-muted'}>{s}</span>
          </li>
        ))}
      </ol>
      <div className="mx-auto mt-10 rounded-[24px] bg-white p-6 text-left">
        <ul className="space-y-3">
          {order.lines.map((l) => {
            const p = PRODUCTS_BY_SLUG[l.slug]
            return <li key={l.slug} className="flex items-center gap-3"><ProductImage product={p} className="h-14 w-12 rounded-lg" /><span className="flex-1 font-serif text-lg">{p.name} × {l.qty}</span><span className="font-semibold">{inr(l.unitPrice * l.qty)}</span></li>
          })}
        </ul>
        <p className="mt-4 flex justify-between border-t border-forest/10 pt-4 text-lg font-semibold"><span>Total</span><span>{inr(order.total)} <PlaceholderTag>Sample</PlaceholderTag></span></p>
      </div>
      <div className="mt-10 flex flex-wrap justify-center gap-3">
        <Link to={`/account/orders/${order.id}`} className="btn-primary">View order</Link>
        <Link to="/shop" className="btn-secondary">Continue shopping</Link>
      </div>
    </main>
  )
}
