// Tiny pub/sub store that bridges DOM scroll (GSAP ScrollTrigger) and the 3D scene.
// The 3D scene reads values every frame; DOM overlays subscribe for imperative updates.
const values = {
  hero: 0, box: 0, bases: 0, xmas: 0, final: 0, // raw scroll progress per act (0..1)
  intro: 0,                                      // hero intro clock in seconds
  active: -1,                                    // act currently being scrolled through
  render: false,                                 // any act near the viewport -> render the canvas
  ready: false,                                  // 3D scene has rendered its first frames
  lost: false,                                   // WebGL context lost -> show fallback visuals
}
const smooth = { hero: 0, box: 0, bases: 0, xmas: 0, final: 0 }
const listeners = new Map()

export const store = {
  get: (k) => values[k],
  smooth,
  set(k, v) {
    if (values[k] === v) return
    values[k] = v
    const l = listeners.get(k)
    if (l) l.forEach((fn) => fn(v))
  },
  subscribe(k, fn) {
    if (!listeners.has(k)) listeners.set(k, new Set())
    listeners.get(k).add(fn)
    fn(values[k])
    return () => listeners.get(k).delete(fn)
  },
}

export const ACTS = ['hero', 'box', 'bases', 'xmas', 'final']
