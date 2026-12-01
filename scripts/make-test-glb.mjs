// Builds tests/fixtures/test-body.glb: a simple stand-in GLB with named meshes,
// used only by the end-to-end test that proves the licensed-model path loads.
import { writeFileSync } from 'node:fs'
import * as THREE from 'three'
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js'

// GLTFExporter uses FileReader for binary output; Node doesn't have it.
globalThis.FileReader = class {
  readAsArrayBuffer(blob) { blob.arrayBuffer().then((b) => { this.result = b; this.onloadend?.() }) }
  readAsDataURL(blob) { blob.arrayBuffer().then((b) => { this.result = 'data:application/octet-stream;base64,' + Buffer.from(b).toString('base64'); this.onloadend?.() }) }
}

const mat = (c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.6 })
const scene = new THREE.Scene()
const add = (name, geo, color, pos, scale = [1, 1, 1]) => {
  const m = new THREE.Mesh(geo, mat(color)); m.name = name; m.position.set(...pos); m.scale.set(...scale); scene.add(m)
}
add('Head', new THREE.SphereGeometry(0.1, 24, 16), '#D9C4A8', [0, 1.56, 0], [0.92, 1.15, 1])
add('Hair', new THREE.SphereGeometry(0.105, 24, 16, 0, Math.PI * 2, 0, 1.4), '#2F241D', [0, 1.57, -0.005], [0.92, 1.15, 1])
add('Torso_Upper', new THREE.CylinderGeometry(0.15, 0.13, 0.3, 24), '#183F32', [0, 1.25, 0], [1, 1, 0.62])
add('Torso_Lower', new THREE.CylinderGeometry(0.12, 0.13, 0.17, 24), '#D9C4A8', [0, 1.02, 0], [1, 1, 0.62])
add('Hips', new THREE.CylinderGeometry(0.15, 0.15, 0.15, 24), '#183F32', [0, 0.86, 0], [1, 1, 0.62])
add('Spine', new THREE.CylinderGeometry(0.01, 0.01, 0.4, 8), '#C9B79E', [0, 1.15, -0.085])
for (const s of [1, -1]) {
  add(`Leg_${s}`, new THREE.CylinderGeometry(0.075, 0.05, 0.78, 16), '#D9C4A8', [s * 0.088, 0.4, 0])
  add(`Knee_${s}`, new THREE.SphereGeometry(0.05, 16, 12), '#D9C4A8', [s * 0.088, 0.47, 0.012])
  add(`Arm_${s}`, new THREE.CylinderGeometry(0.04, 0.03, 0.55, 16), '#D9C4A8', [s * 0.2, 1.08, 0])
}
const result = await new GLTFExporter().parseAsync(scene, { binary: true })
writeFileSync(new URL('../tests/fixtures/test-body.glb', import.meta.url), Buffer.from(result))
console.log('wrote tests/fixtures/test-body.glb', result.byteLength, 'bytes')
