import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { goTo } from '../lib/scroll'
import { whatsappLink } from '../config'

export default function Navbar() {
  const [open, setOpen] = useState(false)
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [open])
  const go = (id) => { setOpen(false); setTimeout(() => goTo(id), open ? 250 : 0) }

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-50 flex items-center justify-between px-5 py-4 md:px-10 md:py-5">
        <a href="#home" onClick={(e) => { e.preventDefault(); go('home') }} className="group ml-4 flex items-center gap-3 rounded-full bg-[#3a050c] py-1 pl-1 pr-8 text-[#fff6ec] md:backdrop-blur-md" aria-label="Sri Ambal Traders — home">
          <span className="grid h-9 w-9 place-items-center rounded-full border border-gold/70 font-display text-[.68rem] tracking-tight text-gold">SAT</span>
          <span className="font-display text-[.95rem] tracking-[.18em] md:text-base">SRI AMBAL TRADERS</span>
        </a>
        <nav className="hidden items-center gap-1 rounded-full bg-[#3a050c]/55 px-2 py-1.5 backdrop-blur-md md:flex" aria-label="Primary">
          <a href={whatsappLink()} target="_blank" rel="noopener noreferrer" className="ml-1 rounded-full bg-gold px-5 py-2 text-[.68rem] font-bold uppercase tracking-[.2em] text-deep transition-transform hover:scale-[1.04]">
            Contact
          </a>
        </nav>
        <button onClick={() => setOpen((v) => !v)} aria-expanded={open} aria-label="Menu" className="grid h-11 w-11 place-items-center rounded-full bg-[#3a050c]/60 md:hidden">
          <span className="relative block h-3 w-5">
            <span className={`absolute left-0 top-0 h-px w-5 bg-champagne transition-transform ${open ? 'translate-y-[6px] rotate-45' : ''}`} />
            <span className={`absolute left-0 top-[11px] h-px w-5 bg-champagne transition-transform ${open ? '-translate-y-[5px] -rotate-45' : ''}`} />
          </span>
        </button>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}
            className="fixed inset-0 z-40 flex flex-col justify-center gap-1 bg-[#2c0309]/97 px-8 md:hidden"
          >
            {['Contact'].map((t, i) => (
              <motion.a
                key={t} href={whatsappLink()} target="_blank" rel="noopener noreferrer" onClick={() => setOpen(false)}
                initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.06 * i + 0.05, duration: 0.4 }}
                className="display py-3 text-left text-[2.2rem] text-champagne"
              >
                {t}
              </motion.a>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
