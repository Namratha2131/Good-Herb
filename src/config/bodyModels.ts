import type { BodyPart, Landmarks, ModelId } from '../components/explorer/types'

/**
 * Where each body model comes from.
 *
 * Today both models are generated in code (`procedural`): real, rotatable 3D
 * geometry with athletic proportions, and no third-party licence needed.
 *
 * To switch to a purchased or commissioned GLB model:
 *  1. Put the file in /public/models (compress it with Draco or meshopt;
 *     keep it under about 3 MB).
 *  2. Replace the entry below with a `gltf` source: the file URL, which mesh
 *     names belong to each body part (for highlighting), and where each
 *     hotspot sits on that model (in metres, feet at y = 0).
 *  3. Keep the licence and invoice in /licences.
 *
 * Example:
 *   female: {
 *     kind: 'gltf',
 *     url: '/models/athlete-female.glb',
 *     licence: 'Commercial web licence, <vendor>, order #1234',
 *     scale: 1,
 *     partMeshes: { hair: ['Hair'], head: ['Head'], abdomen: ['Torso_Lower'], ... },
 *     landmarks: { crown: { position: [0, 1.68, 0], normal: [0, 1, 0.3] }, ... },
 *   }
 */
export type BodyModelSource =
  | { kind: 'procedural' }
  | {
      kind: 'gltf'
      url: string
      licence: string
      scale?: number
      /** Mesh names in the GLB for each body part. Unmapped parts simply don't highlight. */
      partMeshes: Partial<Record<BodyPart, string[]>>
      landmarks: Landmarks
    }

export const BODY_MODEL_SOURCES: Record<ModelId, BodyModelSource> = {
  female: { kind: 'procedural' },
  male: { kind: 'procedural' },
}
