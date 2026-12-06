import { useEffect, useRef } from 'react'
import { store } from '../lib/store'
import { device } from '../lib/device'
import { seg, easeOut } from '../lib/utils'
import StorySection from './StorySection'
import { FallbackArt } from './ui'
import { goTo } from '../lib/scroll'
import { useStore } from '../lib/useStore'
import { INTRO_SECONDS } from '../three/acts'

/** Fades with the intro clock (T seconds) and with the scroll exit of the hero act. */
function useHeroFade(ref, tIn, tOut, y = 30) {
  useEffect(() => {
    const el = ref.current
    const apply = () => {
      const T = store.get('intro')
      const p = store.get('hero')
      const i = easeOut(seg(T, tIn[0], tIn[1]))
      const o = tOut ? seg(T, tOut[0], tOut[1]) : 0
      const s = seg(p, 0.04, 0.28)
      const v = i * (1 - o) * (1 - s)
      el.style.opacity = v.toFixed(3)
      el.style.transform = `translate3d(0, ${(device.reduced ? 0 : (1 - i) * y - s * 30).toFixed(1)}px, 0)`
      el.style.visibility = v < 0.01 ? 'hidden' : 'visible'
      el.style.pointerEvents = v > 0.6 ? 'auto' : 'none'
    }
    apply()
    const a = store.subscribe('intro', apply)
    const b = store.subscribe('hero', apply)
    return () => { a(); b() }
  }, [])
}

function Fade({ tIn, tOut, y, className, children }) {
  const ref = useRef(null)
  useHeroFade(ref, tIn, tOut, y)
  return <div ref={ref} className={className} style={{ opacity: 0, visibility: 'hidden' }}>{children}</div>
}

export default function CinematicHero() {
  const lost = useStore('lost')
  const intro = useStore('intro')
  const heroProgress = useStore('hero')
  const noGL = device.tier === 'none' || lost
  const scrollCueOpacity = intro >= INTRO_SECONDS ? Math.max(0, 1 - heroProgress / 0.08) : 0
  return (
    <StorySection id="home" act="hero" vh={260}>
      {noGL && <FallbackArt src="/renders/hero.png" alt="Commercial cake box with a Christmas cake" className="translate-y-[26%] md:translate-x-[18%] md:translate-y-0" />}

      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-24 z-20 flex justify-center transition-opacity duration-700" style={{ opacity: scrollCueOpacity }}>
        <div className="flex flex-col items-center gap-2 text-champagne/90">
          <svg className="h-7 w-5" viewBox="0 0 20 30" fill="none">
            <rect x="3" y="1.5" width="14" height="23" rx="7" stroke="currentColor" strokeWidth="1.4" />
            <path className="scroll-arrow" d="M10 12v12m0 0-3-3m3 3 3-3" stroke="#e0b24a" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <span className="whitespace-nowrap text-[.58rem] font-semibold tracking-[.22em] text-champagne">SCROLL TO EXPLORE</span>
        </div>
      </div>

      <div className="absolute inset-x-0 top-0 flex h-full flex-col justify-between px-6 pb-8 pt-24 md:justify-center md:px-14 md:pb-0 md:pt-0">
        <Fade tIn={[9.2, 10.4]} y={40} className="max-w-[40rem]">
          <p className="label mb-4 md:mb-6">Sri Ambal Traders · Christmas</p>
          <h1 className="display lift text-[clamp(2.7rem,8.4vw,7rem)] text-[#fff6ec]">
            Make Every <em className="font-normal italic text-gold">Celebration</em> Special.
          </h1>
          <p className="lift mt-5 max-w-md text-[clamp(.95rem,1.6vw,1.15rem)] leading-relaxed text-champagne/90 md:mt-7">
            Premium Cake Boxes &amp; Cake Bases for Every Celebration.
          </p>
        </Fade>
        <Fade tIn={[9.8, 10.8]} y={30} className="flex flex-col items-start gap-6 md:mt-10">
          <button className="btn btn-gold" onClick={() => goTo('collection')}>Explore Our Products</button>
          <span className="hidden items-center gap-3 text-[.68rem] uppercase tracking-[.3em] text-champagne/70 md:flex">
            <span className="relative block h-10 w-px overflow-hidden bg-white/20">
              <span className="absolute inset-0 bg-gold" style={{ animation: 'scrollcue 2.2s ease-in-out infinite' }} />
            </span>
            Scroll
          </span>
        </Fade>
      </div>
    </StorySection>
  )
}
