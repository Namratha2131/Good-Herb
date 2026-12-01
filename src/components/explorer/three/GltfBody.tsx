import { useMemo, useRef } from 'react'
import { useGLTF } from '@react-three/drei'
import type { ThreeEvent } from '@react-three/fiber'
import { Color, type Group, type Mesh, MeshStandardMaterial } from 'three'
import { clone as cloneSkinned } from 'three/examples/jsm/utils/SkeletonUtils.js'
import type { BodyPart } from '../types'
import type { HighlightMap } from '../selection'
import { usePartAnimator, type PartMaterial } from './usePartAnimator'

const DRACO_PATH = `${import.meta.env.BASE_URL}draco/`

/**
 * Renders a licensed GLB/GLTF body model. Meshes listed in `partMeshes`
 * highlight with their body part; everything else follows "whole body".
 */
export function GltfBody(props: {
  url: string
  scale?: number
  partMeshes: Partial<Record<BodyPart, string[]>>
  active: boolean
  highlighted: HighlightMap
  reducedMotion: boolean
  onPartClick?: (part: BodyPart) => void
}) {
  const gltf = useGLTF(props.url, DRACO_PATH)
  const group = useRef<Group>(null)

  const { scene, materials } = useMemo(() => {
    const scene = cloneSkinned(gltf.scene) as Group
    const meshToPart = new Map<string, BodyPart>()
    for (const [part, names] of Object.entries(props.partMeshes) as [BodyPart, string[]][]) {
      names.forEach((n) => meshToPart.set(n, part))
    }
    const materials: PartMaterial[] = []
    scene.traverse((o) => {
      const mesh = o as Mesh
      if (!mesh.isMesh) return
      const part = meshToPart.get(mesh.name) ?? null
      const src = Array.isArray(mesh.material) ? mesh.material[0] : mesh.material
      const material =
        src instanceof MeshStandardMaterial
          ? src.clone()
          : new MeshStandardMaterial({ color: (src as { color?: Color }).color ?? new Color('#D7C4AA') })
      mesh.material = material
      mesh.userData.part = part
      materials.push({ part, material, base: material.color.clone() })
    })
    return { scene, materials }
  }, [gltf.scene, props.partMeshes])

  usePartAnimator({ group, materials, highlighted: props.highlighted, active: props.active, reducedMotion: props.reducedMotion })

  const onClick = (e: ThreeEvent<MouseEvent>) => {
    if (!props.active || e.delta > 6) return
    const part = (e.object.userData.part as BodyPart | null) ?? null
    if (!part) return
    e.stopPropagation()
    props.onPartClick?.(part)
  }

  return (
    <group ref={group} scale={props.scale ?? 1} onClick={onClick}>
      <primitive object={scene} />
    </group>
  )
}
