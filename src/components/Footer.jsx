import { CONFIG, whatsappLink } from '../config'

export default function Footer() {
  return (
    <footer className="relative z-10 bg-[#2a0309] px-5 pb-10 pt-20 text-champagne/80 md:px-10">
      <div className="mx-auto grid max-w-[1280px] gap-12 md:grid-cols-[1.4fr_1fr]">
        <div>
          <p className="display text-[clamp(1.6rem,3vw,2.4rem)] tracking-[.1em] text-[#fff6ec]">SRI AMBAL TRADERS</p>
          <p className="mt-3 text-sm uppercase tracking-[.28em] text-gold">Cake Boxes <span className="px-2 text-champagne/40">|</span> Cake Bases</p>
        </div>
        <div className="flex flex-col items-start gap-3 text-sm">
          <p className="label mb-1">Contact</p>
          <a href={whatsappLink()} target="_blank" rel="noopener noreferrer" className="transition-colors hover:text-white">WhatsApp enquiry</a>
          {CONFIG.phone && <a href={`tel:${CONFIG.phone}`} className="transition-colors hover:text-white">{CONFIG.phone}</a>}
          {CONFIG.email && <a href={`mailto:${CONFIG.email}`} className="transition-colors hover:text-white">{CONFIG.email}</a>}
          {CONFIG.address && <p className="max-w-[16rem] leading-relaxed">{CONFIG.address}</p>}
        </div>
      </div>
      <p className="mx-auto mt-16 max-w-[1280px] border-t border-white/10 pt-6 text-xs tracking-wide text-champagne/50">
        © {new Date().getFullYear()} SRI AMBAL TRADERS. All rights reserved.
      </p>
    </footer>
  )
}
