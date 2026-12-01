/**
 * Demo account data for the My Account screens. Every order here is a
 * placeholder that exists only to show the order-history design.
 */
export type OrderStatus = 'Confirmed' | 'Packed' | 'Shipped' | 'Out for delivery' | 'Delivered'

export const ORDER_STEPS: OrderStatus[] = ['Confirmed', 'Packed', 'Shipped', 'Out for delivery', 'Delivered']

export interface DemoOrder {
  id: string
  placedAt: string
  status: OrderStatus
  lines: { slug: string; qty: number; unitPrice: number }[]
  total: number
  shipping: { name: string; line1: string; city: string; pin: string }
  payment: string
  /** True for the built-in examples, false for orders placed during the demo. */
  sample?: boolean
}

export const SAMPLE_ORDERS: DemoOrder[] = [
  {
    id: 'GH-SAMPLE-0042',
    placedAt: '2026-11-12T10:20:00+05:30',
    status: 'Shipped',
    lines: [
      { slug: 'night-mode', qty: 1, unitPrice: 649 },
      { slug: 'gut-reset', qty: 2, unitPrice: 599 },
    ],
    total: 1847,
    shipping: { name: 'Sample Customer', line1: 'Sample address line', city: 'Bengaluru', pin: '560001' },
    payment: 'UPI (demo)',
    sample: true,
  },
  {
    id: 'GH-SAMPLE-0031',
    placedAt: '2026-10-03T18:05:00+05:30',
    status: 'Delivered',
    lines: [{ slug: 'glow-daily', qty: 1, unitPrice: 699 }],
    total: 778,
    shipping: { name: 'Sample Customer', line1: 'Sample address line', city: 'Bengaluru', pin: '560001' },
    payment: 'Card (demo)',
    sample: true,
  },
]

export const SAMPLE_ADDRESSES = [
  { id: 'home', label: 'Home', name: 'Sample Customer', line1: 'Sample address line 1', line2: 'Sample area', city: 'Bengaluru', state: 'Karnataka', pin: '560001', phone: '+91 00000 00000' },
  { id: 'work', label: 'Work', name: 'Sample Customer', line1: 'Sample office address', line2: 'Sample business park', city: 'Bengaluru', state: 'Karnataka', pin: '560066', phone: '+91 00000 00000' },
]
