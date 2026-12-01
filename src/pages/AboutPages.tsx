import { useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowRight, Eye, Leaf, Mail, MessageCircle, Minus, Phone, Plus, Recycle, ShieldCheck, Sprout } from 'lucide-react'
import { Botanical } from '../components/ui/Botanical'
import { EASE, PageHeader, PlaceholderTag } from '../components/ui/kit'
import { useToast } from '../store/AppStores'

const fadeUp = { initial: { opacity: 0, y: 18 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, margin: '-60px' }, transition: { duration: 0.6, ease: EASE } }

const VALUES = [
  { icon: Leaf, title: 'Inspired by Ayurvedic wisdom', text: 'Rituals rooted in a tradition thousands of years old, shaped for modern days.' },
  { icon: Eye, title: 'Transparent by default', text: 'Full label ingredients and clear usage on every product page.' },
  { icon: ShieldCheck, title: 'Quality-focused', text: '[Sourcing, testing and manufacturing standards to be supplied by Good Herb.]' },
  { icon: Recycle, title: 'Considered packaging', text: '[Packaging and sustainability commitments to be supplied by Good Herb.]' },
]

const FAQS = [
  ['How do I choose the right ritual?', 'Start with the wellness quiz or the body explorer on the homepage. You can also chat with the team on WhatsApp.'],
  ['Is shipping free?', 'Shipping is complimentary on orders above ₹999.'],
  ['When will my order arrive?', '[Delivery timelines to be confirmed by Good Herb.]'],
  ['Can I return a product?', '[Returns policy to be confirmed by Good Herb.]'],
  ['Which certifications do your products hold?', '[Shown once certificates are supplied.]'],
]

export function AboutPage() {
  const toast = useToast()
  const [open, setOpen] = useState(0)
  return (
    <main className="pb-24" data-testid="about-page">
      <PageHeader eyebrow="About us" title="Modern Ayurvedic wellness, thoughtfully made." intro="Good Herb brings Ayurvedic thinking into everyday life: clear information, thoughtful ingredients and rituals that are easy to return to." crumbs={[{ label: 'Home', to: '/' }, { label: 'About us' }]} />

      <section className="container-gh grid items-center gap-12 py-10 lg:grid-cols-2">
        <motion.div {...fadeUp} className="relative aspect-[5/4] overflow-hidden rounded-[32px] bg-[#D9CFBA]">
          <Botanical motif="root" className="absolute -right-6 bottom-0 h-full w-1/2 opacity-60" />
          <span className="absolute bottom-5 left-5 rounded-xl bg-cream/90 px-4 py-2.5 text-sm text-ink-soft">Team or studio photography to come</span>
        </motion.div>
        <motion.div {...fadeUp}>
          <p className="eyebrow">Our mission</p>
          <p className="mt-4 font-serif text-4xl leading-tight text-deep md:text-5xl">To make Ayurvedic rituals feel as natural in a modern day as they did for generations before us.</p>
          <p className="mt-6 text-lg leading-relaxed text-ink-soft">[Mission statement detail to be supplied by Good Herb.] This page is designed to tell the brand’s purpose, values and the people behind it.</p>
          <Link to="/our-story" className="mt-8 inline-flex items-center gap-2 font-semibold">Read our story <ArrowRight size={16} aria-hidden="true" /></Link>
        </motion.div>
      </section>

      <section className="bg-forest py-20 text-cream">
        <div className="container-gh">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#D8B48F]">What we stand for</p>
          <h2 className="mt-3 font-serif text-5xl font-medium">Our values</h2>
          <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {VALUES.map((v, i) => (
              <motion.div key={v.title} {...fadeUp} transition={{ ...fadeUp.transition, delay: i * 0.08 }} className="border-t border-cream/25 pt-6">
                <v.icon className="text-[#D8B48F]" aria-hidden="true" />
                <p className="mt-4 font-serif text-2xl">{v.title}</p>
                <p className="mt-2 text-[15px] leading-relaxed text-cream/75">{v.text}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="container-gh py-20">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <div><p className="eyebrow">The people</p><h2 className="mt-3 font-serif text-5xl text-deep">Meet the team</h2></div>
          <PlaceholderTag>Names and photos to be supplied</PlaceholderTag>
        </div>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {['Founder', 'Ayurvedic advisor', 'Head of product', 'Customer care'].map((role, i) => (
            <motion.div key={role} {...fadeUp} transition={{ ...fadeUp.transition, delay: i * 0.06 }} className="rounded-[24px] bg-white p-4">
              <div className="flex aspect-square items-center justify-center rounded-[18px]" style={{ background: ['#E3E7DB', '#EFE3D2', '#E9E6DF', '#E3E7DB'][i] }}>
                <Sprout className="text-forest/40" size={48} aria-hidden="true" />
              </div>
              <p className="mt-4 font-serif text-2xl">Team member</p>
              <p className="text-sm text-ink-muted">{role}</p>
            </motion.div>
          ))}
        </div>
      </section>

      <section id="faqs" className="container-gh grid scroll-mt-28 gap-12 py-10 lg:grid-cols-2">
        <div>
          <p className="eyebrow">FAQs</p>
          <h2 className="mt-3 font-serif text-5xl text-deep">Questions, answered</h2>
        </div>
        <div className="border-b border-forest/15">
          {FAQS.map(([q, a], i) => (
            <div key={q} className="border-t border-forest/15">
              <h3><button type="button" aria-expanded={open === i} onClick={() => setOpen(open === i ? -1 : i)} className="flex w-full items-center justify-between gap-4 py-6 text-left text-lg font-semibold">{q}{open === i ? <Minus size={18} aria-hidden="true" /> : <Plus size={18} aria-hidden="true" />}</button></h3>
              {open === i && <motion.p initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="-mt-2 pb-6 leading-relaxed text-ink-soft">{a}</motion.p>}
            </div>
          ))}
        </div>
      </section>

      <section id="contact" className="container-gh scroll-mt-28 py-20">
        <div className="grid gap-10 rounded-[32px] bg-white p-8 md:p-12 lg:grid-cols-2">
          <div>
            <p className="eyebrow">Contact us</p>
            <h2 className="mt-3 font-serif text-5xl text-deep">We’d love to hear from you</h2>
            <ul className="mt-8 space-y-4 text-ink-soft">
              <li className="flex items-center gap-3"><MessageCircle size={20} className="text-forest" aria-hidden="true" />WhatsApp: [number to be supplied]</li>
              <li className="flex items-center gap-3"><Mail size={20} className="text-forest" aria-hidden="true" />Email: [address to be supplied]</li>
              <li className="flex items-center gap-3"><Phone size={20} className="text-forest" aria-hidden="true" />Phone: [number to be supplied]</li>
            </ul>
          </div>
          <form
            className="grid gap-4"
            onSubmit={(e) => {
              e.preventDefault()
              ;(e.target as HTMLFormElement).reset()
              toast('Message sent (demo: nothing is sent in the prototype)')
            }}
          >
            <label className="grid gap-1 text-sm font-semibold">Name<input required className="h-12 rounded-xl border border-forest/20 px-4 font-normal" /></label>
            <label className="grid gap-1 text-sm font-semibold">Email<input required type="email" className="h-12 rounded-xl border border-forest/20 px-4 font-normal" /></label>
            <label className="grid gap-1 text-sm font-semibold">Message<textarea required rows={4} className="rounded-xl border border-forest/20 p-4 font-normal" /></label>
            <button type="submit" className="btn-primary">Send message (demo)</button>
          </form>
        </div>
      </section>
    </main>
  )
}

const MILESTONES = [
  { year: '[Year]', title: 'The first idea', text: '[How Good Herb began — to be supplied.]' },
  { year: '[Year]', title: 'Working with practitioners', text: '[Formulation journey — to be supplied.]' },
  { year: '[Year]', title: 'The first rituals', text: '[First product launch — to be supplied.]' },
  { year: '2026', title: 'A new home online', text: 'The Good Herb website, with the interactive body explorer, is designed.' },
]

export function OurStoryPage() {
  return (
    <main className="pb-24" data-testid="story-page">
      <section className="relative overflow-hidden bg-[#E3E7DB]">
        <Botanical motif="vine" className="pointer-events-none absolute -right-10 top-0 hidden h-full w-1/2 opacity-40 lg:block" />
        <Botanical motif="vine" className="pointer-events-none absolute -right-16 -top-10 h-48 w-40 opacity-25 lg:hidden" />
        <div className="container-gh relative py-20 md:py-28">
          <p className="eyebrow">Our story</p>
          <h1 className="mt-4 max-w-3xl font-serif text-6xl font-medium leading-[0.95] text-deep md:text-[96px]">Rooted in Ayurveda. Inspired by better living.</h1>
          <p className="mt-8 max-w-xl text-xl leading-relaxed text-ink-soft">Ancient wisdom. Better living. How a timeless tradition became a set of rituals for modern days.</p>
        </div>
      </section>

      <section className="container-gh grid gap-12 py-20 lg:grid-cols-[1fr_1.2fr]">
        <motion.blockquote {...fadeUp} className="font-serif text-4xl italic leading-snug text-deep md:text-5xl">“[A short note from the founder — to be supplied by Good Herb.]”</motion.blockquote>
        <motion.div {...fadeUp} className="space-y-5 text-lg leading-relaxed text-ink-soft">
          <p>Our story page is designed to carry the founder’s voice: why Good Herb exists, what they saw missing, and what they hope customers feel when they open a jar.</p>
          <p>[Founder story, two to three paragraphs — to be supplied.]</p>
          <p className="flex items-center gap-3 text-sm"><span className="h-12 w-12 rounded-full bg-sage/40" aria-hidden="true" />Founder name <PlaceholderTag>To be supplied</PlaceholderTag></p>
        </motion.div>
      </section>

      <section className="container-gh grid gap-12 py-10 lg:grid-cols-[1fr_1.2fr]">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <p className="eyebrow">Milestones</p>
          <h2 className="mt-3 font-serif text-5xl text-deep">The journey so far</h2>
          <p className="mt-4 max-w-sm text-ink-soft">Key moments in Good Herb’s story. Years and details marked in brackets are to be supplied.</p>
        </div>
        <ol className="relative space-y-10 border-l border-forest/20 pl-8 md:pl-12">
          {MILESTONES.map((m, i) => (
            <motion.li key={i} {...fadeUp} className="relative">
              <span className="absolute -left-[41px] top-1.5 h-4 w-4 rounded-full border-2 border-cream bg-earth md:-left-[57px]" aria-hidden="true" />
              <p className="font-serif text-2xl text-earth-ink">{m.year}</p>
              <p className="font-serif text-3xl text-deep">{m.title}</p>
              <p className="mt-1 max-w-xl text-ink-soft">{m.text}</p>
            </motion.li>
          ))}
        </ol>
      </section>

      <section className="container-gh py-20">
        <div className="grid items-center gap-8 rounded-[32px] bg-forest p-8 text-cream md:p-14 lg:grid-cols-[1fr_auto] lg:gap-10">
          <div>
            <p className="font-serif text-4xl md:text-5xl">Find the ritual that fits your day.</p>
            <p className="mt-3 text-cream/75">Explore by body, take the quiz, or browse all nine rituals.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link to="/quiz" className="inline-flex min-h-12 items-center rounded-full bg-cream px-7 font-semibold text-deep">Take the quiz</Link>
            <Link to="/shop" className="inline-flex min-h-12 items-center rounded-full border border-cream/40 px-7 font-semibold">Shop all</Link>
          </div>
        </div>
      </section>
    </main>
  )
}
