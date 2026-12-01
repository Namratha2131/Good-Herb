import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Check, X } from 'lucide-react'
import { useLocalState } from './useLocalState'
import { PRODUCTS_BY_SLUG } from '../data/products'
import { SAMPLE_ORDERS, type DemoOrder } from '../data/demoAccount'

/* ---------------- Wishlist ---------------- */

interface WishlistValue {
  slugs: string[]
  has: (slug: string) => boolean
  toggle: (slug: string) => boolean
  remove: (slug: string) => void
}
const WishlistContext = createContext<WishlistValue | null>(null)

export function useWishlist() {
  const v = useContext(WishlistContext)
  if (!v) throw new Error('useWishlist must be used inside AppStores')
  return v
}
export const useWishlistOptional = () => useContext(WishlistContext)

/* ---------------- Demo account & orders ---------------- */

interface AccountValue {
  signedIn: boolean
  /** Placeholder display name for the demo account. */
  name: string
  email: string
  signIn: (email?: string) => void
  signOut: () => void
  orders: DemoOrder[]
  placeOrder: (o: Omit<DemoOrder, 'id' | 'placedAt' | 'status'>) => DemoOrder
}
const AccountContext = createContext<AccountValue | null>(null)

export function useAccount() {
  const v = useContext(AccountContext)
  if (!v) throw new Error('useAccount must be used inside AppStores')
  return v
}

/* ---------------- Toasts ---------------- */

interface Toast {
  id: number
  text: string
  action?: { label: string; onClick: () => void }
}
const ToastContext = createContext<(text: string, action?: Toast['action']) => void>(() => {})
export const useToast = () => useContext(ToastContext)

export function AppStores({ children }: { children: ReactNode }) {
  const [wish, setWish] = useLocalState<string[]>('wishlist', [], (raw) =>
    Array.isArray(raw) ? (raw as string[]).filter((s) => PRODUCTS_BY_SLUG[s]) : [],
  )
  const [signedIn, setSignedIn] = useLocalState('signedIn', false)
  const [email, setEmail] = useLocalState('email', 'you@example.com')
  const [placed, setPlaced] = useLocalState<DemoOrder[]>('orders', [])
  const [toasts, setToasts] = useState<Toast[]>([])
  const nextToast = useRef(1)

  const toast = useCallback((text: string, action?: Toast['action']) => {
    const id = nextToast.current++
    setToasts((t) => [...t.slice(-2), { id, text, action }])
    window.setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3600)
  }, [])

  const wishlist = useMemo<WishlistValue>(
    () => ({
      slugs: wish,
      has: (s) => wish.includes(s),
      toggle: (s) => {
        const adding = !wish.includes(s)
        setWish(adding ? [...wish, s] : wish.filter((x) => x !== s))
        return adding
      },
      remove: (s) => setWish(wish.filter((x) => x !== s)),
    }),
    [wish, setWish],
  )

  const account = useMemo<AccountValue>(
    () => ({
      signedIn,
      name: 'Guest Customer',
      email,
      signIn: (e) => {
        if (e) setEmail(e)
        setSignedIn(true)
      },
      signOut: () => setSignedIn(false),
      orders: [...placed, ...SAMPLE_ORDERS],
      placeOrder: (o) => {
        const order: DemoOrder = {
          ...o,
          id: `GH-DEMO-${String(1000 + placed.length + 1)}`,
          placedAt: new Date().toISOString(),
          status: 'Confirmed',
        }
        setPlaced([order, ...placed])
        return order
      },
    }),
    [signedIn, email, placed, setSignedIn, setEmail, setPlaced],
  )

  return (
    <ToastContext.Provider value={toast}>
      <WishlistContext.Provider value={wishlist}>
        <AccountContext.Provider value={account}>
          {children}
          <Toaster toasts={toasts} dismiss={(id) => setToasts((t) => t.filter((x) => x.id !== id))} />
        </AccountContext.Provider>
      </WishlistContext.Provider>
    </ToastContext.Provider>
  )
}

function Toaster({ toasts, dismiss }: { toasts: Toast[]; dismiss: (id: number) => void }) {
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-24 z-[60] flex flex-col items-center gap-2 px-4" role="status" aria-live="polite">
      <AnimatePresence initial={false}>
        {toasts.map((t) => (
          <motion.div
            key={t.id}
            layout
            initial={{ opacity: 0, y: 16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, transition: { duration: 0.15 } }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-auto flex items-center gap-3 rounded-full bg-deep py-2 pl-4 pr-2 text-sm font-semibold text-cream shadow-[0_10px_30px_rgba(16,42,34,0.3)]"
            data-testid="toast"
          >
            <Check size={16} aria-hidden="true" className="text-sage" />
            <span>{t.text}</span>
            {t.action && (
              <button type="button" onClick={t.action.onClick} className="min-h-9 rounded-full bg-cream/15 px-3 underline-offset-2 hover:underline">
                {t.action.label}
              </button>
            )}
            <button type="button" aria-label="Dismiss" onClick={() => dismiss(t.id)} className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-cream/10">
              <X size={14} aria-hidden="true" />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  )
}

/** Locks page scroll while a modal or drawer is open. */
export function useScrollLock(locked: boolean) {
  useEffect(() => {
    if (!locked) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prev
    }
  }, [locked])
}
