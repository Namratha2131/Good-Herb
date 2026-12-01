import { useEffect, useMemo, useState } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, Heart, Menu, MessageCircle, Search, ShoppingBag, Trash2, User, X } from 'lucide-react'
import { useCart, useCartOptional } from '../../cart/CartContext'
import { useAccount, useToast, useWishlistOptional } from '../../store/AppStores'
import { FREE_SHIPPING_THRESHOLD, inr, PRODUCTS, PRODUCTS_BY_SLUG } from '../../data/products'
import { INGREDIENTS } from '../../data/ingredients'
import { ARTICLES } from '../../data/journal'
import { Drawer, EmptyState, Modal, PlaceholderTag, Price, ProductImage, QtyStepper } from '../ui/kit'

function Logo({ light = false }: { light?: boolean }) {
  return (
    <Link to="/" className="flex shrink-0 items-center gap-3 whitespace-nowrap" aria-label="Good Herb home">
      <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke={light ? '#F5F0E5' : '#183F32'} strokeWidth="1.5" aria-hidden="true">
        <path d="M5 19c0-9 6-14 15-14 0 9-5 15-14 15" />
        <path d="M5 19 14 10" />
      </svg>
      <span>
        <span className="block text-lg font-bold tracking-[0.22em] md:text-xl">GOOD HERB</span>
        <span className={`hidden text-[11px] tracking-[0.2em] ${light ? 'md:block' : 'xl:block'} ${light ? 'text-cream/70' : 'text-ink-muted'}`}>ANCIENT WISDOM. BETTER LIVING.</span>
      </span>
    </Link>
  )
}

/** Link to a homepage section that works from any page and with any router. */
export function SectionLink(props: { to: string; className?: string; onClick?: () => void; children: React.ReactNode }) {
  return (
    <Link to="/" state={{ scrollTo: props.to, at: Date.now() }} className={props.className} onClick={props.onClick}>
      {props.children}
    </Link>
  )
}

const NAV: { label: string; to: string; section?: string }[] = [
  { label: 'Shop', to: '/shop' },
  { label: 'Explore by Body', to: '/', section: 'explore' },
  { label: 'Wellness Quiz', to: '/quiz' },
  { label: 'Ingredients', to: '/ingredients' },
  { label: 'Journal', to: '/journal' },
  { label: 'About', to: '/about' },
]

function NavItem({ item, className, onClick }: { item: (typeof NAV)[number]; className: string; onClick?: () => void }) {
  if (item.section) return <SectionLink to={item.section} className={className} onClick={onClick}>{item.label}</SectionLink>
  return (
    <NavLink to={item.to} onClick={onClick} className={({ isActive }) => `${className} ${isActive ? 'text-deep underline decoration-earth decoration-2 underline-offset-8' : ''}`}>
      {item.label}
    </NavLink>
  )
}

export function Header() {
  const [menu, setMenu] = useState(false)
  const [search, setSearch] = useState(false)
  const wishCount = useWishlistOptional()?.slugs.length ?? 0
  const account = useAccount()
  return (
    <>
      <div className="bg-forest px-4 py-3 text-center text-[11px] font-semibold tracking-[0.18em] text-cream md:text-xs">
        DISCOVER THE GOODNESS OF AYURVEDA · COMPLIMENTARY SHIPPING ABOVE ₹999
      </div>
      <header className="sticky top-0 z-30 border-b border-forest/10 bg-cream/95 backdrop-blur">
        <div className="container-gh flex items-center justify-between gap-4 py-3 md:py-4">
          <button type="button" className="flex h-11 w-11 items-center justify-center lg:hidden" aria-label="Open menu" onClick={() => setMenu(true)}>
            <Menu size={22} aria-hidden="true" />
          </button>
          <Logo />
          <nav aria-label="Main" className="hidden gap-5 text-[14px] font-medium lg:flex xl:gap-7 xl:text-[15px]">
            {NAV.map((n) => <NavItem key={n.label} item={n} className="whitespace-nowrap hover:text-deep" />)}
          </nav>
          <div className="flex items-center">
            <button type="button" aria-label="Search" onClick={() => setSearch(true)} className="flex h-11 w-11 items-center justify-center"><Search size={20} aria-hidden="true" /></button>
            <Link to="/account" aria-label={account.signedIn ? 'My account' : 'Sign in'} className="hidden h-11 w-11 items-center justify-center sm:flex"><User size={20} aria-hidden="true" /></Link>
            <Link to="/wishlist" aria-label={wishCount ? `Wishlist, ${wishCount} items` : 'Wishlist'} className="relative hidden h-11 w-11 items-center justify-center sm:flex" data-testid="wishlist-link">
              <Heart size={20} aria-hidden="true" />
              {wishCount > 0 && <Badge n={wishCount} testid="wishlist-count" />}
            </Link>
            <BagButton />
          </div>
        </div>
      </header>
      <MobileMenu open={menu} onClose={() => setMenu(false)} />
      <SearchOverlay open={search} onClose={() => setSearch(false)} />
      <CartDrawer />
    </>
  )
}

function Badge({ n, testid }: { n: number; testid: string }) {
  return (
    <motion.span
      key={n}
      initial={{ scale: 0.6 }}
      animate={{ scale: 1 }}
      className="absolute right-0.5 top-1 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-earth px-1 text-[11px] font-bold text-white"
      data-testid={testid}
    >
      {n}
    </motion.span>
  )
}

function BagButton() {
  const cart = useCartOptional()
  const count = cart?.count ?? 0
  return (
    <button
      type="button"
      onClick={() => cart?.openDrawer()}
      aria-label={count ? `Bag, ${count} item${count === 1 ? '' : 's'}` : 'Bag'}
      className="relative flex h-11 w-11 items-center justify-center"
      data-testid="bag-button"
    >
      <ShoppingBag size={20} aria-hidden="true" />
      {count > 0 && <Badge n={count} testid="bag-count" />}
    </button>
  )
}

function MobileMenu({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <Drawer open={open} onClose={onClose} title="Menu" side="left">
      <div className="flex items-center justify-between p-5">
        <Logo />
        <button type="button" aria-label="Close menu" className="flex h-11 w-11 items-center justify-center" onClick={onClose}><X size={22} aria-hidden="true" /></button>
      </div>
      <nav className="flex flex-col gap-1 px-5 font-serif text-[34px] leading-tight" aria-label="Mobile">
        {NAV.map((n, i) => (
          <motion.div key={n.label} initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.05 * i }}>
            <NavItem item={n} className="block py-2" onClick={onClose} />
          </motion.div>
        ))}
      </nav>
      <div className="mt-auto grid grid-cols-2 gap-3 p-5">
        <Link to="/account" onClick={onClose} className="btn-secondary">My account</Link>
        <Link to="/wishlist" onClick={onClose} className="btn-secondary">Wishlist</Link>
      </div>
    </Drawer>
  )
}

function SearchOverlay({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [q, setQ] = useState('')
  const navigate = useNavigate()
  useEffect(() => {
    if (!open) setQ('')
  }, [open])
  const results = useMemo(() => {
    const t = q.trim().toLowerCase()
    if (!t) return null
    return {
      products: PRODUCTS.filter((p) => `${p.name} ${p.category} ${p.tagline}`.toLowerCase().includes(t)),
      ingredients: INGREDIENTS.filter((i) => `${i.name} ${i.otherNames} ${i.botanical}`.toLowerCase().includes(t)),
      articles: ARTICLES.filter((a) => `${a.title} ${a.category}`.toLowerCase().includes(t)),
    }
  }, [q])
  const go = (to: string) => {
    onClose()
    navigate(to)
  }
  const none = results && !results.products.length && !results.ingredients.length && !results.articles.length
  return (
    <Modal open={open} onClose={onClose} title="Search" wide>
      <div className="p-6 md:p-8">
        <label htmlFor="site-search" className="eyebrow">Search Good Herb</label>
        <div className="mt-3 flex items-center gap-3 border-b-2 border-forest pb-2">
          <Search size={22} aria-hidden="true" />
          <input id="site-search" autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Products, ingredients, articles…" className="w-full bg-transparent font-serif text-3xl outline-none placeholder:text-ink-muted/60 md:text-4xl" />
        </div>
        {!results && (
          <div className="mt-6 flex flex-wrap gap-2">
            <span className="mr-1 self-center text-sm text-ink-muted">Popular:</span>
            {['Sleep', 'Ashwagandha', 'Skin', 'Turmeric', 'Digestive'].map((s) => (
              <button key={s} type="button" onClick={() => setQ(s)} className="min-h-10 rounded-full border border-forest/20 px-4 text-sm font-semibold hover:bg-white">{s}</button>
            ))}
          </div>
        )}
        {none && <p className="mt-8 text-ink-soft">No results for “{q}”. Try a product name, an ingredient or a wellness area.</p>}
        {results && !none && (
          <div className="mt-6 grid gap-8 md:grid-cols-3" data-testid="search-results">
            <div>
              <p className="eyebrow mb-3">Products · {results.products.length}</p>
              <ul className="space-y-2">
                {results.products.map((p) => (
                  <li key={p.slug}>
                    <button type="button" onClick={() => go(`/products/${p.slug}`)} className="flex w-full items-center gap-3 rounded-2xl p-2 text-left hover:bg-white">
                      <ProductImage product={p} className="h-14 w-12 rounded-lg" />
                      <span><span className="block font-serif text-xl">{p.name}</span><span className="text-xs text-ink-muted">{p.category}</span></span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p className="eyebrow mb-3">Ingredients · {results.ingredients.length}</p>
              <ul className="space-y-1">
                {results.ingredients.map((i) => (
                  <li key={i.slug}><button type="button" onClick={() => go(`/ingredients/${i.slug}`)} className="w-full rounded-xl p-2 text-left hover:bg-white"><span className="font-serif text-xl">{i.name}</span> <span className="text-xs italic text-ink-muted">{i.botanical}</span></button></li>
                ))}
              </ul>
            </div>
            <div>
              <p className="eyebrow mb-3">Journal · {results.articles.length}</p>
              <ul className="space-y-1">
                {results.articles.map((a) => (
                  <li key={a.slug}><button type="button" onClick={() => go(`/journal/${a.slug}`)} className="w-full rounded-xl p-2 text-left font-serif text-lg leading-snug hover:bg-white">{a.title}</button></li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </div>
    </Modal>
  )
}

function CartDrawer() {
  const cart = useCart()
  const navigate = useNavigate()
  const { totals } = cart
  const toFree = Math.max(0, FREE_SHIPPING_THRESHOLD - (totals.subtotal - totals.discount))
  const go = (to: string) => {
    cart.closeDrawer()
    navigate(to)
  }
  return (
    <Drawer open={cart.drawerOpen} onClose={cart.closeDrawer} title="Your bag">
      <div className="flex items-center justify-between border-b border-forest/10 px-5 py-4">
        <p className="font-serif text-3xl text-deep">Your bag <span className="text-ink-muted">({cart.count})</span></p>
        <button type="button" aria-label="Close bag" onClick={cart.closeDrawer} className="flex h-11 w-11 items-center justify-center rounded-full hover:bg-white"><X size={20} aria-hidden="true" /></button>
      </div>
      {cart.lines.length === 0 ? (
        <div className="p-5">
          <EmptyState icon={<ShoppingBag size={26} />} title="Your bag is empty" text="Explore the shop or the body explorer to find your rituals." action={<button type="button" className="btn-primary" onClick={() => go('/shop')}>Shop all</button>} />
        </div>
      ) : (
        <>
          <div className="px-5 pt-4">
            <p className="text-sm text-ink-soft">{toFree > 0 ? <>Add <b>{inr(toFree)}</b> more for complimentary shipping</> : 'You’ve unlocked complimentary shipping'}</p>
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-forest/10"><motion.div className="h-full rounded-full bg-sage" animate={{ width: `${Math.min(100, ((totals.subtotal - totals.discount) / FREE_SHIPPING_THRESHOLD) * 100)}%` }} /></div>
          </div>
          <ul className="flex-1 space-y-3 overflow-y-auto p-5" data-testid="drawer-lines">
            <AnimatePresence initial={false}>
              {cart.lines.map((l) => {
                const p = PRODUCTS_BY_SLUG[l.slug]
                return (
                  <motion.li key={l.slug} layout initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: 30 }} className="flex gap-3 rounded-2xl bg-white p-3">
                    <ProductImage product={p} className="h-24 w-20 shrink-0 rounded-xl" />
                    <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                      <div className="flex items-start justify-between gap-2">
                        <Link to={`/products/${p.slug}`} onClick={cart.closeDrawer} className="font-serif text-xl font-semibold leading-tight">{p.name}</Link>
                        <button type="button" aria-label={`Remove ${p.name}`} onClick={() => cart.remove(p.slug)} className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-ink-muted hover:bg-cream"><Trash2 size={16} aria-hidden="true" /></button>
                      </div>
                      <Price product={p} qty={l.qty} className="text-sm" />
                      <div className="mt-auto"><QtyStepper value={l.qty} onChange={(n) => cart.setQty(p.slug, n)} label={p.name} /></div>
                    </div>
                  </motion.li>
                )
              })}
            </AnimatePresence>
          </ul>
          <div className="space-y-3 border-t border-forest/10 bg-white/60 p-5">
            <div className="flex items-center justify-between text-lg">
              <span className="font-semibold">Subtotal</span>
              <span className="flex items-center gap-2 font-bold">{inr(totals.subtotal)} {totals.isSample && <PlaceholderTag>Sample</PlaceholderTag>}</span>
            </div>
            <button type="button" className="btn-primary w-full" onClick={() => go('/checkout')}>Checkout <ArrowRight size={18} aria-hidden="true" /></button>
            <button type="button" className="btn-secondary w-full" onClick={() => go('/cart')}>View bag</button>
          </div>
        </>
      )}
    </Drawer>
  )
}

export function Footer() {
  const cols: [string, [string, string][]][] = [
    ['Explore', [['Shop all', '/shop'], ['Wellness quiz', '/quiz'], ['Ingredient library', '/ingredients'], ['Wellness journal', '/journal']]],
    ['About', [['About us', '/about'], ['Our story', '/our-story'], ['FAQs', '/about#faqs'], ['Contact us', '/about#contact']]],
    ['Account', [['My account', '/account'], ['Order history', '/account/orders'], ['Wishlist', '/wishlist'], ['Your bag', '/cart']]],
  ]
  return (
    <footer className="bg-deep pb-8 pt-20 text-cream">
      <div className="container-gh grid grid-cols-2 gap-x-6 gap-y-10 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div className="col-span-2 md:col-span-1">
          <Logo light />
          <p className="mt-4 text-[15px] leading-relaxed text-cream/75">Modern Ayurvedic wellness, thoughtfully made for everyday living.</p>
        </div>
        {cols.map(([title, links]) => (
          <div key={title}>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#D8B48F]">{title}</p>
            <ul className="mt-3 space-y-1 text-[15px]">
              {links.map(([l, to]) => (
                <li key={l}><Link to={to} className="inline-flex min-h-8 items-center text-cream/85 hover:text-cream hover:underline">{l}</Link></li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="container-gh mt-12 flex flex-wrap justify-between gap-3 border-t border-cream/15 pt-6 text-sm text-cream/70">
        <span>© 2026 Good Herb · Design prototype: products, prices, reviews and policies are placeholders</span>
        <span>UPI · Cards · Netbanking (demo)</span>
      </div>
    </footer>
  )
}

export function WhatsAppButton() {
  const { pathname } = useLocation()
  const toast = useToast()
  if (pathname.startsWith('/checkout')) return null
  // Product pages have a sticky add-to-bag bar on phones: sit above it.
  const lift = pathname.startsWith('/products/') ? 'bottom-24 md:bottom-5' : 'bottom-5'
  // On phones, form-heavy pages hide the bubble so it never covers a field or button.
  const display = pathname.startsWith('/account') || pathname.startsWith('/cart') || pathname === '/about' ? 'hidden md:flex' : 'flex'
  return (
    <button
      type="button"
      onClick={() => toast('WhatsApp chat opens here on the live site (number to be supplied)')}
      aria-label="Chat with Good Herb on WhatsApp (demo)"
      className={`wa-bubble fixed right-5 z-30 h-14 w-14 items-center justify-center rounded-full bg-forest text-cream shadow-[0_8px_24px_rgba(16,42,34,0.25)] transition-transform hover:scale-105 ${display} ${lift}`}
    >
      <MessageCircle size={24} aria-hidden="true" />
    </button>
  )
}
