# Agency website

A minimal React, TypeScript, Vite, and Tailwind CSS website for Agency.

## Local development

Use Node.js 24 LTS (for example, `nvm install && nvm use`), then run:

```sh
npm install
npm run dev
```

Run `npm run build` to type-check and create the static site in `dist/`. Run `npm run preview` to serve that build locally.

## Edit the Agency CLI post

Edit [blog/agency-cli/index.md](blog/agency-cli/index.md) directly on GitHub or locally. Vite turns it into static HTML during development and deployment. You only need to commit the Markdown file for a text change.

The fields between the opening `---` lines control the post title, date, category and link preview description. `listingTitle` and `summary` control the card on the [blog index](blog/index.html). Use `YYYY-MM-DD` for the date.

Write the body in Markdown. Start sections with `##` and subsections with `###`. Fenced code blocks get copy buttons automatically. A few details preserve the article layout.

- Keep the `<!-- pointers -->` line where the comparison diagram should appear.
- Keep the `Problem | Why | The fix` table header to display the rows as cards.
- Use `![Alt text](/blog/figures/example.png "Caption")` on its own line for a numbered, zoomable figure. Store images in `public/blog/figures/`.
- Keep the `<!-- #... -->` comments on headings to preserve existing links.

Run `npm run dev` and open `/blog/agency-cli/` or `/blog/` on the local server to preview edits.

## Deploy to Vercel

Push this repository to your Git provider, then import it as a new project in Vercel. Select the Vite framework preset and Node.js 24 in the project settings. Vercel will run `npm run build` and publish `dist/` using the preset defaults. Deploy the project when ready.
