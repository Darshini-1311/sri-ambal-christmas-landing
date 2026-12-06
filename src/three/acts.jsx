import * as THREE from 'three'
import { useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { store } from '../lib/store'
import { device } from '../lib/device'
import { clamp, lerp, seg, sm, kf, easeOut, easeIn, easeInOut } from '../lib/utils'
import { Blob, BOX, CAKE, Cake, CakeBox, CakeBoard, FirBranch, Ribbon, boardThickness } from './models'
import { FloatingOrnaments, Particles } from './fx'

/* ───────────────────────── layout helper ───────────────────────── */
export function layoutFor(aspect) {
  const portrait = aspect < 0.9
  const fit = aspect >= 1.55 ? 1 : 1 + (1.55 - aspect) * 0.85
  return { aspect, portrait, fit }
}
export function useLayout() {
  const size = useThree((s) => s.size)
  return layoutFor(size.width / size.height)
}

const actScale = (p, enter = true, exit = true) =>
  Math.max(1e-4, (enter ? easeOut(seg(p, 0, 0.07)) : 1) * (exit ? 1 - easeIn(seg(p, 0.94, 1)) : 1))

const TAU = Math.PI * 2
export const INTRO_SECONDS = 10.4

/* ═══════════════════════════ 1 · CINEMATIC HERO ═══════════════════════════ */
function heroCam(p, T, lay) {
  const o = easeInOut(seg(T, 2.0, 9.8))
  return {
    az: 0.62 - (1 - o) * Math.PI * 1.45 + p * 0.9,
    el: 0.26 + 0.3 * Math.sin(Math.PI * seg(T, 2.2, 9.6)) + 0.1 * easeInOut(seg(T, 8.5, 10.2)) + (1 - seg(T, 0, 2.4)) * 0.1,
    dist: lerp(14, 9.6, easeOut(seg(T, 0, 10.4))) + p * 3,
    t: [0, 0.75 + p * 1.2, 0],
    sx: lay.portrait ? 0 : 0.17,
    sy: lay.portrait ? -0.04 : 0,
  }
}

const HERO_ORN = [
  { pos: [-4.6, 2.2, 1.5], r: 0.42, color: 'gold', phase: 0 },
  { pos: [4.8, 3.6, -1.2], r: 0.34, color: 'red', phase: 1.3 },
  { pos: [-3.2, 4.4, -2.8], r: 0.28, color: 'champagne', phase: 2.1 },
  { pos: [5.4, 0.9, 2.4], r: 0.3, color: 'gold', phase: 3.4 },
  { pos: [-5.8, 0.7, -1.4], r: 0.3, color: 'red', phase: 4.2 },
  { pos: [2.6, 5.2, 1.2], r: 0.26, color: 'green', phase: 5.1 },
  { pos: [-1.2, 5.5, 2.4], r: 0.22, color: 'gold', phase: 5.9 },
]
const RIB_A = [[-9, 3.5, -4], [-4, 5, -6], [1, 2.2, -7], [6, 4.8, -5], [10, 2.5, -3]]
const RIB_B = [[-9, 0.8, -3], [-3, 2, -5.5], [2, 0.2, -6], [7, 1.8, -4.5], [10, 0.6, -2]]

export function CinematicHeroScene() {
  const root = useRef(), spin = useRef(), lid = useRef(), cake = useRef(), boxG = useRef(), rib = useRef()
  const lay = useLayout()
  useFrame(({ clock }) => {
    const T = store.get('intro')
    const p = store.smooth.hero
    root.current.scale.setScalar(actScale(p, false, true))
    root.current.visible = p < 0.998

    // box rises in, lid opens, cake descends & settles, lid closes
    const e = easeOut(seg(T, 1.3, 2.8))
    boxG.current.visible = T > 1.3
    boxG.current.position.y = -(1 - e) * 2.4
    boxG.current.scale.setScalar(0.6 + 0.4 * e)
    const open = sm(T, 2.9, 4.6) * (1 - sm(T, 7.4, 8.9))
    lid.current.rotation.x = -open * BOX.LID_ANGLE

    cake.current.visible = T > 1.8 && T < 8.9
    cake.current.position.y = kf(T, [[1.8, 8.5], [5.0, 3.3], [7.2, 0.04]])
    cake.current.rotation.y = (1 - sm(T, 1.8, 7.2)) * TAU * 1.2
    cake.current.scale.setScalar(0.6 + 0.4 * seg(T, 1.8, 3.2))

    // after the intro the product turns slowly like a showroom turntable
    const idle = device.reduced ? 0 : Math.max(0, T - INTRO_SECONDS) * 0.1
    spin.current.rotation.y = idle + p * Math.PI * 0.7
    rib.current.rotation.y = clock.elapsedTime * 0.03
    rib.current.scale.setScalar(Math.max(1e-4, sm(T, 0.3, 2.6)))
  })
  return (
    <group ref={root}>
      <group ref={spin}>
        <group ref={boxG}>
          <CakeBox lidRef={lid} />
          {!device.shadows && <Blob size={6} opacity={0.5} />}
        </group>
        <Cake ref={cake} withBoard boardFinish="gold" />
      </group>
      <group ref={rib}>
        <Ribbon points={RIB_A} width={0.5} twist={2.5} finish="gold" />
        <Ribbon points={RIB_B} width={0.42} twist={3.5} finish="red" />
      </group>
      <FloatingOrnaments items={HERO_ORN} visible={(i) => sm(store.get('intro'), 0.7 + i * 0.28, 2.4 + i * 0.28)} />
    </group>
  )
}

/* ═══════════════════════════ 2 · CAKE BOXES ═══════════════════════════ */
function boxCam(p, _T, lay) {
  return {
    az: kf(p, [[0, 0.1], [0.5, 0.4], [0.84, 0.5], [1, 0.2]]),
    el: kf(p, [[0, 0.3], [0.4, 0.5], [0.55, 0.62], [0.7, 0.4], [0.84, 0.3], [1, 0.3]]),
    dist: kf(p, [[0, 10.5], [0.3, 12], [0.7, 11.5], [0.84, 7.4], [1, 8.4]]),
    t: [0, kf(p, [[0, 0.8], [0.35, 1.5], [0.7, 1.4], [0.84, 1.1], [1, 0.9]]), 0],
    sx: lay.portrait ? 0 : 0.16,
    sy: lay.portrait ? -0.1 : 0,
  }
}
const BOX_ORN = [
  { pos: [-4.2, 1.8, 1.8], r: 0.34, color: 'gold', phase: 0.4 },
  { pos: [4.4, 3.2, -1.5], r: 0.3, color: 'red', phase: 1.9 },
  { pos: [-3.6, 4.2, -2.4], r: 0.24, color: 'champagne', phase: 3 },
  { pos: [4.0, 0.9, 2.6], r: 0.26, color: 'green', phase: 4.4 },
]

export function CakeBox3DScene() {
  const root = useRef(), lid = useRef(), cake = useRef(), boxG = useRef()
  useFrame(() => {
    const p = store.smooth.box
    root.current.scale.setScalar(actScale(p))
    root.current.visible = p > 0.002 && p < 0.998
    boxG.current.rotation.y = kf(p, [[0, -2.7], [0.2, 0.25], [0.8, 0.25], [1, 0.25 + TAU * 0.9]])
    const open = sm(p, 0.2, 0.4) * (1 - sm(p, 0.72, 0.82))
    lid.current.rotation.x = -open * BOX.LID_ANGLE
    cake.current.visible = p > 0.28 && p < 0.8
    cake.current.position.y = kf(p, [[0.28, 7.5], [0.46, 3.2], [0.5, 3.2], [0.68, 0.04]])
    cake.current.rotation.y = (1 - sm(p, 0.28, 0.68)) * TAU
    cake.current.scale.setScalar(0.6 + 0.4 * seg(p, 0.28, 0.4))
  })
  return (
    <group ref={root}>
      <group ref={boxG}>
        <CakeBox lidRef={lid} />
        <Cake ref={cake} withBoard boardFinish="gold" />
      </group>
      {!device.shadows && <Blob size={6} opacity={0.5} />}
      <FloatingOrnaments items={BOX_ORN} />
    </group>
  )
}

/* ═══════════════════════════ 3 · CAKE BASES ═══════════════════════════ */
const SIZES = [1.0, 1.4, 1.8]           // relative sizes only – no physical dimensions are claimed
const TYPES = [
  { key: 'rg', shape: 'round', finish: 'gold', row: 1, col: -1, from: [-11, 3, 2], label: 'Round · Gold' },
  { key: 'rw', shape: 'round', finish: 'white', row: 1, col: 1, from: [11, 3, 2], label: 'Round · White' },
  { key: 'sg', shape: 'square', finish: 'gold', row: -1, col: -1, from: [-3, 9, -6], label: 'Square · Gold' },
  { key: 'sw', shape: 'square', finish: 'white', row: -1, col: 1, from: [4, 9, -5], label: 'Square · White' },
]
const homeOf = (t, lay) => [t.col * (lay.portrait ? 1.45 : 2.7), 0, t.row * (lay.portrait ? 1.8 : 1.9)]
const FINAL_SCALE = 1.35

function basesCam(p, _T, lay) {
  const homes = TYPES.map((t) => homeOf(t, lay))
  // closeups: focus each board in turn between p = .24 and .56
  const f = seg(p, 0.24, 0.56) * 4
  const i = Math.min(3, Math.floor(f))
  const fr = f - i
  const k = easeInOut(seg(fr, 0.55, 1))
  const a = homes[i], b = homes[Math.min(3, i + 1)]
  const closeW = sm(p, 0.2, 0.26) * (1 - sm(p, 0.56, 0.62))
  const focus = [lerp(a[0], b[0], k), 0.45, lerp(a[2], b[2], k)]
  const wide = [0, 0.4, 0]
  const fin = sm(p, 0.74, 0.86)
  const tgt = [0, 0, 0].map((_, n) => lerp(lerp(wide[n], focus[n], closeW), n === 1 ? 0.7 : 0, fin))
  const idx = i + k
  return {
    az: lerp(lerp(0.35 + p * 0.5, 0.7 + idx * 0.55, closeW), 0.4 + ((p - 0.88) / 0.12) * Math.PI * 1.4, sm(p, 0.86, 0.9)),
    el: kf(p, [[0, 0.5], [0.22, 0.36], [0.26, 0.16], [0.56, 0.16], [0.64, 0.44], [0.8, 0.42], [0.9, 0.3], [1, 0.26]]),
    dist: kf(p, [[0, 13], [0.22, 12], [0.26, 5], [0.56, 5], [0.64, 12.5], [0.8, 12], [0.9, 8.5], [1, 7.2]]) * (lay.portrait ? 0.82 : 1),
    t: tgt,
    sx: 0,
    sy: lay.portrait ? -0.06 : 0,
  }
}

export function CakeBase3DScene() {
  const root = useRef()
  const groups = useRef([])
  const minis = useRef([])   // [typeIdx][sizeIdx]
  const cake = useRef()
  const lay = useLayout()
  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    const p = store.smooth.bases
    root.current.scale.setScalar(actScale(p))
    root.current.visible = p > 0.002 && p < 0.998
    const stackOpen = sm(p, 0.56, 0.66) * (1 - sm(p, 0.72, 0.8))
    const fin = sm(p, 0.74, 0.86)
    const settle = sm(p, 0.78, 0.88)
    const f = seg(p, 0.24, 0.56) * 4

    TYPES.forEach((ty, i) => {
      const g = groups.current[i]
      const e = sm(p, 0.015 + 0.02 * i, 0.15 + 0.025 * i)
      const home = homeOf(ty, lay)
      const out = (1 - e)
      // other boards leave in the finale, the round gold one moves to centre stage
      const keep = i === 0
      const leave = sm(p, 0.7, 0.8)
      const px = keep ? lerp(home[0], 0, fin) : home[0] + Math.sign(ty.col) * 6 * leave
      const pz = keep ? lerp(home[2], 0, fin) : home[2]
      const hover = lerp(0.7 + (device.reduced ? 0 : Math.sin(t * 0.8 + i) * 0.1), 0, keep ? settle : 0)
      g.position.set(px + ty.from[0] * out, hover + ty.from[1] * out + (keep ? 0 : leave * 5), pz + ty.from[2] * out)
      const focusW = Math.max(0, 1 - Math.abs(f - i - 0.5) * 1.6) * sm(p, 0.22, 0.26) * (1 - sm(p, 0.56, 0.6))
      const calm = keep ? settle : 0
      g.rotation.x = lerp(lerp(0.22 * Math.sin(t * 0.5 + i), 0.55, focusW), 0, calm) + out * 4
      g.rotation.z = lerp(0.12 * Math.cos(t * 0.45 + i), 0, calm)
      g.rotation.y = out * 6 + (device.reduced ? 0 : t * 0.22 * (i % 2 ? -1 : 1))
      const s = (keep ? lerp(1, FINAL_SCALE, fin) : 1 + (1 - leave) * 0) * (1 + 0.12 * focusW) * (keep ? 1 : 1 - leave)
      g.scale.setScalar(Math.max(1e-4, s) * (e > 0.001 ? 1 : 1e-4))

      // layered sizes: small on top → large at the bottom
      SIZES.forEach((_, j) => {
        const m = minis.current[i][j]
        if (j === 2) return
        const open = keep ? stackOpen : stackOpen
        m.position.y = (2 - j) * 0.6 * open + boardThickness(SIZES[2]) * 0.2
        m.scale.setScalar(Math.max(1e-4, easeOut(seg(open, 0, 0.3))))
      })
    })

    // Christmas cake descends onto the gold round base
    const bt = boardThickness(SIZES[2]) * FINAL_SCALE
    cake.current.visible = p > 0.77
    cake.current.position.y = kf(p, [[0.77, 6.5], [0.9, bt]])
    cake.current.rotation.y = (1 - sm(p, 0.77, 0.9)) * Math.PI * 1.5 + (device.reduced ? 0 : t * 0.1)
    cake.current.scale.setScalar(0.7 + 0.3 * seg(p, 0.77, 0.84))
  })
  return (
    <group ref={root}>
      {TYPES.map((ty, i) => (
        <group key={ty.key} ref={(el) => (groups.current[i] = el)}>
          {SIZES.map((s, j) => (
            <CakeBoard
              key={j}
              ref={(el) => ((minis.current[i] ||= [])[j] = el)}
              shape={ty.shape}
              finish={ty.finish}
              size={s}
            />
          ))}
        </group>
      ))}
      <Cake ref={cake} />
      {!device.shadows && <Blob size={7} opacity={0.35} position={[0, 0.004, 0]} />}
    </group>
  )
}

/* ═══════════════════════════ 4 · CHRISTMAS SPECIAL ═══════════════════════════ */
const xmasHomes = (lay) =>
  lay.portrait
    ? { cake: [0, 0, -2.0], box: [0, 0, 1.7], boxYaw: 0 }
    : { cake: [-2.3, 0, 0.2], box: [3.2, 0, 0.3], boxYaw: -0.3 }

function xmasCam(p, _T, lay) {
  const h = xmasHomes(lay)
  const mid = [(h.cake[0] + h.box[0]) / 2, 0, (h.cake[2] + h.box[2]) / 2]
  const w = sm(p, 0.3, 0.6)
  return {
    az: kf(p, [[0, 0.25], [1, 0.45]]),
    el: lay.portrait ? kf(p, [[0, 0.42], [0.5, 0.55], [1, 0.5]]) : kf(p, [[0, 0.28], [0.5, 0.4], [1, 0.34]]),
    dist: kf(p, [[0, 11], [0.3, 9.5], [0.5, 10.5], [0.76, 10], [1, 15.5]]) * (lay.portrait ? 1.08 : 1),
    t: [lerp(h.cake[0], mid[0], w), kf(p, [[0, 0.9], [0.5, 1.5], [0.58, 2.3], [0.68, 2.0], [0.8, 1.3], [1, 1.1]]), lerp(h.cake[2], mid[2], w)],
    sx: 0,
    sy: lay.portrait ? -0.04 : 0,
  }
}

const XMAS_ORN = [
  { pos: [-5.5, 2.6, 1.2], r: 0.4, color: 'gold', phase: 0.2 },
  { pos: [5.8, 4.2, -2.0], r: 0.36, color: 'red', phase: 1.5 },
  { pos: [0.4, 5.4, -3.6], r: 0.3, color: 'champagne', phase: 2.7 },
  { pos: [-4.2, 4.8, -3], r: 0.28, color: 'green', phase: 3.8 },
  { pos: [5.0, 1.3, 3.2], r: 0.3, color: 'gold', phase: 4.9 },
  { pos: [-6.4, 0.9, -1.0], r: 0.26, color: 'red', phase: 5.8 },
]

export function Garland({ lay }) {
  // fir branches + ribbons that frame the Christmas scenes
  return (
    <group>
      <FirBranch position={[-7.2, 1.2, -3.4]} rotation={[0.1, -0.35, 0.22]} length={4} seed={5} />
      <FirBranch position={[7.6, 2.4, -4]} rotation={[0.1, Math.PI + 0.3, -0.3]} length={4.4} seed={9} />
      {!lay.portrait && <FirBranch position={[-6.4, 5.2, -5]} rotation={[0, -0.2, -0.5]} length={3.2} seed={12} />}
      <Ribbon points={[[-9, 2.2, -6], [-3, 3.4, -7.5], [3, 1.6, -7], [9, 3, -6]]} width={0.5} twist={2.5} finish="red" />
      <Ribbon points={[[-9, 0.9, -5.5], [-3, 2, -7], [3, 0.4, -6.5], [9, 1.6, -5.5]]} width={0.34} twist={3} finish="gold" />
    </group>
  )
}

export function ChristmasScene() {
  const root = useRef(), lid = useRef(), cake = useRef(), boxG = useRef()
  const lay = useLayout()
  useFrame(() => {
    const p = store.smooth.xmas
    const h = xmasHomes(lay)
    root.current.scale.setScalar(actScale(p, true, false))
    root.current.visible = p > 0.002 && store.get('active') < 4
    // cake turns slowly on its gold base, then is lifted into the box
    const lift = sm(p, 0.5, 0.58), move = sm(p, 0.56, 0.68), lower = sm(p, 0.68, 0.78)
    cake.current.position.set(lerp(h.cake[0], h.box[0], move), 3.4 * lift * (1 - lower) + 0.04 * lower, lerp(h.cake[2], h.box[2], move))
    cake.current.rotation.y = kf(p, [[0, 0], [0.3, TAU], [0.5, TAU * 1.25], [0.78, TAU * 1.5]])
    // box slides in from the right and opens
    const bE = easeOut(seg(p, 0.26, 0.42))
    boxG.current.visible = p > 0.26
    boxG.current.position.set(h.box[0] + 9 * (1 - bE), 0, h.box[2])
    boxG.current.rotation.y = h.boxYaw + (1 - bE) * 1.6
    lid.current.rotation.x = -sm(p, 0.4, 0.52) * BOX.LID_ANGLE
  })
  return (
    <group ref={root}>
      <Cake ref={cake} withBoard boardFinish="gold" />
      <group ref={boxG}>
        <CakeBox lidRef={lid} />
      </group>
      {!device.shadows && <Blob size={8} opacity={0.35} />}
      <Garland lay={lay} />
      <FloatingOrnaments items={XMAS_ORN} />
    </group>
  )
}

/* ═══════════════════════════ 5 · FINAL CTA ═══════════════════════════ */
function finalCam(p, _T, lay) {
  return {
    az: lerp(0.2, 0.65, easeInOut(p)),
    el: lerp(0.28, 0.36, p),
    dist: lerp(8, 15, easeOut(p)) * (lay.portrait ? 0.85 : 1),
    t: [0, 1.0, 0],
    sx: 0,
    sy: lay.portrait ? 0.22 : 0.2,
  }
}

export function FinalScene() {
  const root = useRef(), lid = useRef(), cake = useRef(), boxG = useRef()
  const lay = useLayout()
  useFrame(({ clock }) => {
    const p = store.smooth.final
    const t = clock.elapsedTime
    const h = lay.portrait ? { cake: [0, 0, -1.9], box: [0, 0, 1.9] } : { cake: [-2.2, 0, 0.1], box: [2.7, 0, 0.3] }
    root.current.scale.setScalar(actScale(p, false, false))
    root.current.visible = store.get('active') === 4
    cake.current.position.set(h.cake[0], 0, h.cake[2])
    cake.current.rotation.y = device.reduced ? 0.3 : t * 0.18
    boxG.current.position.set(...h.box)
    boxG.current.rotation.y = (lay.portrait ? 0 : -0.35) + (device.reduced ? 0 : Math.sin(t * 0.25) * 0.15)
    lid.current.rotation.x = 0
  })
  return (
    <group ref={root}>
      <Cake ref={cake} withBoard boardFinish="gold" />
      <group ref={boxG}>
        <CakeBox lidRef={lid} />
      </group>
      {!device.shadows && <Blob size={9} opacity={0.35} />}
      <Garland lay={lay} />
      <FloatingOrnaments items={XMAS_ORN} />
      <Particles count={Math.round(device.dust * 1.4)} color="#ffd57a" size={12} speed={0.22} sway={0.6} additive soft={0.5} box={[16, 10, 10]} position={[0, 2, 0]} />
    </group>
  )
}

export const CAMERAS = { hero: heroCam, box: boxCam, bases: basesCam, xmas: xmasCam, final: finalCam }
