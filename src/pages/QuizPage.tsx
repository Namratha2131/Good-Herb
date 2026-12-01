import { useMemo, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeft, ArrowRight, Check, RotateCcw, ShoppingBag, Sparkles } from 'lucide-react'
import { BODY_REGIONS } from '../data/bodyRegions'
import { EMPTY_ANSWERS, OPTIONS, QUIZ_STEPS, recommend, TEASER_TO_REGION, type QuizAnswers, type Recommendation } from '../data/quiz'
import { Botanical } from '../components/ui/Botanical'
import { EASE, PlaceholderTag, Price, ProductImage } from '../components/ui/kit'
import { useCart } from '../cart/CartContext'
import { useToast } from '../store/AppStores'
import { useLocalState } from '../store/useLocalState'

const FOCUS_OPTIONS = BODY_REGIONS.map((r) => ({ id: r.id, label: r.category, hint: r.label !== r.category && !r.category.startsWith(r.label) ? r.label : undefined }))

function Choice({ label, hint, on, onClick, multi }: { label: string; hint?: string; on: boolean; onClick: () => void; multi?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={on}
      className={`group flex min-h-16 w-full items-center justify-between gap-4 rounded-2xl border px-5 py-4 text-left transition-all duration-200 ${
        on ? 'border-forest bg-forest text-cream shadow-[0_8px_24px_rgba(24,63,50,0.18)]' : 'border-forest/15 bg-white hover:-translate-y-0.5 hover:border-forest/40'
      }`}
    >
      <span>
        <span className="block text-[17px] font-semibold">{label}</span>
        {hint && <span className={`text-sm ${on ? 'text-cream/70' : 'text-ink-muted'}`}>{hint}</span>}
      </span>
      <span className={`flex h-7 w-7 shrink-0 items-center justify-center border transition-colors ${multi ? 'rounded-lg' : 'rounded-full'} ${on ? 'border-cream bg-cream text-forest' : 'border-forest/30'}`}>
        {on && <Check size={16} strokeWidth={3} aria-hidden="true" />}
      </span>
    </button>
  )
}

function ResultCard({ rec, big }: { rec: Recommendation; big?: boolean }) {
  return (
    <motion.li layout initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, ease: EASE }} className={`flex overflow-hidden rounded-[24px] border border-forest/10 bg-white ${big ? 'flex-col' : 'items-center'}`} data-testid="quiz-result">
      <Link to={`/products/${rec.product.slug}`} className={big ? 'block' : 'block shrink-0'}>
        <ProductImage product={rec.product} className={big ? 'aspect-[4/3] w-full' : 'h-32 w-28'} />
      </Link>
      <div className="flex flex-1 flex-col gap-2 p-5">
        <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-sage/25 px-3 py-1 text-xs font-semibold"><Sparkles size={12} aria-hidden="true" />{rec.reason}</span>
        <Link to={`/products/${rec.product.slug}`} className={`font-serif font-semibold leading-tight text-deep ${big ? 'text-3xl' : 'text-2xl'}`}>{rec.product.name}</Link>
        <p className="text-sm text-ink-muted">{rec.product.tagline}</p>
        <Price product={rec.product} className="mt-auto" />
      </div>
    </motion.li>
  )
}

export function QuizPage() {
  const location = useLocation()
  const teaser = (location.state as { focus?: string } | null)?.focus
  const [answers, setAnswers] = useState<QuizAnswers>(() => ({ ...EMPTY_ANSWERS, focus: teaser && TEASER_TO_REGION[teaser] ? [TEASER_TO_REGION[teaser]] : [] }))
  // Arriving from the homepage teaser, question 1 is already answered: continue at question 2.
  const [step, setStep] = useState(teaser && TEASER_TO_REGION[teaser] ? 1 : -1) // -1 = intro, 5 = results
  const [dir, setDir] = useState(1)
  const [, setSaved] = useLocalState<QuizAnswers | null>('quiz', null)
  const cart = useCart()
  const toast = useToast()

  const total = QUIZ_STEPS.length
  const current = step >= 0 && step < total ? QUIZ_STEPS[step] : null
  const value = current ? answers[current.id] : null
  const canNext = current ? (current.id === 'focus' ? answers.focus.length > 0 : value != null) : true
  const result = useMemo(() => recommend(answers), [answers])

  const go = (n: number) => {
    setDir(n > step ? 1 : -1)
    setStep(n)
    if (n === total) setSaved(answers)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
  const pick = (id: string) => {
    if (!current) return
    if (current.id === 'focus') {
      setAnswers((a) => ({ ...a, focus: a.focus.includes(id) ? a.focus.filter((f) => f !== id) : a.focus.length >= 3 ? a.focus : [...a.focus, id] }))
    } else {
      setAnswers((a) => ({ ...a, [current.id]: id }))
      window.setTimeout(() => go(step + 1), 260) // single-choice steps advance on their own
    }
  }

  const all = [...result.primary, ...result.secondary]

  return (
    <main className="min-h-[80vh] pb-24" data-testid="quiz-page">
      <AnimatePresence mode="wait" custom={dir} initial={false}>
        {step === -1 && (
          <motion.section key="intro" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, y: -10 }} className="container-gh grid items-center gap-12 py-14 lg:grid-cols-2">
            <div>
              <p className="eyebrow">Wellness quiz</p>
              <h1 className="mt-4 font-serif text-6xl font-medium leading-[0.95] text-deep md:text-[84px]">Find your wellness match.</h1>
              <p className="mt-6 max-w-lg text-lg leading-relaxed text-ink-soft">Five quick questions about what you’d like to focus on and how your days feel. We’ll suggest the Good Herb rituals that fit.</p>
              <div className="mt-8 flex flex-wrap items-center gap-4">
                <button type="button" className="btn-primary" onClick={() => go(0)}>Start the quiz <ArrowRight size={18} aria-hidden="true" /></button>
                <span className="text-sm text-ink-muted">5 questions · about 1 minute</span>
              </div>
              <p className="mt-10 max-w-md text-xs leading-relaxed text-ink-muted">For wellness discovery only. The quiz doesn’t assess health or replace advice from a qualified practitioner.</p>
            </div>
            <div className="relative flex aspect-square items-center justify-center rounded-[40px] bg-[#E3E7DB]">
              <Botanical motif="flower" className="h-3/4 w-3/4" strokeWidth={0.9} />
              <span className="absolute left-8 top-8 rounded-full bg-cream px-4 py-2 font-serif text-xl">Nine rituals</span>
              <span className="absolute bottom-8 right-8 rounded-full bg-forest px-4 py-2 text-sm font-semibold text-cream">One that fits you</span>
            </div>
          </motion.section>
        )}

        {current && (
          <motion.section
            key={`q-${step}`}
            custom={dir}
            variants={{ enter: (d: number) => ({ opacity: 0, x: d * 40 }), center: { opacity: 1, x: 0 }, exit: (d: number) => ({ opacity: 0, x: d * -40 }) }}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: 0.35, ease: EASE }}
            className="container-gh max-w-3xl py-12"
          >
            <div className="mb-10">
              <div className="mb-3 flex items-center justify-between text-sm text-ink-muted">
                <button type="button" onClick={() => go(step - 1)} className="inline-flex min-h-11 items-center gap-2 font-semibold text-forest"><ArrowLeft size={16} aria-hidden="true" /> Back</button>
                <span data-testid="quiz-progress">Question {step + 1} of {total}</span>
              </div>
              <div className="h-1.5 overflow-hidden rounded-full bg-forest/10" role="progressbar" aria-valuemin={1} aria-valuemax={total} aria-valuenow={step + 1}>
                <motion.div className="h-full rounded-full bg-forest" initial={false} animate={{ width: `${((step + 1) / total) * 100}%` }} transition={{ duration: 0.4, ease: EASE }} />
              </div>
            </div>
            <h1 className="font-serif text-5xl font-medium leading-tight text-deep md:text-6xl">{current.title}</h1>
            {'help' in current && current.help && <p className="mt-3 text-ink-soft">{current.help}</p>}
            <div className={`mt-8 grid gap-3 ${current.id === 'focus' ? 'sm:grid-cols-2' : ''}`} role="group" aria-label={current.title}>
              {current.id === 'focus'
                ? FOCUS_OPTIONS.map((o) => <Choice key={o.id} label={o.label} hint={o.hint} multi on={answers.focus.includes(o.id)} onClick={() => pick(o.id)} />)
                : OPTIONS[current.id].map((o) => <Choice key={o.id} label={o.label} on={value === o.id} onClick={() => pick(o.id)} />)}
            </div>
            {current.id === 'focus' && (
              <div className="mt-8 flex items-center justify-between gap-4">
                <span className="text-sm text-ink-muted">{answers.focus.length} of 3 chosen</span>
                <button type="button" className="btn-primary disabled:opacity-40" disabled={!canNext} onClick={() => go(step + 1)}>Continue <ArrowRight size={18} aria-hidden="true" /></button>
              </div>
            )}
          </motion.section>
        )}

        {step === total && (
          <motion.section key="results" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.45, ease: EASE }} className="container-gh py-12" data-testid="quiz-results">
            <div className="grid gap-6 lg:grid-cols-[1fr_auto] lg:items-end">
              <div>
                <p className="eyebrow">Your wellness match</p>
                <h1 className="mt-3 font-serif text-6xl font-medium leading-[0.95] text-deep md:text-7xl">
                  {result.primary.length === 1 ? 'Your ritual' : `Your ${result.primary.length} rituals`}
                </h1>
                <p className="mt-4 max-w-xl text-lg text-ink-soft">Based on what you’d like to focus on, with a few more worth exploring.</p>
              </div>
              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  className="btn-primary"
                  onClick={() => {
                    cart.add(result.primary.map((r) => r.product.slug))
                    toast(`Added ${result.primary.length} ${result.primary.length === 1 ? 'ritual' : 'rituals'} to your bag`, { label: 'View bag', onClick: cart.openDrawer })
                  }}
                >
                  <ShoppingBag size={18} aria-hidden="true" /> Add my rituals to bag
                </button>
                <Link to="/" state={{ scrollTo: 'explore', select: all.length ? result.primary.map((r) => r.regionId) : [] }} className="btn-secondary">See them on the body</Link>
              </div>
            </div>
            {result.excluded.length > 0 && (
              <p className="mt-6 rounded-2xl bg-white px-5 py-4 text-sm text-ink-soft">{result.excluded.join(', ')} is designed for women, so we’ve left it out of your match.</p>
            )}
            <ul className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">{result.primary.map((r) => <ResultCard key={r.product.slug} rec={r} big />)}</ul>
            {result.secondary.length > 0 && (
              <>
                <h2 className="mb-5 mt-16 font-serif text-4xl text-deep">Also worth exploring</h2>
                <ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">{result.secondary.map((r) => <ResultCard key={r.product.slug} rec={r} />)}</ul>
              </>
            )}
            <div className="mt-14 flex flex-wrap items-center justify-between gap-4 border-t border-forest/10 pt-8">
              <p className="max-w-xl text-xs leading-relaxed text-ink-muted">For wellness discovery only. Suggestions are based on the areas you chose, not a health assessment. <PlaceholderTag>Prototype logic</PlaceholderTag></p>
              <button type="button" onClick={() => { setAnswers(EMPTY_ANSWERS); go(0) }} className="inline-flex min-h-11 items-center gap-2 font-semibold"><RotateCcw size={16} aria-hidden="true" /> Retake the quiz</button>
            </div>
          </motion.section>
        )}
      </AnimatePresence>
    </main>
  )
}
