/* mati-tech Studio — language switch, brief builder, work list. No dependencies. */
(function () {
  const { CONFIG, PROJECTS, TEXT } = window.SITE;
  const $ = (s) => document.querySelector(s);
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* private mode */ } },
  };

  let lang = store.get("mt-lang") || ((navigator.language || "").toLowerCase().startsWith("ru") ? "ru" : "en");
  const t = (key) => (TEXT[lang] && TEXT[lang][key]) || TEXT.en[key] || key;
  const pick = (v) => (v && typeof v === "object" ? v[lang] || v.en : v);

  const tgBase = "https://t.me/" + CONFIG.telegram;

  const BRIEF = {
    what: ["site", "app", "bot", "api", "ml"],
    who: ["biz", "startup", "org", "me"],
    goal: ["orders", "show", "clients", "auto", "data"],
  };
  const state = { what: "site", who: "biz", goal: "orders" };

  function fillSelect(id, group, key) {
    const el = $(id);
    el.innerHTML = "";
    BRIEF[group].forEach((v) => {
      const o = document.createElement("option");
      o.value = v;
      o.textContent = t(`brief.${key}.${v}`);
      if (state[group] === v) o.selected = true;
      el.appendChild(o);
    });
  }

  function briefText() {
    return t("brief.message")
      .replace("{what}", t(`brief.what.${state.what}`))
      .replace("{who}", t(`brief.who.${state.who}`))
      .replace("{goal}", t(`brief.goal.${state.goal}`));
  }

  function updateBrief() {
    $("#b-stack").textContent = t(`brief.stack.${state.what}`);
    $("#b-send").href = tgBase + "?text=" + encodeURIComponent(briefText());
  }

  function renderWork() {
    const list = $("#work-list");
    list.innerHTML = "";
    PROJECTS.filter((p) => p.show).forEach((p) => {
      const li = document.createElement("li");
      const left = document.createElement("div");
      const h = document.createElement("h3");
      h.textContent = pick(p.name);
      const kind = document.createElement("p");
      kind.className = "kind";
      kind.textContent = pick(p.kind);
      left.append(h, kind);

      const mid = document.createElement("div");
      const d = document.createElement("p");
      d.className = "desc";
      d.textContent = pick(p.text);
      const tags = document.createElement("ul");
      tags.className = "tags";
      tags.setAttribute("aria-label", "Technologies");
      (p.stack || []).forEach((s) => {
        const tli = document.createElement("li");
        tli.textContent = s;
        tags.appendChild(tli);
      });
      mid.append(d, tags);

      const right = document.createElement("div");
      if (p.link) {
        const a = document.createElement("a");
        a.className = "code";
        a.href = p.link;
        a.target = "_blank";
        a.rel = "noopener";
        a.textContent = t("work.code");
        right.appendChild(a);
      }
      li.append(left, mid, right);
      list.appendChild(li);
    });
  }

  function applyLang() {
    document.documentElement.lang = lang;
    document.title = t("meta.title");
    const md = document.querySelector('meta[name="description"]');
    if (md) md.content = t("meta.description");
    document.querySelectorAll("[data-i18n]").forEach((el) => {
      el.textContent = t(el.dataset.i18n);
    });
    document.querySelectorAll("[data-lang]").forEach((b) => {
      b.setAttribute("aria-pressed", String(b.dataset.lang === lang));
    });
    fillSelect("#b-what", "what", "what");
    fillSelect("#b-who", "who", "who");
    fillSelect("#b-goal", "goal", "goal");
    $("#city").textContent = pick(CONFIG.city);
    updateBrief();
    renderWork();
  }

  // Wire up
  document.querySelectorAll(".tg-link").forEach((a) => { a.href = tgBase; a.target = "_blank"; a.rel = "noopener"; });
  $("#gh-link").href = CONFIG.github;
  $("#academy-link").href = CONFIG.academyUrl;
  $("#year").textContent = new Date().getFullYear();
  if (CONFIG.email) {
    const e = $("#email-link");
    e.href = "mailto:" + CONFIG.email;
    e.textContent = CONFIG.email;
    e.hidden = false;
  }

  ["what", "who", "goal"].forEach((g) => {
    $("#b-" + g).addEventListener("change", (ev) => { state[g] = ev.target.value; updateBrief(); });
  });

  $("#b-copy").addEventListener("click", async () => {
    const btn = $("#b-copy");
    try {
      await navigator.clipboard.writeText(briefText());
      btn.textContent = t("brief.copied");
      setTimeout(() => { btn.textContent = t("brief.copy"); }, 1800);
    } catch (e) {
      window.prompt("", briefText());
    }
  });

  document.querySelectorAll("[data-lang]").forEach((b) => {
    b.addEventListener("click", () => { lang = b.dataset.lang; store.set("mt-lang", lang); applyLang(); });
  });

  $("#brief").addEventListener("submit", (e) => e.preventDefault());

  applyLang();
})();
