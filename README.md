# azizlabs.tech Studio website

A bilingual (English and Russian) static website for the azizlabs.tech software studio. The site uses plain HTML, CSS and JavaScript; a small Node.js prerendering script generates crawlable pages and metadata before deployment.

## How it works

- `site-data.js` contains the site configuration, project list and all English/Russian text.
- `src/template.html` defines the shared page structure.
- `app.js` handles client-side interactions and language switching.
- `tools/prerender.js` generates the English and Russian HTML pages, `sitemap.xml` and `robots.txt`.
- `tools/og.js` generates the social-sharing image from `tools/og.html`.

There is no frontend bundler or framework. Node.js is used for prerendering and validation.

## Requirements

- Node.js (current LTS recommended).
- A browser for local preview.

## Local development

Preview the existing generated site by opening `index.html` in a browser.

After changing `site-data.js` or `src/template.html`, regenerate the pages:

```bash
node tools/prerender.js
```

Check the generated pages without rewriting them:

```bash
node tools/prerender.js --check
```

Regenerate the social-sharing image when changing its template:

```bash
node tools/og.js
```

## Editing content

In `site-data.js`:

- `CONFIG` contains the site URL and public contact/social links.
- `PROJECTS` contains the selected-work cards; set `show: false` to hide an item.
- `TEXT.en` and `TEXT.ru` contain the localized copy. Keep the keys aligned in both languages.

Edit `src/template.html` for layout and `styles.css` for visual styling. Keep project descriptions and links accurate, and do not publish personal contact details unless they are intended to be public.

## Checks

GitHub Actions validates JavaScript syntax, checks that the English and Russian text keys match, checks template references, and verifies that generated pages are up to date:

```bash
node --check app.js
node --check site-data.js
node --check tools/prerender.js
node tools/prerender.js --check
```

## Deploy on GitHub Pages (main site: https://azizlabs.tech)

The live site is served by GitHub Pages from the `main` branch, repository root. Commit the generated pages: run `node tools/prerender.js` after editing `site-data.js` or `src/template.html`. The checks fail if the generated pages are out of date.

- `CNAME` holds the custom domain `azizlabs.tech`.
- `.nojekyll` makes GitHub publish the files exactly as they are.
- DNS for `azizlabs.tech` (at the registrar):
  - four `A` records for `@`: `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`;
  - a `CNAME` record for `www` pointing to `azizlabs.tech.github.io`.

## Deploy on Render (alternative)

The repository includes a Render Blueprint in `render.yaml`. Create a new Blueprint from this repository. The configured build command is:

```bash
node tools/prerender.js
```

The generated static files are published from the repository root. Render deployment is configured to wait for the GitHub checks to pass.

For a manually configured Render Static Site, use the same build command and set the publish directory to `.`.

## Repository layout

```text
site-data.js          # localized content, links and project cards
src/template.html     # shared HTML template
app.js                # browser interactions
styles.css            # styles
tools/prerender.js    # localized HTML + sitemap + robots generator
tools/og.html         # social image template
tools/og.js           # social image generator
.github/workflows/    # repository checks
CNAME                 # GitHub Pages custom domain (azizlabs.tech)
render.yaml           # Render Static Site Blueprint
```
