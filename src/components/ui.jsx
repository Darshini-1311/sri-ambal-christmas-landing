import { whatsappLink } from '../config'

export const WhatsAppIcon = (p) => (
  <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true" {...p}>
    <path d="M12.04 2a9.9 9.9 0 0 0-8.5 14.9L2 22l5.25-1.5A9.9 9.9 0 1 0 12.04 2Zm0 18.1a8.2 8.2 0 0 1-4.2-1.15l-.3-.18-3.1.89.9-3.02-.2-.31a8.2 8.2 0 1 1 6.9 3.77Zm4.5-6.13c-.25-.12-1.46-.72-1.69-.8-.22-.09-.39-.12-.55.12-.16.25-.63.8-.78.96-.14.17-.28.18-.53.06a6.7 6.7 0 0 1-3.3-2.88c-.25-.43.25-.4.72-1.33.08-.16.04-.3-.02-.42-.06-.12-.55-1.33-.76-1.82-.2-.48-.4-.41-.55-.42h-.47a.9.9 0 0 0-.65.3c-.22.25-.85.83-.85 2.03s.87 2.36.99 2.52c.12.17 1.71 2.6 4.14 3.65 1.55.67 2.15.72 2.92.6.47-.07 1.46-.6 1.66-1.17.2-.58.2-1.07.14-1.18-.06-.1-.22-.16-.47-.28Z" />
  </svg>
)

export function WhatsAppButton({ message, className = 'btn btn-ghost', children = 'WhatsApp Enquiry' }) {
  return (
    <a className={className} href={whatsappLink(message)} target="_blank" rel="noopener noreferrer">
      <WhatsAppIcon />
      {children}
    </a>
  )
}

/** Fixed floating WhatsApp button, available on every screen size. */
export function WhatsAppFab() {
  return (
    <a
      href={whatsappLink()}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Enquire on WhatsApp"
      className="fixed bottom-[max(1rem,env(safe-area-inset-bottom))] right-4 z-40 grid h-14 w-14 place-items-center rounded-full bg-[#25d366] text-white shadow-[0_10px_30px_-6px_rgba(0,0,0,.5)] transition-transform hover:scale-105 active:scale-95 md:bottom-6 md:right-6"
    >
      <WhatsAppIcon width="26" height="26" />
    </a>
  )
}

/** Static render shown when WebGL is unavailable / lost. Pre-rendered from the same 3D models. */
export function FallbackArt({ src, alt, className = '' }) {
  return (
    <div className={`pointer-events-none absolute inset-0 grid place-items-center ${className || 'translate-y-[10%] md:translate-y-0'}`}>
      <img src={src} alt={alt} width="1000" height="800" decoding="async" className="float-slow w-[min(96vw,680px)] drop-shadow-[0_40px_60px_rgba(20,0,5,.55)]" />
    </div>
  )
}
