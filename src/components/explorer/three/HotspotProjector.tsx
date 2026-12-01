import { useEffect } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { Vector3 } from 'three'
import type { Landmark } from '../types'

const p = new Vector3()
const n = new Vector3()
const toCam = new Vector3()

/**
 * Positions the hotspot buttons (plain DOM, outside the canvas) over their
 * landmarks each rendered frame, and hides any that face away from the camera.
 * One overlay, no extra React roots, and it only runs when the scene renders.
 */
export function HotspotProjector(props: {
  layer: React.RefObject<HTMLDivElement | null>
  landmarks: Record<string, Landmark>
}) {
  const invalidate = useThree((s) => s.invalidate)
  useEffect(() => {
    invalidate()
  }, [props.landmarks, invalidate])

  useFrame(({ camera, size }) => {
    const layer = props.layer.current
    if (!layer) return
    for (const el of Array.from(layer.children) as HTMLElement[]) {
      const id = el.dataset.hotspot
      const lm = id ? props.landmarks[id] : undefined
      if (!lm) continue
      p.set(...lm.position)
      n.set(...lm.normal).normalize()
      toCam.copy(camera.position).sub(p).normalize()
      const facing = toCam.dot(n) > 0.12
      p.project(camera)
      const onScreen = p.z < 1 && Math.abs(p.x) < 0.94 && Math.abs(p.y) < 0.92
      const show = facing && onScreen
      const x = ((p.x + 1) / 2) * size.width
      const y = ((1 - p.y) / 2) * size.height
      el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, -50%)`
      if (el.dataset.shown !== String(show)) {
        el.dataset.shown = String(show)
        el.style.opacity = show ? '1' : '0'
        el.style.pointerEvents = show ? 'auto' : 'none'
        el.toggleAttribute('inert', !show)
        el.setAttribute('aria-hidden', show ? 'false' : 'true')
      }
    }
  })
  return null
}
