# Aarav Ravindra Kharade (@Aarav90-cpu)

Personal portfolio showcasing **ARK-OS** (Swift & Linux userspace across 16 repositories), **Characters / BasePerson** (Three.js & Remotion 54-bone rig), **aPhysics**, and open-source developer & music tools.

## Stack

- **Framework:** Next.js 15 (App Router, TypeScript)
- **3D & Shaders:** Three.js (`BasePerson` 54-bone skeleton, cel & halftone shaders)
- **Motion & UI:** Motion (`motion/react`), Tailwind CSS v4, Lucide Icons

## Local Development

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Verification

```bash
npx --yes tsx --test lib/portfolio-logic.test.ts
npm run lint
npm run build
```

## Live Deployment (GitHub Actions)

Every push to `main` automatically runs tests, lints, compiles the project, and deploys the live site from root (`/`) to **[aaravkharade.duckdns.org](https://aaravkharade.duckdns.org)** via `.github/workflows/deploy.yml`:

- **GitHub Pages (Default):** In your repository settings under **Settings → Pages**, set **Source** to **GitHub Actions** and configure custom domain `aaravkharade.duckdns.org` (also included via `public/CNAME`).
- **Optional Full-Stack Server:** Pushing to any Node.js host (`npm run build && npm run start`) also enables the `/api/github-og` OpenGraph metadata endpoint.
