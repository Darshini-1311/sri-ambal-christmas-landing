// One-time device/capability detection. Decides the quality tier.
const qs = new URLSearchParams(typeof location !== 'undefined' ? location.search : '')

function hasWebGL() {
  try {
    const c = document.createElement('canvas')
    return !!(c.getContext('webgl2') || c.getContext('webgl'))
  } catch {
    return false
  }
}

const touch = typeof matchMedia !== 'undefined' && matchMedia('(pointer: coarse)').matches
const narrow = typeof innerWidth !== 'undefined' && innerWidth < 820
const reduced = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches
const nav = typeof navigator !== 'undefined' ? navigator : {}
const lowEnd =
  (nav.deviceMemory && nav.deviceMemory <= 2) ||
  (nav.hardwareConcurrency && nav.hardwareConcurrency <= 2) ||
  (nav.connection && nav.connection.saveData)

const isMobile = touch || narrow
let tier = !hasWebGL() ? 'none' : lowEnd ? 'low' : isMobile ? 'mid' : 'high'
const force = qs.get('quality')
if (force === 'fallback') tier = 'none'
else if (['low', 'mid', 'high'].includes(force)) tier = force

export const device = {
  tier, // 'high' | 'mid' | 'low' | 'none'
  isMobile,
  touch,
  reduced,
  shadows: tier === 'high',
  dpr: tier === 'high' ? [1, 1.75] : tier === 'mid' ? [1, 1.25] : [1, 1],
  snow: tier === 'high' ? 650 : tier === 'mid' ? 260 : 120,
  dust: tier === 'high' ? 260 : tier === 'mid' ? 110 : 50,
  bokeh: tier === 'high' ? 22 : tier === 'mid' ? 10 : 0,
  segments: tier === 'high' ? 96 : tier === 'mid' ? 64 : 40,
  needles: tier === 'high' ? 170 : tier === 'mid' ? 100 : 60,
  antialias: tier === 'high',
}
