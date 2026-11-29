# mati-tech Studio website

A static, fast site for mati-tech's software services, in English and Russian. No build step and no server code.

## Edit

Everything you will change is in **`site-data.js`** (texts, projects, links) and **`src/template.html`** (page structure).

After editing, run `node tools/prerender.js`. It builds `index.html` (English), `ru/index.html` (Russian), `sitemap.xml` and `robots.txt`, so search engines and Telegram previews see the full page without JavaScript. Render runs it on every deploy too, and the GitHub check fails if you forget.

The share picture is `og.png`; edit `tools/og.html` and run `node tools/og.js` to change it.

In `site-data.js`:

- `CONFIG`: site address (`siteUrl`), Telegram username, GitHub, email, Academy address
- `PROJECTS`: the "Selected work" list (`show: false` hides one)
- `TEXT`: every sentence on the page, in `en` and `ru`

Before going live, search for `EDIT` in `site-data.js`:
- [ ] One-sentence descriptions and real repo links for **BitCollector** and **Alert Bot**
- [ ] Add a contact email (or leave it empty to hide it)
- [ ] Confirm you are happy to show the MAS Cake and Afghan students projects
- [ ] Check the promise "We answer within one working day" (`contact.text`)

The brief builder at the top makes a ready-made message and opens a Telegram chat with it.

## Preview

Open `index.html` in a browser.

## Publish on Render

The repo has a `render.yaml`, so: **New → Blueprint**, pick this repo. Static sites are free on Render and don't sleep.

Or by hand: **New → Static Site**, leave the build command empty (or `echo ok`) and set the publish directory to `.`.

Domain: **Settings → Custom Domains → mati-tech.info** (and `www.mati-tech.info`), then add the DNS records Render shows at your registrar.

Until the Academy has its own domain, set `academyUrl` in `site-data.js` to its `.onrender.com` address.

Google and Yandex can read this site, and it loads instantly, unlike the Flutter version.
