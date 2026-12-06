import StorySection from './StorySection'
import Reveal from './Reveal'
import { FallbackArt, WhatsAppButton } from './ui'
import { useStore } from '../lib/useStore'
import { device } from '../lib/device'
import { contactLink } from '../config'

const useNoGL = () => {
  const lost = useStore('lost')
  return device.tier === 'none' || lost
}

/** Top-left (desktop) / top (mobile) text block shared by the story sections. */
function Intro({ act, num, label, title, text, at, out, size = 'clamp(2.3rem,5.6vw,5rem)' }) {
  return (
    <div className="absolute inset-x-6 top-[5.5rem] md:inset-x-auto md:left-14 md:top-1/2 md:max-w-[34rem] md:-translate-y-1/2">
      <Reveal act={act} at={at} out={out}>
        <p className="label mb-4 md:mb-6">{num} — {label}</p>
        <h2 className="display lift text-[#fff6ec]" style={{ fontSize: size }}>{title}</h2>
        {text && <p className="lift mt-4 max-w-md text-[clamp(.92rem,1.5vw,1.1rem)] leading-relaxed text-champagne/90 md:mt-6">{text}</p>}
      </Reveal>
    </div>
  )
}

/** Bottom-centre caption that cross-fades through the 3D timeline. */
function Caption({ act, at, out, step, children }) {
  if (useNoGL()) return null // scroll captions narrate the 3D scene; hidden in static fallback
  return (
    <Reveal act={act} at={at} out={out} y={16} className="absolute inset-x-0 bottom-[max(2.2rem,env(safe-area-inset-bottom))] px-6 text-center md:bottom-12">
      {step && <p className="label mb-2 text-champagne/70">{step}</p>}
      <p className="display lift text-[clamp(1.5rem,3.4vw,2.6rem)] italic text-[#fff6ec]">{children}</p>
    </Reveal>
  )
}

/* ─────────────── 2 · CAKE BOXES ─────────────── */
export function CakeBoxSection() {
  const noGL = useNoGL()
  return (
    <StorySection id="cake-boxes" act="box" vh={560} anchor={0.1}>
      {noGL && <FallbackArt src="/renders/cake-box.png" alt="Commercial cake box with a Christmas cake" className="translate-y-[12%] md:translate-x-[20%] md:translate-y-0" />}
      <Intro
        act="box" num="01" label="Cake Boxes"
        title="Every Cake Deserves a Perfect Home."
        text="Designed for bakeries and cake shops. Packaging that completes every celebration."
        at={[0.03, 0.12]} out={[0.2, 0.28]}
      />
      <Caption act="box" step="Step 01" at={[0.2, 0.28]} out={[0.4, 0.46]}>The lid opens.</Caption>
      <Caption act="box" step="Step 02" at={[0.5, 0.56]} out={[0.68, 0.72]}>The cake settles in.</Caption>
      <Caption act="box" step="Step 03" at={[0.76, 0.82]} out={[0.88, 0.92]}>Closed, protected, ready to go.</Caption>
      <Caption act="box" at={[0.91, 0.95]} out={[0.985, 1]}>Packaging that completes the cake.</Caption>
    </StorySection>
  )
}

/* ─────────────── 3 · CAKE BASES ─────────────── */
export function CakeBaseSection() {
  const noGL = useNoGL()
  const cap = (n, label, a) => (
    <Caption key={label} act="bases" step={`0${n} / 04`} at={[a, a + 0.03]} out={[a + 0.06, a + 0.08]}>{label}</Caption>
  )
  return (
    <StorySection id="cake-bases" act="bases" vh={700} anchor={0.07}>
      {noGL && <FallbackArt src="/renders/bases.png" alt="Round and square cake bases in gold and white" />}
      <Intro
        act="bases" num="02" label="Cake Bases"
        title="The Perfect Foundation for Every Cake."
        text="Premium cake bases in elegant gold and classic white finishes."
        at={[0.02, 0.1]} out={[0.18, 0.24]}
      />
      {cap(1, 'Round Gold', 0.255)}
      {cap(2, 'Round White', 0.335)}
      {cap(3, 'Square Gold', 0.415)}
      {cap(4, 'Square White', 0.495)}
      <Caption act="bases" at={[0.6, 0.64]} out={[0.7, 0.74]}>Layered in every size.</Caption>
      <Caption act="bases" at={[0.9, 0.94]}>Supporting every cake, beautifully.</Caption>
    </StorySection>
  )
}

/* ─────────────── 4 · CHRISTMAS SPECIAL ─────────────── */
export function ChristmasShowcase() {
  const noGL = useNoGL()
  return (
    <StorySection id="christmas" act="xmas" vh={560} anchor={0.06}>
      {noGL && <FallbackArt src="/renders/christmas.png" alt="Christmas cake on a gold base beside a cake box" />}
      <Intro
        act="xmas" num="03" label="Christmas Special"
        title={<>Celebrate Christmas. <em className="font-normal italic text-gold">Present It Beautifully.</em></>}
        at={[0.02, 0.1]} out={[0.24, 0.3]}
      />
      <div className="absolute inset-x-6 bottom-[max(2rem,env(safe-area-inset-bottom))] md:inset-x-auto md:bottom-auto md:left-14 md:top-1/2 md:max-w-[30rem] md:-translate-y-1/2">
        <Reveal act="xmas" at={[0.8, 0.9]}>
          <p className="label mb-4">Christmas Special</p>
          <h3 className="display lift text-[clamp(2.1rem,4.8vw,4.2rem)] text-[#fff6ec]">Make This Christmas More Special.</h3>
          <p className="lift mt-4 text-[clamp(.92rem,1.5vw,1.1rem)] leading-relaxed text-champagne/90">Celebrate Every Moment with Sri Ambal Traders.</p>
          <div className="mt-7">
            <WhatsAppButton className="btn btn-gold" message="Hello Sri Ambal Traders, I would like to enquire about cake boxes and cake bases for Christmas.">Enquire Now</WhatsAppButton>
          </div>
        </Reveal>
      </div>
    </StorySection>
  )
}

/* ─────────────── 7 · FINAL CTA ─────────────── */
export function ContactSection() {
  const noGL = useNoGL()
  return (
    <StorySection id="contact" act="final" vh={260} anchor={0.5}>
      {noGL && <FallbackArt src="/renders/christmas.png" alt="Cake box and Christmas cake on a gold base" className="-translate-y-[14%]" />}
      <div className="absolute inset-x-6 bottom-[max(2.2rem,env(safe-area-inset-bottom))] text-center md:inset-x-14 md:bottom-14">
        <Reveal act="final" at={[0.22, 0.45]}>
          <h2 className="display lift mx-auto max-w-4xl text-[clamp(2.4rem,6.4vw,5.8rem)] text-[#fff6ec]">
            Let&rsquo;s Make Every <em className="font-normal italic text-gold">Celebration</em> Beautiful.
          </h2>
          <p className="lift mx-auto mt-5 max-w-xl text-[clamp(.92rem,1.5vw,1.1rem)] leading-relaxed text-champagne/90">
            Discover cake packaging and cake presentation solutions from Sri Ambal Traders.
          </p>
          <div className="mt-7 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center md:mt-9">
            <a className="btn btn-gold" href={contactLink()} {...(contactLink().startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>Contact Us Today</a>
            <WhatsAppButton />
          </div>
        </Reveal>
      </div>
    </StorySection>
  )
}
