// Offline render mode (?render=name): draws one product composition on a transparent canvas.
// scripts/render-products.mjs screenshots these into /public/renders/*.png so the product
// collection and the no-WebGL fallback use real renders of the same 3D models.
import * as THREE from 'three'
import { useEffect, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { BOX, Cake, CakeBox, CakeBoard } from './models'
import { Floor, Lights, Particles } from './fx'
import { Garland } from './acts'
import { FloatingOrnaments } from './fx'

const SIZES = [1.0, 1.4, 1.8]

function Stack({ shape, finish, position = [0, 0, 0], spacing = 0.5, scale = 1 }) {
  return (
    <group position={position} scale={scale}>
      {SIZES.map((s, j) => <CakeBoard key={j} shape={shape} finish={finish} size={s} position={[0, (2 - j) * spacing, 0]} rotation-y={j * 0.35} />)}
    </group>
  )
}

function Box({ open = 1, cake = true, ...p }) {
  const lid = useRef()
  useEffect(() => { lid.current.rotation.x = -open * BOX.LID_ANGLE }, [open])
  return (
    <group {...p}>
      <CakeBox lidRef={lid} />
      {cake && <Cake withBoard boardFinish="gold" position={[0, 0.04, 0]} rotation-y={0.5} />}
    </group>
  )
}

const SCENES = {
  hero: { cam: [0.6, 0.4, 11, 0, 0.8, 0], el: () => <Box open={0} cake={false} rotation-y={0.3} /> },
  'cake-box': { cam: [0.55, 0.46, 10.4, 0, 1.0, 0], el: () => <Box open={1} /> },
  'round-gold': { cam: [0.5, 0.3, 5.6, 0, 0.5, 0], el: () => <Stack shape="round" finish="gold" /> },
  'round-white': { cam: [0.5, 0.3, 5.6, 0, 0.5, 0], el: () => <Stack shape="round" finish="white" /> },
  'square-gold': { cam: [0.5, 0.3, 5.6, 0, 0.5, 0], el: () => <Stack shape="square" finish="gold" /> },
  'square-white': { cam: [0.5, 0.3, 5.6, 0, 0.5, 0], el: () => <Stack shape="square" finish="white" /> },
  bases: {
    cam: [0.4, 0.4, 13, 0, 0.3, 0],
    el: () => (
      <>
        <Stack shape="round" finish="gold" position={[-2.5, 0, 1.6]} />
        <Stack shape="round" finish="white" position={[2.5, 0, 1.6]} />
        <Stack shape="square" finish="gold" position={[-2.5, 0, -1.8]} />
        <Stack shape="square" finish="white" position={[2.5, 0, -1.8]} />
      </>
    ),
  },
  christmas: {
    cam: [0.25, 0.3, 19, 0.3, 1.3, 0],
    el: () => (
      <>
        <Cake withBoard boardFinish="gold" position={[-2.4, 0, 0.3]} rotation-y={0.6} />
        <Box open={1} cake={false} position={[3.1, 0, 0.3]} rotation-y={-0.3} />
        <Garland lay={{ portrait: false }} />
        <FloatingOrnaments items={[
          { pos: [-5.5, 2.6, 1.2], r: 0.4, color: 'gold', phase: 0 }, { pos: [5.8, 4.2, -2], r: 0.36, color: 'red', phase: 1.5 },
          { pos: [0.4, 5.4, -3.6], r: 0.3, color: 'champagne', phase: 2.7 }, { pos: [5, 1.3, 3.2], r: 0.3, color: 'gold', phase: 4.9 },
        ]} />
        <Particles count={90} color="#ffd57a" size={12} speed={0} sway={0.4} additive soft={0.5} box={[16, 9, 8]} position={[0, 2, 0]} />
      </>
    ),
  },
}

function Cam({ cfg }) {
  const camera = useThree((s) => s.camera)
  const gl = useThree((s) => s.gl)
  const n = useRef(0)
  useEffect(() => {
    const [az, el, d, tx, ty, tz] = cfg.cam
    camera.position.set(tx + d * Math.sin(az) * Math.cos(el), ty + d * Math.sin(el), tz + d * Math.cos(az) * Math.cos(el))
    camera.lookAt(tx, ty, tz)
  }, [cfg, camera])
  useFrame(() => { if (++n.current === 8) document.body.dataset.ready = '1' })
  return null
}

export default function RenderView({ name }) {
  useEffect(() => { document.documentElement.style.background = 'transparent'; document.body.style.background = 'transparent' }, [])
  const cfg = SCENES[name] || SCENES['cake-box']
  return (
    <div style={{ position: 'fixed', inset: 0, background: 'transparent' }}>
      <Canvas
        dpr={1.5}
        shadows="soft"
        camera={{ fov: 30, near: 0.1, far: 90 }}
        gl={{ antialias: true, alpha: true, preserveDrawingBuffer: true }}
        onCreated={({ gl }) => { gl.setClearColor(0, 0); gl.toneMapping = THREE.ACESFilmicToneMapping; gl.toneMappingExposure = 1.05 }}
      >
        <Lights />
        <Floor />
        <Cam cfg={cfg} />
        {cfg.el()}
      </Canvas>
    </div>
  )
}
