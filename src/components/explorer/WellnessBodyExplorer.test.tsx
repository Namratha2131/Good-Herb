import { describe, expect, it, vi } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom'
import { WellnessBodyExplorer } from './WellnessBodyExplorer'
import { SelectionSheet } from './RegionPanel'
import { BODY_REGIONS } from '../../data/bodyRegions'
import { PRODUCTS, PRODUCTS_BY_SLUG } from '../../data/products'
import { BODY_DIMS, computeLandmarks, landmarkVisibleOn } from './bodyProportions'
import { chooseInitialMode } from './useRenderMode'
import { activeRegions, combineProducts, highlightFor, toggleSelection, WHOLE_BODY_STRENGTH } from './selection'
import { ProductPage } from '../../pages/ProductPage'
import { CollectionPage } from '../../pages/CollectionPage'
import { CartProvider, useCartOptional } from '../../cart/CartContext'
import { AppStores } from '../../store/AppStores'
import type { BodyRegion } from './types'

const SAGE = '#A5B39A'
const byLabel = (label: string) => BODY_REGIONS.find((r) => r.label === label)!

function Where() {
  return <p data-testid="where">{useLocation().pathname + useLocation().search}</p>
}
function BagCount() {
  return <p data-testid="bag">{useCartOptional()?.count ?? 0}</p>
}

function setup(opts: { regions?: BodyRegion[] } = {}) {
  const user = userEvent.setup()
  render(
    <MemoryRouter initialEntries={['/']}>
      <AppStores>
      <CartProvider>
        <Routes>
          <Route path="/" element={<WellnessBodyExplorer mode="2d" regions={opts.regions} />} />
          <Route path="/products/:slug" element={<ProductPage />} />
          <Route path="/collection" element={<CollectionPage />} />
        </Routes>
        <Where />
        <BagCount />
      </CartProvider>
      </AppStores>
    </MemoryRouter>,
  )
  const stage = screen.getByTestId('explorer-stage')
  const list = screen.getByTestId('region-list')
  const panel = screen.getByTestId('region-panel')
  const pick = (label: string) => user.click(within(list).getByRole('button', { name: label }))
  const fillOf = (part: string) => stage.querySelector(`[data-part="${part}"]`)!.getAttribute('fill')
  const productSlugs = () => within(panel).queryAllByTestId('region-product').map((el) => el.getAttribute('data-slug'))
  return { user, stage, list, panel, pick, fillOf, productSlugs }
}

describe('body region data', () => {
  it('has exactly the requested region → product associations', () => {
    const map = Object.fromEntries(BODY_REGIONS.map((r) => [r.label, r.productSlug]))
    expect(map).toEqual({
      'Hair & scalp': 'rooted',
      'Face & skin': 'glow-daily',
      Abdomen: 'gut-reset',
      'Sleep & recovery': 'night-mode',
      'Daily vitality': 'prime',
      "Women's wellness": 'her-balance',
      'Whole body': 'daily-defence',
      'Healthy ageing': 'active-50-plus',
      Bones: 'bone-daily',
    })
  })

  it('points every region at a real product and a real landmark on each model it uses', () => {
    for (const r of BODY_REGIONS) {
      expect(PRODUCTS_BY_SLUG[r.productSlug], r.id).toBeDefined()
      for (const m of r.models) expect(computeLandmarks(BODY_DIMS[m])[r.landmark], `${r.id}/${m}`).toBeDefined()
      expect(r.description.length).toBeGreaterThan(40)
    }
  })

  it('invents no product facts: unconfirmed fields stay empty', () => {
    for (const p of PRODUCTS) {
      expect([p.ingredients, p.priceInr, p.packSize, p.certifications, p.usage, p.description]).toEqual([null, null, null, null, null, null])
    }
  })

  it('keeps clinical claim words out of region descriptions', () => {
    const banned = /\b(cure|cures|treat|treats|heal|heals|prevent|prevents|disease|clinically|guarantee)\b/i
    for (const r of BODY_REGIONS) expect(r.description).not.toMatch(banned)
  })

  it('puts the bones hotspot on the back and the abdomen hotspot on the front', () => {
    const lm = computeLandmarks(BODY_DIMS.female)
    expect(landmarkVisibleOn(lm.lowerBack.normal, 'back')).toBe(true)
    expect(landmarkVisibleOn(lm.lowerBack.normal, 'front')).toBe(false)
    expect(landmarkVisibleOn(lm.abdomen.normal, 'front')).toBe(true)
    expect(landmarkVisibleOn(lm.abdomen.normal, 'back')).toBe(false)
  })
})

describe('render mode', () => {
  it('falls back to SVG when WebGL is unavailable', () => {
    expect(chooseInitialMode(false)).toBe('2d')
  })
})

describe('selection model (pure)', () => {
  it('toggles ids in a Set without touching the others, keeping pick order', () => {
    let s: Set<string> = new Set()
    s = toggleSelection(s, 'abdomen')
    s = toggleSelection(s, 'bones')
    s = toggleSelection(s, 'hair-scalp')
    expect([...s]).toEqual(['abdomen', 'bones', 'hair-scalp'])
    s = toggleSelection(s, 'bones')
    expect([...s]).toEqual(['abdomen', 'hair-scalp'])
  })

  it('never lists a product twice', () => {
    const regions = [byLabel('Abdomen'), { ...byLabel('Face & skin'), productSlug: 'gut-reset' }, byLabel('Bones')]
    const combined = combineProducts(regions, PRODUCTS_BY_SLUG)
    expect(combined.map((c) => c.product.slug)).toEqual(['gut-reset', 'bone-daily'])
    expect(combined[0].regions.map((r) => r.label)).toEqual(['Abdomen', 'Face & skin'])
  })

  it('keeps gender-specific regions out of the active set on models they do not apply to', () => {
    const sel = new Set(['womens-wellness', 'abdomen'])
    expect(activeRegions(sel, BODY_REGIONS, 'female').map((r) => r.id)).toEqual(['womens-wellness', 'abdomen'])
    expect(activeRegions(sel, BODY_REGIONS, 'male').map((r) => r.id)).toEqual(['abdomen'])
  })

  it('layers specific regions over a softer whole-body highlight', () => {
    const map = highlightFor([byLabel('Whole body'), byLabel('Abdomen')])!
    expect(map.get('abdomen')).toBe(1)
    expect(map.get('knees')).toBe(WHOLE_BODY_STRENGTH)
  })
})

describe('WellnessBodyExplorer: single selection (Phase 2 behaviour kept)', () => {
  it('lists all nine regions on the female model and eight on the male model', async () => {
    const { user, list } = setup()
    expect(within(list).getAllByRole('button')).toHaveLength(9)
    await user.click(screen.getByRole('button', { name: 'Male' }))
    expect(within(list).getAllByRole('button')).toHaveLength(8)
    expect(within(list).queryByRole('button', { name: /Women's wellness/ })).toBeNull()
    expect(screen.getByTestId('explorer-stage')).toHaveAttribute('data-model', 'male')
  })

  it.each(BODY_REGIONS.map((r) => [r.label, r] as const))('selecting %s shows its category, description and product', async (_label, region) => {
    const { list, panel, pick } = setup()
    await pick(region.label)
    expect(within(panel).getByText(region.category, { selector: 'p.eyebrow' })).toBeInTheDocument()
    expect(within(panel).getByRole('heading', { name: region.label })).toBeInTheDocument()
    expect(within(panel).getByText(region.description)).toBeInTheDocument()
    expect(within(within(panel).getByTestId('region-product')).getByText(PRODUCTS_BY_SLUG[region.productSlug].name, { selector: 'p' })).toBeInTheDocument()
    expect(within(list).getByRole('button', { pressed: true })).toHaveTextContent(region.label)
    expect(screen.getByTestId('explorer-announcer')).toHaveTextContent(`${region.label} added. 1 area selected.`)
  })

  it.each(BODY_REGIONS.map((r) => [r.productSlug, r] as const))('"View product" opens /products/%s', async (slug, region) => {
    const { user, panel, pick } = setup()
    await pick(region.label)
    await user.click(within(panel).getByRole('button', { name: /View product/ }))
    expect(screen.getByTestId('where')).toHaveTextContent(`/products/${slug}`)
    expect(screen.getByRole('heading', { level: 1, name: PRODUCTS_BY_SLUG[slug].name })).toBeInTheDocument()
  })

  it('highlights the selected region on the body', async () => {
    const { user, stage, fillOf } = setup()
    expect(fillOf('abdomen')).not.toBe(SAGE)
    await user.click(within(stage).getByRole('button', { name: 'Abdomen' }))
    expect(fillOf('abdomen')).toBe(SAGE)
  })

  it('tapping the body itself toggles the region under it', async () => {
    const { user, stage, panel } = setup()
    await user.click(stage.querySelector('[data-part="abdomen"]')!)
    expect(within(panel).getByRole('heading', { name: 'Abdomen' })).toBeInTheDocument()
    await user.click(stage.querySelector('[data-part="abdomen"]')!)
    expect(within(panel).getByText('Choose your wellness areas')).toBeInTheDocument()
  })

  it('switches front and back, showing the hotspots for each side', async () => {
    const { user, stage } = setup()
    expect(stage.querySelector('[data-hotspot="abdomen"]')).not.toBeNull()
    expect(stage.querySelector('[data-hotspot="bones"]')).toBeNull()
    await user.click(screen.getByRole('button', { name: 'Back' }))
    expect(stage).toHaveAttribute('data-view', 'back')
    expect(stage.querySelector('[data-hotspot="bones"]')).not.toBeNull()
    expect(stage.querySelector('[data-hotspot="abdomen"]')).toBeNull()
  })

  it('turns to the side of each newly added region', async () => {
    const { stage, pick } = setup()
    await pick('Bones')
    expect(stage).toHaveAttribute('data-view', 'back')
    await pick('Abdomen')
    expect(stage).toHaveAttribute('data-view', 'front')
  })

  it('zoom buttons work and Reset view resets the camera without dropping selections', async () => {
    const { user, stage, pick, productSlugs } = setup()
    await pick('Bones')
    await pick('Abdomen')
    await user.click(screen.getByRole('button', { name: 'Back' }))
    await user.click(screen.getByRole('button', { name: 'Zoom in' }))
    await user.click(screen.getByRole('button', { name: 'Reset view' }))
    expect(stage).toHaveAttribute('data-view', 'front')
    expect(productSlugs()).toEqual(['bone-daily', 'gut-reset'])
  })

  it('shows the wellness disclaimer', () => {
    setup()
    expect(screen.getByText(/does not diagnose, treat or prevent/)).toBeInTheDocument()
  })
})

describe('WellnessBodyExplorer: multi-region selection', () => {
  it('selects several regions without overwriting earlier ones', async () => {
    const { list, panel, pick, fillOf, productSlugs } = setup()
    await pick('Hair & scalp')
    await pick('Abdomen')
    await pick('Daily vitality')
    expect(within(list).getAllByRole('button', { pressed: true }).map((b) => b.textContent)).toEqual(['Hair & scalp', 'Abdomen', 'Daily vitality'])
    expect(within(panel).getByTestId('selection-count')).toHaveTextContent('3 areas selected')
    for (const part of ['hair', 'abdomen', 'chest']) expect(fillOf(part)).toBe(SAGE)
    expect(productSlugs()).toEqual(['rooted', 'gut-reset', 'prime'])
    expect(within(panel).getByTestId('product-count')).toHaveTextContent('3')
    expect(screen.getByTestId('explorer-announcer')).toHaveTextContent('Daily vitality added. 3 areas selected.')
  })

  it('shows every selected wellness category and every related product together', async () => {
    const { panel, pick } = setup()
    for (const label of ['Face & skin', 'Sleep & recovery', 'Healthy ageing', 'Bones']) await pick(label)
    const chips = within(panel).getByTestId('selected-list')
    for (const cat of ['Skin wellness', 'Sleep & recovery', 'Healthy ageing', 'Bone health']) expect(within(chips).getByText(cat)).toBeInTheDocument()
    for (const name of ['Glow Daily', 'Night Mode', 'Active 50+', 'Bone Daily']) {
      expect(within(panel).getByRole('button', { name: `View product: ${name}` })).toBeInTheDocument()
    }
  })

  it('clicking a selected region again deselects only that one', async () => {
    const { list, pick, fillOf, productSlugs } = setup()
    await pick('Hair & scalp')
    await pick('Abdomen')
    await pick('Hair & scalp')
    expect(within(list).getByRole('button', { name: 'Hair & scalp' })).toHaveAttribute('aria-pressed', 'false')
    expect(within(list).getByRole('button', { name: 'Abdomen' })).toHaveAttribute('aria-pressed', 'true')
    expect(fillOf('hair')).not.toBe(SAGE)
    expect(fillOf('abdomen')).toBe(SAGE)
    expect(productSlugs()).toEqual(['gut-reset'])
    expect(screen.getByTestId('explorer-announcer')).toHaveTextContent('Hair & scalp removed. 1 area selected.')
  })

  it('hotspots toggle too, and every selected hotspot stays marked', async () => {
    const { user, stage } = setup()
    await user.click(within(stage).getByRole('button', { name: 'Abdomen' }))
    await user.click(within(stage).getByRole('button', { name: 'Daily vitality' }))
    expect(within(stage).getByRole('button', { name: 'Abdomen' })).toHaveAttribute('aria-pressed', 'true')
    expect(within(stage).getByRole('button', { name: 'Daily vitality' })).toHaveAttribute('aria-pressed', 'true')
    await user.click(within(stage).getByRole('button', { name: 'Abdomen' }))
    expect(within(stage).getByRole('button', { name: 'Abdomen' })).toHaveAttribute('aria-pressed', 'false')
  })

  it('removes an individual selection from the panel', async () => {
    const { user, list, panel, pick, productSlugs } = setup()
    await pick('Hair & scalp')
    await pick('Abdomen')
    await pick('Bones')
    await user.click(within(panel).getByRole('button', { name: 'Remove Abdomen' }))
    expect(productSlugs()).toEqual(['rooted', 'bone-daily'])
    expect(within(list).getByRole('button', { name: 'Abdomen' })).toHaveAttribute('aria-pressed', 'false')
    expect(within(panel).getByTestId('selection-count')).toHaveTextContent('2 areas selected')
  })

  it('Clear all removes every selection and highlight', async () => {
    const { user, list, panel, pick, fillOf } = setup()
    for (const label of ['Hair & scalp', 'Abdomen', 'Bones']) await pick(label)
    await user.click(within(panel).getByRole('button', { name: 'Clear all' }))
    expect(within(list).queryAllByRole('button', { pressed: true })).toHaveLength(0)
    expect(within(panel).getByText('Choose your wellness areas')).toBeInTheDocument()
    expect(fillOf('hair')).not.toBe(SAGE)
  })

  it('keeps selections while switching between front and back', async () => {
    const { user, stage, pick, fillOf, productSlugs } = setup()
    await pick('Abdomen')
    await pick('Bones')
    for (const side of ['Front', 'Back', 'Front', 'Back']) {
      await user.click(screen.getByRole('button', { name: side }))
      expect(stage).toHaveAttribute('data-view', side.toLowerCase())
      expect(productSlugs()).toEqual(['gut-reset', 'bone-daily'])
      expect(fillOf('abdomen')).toBe(SAGE)
    }
    // Back view: the spine (bones) is drawn and highlighted, and its hotspot is marked.
    expect(fillOf('spine')).toBe(SAGE)
    expect(stage.querySelector('[data-hotspot="bones"]')).toHaveAttribute('aria-pressed', 'true')
  })

  it("keeps applicable selections across models, and holds women's wellness for the female model", async () => {
    const { user, panel, pick, productSlugs } = setup()
    await pick("Women's wellness")
    await pick('Abdomen')
    await pick('Hair & scalp')
    expect(productSlugs()).toEqual(['her-balance', 'gut-reset', 'rooted'])

    await user.click(screen.getByRole('button', { name: 'Male' }))
    expect(productSlugs()).toEqual(['gut-reset', 'rooted'])
    expect(within(panel).getByTestId('selection-count')).toHaveTextContent('2 areas selected')
    expect(within(panel).getByTestId('hidden-selections')).toHaveTextContent("Women's wellness")

    await user.click(screen.getByRole('button', { name: 'Female' }))
    expect(productSlugs()).toEqual(['her-balance', 'gut-reset', 'rooted'])
    expect(within(panel).queryByTestId('hidden-selections')).toBeNull()
  })

  it('lists a shared product once when two selected regions map to it', async () => {
    const regions = BODY_REGIONS.map((r) => (r.id === 'face-skin' ? { ...r, productSlug: 'rooted' } : r))
    const { panel, pick, productSlugs } = setup({ regions })
    await pick('Hair & scalp')
    await pick('Face & skin')
    expect(productSlugs()).toEqual(['rooted'])
    expect(within(panel).getByText(/For Hair & scalp, Face & skin/)).toBeInTheDocument()
  })

  it('whole body glows softly while specific regions stay strongest', async () => {
    const { pick, fillOf } = setup()
    await pick('Whole body')
    await pick('Abdomen')
    expect(fillOf('abdomen')).toBe(SAGE)
    expect(fillOf('knees')).toBe('#CDD5C4')
  })

  it('"View all selected products" opens the collection with every product once', async () => {
    const { user, panel, pick } = setup()
    for (const label of ['Hair & scalp', 'Abdomen', 'Daily vitality']) await pick(label)
    await user.click(within(panel).getByRole('button', { name: /View all selected products \(3\)/ }))
    expect(screen.getByTestId('where')).toHaveTextContent('/collection?items=rooted,gut-reset,prime')
    const page = screen.getByTestId('collection-page')
    expect(within(page).getByRole('heading', { level: 1 })).toHaveTextContent('Your 3 rituals')
    for (const name of ['Rooted', 'Gut Reset', 'Prime']) expect(within(page).getByRole('heading', { level: 3, name })).toBeInTheDocument()
  })

  it('"Add selected to bag" adds every selected product', async () => {
    const { user, panel, pick } = setup()
    for (const label of ['Hair & scalp', 'Abdomen']) await pick(label)
    await user.click(within(panel).getByRole('button', { name: 'Add selected to bag' }))
    expect(screen.getByTestId('bag')).toHaveTextContent('2')
    expect(within(panel).getByTestId('bag-status')).toHaveTextContent('Added 2 rituals to your bag')
  })

  it('hides the bag action when there is no bag', () => {
    render(
      <MemoryRouter>
        <WellnessBodyExplorer mode="2d" />
      </MemoryRouter>,
    )
    expect(screen.queryByRole('button', { name: 'Add selected to bag' })).toBeNull()
  })
})

describe('SelectionSheet (mobile)', () => {
  const props = (over: Partial<Parameters<typeof SelectionSheet>[0]> = {}) => {
    const regions = [byLabel('Hair & scalp'), byLabel('Abdomen')]
    return {
      regions,
      hidden: [],
      products: combineProducts(regions, PRODUCTS_BY_SLUG),
      onRemove: vi.fn(),
      onClearAll: vi.fn(),
      onViewProduct: vi.fn(),
      onViewAll: vi.fn(),
      onAddAll: vi.fn(),
      ...over,
    }
  }

  it('is hidden with no selections', () => {
    render(<SelectionSheet {...props({ regions: [], products: [] })} />)
    expect(screen.queryByTestId('region-sheet')).toBeNull()
  })

  it('peeks with the count, expands to the full list, and its actions work', async () => {
    const user = userEvent.setup()
    const p = props()
    render(<SelectionSheet {...p} />)
    const sheet = screen.getByTestId('region-sheet')
    expect(sheet).toHaveAttribute('data-state', 'peek')
    expect(within(sheet).getByTestId('selection-count')).toHaveTextContent('2 areas selected')
    await user.click(within(sheet).getByTestId('sheet-toggle'))
    expect(sheet).toHaveAttribute('data-state', 'open')
    await user.click(within(sheet).getByRole('button', { name: 'Remove Abdomen' }))
    expect(p.onRemove).toHaveBeenCalledWith('abdomen')
    await user.click(within(sheet).getByRole('button', { name: /View all selected products/ }))
    expect(p.onViewAll).toHaveBeenCalledWith(['rooted', 'gut-reset'])
    await user.click(within(sheet).getByRole('button', { name: 'Add selected to bag' }))
    expect(p.onAddAll).toHaveBeenCalledWith(['rooted', 'gut-reset'])
    await user.click(within(sheet).getByRole('button', { name: 'Clear all' }))
    expect(p.onClearAll).toHaveBeenCalled()
  })
})
