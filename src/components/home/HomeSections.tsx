import { Check, Leaf, Minus, Plus } from 'lucide-react'
import { useState } from 'react'
import { PRODUCTS_BY_SLUG } from '../../data/products'
import { ProductCard } from '../product/ProductCard'
import { SectionLink } from '../layout/SiteChrome'
import { Link } from 'react-router-dom'

function SectionHead({ eyebrow, title, link, to = '/shop' }: { eyebrow: string; title: string; link?: string; to?: string }) {
  return (
    <div className="mb-10 flex flex-wrap items-end justify-between gap-6">
      <div>
        <p className="eyebrow">{eyebrow}</p>
        <h2 className="mt-3 font-serif text-4xl font-medium text-deep md:text-[56px] md:leading-[1.05]">{title}</h2>
      </div>
      {link && <Link to={to} className="font-semibold">{link} →</Link>}
    </div>
  )
}

export function Hero() {
  return (
    <section className="container-gh grid items-center gap-12 pb-20 pt-10 md:pt-16 lg:grid-cols-2 lg:gap-14 lg:pb-24">
      <div>
        <p className="eyebrow flex items-center gap-4"><span className="h-px w-12 bg-earth" aria-hidden="true" />Ayurveda, reimagined</p>
        <h1 className="mt-7 font-serif text-[52px] font-medium leading-[0.95] text-deep md:text-[88px]">Your body knows what it needs.</h1>
        <p className="mt-7 max-w-[520px] text-lg leading-relaxed text-ink-soft md:text-[19px]">
          Discover botanical wellness through an interactive experience designed around your body, your rhythm and your everyday life.
        </p>
        <div className="mt-10 flex flex-wrap gap-4">
          <SectionLink to="explore" className="btn-primary">Explore your body →</SectionLink>
          <Link to="/shop" className="btn-secondary">Shop all products</Link>
        </div>
        <ul className="mt-10 flex flex-wrap gap-x-7 gap-y-2 text-sm text-ink-soft">
          {['Thoughtfully formulated', 'Transparent information', 'Free shipping above ₹999'].map((t) => (
            <li key={t} className="flex items-center gap-2"><Check size={16} className="text-forest" aria-hidden="true" />{t}</li>
          ))}
        </ul>
      </div>
      <div className="relative h-[420px] overflow-hidden rounded-[28px] bg-[#cdd3c0] md:h-[640px]">
        {/* Rendered placeholder packshot until the lifestyle shoot is supplied. */}
        <img
          src={`${import.meta.env.BASE_URL}images/products/prime-1.webp`}
          alt="Prime — rendered placeholder packshot"
          fetchPriority="high"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <p className="absolute bottom-6 left-6 max-w-[300px] rounded-2xl bg-cream/90 px-4 py-3 text-[13px] text-ink-soft">
          Lifestyle photo to come: athletic model in warm morning light, Good Herb product in hand.
        </p>
      </div>
    </section>
  )
}

const QUIZ_OPTIONS = ['Restful sleep', 'Digestion', 'Skin and glow', 'Daily vitality', "Women's balance", 'Everyday resilience']

export function WellnessMatch() {
  const [picked, setPicked] = useState(0)
  return (
    <section className="container-gh py-20 md:py-28">
      <div className="grid items-center gap-12 rounded-[28px] border border-forest/10 bg-white p-8 md:p-14 lg:grid-cols-2">
        <div>
          <p className="eyebrow">Find your wellness match</p>
          <h2 className="mt-4 font-serif text-4xl font-medium leading-tight text-deep md:text-[52px]">Five questions. Rituals that fit.</h2>
          <p className="mt-4 text-[17px] leading-relaxed text-ink-soft">Answer in under a minute and we'll suggest where to start.</p>
        </div>
        <div>
          <div className="mb-3 flex justify-between text-[13px] text-ink-muted"><span>Question 1 of 5</span><span>~1 minute</span></div>
          <div className="mb-7 h-1 rounded bg-[#ECE5D6]"><div className="h-1 w-1/5 rounded bg-forest" /></div>
          <p className="mb-5 font-serif text-3xl text-deep">What would you most like to support?</p>
          <div className="mb-7 flex flex-wrap gap-3" role="group" aria-label="Wellness focus">
            {QUIZ_OPTIONS.map((o, i) => (
              <button
                key={o}
                type="button"
                aria-pressed={picked === i}
                onClick={() => setPicked(i)}
                className={`min-h-11 rounded-full border px-5 text-[15px] font-semibold transition-colors ${picked === i ? 'border-forest bg-forest text-cream' : 'border-forest/25 bg-white'}`}
              >
                {o}
              </button>
            ))}
          </div>
          <Link to="/quiz" state={{ focus: QUIZ_OPTIONS[picked] }} className="btn-primary">Next question →</Link>
        </div>
      </div>
    </section>
  )
}

const GOAL_LINKS: Record<string, string> = { '01': 'sleep', '02': 'digestion', '03': 'hair-skin', '04': 'hair-skin', '05': 'vitality', '06': 'women', '07': 'whole-body', '08': 'ageing-bones' }

const GOALS = [
  { n: '01', product: 'Night Mode', title: 'Sleep and recovery', line: 'Create a gentler evening rhythm.', bg: '#E3E7DB' },
  { n: '02', product: 'Gut Reset', title: 'Digestive wellness', line: 'Balance your everyday gut ritual.', bg: '#EFE3D2' },
  { n: '03', product: 'Glow Daily', title: 'Face and skin', line: 'Nourishing beauty, rooted in nature.', bg: '#E9E6DF' },
  { n: '04', product: 'Rooted', title: 'Hair and scalp', line: 'A daily ritual of care from the roots.', bg: '#EFE3D2' },
  { n: '05', product: 'Prime', title: 'Daily vitality', line: 'A steady rhythm for everyday energy.', bg: '#E9E6DF' },
  { n: '06', product: 'Her Balance', title: "Women's wellness", line: 'Balance through every phase.', bg: '#E3E7DB' },
  { n: '07', product: 'Daily Defence', title: 'Whole-body wellness', line: 'Herbal support for every season.', bg: '#E3E7DB' },
  { n: '08', product: 'Active 50+ · Bone Daily', title: 'Healthy ageing and bones', line: 'Move with greater everyday ease.', bg: '#EFE3D2' },
]

export function ShopByGoal() {
  return (
    <section className="container-gh pb-20 md:pb-28">
      <SectionHead eyebrow="Find your everyday ritual" title="Shop by wellness goal" link="All goals" to="/shop" />
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {GOALS.map((g) => (
          <Link key={g.n} to={`/shop?goal=${GOAL_LINKS[g.n]}`} className="flex min-h-[220px] flex-col justify-between rounded-[20px] p-7 transition-transform duration-300 hover:-translate-y-1" style={{ background: g.bg }}>
            <span className="flex items-start justify-between">
              <span className="text-xs font-semibold uppercase tracking-[0.2em] text-ink-muted">{g.n} / {g.product}</span>
              <Leaf size={36} strokeWidth={1} aria-hidden="true" />
            </span>
            <span>
              <span className="block font-serif text-[30px] leading-tight text-deep">{g.title}</span>
              <span className="text-[15px] text-ink-soft">{g.line}</span>
            </span>
          </Link>
        ))}
      </div>
    </section>
  )
}

export function Bestsellers() {
  const items = ['night-mode', 'gut-reset', 'glow-daily', 'daily-defence'].map((s) => PRODUCTS_BY_SLUG[s])
  return (
    <section id="bestsellers" className="container-gh scroll-mt-24 pb-20 md:pb-28">
      <SectionHead eyebrow="Customer favourites" title="Bestselling rituals" link="Shop all" />
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {items.map((p) => <ProductCard key={p.slug} product={p} />)}
      </div>
    </section>
  )
}

const INGREDIENTS = [
  ['Turmeric', 'Haridra · root'],
  ['Ashwagandha', 'Withania · root'],
  ['Tulsi', 'Holy basil · leaf'],
  ['Amla', 'Indian gooseberry · fruit'],
  ['Brahmi', 'Bacopa · whole plant'],
]

export function Ingredients() {
  return (
    <section id="ingredients" className="scroll-mt-24 bg-white py-20 md:py-28">
      <div className="container-gh">
        <SectionHead eyebrow="Discover our ingredients" title="Botanicals from the Ayurvedic tradition" />
        <ul className="-mx-5 flex gap-8 overflow-x-auto px-5 pb-2">
          {INGREDIENTS.map(([name, sub]) => (
            <li key={name} className="w-44 shrink-0 text-center">
              <span className="flex h-44 w-44 items-center justify-center rounded-full bg-cream"><Leaf size={64} strokeWidth={0.8} aria-hidden="true" /></span>
              <span className="mt-4 block font-serif text-2xl">{name}</span>
              <span className="text-[13px] text-ink-muted">{sub}</span>
            </li>
          ))}
          <li className="w-44 shrink-0 text-center">
            <Link to="/ingredients" className="flex h-44 w-44 items-center justify-center rounded-full bg-forest font-semibold text-cream">View library →</Link>
            <span className="mt-4 block font-serif text-2xl">All ingredients</span>
          </li>
        </ul>
        <p className="mt-4 text-[13px] text-ink-muted">Ingredients link to products only where the product label confirms them.</p>
      </div>
    </section>
  )
}

export function Philosophy() {
  return (
    <section id="philosophy" className="container-gh grid scroll-mt-24 items-center gap-14 py-20 md:py-28 lg:grid-cols-2">
      <div className="relative h-[360px] rounded-[28px] bg-[#D9CFBA] md:h-[520px]">
        <span className="absolute bottom-6 left-6 rounded-xl bg-cream/90 px-3.5 py-2.5 text-[13px] text-ink-soft">Editorial photo: botanicals on stone</span>
      </div>
      <div>
        <p className="eyebrow">Our Ayurvedic philosophy</p>
        <h2 className="mt-4 font-serif text-5xl font-medium leading-none text-deep md:text-[64px]">Nature, knowledge, intention.</h2>
        <p className="mt-6 text-lg leading-relaxed text-ink-soft">We bring Ayurvedic thinking together with modern life: clear information, thoughtful ingredients, and rituals that are easy to return to every day.</p>
        <Link to="/our-story" className="mt-8 inline-block font-semibold">Discover our approach →</Link>
      </div>
    </section>
  )
}

export function WhyGoodHerb() {
  const items = [
    ['Inspired by Ayurvedic wisdom', '[Sourcing and formulation story from Good Herb]'],
    ['Quality-focused formulations', '[Testing and manufacturing facts]'],
    ['Transparent product information', 'Full label ingredients and usage on every product page.'],
    ['Verified certifications', '[Shown only once certificates are supplied]'],
  ]
  return (
    <section className="bg-forest py-20 text-cream md:py-24">
      <div className="container-gh">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#D8B48F]">Why Good Herb?</p>
        <h2 className="mb-12 mt-3 font-serif text-4xl font-medium md:text-[52px]">Rooted in Ayurveda. Made for modern life.</h2>
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {items.map(([t, d]) => (
            <div key={t} className="border-t border-cream/30 pt-6">
              <p className="font-serif text-[26px]">{t}</p>
              <p className="mt-2 text-[15px] leading-relaxed text-cream/80">{d}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export function Journal() {
  const posts = [
    ['Understanding Ayurveda', "A modern beginner's guide to the everyday principles of Ayurveda.", '#E3E7DB', 'beginners-guide-to-ayurveda'],
    ['Herbal ingredients', 'Meet ashwagandha: a closer look at an ancient adaptogenic herb.', '#EFE3D2', 'meet-ashwagandha'],
    ['Everyday wellness', 'Five small evening rituals for a gentler transition to rest.', '#E9E6DF', 'five-evening-rituals'],
  ]
  return (
    <section id="journal" className="container-gh scroll-mt-24 py-20 md:py-28">
      <SectionHead eyebrow="Wellness journal" title="Read, reflect, return." link="All stories" to="/journal" />
      <div className="grid gap-6 md:grid-cols-3">
        {posts.map(([tag, title, bg, slug]) => (
          <Link key={title} to={`/journal/${slug}`} className="block">
            <span className="block h-64 rounded-[20px] md:h-[300px]" style={{ background: bg }} />
            <span className="mt-5 block text-xs font-semibold uppercase tracking-[0.2em] text-ink-muted">{tag}</span>
            <span className="mt-2 block font-serif text-[28px] leading-tight text-deep">{title}</span>
          </Link>
        ))}
      </div>
    </section>
  )
}

/** Hidden until real, verified reviews exist: renders nothing for now. */
export function Testimonials({ reviews = [] as { quote: string; name: string }[] }) {
  if (reviews.length === 0) return null
  return (
    <section className="container-gh pb-20 md:pb-28">
      <SectionHead eyebrow="Customer stories" title="In their words" />
      <div className="grid gap-6 md:grid-cols-3">
        {reviews.map((r) => (
          <figure key={r.name} className="rounded-[20px] bg-white p-8"><blockquote className="font-serif text-2xl">“{r.quote}”</blockquote><figcaption className="mt-4 text-sm text-ink-muted">{r.name}</figcaption></figure>
        ))}
      </div>
    </section>
  )
}

const FAQS = [
  ['How do I choose the right product?', 'Start with the body explorer or the three-question match, or chat with our team on WhatsApp.'],
  ['Is shipping free?', 'Shipping is complimentary on orders above ₹999.'],
  ['When will my order arrive?', '[Delivery timelines to be confirmed by Good Herb.]'],
  ['Can I return a product?', '[Returns policy to be confirmed by Good Herb.]'],
  ['Which certifications do your products hold?', '[Shown once certificates are supplied.]'],
]

export function Faqs() {
  const [open, setOpen] = useState(0)
  return (
    <section className="container-gh grid gap-12 pb-20 md:pb-28 lg:grid-cols-2">
      <div>
        <p className="eyebrow">FAQs</p>
        <h2 className="mt-3 font-serif text-4xl font-medium text-deep md:text-[56px]">Questions, answered</h2>
        <p className="mt-4 text-ink-soft">Still curious? Chat with us on WhatsApp.</p>
      </div>
      <div className="border-b border-forest/15">
        {FAQS.map(([q, a], i) => (
          <div key={q} className="border-t border-forest/15">
            <h3>
              <button type="button" aria-expanded={open === i} onClick={() => setOpen(open === i ? -1 : i)} className="flex w-full items-center justify-between gap-4 py-6 text-left text-lg font-semibold">
                {q}{open === i ? <Minus size={18} aria-hidden="true" /> : <Plus size={18} aria-hidden="true" />}
              </button>
            </h3>
            {open === i && <p className="-mt-2 pb-6 leading-relaxed text-ink-soft">{a}</p>}
          </div>
        ))}
      </div>
    </section>
  )
}

export function Newsletter() {
  return (
    <section className="container-gh pb-20 md:pb-28">
      <div className="rounded-[28px] bg-[#E3E7DB] px-6 py-16 text-center md:py-20">
        <h2 className="font-serif text-4xl font-medium text-deep md:text-[52px]">Rituals, not spam.</h2>
        <p className="mb-8 mt-3 text-[17px] text-ink-soft">One thoughtful email a month: new journal stories, seasonal rituals and early access.</p>
        <form className="flex flex-wrap justify-center gap-3" onSubmit={(e) => e.preventDefault()}>
          <label htmlFor="nl" className="sr-only">Email address</label>
          <input id="nl" type="email" required placeholder="Your email address" className="h-13 w-[340px] max-w-full rounded-full border border-forest/25 bg-white px-6" />
          <button type="submit" className="btn-primary">Subscribe</button>
        </form>
      </div>
    </section>
  )
}
