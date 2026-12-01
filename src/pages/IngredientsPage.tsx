import { useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeft, ArrowRight, MapPin, Search, Sprout } from 'lucide-react'
import { INGREDIENTS, INGREDIENTS_BY_SLUG, PLANT_PARTS, type PlantPart } from '../data/ingredients'
import { Botanical } from '../components/ui/Botanical'
import { Breadcrumbs, EASE, EmptyState, PageHeader, PlaceholderTag } from '../components/ui/kit'
import { NotFoundPage } from './NotFoundPage'

export function IngredientsPage() {
  const [q, setQ] = useState('')
  const [part, setPart] = useState<PlantPart | 'All'>('All')
  const list = useMemo(() => {
    const t = q.trim().toLowerCase()
    return INGREDIENTS.filter((i) => (part === 'All' || i.part === part) && (!t || `${i.name} ${i.otherNames} ${i.botanical}`.toLowerCase().includes(t)))
  }, [q, part])
  const parts = PLANT_PARTS.filter((p) => INGREDIENTS.some((i) => i.part === p))

  return (
    <main className="pb-24" data-testid="ingredients-page">
      <PageHeader
        eyebrow="Ingredient library"
        title="Botanicals from the Ayurvedic tradition"
        intro={<>Meet the plants behind Ayurvedic rituals: where they grow, which part is used and the stories behind their names. <PlaceholderTag className="ml-1 align-middle">Draft library copy</PlaceholderTag></>}
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Ingredients' }]}
      />
      <div className="container-gh">
        <div className="mb-8 flex flex-wrap items-center gap-3">
          <label className="flex min-h-12 w-full items-center gap-2 rounded-full border border-forest/15 bg-white px-5 focus-within:border-forest sm:w-80">
            <Search size={18} aria-hidden="true" className="text-ink-muted" />
            <span className="sr-only">Search ingredients</span>
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by name or botanical name" className="w-full bg-transparent outline-none" />
          </label>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by plant part">
            {(['All', ...parts] as const).map((p) => (
              <button key={p} type="button" aria-pressed={part === p} onClick={() => setPart(p)} className={`min-h-10 rounded-full border px-4 text-sm font-semibold transition-colors ${part === p ? 'border-forest bg-forest text-cream' : 'border-forest/15 bg-white hover:border-forest/40'}`}>
                {p}
              </button>
            ))}
          </div>
        </div>
        <p className="mb-5 text-sm text-ink-muted" aria-live="polite" data-testid="ingredient-count">{list.length} ingredients</p>
        {list.length === 0 ? (
          <EmptyState icon={<Sprout size={26} />} title="No ingredients found" text="Try another name or plant part." />
        ) : (
          <motion.ul layout className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            <AnimatePresence>
              {list.map((i) => (
                <motion.li key={i.slug} layout initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.97 }} transition={{ duration: 0.3, ease: EASE }}>
                  <Link to={`/ingredients/${i.slug}`} className="group flex h-full flex-col overflow-hidden rounded-[24px] border border-forest/10 bg-white transition-shadow hover:shadow-[0_14px_40px_rgba(16,42,34,0.08)]" data-testid="ingredient-card">
                    <span className="flex aspect-[5/4] items-center justify-center" style={{ background: i.tone }}>
                      <Botanical motif={i.motif} className="h-4/5 w-3/5 transition-transform duration-700 group-hover:scale-105" />
                    </span>
                    <span className="flex flex-1 flex-col gap-1 p-5">
                      <span className="text-xs font-semibold uppercase tracking-[0.16em] text-earth-ink">{i.part}</span>
                      <span className="font-serif text-3xl font-semibold text-deep">{i.name}</span>
                      <span className="text-sm italic text-ink-muted">{i.botanical}</span>
                      <span className="mt-2 text-sm leading-relaxed text-ink-soft">{i.summary}</span>
                    </span>
                  </Link>
                </motion.li>
              ))}
            </AnimatePresence>
          </motion.ul>
        )}
      </div>
    </main>
  )
}

export function IngredientDetailPage() {
  const { slug } = useParams()
  const ing = slug ? INGREDIENTS_BY_SLUG[slug] : undefined
  if (!ing) return <NotFoundPage />
  const idx = INGREDIENTS.findIndex((i) => i.slug === ing.slug)
  const next = INGREDIENTS[(idx + 1) % INGREDIENTS.length]
  const prev = INGREDIENTS[(idx - 1 + INGREDIENTS.length) % INGREDIENTS.length]
  return (
    <main className="pb-24" data-testid="ingredient-detail">
      <div className="container-gh pt-6"><Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Ingredients', to: '/ingredients' }, { label: ing.name }]} /></div>
      <section className="container-gh grid items-center gap-12 py-10 lg:grid-cols-2">
        <motion.div initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.6, ease: EASE }} className="flex aspect-square items-center justify-center rounded-[40px]" style={{ background: ing.tone }}>
          <Botanical motif={ing.motif} className="h-4/5 w-3/5" strokeWidth={1} />
        </motion.div>
        <div>
          <p className="eyebrow">{ing.part} · {ing.otherNames}</p>
          <h1 className="mt-3 font-serif text-6xl font-medium leading-none text-deep md:text-8xl">{ing.name}</h1>
          <p className="mt-3 font-serif text-2xl italic text-ink-muted">{ing.botanical}</p>
          <p className="mt-6 text-xl leading-relaxed text-ink-soft">{ing.summary}</p>
          <dl className="mt-8 grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl bg-white p-5"><dt className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-ink-muted"><Sprout size={14} aria-hidden="true" />Part used</dt><dd className="mt-1 font-serif text-2xl">{ing.part}</dd></div>
            <div className="rounded-2xl bg-white p-5"><dt className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-ink-muted"><MapPin size={14} aria-hidden="true" />Where it grows</dt><dd className="mt-1 text-[15px] leading-snug">{ing.origin}</dd></div>
          </dl>
        </div>
      </section>
      <section className="container-gh grid gap-12 py-10 lg:grid-cols-[minmax(0,1fr)_380px]">
        <article className="max-w-2xl space-y-5 text-lg leading-relaxed text-ink-soft">
          <h2 className="font-serif text-4xl text-deep">About {ing.name.toLowerCase()}</h2>
          {ing.story.map((p, i) => <p key={i}>{p}</p>)}
          <p className="text-sm"><PlaceholderTag>Draft copy</PlaceholderTag> Library text is general botanical and cultural context for review, not a description of any product’s effects.</p>
        </article>
        <aside className="h-fit rounded-[28px] border border-dashed border-forest/25 p-7">
          <p className="eyebrow">In Good Herb rituals</p>
          <p className="mt-3 font-serif text-2xl text-deep">Products containing {ing.name.toLowerCase()}</p>
          <p className="mt-2 text-sm leading-relaxed text-ink-soft">This list will be filled from the confirmed product labels. Until then, no product is linked to this ingredient.</p>
          <PlaceholderTag className="mt-4">Awaiting label data</PlaceholderTag>
          <Link to="/shop" className="btn-secondary mt-6 w-full">Browse all rituals</Link>
        </aside>
      </section>
      <nav className="container-gh mt-10 grid grid-cols-2 gap-2 border-t border-forest/10 pt-8 sm:gap-4" aria-label="More ingredients">
        <Link to={`/ingredients/${prev.slug}`} className="flex items-center gap-2 rounded-2xl p-3 hover:bg-white sm:gap-3 sm:p-4"><ArrowLeft aria-hidden="true" /><span><span className="block text-xs text-ink-muted">Previous</span><span className="font-serif text-xl sm:text-2xl">{prev.name}</span></span></Link>
        <Link to={`/ingredients/${next.slug}`} className="flex items-center justify-end gap-2 rounded-2xl p-3 text-right hover:bg-white sm:gap-3 sm:p-4"><span><span className="block text-xs text-ink-muted">Next</span><span className="font-serif text-xl sm:text-2xl">{next.name}</span></span><ArrowRight aria-hidden="true" /></Link>
      </nav>
    </main>
  )
}
