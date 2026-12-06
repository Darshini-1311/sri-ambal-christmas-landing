import { motion } from 'framer-motion'

const POINTS = [
  ['01', 'Cake packaging solutions'],
  ['02', 'Multiple cake base shapes and sizes'],
  ['03', 'Gold and white cake base finishes'],
  ['04', 'Products for bakeries and commercial cake shops'],
]

export default function BrandStory() {
  return (
    <section id="about" data-anchor="0" className="relative z-10 bg-[#f1e6cf] text-[#2a0a0e]">
      <div className="mx-auto grid max-w-[1280px] gap-14 px-5 py-24 md:grid-cols-[1.1fr_1fr] md:gap-20 md:px-10 md:py-36">
        <div>
          <motion.p initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} className="label !text-crimson">About Us</motion.p>
          <motion.h2
            initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-10%' }} transition={{ duration: 0.9, ease: [0.2, 0.8, 0.2, 1] }}
            className="display mt-5 text-[clamp(2.4rem,6vw,5.2rem)]"
          >
            Supporting Every <em className="font-normal italic text-crimson">Sweet</em> Celebration.
          </motion.h2>
          <motion.div
            initial={{ scaleX: 0 }} whileInView={{ scaleX: 1 }} viewport={{ once: true }} transition={{ duration: 1.1, ease: [0.2, 0.8, 0.2, 1] }}
            className="mt-8 h-px w-40 origin-left bg-gold"
          />
          <motion.p
            initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.8, delay: 0.15 }}
            className="mt-8 max-w-lg text-lg leading-relaxed text-[#4a2a2e]"
          >
            SRI AMBAL TRADERS is a supplier of commercial cake packaging and cake presentation products for cake shops and bakeries.
          </motion.p>
        </div>
        <ul className="flex flex-col justify-center divide-y divide-[#2a0a0e]/15 border-y border-[#2a0a0e]/15">
          {POINTS.map(([n, t], i) => (
            <motion.li
              key={n}
              initial={{ opacity: 0, x: 30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true, margin: '-5%' }} transition={{ duration: 0.7, delay: i * 0.08, ease: [0.2, 0.8, 0.2, 1] }}
              className="flex items-baseline gap-6 py-6 md:py-8"
            >
              <span className="font-display text-sm text-gold">{n}</span>
              <span className="display text-[clamp(1.25rem,2.2vw,1.75rem)]">{t}</span>
            </motion.li>
          ))}
        </ul>
      </div>
    </section>
  )
}
