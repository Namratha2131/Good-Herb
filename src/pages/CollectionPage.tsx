import { useEffect, useMemo } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { BODY_REGIONS } from '../data/bodyRegions'
import { PRODUCTS_BY_SLUG } from '../data/products'
import { ProductCard } from '../components/product/ProductCard'
import { useCartOptional } from '../cart/CartContext'

/** "View all selected products": /collection?items=rooted,gut-reset */
export function CollectionPage() {
  const [params] = useSearchParams()
  const cart = useCartOptional()
  const products = useMemo(() => {
    const slugs = [...new Set((params.get('items') ?? '').split(',').map((s) => s.trim()).filter(Boolean))]
    return slugs.map((s) => PRODUCTS_BY_SLUG[s]).filter(Boolean)
  }, [params])

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [])

  return (
    <main className="container-gh py-10 md:py-14" data-testid="collection-page">
      <Link to="/" state={{ scrollTo: 'explore' }} className="inline-flex min-h-11 items-center gap-2 font-semibold">
        <ArrowLeft size={18} aria-hidden="true" /> Back to the body explorer
      </Link>
      <div className="mb-10 mt-6 flex flex-wrap items-end justify-between gap-6">
        <div>
          <p className="eyebrow">Your selection</p>
          <h1 className="mt-3 font-serif text-5xl font-medium text-deep md:text-6xl">
            {products.length === 1 ? 'Your ritual' : `Your ${products.length} rituals`}
          </h1>
        </div>
        {cart && products.length > 0 && (
          <button type="button" className="btn-primary" onClick={() => cart.add(products.map((p) => p.slug))}>
            Add all to bag
          </button>
        )}
      </div>
      {products.length === 0 ? (
        <p className="text-lg text-ink-soft">No products selected yet. Choose wellness areas in the body explorer.</p>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {products.map((p) => (
            <div key={p.slug} className="flex flex-col gap-3">
              <ProductCard product={p} />
              <p className="px-1 text-sm text-ink-muted">
                For: {BODY_REGIONS.filter((r) => r.productSlug === p.slug).map((r) => r.label).join(', ')}
              </p>
            </div>
          ))}
        </div>
      )}
    </main>
  )
}
