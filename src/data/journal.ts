/**
 * Wellness Journal (draft articles for layout review).
 * General lifestyle and cultural context only: no health claims, no product claims.
 */
export type Block = { type: 'p'; text: string } | { type: 'h2'; text: string } | { type: 'quote'; text: string } | { type: 'list'; items: string[] }

export interface Article {
  slug: string
  title: string
  category: 'Understanding Ayurveda' | 'Herbal ingredients' | 'Everyday rituals' | 'Seasonal living' | 'Movement'
  excerpt: string
  tone: string
  motif: 'leaf' | 'root' | 'sprig' | 'flower' | 'berry'
  date: string
  body: Block[]
}

export const ARTICLES: Article[] = [
  {
    slug: 'beginners-guide-to-ayurveda',
    title: 'A modern beginner’s guide to the everyday principles of Ayurveda',
    category: 'Understanding Ayurveda', tone: '#E3E7DB', motif: 'leaf', date: '2026-11-18',
    excerpt: 'Doshas, daily rhythm and the seasons: the three ideas that make Ayurveda easier to understand.',
    body: [
      { type: 'p', text: 'Ayurveda is one of the world’s oldest systems of traditional wellbeing, with roots in India going back thousands of years. Its name joins two Sanskrit words, ayus (life) and veda (knowledge).' },
      { type: 'h2', text: 'The three doshas' },
      { type: 'p', text: 'Ayurveda describes three doshas — vata, pitta and kapha — as combinations of the five elements. Each person is said to have their own balance of the three, known as their prakriti.' },
      { type: 'list', items: ['Vata: air and space, associated with movement', 'Pitta: fire and water, associated with transformation', 'Kapha: earth and water, associated with structure'] },
      { type: 'h2', text: 'Daily and seasonal rhythm' },
      { type: 'p', text: 'Two ideas run through everyday Ayurvedic practice: dinacharya, a steady daily routine, and ritucharya, adjusting habits with the seasons.' },
      { type: 'quote', text: 'Small, repeated rituals are at the heart of Ayurvedic living.' },
      { type: 'p', text: 'If you are curious about Ayurveda for your own health, a qualified practitioner is the best place to start.' },
    ],
  },
  {
    slug: 'meet-ashwagandha',
    title: 'Meet ashwagandha: a closer look at an ancient adaptogenic herb',
    category: 'Herbal ingredients', tone: '#EFE3D2', motif: 'root', date: '2026-11-05',
    excerpt: 'Where it grows, what its name means and why its root has been treasured for centuries.',
    body: [
      { type: 'p', text: 'Ashwagandha (Withania somnifera) is a small evergreen shrub of the nightshade family. It grows best in the dry, sandy soils of north-western and central India.' },
      { type: 'h2', text: 'A name with a story' },
      { type: 'p', text: 'The Sanskrit name is often explained as “smell of the horse”, a nod to the earthy scent of the fresh root.' },
      { type: 'h2', text: 'From field to ritual' },
      { type: 'p', text: 'The roots are harvested after the plant matures, then washed, dried and ground. Classical Ayurvedic texts list ashwagandha among the Rasayana herbs.' },
      { type: 'quote', text: 'As with any herb, speak to a qualified practitioner before adding it to your routine.' },
    ],
  },
  {
    slug: 'five-evening-rituals',
    title: 'Five small evening rituals for a gentler transition to rest',
    category: 'Everyday rituals', tone: '#E9E6DF', motif: 'flower', date: '2026-10-22',
    excerpt: 'Simple, screen-light habits that help an evening wind down at its own pace.',
    body: [
      { type: 'p', text: 'Evenings set the tone for the night ahead. These five small rituals are easy to start and easy to keep.' },
      { type: 'list', items: ['Dim the lights an hour before bed', 'Put screens away and pick up a book', 'Brew a warm, caffeine-free drink', 'Write down three things from your day', 'Keep a consistent bedtime, even at weekends'] },
      { type: 'p', text: 'Start with one, and add another once it feels natural.' },
    ],
  },
  {
    slug: 'dinacharya-daily-rhythm',
    title: 'Dinacharya: building a daily rhythm that sticks',
    category: 'Understanding Ayurveda', tone: '#E3E7DB', motif: 'sprig', date: '2026-10-08',
    excerpt: 'How the Ayurvedic idea of a daily routine translates into a modern morning.',
    body: [
      { type: 'p', text: 'Dinacharya is the Ayurvedic practice of a daily routine: waking, eating, moving and resting at regular times.' },
      { type: 'h2', text: 'A modern morning' },
      { type: 'list', items: ['Wake at a similar time each day', 'Start with a glass of warm water', 'Move your body, even briefly', 'Sit down for breakfast rather than eating on the go'] },
      { type: 'p', text: 'The point is not perfection but rhythm: small habits repeated until they feel like your own.' },
    ],
  },
  {
    slug: 'eating-with-the-seasons',
    title: 'Eating with the seasons: an introduction to ritucharya',
    category: 'Seasonal living', tone: '#EFE3D2', motif: 'berry', date: '2026-09-24',
    excerpt: 'Why Ayurveda pays such close attention to the changing seasons, and simple ways to follow along.',
    body: [
      { type: 'p', text: 'Ritucharya means “seasonal routine”. Traditional Indian calendars divide the year into six seasons, or ritus.' },
      { type: 'h2', text: 'Following the market' },
      { type: 'p', text: 'One of the simplest ways to eat with the seasons is to shop at a local market and cook with what is freshest there.' },
      { type: 'quote', text: 'The season’s produce is often the simplest guide to what to cook.' },
    ],
  },
  {
    slug: 'movement-for-every-decade',
    title: 'Movement for every decade',
    category: 'Movement', tone: '#E9E6DF', motif: 'leaf', date: '2026-09-10',
    excerpt: 'Walking, strength and mobility: building movement habits you can keep for life.',
    body: [
      { type: 'p', text: 'Staying active looks different at 25, 45 and 65, but the foundations are the same: move often, build strength and keep mobile.' },
      { type: 'list', items: ['Walk daily, ideally outdoors', 'Add simple strength work twice a week', 'Stretch or practise yoga for mobility', 'Rest well between harder days'] },
      { type: 'p', text: 'Check with a doctor before starting a new exercise programme, especially after a long break.' },
    ],
  },
]

export const ARTICLE_CATEGORIES = ['All', 'Understanding Ayurveda', 'Herbal ingredients', 'Everyday rituals', 'Seasonal living', 'Movement'] as const

export function readingMinutes(a: Article) {
  const words = a.body.reduce((n, b) => n + (b.type === 'list' ? b.items.join(' ') : b.text).split(/\s+/).length, 0)
  return Math.max(2, Math.round(words / 200) + 1)
}

export const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })
