import { useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { Color, type Group, type MeshStandardMaterial } from 'three'
import type { BodyPart } from '../types'
import type { HighlightMap } from '../selection'

export interface PartMaterial {
  part: BodyPart | null
  material: MeshStandardMaterial
  base: Color
}

const SAGE = new Color('#8FA584')
const GLOW = new Color('#C9D4BC')

/**
 * Animates highlight and visibility for one body model.
 * - Highlighted parts ease towards sage with a soft glow; strength comes from the highlight map
 *   (1 for a selected region, softer for whole-body), so several regions can glow at once.
 * - When something is selected, the rest of the body dims slightly so the region stands out.
 * - The whole model fades in or out when it becomes active or inactive.
 * Renders on demand: it only requests frames until everything has settled.
 */
export function usePartAnimator(opts: {
  group: React.RefObject<Group | null>
  materials: PartMaterial[]
  highlighted: HighlightMap
  active: boolean
  reducedMotion: boolean
}) {
  const invalidate = useThree((s) => s.invalidate)
  const state = useRef({ opacity: opts.active ? 1 : 0, mix: new Map<MeshStandardMaterial, number>() })
  const tmp = useRef(new Color())

  useFrame((_, delta) => {
    const { materials, highlighted, active, reducedMotion, group } = opts
    const k = reducedMotion ? 1 : 1 - Math.exp(-delta * 9)
    let moving = false

    const s = state.current
    const targetOpacity = active ? 1 : 0
    s.opacity += (targetOpacity - s.opacity) * k
    if (Math.abs(targetOpacity - s.opacity) < 0.003) s.opacity = targetOpacity
    else moving = true
    if (group.current) {
      group.current.visible = s.opacity > 0.01
      group.current.position.y = (1 - s.opacity) * -0.04
    }

    const anySelected = highlighted !== null
    for (const m of materials) {
      const strength = m.part !== null && highlighted ? highlighted.get(m.part) ?? 0 : 0
      const target = strength > 0 ? strength : anySelected ? -1 : 0
      const cur = s.mix.get(m.material) ?? 0
      let next = cur + (target - cur) * k
      if (Math.abs(target - next) < 0.003) next = target
      else moving = true
      s.mix.set(m.material, next)

      const c = tmp.current.copy(m.base)
      if (next > 0) c.lerp(SAGE, 0.78 * next)
      else if (next < 0) c.multiplyScalar(1 + 0.1 * next)
      m.material.color.copy(c)
      m.material.emissive.copy(GLOW)
      m.material.emissiveIntensity = Math.max(0, next) * 0.3
      m.material.opacity = s.opacity
      m.material.transparent = s.opacity < 0.999
      m.material.depthWrite = s.opacity > 0.5
    }
    if (moving) invalidate()
  })
}
