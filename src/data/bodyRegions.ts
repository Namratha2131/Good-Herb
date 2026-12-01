import type { BodyRegion } from '../components/explorer/types'

/**
 * Body region → wellness category → product associations.
 *
 * This file is the single source of truth for the explorer. To change which
 * product appears for a region, change `productSlug` here: no component code
 * needs to change. Descriptions are general, educational wellness context
 * only. They make no claims about what any product does and should be
 * reviewed by Good Herb's regulatory adviser before launch.
 */
export const BODY_REGIONS: BodyRegion[] = [
  {
    id: 'hair-scalp',
    label: 'Hair & scalp',
    category: 'Hair & scalp care',
    description:
      'In Ayurvedic tradition, caring for the hair and scalp is part of a daily self-care ritual, alongside rest, nourishment and gentle routines.',
    productSlug: 'rooted',
    models: ['female', 'male'],
    highlight: ['hair'],
    landmark: 'crown',
  },
  {
    id: 'face-skin',
    label: 'Face & skin',
    category: 'Skin wellness',
    description:
      'Skin reflects everyday factors such as sleep, hydration, sun and routine. In Ayurvedic tradition, skincare is a daily ritual of care.',
    productSlug: 'glow-daily',
    models: ['female', 'male'],
    highlight: ['head'],
    landmark: 'face',
  },
  {
    id: 'abdomen',
    label: 'Abdomen',
    category: 'Digestive wellness',
    description:
      'Digestion is central to Ayurvedic thinking, which places emphasis on regular, mindful meals and a steady daily rhythm.',
    productSlug: 'gut-reset',
    models: ['female', 'male'],
    highlight: ['abdomen'],
    landmark: 'abdomen',
  },
  {
    id: 'sleep-recovery',
    label: 'Sleep & recovery',
    category: 'Sleep & recovery',
    description:
      'Rest is when the body recovers from the day. A consistent bedtime and a calm evening routine are simple foundations many people build on.',
    productSlug: 'night-mode',
    models: ['female', 'male'],
    highlight: ['head', 'neck'],
    landmark: 'backOfHead',
  },
  {
    id: 'daily-vitality',
    label: 'Daily vitality',
    category: 'Daily vitality',
    description:
      'Everyday energy is shaped by sleep, movement, nourishment and routine. Ayurveda encourages a steady daily rhythm, known as dinacharya.',
    productSlug: 'prime',
    models: ['female', 'male'],
    highlight: ['chest'],
    landmark: 'chest',
  },
  {
    id: 'womens-wellness',
    label: "Women's wellness",
    category: "Women's wellness",
    description:
      "Women's wellness needs change through different stages of life. Ayurvedic tradition has long paid attention to rhythm and balance across these phases.",
    productSlug: 'her-balance',
    models: ['female'],
    highlight: ['pelvis'],
    landmark: 'pelvis',
  },
  {
    id: 'whole-body',
    label: 'Whole body',
    category: 'Whole-body wellness',
    description:
      'Ayurveda looks at wellbeing as a whole: daily habits, seasons and routine all work together rather than in isolation.',
    productSlug: 'daily-defence',
    models: ['female', 'male'],
    highlight: 'all',
    landmark: 'shoulder',
  },
  {
    id: 'healthy-ageing',
    label: 'Healthy ageing',
    category: 'Healthy ageing',
    description:
      'Staying active, strong and mobile matters more with each decade. Regular movement and balanced nutrition are widely recommended foundations.',
    productSlug: 'active-50-plus',
    models: ['female', 'male'],
    highlight: ['knees', 'thighs', 'shins'],
    landmark: 'knee',
  },
  {
    id: 'bones',
    label: 'Bones',
    category: 'Bone health',
    description:
      'Bones are living tissue that renews throughout life. Weight-bearing activity and a balanced diet are widely recognised as part of looking after them.',
    productSlug: 'bone-daily',
    models: ['female', 'male'],
    highlight: ['spine'],
    landmark: 'lowerBack',
  },
]
