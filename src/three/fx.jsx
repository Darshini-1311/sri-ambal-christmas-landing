import * as THREE from 'three'
import { useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { Environment, Lightformer } from '@react-three/drei'
import { device } from '../lib/device'
import { rng } from '../lib/utils'
import { Ornament } from './models'

/* ───────────── GPU particles: snow / gold dust / bokeh in one shader ───────────── */
const vert = /* glsl */ `
  uniform float uTime; uniform float uSize; uniform float uSpeed; uniform float uSway; uniform vec3 uBox; uniform float uPx;
  attribute vec4 aSeed;
  varying float vA;
  void main(){
    vec3 p = position;
    float t = uTime * uSpeed;
    p.y = mod(p.y - t * (0.5 + aSeed.x), uBox.y) - uBox.y * 0.5;
    p.x += sin(uTime * 0.4 + aSeed.y * 6.283) * uSway;
    p.z += cos(uTime * 0.3 + aSeed.z * 6.283) * uSway;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    float tw = 0.65 + 0.35 * sin(uTime * 1.6 + aSeed.w * 40.0);
    gl_PointSize = uSize * uPx * (0.5 + aSeed.x) * (9.0 / -mv.z);
    vA = tw;
  }
`
const frag = /* glsl */ `
  uniform vec3 uColor; uniform float uOpacity; uniform float uSoft;
  varying float vA;
  void main(){
    float d = length(gl_PointCoord - 0.5);
    float a = smoothstep(0.5, 0.5 - uSoft, d);
    if (a < 0.01) discard;
    gl_FragColor = vec4(uColor, a * uOpacity * vA);
  }
`

export function Particles({ count, color = '#ffffff', size = 14, speed = 0.4, sway = 0.25, box = [24, 14, 14], opacity = 1, soft = 0.35, additive = false, ...props }) {
  const mat = useRef()
  const { geo, uniforms } = useMemo(() => {
    const r = rng(count * 7 + (additive ? 3 : 1))
    const pos = new Float32Array(count * 3)
    const seed = new Float32Array(count * 4)
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (r() - 0.5) * box[0]
      pos[i * 3 + 1] = r() * box[1]
      pos[i * 3 + 2] = (r() - 0.5) * box[2]
      seed.set([r(), r(), r(), r()], i * 4)
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    g.setAttribute('aSeed', new THREE.BufferAttribute(seed, 4))
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 60)
    return {
      geo: g,
      uniforms: {
        uTime: { value: 0 }, uSize: { value: size }, uSpeed: { value: speed }, uSway: { value: sway },
        uBox: { value: new THREE.Vector3(...box) }, uColor: { value: new THREE.Color(color) },
        uOpacity: { value: opacity }, uSoft: { value: soft }, uPx: { value: 1 },
      },
    }
  }, [count]) // eslint-disable-line
  const gl = useThree((s) => s.gl)
  useFrame((_, dt) => {
    uniforms.uTime.value += dt * (device.reduced ? 0.25 : 1)
    uniforms.uPx.value = gl.getPixelRatio()
    uniforms.uOpacity.value = opacity
  })
  return (
    <points geometry={geo} frustumCulled={false} {...props}>
      <shaderMaterial ref={mat} uniforms={uniforms} vertexShader={vert} fragmentShader={frag} transparent depthWrite={false} blending={additive ? THREE.AdditiveBlending : THREE.NormalBlending} />
    </points>
  )
}

/** Always-on festive atmosphere: snow, golden dust and (higher tiers) soft bokeh. */
export function Atmosphere() {
  return (
    <group position={[0, 3, 0]}>
      <Particles count={device.snow} color="#fff6ee" size={13} speed={0.55} sway={0.35} opacity={0.9} />
      <Particles count={device.dust} color="#f6cf72" size={9} speed={0.18} sway={0.5} opacity={1} additive soft={0.5} box={[20, 12, 12]} />
      {device.bokeh > 0 && (
        <Particles count={device.bokeh} color="#ffcf7a" size={55} speed={0.12} sway={0.6} opacity={0.07} additive soft={0.12} box={[22, 12, 8]} position={[0, 0, 4]} />
      )}
    </group>
  )
}

/* ───────────────────────── lighting & studio environment ───────────────────────── */
export function Lights() {
  const key = useRef()
  return (
    <>
      <ambientLight intensity={0.35} color="#ffe6dc" />
      <hemisphereLight args={['#ffd9c8', '#4a0610', 0.45]} />
      <directionalLight
        ref={key}
        position={[5, 9, 6]}
        intensity={2.6}
        color="#fff0dd"
        castShadow={device.shadows}
        shadow-mapSize={[1536, 1536]}
        shadow-bias={-0.0004}
        shadow-normalBias={0.03}
        shadow-camera-left={-9}
        shadow-camera-right={9}
        shadow-camera-top={9}
        shadow-camera-bottom={-9}
        shadow-camera-near={1}
        shadow-camera-far={30}
      />
      <pointLight position={[-6, 3, -4]} intensity={60} color="#ff4a3a" distance={22} />
      <pointLight position={[6, 2.5, -5]} intensity={50} color="#ffc66a" distance={22} />
      {/* procedural studio reflections – no HDR download needed */}
      <Environment resolution={device.tier === 'high' ? 256 : 128} frames={1} environmentIntensity={0.9}>
        <color attach="background" args={['#2a0508']} />
        <Lightformer form="rect" intensity={5} position={[0, 6, 4]} scale={[14, 5, 1]} color="#fff1dc" />
        <Lightformer form="rect" intensity={3.5} position={[-8, 2, 2]} rotation-y={Math.PI / 2} scale={[10, 4, 1]} color="#ff6a58" />
        <Lightformer form="rect" intensity={3} position={[8, 2, 0]} rotation-y={-Math.PI / 2} scale={[10, 4, 1]} color="#ffd9a0" />
        <Lightformer form="ring" intensity={4} position={[0, 4, -8]} scale={6} color="#ffc060" />
        <Lightformer form="rect" intensity={1.5} position={[0, -3, 5]} scale={[12, 3, 1]} color="#a01526" />
        <Lightformer form="rect" intensity={4} position={[-5, 2.5, 7]} rotation-y={-0.5} scale={[6, 4, 1]} color="#fff4e0" />
        <Lightformer form="rect" intensity={4} position={[5, 2.5, 7]} rotation-y={0.5} scale={[6, 4, 1]} color="#ffeccc" />
      </Environment>
    </>
  )
}

/** Receives shadows on desktop only. Lower tiers rely on <Blob/> contact shadows. */
export function Floor() {
  if (!device.shadows) return null
  return (
    <mesh rotation-x={-Math.PI / 2} position={[0, -0.002, 0]} receiveShadow>
      <planeGeometry args={[60, 60]} />
      <shadowMaterial transparent opacity={0.42} color="#1a0205" />
    </mesh>
  )
}

/* ───────────────────────── floating ornaments ───────────────────────── */
export function FloatingOrnaments({ items, visible = 1 }) {
  const refs = useRef([])
  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    items.forEach((it, i) => {
      const g = refs.current[i]
      if (!g) return
      const bob = device.reduced ? 0 : Math.sin(t * 0.7 + it.phase) * 0.22
      g.position.set(it.pos[0], it.pos[1] + bob, it.pos[2])
      g.rotation.y = t * 0.3 + it.phase
      const s = Math.max(0.0001, typeof visible === 'function' ? visible(i) : visible)
      g.scale.setScalar(s)
    })
  })
  return items.map((it, i) => <Ornament key={i} ref={(el) => (refs.current[i] = el)} color={it.color} r={it.r} />)
}
