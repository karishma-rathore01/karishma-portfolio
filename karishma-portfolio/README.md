# Karishma Rathore — Portfolio

Interactive 3D portfolio — a computational data-sculpture inside a glowing arch, editorial serif typography on midnight indigo — built with Next.js (App Router), React, TypeScript, Tailwind CSS v4, Three.js / React Three Fiber / Drei, GSAP, Framer Motion, Lenis and Lucide.

## Requirements

- Node.js **20.9+** (see `.nvmrc`)

## Run locally

```bash
npm install
npm run dev        # http://localhost:3000
```

## Production build

```bash
npm run build
npm start
```

Set `NEXT_PUBLIC_SITE_URL` (e.g. `https://karishmarathore.dev`) before building for production so canonical URLs, Open Graph and the sitemap point at the live domain. Deploys to Vercel with zero config.

## Structure

```
src/
  app/                 layout, page, metadata, OG image, robots, sitemap, 404
  lib/data.ts          all content — sourced only from the résumé
  lib/homography.ts    DLT homography solver used by the research figure
  components/
    layout/            Loader, Nav, Footer, SmoothScroll (Lenis + GSAP ticker)
    three/             HeroScene (computational sculpture), SkillsScene (constellation)
    sections/          Hero, About, Skills, Projects, Experience, Research, Education, Contact
    projects/          ANPR, Crime dashboard and Travel guide interactive previews
    research/          HomographyLab — draggable perspective / zone-detection figure
    ui/                Cursor, Magnetic, Reveal, TiltCard, SectionHead, brand icons
public/Karishma_Rathore_Resume.pdf
```

## Notes

- **Fonts** are self-hosted from `src/app/fonts` (Instrument Serif, Geist, JetBrains Mono — SIL OFL), so builds need no access to Google Fonts.

- Content is limited to what's on the résumé. Project previews are labelled as illustrative mock-ups; no metrics, demos or DOIs are claimed.
- Contact is direct: email link + copy-to-clipboard, LinkedIn, GitHub and résumé download.
- Respects `prefers-reduced-motion`: intro, smooth scroll, custom cursor and scroll animations are disabled; 3D scenes are lightened on mobile.
