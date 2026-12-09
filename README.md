# Agency website

A minimal React, TypeScript, Vite, and Tailwind CSS website for Agency.

## Local development

Use Node.js 24 LTS (for example, `nvm install && nvm use`), then run:

```sh
npm install
npm run dev
```

Run `npm run build` to type-check and create the static site in `dist/`. Run `npm run preview` to serve that build locally.

## Deploy to Vercel

Push this repository to your Git provider, then import it as a new project in Vercel. Select the Vite framework preset and Node.js 24 in the project settings. Vercel will run `npm run build` and publish `dist/` using the preset defaults. Deploy the project when ready.

## Blog

Posts live under `blog/<slug>/index.html` as static pages that share `src/blog/blog.css`; a post with live figures loads its own script from `src/blog/` (for example `src/blog/cost-optimizations.js`). To add a post, copy an existing one, add it to the list in `blog/index.html`, and add its page to `build.rollupOptions.input` in `vite.config.ts`, or Vite won't build it.
