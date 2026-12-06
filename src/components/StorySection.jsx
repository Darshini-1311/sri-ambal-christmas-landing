import { useLayoutEffect, useRef } from 'react'
import { registerAct } from '../lib/scroll'
import { device } from '../lib/device'

/** A tall section whose sticky stage stays on screen while its 3D act plays. */
export default function StorySection({ id, act, vh = 500, anchor = 0, children, className = '' }) {
  const ref = useRef(null)
  useLayoutEffect(() => registerAct(act, ref.current), [act])
  // When 3D is unavailable the runway is shorter – nothing animates, so no long empty scroll
  const height = device.tier === 'none' ? Math.min(vh, 220) : vh
  return (
    <section id={id} ref={ref} data-anchor={anchor} className={`relative ${className}`} style={{ height: `${height}svh` }}>
      <div className="stage" style={{ height: '100svh' }}>
        {children}
      </div>
    </section>
  )
}
