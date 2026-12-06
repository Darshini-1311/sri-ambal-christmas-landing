import { lazy, Suspense, useEffect } from 'react'
import { gsap } from 'gsap'
import { initScroll } from './lib/scroll'
import { store } from './lib/store'
import { device } from './lib/device'
import { useStore } from './lib/useStore'
import { INTRO_SECONDS } from './three/acts'
import Navbar from './components/Navbar'
import CinematicHero from './components/CinematicHero'
import { CakeBoxSection, CakeBaseSection, ChristmasShowcase, ContactSection } from './components/Sections3D'
import ProductCollection from './components/ProductCollection'
import BrandStory from './components/BrandStory'
import Footer from './components/Footer'
import { WhatsAppFab } from './components/ui'

const Experience = lazy(() => import('./three/Experience'))

// backdrop tones per act (hero, box, bases, xmas, final)
const BG = [
  ['#8a0f24', '#2c0309'],
  ['#c4182f', '#650a18'],
  ['#7a1124', '#27030a'],
  ['#9b1229', '#1f0a0c'],
  ['#b3142b', '#3a050c'],
]

export default function App() {
  const active = useStore('active')
  const ready = useStore('ready')
  const lost = useStore('lost')
  const use3D = device.tier !== 'none' && !lost

  useEffect(() => { initScroll() }, [])

  // background colour follows the act being scrolled
  useEffect(() => {
    const [hi, lo] = BG[Math.max(0, active)]
    gsap.to(document.documentElement, { '--hi': hi, '--lo': lo, duration: device.reduced ? 0 : 1.1, ease: 'power2.out', overwrite: true })
  }, [active])

  // cinematic intro clock: starts once the 3D scene has rendered, or immediately without 3D
  useEffect(() => {
    if (device.reduced || !use3D) { store.set('intro', INTRO_SECONDS + 1); return }
    if (!ready) return
    const o = { t: 0 }
    const tw = gsap.to(o, { t: INTRO_SECONDS, duration: INTRO_SECONDS, ease: 'none', delay: 0.2, onUpdate: () => store.set('intro', o.t) })
    return () => tw.kill()
  }, [ready, use3D])

  // safety net: if the scene never reports ready, don't leave the page without its headline
  useEffect(() => {
    const id = setTimeout(() => { if (!store.get('ready') && store.get('intro') === 0) store.set('intro', INTRO_SECONDS + 1) }, 6000)
    return () => clearTimeout(id)
  }, [])

  return (
    <>
      <div id="bg" />
      {use3D && <Suspense fallback={null}><Experience /></Suspense>}
      <div className="vignette" />
      {!device.isMobile && <div className="grain" />}
      <Navbar />
      <main className="relative z-10">
        <CinematicHero />
        <CakeBoxSection />
        <CakeBaseSection />
        <ChristmasShowcase />
        <ProductCollection />
        <BrandStory />
        <ContactSection />
      </main>
      <Footer />
      <WhatsAppFab />
    </>
  )
}
