import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, Clock } from 'lucide-react'
import { ARTICLE_CATEGORIES, ARTICLES, formatDate, readingMinutes, type Article } from '../data/journal'
import { Botanical } from '../components/ui/Botanical'
import { Breadcrumbs, EASE, onTabListKeyDown, PageHeader, PlaceholderTag } from '../components/ui/kit'
import { NotFoundPage } from './NotFoundPage'

function Cover({ a, className = '' }: { a: Article; className?: string }) {
  return (
    <span className={`relative flex items-center justify-center overflow-hidden ${className}`} style={{ background: a.tone }}>
      <Botanical motif={a.motif} className="h-4/5 w-1/2 transition-transform duration-700 group-hover:scale-105" />
      <span className="absolute bottom-3 right-3 rounded-full bg-white/80 px-2.5 py-1 text-[11px] font-semibold text-ink-muted">Illustration · photo to come</span>
    </span>
  )
}

function Meta({ a }: { a: Article }) {
  return (
    <span className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-ink-muted">
      <span className="font-semibold uppercase tracking-[0.14em] text-earth-ink">{a.category}</span>
      <span className="flex items-center gap-1"><Clock size={13} aria-hidden="true" />{readingMinutes(a)} min read</span>
    </span>
  )
}

export function JournalPage() {
  const [cat, setCat] = useState<(typeof ARTICLE_CATEGORIES)[number]>('All')
  const list = ARTICLES.filter((a) => cat === 'All' || a.category === cat)
  const [feature, ...rest] = list
  return (
    <main className="pb-24" data-testid="journal-page">
      <PageHeader eyebrow="Wellness journal" title="Read, reflect, return." intro={<>Gentle guides to Ayurvedic living, ingredients and everyday rituals. <PlaceholderTag className="ml-1 align-middle">Draft articles</PlaceholderTag></>} crumbs={[{ label: 'Home', to: '/' }, { label: 'Journal' }]} />
      <div className="container-gh">
        <div className="scroll-fade lg:no-fade mb-10 flex gap-1 overflow-x-auto border-b border-forest/15" role="tablist" aria-label="Journal categories" onKeyDown={onTabListKeyDown}>
          {ARTICLE_CATEGORIES.map((c) => (
            <button key={c} type="button" role="tab" aria-selected={cat === c} tabIndex={cat === c ? 0 : -1} onClick={() => setCat(c)} className="relative min-h-12 shrink-0 px-4 font-semibold text-ink-muted aria-selected:text-deep">
              {c}
              {cat === c && <motion.span layoutId="journal-tab" className="absolute inset-x-2 -bottom-px h-0.5 bg-forest" />}
            </button>
          ))}
        </div>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={cat} role="tabpanel" aria-label={`${cat} articles`} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.3, ease: EASE }}>
            {feature && (
              <Link to={`/journal/${feature.slug}`} className="group mb-14 grid items-center gap-8 lg:grid-cols-2" data-testid="article-card">
                <Cover a={feature} className="aspect-[4/3] rounded-[28px]" />
                <span className="flex flex-col gap-4">
                  <Meta a={feature} />
                  <span className="font-serif text-4xl font-medium leading-tight text-deep md:text-5xl">{feature.title}</span>
                  <span className="text-lg text-ink-soft">{feature.excerpt}</span>
                  <span className="inline-flex items-center gap-2 font-semibold">Read the story <ArrowRight size={16} aria-hidden="true" className="transition-transform group-hover:translate-x-1" /></span>
                </span>
              </Link>
            )}
            <div className="grid gap-x-6 gap-y-12 md:grid-cols-2 lg:grid-cols-3">
              {rest.map((a) => (
                <Link key={a.slug} to={`/journal/${a.slug}`} className="group flex flex-col gap-3" data-testid="article-card">
                  <Cover a={a} className="aspect-[4/3] rounded-[24px]" />
                  <Meta a={a} />
                  <span className="font-serif text-[28px] leading-tight text-deep">{a.title}</span>
                  <span className="text-ink-soft">{a.excerpt}</span>
                </Link>
              ))}
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </main>
  )
}

export function ArticlePage() {
  const { slug } = useParams()
  const a = ARTICLES.find((x) => x.slug === slug)
  if (!a) return <NotFoundPage />
  const more = ARTICLES.filter((x) => x.slug !== a.slug).slice(0, 3)
  return (
    <main className="pb-24" data-testid="article-page">
      <article>
        <header className="container-gh max-w-4xl pt-6">
          <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Journal', to: '/journal' }, { label: a.category }]} />
          <div className="mt-10"><Meta a={a} /></div>
          <h1 className="mt-4 font-serif text-[40px] font-medium leading-[1.05] text-deep sm:text-5xl md:text-7xl">{a.title}</h1>
          <p className="mt-6 text-xl leading-relaxed text-ink-soft">{a.excerpt}</p>
          <p className="mt-6 flex flex-wrap items-center gap-3 text-sm text-ink-muted">Good Herb editorial team · {formatDate(a.date)} <PlaceholderTag>Draft article</PlaceholderTag></p>
        </header>
        <div className="container-gh my-12"><Cover a={a} className="aspect-[21/9] rounded-[32px]" /></div>
        <div className="container-gh max-w-2xl space-y-6 text-lg leading-[1.8] text-ink-soft">
          {a.body.map((b, i) => {
            if (b.type === 'h2') return <h2 key={i} className="pt-4 font-serif text-4xl leading-tight text-deep">{b.text}</h2>
            if (b.type === 'quote') return <blockquote key={i} className="my-10 border-l-2 border-earth pl-6 font-serif text-3xl italic leading-snug text-deep">{b.text}</blockquote>
            if (b.type === 'list') return <ul key={i} className="list-disc space-y-2 pl-6 marker:text-earth">{b.items.map((it) => <li key={it}>{it}</li>)}</ul>
            return <p key={i}>{b.text}</p>
          })}
          <p className="rounded-2xl bg-white p-5 text-sm">This article is general information, not medical advice. Speak to a qualified practitioner about your own health.</p>
        </div>
      </article>
      <section className="container-gh mt-20 border-t border-forest/10 pt-12">
        <h2 className="mb-8 font-serif text-4xl text-deep">Keep reading</h2>
        <div className="grid gap-6 md:grid-cols-3">
          {more.map((m) => (
            <Link key={m.slug} to={`/journal/${m.slug}`} className="group flex flex-col gap-3">
              <Cover a={m} className="aspect-[4/3] rounded-[24px]" />
              <Meta a={m} />
              <span className="font-serif text-2xl leading-tight text-deep">{m.title}</span>
            </Link>
          ))}
        </div>
      </section>
    </main>
  )
}
