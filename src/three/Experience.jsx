import * as THREE from 'three'
import { useEffect, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { PerformanceMonitor } from '@react-three/drei'
import { device } from '../lib/device'
import { store, ACTS } from '../lib/store'
import { damp } from '../lib/utils'
import { useStore } from '../lib/useStore'
import { Atmosphere, Floor, Lights } from './fx'
import {
  CAMERAS, CakeBase3DScene, CakeBox3DScene, ChristmasScene, CinematicHeroScene, FinalScene, layoutFor,
} from './acts'

const FORCED = typeof location !== 'undefined' && new URLSearchParams(location.search).has('quality')
const pointer = { x: 0, y: 0 }
if (typeof window !== 'undefined' && !device.touch) {
  window.addEventListener('pointermove', (e) => {
    pointer.x = (e.clientX / window.innerWidth) * 2 - 1
    pointer.y = (e.clientY / window.innerHeight) * 2 - 1
  }, { passive: true })
}

function Rig() {
  const camera = useThree((s) => s.camera)
  const size = useThree((s) => s.size)
  const cur = useRef({ az: 0.5, el: 0.3, dist: 14, t: new THREE.Vector3(0, 1, 0), sx: 0, sy: 0, init: false, px: 0, py: 0, last: 'hero', frames: 0, slow: 0 })
  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 0.05)
    // Frame-rate safety valve: if a device stays under ~11fps for a sustained stretch, drop to the
    // static fallback visuals rather than let the page feel stuck. (Skipped when quality is forced via URL.)
    const k0 = cur.current
    if (!FORCED && k0.frames > 60 && !document.hidden) {
      k0.slow = rawDt > 0.09 ? k0.slow + 1 : Math.max(0, k0.slow - 3)
      if (k0.slow > 100) store.set('lost', true)
    }
    if (cur.current.frames < 14 && ++cur.current.frames === 14) store.set('ready', true)
    // smooth the raw scroll progress so scenes glide instead of snapping to the scroll wheel
    ACTS.forEach((id) => { store.smooth[id] = damp(store.smooth[id], store.get(id), 6, dt) })

    const aspect = size.width / size.height
    const lay = layoutFor(aspect)
    const active = store.get('active')
    if (active >= 0) cur.current.last = ACTS[active]
    const id = cur.current.last
    const c = CAMERAS[id](store.smooth[id], store.get('intro'), lay)

    const k = cur.current
    const L = k.init ? 5 : 1000
    k.init = true
    k.az = damp(k.az, c.az, L, dt)
    k.el = damp(k.el, c.el, L, dt)
    k.dist = damp(k.dist, c.dist, L, dt)
    k.sx = damp(k.sx, c.sx, L, dt)
    k.sy = damp(k.sy, c.sy, L, dt)
    k.t.set(damp(k.t.x, c.t[0], L, dt), damp(k.t.y, c.t[1], L, dt), damp(k.t.z, c.t[2], L, dt))
    k.px = damp(k.px, pointer.x, 3, dt)
    k.py = damp(k.py, pointer.y, 3, dt)

    const par = device.reduced || device.touch ? 0 : 1
    const az = k.az + k.px * 0.07 * par
    const el = k.el - k.py * 0.035 * par
    const dist = k.dist * lay.fit * 1.22
    camera.position.set(
      k.t.x + dist * Math.sin(az) * Math.cos(el),
      k.t.y + dist * Math.sin(el),
      k.t.z + dist * Math.cos(az) * Math.cos(el),
    )
    camera.lookAt(k.t)
    const visH = 2 * dist * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2))
    camera.translateX(-k.sx * visH * aspect)
    camera.translateY(-k.sy * visH)
  })
  return null
}

export default function Experience() {
  const render = useStore('render')
  const lost = useStore('lost')
  const [maxDpr, setMaxDpr] = useState(device.dpr[1])
  useEffect(() => () => {}, [])
  if (lost) return null
  return (
    <div className="fixed inset-0 z-0" style={{ pointerEvents: 'none', touchAction: 'pan-y' }} aria-hidden="true">
      <Canvas
        frameloop={render ? 'always' : 'never'}
        dpr={[1, maxDpr]}
        shadows={device.shadows ? 'soft' : false}
        camera={{ fov: 30, near: 0.1, far: 90, position: [0, 3, 14] }}
        gl={{ antialias: device.antialias, alpha: true, powerPreference: 'high-performance', stencil: false }}
        style={{ pointerEvents: 'none', touchAction: 'pan-y' }}
        onCreated={({ gl }) => {
          gl.setClearColor(0x000000, 0)
          gl.toneMapping = THREE.ACESFilmicToneMapping
          gl.toneMappingExposure = 1.05
          gl.domElement.addEventListener('webglcontextlost', (e) => { e.preventDefault(); store.set('lost', true) })
        }}
      >
        <PerformanceMonitor onDecline={() => setMaxDpr((v) => Math.max(1, v - 0.25))} />
        <Lights />
        <Floor />
        <Atmosphere />
        <Rig />
        <CinematicHeroScene />
        <CakeBox3DScene />
        <CakeBase3DScene />
        <ChristmasScene />
        <FinalScene />
      </Canvas>
    </div>
  )
}
