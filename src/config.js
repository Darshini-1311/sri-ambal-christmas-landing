// ─────────────────────────────────────────────────────────────
//  SRI AMBAL TRADERS — site configuration
//  Fill these in when you have them. Anything left empty is
//  simply not shown (no contact details are ever invented).
// ─────────────────────────────────────────────────────────────
export const CONFIG = {
  companyName: 'SRI AMBAL TRADERS',

  // WhatsApp number in international format, digits only, e.g. '919876543210'.
  // Can also be set with VITE_WHATSAPP_NUMBER in a .env file.
  // While empty, the WhatsApp buttons open WhatsApp with the message
  // pre-filled and let the visitor choose the chat.
  whatsappNumber: import.meta.env.VITE_WHATSAPP_NUMBER || '919444206973',

  // Optional contact details — shown in the footer only when provided.
  phone: '',
  email: 'moorthikrish056@gmail.com',
  address: '',
}

export function whatsappLink(message = 'Hello Sri Ambal Traders, I would like to enquire about your cake boxes and cake bases.') {
  const n = (CONFIG.whatsappNumber || '').replace(/\D/g, '')
  const text = encodeURIComponent(message)
  return n ? `https://wa.me/${n}?text=${text}` : `https://wa.me/?text=${text}`
}

export function contactLink() {
  if (CONFIG.phone) return `tel:${CONFIG.phone.replace(/\s/g, '')}`
  if (CONFIG.email) return `mailto:${CONFIG.email}`
  return whatsappLink()
}
