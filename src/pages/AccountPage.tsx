import { useState } from 'react'
import { Link, NavLink, Route, Routes, useLocation, useNavigate, useParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowLeft, Check, Heart, LayoutGrid, LogOut, MapPin, Package, RotateCcw, Truck, User } from 'lucide-react'
import { inr, PRODUCTS_BY_SLUG } from '../data/products'
import { ORDER_STEPS, SAMPLE_ADDRESSES, type DemoOrder } from '../data/demoAccount'
import { useAccount, useToast, useWishlist } from '../store/AppStores'
import { useCart } from '../cart/CartContext'
import { EASE, EmptyState, PlaceholderTag, ProductImage } from '../components/ui/kit'

const fmt = (iso: string) => new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })

function SignIn() {
  const account = useAccount()
  const [mode, setMode] = useState<'in' | 'up'>('in')
  const [email, setEmail] = useState('')
  return (
    <main className="container-gh grid items-center gap-12 py-16 lg:grid-cols-2" data-testid="sign-in">
      <div>
        <p className="eyebrow">My account</p>
        <h1 className="mt-3 font-serif text-5xl font-medium leading-none text-deep md:text-6xl">{mode === 'in' ? 'Welcome back' : 'Create your account'}</h1>
        <p className="mt-4 max-w-md text-lg text-ink-soft">Track orders, save addresses and keep your wishlist across devices.</p>
        <ul className="mt-8 space-y-3 text-ink-soft">
          {['Order history and live tracking', 'Saved addresses for faster checkout', 'Your quiz results and wishlist'].map((t) => (
            <li key={t} className="flex items-center gap-3"><span className="flex h-7 w-7 items-center justify-center rounded-full bg-sage/40"><Check size={14} aria-hidden="true" /></span>{t}</li>
          ))}
        </ul>
      </div>
      <div className="rounded-[32px] bg-white p-8 md:p-10">
        <div className="mb-6 grid grid-cols-2 rounded-full bg-cream p-1" role="tablist">
          {(['in', 'up'] as const).map((m) => (
            <button key={m} type="button" role="tab" aria-selected={mode === m} onClick={() => setMode(m)} className={`min-h-11 rounded-full font-semibold transition-colors ${mode === m ? 'bg-forest text-cream' : ''}`}>{m === 'in' ? 'Sign in' : 'Create account'}</button>
          ))}
        </div>
        <p className="mb-5 rounded-xl bg-[#FBF3E8] px-4 py-3 text-sm text-ink-soft"><b>Demo only.</b> There is no real login. Any email works and no password is checked or stored.</p>
        <form className="grid gap-4" onSubmit={(e) => { e.preventDefault(); account.signIn(email || undefined) }}>
          {mode === 'up' && <label className="grid gap-1.5 text-sm font-semibold">Full name<input className="h-12 rounded-xl border border-forest/20 px-4 font-normal" /></label>}
          <label className="grid gap-1.5 text-sm font-semibold">Email<input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" className="h-12 rounded-xl border border-forest/20 px-4 font-normal" /></label>
          <label className="grid gap-1.5 text-sm font-semibold">Password<input type="password" autoComplete="off" placeholder="Not checked in the demo" className="h-12 rounded-xl border border-forest/20 px-4 font-normal" /></label>
          <button type="submit" className="btn-primary mt-2">{mode === 'in' ? 'Sign in (demo)' : 'Create account (demo)'}</button>
        </form>
        <button type="button" onClick={() => account.signIn()} className="mt-3 inline-flex min-h-11 w-full items-center justify-center text-sm font-semibold underline underline-offset-4">Continue as demo customer</button>
      </div>
    </main>
  )
}

function StatusPill({ status }: { status: DemoOrder['status'] }) {
  const done = status === 'Delivered'
  return <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${done ? 'bg-sage/40 text-deep' : 'bg-[#F2E4C8] text-earth-ink'}`}>{done ? <Check size={12} aria-hidden="true" /> : <Truck size={12} aria-hidden="true" />}{status}</span>
}

function OrderCard({ o }: { o: DemoOrder }) {
  return (
    <Link to={`/account/orders/${o.id}`} className="flex flex-wrap items-center gap-5 rounded-[24px] border border-forest/10 bg-white p-5 transition-shadow hover:shadow-[0_10px_30px_rgba(16,42,34,0.07)]" data-testid="order-card">
      <div className="flex -space-x-4">
        {o.lines.slice(0, 3).map((l) => <ProductImage key={l.slug} product={PRODUCTS_BY_SLUG[l.slug]} className="h-16 w-14 rounded-xl border-2 border-white" />)}
      </div>
      <div className="min-w-[180px] flex-1">
        <p className="font-semibold">{o.id} {o.sample && <PlaceholderTag className="ml-1">Sample order</PlaceholderTag>}</p>
        <p className="text-sm text-ink-muted">Placed {fmt(o.placedAt)} · {o.lines.reduce((n, l) => n + l.qty, 0)} items</p>
      </div>
      <StatusPill status={o.status} />
      <span className="font-semibold">{inr(o.total)}</span>
    </Link>
  )
}

function Overview() {
  const { orders, name } = useAccount()
  const wish = useWishlist()
  return (
    <div className="space-y-10">
      <div>
        <p className="eyebrow">Overview</p>
        <h1 className="mt-2 font-serif text-5xl text-deep">Namaste, {name.split(' ')[0]}</h1>
        <p className="mt-2 flex items-center gap-2 text-ink-muted">Demo account <PlaceholderTag>Sample data</PlaceholderTag></p>
      </div>
      <div className="grid grid-cols-3 gap-2 sm:gap-4">
        {[[Package, 'Orders', orders.length, '/account/orders'], [Heart, 'Wishlist', wish.slugs.length, '/wishlist'], [MapPin, 'Addresses', SAMPLE_ADDRESSES.length, '/account/addresses']].map(([Icon, label, n, to]) => {
          const I = Icon as typeof Package
          return (
            <Link key={label as string} to={to as string} className="rounded-[20px] bg-white p-4 transition-transform hover:-translate-y-0.5 sm:rounded-[24px] sm:p-6">
              <I className="text-forest" aria-hidden="true" />
              <p className="mt-3 font-serif text-4xl sm:mt-4 sm:text-5xl">{n as number}</p>
              <p className="text-sm text-ink-muted sm:text-base">{label as string}</p>
            </Link>
          )
        })}
      </div>
      <div>
        <div className="mb-4 flex items-end justify-between"><h2 className="font-serif text-3xl">Recent orders</h2><Link to="/account/orders" className="font-semibold">View all →</Link></div>
        <div className="space-y-3">{orders.slice(0, 2).map((o) => <OrderCard key={o.id} o={o} />)}</div>
      </div>
    </div>
  )
}

function Orders() {
  const { orders } = useAccount()
  return (
    <div>
      <p className="eyebrow">Orders</p>
      <h1 className="mt-2 font-serif text-5xl text-deep">Order history</h1>
      <div className="mt-8 space-y-3" data-testid="order-list">{orders.map((o) => <OrderCard key={o.id} o={o} />)}</div>
    </div>
  )
}

function OrderDetail() {
  const { id } = useParams()
  const { orders } = useAccount()
  const cart = useCart()
  const toast = useToast()
  const o = orders.find((x) => x.id === id)
  if (!o) return <EmptyState icon={<Package size={26} />} title="Order not found" text="This order isn’t in the demo account." action={<Link to="/account/orders" className="btn-primary">All orders</Link>} />
  const at = ORDER_STEPS.indexOf(o.status)
  return (
    <div data-testid="order-detail">
      <Link to="/account/orders" className="inline-flex min-h-11 items-center gap-2 font-semibold"><ArrowLeft size={16} aria-hidden="true" /> All orders</Link>
      <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Order {o.sample && <PlaceholderTag className="ml-1">Sample order</PlaceholderTag>}</p>
          <h1 className="mt-2 whitespace-nowrap font-serif text-[34px] text-deep sm:text-5xl">{o.id}</h1>
          <p className="text-ink-muted">Placed {fmt(o.placedAt)}</p>
        </div>
        <button type="button" className="btn-secondary" onClick={() => { cart.add(o.lines.map((l) => l.slug)); toast('Items added to your bag', { label: 'View bag', onClick: cart.openDrawer }) }}><RotateCcw size={16} aria-hidden="true" /> Buy again</button>
      </div>
      <section className="mt-8 rounded-[28px] bg-white p-6 md:p-8" aria-label="Tracking">
        <div className="flex items-center justify-between"><p className="font-serif text-2xl">Tracking</p><StatusPill status={o.status} /></div>
        <ol className="relative mt-8 grid grid-cols-5 gap-2">
          <span className="absolute left-[10%] right-[10%] top-4 h-0.5 bg-forest/10" aria-hidden="true" />
          <motion.span className="absolute left-[10%] top-4 h-0.5 bg-forest" initial={{ width: 0 }} animate={{ width: `${(at / (ORDER_STEPS.length - 1)) * 80}%` }} transition={{ duration: 0.9, ease: EASE }} aria-hidden="true" />
          {ORDER_STEPS.map((s, i) => (
            <li key={s} className="relative flex flex-col items-center gap-3 text-center">
              <span className={`z-10 flex h-8 w-8 items-center justify-center rounded-full border-2 ${i <= at ? 'border-forest bg-forest text-cream' : 'border-forest/20 bg-white text-ink-muted'}`}>{i <= at ? <Check size={14} aria-hidden="true" /> : i + 1}</span>
              <span className={`text-xs md:text-sm ${i === at ? 'font-semibold' : 'text-ink-muted'}`}>{s}</span>
            </li>
          ))}
        </ol>
        <p className="mt-6 text-sm text-ink-muted">Courier and tracking number appear here in the live site. <PlaceholderTag>Demo</PlaceholderTag></p>
      </section>
      <div className="mt-6 grid gap-6 md:grid-cols-[minmax(0,1fr)_300px]">
        <section className="rounded-[28px] bg-white p-6" aria-label="Items">
          <ul className="divide-y divide-forest/10">
            {o.lines.map((l) => {
              const p = PRODUCTS_BY_SLUG[l.slug]
              return (
                <li key={l.slug} className="flex items-center gap-4 py-4 first:pt-0">
                  <ProductImage product={p} className="h-20 w-16 rounded-xl" />
                  <div className="flex-1"><Link to={`/products/${p.slug}`} className="font-serif text-2xl">{p.name}</Link><p className="text-sm text-ink-muted">Qty {l.qty}</p></div>
                  <span className="font-semibold">{inr(l.unitPrice * l.qty)}</span>
                </li>
              )
            })}
          </ul>
          <p className="mt-2 flex justify-between border-t border-forest/10 pt-4 text-lg font-semibold"><span>Total</span><span>{inr(o.total)} <PlaceholderTag>Sample</PlaceholderTag></span></p>
        </section>
        <aside className="space-y-4">
          <div className="rounded-[24px] bg-white p-6"><p className="eyebrow">Shipping to</p><p className="mt-2">{o.shipping.name}<br />{o.shipping.line1}<br />{o.shipping.city} {o.shipping.pin}</p></div>
          <div className="rounded-[24px] bg-white p-6"><p className="eyebrow">Payment</p><p className="mt-2">{o.payment}</p></div>
        </aside>
      </div>
    </div>
  )
}

function Addresses() {
  const toast = useToast()
  return (
    <div>
      <p className="eyebrow">Addresses</p>
      <h1 className="mt-2 font-serif text-5xl text-deep">Saved addresses</h1>
      <div className="mt-8 grid gap-4 md:grid-cols-2">
        {SAMPLE_ADDRESSES.map((a, i) => (
          <div key={a.id} className="rounded-[24px] bg-white p-6">
            <p className="flex items-center gap-2 font-semibold">{a.label} {i === 0 && <span className="rounded-full bg-sage/40 px-2.5 py-0.5 text-xs">Default</span>} <PlaceholderTag>Sample</PlaceholderTag></p>
            <p className="mt-3 leading-relaxed text-ink-soft">{a.name}<br />{a.line1}, {a.line2}<br />{a.city}, {a.state} {a.pin}<br />{a.phone}</p>
            <div className="mt-4 flex gap-4 text-sm font-semibold"><button type="button" onClick={() => toast('Editing addresses is shown in the live site (demo)')} className="underline underline-offset-4">Edit</button><button type="button" onClick={() => toast('Demo: addresses can’t be removed in the prototype')} className="text-ink-muted underline underline-offset-4">Remove</button></div>
          </div>
        ))}
        <button type="button" onClick={() => toast('Add-address form appears here in the live site (demo)')} className="flex min-h-40 items-center justify-center rounded-[24px] border-2 border-dashed border-forest/20 font-semibold text-ink-muted hover:border-forest/40">+ Add a new address</button>
      </div>
    </div>
  )
}

function Profile() {
  const { name, email } = useAccount()
  const toast = useToast()
  return (
    <div>
      <p className="eyebrow">Profile</p>
      <h1 className="mt-2 font-serif text-5xl text-deep">Your details</h1>
      <form className="mt-8 grid max-w-xl gap-4 rounded-[28px] bg-white p-7" onSubmit={(e) => { e.preventDefault(); toast('Saved (demo: nothing is stored on a server)') }}>
        <label className="grid gap-1.5 text-sm font-semibold">Full name<input defaultValue={name} className="h-12 rounded-xl border border-forest/20 px-4 font-normal" /></label>
        <label className="grid gap-1.5 text-sm font-semibold">Email<input defaultValue={email} type="email" className="h-12 rounded-xl border border-forest/20 px-4 font-normal" /></label>
        <label className="flex items-center gap-3 text-[15px]"><input type="checkbox" defaultChecked className="h-[18px] w-[18px] accent-[#183F32]" />Send me the monthly journal email</label>
        <label className="flex items-center gap-3 text-[15px]"><input type="checkbox" defaultChecked className="h-[18px] w-[18px] accent-[#183F32]" />Order updates on WhatsApp</label>
        <button type="submit" className="btn-primary mt-2 w-fit">Save changes</button>
      </form>
    </div>
  )
}

const NAV = [
  { to: '/account', label: 'Overview', icon: LayoutGrid, end: true },
  { to: '/account/orders', label: 'Orders', icon: Package },
  { to: '/account/addresses', label: 'Addresses', icon: MapPin },
  { to: '/account/profile', label: 'Profile', icon: User },
]

export function AccountPage() {
  const account = useAccount()
  const navigate = useNavigate()
  const loc = useLocation()
  if (!account.signedIn) return <SignIn />
  return (
    <main className="container-gh grid gap-10 py-12 lg:grid-cols-[240px_minmax(0,1fr)]" data-testid="account-page">
      <nav aria-label="Account" className="scroll-fade lg:no-fade -mx-5 flex gap-2 overflow-x-auto px-5 lg:mx-0 lg:flex-col lg:px-0">
        {NAV.map((n) => (
          <NavLink key={n.to} to={n.to} end={n.end} className={({ isActive }) => `flex min-h-12 shrink-0 items-center gap-3 rounded-full px-5 font-semibold transition-colors lg:rounded-2xl ${isActive ? 'bg-forest text-cream' : 'bg-white hover:bg-white/70'}`}>
            <n.icon size={18} aria-hidden="true" />{n.label}
          </NavLink>
        ))}
        <Link to="/wishlist" className="flex min-h-12 shrink-0 items-center gap-3 rounded-full bg-white px-5 font-semibold lg:rounded-2xl"><Heart size={18} aria-hidden="true" />Wishlist</Link>
        <button type="button" onClick={() => { account.signOut(); navigate('/account') }} className="flex min-h-12 shrink-0 items-center gap-3 rounded-full px-5 font-semibold text-ink-muted lg:mt-4 lg:rounded-2xl"><LogOut size={18} aria-hidden="true" />Sign out</button>
      </nav>
      <motion.div key={loc.pathname} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, ease: EASE }}>
        <Routes>
          <Route index element={<Overview />} />
          <Route path="orders" element={<Orders />} />
          <Route path="orders/:id" element={<OrderDetail />} />
          <Route path="addresses" element={<Addresses />} />
          <Route path="profile" element={<Profile />} />
        </Routes>
      </motion.div>
    </main>
  )
}
