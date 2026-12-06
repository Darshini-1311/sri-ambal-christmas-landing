# SRI AMBAL TRADERS — Immersive 3D Christmas Landing Page

React + Vite · Three.js · React Three Fiber · drei · GSAP ScrollTrigger · Framer Motion · Tailwind CSS v4

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # production build in /dist
```

## Add your contact details (nothing is invented)
* `src/config.js` — `phone`, `email`, `address` (shown in the footer only when filled).
* WhatsApp number: set `VITE_WHATSAPP_NUMBER` in a `.env` file (see `.env.example`), e.g. `919876543210`.
  While empty, the WhatsApp buttons open WhatsApp with a pre-filled message and let the visitor pick the chat.

## How the page works
One fixed WebGL canvas sits behind the page; every scene is a **pure function of scroll position**, so it
can be scrubbed forwards/backwards and can never get stuck mid-animation.

| Section | Component(s) |
|---|---|
| Cinematic intro (time-based, ~10s) | `CinematicHero` + `CinematicHeroScene` |
| Cake boxes story | `CakeBoxSection` + `CakeBox3DScene` |
| Cake bases showcase | `CakeBaseSection` + `CakeBase3DScene` |
| Christmas special | `ChristmasShowcase` + `ChristmasScene` |
| Product collection / Brand story | `ProductCollection`, `BrandStory` |
| Final CTA + WhatsApp + footer | `ContactSection`, `Footer`, `WhatsAppFab` |

All models are procedural (`src/three/models.jsx`) — no external assets or downloads:
box, Christmas cake, round/square gold & white boards, ornaments, ribbons, fir branches.
Sizes in the scene are relative only; no real dimensions are claimed.

## Mobile & performance
* Touch devices use the browser's **native scrolling** (no scroll hijacking); smooth-scroll is desktop only.
* Quality tiers (`src/lib/device.js`): high / mid / low / none — pixel ratio, particle counts, geometry detail,
  shadows and antialiasing all scale down on phones. Adaptive DPR drops further if frame rate dips.
* Safety valve: if a device stays below ~11 fps for a sustained period, or WebGL is unavailable/lost, the page
  switches to static pre-rendered visuals (`public/renders`) with the same layout — it never freezes.
* `prefers-reduced-motion`: intro skipped, idle motion and parallax off.
* The canvas stops rendering whenever the ivory sections are on screen.
* Test tiers with `?quality=high|mid|low|fallback` in the URL.

## Product renders
`public/renders/*.png` are renders of the same 3D models (used in the collection and as fallback).
Regenerate after changing models: `npm run build && npm run renders` (needs Playwright + Chromium, and Python Pillow).

## Notes
* If you have real product photos, send them — the box/board look (plain white commercial box, foil-gold and
  matte-white boards) is currently a faithful-but-generic interpretation and can be matched to your actual products.
* Fonts (Fraunces, Manrope) load from Google Fonts; system serif/sans are the fallback.
