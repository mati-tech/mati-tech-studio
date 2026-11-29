# mati-tech Studio website

A static, fast site for mati-tech's software services, in English and Russian. No build step and no server code.

## Edit

Everything you will change is in **`site-data.js`**:

- `CONFIG`: Telegram username, GitHub, email, Academy address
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

## Publish (free options)

- **Cloudflare Pages / Netlify:** drag this folder in, then point `mati-tech.info` at it.
- **GitHub Pages:** push the folder to a repo, turn on Pages, and add the custom domain.

Unlike the Flutter site, Google and Yandex can read this one, and it loads instantly.
