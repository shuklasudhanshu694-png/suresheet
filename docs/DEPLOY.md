# SheetSure — Deployment

## Prerequisites

- Node 20 LTS
- `npm ci` succeeded
- `npm run verify` passes locally

## Build

```bash
npm run build
```

Produces `dist/` — a static site. **No server is required.** No environment variables are used at runtime.

## Icon generation (one-time)

The PWA requires PNG icons. From the SVG masters:

```bash
# Install sharp once (dev dep)
npm install --save-dev sharp

# Generate
npx sharp --input public/icons/icon-master.svg --output public/icons/icon-192.png resize 192 192
npx sharp --input public/icons/icon-master.svg --output public/icons/icon-512.png resize 512 512
npx sharp --input public/icons/maskable-512.svg --output public/icons/maskable-512.png resize 512 512
```

## Deploy to Cloudflare Pages

1. Connect the repo to Cloudflare Pages.
2. Build command: `npm run build`
3. Output directory: `dist`
4. Node version: `20`
5. No environment variables required.

`public/_headers` and `public/_redirects` are honored by Cloudflare Pages automatically.

## Deploy to Netlify

1. Connect the repo.
2. Build command: `npm run build`
3. Publish directory: `dist`
4. Node version: `20`

`public/_headers` and `public/_redirects` are honored by Netlify (v2 format).

## Deploy to any static host

Serve `dist/` as static files. Ensure:

- `_headers` equivalent (CSP, X-Frame-Options, etc.) is applied at the CDN
- `_redirects` equivalent: all non-asset paths → `/index.html`
- HTTPS enforced (HSTS is set in `_headers`)
- `Content-Type: application/manifest+json` served for `.webmanifest`

## Post-deploy verification

Run these checks against the live URL:

```bash
# 1. CSP present
curl -sI https://your-domain/ | grep -i content-security-policy

# 2. Strict-Transport-Security present
curl -sI https://your-domain/ | grep -i strict-transport

# 3. No external requests
#    Open DevTools → Network → Reload → verify 0 non-same-origin requests

# 4. PWA installable
#    DevTools → Application → Manifest → no errors

# 5. Offline works
#    DevTools → Network → check "Offline" → reload → app loads from cache

# 6. Privacy page works without JS
#    Disable JS → visit /privacy.html → still readable
```

## Rollback

Static hosting platforms support one-click rollback to previous deployments.

## What NOT to do

- Do not add a backend.
- Do not add analytics.
- Do not add external API calls.
- Do not relax `connect-src` in the CSP.