# Documentation deployment

The documentation is a statically generated Nuxt application in `docs`.

```bash
npm ci
npm run build:docs
```

The generated site is in `docs/.output/public`. Netlify and Vercel use this
directory and run `npm run build:docs` from the repository root. The build
settings live in [netlify.toml](netlify.toml) and [vercel.json](vercel.json).
Netlify uses Node 22. Select Node 22 for Vercel as well.

After deployment, check the Gradient Engine overview and subpages, the Voice
examples, and the site navigation on desktop and mobile.

For npm packages, GitHub releases and Trusted Publishing, see the
[release guide](release-guide.md).
