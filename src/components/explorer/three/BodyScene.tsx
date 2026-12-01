import { Suspense, useEffect, useMemo, useRef } from 'react'
import { Canvas } from '@react-three/fiber'
import { CameraControls, ContactShadows, Environment, Lightformer } from '@react-three/drei'
import CameraControlsImpl from 'camera-controls'
import { BODY_DIMS, MODEL_HEIGHT } from '../bodyProportions'
import type { BodyPart, BodyRegion, Landmarks, ModelId, ViewSide } from '../types'
import type { CameraCommand } from '../useExplorerState'
import type { BodyModelSource } from '../../../config/bodyModels'
import { ProceduralBody } from './ProceduralBody'
import { GltfBody } from './GltfBody'
import { HotspotProjector } from './HotspotProjector'
import type { HighlightMap } from '../selection'
import type { Landmark } from '../types'

const DIST = 4.35

function homeLookAt(model: ModelId, side: ViewSide) {
  const ty = MODEL_HEIGHT[model] * 0.535
  const z = side === 'front' ? DIST : -DIST
  return [0, ty + 0.08, z, 0, ty, 0] as const
}

export interface BodySceneProps {
  model: ModelId
  sources: Record<ModelId, BodyModelSource>
  landmarks: Record<ModelId, Landmarks>
  regions: BodyRegion[]
  highlighted: HighlightMap
  command: CameraCommand | null
  reducedMotion: boolean
  onPartClick: (part: BodyPart, side: ViewSide) => void
  onViewChange: (side: ViewSide) => void
  onReady?: () => void
  /** DOM layer holding the hotspot buttons, positioned by the scene. */
  hotspotLayer: React.RefObject<HTMLDivElement | null>
}

function SceneContents(props: BodySceneProps) {
  const controls = useRef<CameraControlsImpl>(null)
  const side = useRef<ViewSide>('front')
  const smooth = !props.reducedMotion

  // Restrict gestures: rotate (drag) and zoom (wheel / pinch) only, no panning.
  useEffect(() => {
    const c = controls.current
    if (!c) return
    const A = CameraControlsImpl.ACTION
    c.mouseButtons.right = A.NONE
    c.mouseButtons.middle = A.NONE
    c.mouseButtons.wheel = A.DOLLY
    c.touches.one = A.TOUCH_ROTATE
    c.touches.two = A.TOUCH_DOLLY
    c.touches.three = A.NONE
    c.setLookAt(...homeLookAt(props.model, 'front'), false)
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  // Re-centre on the new model's height when switching models, keeping the current side.
  const firstModel = useRef(true)
  useEffect(() => {
    if (firstModel.current) {
      firstModel.current = false
      return
    }
    controls.current?.setLookAt(...homeLookAt(props.model, side.current), smooth)
  }, [props.model]) // eslint-disable-line react-hooks/exhaustive-deps

  // Act on camera commands from the UI (view, focus, zoom, reset).
  useEffect(() => {
    const c = controls.current
    const cmd = props.command
    if (!c || !cmd) return
    switch (cmd.type) {
      case 'reset':
        c.setLookAt(...homeLookAt(props.model, 'front'), smooth)
        break
      case 'view':
        c.setLookAt(...homeLookAt(props.model, cmd.view), smooth)
        break
      case 'zoom':
        c.dolly(cmd.delta, smooth)
        break
      case 'focus': {
        if (cmd.wide) {
          const [, , z] = homeLookAt(props.model, side.current)
          const ty = MODEL_HEIGHT[props.model] * 0.535
          c.setLookAt(0, ty + 0.08, z * 0.95, 0, ty, 0, smooth)
          break
        }
        const [px, py, pz] = cmd.landmark.position
        const [nx, ny, nz] = cmd.landmark.normal
        let hx = nx
        let hz = nz
        const h = Math.hypot(hx, hz)
        if (h < 0.2) {
          hx = 0
          hz = side.current === 'front' ? 1 : -1
        } else {
          hx /= h
          hz /= h
        }
        // Close enough to feature the region, far enough to keep other selectable areas in view.
        const d = 3.0
        // Keep the head in frame for crown/face points instead of centring on the very top.
        const ty = Math.min(py, MODEL_HEIGHT[props.model] * 0.86)
        c.setLookAt(px * 0.6 + hx * d, ty + 0.08 + Math.max(0, ny) * 0.2, pz * 0.5 + hz * d, px * 0.6, ty, pz * 0.5, smooth)
        break
      }
    }
  }, [props.command]) // eslint-disable-line react-hooks/exhaustive-deps

  const checkSide = () => {
    const c = controls.current
    if (!c) return
    const s: ViewSide = Math.cos(c.azimuthAngle) >= 0 ? 'front' : 'back'
    if (s !== side.current) {
      side.current = s
      props.onViewChange(s)
    }
  }

  const active = props.landmarks[props.model]
  const hotspotLandmarks = useMemo(() => {
    const out: Record<string, Landmark> = {}
    for (const r of props.regions) out[r.id] = active[r.landmark]
    return out
  }, [props.regions, active])

  return (
    <>
      <hemisphereLight args={['#FFF8EC', '#CBBDA4', 0.75]} />
      <directionalLight position={[2.5, 4, 3]} intensity={1.55} color="#FFF4E4" />
      <directionalLight position={[-3, 3, -3]} intensity={1.1} color="#FFE3C2" />
      <directionalLight position={[-3, 1.5, 2.5]} intensity={0.35} />
      <Environment resolution={64} frames={1}>
        <Lightformer intensity={1.1} position={[0, 4, 4]} scale={[6, 3, 1]} />
        <Lightformer intensity={0.6} position={[-4, 2, -2]} rotation-y={Math.PI / 2} scale={[4, 2, 1]} color="#FFE7C9" />
      </Environment>

      {(['female', 'male'] as ModelId[]).map((id) => {
        const src = props.sources[id]
        const shared = {
          active: id === props.model,
          highlighted: id === props.model ? props.highlighted : null,
          reducedMotion: props.reducedMotion,
          onPartClick: (part: BodyPart) => props.onPartClick(part, side.current),
        }
        return src.kind === 'gltf' ? (
          <Suspense key={id} fallback={null}>
            <GltfBody url={src.url} scale={src.scale} partMeshes={src.partMeshes} {...shared} />
          </Suspense>
        ) : (
          <ProceduralBody key={id} dims={BODY_DIMS[id]} {...shared} />
        )
      })}

      <HotspotProjector layer={props.hotspotLayer} landmarks={hotspotLandmarks} />

      <ContactShadows position={[0, 0.001, 0]} opacity={0.32} scale={2.2} blur={2.6} far={1.4} resolution={256} frames={1} color="#3B2F22" />

      <CameraControls
        ref={controls}
        makeDefault
        minDistance={1.3}
        maxDistance={6.5}
        minPolarAngle={0.35}
        maxPolarAngle={1.72}
        smoothTime={props.reducedMotion ? 0 : 0.42}
        draggingSmoothTime={0.12}
        azimuthRotateSpeed={0.9}
        onChange={checkSide}
        onRest={checkSide}
      />
    </>
  )
}

export default function BodyScene(props: BodySceneProps) {
  return (
    <Canvas
      frameloop="demand"
      dpr={[1, 1.75]}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      camera={{ fov: 30, near: 0.1, far: 40, position: [0, 1.0, DIST] }}
      onCreated={() => props.onReady?.()}
      aria-hidden="true"
      data-testid="body-canvas"
    >
      <SceneContents {...props} />
    </Canvas>
  )
}
