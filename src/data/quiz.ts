import { BODY_REGIONS } from './bodyRegions'
import { PRODUCTS_BY_SLUG, type Product } from './products'

/**
 * Wellness discovery quiz. Recommendations come straight from the body
 * explorer's region → product mapping; the other answers only add gentle
 * "also worth exploring" suggestions. No health assessment is made.
 */
export interface QuizAnswers {
  focus: string[] // region ids, up to 3
  who: 'woman' | 'man' | 'someone' | 'unsaid' | null
  age: 'under-30' | '30-44' | '45-59' | '60-plus' | null
  day: 'active' | 'desk' | 'feet' | 'varied' | null
  evening: 'easy' | 'busy-mind' | 'late' | null
}

export const EMPTY_ANSWERS: QuizAnswers = { focus: [], who: null, age: null, day: null, evening: null }

export const QUIZ_STEPS = [
  { id: 'focus', title: 'What would you like to focus on?', help: 'Choose up to three.', multi: true },
  { id: 'who', title: 'Who are you exploring for?', help: 'This helps us show the right rituals.' },
  { id: 'age', title: 'Which age range fits best?' },
  { id: 'day', title: 'How would you describe a typical day?' },
  { id: 'evening', title: 'How do your evenings usually feel?' },
] as const

export const OPTIONS = {
  who: [
    { id: 'woman', label: 'Myself (woman)' },
    { id: 'man', label: 'Myself (man)' },
    { id: 'someone', label: 'Someone else' },
    { id: 'unsaid', label: 'Prefer not to say' },
  ],
  age: [
    { id: 'under-30', label: 'Under 30' },
    { id: '30-44', label: '30 – 44' },
    { id: '45-59', label: '45 – 59' },
    { id: '60-plus', label: '60 and over' },
  ],
  day: [
    { id: 'active', label: 'Active, I train most days' },
    { id: 'desk', label: 'Mostly at a desk' },
    { id: 'feet', label: 'On my feet all day' },
    { id: 'varied', label: 'It varies' },
  ],
  evening: [
    { id: 'easy', label: 'I wind down easily' },
    { id: 'busy-mind', label: 'My mind stays busy' },
    { id: 'late', label: 'Late nights and screens' },
  ],
} as const

/** Homepage teaser labels → focus region ids, so the teaser answer carries into the quiz. */
export const TEASER_TO_REGION: Record<string, string> = {
  'Restful sleep': 'sleep-recovery',
  Digestion: 'abdomen',
  'Skin and glow': 'face-skin',
  'Daily vitality': 'daily-vitality',
  "Women's balance": 'womens-wellness',
  'Everyday resilience': 'whole-body',
}

export interface Recommendation {
  product: Product
  regionId: string
  reason: string
}

export function recommend(a: QuizAnswers): { primary: Recommendation[]; secondary: Recommendation[]; excluded: string[] } {
  const byId = new Map(BODY_REGIONS.map((r) => [r.id, r]))
  const excluded: string[] = []
  const primary: Recommendation[] = []
  const used = new Set<string>()
  for (const id of a.focus) {
    const r = byId.get(id)
    if (!r) continue
    if (a.who === 'man' && !r.models.includes('male')) {
      excluded.push(r.label)
      continue
    }
    if (used.has(r.productSlug)) continue
    used.add(r.productSlug)
    primary.push({ product: PRODUCTS_BY_SLUG[r.productSlug], regionId: r.id, reason: `You chose ${r.label.toLowerCase()}` })
  }
  const secondary: Recommendation[] = []
  const suggest = (id: string, reason: string) => {
    const r = byId.get(id)
    if (!r || used.has(r.productSlug) || a.focus.includes(id)) return
    used.add(r.productSlug)
    secondary.push({ product: PRODUCTS_BY_SLUG[r.productSlug], regionId: id, reason })
  }
  if (a.evening === 'busy-mind' || a.evening === 'late') suggest('sleep-recovery', a.evening === 'late' ? 'For late nights and screen time' : 'For evenings when your mind stays busy')
  if (a.age === '45-59' || a.age === '60-plus') suggest('healthy-ageing', 'Often explored from the mid-forties onwards')
  if (a.age === '60-plus') suggest('bones', 'A foundation for an active life')
  if (a.day === 'active' || a.day === 'feet') suggest('daily-vitality', a.day === 'active' ? 'For active, training days' : 'For long days on your feet')
  if (secondary.length === 0) suggest('whole-body', 'An everyday all-round ritual')
  return { primary, secondary: secondary.slice(0, 3), excluded }
}
