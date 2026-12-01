/**
 * Ingredient library (draft copy for the prototype).
 * Descriptions are general botanical and cultural context only, with no
 * health claims. Which Good Herb products contain each ingredient is NOT
 * stated anywhere until Good Herb confirms it from the product labels.
 */
export type PlantPart = 'Root' | 'Rhizome' | 'Leaf' | 'Fruit' | 'Seed' | 'Stem' | 'Whole plant' | 'Flower'
export type Motif = 'root' | 'leaf' | 'berry' | 'seed' | 'vine' | 'flower' | 'sprig'

export interface Ingredient {
  slug: string
  name: string
  otherNames: string
  botanical: string
  part: PlantPart
  motif: Motif
  tone: string
  origin: string
  summary: string
  story: string[]
}

export const INGREDIENTS: Ingredient[] = [
  {
    slug: 'ashwagandha', name: 'Ashwagandha', otherNames: 'Indian winter cherry', botanical: 'Withania somnifera', part: 'Root', motif: 'root', tone: '#EFE3D2',
    origin: 'Drier regions of India, such as Rajasthan and Madhya Pradesh',
    summary: 'A small evergreen shrub of the nightshade family, prized in Ayurveda for its root.',
    story: [
      'Ashwagandha is a hardy, woody shrub with velvety leaves and small orange-red berries wrapped in papery husks. It grows well in dry, sandy soil.',
      'Its Sanskrit name is often explained as "smell of the horse", a reference to the distinctive scent of the fresh root. Classical Ayurvedic texts place it among the Rasayana herbs.',
    ],
  },
  {
    slug: 'turmeric', name: 'Turmeric', otherNames: 'Haridra, Haldi', botanical: 'Curcuma longa', part: 'Rhizome', motif: 'root', tone: '#F2E4C8',
    origin: 'Cultivated across India, the world’s largest producer',
    summary: 'The golden rhizome of the ginger family, at the heart of Indian kitchens and ceremonies.',
    story: [
      'Turmeric is a leafy perennial whose underground rhizomes are boiled, dried and ground into the familiar golden-orange powder.',
      'Beyond cooking, it has a long place in Indian ceremony and daily life, from wedding rituals to traditional skincare pastes.',
    ],
  },
  {
    slug: 'tulsi', name: 'Tulsi', otherNames: 'Holy basil', botanical: 'Ocimum tenuiflorum', part: 'Leaf', motif: 'sprig', tone: '#E3E7DB',
    origin: 'Native to the Indian subcontinent',
    summary: 'An aromatic basil traditionally grown in the courtyards of Indian homes.',
    story: [
      'Tulsi is a fragrant, bushy herb with green or purple-tinged leaves and a peppery, clove-like aroma.',
      'Revered in Hindu tradition, it is often grown in a raised planter at the centre of a home’s courtyard and tended daily.',
    ],
  },
  {
    slug: 'amla', name: 'Amla', otherNames: 'Indian gooseberry, Amalaki', botanical: 'Phyllanthus emblica', part: 'Fruit', motif: 'berry', tone: '#E6EAD6',
    origin: 'Grown widely across India',
    summary: 'A tart, translucent green fruit and a cornerstone of classic Ayurvedic preparations.',
    story: [
      'Amla fruits are round, pale green and strikingly sour, with faint vertical lines. They are eaten fresh, pickled, dried or made into preserves.',
      'Amla is a key ingredient in well-known traditional preparations such as Chyawanprash and Triphala.',
    ],
  },
  {
    slug: 'brahmi', name: 'Brahmi', otherNames: 'Water hyssop', botanical: 'Bacopa monnieri', part: 'Whole plant', motif: 'leaf', tone: '#E3E7DB',
    origin: 'Wetlands and marshy ground across India',
    summary: 'A low, creeping herb with small succulent leaves that thrives in damp places.',
    story: [
      'Brahmi spreads across wet soil and shallow water, with fleshy oval leaves and small white or pale violet flowers.',
      'In Ayurvedic tradition the whole plant is used, and it has long been associated with study and learning.',
    ],
  },
  {
    slug: 'shatavari', name: 'Shatavari', otherNames: 'Wild asparagus', botanical: 'Asparagus racemosus', part: 'Root', motif: 'root', tone: '#EFE3D2',
    origin: 'Tropical and subtropical India and the Himalayas',
    summary: 'A climbing member of the asparagus family, valued for its clusters of tuberous roots.',
    story: [
      'Shatavari is a woody climber with fine, needle-like leaves and small white flowers. Its many tuberous roots are harvested and dried.',
      'The name is often translated as "having a hundred roots". It is traditionally classed as a Rasayana.',
    ],
  },
  {
    slug: 'ginger', name: 'Ginger', otherNames: 'Shunthi (dried), Adrak', botanical: 'Zingiber officinale', part: 'Rhizome', motif: 'root', tone: '#F2E4C8',
    origin: 'Kerala and the North-East are major growing regions',
    summary: 'The warming, aromatic rhizome found in almost every Indian kitchen.',
    story: [
      'Ginger is used fresh, dried and powdered. In Ayurveda, dried ginger is known by its own name, Shunthi.',
      'It is a familiar part of everyday rituals, from a morning cup of ginger tea to spice blends.',
    ],
  },
  {
    slug: 'neem', name: 'Neem', otherNames: 'Nimba', botanical: 'Azadirachta indica', part: 'Leaf', motif: 'sprig', tone: '#E3E7DB',
    origin: 'Native to the Indian subcontinent',
    summary: 'A fast-growing evergreen tree of the mahogany family with bitter, serrated leaves.',
    story: [
      'Neem is a shade tree found along roadsides and in villages across India, with feathery compound leaves and small fragrant flowers.',
      'Its twigs have traditionally been used as chewing sticks, and its leaves appear in many folk traditions.',
    ],
  },
  {
    slug: 'moringa', name: 'Moringa', otherNames: 'Drumstick tree, Shigru', botanical: 'Moringa oleifera', part: 'Leaf', motif: 'leaf', tone: '#E6EAD6',
    origin: 'Native to the foothills of the Himalayas, grown throughout India',
    summary: 'A slender, fast-growing tree with delicate leaflets and long seed pods.',
    story: [
      'Moringa’s long green pods, known as drumsticks, are a staple of South Indian cooking, and its small leaves are eaten as greens.',
      'It grows quickly in warm climates and tolerates dry conditions.',
    ],
  },
  {
    slug: 'guduchi', name: 'Guduchi', otherNames: 'Giloy, Amrita', botanical: 'Tinospora cordifolia', part: 'Stem', motif: 'vine', tone: '#E3E7DB',
    origin: 'Tropical regions of India',
    summary: 'A climbing vine with heart-shaped leaves, used in Ayurveda mainly for its stem.',
    story: [
      'Guduchi climbs over trees and hedges, sending down long aerial roots. Its heart-shaped leaves give it the botanical name cordifolia.',
      'In Sanskrit it is also called Amrita, and it is traditionally classed as a Rasayana.',
    ],
  },
  {
    slug: 'yashtimadhu', name: 'Yashtimadhu', otherNames: 'Licorice, Mulethi', botanical: 'Glycyrrhiza glabra', part: 'Root', motif: 'root', tone: '#F2E4C8',
    origin: 'Grown in parts of northern India and West Asia',
    summary: 'A naturally sweet root, its Sanskrit name meaning “sweet stick”.',
    story: [
      'Licorice is a perennial legume whose long, fibrous roots have an intensely sweet taste.',
      'Pieces of the dried root, known as mulethi, are a familiar sight in Indian households and markets.',
    ],
  },
  {
    slug: 'bhringraj', name: 'Bhringraj', otherNames: 'False daisy', botanical: 'Eclipta prostrata', part: 'Leaf', motif: 'flower', tone: '#E3E7DB',
    origin: 'Damp ground across India',
    summary: 'A small herb with white daisy-like flowers, a classic of traditional Indian hair oils.',
    story: [
      'Bhringraj grows close to the ground in moist places, with narrow leaves and small white flower heads.',
      'Its leaves are a well-known ingredient in traditional Indian hair oils, often prepared at home.',
    ],
  },
  {
    slug: 'fenugreek', name: 'Fenugreek', otherNames: 'Methi', botanical: 'Trigonella foenum-graecum', part: 'Seed', motif: 'seed', tone: '#F2E4C8',
    origin: 'Rajasthan and Gujarat are major growing regions',
    summary: 'Golden, aromatic seeds and leafy greens loved in Indian cooking.',
    story: [
      'Fenugreek is an annual herb in the pea family. Its small, hard, golden seeds have a warm, slightly bitter aroma.',
      'Both the seeds and the fresh leaves, known as methi, are everyday ingredients in Indian kitchens.',
    ],
  },
  {
    slug: 'jatamansi', name: 'Jatamansi', otherNames: 'Spikenard', botanical: 'Nardostachys jatamansi', part: 'Rhizome', motif: 'root', tone: '#EFE3D2',
    origin: 'High-altitude Himalayan slopes',
    summary: 'A rare, aromatic Himalayan rhizome with a deep, earthy fragrance.',
    story: [
      'Jatamansi grows in alpine meadows high in the Himalayas. Its hairy rhizome carries a rich, musky scent.',
      'Known in the West as spikenard, it has been traded as a precious aromatic since ancient times.',
    ],
  },
  {
    slug: 'saffron', name: 'Saffron', otherNames: 'Kesar, Kumkuma', botanical: 'Crocus sativus', part: 'Flower', motif: 'flower', tone: '#F2E4C8',
    origin: 'Kashmir is India’s saffron-growing region',
    summary: 'The hand-picked crimson threads of the saffron crocus flower.',
    story: [
      'Each saffron crocus flower holds just three crimson stigmas, picked by hand and dried, which is why saffron is so precious.',
      'It colours and scents festive Indian sweets, rice dishes and traditional beauty rituals.',
    ],
  },
]

export const PLANT_PARTS: PlantPart[] = ['Root', 'Rhizome', 'Leaf', 'Fruit', 'Seed', 'Stem', 'Whole plant', 'Flower']

export const INGREDIENTS_BY_SLUG = Object.fromEntries(INGREDIENTS.map((i) => [i.slug, i]))
