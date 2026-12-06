import * as THREE from 'three'
import { forwardRef, useLayoutEffect, useMemo, useRef } from 'react'
import { RoundedBox } from '@react-three/drei'
import { device } from '../lib/device'
import { rng } from '../lib/utils'

/* ───────────────────────── materials ───────────────────────── */
const std = (o) => new THREE.MeshStandardMaterial(o)
const phys = (o) => new THREE.MeshPhysicalMaterial(o)

export const MAT = {
  gold: std({ color: '#e0b24a', metalness: 1, roughness: 0.22, envMapIntensity: 1.6 }),
  goldBright: std({ color: '#f0c85c', metalness: 1, roughness: 0.12, envMapIntensity: 1.8 }),
  champagne: std({ color: '#f1dfb4', metalness: 1, roughness: 0.16, envMapIntensity: 1.5 }),
  boardWhite: phys({ color: '#f8f5ef', roughness: 0.4, metalness: 0, clearcoat: 0.25, clearcoatRoughness: 0.4 }),
  frosting: std({ color: '#fbf6ec', roughness: 0.42 }),
  sponge: std({ color: '#7a1b1b', roughness: 0.7 }),
  ribbonRed: phys({ color: '#8f0e22', roughness: 0.38, sheen: 0.6, sheenColor: new THREE.Color('#b32a3c'), side: THREE.DoubleSide }),
  ribbonGold: std({ color: '#d9ae45', metalness: 0.95, roughness: 0.28, side: THREE.DoubleSide, envMapIntensity: 1.4 }),
  berry: phys({ color: '#c3122c', roughness: 0.2, clearcoat: 1, clearcoatRoughness: 0.1 }),
  leaf: std({ color: '#2b6b3c', roughness: 0.55 }),
  wood: std({ color: '#5a3a22', roughness: 0.9 }),
  needle: std({ color: '#ffffff', roughness: 0.85 }),
  ballRed: std({ color: '#b0152b', metalness: 0.9, roughness: 0.16, envMapIntensity: 1.4 }),
  ballGreen: std({ color: '#1d5c3a', metalness: 0.85, roughness: 0.2, envMapIntensity: 1.3 }),
  sugar: std({ color: '#ffffff', roughness: 0.6 }),
}

/* ───────────── small procedural textures (no network) ───────────── */
function noiseCanvas(size, base, amp, seed = 3) {
  const c = document.createElement('canvas')
  c.width = c.height = size
  const g = c.getContext('2d')
  g.fillStyle = base
  g.fillRect(0, 0, size, size)
  const r = rng(seed)
  const img = g.getImageData(0, 0, size, size)
  for (let i = 0; i < img.data.length; i += 4) {
    const n = (r() - 0.5) * amp
    img.data[i] += n
    img.data[i + 1] += n
    img.data[i + 2] += n
  }
  g.putImageData(img, 0, 0)
  return c
}

let _cardboard, _lid, _sidePrint, _blob
export function cardboardTexture() {
  if (_cardboard) return _cardboard
  const t = new THREE.CanvasTexture(noiseCanvas(256, '#f4efe3', 14))
  t.wrapS = t.wrapT = THREE.RepeatWrapping
  t.repeat.set(3, 3)
  t.colorSpace = THREE.SRGBColorSpace
  return (_cardboard = t)
}

export function lidTexture() {
  if (_lid) return _lid
  const s = 1024
  const c = noiseCanvas(s, '#f3ead7', 9, 7)
  const g = c.getContext('2d')
  // Restrained, ink-printed festive medallion with fine double-rule border.
  g.fillStyle = '#541c2a'
  g.fillRect(0, 0, s, s)
  g.fillStyle = '#f3ead7'
  g.fillRect(25, 25, s - 50, s - 50)
  g.strokeStyle = '#b99a5a'
  g.lineWidth = 5
  g.strokeRect(48, 48, s - 96, s - 96)
  g.lineWidth = 2
  g.strokeRect(62, 62, s - 124, s - 124)

  // Repeating evergreen sprigs and small stars sit inside the cream field.
  const sprig = (x, y, angle, scale = 1) => {
    g.save(); g.translate(x, y); g.rotate(angle); g.scale(scale, scale)
    g.strokeStyle = '#31523d'; g.fillStyle = '#31523d'; g.lineWidth = 3
    g.beginPath(); g.moveTo(-38, 0); g.lineTo(38, 0); g.stroke()
    for (let i = -25; i <= 25; i += 13) {
      g.beginPath(); g.moveTo(i, 0); g.lineTo(i - 9, -11); g.lineTo(i - 5, 0); g.fill()
      g.beginPath(); g.moveTo(i, 0); g.lineTo(i - 9, 11); g.lineTo(i - 5, 0); g.fill()
    }
    g.restore()
  }
  const star = (x, y, r) => {
    g.save(); g.translate(x, y); g.fillStyle = '#b28b43'; g.beginPath()
    for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5; const rr = i % 2 ? r * .34 : r; g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr) }
    g.closePath(); g.fill(); g.restore()
  }
  for (let y = 135; y < s - 110; y += 118) for (let x = 135; x < s - 110; x += 118) {
    if (Math.abs(x - s / 2) < 235 && Math.abs(y - s / 2) < 235) continue
    sprig(x, y, ((x + y) % 2 ? .45 : -.45), .72)
    star(x + 32, y - 30, 7)
  }
  // Centerpiece: concentric printed medallion and snowflake rosette, no lettering.
  g.fillStyle = '#f3ead7'; g.beginPath(); g.arc(s / 2, s / 2, 228, 0, Math.PI * 2); g.fill()
  g.strokeStyle = '#541c2a'; g.lineWidth = 12; g.beginPath(); g.arc(s / 2, s / 2, 211, 0, Math.PI * 2); g.stroke()
  g.strokeStyle = '#b28b43'; g.lineWidth = 4; g.beginPath(); g.arc(s / 2, s / 2, 193, 0, Math.PI * 2); g.stroke()
  const cx = s / 2, cy = s / 2
  g.save(); g.translate(cx, cy); g.strokeStyle = '#31523d'; g.lineWidth = 9; g.lineCap = 'round'
  for (let i = 0; i < 6; i++) {
    g.save(); g.rotate(i * Math.PI / 3); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -145); g.moveTo(0, -96); g.lineTo(-24, -119); g.moveTo(0, -96); g.lineTo(24, -119); g.moveTo(0, -125); g.lineTo(-15, -140); g.moveTo(0, -125); g.lineTo(15, -140); g.stroke(); g.restore()
  }
  g.fillStyle = '#b28b43'; g.beginPath(); g.arc(0, 0, 18, 0, Math.PI * 2); g.fill(); g.restore()
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 8
  return (_lid = t)
}

function sidePrintTexture() {
  if (_sidePrint) return _sidePrint
  const s = 512
  const c = noiseCanvas(s, '#551c2b', 8, 19)
  const g = c.getContext('2d')
  g.strokeStyle = '#b99a5a'; g.lineWidth = 5; g.strokeRect(12, 12, s - 24, s - 24)
  g.strokeStyle = 'rgba(243,234,215,.8)'; g.lineWidth = 2; g.strokeRect(22, 22, s - 44, s - 44)
  // Small repeating cream snowflakes read as ink on the burgundy board.
  g.strokeStyle = '#e8d7b5'; g.lineWidth = 3; g.lineCap = 'round'
  for (let y = 76; y < s; y += 112) for (let x = 72; x < s; x += 112) {
    g.save(); g.translate(x, y)
    for (let i = 0; i < 6; i++) { g.save(); g.rotate(i * Math.PI / 3); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -20); g.moveTo(0, -12); g.lineTo(-6, -18); g.moveTo(0, -12); g.lineTo(6, -18); g.stroke(); g.restore() }
    g.restore()
  }
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8
  return (_sidePrint = t)
}

export function blobTexture() {
  if (_blob) return _blob
  const c = document.createElement('canvas')
  c.width = c.height = 128
  const g = c.getContext('2d')
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64)
  gr.addColorStop(0, 'rgba(0,0,0,0.9)')
  gr.addColorStop(0.55, 'rgba(0,0,0,0.35)')
  gr.addColorStop(1, 'rgba(0,0,0,0)')
  g.fillStyle = gr
  g.fillRect(0, 0, 128, 128)
  return (_blob = new THREE.CanvasTexture(c))
}

/** Soft contact shadow used on lower tiers (and under the box interior). */
export function Blob({ size = 4, opacity = 0.4, position = [0, 0.004, 0] }) {
  const mat = useMemo(
    () => new THREE.MeshBasicMaterial({ map: blobTexture(), transparent: true, opacity, depthWrite: false, color: '#1a0205' }),
    [opacity],
  )
  return (
    <mesh position={position} rotation-x={-Math.PI / 2} material={mat} renderOrder={-1}>
      <planeGeometry args={[size, size]} />
    </mesh>
  )
}

/* ───────────────────────── CAKE BOARD ───────────────────────── */
// size = diameter (round) or side length (square), in scene units. No physical dimensions are implied.
export const boardThickness = (size) => Math.max(0.05, size * 0.045)

function roundProfile(r, t) {
  const b = Math.min(0.014 * (r * 2), t * 0.3)
  const pts = [
    [0, 0], [r - b, 0], [r - b * 0.3, b * 0.3], [r, b], [r, t - b], [r - b * 0.3, t - b * 0.3], [r - b, t], [0, t],
  ].map(([x, y]) => new THREE.Vector2(x, y))
  return pts
}

export const CakeBoard = forwardRef(function CakeBoard(
  { shape = 'round', finish = 'gold', size = 1.7, ...props },
  ref,
) {
  const t = boardThickness(size)
  const geo = useMemo(
    () => (shape === 'round' ? new THREE.LatheGeometry(roundProfile(size / 2, t), device.segments) : null),
    [shape, size, t],
  )
  const material = finish === 'gold' ? MAT.gold : MAT.boardWhite
  return (
    <group ref={ref} {...props}>
      {shape === 'round' ? (
        <mesh geometry={geo} material={material} castShadow receiveShadow />
      ) : (
        <RoundedBox args={[size, t, size]} radius={Math.min(0.02, t * 0.35)} smoothness={3} position={[0, t / 2, 0]} material={material} castShadow receiveShadow />
      )}
    </group>
  )
})

/* ───────────────────────── COMMERCIAL CAKE BOX ───────────────────────── */
export const BOX = { S: 3, H: 1.5, T: 0.04, LID_ANGLE: 1.95 }

/**
 * A plain commercial bakery cake box: matte white board, straight walls, hinged lid with a
 * folded rim (no ribbon, no bow – it is packaging, not a gift box).
 * `lidRef` is attached to the hinge pivot: set lidRef.current.rotation.x = -open * BOX.LID_ANGLE.
 */
export const CakeBox = forwardRef(function CakeBox({ lidRef, ...props }, ref) {
  const { S, H, T } = BOX
  const mats = useMemo(() => {
    const map = cardboardTexture()
    const outer = std({ color: '#ffffff', map: sidePrintTexture(), roughness: 0.84 })
    const inner = std({ color: '#e9e2d2', map, roughness: 0.95 })
    const top = std({ color: '#ffffff', map: lidTexture(), roughness: 0.84 })
    return { outer, inner, top }
  }, [])
  const rimH = 0.42
  const O = T // lid overhang
  return (
    <group ref={ref} {...props}>
      {/* floor + walls */}
      <mesh position={[0, T / 2, 0]} material={mats.inner} receiveShadow castShadow>
        <boxGeometry args={[S, T, S]} />
      </mesh>
      <mesh position={[0, H / 2, -S / 2 + T / 2]} material={mats.outer} castShadow receiveShadow>
        <boxGeometry args={[S, H, T]} />
      </mesh>
      <mesh position={[0, H / 2, S / 2 - T / 2]} material={mats.outer} castShadow receiveShadow>
        <boxGeometry args={[S, H, T]} />
      </mesh>
      <mesh position={[-S / 2 + T / 2, H / 2, 0]} material={mats.outer} castShadow receiveShadow>
        <boxGeometry args={[T, H, S - 2 * T]} />
      </mesh>
      <mesh position={[S / 2 - T / 2, H / 2, 0]} material={mats.outer} castShadow receiveShadow>
        <boxGeometry args={[T, H, S - 2 * T]} />
      </mesh>
      {/* inside darkening (fake ambient occlusion) */}
      <Blob size={S * 0.95} opacity={0.45} position={[0, T + 0.003, 0]} />

      {/* hinged lid: pivot sits on the back top edge */}
      <group ref={lidRef} position={[0, H, -S / 2 - O]}>
        <group position={[0, 0, S / 2 + O]}>
          <mesh position={[0, T / 2, 0]} material={[mats.outer, mats.outer, mats.top, mats.inner, mats.outer, mats.outer]} castShadow receiveShadow>
            <boxGeometry args={[S + 2 * O, T, S + 2 * O]} />
          </mesh>
          <mesh position={[0, T - rimH / 2, S / 2 + O / 2]} material={mats.outer} castShadow>
            <boxGeometry args={[S + 2 * O, rimH, T]} />
          </mesh>
          <mesh position={[0, T - rimH / 2, -S / 2 - O / 2]} material={mats.outer} castShadow>
            <boxGeometry args={[S + 2 * O, rimH, T]} />
          </mesh>
          <mesh position={[S / 2 + O / 2, T - rimH / 2, 0]} material={mats.outer} castShadow>
            <boxGeometry args={[T, rimH, S]} />
          </mesh>
          <mesh position={[-S / 2 - O / 2, T - rimH / 2, 0]} material={mats.outer} castShadow>
            <boxGeometry args={[T, rimH, S]} />
          </mesh>
        </group>
      </group>
    </group>
  )
})

/* ───────────────────────── CHRISTMAS CAKE ───────────────────────── */
export const CAKE = { R: 1.0, H: 0.9, BOARD: 2.3 }

export const Cake = forwardRef(function Cake({ withBoard = false, boardFinish = 'gold', ...props }, ref) {
  const { R, H, BOARD } = CAKE
  const bt = boardThickness(BOARD)
  const y0 = withBoard ? bt : 0
  const segs = device.segments

  const drips = useRef()
  const beads = useRef()
  const leaves = useRef()
  const berries = useRef()
  const sugar = useRef()

  const data = useMemo(() => {
    const r = rng(11)
    const d = new THREE.Object3D()
    const out = { drips: [], beads: [], leaves: [], berries: [], sugar: [] }
    // icing drips over the edge
    const nd = 20
    for (let i = 0; i < nd; i++) {
      const a = (i / nd) * Math.PI * 2 + (r() - 0.5) * 0.12
      const len = 0.12 + r() * 0.26
      d.position.set(Math.cos(a) * (R * 0.995), H - len * 0.5 + 0.01, Math.sin(a) * (R * 0.995))
      d.rotation.set(0, -a, 0)
      d.scale.set(0.045, len * 0.55, 0.085 + r() * 0.03)
      d.updateMatrix()
      out.drips.push(d.matrix.clone())
    }
    // piped border
    const nb = 34
    for (let i = 0; i < nb; i++) {
      const a = (i / nb) * Math.PI * 2
      d.position.set(Math.cos(a) * (R * 0.9), H + 0.045, Math.sin(a) * (R * 0.9))
      d.rotation.set(0, -a, 0)
      d.scale.set(0.6, 0.75, 1.15)
      d.updateMatrix()
      out.beads.push(d.matrix.clone())
    }
    // holly wreath
    const nl = 46
    for (let i = 0; i < nl; i++) {
      const a = (i / nl) * Math.PI * 2 + r() * 0.1
      const rr = 0.5 + (r() - 0.5) * 0.14
      d.position.set(Math.cos(a) * rr, H + 0.09 + r() * 0.05, Math.sin(a) * rr)
      d.rotation.set((r() - 0.5) * 0.5, -a + (r() - 0.5) * 1.4, (r() - 0.5) * 0.6)
      const s = 0.8 + r() * 0.5
      d.scale.set(0.17 * s, 0.028, 0.07 * s)
      d.updateMatrix()
      out.leaves.push({ m: d.matrix.clone(), c: r() })
    }
    // red berries on the wreath
    for (let k = 0; k < 4; k++) {
      const a = (k / 4) * Math.PI * 2 + 0.4
      for (let j = 0; j < 3; j++) {
        const aa = a + (j - 1) * 0.07 + (r() - 0.5) * 0.04
        const rr = 0.5 + (r() - 0.5) * 0.08
        d.position.set(Math.cos(aa) * rr, H + 0.17 + (j === 1 ? 0.035 : 0), Math.sin(aa) * rr)
        d.rotation.set(0, 0, 0)
        d.scale.setScalar(0.058)
        d.updateMatrix()
        out.berries.push(d.matrix.clone())
      }
    }
    // sugar dusting inside the wreath & on the rim
    for (let i = 0; i < 60; i++) {
      const a = r() * Math.PI * 2
      const rr = Math.sqrt(r()) * R * 0.95
      d.position.set(Math.cos(a) * rr, H + 0.03, Math.sin(a) * rr)
      d.rotation.set(0, 0, 0)
      d.scale.setScalar(0.014 + r() * 0.014)
      d.updateMatrix()
      out.sugar.push(d.matrix.clone())
    }
    return out
  }, [R, H])

  useLayoutEffect(() => {
    data.drips.forEach((m, i) => drips.current.setMatrixAt(i, m))
    data.beads.forEach((m, i) => beads.current.setMatrixAt(i, m))
    const col = new THREE.Color()
    data.leaves.forEach(({ m, c }, i) => {
      leaves.current.setMatrixAt(i, m)
      col.set(c > 0.5 ? '#2f7a45' : '#1d5232').offsetHSL(0, 0, (c - 0.5) * 0.06)
      leaves.current.setColorAt(i, col)
    })
    data.berries.forEach((m, i) => berries.current.setMatrixAt(i, m))
    data.sugar.forEach((m, i) => sugar.current.setMatrixAt(i, m))
    ;[drips, beads, leaves, berries, sugar].forEach((r) => {
      r.current.instanceMatrix.needsUpdate = true
      if (r.current.instanceColor) r.current.instanceColor.needsUpdate = true
    })
  }, [data])

  const starShape = useMemo(() => {
    const s = new THREE.Shape()
    const n = 5, ro = 1, ri = 0.45
    for (let i = 0; i < n * 2; i++) {
      const a = (i / (n * 2)) * Math.PI * 2 + Math.PI / 2
      const rr = i % 2 === 0 ? ro : ri
      const x = Math.cos(a) * rr, y = Math.sin(a) * rr
      i === 0 ? s.moveTo(x, y) : s.lineTo(x, y)
    }
    s.closePath()
    return s
  }, [])

  return (
    <group ref={ref} {...props}>
      {withBoard && <CakeBoard shape="round" finish={boardFinish} size={BOARD} />}
      <group position={[0, y0, 0]}>
        {/* sponge visible through bottom (dark fruit-cake base) */}
        <mesh position={[0, 0.5 * 0.16, 0]} material={MAT.sponge} castShadow receiveShadow>
          <cylinderGeometry args={[R * 0.99, R * 0.99, 0.16, segs]} />
        </mesh>
        {/* buttercream body */}
        <mesh position={[0, 0.16 + (H - 0.16) / 2, 0]} material={MAT.frosting} castShadow receiveShadow>
          <cylinderGeometry args={[R, R, H - 0.16, segs]} />
        </mesh>
        {/* satin ribbon band + gold piping */}
        <mesh position={[0, 0.34, 0]} material={MAT.ribbonRed} castShadow>
          <cylinderGeometry args={[R * 1.008, R * 1.008, 0.2, segs, 1, true]} />
        </mesh>
        <mesh position={[0, 0.235, 0]} material={MAT.gold}>
          <cylinderGeometry args={[R * 1.012, R * 1.012, 0.014, segs]} />
        </mesh>
        <mesh position={[0, 0.445, 0]} material={MAT.gold}>
          <cylinderGeometry args={[R * 1.012, R * 1.012, 0.014, segs]} />
        </mesh>
        {/* top frosting + rim */}
        <mesh position={[0, H + 0.01, 0]} material={MAT.frosting} castShadow>
          <cylinderGeometry args={[R * 1.005, R * 1.005, 0.04, segs]} />
        </mesh>
        <mesh position={[0, H, 0]} rotation-x={Math.PI / 2} material={MAT.frosting}>
          <torusGeometry args={[R * 0.995, 0.03, 12, segs]} />
        </mesh>
        <instancedMesh ref={drips} args={[null, null, data.drips.length]} material={MAT.frosting} castShadow>
          <sphereGeometry args={[1, 12, 10]} />
        </instancedMesh>
        <instancedMesh ref={beads} args={[null, null, data.beads.length]} material={MAT.frosting} castShadow>
          <sphereGeometry args={[0.07, 12, 10]} />
        </instancedMesh>
        {/* holly wreath */}
        <mesh position={[0, H + 0.08, 0]} rotation-x={Math.PI / 2} material={MAT.leaf} castShadow>
          <torusGeometry args={[0.5, 0.06, 8, 48]} />
        </mesh>
        <instancedMesh ref={leaves} args={[null, null, data.leaves.length]} castShadow>
          <sphereGeometry args={[1, 10, 8]} />
          <meshStandardMaterial roughness={0.5} />
        </instancedMesh>
        <instancedMesh ref={berries} args={[null, null, data.berries.length]} material={MAT.berry} castShadow>
          <sphereGeometry args={[1, 14, 12]} />
        </instancedMesh>
        <instancedMesh ref={sugar} args={[null, null, data.sugar.length]} material={MAT.sugar}>
          <sphereGeometry args={[1, 6, 5]} />
        </instancedMesh>
        {/* centre: gold star on a little pedestal of berries */}
        <mesh position={[0, H + 0.22, 0]} rotation={[-0.35, 0.4, 0]} scale={0.2} material={MAT.goldBright} castShadow>
          <extrudeGeometry args={[starShape, { depth: 0.28, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 2 }]} />
        </mesh>
        {/* two gold baubles on the wreath */}
        <mesh position={[0.46, H + 0.19, 0.2]} material={MAT.gold} castShadow>
          <sphereGeometry args={[0.095, 24, 18]} />
        </mesh>
        <mesh position={[-0.3, H + 0.18, -0.4]} material={MAT.ballRed} castShadow>
          <sphereGeometry args={[0.085, 24, 18]} />
        </mesh>
      </group>
    </group>
  )
})

/* ───────────────────────── ORNAMENTS ───────────────────────── */
const ORN = { gold: MAT.gold, champagne: MAT.champagne, red: MAT.ballRed, green: MAT.ballGreen }

export const Ornament = forwardRef(function Ornament({ color = 'gold', r = 0.3, ...props }, ref) {
  return (
    <group ref={ref} {...props}>
      <mesh material={ORN[color]} castShadow>
        <sphereGeometry args={[r, 32, 24]} />
      </mesh>
      <mesh position={[0, r * 1.02, 0]} material={MAT.goldBright}>
        <cylinderGeometry args={[r * 0.22, r * 0.26, r * 0.26, 16]} />
      </mesh>
      <mesh position={[0, r * 1.3, 0]} material={MAT.goldBright}>
        <torusGeometry args={[r * 0.12, r * 0.025, 8, 16]} />
      </mesh>
    </group>
  )
})

/* ───────────────────────── RIBBON ───────────────────────── */
export function Ribbon({ points, width = 0.3, twist = 3, finish = 'red', segments = 90, ...props }) {
  const geo = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)))
    const frames = curve.computeFrenetFrames(segments, false)
    const pos = [], uv = [], idx = []
    const q = new THREE.Quaternion()
    for (let i = 0; i <= segments; i++) {
      const t = i / segments
      const p = curve.getPoint(t)
      const tan = frames.tangents[i]
      const side = frames.binormals[i].clone().applyQuaternion(q.setFromAxisAngle(tan, t * twist * Math.PI))
      const a = p.clone().addScaledVector(side, width / 2)
      const b = p.clone().addScaledVector(side, -width / 2)
      pos.push(a.x, a.y, a.z, b.x, b.y, b.z)
      uv.push(0, t, 1, t)
      if (i < segments) {
        const k = i * 2
        idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2)
      }
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
    g.setIndex(idx)
    g.computeVertexNormals()
    return g
  }, [points, width, twist, segments])
  return <mesh geometry={geo} material={finish === 'gold' ? MAT.ribbonGold : MAT.ribbonRed} {...props} />
}

/* ───────────────────────── FIR BRANCH ───────────────────────── */
export function FirBranch({ length = 3.2, seed = 4, berries = 4, ...props }) {
  const ref = useRef()
  const count = device.needles
  const { mats, berryPos } = useMemo(() => {
    const r = rng(seed)
    const d = new THREE.Object3D()
    const up = new THREE.Vector3(0, 1, 0)
    const col = new THREE.Color()
    const mats = []
    for (let i = 0; i < count; i++) {
      const t = Math.pow(r(), 0.8)
      const roll = r() * Math.PI * 2
      const dir = new THREE.Vector3(0.5, Math.cos(roll) * 0.85, Math.sin(roll) * 0.85).normalize()
      const l = (0.35 + r() * 0.55) * (1 - t * 0.55) * (length / 3)
      d.position.set(t * length, 0, 0)
      d.quaternion.setFromUnitVectors(up, dir)
      d.scale.set(1, l * 1.6, 1)
      d.updateMatrix()
      col.set('#1f5a32').offsetHSL((r() - 0.5) * 0.03, (r() - 0.5) * 0.1, (r() - 0.5) * 0.08)
      mats.push({ m: d.matrix.clone(), c: col.clone() })
    }
    const berryPos = Array.from({ length: berries }, () => [r() * length * 0.8 + 0.2, (r() - 0.5) * 0.35, (r() - 0.5) * 0.35])
    return { mats, berryPos }
  }, [count, length, seed, berries])

  useLayoutEffect(() => {
    mats.forEach(({ m, c }, i) => {
      ref.current.setMatrixAt(i, m)
      ref.current.setColorAt(i, c)
    })
    ref.current.instanceMatrix.needsUpdate = true
    ref.current.instanceColor.needsUpdate = true
  }, [mats])

  return (
    <group {...props}>
      <mesh rotation-z={-Math.PI / 2} position={[length / 2, 0, 0]} material={MAT.wood}>
        <cylinderGeometry args={[0.02, 0.035, length, 6]} />
      </mesh>
      <instancedMesh ref={ref} args={[null, null, count]} material={MAT.needle}>
        <coneGeometry args={[0.022, 1, 4]} onUpdate={(g) => g.translate(0, 0.5, 0)} />
      </instancedMesh>
      {berryPos.map((p, i) => (
        <mesh key={i} position={p} material={MAT.berry}>
          <sphereGeometry args={[0.07, 14, 12]} />
        </mesh>
      ))}
    </group>
  )
}
