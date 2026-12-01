export type ModelId = 'female' | 'male'
export type ViewSide = 'front' | 'back'

/** Named parts of a body model. GLB models map their own mesh names onto these. */
export type BodyPart =
  | 'hair'
  | 'head'
  | 'neck'
  | 'chest'
  | 'abdomen'
  | 'pelvis'
  | 'spine'
  | 'upperArms'
  | 'forearms'
  | 'hands'
  | 'thighs'
  | 'knees'
  | 'shins'
  | 'feet'

export const ALL_PARTS: BodyPart[] = [
  'hair', 'head', 'neck', 'chest', 'abdomen', 'pelvis', 'spine',
  'upperArms', 'forearms', 'hands', 'thighs', 'knees', 'shins', 'feet',
]

/** Anchor points on a model where hotspots sit. Each model supplies its own coordinates. */
export type LandmarkId =
  | 'crown'
  | 'face'
  | 'backOfHead'
  | 'chest'
  | 'abdomen'
  | 'pelvis'
  | 'shoulder'
  | 'knee'
  | 'lowerBack'

export type Vec3 = [number, number, number]

export interface Landmark {
  /** Position in model space, metres, feet at y = 0. */
  position: Vec3
  /** Outward surface direction: the hotspot hides when this faces away from the camera. */
  normal: Vec3
}

export type Landmarks = Record<LandmarkId, Landmark>

export interface BodyRegion {
  id: string
  /** Short label for hotspots and the region list. */
  label: string
  /** Wellness category shown in the panel. */
  category: string
  /** Short, educational, non-medical description. */
  description: string
  /** Product shown for this region (slug in PRODUCTS). */
  productSlug: string
  /** Models this region appears on. */
  models: ModelId[]
  /** Parts to highlight; 'all' highlights the whole body. */
  highlight: BodyPart[] | 'all'
  /** Where the hotspot sits. */
  landmark: LandmarkId
}
