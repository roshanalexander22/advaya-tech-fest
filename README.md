# ADVAYA '27 — Official Tech Fest Website

Official landing & teaser website for **ADVAYA '27**, the annual tech fest of **Government Engineering College (GEC) Idukki** (College Union 2026–27).

Designed from the official **Google Stitch** project (`ADVAYA Tech Fest Website`, `DESIGN.md` Editorial Poster system) and built with **React**, **Vite**, **TypeScript**, **Tailwind CSS**, **Framer Motion**, and **Lenis** smooth scrolling.

## Features

- **Prominent Coming Soon Hero** — 3D mouse-tilt crimson poster card with diagonal spotlight beam, rotating 6-ray star burst, halftone overlay, and cursor-reactive sweeping ink ribbon canvas.
- **Official Poster Archive** — Showcases the three official ADVAYA teaser posters with a keyboard-accessible lightbox preview.
- **Live Countdown Timer** — Real-time countdown to **March 14, 2027 • 09:00 IST** with animated digit rolls, progress bar, and one-click `.ics` calendar export.
- **Official Brochure Action** — Ready for direct PDF download via `src/data/siteConfig.ts` (currently opens a styled "Releasing Soon" notification modal with email validation).
- **Official Social Channels** — Direct links to Instagram and YouTube with hover print shadows.
- **Filterable FAQ Accordion** — Smooth animated Q&A grouped by Event, Registration, and Campus & Travel.
- **Contact & Transit Strip** — Venue coordinates, one-click copy for email/phone/coordinates, Google Maps link, and routes from Thodupuzha, Kottayam, and Ernakulam.

## Quick Customization

All festival metadata lives in [`src/data/siteConfig.ts`](./src/data/siteConfig.ts):

- **Countdown date**: update `targetDateIso`, `displayDate`, and `displayTime`.
- **Official brochure PDF**: drop the PDF at `public/advaya-27-brochure.pdf` and set `brochure.isLive = true`.
- **Social links & contact details**: update `socials` and `contact`.

## Development & Build

```bash
npm install
npm run dev      # Local dev server on http://localhost:5173
npm run build    # Production bundle into dist/
npm run preview  # Preview the production build locally
```

## Deploy

The built `dist/` folder deploys cleanly to **Vercel**, **Netlify**, **Cloudflare Pages**, or **GitHub Pages** with zero backend required.
