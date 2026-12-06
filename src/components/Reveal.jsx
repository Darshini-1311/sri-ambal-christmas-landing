import { useEffect, useRef } from 'react'
import { store } from '../lib/store'
import { device } from '../lib/device'
import { seg, easeOut } from '../lib/utils'

/**
 * Scroll-scrubbed reveal. Opacity/transform are written straight to the DOM from the
 * scroll-progress store (no React re-renders), so text stays in lock-step with the 3D scene.
 */
export default function Reveal({ act, at = [0, 0.1], out, y = 28, keys, as: Tag = 'div', className = '', style, children, ...rest }) {
  const ref = useRef(null)
  useEffect(() => {
    const el = ref.current
    const apply = () => {
      const p = store.get(act)
      const i = easeOut(seg(p, at[0], at[1]))
      const o = out ? seg(p, out[0], out[1]) : 0
      const v = i * (1 - o)
      const dy = device.reduced ? 0 : (1 - i) * y - o * y * 0.6
      el.style.opacity = v.toFixed(3)
      el.style.transform = `translate3d(0, ${dy.toFixed(1)}px, 0)`
      el.style.visibility = v < 0.01 ? 'hidden' : 'visible'
      el.style.pointerEvents = v > 0.6 ? 'auto' : 'none'
    }
    apply()
    return store.subscribe(act, apply)
  }, [act, at[0], at[1], out?.[0], out?.[1], y])
  return (
    <Tag ref={ref} className={className} style={{ opacity: 0, visibility: 'hidden', willChange: 'opacity, transform', ...style }} {...rest}>
      {children}
    </Tag>
  )
}
