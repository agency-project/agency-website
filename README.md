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

Each post is written in Markdown under `blog/posts/` and generated into a static page at `blog/<slug>/index.html`, which uses the site's nav, footer and `src/blog/blog.css`. Figures are served from `public/blog/figures/`. After editing a post, run `scripts/build-blog.sh` (it needs [uv](https://docs.astral.sh/uv/)) and commit the Markdown and the generated page together. Don't edit the generated pages by hand.

The blog's front page is generated the same way, from `blog/index.md`: edit its heading, subtitle and post list there.

To add a post, write `blog/posts/<slug>.md`, add a line for it to `scripts/build-blog.sh`, list it in `blog/index.md`, and add its page to `build.rollupOptions.input` in `vite.config.ts`, or Vite won't build it. `scripts/build_blog.py` documents the Markdown conventions it understands (number tiles, figure cards, table cards, Observation/Takeaway callouts).
