/**
 * Dev-only packshot renderer. Builds each Good Herb pack in Three.js, lights it
 * like a studio product shot and exposes PNGs on window.__shots, which
 * scripts/render-packshots.mjs saves into public/images/products.
 * These are placeholder images until real product photography is supplied.
 */
import '@fontsource/cormorant-garamond/600.css'
import '@fontsource/manrope/700.css'
import * as THREE from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { PRODUCTS, type Product } from '../../src/data/products'

const W = 1000
const H = 1250

const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true })
renderer.setPixelRatio(1)
renderer.setSize(W, H)
renderer.toneMapping = THREE.ACESFilmicToneMapping
renderer.toneMappingExposure = 1.05
renderer.outputColorSpace = THREE.SRGBColorSpace
renderer.shadowMap.enabled = true
renderer.shadowMap.type = THREE.PCFSoftShadowMap
document.body.appendChild(renderer.domElement)
const pmrem = new THREE.PMREMGenerator(renderer)
const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture

function labelTexture(p: Product, w: number, h: number, compact = false) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  const g = c.getContext('2d')!
  g.fillStyle = '#183F32'
  g.fillRect(0, 0, w, h)
  g.textAlign = 'center'
  const cx = w / 2
  g.fillStyle = '#D8B48F'
  g.font = `700 ${compact ? 26 : 30}px Manrope`
  // letter-spaced brand line
  const brand = 'G O O D   H E R B'
  g.fillText(brand, cx, h * (compact ? 0.24 : 0.22))
  g.strokeStyle = 'rgba(216,180,143,0.7)'
  g.lineWidth = 2
  g.beginPath()
  g.moveTo(cx - 60, h * (compact ? 0.31 : 0.29))
  g.lineTo(cx + 60, h * (compact ? 0.31 : 0.29))
  g.stroke()
  g.fillStyle = '#F5F0E5'
  let size = compact ? 108 : 120
  g.font = `600 ${size}px "Cormorant Garamond"`
  while (g.measureText(p.name).width > w * 0.36 && size > 50) {
    size -= 4
    g.font = `600 ${size}px "Cormorant Garamond"`
  }
  g.fillText(p.name, cx, h * (compact ? 0.58 : 0.56))
  g.fillStyle = 'rgba(245,240,229,0.75)'
  g.font = `700 ${compact ? 22 : 24}px Manrope`
  g.fillText(p.category.toUpperCase().split('').join(' '), cx, h * (compact ? 0.76 : 0.74))
  g.font = `700 18px Manrope`
  g.fillStyle = 'rgba(216,180,143,0.8)'
  g.fillText('A Y U R V E D I C   W E L L N E S S', cx, h * 0.88)
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 8
  return t
}

const lathe = (pts: [number, number][], seg = 96) => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), seg)

const amberGlass = (tint = '#6B3410') =>
  new THREE.MeshPhysicalMaterial({ color: tint, roughness: 0.12, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.06, envMapIntensity: 1.2, sheen: 0 })
const capMat = new THREE.MeshPhysicalMaterial({ color: '#13241D', roughness: 0.45, clearcoat: 0.4 })

/** A label wrapped around part of a cylinder, facing the camera (+z). */
function labelWrap(p: Product, r: number, y: number, h: number, arc = Math.PI * 1.05, compact = false) {
  const geo = new THREE.CylinderGeometry(r, r, h, 96, 1, true, -arc / 2, arc)
  const tex = labelTexture(p, 1400, Math.round((1400 * h) / (r * arc)), compact)
  const m = new THREE.Mesh(geo, new THREE.MeshPhysicalMaterial({ map: tex, roughness: 0.55, clearcoat: 0.15 }))
  m.position.y = y
  return m
}

function buildPack(p: Product) {
  const g = new THREE.Group()
  if (p.shape === 'bottle') {
    const body = new THREE.Mesh(
      lathe([[0, 0], [0.5, 0], [0.56, 0.04], [0.57, 0.12], [0.57, 1.32], [0.54, 1.46], [0.42, 1.6], [0.26, 1.7], [0.22, 1.76], [0.22, 1.86], [0, 1.86]]),
      amberGlass(),
    )
    g.add(body)
    g.add(labelWrap(p, 0.575, 0.72, 0.86))
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.29, 0.29, 0.38, 64), capMat)
    cap.position.y = 2.0
    g.add(cap)
    for (let i = 0; i < 48; i++) {
      const rib = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.34, 0.02), capMat)
      const a = (i / 48) * Math.PI * 2
      rib.position.set(Math.sin(a) * 0.292, 2.0, Math.cos(a) * 0.292)
      rib.rotation.y = a
      g.add(rib)
    }
  } else if (p.shape === 'dropper') {
    const body = new THREE.Mesh(
      lathe([[0, 0], [0.4, 0], [0.45, 0.04], [0.46, 0.1], [0.46, 1.0], [0.42, 1.14], [0.28, 1.26], [0.2, 1.3], [0.2, 1.38], [0, 1.38]]),
      amberGlass('#7A3B12'),
    )
    g.add(body)
    g.add(labelWrap(p, 0.465, 0.56, 0.7, Math.PI * 1.1, true))
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.28, 64), new THREE.MeshPhysicalMaterial({ color: '#C9A46E', metalness: 0.85, roughness: 0.28 }))
    collar.position.y = 1.5
    g.add(collar)
    const bulb = new THREE.Mesh(lathe([[0.2, 0], [0.21, 0.1], [0.2, 0.32], [0.16, 0.46], [0.08, 0.52], [0, 0.53]], 64), new THREE.MeshPhysicalMaterial({ color: '#183F32', roughness: 0.55, sheen: 0.4 }))
    bulb.position.y = 1.64
    g.add(bulb)
  } else {
    const ceramic = new THREE.MeshPhysicalMaterial({ color: '#F7F3EA', roughness: 0.32, clearcoat: 0.5, clearcoatRoughness: 0.2 })
    const body = new THREE.Mesh(lathe([[0, 0], [0.72, 0], [0.78, 0.05], [0.8, 0.14], [0.8, 0.98], [0.74, 1.04], [0, 1.04]]), ceramic)
    g.add(body)
    g.add(labelWrap(p, 0.805, 0.53, 0.56, Math.PI * 0.95, true))
    const lid = new THREE.Mesh(lathe([[0, 1.02], [0.8, 1.02], [0.83, 1.06], [0.83, 1.3], [0.8, 1.34], [0, 1.34]]), new THREE.MeshPhysicalMaterial({ color: '#D8C4A1', roughness: 0.6, sheen: 0.3 }))
    g.add(lid)
  }
  g.traverse((o) => {
    if ((o as THREE.Mesh).isMesh) {
      o.castShadow = true
      o.receiveShadow = true
    }
  })
  return g
}

function shot(p: Product, variant: 1 | 2): string {
  const scene = new THREE.Scene()
  const bg = new THREE.Color(p.tone)
  scene.background = bg
  scene.environment = envTex
  scene.environmentIntensity = 0.55

  // Floor in a slightly deeper shade of the tone, with a separate soft shadow layer.
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.MeshBasicMaterial({ color: bg.clone().multiplyScalar(0.93), toneMapped: false }))
  floor.rotation.x = -Math.PI / 2
  scene.add(floor)
  const shadowCatcher = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.ShadowMaterial({ opacity: 0.22, color: '#3B2A16' }))
  shadowCatcher.rotation.x = -Math.PI / 2
  shadowCatcher.position.y = 0.002
  shadowCatcher.receiveShadow = true
  scene.add(shadowCatcher)
  // Backdrop in the product's own tone, untouched by tone mapping so the colour stays true.
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(40, 20), new THREE.MeshBasicMaterial({ color: bg, toneMapped: false }))
  wall.position.set(0, 10, -6)
  scene.add(wall)

  scene.add(new THREE.HemisphereLight('#FFF8EE', '#C9B79C', 0.7))
  const key = new THREE.DirectionalLight('#FFF1DC', 2.6)
  key.position.set(-4, 7, 5)
  key.castShadow = true
  key.shadow.mapSize.set(2048, 2048)
  key.shadow.radius = 8
  key.shadow.camera.left = -4
  key.shadow.camera.right = 4
  key.shadow.camera.top = 4
  key.shadow.camera.bottom = -4
  scene.add(key)
  const rim = new THREE.DirectionalLight('#FFE2BD', 1.4)
  rim.position.set(5, 4, -4)
  scene.add(rim)

  const pack = buildPack(p)
  const plinthH = variant === 1 ? 0.42 : 0
  if (variant === 1) {
    const plinth = new THREE.Mesh(new THREE.CylinderGeometry(1.35, 1.35, plinthH, 96), new THREE.MeshStandardMaterial({ color: bg.clone().lerp(new THREE.Color('#FFFFFF'), 0.35), roughness: 0.9 }))
    plinth.position.y = plinthH / 2
    plinth.castShadow = true
    plinth.receiveShadow = true
    scene.add(plinth)
  } else {
    pack.rotation.y = -0.28
  }
  pack.position.y = plinthH
  scene.add(pack)

  const box = new THREE.Box3().setFromObject(pack)
  const h = box.max.y
  const cam = new THREE.PerspectiveCamera(variant === 1 ? 24 : 30, W / H, 0.1, 100)
  const dist = variant === 1 ? 9.2 : 6.4
  const target = new THREE.Vector3(0, h * (variant === 1 ? 0.5 : 0.48), 0)
  cam.position.set(variant === 1 ? 0 : 0.7, target.y + (variant === 1 ? 1.1 : 1.6), dist)
  cam.lookAt(target)
  renderer.render(scene, cam)
  return renderer.domElement.toDataURL('image/png')
}

declare global {
  interface Window {
    __shots?: Record<string, string>
  }
}

async function main() {
  await Promise.all([document.fonts.load('600 100px "Cormorant Garamond"'), document.fonts.load('700 30px Manrope')])
  const shots: Record<string, string> = {}
  for (const p of PRODUCTS) {
    shots[`${p.slug}-1`] = shot(p, 1)
    shots[`${p.slug}-2`] = shot(p, 2)
  }
  window.__shots = shots
}
main()
