# Documentation deployment

The documentation is a statically generated Nuxt application in `docs`.

```bash
npm ci
npm run build:docs
```

The local build generates `docs/.output/public`. On Netlify, Nitro selects the
`netlify-static` preset and generates `docs/dist`. Netlify publishes that
directory and uses Node 22. See [netlify.toml](netlify.toml).

Both hosting configurations run `npm run build:docs` from the repository root.
Select Node 22 for Vercel as well. See [vercel.json](vercel.json).

After deployment, check the Gradient Engine overview and subpages, the Voice
examples, and the site navigation on desktop and mobile.

For npm packages, GitHub releases and Trusted Publishing, see the
[release guide](release-guide.md).
