import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Eye, Heart, ShoppingBag } from 'lucide-react'
import type { Product } from '../../data/products'
import { useCartOptional } from '../../cart/CartContext'
import { useToast, useWishlistOptional } from '../../store/AppStores'
import { Price, ProductImage, Rating } from '../ui/kit'

export function ProductCard({ product, onQuickView }: { product: Product; onQuickView?: (p: Product) => void }) {
  const cart = useCartOptional()
  const wishlist = useWishlistOptional()
  const toast = useToast()
  const inBag = cart?.has(product.slug) ?? false
  const wished = wishlist?.has(product.slug) ?? false

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      className="group flex flex-col overflow-hidden rounded-2xl border border-forest/10 bg-white"
      data-testid="product-card"
      data-slug={product.slug}
    >
      <div className="relative aspect-[4/5] overflow-hidden" style={{ background: product.tone }}>
        <Link to={`/products/${product.slug}`} aria-label={product.name} className="block h-full">
          <ProductImage product={product} className="h-full w-full transition-transform duration-700 ease-[cubic-bezier(.22,1,.36,1)] group-hover:scale-[1.04]" />
        </Link>
        <span className="pointer-events-none absolute left-3 top-3 rounded-full bg-white/90 px-3 py-1.5 text-xs font-semibold">{product.category}</span>
        {wishlist && (
          <button
            type="button"
            onClick={() => {
              const added = wishlist.toggle(product.slug)
              toast(added ? `${product.name} saved to wishlist` : `${product.name} removed from wishlist`)
            }}
            aria-pressed={wished}
            aria-label={`${wished ? 'Remove' : 'Save'} ${product.name} ${wished ? 'from' : 'to'} wishlist`}
            className="absolute right-3 top-3 flex h-11 w-11 items-center justify-center rounded-full bg-white/90 transition-transform active:scale-90"
          >
            <Heart size={19} fill={wished ? '#A87950' : 'none'} className={wished ? 'text-earth' : ''} aria-hidden="true" />
          </button>
        )}
        {onQuickView && (
          <button
            type="button"
            onClick={() => onQuickView(product)}
            className="absolute inset-x-3 bottom-3 flex min-h-11 items-center justify-center gap-2 rounded-full bg-white/95 text-sm font-semibold shadow-sm transition-all pointer-coarse:opacity-100 pointer-fine:translate-y-2 pointer-fine:opacity-0 pointer-fine:group-hover:translate-y-0 pointer-fine:group-hover:opacity-100 pointer-fine:focus-visible:translate-y-0 pointer-fine:focus-visible:opacity-100"
          >
            <Eye size={16} aria-hidden="true" /> Quick view
          </button>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-2 p-5">
        <h3 className="font-serif text-[26px] font-semibold leading-tight text-deep">
          <Link to={`/products/${product.slug}`}>{product.name}</Link>
        </h3>
        <p className="text-sm text-ink-muted">{product.tagline}</p>
        <Rating product={product} size={13} />
        <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-2">
          <Price product={product} className="text-lg" />
          <button
            type="button"
            onClick={() => {
              if (!cart) return
              if (inBag) cart.remove(product.slug)
              else {
                cart.add([product.slug])
                toast(`${product.name} added to bag`, { label: 'View bag', onClick: cart.openDrawer })
              }
            }}
            className={`inline-flex min-h-11 items-center gap-2 rounded-full border border-forest px-4 text-sm font-semibold transition-colors ${inBag ? 'bg-white text-forest' : 'bg-forest text-cream hover:bg-deep'}`}
            aria-pressed={inBag}
          >
            <ShoppingBag size={15} aria-hidden="true" />
            {inBag ? 'In bag ✓' : 'Add to bag'}
          </button>
        </div>
      </div>
    </motion.article>
  )
}
