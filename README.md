# Nuxt Minimal Starter

## Security baseline (2026-10-25)

Use Node.js 24.22.1 or newer in the 24.x LTS line (`nvm use`) and npm.
`package-lock.json` is authoritative; install with `npm ci`. The build rejects
older Node versions. Vercel must use Node 24.x.

Nuxt 4.6.2 includes the October route-rule and server-island security fixes.
Social images are generated at build time with `ogImage.zeroRuntime`; every
public page is explicitly prerendered. Add new public routes to the prerender
list so they retain their social image metadata. The contact API remains a
server endpoint. Cookie consent is initialized in the browser.

Validation:

```sh
npm ci
npm run build
HOST=127.0.0.1 PORT=3102 node .output/server/index.mjs
# In another terminal:
npm run test:smoke
SMOKE_BASE_URL=https://www.aaronthommy.com npm run test:smoke
```

The smoke test checks 11 pages, scripts/styles/images, social PNGs, sitemap,
robots, 404 handling and invalid contact requests. Locally it checks original
images because Vercel's image service is only available after deployment.
Browser checks also cover cookie consent, navigation, theme switching,
required form fields and Tab Generator PDF export. No Formspree email is sent.

Known upstream exception: `npm audit` reports 12 high-severity package entries
from one advisory, [node-forge GHSA-86w9-cpqp-85rv](https://github.com/advisories/GHSA-86w9-cpqp-85rv).
There is no patched release as of 2026-10-25. It is brought in by `listhen` in
the build/development toolchain; neither `listhen` nor `node-forge` is present
in the generated production server. Listhen's inspected use is certificate
generation, not verification of untrusted RSA signatures. Do not run public
development servers. Recheck this exception when updating dependencies; do
not use `npm audit fix --force`, which currently proposes a vulnerable Nuxt
downgrade. The audit has no remaining critical findings.

The overrides for `postcss-selector-parser` and `fflate` select patched
transitive releases. The OG module's Tailwind peer is pinned to the same
Tailwind 3 version used by the site to preserve stylesheet compatibility.

Look at the [Nuxt documentation](https://nuxt.com/docs/getting-started/introduction) to learn more.

## Setup

Make sure to install dependencies:

```bash
# npm
npm install

# pnpm
pnpm install

# yarn
yarn install

# bun
bun install
```

## Development Server

Start the development server on `http://localhost:3000`:

```bash
# npm
npm run dev

# pnpm
pnpm dev

# yarn
yarn dev

# bun
bun run dev
```

## Production

Build the application for production:

```bash
# npm
npm run build

# pnpm
pnpm build

# yarn
yarn build

# bun
bun run build
```

Locally preview production build:

```bash
# npm
npm run preview

# pnpm
pnpm preview

# yarn
yarn preview

# bun
bun run preview
```

Check out the [deployment documentation](https://nuxt.com/docs/getting-started/deployment) for more information.
