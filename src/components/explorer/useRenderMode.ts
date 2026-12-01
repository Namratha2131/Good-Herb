import { useEffect, useState } from 'react'

export type RenderMode = '3d' | '2d'

export function detectWebGL(): boolean {
  if (typeof document === 'undefined') return false
  try {
    const c = document.createElement('canvas')
    return Boolean(c.getContext('webgl2') || c.getContext('webgl'))
  } catch {
    return false
  }
}

interface NavigatorHints {
  deviceMemory?: number
  connection?: { saveData?: boolean }
}

/**
 * Picks the 3D explorer or the light SVG fallback.
 *
 * SVG is used when WebGL is missing, on phones (narrow screens), when the
 * browser asks to save data, or on devices reporting 2 GB of memory or less.
 * People can switch either way with the view toggle, unless WebGL is missing.
 * `?explorer=3d` or `?explorer=2d` in the URL forces a mode (handy for testing).
 */
export function chooseInitialMode(webgl: boolean): RenderMode {
  if (!webgl) return '2d'
  if (typeof window === 'undefined') return '2d'
  const forced = new URLSearchParams(window.location.search).get('explorer')
  if (forced === '2d' || forced === '3d') return forced
  const nav = navigator as Navigator & NavigatorHints
  if (nav.connection?.saveData) return '2d'
  if (typeof nav.deviceMemory === 'number' && nav.deviceMemory <= 2) return '2d'
  if (window.matchMedia?.('(max-width: 767px)').matches) return '2d'
  return '3d'
}

export function useRenderMode(forced?: RenderMode) {
  const [webgl] = useState(detectWebGL)
  const [mode, setMode] = useState<RenderMode>(() =>
    forced ?? chooseInitialMode(webgl),
  )
  useEffect(() => {
    if (forced) setMode(forced)
  }, [forced])
  return {
    mode: webgl ? mode : '2d',
    setMode: (m: RenderMode) => setMode(webgl ? m : '2d'),
    webgl,
  } as const
}

export function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(
    () => typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches,
  )
  useEffect(() => {
    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)')
    if (!mq) return
    const on = () => setReduced(mq.matches)
    mq.addEventListener?.('change', on)
    return () => mq.removeEventListener?.('change', on)
  }, [])
  return reduced
}

/** True once the element has come within `margin` of the viewport (for lazy loading). */
export function useNearViewport<T extends Element>(ref: React.RefObject<T | null>, margin = '300px') {
  const [near, setNear] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el || near) return
    if (typeof IntersectionObserver === 'undefined') {
      setNear(true)
      return
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) setNear(true)
      },
      { rootMargin: margin },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [ref, margin, near])
  return near
}
