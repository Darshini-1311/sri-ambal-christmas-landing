import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import { device } from './device'
import { store, ACTS } from './store'

gsap.registerPlugin(ScrollTrigger)
ScrollTrigger.config({ ignoreMobileResize: true }) // mobile URL-bar show/hide must not re-layout pinned scenes

let lenis = null
export const getLenis = () => lenis

export function initScroll() {
  if (!device.touch && !device.reduced) {
    // Smooth wheel scrolling on desktop only. Touch keeps the browser's native momentum scrolling
    // so mobile never feels hijacked or "stuck".
    lenis = new Lenis({ lerp: 0.09, wheelMultiplier: 0.9 })
    lenis.on('scroll', ScrollTrigger.update)
    gsap.ticker.add((t) => lenis.raf(t * 1000))
    gsap.ticker.lagSmoothing(0)
  }
  const refresh = () => ScrollTrigger.refresh()
  window.addEventListener('load', refresh)
  if (document.fonts?.ready) document.fonts.ready.then(refresh)
}

const registry = new Map() // act -> { main, near }
function recompute() {
  const candidates = ACTS.filter((id) => registry.get(id)?.near.isActive)
  const inRange = candidates.find((id) => store.get(id) < 1) ?? candidates[candidates.length - 1]
  store.set('render', candidates.length > 0)
  store.set('active', inRange ? ACTS.indexOf(inRange) : -1)
}

/** Registers a tall section as a scroll-scrubbed act. Progress 0..1 spans the sticky stage. */
export function registerAct(act, el) {
  const main = ScrollTrigger.create({
    trigger: el, start: 'top top', end: 'bottom bottom',
    onUpdate: (s) => { store.set(act, s.progress); recompute() },
    onRefresh: (s) => { store.set(act, s.progress); recompute() },
  })
  const near = ScrollTrigger.create({
    trigger: el, start: 'top bottom', end: 'bottom top',
    onToggle: recompute, onRefresh: recompute,
  })
  registry.set(act, { main, near })
  recompute()
  return () => { main.kill(); near.kill(); registry.delete(act); recompute() }
}

export function goTo(id) {
  const el = document.getElementById(id)
  if (!el) return
  const f = parseFloat(el.dataset.anchor || '0')
  const y = el.getBoundingClientRect().top + window.scrollY + f * Math.max(0, el.offsetHeight - window.innerHeight)
  if (lenis) lenis.scrollTo(y, { duration: 1.8, easing: (t) => 1 - Math.pow(1 - t, 4) })
  else window.scrollTo({ top: y, behavior: device.reduced ? 'auto' : 'smooth' })
}
