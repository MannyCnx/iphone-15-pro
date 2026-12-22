# iPhone 15 Pro

A responsive iPhone 15 Pro landing page with smooth animations and an interactive 3D model.

Built with React, Vite, Three.js (React Three Fiber and drei), GSAP and Tailwind CSS. Errors are reported to Sentry.

## Requirements

- Node.js 20.19 or newer (the version used for builds is in `.nvmrc`)
- npm

## Install and run locally

```bash
git clone <your-fork-url> iphone-15-pro
cd iphone-15-pro
npm ci
npm run dev
```

The dev server runs on http://localhost:3000.

## Environment variables

None. To use your own Sentry project, replace the `dsn` in `src/main.jsx` with your project's DSN. Then update the Sentry address in the Content-Security-Policy in `index.html` to match. To turn Sentry off, remove the `Sentry.init` call.

## Build

```bash
npm run build
```

The site is written to `dist/`. Run `npm run preview` to serve that build locally.

## Deploy to your own host

`dist/` is plain static files, so any static host works (GitHub Pages, Netlify, Cloudflare Pages, Vercel, an S3 bucket and so on).

Set the base path first. `vite.config.js` sets `base: "/iphone-15-pro/"`, which suits a site served from an `/iphone-15-pro/` sub-path. Change it to `"/"` if your host serves the site from the root of a domain. The 3D model and other assets follow this setting.

**GitHub Pages:** `.github/workflows/deploy.yml` builds and deploys the site on every push to `main`. In your fork, set Settings > Pages > Source to "GitHub Actions", and set `base` to your repository's name.

## Security

- `index.html` sets a Content-Security-Policy that only allows this site and Sentry's EU ingest. Update it if you add other services.
- Sentry doesn't send visitors' IP addresses (`sendDefaultPii: false`).
- Source maps aren't published.
- The deploy workflow runs `npm audit` and stops if it finds a known vulnerability of moderate severity or higher.

## Credits

3D model "Apple iPhone 15 Pro Max Black" by polyman on Sketchfab, licensed under CC BY 4.0.

(Original tutorial project from: https://www.jsmastery.pro/)
