import { AnimatePresence, motion } from 'framer-motion'
import {
  armSegments,
  BODY_DIMS,
  computeLandmarks,
  landmarkVisibleOn,
  legSegments,
  profileBand,
} from '../bodyProportions'
import type { BodyPart, BodyRegion, ModelId, Vec3, ViewSide } from '../types'
import type { HighlightMap, Selection } from '../selection'

const VB = { x: -0.45, y: -1.82, w: 0.9, h: 1.86 }
const SKIN = '#E8DCCB'
const WEAR = '#183F32'
const HAIR = '#3A2D24'
const LINE = '#C9BDA5'
const SAGE = '#A5B39A'
const SAGE_SOFT = '#CDD5C4'

function capsuleRect(a: Vec3, b: Vec3, r: number, flip: number) {
  const sx = a[0] * flip
  const sy = -a[1]
  const dx = b[0] * flip - sx
  const dy = -b[1] - sy
  const len = Math.hypot(dx, dy)
  const deg = (Math.atan2(-dx, dy) * 180) / Math.PI
  return { x: -r, y: -r * 0.4, width: 2 * r, height: len + r * 0.8, rx: r, transform: `translate(${sx} ${sy}) rotate(${deg})` }
}

function bandPath(points: [number, number][]) {
  const right = points.map(([r, y]) => `${r},${-y}`)
  const left = [...points].reverse().map(([r, y]) => `${-r},${-y}`)
  return `M${right.join(' L')} L${left.join(' L')} Z`
}

export function BodySvg(props: {
  model: ModelId
  view: ViewSide
  regions: BodyRegion[]
  selectedIds: Selection
  highlighted: HighlightMap
  zoom: number
  onSelect: (id: string) => void
  onPartClick: (part: BodyPart) => void
}) {
  const d = BODY_DIMS[props.model]
  const lms = computeLandmarks(d)
  const back = props.view === 'back'
  const flip = back ? -1 : 1
  const any = props.highlighted !== null

  const fill = (part: BodyPart, base: string) => {
    const strength = props.highlighted?.get(part) ?? 0
    if (strength >= 1) return SAGE
    if (strength > 0) return SAGE_SOFT
    return any ? (base === SKIN ? '#E1D6C4' : base) : base
  }
  const shape = (part: BodyPart, base: string) => ({
    fill: fill(part, base),
    stroke: LINE,
    strokeWidth: 0.003,
    onClick: () => props.onPartClick(part),
    style: { cursor: 'pointer', transition: 'fill 300ms cubic-bezier(0.22,1,0.36,1)' },
    'data-part': part,
  })

  const [rx, ry] = d.head.r
  const sides = [1, -1] as const

  return (
    <div className="relative mx-auto h-full" style={{ aspectRatio: `${VB.w} / ${VB.h}` }}>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={`${props.model}-${props.view}`}
          className="absolute inset-0"
          initial={{ opacity: 0, rotateY: 70 }}
          animate={{ opacity: 1, rotateY: 0, scale: props.zoom }}
          exit={{ opacity: 0, rotateY: -70 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          style={{ transformOrigin: '50% 40%' }}
        >
          <svg
            viewBox={`${VB.x} ${VB.y} ${VB.w} ${VB.h}`}
            className="h-full w-full"
            role="img"
            aria-label={`Illustrated ${props.model} athletic body, ${props.view} view`}
            data-testid="body-svg"
          >
            <ellipse cx="0" cy="0" rx="0.26" ry="0.025" fill="rgba(16,42,34,.10)" />
            {sides.map((s) => {
              const arm = armSegments(d, s)
              const leg = legSegments(d, s)
              return (
                <g key={s}>
                  <rect {...capsuleRect(leg.thigh.start, leg.thigh.end, leg.thigh.r, flip)} {...shape('thighs', SKIN)} />
                  <rect {...capsuleRect(leg.shin.start, leg.shin.end, leg.shin.r, flip)} {...shape('shins', SKIN)} />
                  <circle cx={leg.knee[0] * flip} cy={-leg.knee[1]} r={d.knee.r} {...shape('knees', SKIN)} />
                  <ellipse cx={leg.foot[0] * flip * 1.05} cy={-d.foot.r * 0.8} rx={d.foot.r * 1.15} ry={d.foot.r * 0.75} {...shape('feet', SKIN)} />
                  <rect {...capsuleRect([s * d.hipX, d.thigh.top + 0.02, 0], [s * d.hipX, d.thigh.top - 0.13, 0], d.thigh.r * 1.2, flip)} {...shape('pelvis', WEAR)} />
                  <rect {...capsuleRect(arm.upper.start, arm.upper.end, arm.upper.r, flip)} {...shape('upperArms', SKIN)} />
                  <rect {...capsuleRect(arm.fore.start, arm.fore.end, arm.fore.r, flip)} {...shape('forearms', SKIN)} />
                  <ellipse cx={arm.handCenter[0] * flip} cy={-arm.handCenter[1]} rx={d.hand.r[0]} ry={d.hand.r[1]} {...shape('hands', SKIN)} />
                  <circle cx={s * d.shoulder.x * flip} cy={-d.shoulder.y} r={d.shoulder.r} {...shape('upperArms', SKIN)} />
                </g>
              )
            })}
            <path d={bandPath(profileBand(d.torsoProfile, d.pelvis[0], d.pelvis[1]))} {...shape('pelvis', WEAR)} />
            <path d={bandPath(profileBand(d.torsoProfile, d.abdomen[0], d.abdomen[1]))} {...shape('abdomen', SKIN)} />
            <path d={bandPath(profileBand(d.torsoProfile, d.chest[0], d.chest[1], 14))} {...shape('chest', d.bust ? WEAR : SKIN)} />
            {back && (
              <rect x={-0.009} y={-(d.chest[1] - 0.07)} width={0.018} height={d.chest[1] - 0.07 - (d.pelvis[1] - 0.02)} rx={0.009} {...shape('spine', '#D9CBB5')} />
            )}
            <rect x={-d.neck.r} y={-d.neck.y1} width={d.neck.r * 2} height={d.neck.y1 - d.neck.y0} {...shape('neck', SKIN)} />
            <ellipse cx="0" cy={-d.head.y} rx={rx} ry={ry} {...shape('head', SKIN)} />
            {back ? (
              <ellipse cx="0" cy={-d.head.y - 0.004} rx={rx * 1.05} ry={ry * 1.04} {...shape('hair', HAIR)} />
            ) : (
              <path
                d={`M${-rx * 1.05},${-d.head.y + ry * 0.05} A${rx * 1.05},${ry * 1.05} 0 0 1 ${rx * 1.05},${-d.head.y + ry * 0.05} Q0,${-d.head.y - ry * 0.55} ${-rx * 1.05},${-d.head.y + ry * 0.05} Z`}
                {...shape('hair', HAIR)}
              />
            )}
            {back && d.hairBun && <circle cx="0" cy={-(d.head.y + 0.03)} r={0.046} {...shape('hair', HAIR)} />}
          </svg>

          {props.regions.map((r) => {
            const lm = lms[r.landmark]
            if (!landmarkVisibleOn(lm.normal, props.view)) return null
            const left = ((lm.position[0] * flip - VB.x) / VB.w) * 100
            const top = ((-lm.position[1] - VB.y) / VB.h) * 100
            const sel = props.selectedIds.has(r.id)
            return (
              <button
                key={r.id}
                type="button"
                data-hotspot={r.id}
                aria-pressed={sel}
                aria-label={r.label}
                onClick={() => props.onSelect(r.id)}
                className="group absolute flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full"
                style={{ left: `${left}%`, top: `${top}%` }}
              >
                <span className={`absolute inset-1.5 rounded-full border transition-all duration-300 ${sel ? 'scale-110 border-2 border-sage bg-sage/40 shadow-[0_0_0_4px_rgba(165,179,154,0.25)]' : 'border-earth/60 bg-cream/50'}`} />
                <span className={`relative h-3 w-3 rounded-full ring-2 ring-cream ${sel ? 'bg-forest' : 'bg-earth'}`} />
              </button>
            )
          })}
        </motion.div>
      </AnimatePresence>
    </div>
  )
}
