// Builds index.html (English), ru/index.html (Russian), sitemap.xml and robots.txt
// from src/template.html and site-data.js, so search engines and link previews
// see the full page without running JavaScript.
//   node tools/prerender.js          write the files
//   node tools/prerender.js --check  fail if the committed files are out of date
const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..");
global.window = {};
require(path.join(root, "site-data.js"));
const { CONFIG, PROJECTS, TEXT } = window.SITE;

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const base = CONFIG.siteUrl.replace(/\/+$/, "");
const urls = { en: `${base}/`, ru: `${base}/ru/` };
const BRIEF = { what: ["site", "app", "bot", "api", "ml"], who: ["biz", "startup", "org", "me"], goal: ["orders", "show", "clients", "auto", "data"] };
const DEFAULTS = { what: "site", who: "biz", goal: "orders" };

function page(lang) {
  const t = (k) => {
    const v = (TEXT[lang] && TEXT[lang][k]) ?? TEXT.en[k];
    if (v === undefined) throw new Error(`Missing text key: ${k}`);
    return v;
  };
  const pick = (v) => (v && typeof v === "object" ? v[lang] || v.en : v);
  const message = t("brief.message").replace("{what}", t("brief.what.site")).replace("{who}", t("brief.who.biz")).replace("{goal}", t("brief.goal.orders"));
  const tg = `https://t.me/${CONFIG.telegram}`;

  const options = (group) => BRIEF[group].map((v) =>
    `<option value="${v}"${v === DEFAULTS[group] ? " selected" : ""}>${esc(t(`brief.${group}.${v}`))}</option>`).join("");

  const work = PROJECTS.filter((p) => p.show).map((p) => `
          <li>
            <div><h3>${esc(pick(p.name))}</h3><p class="kind">${esc(pick(p.kind))}</p></div>
            <div><p class="desc">${esc(pick(p.text))}</p><ul class="tags" aria-label="Technologies">${(p.stack || []).map((s) => `<li>${esc(s)}</li>`).join("")}</ul></div>
            <div>${p.link ? `<a class="code" href="${esc(p.link)}" target="_blank" rel="noopener">${esc(t("work.code"))}</a>` : ""}</div>
          </li>`).join("") + "\n        ";

  const jsonld = JSON.stringify({
    "@context": "https://schema.org", "@type": "ProfessionalService", name: "Aziz Labs", url: urls[lang],
    description: t("meta.description"), areaServed: "Worldwide", address: { "@type": "PostalAddress", addressLocality: pick(CONFIG.city) },
    sameAs: [CONFIG.github, tg], ...(CONFIG.email ? { email: CONFIG.email } : {}),
  }).replace(/</g, "\\u003c");

  let html = fs.readFileSync(path.join(root, "src", "template.html"), "utf8");
  html = html.replace(/^<!--[^\n]*-->\n/, "");
  // Every element with data-i18n gets its text in this language.
  html = html.replace(/(<(\w+)\b[^>]*\bdata-i18n="([^"]+)"[^>]*>)([\s\S]*?)(<\/\2>)/g, (_, open, _tag, key, _old, close) => open + esc(t(key)) + close);
  const vars = {
    lang, title: esc(t("meta.title")), description: esc(t("meta.description")), canonical: urls[lang],
    asset_prefix: lang === "ru" ? ".." : ".", home_href: lang === "ru" ? "../" : "./", ru_href: lang === "ru" ? "./" : "./ru/",
    url_en: urls.en, url_ru: urls.ru, og_locale: lang === "ru" ? "ru_RU" : "en_US", og_image: `${base}/og.png`,
    jsonld, cur_en: lang === "en" ? ' aria-current="true"' : "", cur_ru: lang === "ru" ? ' aria-current="true"' : "",
    aria_what: esc(t("brief.aria.what")), aria_who: esc(t("brief.aria.who")), aria_goal: esc(t("brief.aria.goal")),
    send_href: esc(`${tg}?text=${encodeURIComponent(message)}`), tg, academy_url: esc(CONFIG.academyUrl),
    stack: esc(t("brief.stack.site")), city: esc(pick(CONFIG.city)), github: esc(CONFIG.github),
  };
  html = html.replace(/\{\{(\w+)\}\}/g, (m, k) => {
    if (!(k in vars)) throw new Error(`Unknown placeholder ${m}`);
    return vars[k];
  });
  html = html.replace("<!--opts:what-->", options("what")).replace("<!--opts:who-->", options("who"))
             .replace("<!--opts:goal-->", options("goal")).replace("<!--work-->", work);
  return html;
}

const today = new Date().toISOString().slice(0, 10);
const files = {
  "index.html": page("en"),
  "ru/index.html": page("ru"),
  "robots.txt": `User-agent: *\nAllow: /\n\nSitemap: ${base}/sitemap.xml\n`,
  "sitemap.xml": `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${["en", "ru"].map((l) => `  <url>
    <loc>${urls[l]}</loc>
    <xhtml:link rel="alternate" hreflang="en" href="${urls.en}"/>
    <xhtml:link rel="alternate" hreflang="ru" href="${urls.ru}"/>
  </url>`).join("\n")}
</urlset>
`,
};

const check = process.argv.includes("--check");
let stale = [];
for (const [name, content] of Object.entries(files)) {
  const target = path.join(root, name);
  if (check) {
    const current = fs.existsSync(target) ? fs.readFileSync(target, "utf8") : "";
    if (current !== content) stale.push(name);
  } else {
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.writeFileSync(target, content);
  }
}
if (check && stale.length) {
  console.error(`Out of date: ${stale.join(", ")}. Run: node tools/prerender.js`);
  process.exit(1);
}
console.log(check ? "Generated pages are up to date." : `Wrote ${Object.keys(files).join(", ")} (${today})`);
