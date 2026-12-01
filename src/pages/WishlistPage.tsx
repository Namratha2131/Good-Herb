import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { Heart, ShoppingBag, X } from 'lucide-react'
import { PRODUCTS_BY_SLUG } from '../data/products'
import { EmptyState, PageHeader, Price, ProductImage, Rating } from '../components/ui/kit'
import { useCart } from '../cart/CartContext'
import { useToast, useWishlist } from '../store/AppStores'

export function WishlistPage() {
  const wishlist = useWishlist()
  const cart = useCart()
  const toast = useToast()
  const items = wishlist.slugs.map((s) => PRODUCTS_BY_SLUG[s])
  return (
    <main className="pb-24" data-testid="wishlist-page">
      <PageHeader eyebrow="Wishlist" title="Saved for later" intro={items.length ? `${items.length} ${items.length === 1 ? 'ritual' : 'rituals'} saved on this device.` : undefined} crumbs={[{ label: 'Home', to: '/' }, { label: 'Wishlist' }]}>
        {items.length > 1 && (
          <button
            type="button"
            className="btn-primary mt-8"
            onClick={() => {
              cart.add(items.map((p) => p.slug))
              toast(`Added ${items.length} rituals to your bag`, { label: 'View bag', onClick: cart.openDrawer })
            }}
          >
            <ShoppingBag size={18} aria-hidden="true" /> Add all to bag
          </button>
        )}
      </PageHeader>
      <div className="container-gh">
        {items.length === 0 ? (
          <EmptyState icon={<Heart size={26} />} title="Nothing saved yet" text="Tap the heart on any product to keep it here for later." action={<Link to="/shop" className="btn-primary">Browse the collection</Link>} />
        ) : (
          <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            <AnimatePresence initial={false}>
              {items.map((p) => (
                <motion.li key={p.slug} layout initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95 }} className="relative flex flex-col overflow-hidden rounded-2xl border border-forest/10 bg-white" data-testid="wishlist-item">
                  <button type="button" aria-label={`Remove ${p.name} from wishlist`} onClick={() => wishlist.remove(p.slug)} className="absolute right-3 top-3 z-10 flex h-11 w-11 items-center justify-center rounded-full bg-white/90"><X size={18} aria-hidden="true" /></button>
                  <Link to={`/products/${p.slug}`}><ProductImage product={p} className="aspect-[4/5] w-full" /></Link>
                  <div className="flex flex-1 flex-col gap-2 p-5">
                    <Link to={`/products/${p.slug}`} className="font-serif text-2xl font-semibold">{p.name}</Link>
                    <Rating product={p} size={12} />
                    <Price product={p} />
                    <button
                      type="button"
                      className="btn-primary mt-auto"
                      onClick={() => {
                        cart.add([p.slug])
                        wishlist.remove(p.slug)
                        toast(`${p.name} moved to your bag`, { label: 'View bag', onClick: cart.openDrawer })
                      }}
                    >
                      Move to bag
                    </button>
                  </div>
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
        )}
      </div>
    </main>
  )
}
