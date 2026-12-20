# Sayali Lakhe — Portfolio

Live Portfolio: **https://sayalilakhe25.github.io/sayali-lakhe-portfolio/**

Personal developer portfolio showcasing work, projects, internships, certifications, technical skills, education, and direct contact channels.

## Sections & Highlights

- **Hero & Open Ocean Stage** — Enlarged left-aligned identity block with quick highlights, resume download (`public/Sayali_Lakhe_Resume.pdf`), and magnetic CTA/social buttons, paired with an open right-hand ocean showcase.
- **Experience & Certifications Overview** — Side-by-side summary cards (`HighlightsOverviewSection.tsx`) positioned directly above the About section with click-to-highlight jump links into the detailed Experience and Certifications sections.
- **About** — Background as a Computer Engineering student at Savitribai Phule Pune University (2024–2028) and key milestones.
- **Experience** — Client web builds, virtual AI internship, freelance work, and full-stack/Core Java development.
- **Projects** — Web builds, full-stack products, and hackathon AI prototypes.
- **Skills** — Core programming languages, engineering & design tools, and AI workflow tools.
- **Certifications & Education** — Verified credentials from IBM SkillsBuild, AWS Educate, Coursera, Cisco, and academic history.
- **Contact** — Direct email, phone, social links, and an interactive contact form with instant Gmail/Mail delivery (plus optional Web3Forms key support via `PROFILE.web3formsKey` or `VITE_WEB3FORMS_KEY`).
- **Interactive Ocean Water & Overhead Light Rays** — React Bits `<RippleDistortion />` (`src/components/RippleDistortion.tsx`, powered by `ogl`) distorting optimized local dark (`public/ocean-dark.jpg`) and sunlit turquoise (`public/ocean-light.jpg`) ocean caustic textures on pointer hover, click, scroll, and ambient idle; paired with soft top-down WebGL2 volumetric `<LightRays />` (`src/components/LightRays.tsx`) and fast eased section scrolling (`src/utils/fastScroll.ts`).
- **Submerged Ocean Ecosystem** — Articulated Canvas 2D underwater layer (`PondFishCanvas.tsx`) featuring moonlit dark-mode fish palettes with burst-and-glide physics, C-start fear/escape reflex, and one subtly cursor-curious fish; a photorealistic 16-segment bonded male & female reef-shark couple following each other and tracking scroll (`src/components/pond/sharks.ts`); slowly creeping starfish (`src/components/pond/starfish.ts`); offscreen-cached photorealistic faceted & fissured seabed boulders (`src/components/pond/stones.ts`); and rising micro-bubbles.
- **Tactile UI Animations & Custom Branding** — Magnetic `Resume` CTA button (`Navbar.tsx`), subtle magnetic Hero CTA and social icon buttons (`MagneticAnchor.tsx`, `HeroSection.tsx`), minimal half-contrast circle theme toggle with Toggle Squash & spin-pop animation, smooth circular View Transition + luminous ocean-wave halo Dark ↔ Light reveal (`App.tsx`, `useTheme.ts`), and custom `SL.` monogram vector SVG browser tab favicon (`public/favicon.svg`, `index.html`).

## Tech Stack

- React + TypeScript
- Vite
- Tailwind CSS
- WebGL / WebGL2 / GLSL & `ogl` (React Bits `LightRays` & `RippleDistortion`)
- Lucide Icons
- GitHub Pages (`.github/workflows/deploy.yml`)

## Local Development

```bash
npm install
npm run dev
```

To build for production:

```bash
npm run build
```
