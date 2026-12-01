import { useMemo, useRef } from 'react'
import type { ThreeEvent } from '@react-three/fiber'
import {
  CapsuleGeometry,
  CatmullRomCurve3,
  Color,
  CylinderGeometry,
  type BufferGeometry,
  type Group,
  LatheGeometry,
  MeshStandardMaterial,
  Quaternion,
  SphereGeometry,
  TubeGeometry,
  Vector2,
  Vector3,
} from 'three'
import {
  armSegments,
  type BodyDims,
  legSegments,
  profileBand,
  torsoFrontZ,
} from '../bodyProportions'
import type { BodyPart, Vec3 } from '../types'
import type { HighlightMap } from '../selection'
import { usePartAnimator, type PartMaterial } from './usePartAnimator'

const WEAR = '#183F32'

interface PieceSpec {
  part: BodyPart
  geometry: BufferGeometry
  position?: Vec3
  quaternion?: Quaternion
  scale?: Vec3
  rotation?: Vec3
  color: 'skin' | 'wear' | 'hair' | 'spine'
}

const UP = new Vector3(0, 1, 0)

function capsuleBetween(a: Vec3, b: Vec3, r: number) {
  const va = new Vector3(...a)
  const vb = new Vector3(...b)
  const dir = vb.clone().sub(va)
  const len = dir.length()
  const geometry = new CapsuleGeometry(r, Math.max(0.001, len - r * 0.6), 8, 48)
  const quaternion = new Quaternion().setFromUnitVectors(UP, dir.normalize())
  const mid = va.add(vb).multiplyScalar(0.5)
  return { geometry, position: [mid.x, mid.y, mid.z] as Vec3, quaternion }
}

/**
 * A limb with a muscular, tapered outline (biceps, forearm, quad, calf)
 * and rounded ends, running from point a to point b.
 * `shape` lists [t, radius multiplier] pairs along the limb, t from 0 to 1.
 */
function taperedLimb(a: Vec3, b: Vec3, r: number, shape: [number, number][]) {
  const va = new Vector3(...a)
  const dir = new Vector3(...b).sub(va)
  const len = dir.length()
  const pts: Vector2[] = []
  const r0 = shape[0][1] * r
  const r1 = shape[shape.length - 1][1] * r
  for (let i = 0; i <= 6; i++) {
    const th = (i / 6) * (Math.PI / 2)
    pts.push(new Vector2(Math.max(0.0001, r0 * Math.sin(th)), -r0 * 0.75 * Math.cos(th)))
  }
  for (const [t, m] of shape) pts.push(new Vector2(m * r, t * len))
  for (let i = 6; i >= 0; i--) {
    const th = (i / 6) * (Math.PI / 2)
    pts.push(new Vector2(Math.max(0.0001, r1 * Math.sin(th)), len + r1 * 0.75 * Math.cos(th)))
  }
  const geometry = new LatheGeometry(pts, 40)
  const quaternion = new Quaternion().setFromUnitVectors(UP, dir.normalize())
  return { geometry, position: [va.x, va.y, va.z] as Vec3, quaternion }
}

const UPPER_ARM: [number, number][] = [[0, 0.95], [0.18, 1.08], [0.45, 1.06], [0.75, 0.9], [1, 0.78]]
const FOREARM: [number, number][] = [[0, 0.95], [0.22, 1.1], [0.5, 0.95], [1, 0.66]]
const THIGH: [number, number][] = [[0, 1.02], [0.18, 1.1], [0.5, 1.0], [0.8, 0.82], [1, 0.66]]
const SHIN: [number, number][] = [[0, 0.86], [0.2, 1.1], [0.38, 1.08], [0.7, 0.78], [1, 0.56]]

function lathe(points: [number, number][], closeBottom: boolean, closeTop: boolean) {
  const pts = points.map(([r, y]) => new Vector2(r, y))
  if (closeBottom) pts.unshift(new Vector2(0.0001, points[0][1] - 0.01))
  if (closeTop) pts.push(new Vector2(0.0001, points[points.length - 1][1] + 0.005))
  return new LatheGeometry(pts, 56)
}

/** Builds every piece of an athletic body from its proportions. */
function buildPieces(d: BodyDims): PieceSpec[] {
  const pieces: PieceSpec[] = []
  const zScale: Vec3 = [1, 1, d.depth]
  const female = Boolean(d.bust)

  // Torso in three bands so each can highlight on its own.
  pieces.push({ part: 'pelvis', geometry: lathe(profileBand(d.torsoProfile, d.pelvis[0], d.pelvis[1]), true, false), scale: zScale, color: 'wear' })
  pieces.push({ part: 'abdomen', geometry: lathe(profileBand(d.torsoProfile, d.abdomen[0], d.abdomen[1]), false, false), scale: zScale, color: 'skin' })
  pieces.push({ part: 'chest', geometry: lathe(profileBand(d.torsoProfile, d.chest[0], d.chest[1], 14), false, true), scale: zScale, color: female ? 'wear' : 'skin' })

  if (d.bust) {
    for (const side of [1, -1] as const) {
      pieces.push({
        part: 'chest',
        geometry: new SphereGeometry(d.bust.r, 32, 24),
        position: [side * d.bust.x, d.bust.y, torsoFrontZ(d, d.bust.y) - d.bust.r * 0.35],
        scale: [1, 0.88, 0.72],
        color: 'wear',
      })
    }
  }

  // Spine ridge along the back, visible from behind.
  const spinePts: Vector3[] = []
  for (let y = d.pelvis[1] - 0.02; y <= d.chest[1] - 0.07; y += 0.03) {
    spinePts.push(new Vector3(0, y, -torsoFrontZ(d, y) + 0.004))
  }
  pieces.push({ part: 'spine', geometry: new TubeGeometry(new CatmullRomCurve3(spinePts), 32, 0.009, 10, false), color: 'spine' })

  // Neck and head.
  const neckH = d.neck.y1 - d.neck.y0
  pieces.push({ part: 'neck', geometry: new CylinderGeometry(d.neck.r, d.neck.r * 1.12, neckH, 32), position: [0, d.neck.y0 + neckH / 2, -0.005], color: 'skin' })
  pieces.push({ part: 'head', geometry: new SphereGeometry(1, 48, 32), position: [0, d.head.y, 0], scale: d.head.r, color: 'skin' })

  // Hair: a cap over the crown and back of the head (plus a bun for the female model).
  const [rx, ry, rz] = d.head.r
  pieces.push({
    part: 'hair',
    geometry: new SphereGeometry(1, 48, 24, 0, Math.PI * 2, 0, female ? 1.5 : 1.18),
    position: [0, d.head.y + 0.004, -0.006],
    scale: [rx * 1.06, ry * 1.05, rz * 1.07],
    rotation: [-0.42, 0, 0],
    color: 'hair',
  })
  if (d.hairBun) {
    pieces.push({ part: 'hair', geometry: new SphereGeometry(0.046, 24, 16), position: [0, d.head.y + 0.03, -(rz + 0.03)], color: 'hair' })
  }

  // Arms.
  for (const side of [1, -1] as const) {
    pieces.push({ part: 'upperArms', geometry: new SphereGeometry(d.shoulder.r, 32, 24), position: [side * d.shoulder.x, d.shoulder.y, 0], scale: [1, 0.95, 0.85], color: 'skin' })
    const arm = armSegments(d, side)
    pieces.push({ part: 'upperArms', ...taperedLimb(arm.upper.start, arm.upper.end, arm.upper.r, UPPER_ARM), color: 'skin' })
    pieces.push({ part: 'forearms', ...taperedLimb(arm.fore.start, arm.fore.end, arm.fore.r, FOREARM), color: 'skin' })
    pieces.push({ part: 'hands', geometry: new SphereGeometry(1, 24, 16), position: arm.handCenter, scale: d.hand.r, color: 'skin' })

    // Legs.
    const leg = legSegments(d, side)
    pieces.push({ part: 'thighs', ...taperedLimb(leg.thigh.start, leg.thigh.end, leg.thigh.r, THIGH), color: 'skin' })
    // Shorts over the top of the thighs.
    pieces.push({ part: 'pelvis', ...capsuleBetween([side * d.hipX, d.thigh.top + 0.02, 0], [side * d.hipX, d.thigh.top - 0.13, 0], d.thigh.r * 1.2), color: 'wear' })
    pieces.push({ part: 'knees', geometry: new SphereGeometry(d.knee.r, 28, 20), position: leg.knee, scale: [1.05, 1.15, 0.9], color: 'skin' })
    pieces.push({ part: 'shins', ...taperedLimb(leg.shin.start, leg.shin.end, leg.shin.r, SHIN), color: 'skin' })
    pieces.push({
      part: 'feet',
      ...capsuleBetween([side * d.hipX, d.foot.r, -0.035], [side * d.hipX * 1.05, d.foot.r * 0.8, d.foot.length - 0.06], d.foot.r),
      color: 'skin',
    })
  }
  return pieces
}

export function ProceduralBody(props: {
  dims: BodyDims
  active: boolean
  highlighted: HighlightMap
  reducedMotion: boolean
  onPartClick?: (part: BodyPart) => void
}) {
  const group = useRef<Group>(null)
  const pieces = useMemo(() => buildPieces(props.dims), [props.dims])

  const materials: (PartMaterial & { key: string })[] = useMemo(() => {
    const colors = {
      skin: props.dims.skin,
      wear: WEAR,
      hair: props.dims.hair,
      spine: new Color(props.dims.skin).multiplyScalar(0.9).getStyle(),
    }
    // One material per part and colour, so parts highlight independently.
    const byKey = new Map<string, PartMaterial & { key: string }>()
    for (const p of pieces) {
      const key = `${p.part}:${p.color}`
      if (!byKey.has(key)) {
        const base = new Color(colors[p.color])
        const material = new MeshStandardMaterial({
          color: base.clone(),
          roughness: p.color === 'wear' ? 0.82 : p.color === 'hair' ? 0.9 : 0.58,
          metalness: 0,
        })
        byKey.set(key, { key, part: p.part, material, base })
      }
    }
    return [...byKey.values()]
  }, [pieces, props.dims])

  usePartAnimator({
    group,
    materials,
    highlighted: props.highlighted,
    active: props.active,
    reducedMotion: props.reducedMotion,
  })

  const matFor = (p: PieceSpec) => materials.find((m) => m.key === `${p.part}:${p.color}`)!.material

  const onClick = (e: ThreeEvent<MouseEvent>, part: BodyPart) => {
    if (!props.active || e.delta > 6) return
    e.stopPropagation()
    props.onPartClick?.(part)
  }

  return (
    <group ref={group} name={props.dims.bust ? 'body-female' : 'body-male'}>
      {pieces.map((p, i) => (
        <mesh
          key={i}
          name={`part:${p.part}`}
          userData={{ part: p.part }}
          geometry={p.geometry}
          material={matFor(p)}
          position={p.position}
          quaternion={p.quaternion}
          rotation={p.quaternion ? undefined : p.rotation}
          scale={p.scale}
          onClick={(e) => onClick(e, p.part)}
          onPointerOver={(e) => {
            if (!props.active) return
            e.stopPropagation()
            document.body.style.cursor = 'pointer'
          }}
          onPointerOut={() => {
            document.body.style.cursor = ''
          }}
        />
      ))}
    </group>
  )
}
