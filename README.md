# Sayali Lakhe — Portfolio

Live Portfolio: **https://sayalilakhe25.github.io/sayali-lakhe-portfolio/**

Personal developer portfolio showcasing work, projects, internships, certifications, technical skills, education, and direct contact channels.

## Sections & Highlights

- **Hero & Overview** — Quick highlights, resume download (`public/Sayali_Lakhe_Resume.pdf`), and links to GitHub, LinkedIn, and email.
- **About** — Background as a Computer Engineering student at Savitribai Phule Pune University (2024–2028) and key milestones.
- **Experience** — Client web builds, virtual AI internship, freelance work, and full-stack/Core Java development.
- **Projects** — Web builds, full-stack products, and hackathon AI prototypes.
- **Skills** — Core programming languages, engineering & design tools, and AI workflow tools.
- **Certifications & Education** — Verified credentials from IBM SkillsBuild, AWS Educate, Coursera, Cisco, and academic history.
- **Contact** — Direct email, phone, social links, and an interactive contact form with instant Gmail/Mail delivery (plus optional Web3Forms key support via `PROFILE.web3formsKey` or `VITE_WEB3FORMS_KEY`).
- **Interactive Ocean Water Surface & Fast Navigation** — Real-time WebGL water simulation (`PondRippleCanvas.tsx`) with larger domain-warped multi-octave Stokes ocean swells, broader soft-knee interactive liquid waves, domain-warped organic caustics, 3D directional wave-face shading in both sapphire-teal Dark Mode and sunlit lagoon Light Mode, adaptive desktop (60 FPS) & mobile (`MOBILE_GPU` 30 FPS) rendering, and fast eased top-to-bottom / bottom-to-top section scrolling (`src/utils/fastScroll.ts`).
- **Submerged Ocean Ecosystem** — Articulated Canvas 2D underwater layer (`PondFishCanvas.tsx`) featuring well-spaced 10-segment fish with burst-and-glide physics, C-start fear/escape reflex, and one subtly cursor-curious fish; a photorealistic 16-segment bonded male & female reef-shark couple following each other and tracking scroll (`src/components/pond/sharks.ts`); slowly creeping starfish (`src/components/pond/starfish.ts`); immovable reef stone clusters (`src/components/pond/stones.ts`); and rising micro-bubbles.
- **Tactile UI Animations & Custom Branding** — Magnetic `Resume` CTA button (`Navbar.tsx`), subtle magnetic Hero CTA and social icon buttons (`MagneticAnchor.tsx`, `HeroSection.tsx`), Toggle Squash Dark/Light theme button with spin-pop icon & glow burst, smooth circular View Transition + luminous ocean-wave halo Dark ↔ Light theme reveal (`App.tsx`, `useTheme.ts`), and custom Sayali ocean-AI vector SVG browser tab favicon (`public/favicon.svg`, `index.html`).

## Tech Stack

- React + TypeScript
- Vite
- Tailwind CSS
- WebGL / GLSL (with Canvas 2D fallback)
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
