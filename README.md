# AQVORN — Technology & Innovation Website

Premium interactive 3D web experience for **AQVORN** (`Build. Innovate. Transform.`), founded by **Abhijith Shettigar** in Bailuru, Karnataka, India.

## Features

- **Interactive 3D Humanoid Robot (Three.js / WebGL)**: Procedurally assembled mechanical humanoid with brushed silver armor, carbon joints, glowing electric-blue eyes, cyan LED seams, `AQVORN` chest branding, articulated hands, holographic planet + orbital rings, assembly animation, continuous rotation, mouse/pointer parallax, touch-drag 360°, and optional mobile tilt controls.
- **Floating 3D Processor Chip**: Lazy-mounted WebGL `AQVORN` silicon chip in the Services section with instanced gold pins and mouse-reactive tilt.
- **Dual Theme (Dark / Light)**: Deep obsidian & midnight navy default theme with electric blue/cyan accents, plus a crisp accessible light mode toggle.
- **Complete Sections**: Fixed Navigation, Hero, About AQVORN + Animated Statistics, Dedicated Founder Section, 8 Technology Services, Project Concept Portfolio with category filters, Interactive Innovation Lab with parallax hotspots, 5-Stage Development Process, Why AQVORN monolith, Contact with interactive Google Maps location (`Bailuru, Karnataka, India`) + WhatsApp/Email enquiry form, and Footer.
- **Static-Hosting Ready**: No database or paid backend server required.

## Updating Company Details

- Update company text, contact details, services, or project concepts inside `src/data/aqvornData.ts`.
- Configure real social profile URLs inside `COMPANY.socials` in `src/data/aqvornData.ts`.

## Free Static Hosting Deployment

This project builds to a static `dist/` folder via Vite (`npm run build`) and works on:

1. **GitHub Pages**: Push this repo, enable GitHub Actions or deploy `dist/`. If hosting under a subpath (`username.github.io/repo/`), set `base: './'` in `vite.config.ts`.
2. **Cloudflare Pages**: Connect the repository, set Build command to `npm run build` and Output directory to `dist`.
3. **Netlify**: Connect the repository, set Build command to `npm run build` and Publish directory to `dist`.

Custom domains with free HTTPS can be linked directly through DNS records inside Cloudflare Pages, Netlify, or GitHub Pages.

## Google Maps Configuration (Optional on Static Hosts)

The Contact section uses `@vis.gl/react-google-maps` with `VITE_GOOGLE_MAPS_API_KEY`.
- If the environment variable is provided at build time, the live dark/light Google Map renders directly.
- Restrict any production API key to your HTTP referrer domains in Google Cloud Console.
- If omitted on a static deployment, the section automatically renders a clean Bailuru, Karnataka location card linking to Google Maps.

## Connecting Automatic Enquiry Storage Later

By default, the Contact form opens a **prefilled WhatsApp message** to `+91 8197208381` or the visitor's **default Email client** (`shettigarabhijith7@gmail.com`), ensuring zero backend cost. To store enquiries automatically later, replace `handleSendWhatsApp` / `handleSendEmail` in `src/App.tsx` with a `fetch('https://your-form-endpoint', { method: 'POST', ... })` call to Formspree, Web3Forms, a Cloudflare Worker, or your own backend API.
