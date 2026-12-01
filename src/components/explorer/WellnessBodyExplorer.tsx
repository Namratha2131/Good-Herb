import { Component, lazy, Suspense, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { Box, Check, Image, Minus, Plus, RotateCcw } from 'lucide-react'
import { BODY_REGIONS } from '../../data/bodyRegions'
import { PRODUCTS_BY_SLUG, type Product } from '../../data/products'
import { BODY_MODEL_SOURCES, type BodyModelSource } from '../../config/bodyModels'
import { BODY_DIMS, computeLandmarks } from './bodyProportions'
import { SelectionPanel, SelectionSheet } from './RegionPanel'
import { combineProducts } from './selection'
import { useCartOptional } from '../../cart/CartContext'
import { BodySvg } from './svg/BodySvg'
import type { BodyRegion, Landmarks, ModelId } from './types'
import { useExplorerState } from './useExplorerState'
import { type RenderMode, useNearViewport, useReducedMotion, useRenderMode } from './useRenderMode'

const BodyScene = lazy(() => import('./three/BodyScene'))

export interface WellnessBodyExplorerProps {
  /** Region → category → product associations. Defaults to /src/data/bodyRegions.ts */
  regions?: BodyRegion[]
  /** Product lookup by slug. Defaults to /src/data/products.ts */
  products?: Record<string, Product>
  /** Where each model comes from (procedural today, licensed GLB later). */
  modelSources?: Record<ModelId, BodyModelSource>
  defaultModel?: ModelId
  /** Force 3D or SVG; by default the device decides. */
  mode?: RenderMode
  /** Called by "View product". Defaults to navigating to /products/:slug */
  onViewProduct?: (slug: string) => void
  /** Called by "View all selected products". Defaults to /collection?items=a,b */
  onViewAll?: (slugs: string[]) => void
  /** Called by "Add selected to bag". Defaults to the site bag; the action is hidden when neither exists. */
  onAddToCart?: (slugs: string[]) => void
  /** Set false to hide the "Add selected to bag" action. */
  showAddToCart?: boolean
  /** Region ids to start with selected (e.g. arriving from a product page). */
  initialSelection?: string[]
  id?: string
}

class SceneBoundary extends Component<{ onError: () => void; children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  componentDidCatch() {
    this.props.onError()
  }
  render() {
    return this.state.failed ? null : this.props.children
  }
}

function useIsMobile() {
  const q = '(max-width: 767px)'
  const [m, setM] = useState(() => typeof window !== 'undefined' && !!window.matchMedia?.(q).matches)
  useEffect(() => {
    const mq = window.matchMedia?.(q)
    if (!mq) return
    const on = () => setM(mq.matches)
    mq.addEventListener?.('change', on)
    return () => mq.removeEventListener?.('change', on)
  }, [])
  return m
}

function Segmented<T extends string>(props: { label: string; value: T; options: { value: T; label: string }[]; onChange: (v: T) => void }) {
  return (
    <div role="group" aria-label={props.label} className="flex rounded-full border border-forest/10 bg-white/90 p-1 backdrop-blur">
      {props.options.map((o) => (
        <button
          key={o.value}
          type="button"
          aria-pressed={props.value === o.value}
          onClick={() => props.onChange(o.value)}
          className={`min-h-10 rounded-full px-4 text-sm font-semibold transition-colors duration-200 ${
            props.value === o.value ? 'bg-forest text-cream' : 'text-forest hover:bg-forest/5'
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}

function HotspotButton(props: { id: string; label: string; selected: boolean; onSelect: () => void }) {
  return (
    <div data-hotspot={props.id} className="absolute left-0 top-0 transition-opacity duration-300" style={{ opacity: 0, pointerEvents: 'none' }} aria-hidden="true" inert>
      <button
        type="button"
        onClick={props.onSelect}
        aria-pressed={props.selected}
        aria-label={props.label}
        className="group relative flex h-11 w-11 items-center justify-center rounded-full"
      >
        <span
          className={`absolute inset-1.5 rounded-full border transition-all duration-300 ${
            props.selected ? 'scale-110 border-2 border-sage bg-sage/45 shadow-[0_0_0_5px_rgba(165,179,154,0.3)]' : 'border-earth/60 bg-cream/40 group-hover:border-forest motion-safe:animate-pulse'
          }`}
        />
        <span className={`relative block h-3 w-3 rounded-full ring-2 ring-cream transition-colors duration-300 ${props.selected ? 'bg-forest' : 'bg-earth group-hover:bg-forest'}`} />
        <span
          className={`pointer-events-none absolute left-12 top-1/2 -translate-y-1/2 whitespace-nowrap rounded-full bg-deep px-3 py-1.5 text-xs font-semibold text-cream shadow-lg transition-opacity duration-200 ${
            'opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100'
          }`}
        >
          {props.label}
        </span>
      </button>
    </div>
  )
}

function IconButton(props: { label: string; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-label={props.label}
      title={props.label}
      onClick={props.onClick}
      className="flex h-11 w-11 items-center justify-center rounded-full border border-forest/15 bg-white text-forest shadow-sm transition-colors hover:bg-cream"
    >
      {props.children}
    </button>
  )
}

export function WellnessBodyExplorer(props: WellnessBodyExplorerProps) {
  const regions = props.regions ?? BODY_REGIONS
  const products = props.products ?? PRODUCTS_BY_SLUG
  const sources = props.modelSources ?? BODY_MODEL_SOURCES
  const navigate = useNavigate()
  const onViewProduct = props.onViewProduct ?? ((slug: string) => navigate(`/products/${slug}`))
  const onViewAll = props.onViewAll ?? ((slugs: string[]) => navigate(`/collection?items=${slugs.join(',')}`))
  const cart = useCartOptional()
  const onAddAll = props.showAddToCart === false ? undefined : props.onAddToCart ?? (cart ? cart.add : undefined)

  const landmarks = useMemo<Record<ModelId, Landmarks>>(() => {
    const pick = (id: ModelId) => {
      const s = sources[id]
      return s.kind === 'gltf' ? s.landmarks : computeLandmarks(BODY_DIMS[id])
    }
    return { female: pick('female'), male: pick('male') }
  }, [sources])

  const ex = useExplorerState({ regions, landmarks, defaultModel: props.defaultModel ?? 'female', initialSelection: props.initialSelection })
  const { mode, setMode, webgl } = useRenderMode(props.mode)
  const reducedMotion = useReducedMotion()
  const isMobile = useIsMobile()
  const stageRef = useRef<HTMLDivElement>(null)
  const hotspotLayer = useRef<HTMLDivElement>(null)
  const near = useNearViewport(stageRef)
  const [ready, setReady] = useState(false)

  const combined = useMemo(() => combineProducts(ex.selected, products), [ex.selected, products])
  const show3d = mode === '3d'

  const panelProps = {
    regions: ex.selected,
    hidden: ex.hiddenSelected,
    products: combined,
    onRemove: ex.remove,
    onClearAll: ex.clearAll,
    onViewProduct,
    onViewAll,
    onAddAll,
  }

  const lastRegion = ex.lastChange ? regions.find((r) => r.id === ex.lastChange!.id) : undefined
  const announcement = lastRegion
    ? `${lastRegion.label} ${ex.lastChange!.added ? 'added' : 'removed'}. ${ex.lastChange!.n} ${ex.lastChange!.n === 1 ? 'area' : 'areas'} selected.`
    : ''

  // Over the 3D stage the wheel always zooms the model, even when the pointer
  // is over a hotspot or control, instead of scrolling the page underneath.
  useEffect(() => {
    const stage = stageRef.current
    if (!stage || !show3d) return
    const onWheel = (e: WheelEvent) => {
      const canvas = stage.querySelector('canvas')
      if (!canvas || e.target === canvas) return
      e.preventDefault()
      canvas.dispatchEvent(
        new WheelEvent('wheel', {
          deltaX: e.deltaX, deltaY: e.deltaY, deltaZ: e.deltaZ, deltaMode: e.deltaMode,
          clientX: e.clientX, clientY: e.clientY, ctrlKey: e.ctrlKey, bubbles: true, cancelable: true,
        }),
      )
    }
    stage.addEventListener('wheel', onWheel, { passive: false })
    return () => stage.removeEventListener('wheel', onWheel)
  }, [show3d])

  // On phones the sheet covers the lower half: keep the selected spot visible above it.
  useEffect(() => {
    const added = ex.lastChange?.added ? ex.lastChange.id : null
    if (!isMobile || !added) return
    const t = window.setTimeout(() => {
      const el = stageRef.current?.querySelector(`[data-hotspot="${added}"]`)
      if (!el) return
      const top = el.getBoundingClientRect().top
      if (top > 90 && top < window.innerHeight - 140) return // already visible above the sheet
      window.scrollBy({ top: top - window.innerHeight * 0.3, behavior: reducedMotion ? 'auto' : 'smooth' })
    }, 420)
    return () => window.clearTimeout(t)
  }, [isMobile, ex.lastChange, ex.view, reducedMotion])

  return (
    <section id={props.id ?? 'explore'} aria-labelledby="explorer-title" className="scroll-mt-20 bg-[#EFE8DA] py-16 md:py-24" data-testid="wellness-body-explorer">
      <div className="container-gh">
        <div className="mb-8 flex flex-col gap-3 md:mb-10 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="eyebrow">Explore by body</p>
            <h2 id="explorer-title" className="mt-3 font-serif text-5xl font-medium leading-none text-deep md:text-6xl">
              Explore your wellbeing
            </h2>
          </div>
          <p className="max-w-md text-base leading-relaxed text-ink-soft">
            Rotate the body, tap a region, and discover the wellness category and Good Herb ritual that goes with it.
          </p>
        </div>

        {/* Region list: a column on large screens, a scrollable chip row below that. */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-[minmax(0,1fr)_340px] lg:grid-cols-[220px_minmax(0,1fr)_380px]">
          <nav aria-label="Body regions" className="min-w-0 md:col-span-2 lg:col-span-1">
            <ul className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-1 lg:mx-0 lg:flex-col lg:overflow-visible lg:px-0" data-testid="region-list">
              {ex.regionsForModel.map((r) => {
                const on = ex.isSelected(r.id)
                return (
                  <li key={r.id} className="shrink-0">
                    <button
                      type="button"
                      aria-pressed={on}
                      onClick={() => ex.toggle(r.id)}
                      className={`flex min-h-11 w-full items-center gap-3 whitespace-nowrap rounded-full border px-4 text-left text-sm font-semibold transition-colors duration-200 lg:rounded-2xl ${
                        on ? 'border-sage bg-sage/35 text-deep' : 'border-forest/12 bg-white text-forest hover:border-forest/40'
                      }`}
                    >
                      <span
                        className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full transition-colors ${on ? 'bg-forest text-cream' : 'border border-earth/70'}`}
                        aria-hidden="true"
                      >
                        {on && <Check size={11} strokeWidth={3} />}
                      </span>
                      {r.label}
                    </button>
                  </li>
                )
              })}
            </ul>
          </nav>

          <div
            ref={stageRef}
            className="relative h-[540px] overflow-hidden rounded-[28px] bg-stage md:h-[620px]"
            data-testid="explorer-stage"
            data-mode={mode}
            data-view={ex.view}
            data-model={ex.model}
          >
            <div className="pointer-events-none absolute inset-x-3 top-3 z-20 flex flex-wrap items-start justify-between gap-2 [&>*]:pointer-events-auto">
              <div className="pointer-events-none flex flex-wrap gap-2 [&>*]:pointer-events-auto">
                <Segmented label="Body model" value={ex.model} onChange={ex.setModel} options={[{ value: 'female', label: 'Female' }, { value: 'male', label: 'Male' }]} />
                <Segmented label="View" value={ex.view} onChange={ex.setView} options={[{ value: 'front', label: 'Front' }, { value: 'back', label: 'Back' }]} />
              </div>
              {webgl && (
                <button
                  type="button"
                  onClick={() => setMode(show3d ? '2d' : '3d')}
                  className="flex min-h-10 items-center gap-2 rounded-full border border-forest/10 bg-white/90 px-4 text-sm font-semibold text-forest"
                >
                  {show3d ? <Image size={16} aria-hidden="true" /> : <Box size={16} aria-hidden="true" />}
                  {show3d ? 'Simple view' : '3D view'}
                </button>
              )}
            </div>

            <div className={`absolute inset-0 ${show3d ? 'pt-16' : 'pt-16 md:pt-0'}`}>
              {show3d ? (
                <div className="relative h-full w-full">
                  {near && (
                    <SceneBoundary onError={() => setMode('2d')}>
                      <Suspense fallback={null}>
                        <BodyScene
                          model={ex.model}
                          sources={sources}
                          landmarks={landmarks}
                          regions={ex.regionsForModel}
                          highlighted={ex.highlighted}
                          command={ex.command}
                          reducedMotion={reducedMotion}
                          onPartClick={ex.toggleByPart}
                          onViewChange={ex.syncView}
                          onReady={() => setReady(true)}
                          hotspotLayer={hotspotLayer}
                        />
                      </Suspense>
                    </SceneBoundary>
                  )}
                  <div ref={hotspotLayer} className="pointer-events-none absolute inset-0 overflow-hidden" data-testid="hotspot-layer">
                    {ex.regionsForModel.map((r) => (
                      <HotspotButton key={r.id} id={r.id} label={r.label} selected={ex.isSelected(r.id)} onSelect={() => ex.toggle(r.id)} />
                    ))}
                  </div>
                </div>
              ) : (
                <div className="flex h-full items-center justify-center px-6 pb-16 pt-6 md:pt-16">
                  <BodySvg
                    model={ex.model}
                    view={ex.view}
                    regions={ex.regionsForModel}
                    selectedIds={ex.selectedIds}
                    highlighted={ex.highlighted}
                    zoom={ex.zoom2d}
                    onSelect={ex.toggle}
                    onPartClick={(part) => ex.toggleByPart(part, ex.view)}
                  />
                </div>
              )}
            </div>

            {show3d && !ready && (
              <div className="pointer-events-none absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 text-sm text-ink-muted" data-testid="explorer-loading">
                <span className="h-9 w-9 animate-spin rounded-full border-2 border-forest/20 border-t-forest" aria-hidden="true" />
                Loading 3D model…
              </div>
            )}

            <p className="pointer-events-none absolute bottom-5 left-5 z-20 hidden text-xs text-ink-muted sm:block">
              {show3d ? 'Drag to rotate 360° · Scroll or pinch to zoom' : 'Tap a point to explore'}
            </p>
            <div className="absolute bottom-4 right-4 z-20 flex flex-col gap-2">
              <IconButton label="Zoom in" onClick={() => ex.zoom(1)}><Plus size={18} aria-hidden="true" /></IconButton>
              <IconButton label="Zoom out" onClick={() => ex.zoom(-1)}><Minus size={18} aria-hidden="true" /></IconButton>
              <IconButton label="Reset view" onClick={ex.reset}><RotateCcw size={17} aria-hidden="true" /></IconButton>
            </div>
          </div>

          <div className="hidden md:block">
            <SelectionPanel {...panelProps} />
          </div>
        </div>

        <p className="sr-only" aria-live="polite" data-testid="explorer-announcer">
          {announcement}
        </p>
      </div>

      {isMobile && <SelectionSheet {...panelProps} />}
    </section>
  )
}

export default WellnessBodyExplorer
