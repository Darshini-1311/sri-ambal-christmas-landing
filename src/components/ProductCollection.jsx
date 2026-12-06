import { motion } from 'framer-motion'
import { whatsappLink } from '../config'

const ease = [0.2, 0.8, 0.2, 1]
const fade = { initial: { opacity: 0, y: 36 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, margin: '-8%' }, transition: { duration: 0.8, ease } }

function Enquire({ product }) {
  return (
    <a
      href={whatsappLink(`Hello Sri Ambal Traders, I would like to enquire about: ${product}.`)}
      target="_blank" rel="noopener noreferrer"
      className="group/l inline-flex items-center gap-3 text-[.72rem] font-bold uppercase tracking-[.24em] text-crimson"
    >
      Enquire
      <span className="grid h-8 w-8 place-items-center rounded-full border border-crimson/40 transition-all group-hover/l:translate-x-1 group-hover/l:bg-crimson group-hover/l:text-white">→</span>
    </a>
  )
}

const BASES = [
  { src: '/renders/round-gold.png', name: 'Round Gold' },
  { src: '/renders/round-white.png', name: 'Round White' },
  { src: '/renders/square-gold.png', name: 'Square Gold' },
  { src: '/renders/square-white.png', name: 'Square White' },
]

export default function ProductCollection() {
  return (
    <section id="collection" data-anchor="0" className="relative z-10 bg-ivory text-[#2a0a0e]">
      <div className="mx-auto max-w-[1280px] px-5 py-24 md:px-10 md:py-36">
        <motion.header {...fade} className="mb-14 max-w-2xl md:mb-20">
          <p className="label !text-crimson">The Collection</p>
          <h2 className="display mt-5 text-[clamp(2.4rem,6vw,5rem)]">Two essentials for every cake shop.</h2>
        </motion.header>

        {/* Category 1 — Cake Boxes */}
        <motion.article {...fade} className="group grid overflow-hidden rounded-[2rem] bg-[#efe3ca] md:grid-cols-[1.15fr_1fr]">
          <div className="relative grid place-items-center overflow-hidden bg-[radial-gradient(ellipse_at_50%_55%,#b3162c_0%,#6d0b1b_75%)] p-6 md:min-h-[520px]">
            <motion.img
              src="/renders/cake-box.png" alt="Commercial cake box with a Christmas cake inside" width="1000" height="800" loading="lazy" decoding="async"
              whileHover={{ scale: 1.05, rotate: -1.5 }} transition={{ duration: 0.6, ease }}
              className="w-full max-w-[640px] drop-shadow-[0_30px_40px_rgba(20,0,5,.5)]"
            />
          </div>
          <div className="flex flex-col justify-center gap-5 p-8 md:p-14">
            <p className="label !text-crimson">Category 01</p>
            <h3 className="display text-[clamp(2rem,3.6vw,3.2rem)]">Commercial Cake Boxes</h3>
            <p className="max-w-sm text-base leading-relaxed text-[#4a2a2e]">Reliable cake packaging solutions for bakeries, cake shops and commercial use.</p>
            <div className="mt-2"><Enquire product="Commercial Cake Boxes" /></div>
          </div>
        </motion.article>

        {/* Category 2 — Cake Bases */}
        <div className="mt-8 grid gap-8 md:mt-10 md:grid-cols-[.8fr_1.4fr] md:items-stretch">
          <motion.div {...fade} className="flex flex-col justify-center gap-5 rounded-[2rem] bg-[#3a050c] p-8 text-[#fff6ec] md:p-12">
            <p className="label">Category 02</p>
            <h3 className="display text-[clamp(2rem,3.6vw,3.2rem)]">Premium Cake Bases</h3>
            <p className="max-w-sm text-base leading-relaxed text-champagne/85">Elegant round and square cake boards available in gold and white finishes and multiple sizes.</p>
            <a
              href={whatsappLink('Hello Sri Ambal Traders, I would like to enquire about: Premium Cake Bases.')}
              target="_blank" rel="noopener noreferrer"
              className="btn btn-gold mt-2 w-fit"
            >Enquire</a>
          </motion.div>
          <div className="grid grid-cols-2 gap-4 md:gap-6">
            {BASES.map((b, i) => (
              <motion.figure
                key={b.name}
                initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-6%' }}
                transition={{ duration: 0.7, ease, delay: (i % 2) * 0.1 }}
                whileHover={{ y: -8 }}
                className="group relative overflow-hidden rounded-[1.5rem] bg-[#efe3ca] p-3 md:p-5"
              >
                <div className="grid aspect-[5/4] place-items-center rounded-[1rem] bg-[radial-gradient(ellipse_at_50%_60%,#a50f26_0%,#5c0b1a_80%)]">
                  <img src={b.src} alt={`${b.name} cake base`} width="1000" height="800" loading="lazy" decoding="async" className="w-[92%] transition-transform duration-700 group-hover:scale-[1.07] group-hover:-rotate-2" />
                </div>
                <figcaption className="flex items-center justify-between px-1 pb-1 pt-4">
                  <span className="display text-lg md:text-xl">{b.name}</span>
                  <span className="text-xs uppercase tracking-[.2em] text-[#8c1024]/70">Base</span>
                </figcaption>
              </motion.figure>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
