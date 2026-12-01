import { useEffect, useRef, useState, type KeyboardEvent as ReactKeyboardEvent, type ReactNode, type RefObject } from 'react'
import { createPortal } from 'react-dom'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { ChevronRight, Minus, Plus, Star, X } from 'lucide-react'
import { displayPrice, inr, productImages, type Product } from '../../data/products'
import { ProductArt } from '../product/ProductArt'
import { useScrollLock } from '../../store/AppStores'

export const EASE = [0.22, 1, 0.36, 1] as const

/** Marks any value that is a placeholder until Good Herb supplies the real one. */
export function PlaceholderTag({ children = 'Placeholder', className = '' }: { children?: ReactNode; className?: string }) {
  return (
    <span
      className={`inline-flex items-center rounded-full border border-dashed border-earth/70 bg-cream/80 px-2 py-0.5 text-[11px] font-bold uppercase tracking-[0.12em] text-earth-ink ${className}`}
      data-placeholder="true"
    >
      {children}
    </span>
  )
}

export function Price({ product, qty = 1, className = '' }: { product: Product; qty?: number; className?: string }) {
  const { amount, isSample } = displayPrice(product)
  return (
    <span className={`inline-flex items-center gap-2 ${className}`}>
      <span className="font-bold text-deep">{inr(amount * qty)}</span>
      {isSample && <PlaceholderTag>Sample price</PlaceholderTag>}
    </span>
  )
}

export function Rating({ product, size = 14, showCount = true }: { product: Product; size?: number; showCount?: boolean }) {
  const r = product.sample.rating
  return (
    <span className="inline-flex items-center gap-1.5 text-sm text-ink-muted" aria-label={`Sample rating ${r} out of 5`}>
      <span className="flex" aria-hidden="true">
        {[1, 2, 3, 4, 5].map((i) => (
          <Star key={i} size={size} className="text-earth" fill={i <= Math.round(r) ? '#A87950' : 'none'} strokeWidth={1.5} />
        ))}
      </span>
      <span>{r.toFixed(1)}</span>
      {showCount && <span>({product.sample.reviewCount})</span>}
      <PlaceholderTag>Sample</PlaceholderTag>
    </span>
  )
}

/** Rendered packshot, falling back to the drawn pack if an image is missing. */
export function ProductImage({ product, index = 0, className = '', eager = false }: { product: Product; index?: number; className?: string; eager?: boolean }) {
  const [failed, setFailed] = useState(false)
  const [loaded, setLoaded] = useState(false)
  const src = productImages(product)[index]
  if (failed || !src) {
    return (
      <div className={`flex items-center justify-center ${className}`} style={{ background: product.tone }}>
        <ProductArt name={product.name} shape={product.shape} className="h-3/5" />
      </div>
    )
  }
  return (
    <img
      src={src}
      alt={`${product.name} — rendered placeholder packshot`}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      onError={() => setFailed(true)}
      onLoad={() => setLoaded(true)}
      ref={(el) => { if (el?.complete && el.naturalWidth > 0 && !loaded) setLoaded(true) }}
      // Soft fade-in while the photo arrives; the product tint shows underneath as the loading state.
      className={`object-cover transition-opacity duration-500 ${loaded ? 'opacity-100' : 'opacity-0'} ${className}`}
      style={{ background: product.tone }}
    />
  )
}

export function QtyStepper({ value, onChange, min = 1, max = 10, label }: { value: number; onChange: (n: number) => void; min?: number; max?: number; label: string }) {
  return (
    <div className="inline-flex h-12 items-center rounded-full border border-forest/20 bg-white" role="group" aria-label={`Quantity for ${label}`}>
      <button type="button" aria-label="Decrease quantity" disabled={value <= min} onClick={() => onChange(value - 1)} className="flex h-11 w-11 items-center justify-center rounded-full disabled:opacity-30">
        <Minus size={16} aria-hidden="true" />
      </button>
      <span className="w-7 text-center font-semibold tabular-nums" aria-live="polite">{value}</span>
      <button type="button" aria-label="Increase quantity" disabled={value >= max} onClick={() => onChange(value + 1)} className="flex h-11 w-11 items-center justify-center rounded-full disabled:opacity-30">
        <Plus size={16} aria-hidden="true" />
      </button>
    </div>
  )
}

export function Breadcrumbs({ items }: { items: { label: string; to?: string }[] }) {
  return (
    <nav aria-label="Breadcrumb" className="text-sm text-ink-muted">
      <ol className="flex flex-wrap items-center gap-1.5">
        {items.map((it, i) => (
          <li key={it.label} className="flex items-center gap-1.5">
            {i > 0 && <ChevronRight size={14} aria-hidden="true" />}
            {it.to ? <Link to={it.to} className="inline-flex min-h-8 items-center hover:text-forest hover:underline">{it.label}</Link> : <span aria-current="page" className="text-forest">{it.label}</span>}
          </li>
        ))}
      </ol>
    </nav>
  )
}

export function PageHeader({ eyebrow, title, intro, children, crumbs }: { eyebrow: string; title: string; intro?: ReactNode; children?: ReactNode; crumbs?: { label: string; to?: string }[] }) {
  return (
    <header className="container-gh pb-10 pt-8 md:pb-14 md:pt-12">
      {crumbs && <Breadcrumbs items={crumbs} />}
      <p className="eyebrow mt-6">{eyebrow}</p>
      <h1 className="mt-3 max-w-3xl font-serif text-5xl font-medium leading-[1.02] text-deep md:text-[72px]">{title}</h1>
      {intro && <div className="mt-5 max-w-2xl text-lg leading-relaxed text-ink-soft">{intro}</div>}
      {children}
    </header>
  )
}

function useEscape(open: boolean, onClose: () => void) {
  useEffect(() => {
    if (!open) return
    const on = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', on)
    return () => window.removeEventListener('keydown', on)
  }, [open, onClose])
}

/**
 * Dialog focus management: remember what had focus, move focus into the dialog, keep Tab inside it,
 * and hand focus back to the opener when it closes.
 */
function useFocusTrap(open: boolean, ref: RefObject<HTMLElement | null>) {
  // Capture the opener during render, before an autoFocus field inside the dialog takes focus.
  const openerRef = useRef<HTMLElement | null>(null)
  const wasOpen = useRef(false)
  if (open && !wasOpen.current && typeof document !== 'undefined') openerRef.current = document.activeElement as HTMLElement | null
  wasOpen.current = open
  useEffect(() => {
    if (!open) return
    const opener = openerRef.current
    const frame = requestAnimationFrame(() => {
      if (ref.current && !ref.current.contains(document.activeElement)) ref.current.focus()
    })
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Tab' || !ref.current) return
      const f = Array.from(ref.current.querySelectorAll<HTMLElement>('a[href],button:not([disabled]),input:not([disabled]),select,textarea,[tabindex]:not([tabindex="-1"])')).filter((el) => el.offsetParent !== null)
      if (f.length === 0) return
      const first = f[0], last = f[f.length - 1]
      if (e.shiftKey && (document.activeElement === first || document.activeElement === ref.current)) { e.preventDefault(); last.focus() }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus() }
    }
    document.addEventListener('keydown', onKey)
    return () => {
      cancelAnimationFrame(frame)
      document.removeEventListener('keydown', onKey)
      if (opener && document.contains(opener)) opener.focus({ preventScroll: true })
    }
  }, [open, ref])
}

/** Centered dialog (desktop) that becomes a bottom sheet on phones. */
export function Modal({ open, onClose, title, children, wide = false }: { open: boolean; onClose: () => void; title: string; children: ReactNode; wide?: boolean }) {
  useScrollLock(open)
  useEscape(open, onClose)
  const ref = useRef<HTMLDivElement>(null)
  useFocusTrap(open, ref)
  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-[70] flex items-end justify-center md:items-center md:p-6" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <div className="absolute inset-0 bg-deep/45 backdrop-blur-[2px]" onClick={onClose} aria-hidden="true" />
          <motion.div
            ref={ref}
            tabIndex={-1}
            role="dialog"
            aria-modal="true"
            aria-label={title}
            initial={{ y: 40, opacity: 0, scale: 0.98 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 30, opacity: 0 }}
            transition={{ duration: 0.32, ease: EASE }}
            className={`relative max-h-[92vh] w-full overflow-y-auto rounded-t-[28px] bg-cream outline-none md:rounded-[28px] ${wide ? 'md:max-w-5xl' : 'md:max-w-lg'}`}
          >
            <button type="button" onClick={onClose} aria-label="Close" className="absolute right-3 top-3 z-10 flex h-11 w-11 items-center justify-center rounded-full bg-white/80 hover:bg-white">
              <X size={18} aria-hidden="true" />
            </button>
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  )
}

/** Slide-over panel from the right (full width on phones). */
export function Drawer({ open, onClose, title, children, side = 'right' }: { open: boolean; onClose: () => void; title: string; children: ReactNode; side?: 'right' | 'left' }) {
  useScrollLock(open)
  useEscape(open, onClose)
  const ref = useRef<HTMLElement>(null)
  useFocusTrap(open, ref)
  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-[65]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <div className="absolute inset-0 bg-deep/40" onClick={onClose} aria-hidden="true" />
          <motion.aside
            ref={ref}
            tabIndex={-1}
            role="dialog"
            aria-modal="true"
            aria-label={title}
            initial={{ x: side === 'right' ? '100%' : '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: side === 'right' ? '100%' : '-100%' }}
            transition={{ duration: 0.38, ease: EASE }}
            className={`absolute inset-y-0 flex w-full max-w-md flex-col bg-cream shadow-2xl outline-none ${side === 'right' ? 'right-0' : 'left-0'}`}
          >
            {children}
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  )
}

export function EmptyState({ icon, title, text, action }: { icon: ReactNode; title: string; text: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-4 rounded-[28px] border border-dashed border-forest/20 px-6 py-16 text-center">
      <span className="flex h-16 w-16 items-center justify-center rounded-full bg-sage/25 text-forest">{icon}</span>
      <h2 className="font-serif text-3xl font-normal text-deep">{title}</h2>
      <p className="max-w-md text-ink-soft">{text}</p>
      {action}
    </div>
  )
}

/** Arrow-key, Home and End navigation for a role="tablist" (WAI-ARIA tabs pattern). Attach as onKeyDown. */
export function onTabListKeyDown(e: ReactKeyboardEvent<HTMLElement>) {
  const tabs = Array.from(e.currentTarget.querySelectorAll<HTMLElement>('[role="tab"]'))
  const i = tabs.indexOf(document.activeElement as HTMLElement)
  if (i < 0) return
  const last = tabs.length - 1
  const n = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? (i === last ? 0 : i + 1) : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? (i === 0 ? last : i - 1) : e.key === 'Home' ? 0 : e.key === 'End' ? last : -1
  if (n < 0) return
  e.preventDefault()
  tabs[n].focus()
  tabs[n].click()
}
