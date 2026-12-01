import { useCallback, useMemo, useRef, useState } from 'react'
import { landmarkVisibleOn } from './bodyProportions'
import {
  activeRegions,
  highlightFor,
  inactiveRegions,
  removeFromSelection,
  type Selection,
  toggleSelection,
} from './selection'
import type { BodyPart, BodyRegion, Landmark, Landmarks, ModelId, ViewSide } from './types'

export type CameraAction =
  | { type: 'reset' }
  | { type: 'view'; view: ViewSide }
  | { type: 'zoom'; delta: number }
  | { type: 'focus'; landmark: Landmark; wide: boolean }

export type CameraCommand = { id: number } & CameraAction

/** All explorer state, shared by the 3D scene, the SVG fallback and the panel. */
export function useExplorerState(opts: {
  regions: BodyRegion[]
  landmarks: Record<ModelId, Landmarks>
  defaultModel: ModelId
  initialSelection?: string[]
}) {
  const [model, setModelState] = useState<ModelId>(opts.defaultModel)
  const [view, setViewState] = useState<ViewSide>('front')
  /** Selected region ids, in the order they were picked. Kept across views and models. */
  const [selectedIds, setSelectedIds] = useState<Selection>(() => new Set(opts.initialSelection ?? []))
  /** The most recent change, for the screen-reader announcement and mobile scrolling. */
  const [lastChange, setLastChange] = useState<{ id: string; added: boolean; n: number } | null>(null)
  const [command, setCommand] = useState<CameraCommand | null>(null)
  const [zoom2d, setZoom2d] = useState(1)
  const nextId = useRef(1)

  const send = useCallback((c: CameraAction) => {
    setCommand({ ...c, id: nextId.current++ })
  }, [])

  const regionsForModel = useMemo(
    () => opts.regions.filter((r) => r.models.includes(model)),
    [opts.regions, model],
  )

  const selected = useMemo(() => activeRegions(selectedIds, opts.regions, model), [selectedIds, opts.regions, model])
  const hiddenSelected = useMemo(() => inactiveRegions(selectedIds, opts.regions, model), [selectedIds, opts.regions, model])
  const highlighted = useMemo(() => highlightFor(selected), [selected])

  const sideOf = useCallback(
    (r: BodyRegion): ViewSide => {
      const lm = opts.landmarks[model][r.landmark]
      return landmarkVisibleOn(lm.normal, view) ? view : view === 'front' ? 'back' : 'front'
    },
    [opts.landmarks, model, view],
  )

  /** Adds a region if it isn't selected, removes it if it is. Never touches other selections. */
  const toggle = useCallback(
    (id: string) => {
      const region = opts.regions.find((r) => r.id === id)
      if (!region || !region.models.includes(model)) return
      const adding = !selectedIds.has(id)
      const next = toggleSelection(selectedIds, id)
      setSelectedIds(next)
      setLastChange({ id, added: adding, n: activeRegions(next, opts.regions, model).length })
      if (!adding) return

      // Camera: the first pick zooms in on it; later picks show the whole body from
      // that region's side, so every highlighted area stays in view.
      const side = sideOf(region)
      if (side !== view) setViewState(side)
      const othersActive = selected.length > 0
      if (!othersActive && region.highlight !== 'all') {
        send({ type: 'focus', landmark: opts.landmarks[model][region.landmark], wide: false })
      } else {
        send({ type: 'view', view: side })
      }
    },
    [opts.regions, opts.landmarks, model, view, selectedIds, selected.length, sideOf, send],
  )

  const remove = useCallback(
    (id: string) => {
      if (!selectedIds.has(id)) return
      const next = removeFromSelection(selectedIds, id)
      setSelectedIds(next)
      setLastChange({ id, added: false, n: activeRegions(next, opts.regions, model).length })
    },
    [selectedIds, opts.regions, model],
  )

  const clearAll = useCallback(() => {
    setSelectedIds(new Set())
    setLastChange(null)
  }, [])

  /** Switching models keeps every selection; ones that don't apply wait until you switch back. */
  const setModel = useCallback((m: ModelId) => setModelState(m), [])

  const setView = useCallback(
    (v: ViewSide) => {
      setViewState(v)
      send({ type: 'view', view: v })
    },
    [send],
  )

  /** Resets the camera only. Selections are cleared with Clear all or by removing them. */
  const reset = useCallback(() => {
    setViewState('front')
    setZoom2d(1)
    send({ type: 'reset' })
  }, [send])

  const zoom = useCallback(
    (dir: 1 | -1) => {
      setZoom2d((z) => Math.min(1.8, Math.max(1, +(z + dir * 0.2).toFixed(2))))
      send({ type: 'zoom', delta: dir * 0.6 })
    },
    [send],
  )

  /** Clicking the body itself toggles the region for that part, preferring one on the visible side. */
  const toggleByPart = useCallback(
    (part: BodyPart, side: ViewSide) => {
      const candidates = regionsForModel.filter((r) => r.highlight !== 'all' && r.highlight.includes(part))
      const pick =
        candidates.find((r) => landmarkVisibleOn(opts.landmarks[model][r.landmark].normal, side)) ?? candidates[0]
      if (pick) toggle(pick.id)
    },
    [regionsForModel, opts.landmarks, model, toggle],
  )

  return {
    model, setModel,
    view, setView,
    /** Updates the side shown without moving the camera (the user rotated it). */
    syncView: setViewState,
    selectedIds, selected, hiddenSelected, lastChange,
    toggle, remove, clearAll, toggleByPart,
    isSelected: (id: string) => selectedIds.has(id),
    highlighted, regionsForModel,
    command, reset, zoom, zoom2d,
  }
}

export type ExplorerState = ReturnType<typeof useExplorerState>
