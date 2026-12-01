import type { Landmarks, ModelId, Vec3 } from './types'

/**
 * Athletic body proportions, in metres with the feet at y = 0.
 * Shared by the procedural 3D models and the 2D SVG fallback so that both
 * views place regions and hotspots in the same spots.
 */
export interface BodyDims {
  /** Torso outline as [radius, y] pairs, bottom to top. Cross-sections are ellipses. */
  torsoProfile: [number, number][]
  /** Front-to-back depth relative to width. */
  depth: number
  pelvis: [number, number]
  abdomen: [number, number]
  chest: [number, number]
  neck: { y0: number; y1: number; r: number }
  head: { y: number; r: Vec3 }
  shoulder: { x: number; y: number; r: number }
  upperArm: { length: number; r: number; angle: number }
  forearm: { length: number; r: number; angle: number }
  hand: { r: Vec3 }
  hipX: number
  thigh: { top: number; length: number; r: number }
  knee: { r: number }
  shin: { length: number; r: number }
  foot: { length: number; r: number }
  bust?: { x: number; y: number; r: number }
  hairBun?: boolean
  skin: string
  hair: string
}

export const BODY_DIMS: Record<ModelId, BodyDims> = {
  male: {
    torsoProfile: [
      [0.13, 0.8], [0.16, 0.86], [0.162, 0.92], [0.15, 0.98], [0.145, 1.04], [0.15, 1.1],
      [0.168, 1.18], [0.185, 1.28], [0.188, 1.35], [0.165, 1.42], [0.1, 1.47],
    ],
    depth: 0.62,
    pelvis: [0.8, 0.95],
    abdomen: [0.95, 1.14],
    chest: [1.14, 1.47],
    neck: { y0: 1.44, y1: 1.56, r: 0.058 },
    head: { y: 1.635, r: [0.098, 0.122, 0.108] },
    shoulder: { x: 0.205, y: 1.395, r: 0.068 },
    upperArm: { length: 0.29, r: 0.052, angle: 0.1 },
    forearm: { length: 0.255, r: 0.043, angle: 0.05 },
    hand: { r: [0.036, 0.062, 0.026] },
    hipX: 0.085,
    thigh: { top: 0.86, length: 0.38, r: 0.084 },
    knee: { r: 0.05 },
    shin: { length: 0.36, r: 0.056 },
    foot: { length: 0.2, r: 0.04 },
    skin: '#D7C4AA',
    hair: '#3A2D24',
  },
  female: {
    torsoProfile: [
      [0.135, 0.78], [0.165, 0.84], [0.16, 0.9], [0.13, 0.97], [0.118, 1.03], [0.125, 1.09],
      [0.142, 1.17], [0.152, 1.25], [0.15, 1.31], [0.132, 1.37], [0.085, 1.41],
    ],
    depth: 0.64,
    pelvis: [0.78, 0.93],
    abdomen: [0.93, 1.1],
    chest: [1.1, 1.41],
    neck: { y0: 1.38, y1: 1.49, r: 0.048 },
    head: { y: 1.565, r: [0.092, 0.115, 0.102] },
    shoulder: { x: 0.165, y: 1.335, r: 0.052 },
    upperArm: { length: 0.27, r: 0.042, angle: 0.12 },
    forearm: { length: 0.235, r: 0.035, angle: 0.06 },
    hand: { r: [0.032, 0.056, 0.022] },
    hipX: 0.088,
    thigh: { top: 0.84, length: 0.37, r: 0.08 },
    knee: { r: 0.045 },
    shin: { length: 0.35, r: 0.05 },
    foot: { length: 0.18, r: 0.035 },
    bust: { x: 0.056, y: 1.245, r: 0.058 },
    hairBun: true,
    skin: '#DCC8AF',
    hair: '#2F241D',
  },
}

/** Torso radius at height y, by linear interpolation of the profile. */
export function radiusAt(profile: [number, number][], y: number): number {
  if (y <= profile[0][1]) return profile[0][0]
  for (let i = 1; i < profile.length; i++) {
    const [r1, y1] = profile[i]
    const [r0, y0] = profile[i - 1]
    if (y <= y1) return r0 + ((r1 - r0) * (y - y0)) / (y1 - y0)
  }
  return profile[profile.length - 1][0]
}

/** Profile points (x = radius, y) for one torso band, for a lathe or an SVG outline. */
export function profileBand(
  profile: [number, number][],
  y0: number,
  y1: number,
  steps = 10,
): [number, number][] {
  const pts: [number, number][] = []
  for (let i = 0; i <= steps; i++) {
    const y = y0 + ((y1 - y0) * i) / steps
    pts.push([radiusAt(profile, y), y])
  }
  return pts
}

/** Front (positive z) surface depth of the torso at height y. */
export function torsoFrontZ(d: BodyDims, y: number): number {
  return radiusAt(d.torsoProfile, y) * d.depth
}

export interface LimbSegment {
  start: Vec3
  end: Vec3
  r: number
}

/** Arm segments for one side (side = 1 right / -1 left, from the model's point of view facing +z). */
export function armSegments(d: BodyDims, side: 1 | -1) {
  const sx = side * (d.shoulder.x + 0.01)
  const sy = d.shoulder.y - 0.025
  const a1 = d.upperArm.angle
  const elbow: Vec3 = [
    sx + side * Math.sin(a1) * d.upperArm.length,
    sy - Math.cos(a1) * d.upperArm.length,
    0,
  ]
  const a2 = d.forearm.angle
  const wrist: Vec3 = [
    elbow[0] + side * Math.sin(a2) * d.forearm.length,
    elbow[1] - Math.cos(a2) * d.forearm.length,
    0.01,
  ]
  const handCenter: Vec3 = [wrist[0] + side * 0.006, wrist[1] - d.hand.r[1] * 0.9, 0.012]
  return {
    upper: { start: [sx, sy, 0] as Vec3, end: elbow, r: d.upperArm.r },
    fore: { start: elbow, end: wrist, r: d.forearm.r },
    handCenter,
  }
}

/** Leg segments for one side. */
export function legSegments(d: BodyDims, side: 1 | -1) {
  const x = side * d.hipX
  const kneeY = d.thigh.top - d.thigh.length
  const ankleY = kneeY - 0.02 - d.shin.length
  return {
    thigh: { start: [x, d.thigh.top, 0] as Vec3, end: [x, kneeY, 0.005] as Vec3, r: d.thigh.r },
    knee: [x, kneeY, 0.012] as Vec3,
    shin: { start: [x, kneeY - 0.02, 0.005] as Vec3, end: [x, ankleY, -0.005] as Vec3, r: d.shin.r },
    foot: [x, d.foot.r * 0.9, 0.05] as Vec3,
  }
}

/** Hotspot anchor points, computed from the proportions so they always sit on the surface. */
export function computeLandmarks(d: BodyDims): Landmarks {
  const [, ry, rz] = d.head.r
  const chestY = d.bust ? d.bust.y + 0.01 : (d.chest[0] + d.chest[1]) / 2 + 0.015
  const chestZ = torsoFrontZ(d, chestY) + (d.bust ? d.bust.r * 0.55 : 0.012)
  const abdomenY = (d.abdomen[0] + d.abdomen[1]) / 2
  const pelvisY = (d.pelvis[0] + d.pelvis[1]) / 2 + 0.01
  const lowerBackY = d.abdomen[0] + 0.06
  const kneeY = d.thigh.top - d.thigh.length
  return {
    crown: { position: [0, d.head.y + ry * 1.0, 0], normal: [0, 1, 0.65] },
    face: { position: [0, d.head.y - ry * 0.32, rz * 0.92], normal: [0, -0.15, 1] },
    backOfHead: { position: [0, d.head.y + 0.005, -(rz + 0.012)], normal: [0, 0, -1] },
    chest: { position: [0, chestY, chestZ + 0.008], normal: [0, 0, 1] },
    abdomen: { position: [0, abdomenY, torsoFrontZ(d, abdomenY) + 0.012], normal: [0, 0, 1] },
    pelvis: { position: [0, pelvisY, torsoFrontZ(d, pelvisY) + 0.014], normal: [0, 0, 1] },
    shoulder: {
      position: [d.shoulder.x + d.shoulder.r * 0.75, d.shoulder.y + 0.02, 0.012],
      normal: [1, 0.25, 0.3],
    },
    knee: { position: [d.hipX, kneeY, d.knee.r + 0.018], normal: [0, 0, 1] },
    lowerBack: {
      position: [0, lowerBackY, -(torsoFrontZ(d, lowerBackY) + 0.02)],
      normal: [0, 0, -1],
    },
  }
}

/** Whether a landmark should be offered on a given side of the body. */
export function landmarkVisibleOn(normal: Vec3, side: 'front' | 'back'): boolean {
  const len = Math.hypot(...normal) || 1
  const nz = normal[2] / len
  return side === 'front' ? nz > -0.2 : nz < 0.4
}

export const MODEL_HEIGHT: Record<ModelId, number> = {
  male: BODY_DIMS.male.head.y + BODY_DIMS.male.head.r[1],
  female: BODY_DIMS.female.head.y + BODY_DIMS.female.head.r[1],
}
