/* St. Mary Catholic Church, Helena — shared site script.
   1. Edit SITE below to change contact info or the menu on every page at once.
   2. Builds the news lists from news/index.json (created automatically by GitHub). */

const SITE = {
  name: "St. Mary Catholic Church",
  place: "Helena, Arkansas",
  phone: "870-338-6990",
  emergency: "870-753-9489",
  email: "smc25helena@gmail.com",
  street: "123 Columbia St.",
  city: "Helena, Arkansas 72342",
  facebook: "https://www.facebook.com/people/St-Marys-Catholic-Church-Helena-Arkansas/61577388152980/",
  instagram: "https://www.instagram.com/st.maryscatholic_ch/",
  nav: [
    { label: "Home", href: "index.html", id: "home" },
    { label: "History", href: "history.html", id: "history" },
    { label: "Worship", href: "worship.html", id: "worship" },
    { label: "News & Events", href: "news.html", id: "news" },
    { label: "Contact", href: "contact.html", id: "contact" },
  ],
};

const esc = (s) =>
  String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

/* ---------- Header & footer ---------- */
function renderChrome() {
  const page = document.body.dataset.page || "";
  const header = document.getElementById("site-header");
  const footer = document.getElementById("site-footer");

  if (header) {
    header.className = "site-header";
    header.innerHTML = `
      <div class="wrap">
        <a class="brand" href="index.html">
          <img src="assets/img/logo.png" alt="" width="54" height="54">
          <span>${esc(SITE.name)}<small>${esc(SITE.place)}</small></span>
        </a>
        <button class="menu-btn" type="button" aria-expanded="false" aria-controls="main-nav">Menu</button>
        <nav class="nav" id="main-nav" aria-label="Main">
          ${SITE.nav
            .map((n) => `<a href="${n.href}"${n.id === page ? ' aria-current="page"' : ""}>${esc(n.label)}</a>`)
            .join("")}
        </nav>
      </div>`;
    const btn = header.querySelector(".menu-btn");
    const nav = header.querySelector(".nav");
    btn.addEventListener("click", () => {
      const open = nav.classList.toggle("open");
      btn.setAttribute("aria-expanded", String(open));
    });
  }

  if (footer) {
    footer.className = "site-footer";
    footer.innerHTML = `
      <div class="wrap">
        <div class="cols">
          <div>
            <div class="foot-brand">
              <img src="assets/img/logo.png" alt="">
              <span>${esc(SITE.name)}<br>${esc(SITE.place)}</span>
            </div>
          </div>
          <div>
            <h2>Contact</h2>
            <p>${esc(SITE.street)}<br>${esc(SITE.city)}</p>
            <p>Office: <a href="tel:${SITE.phone.replace(/\D/g, "")}">${esc(SITE.phone)}</a></p>
            <p>Emergency: <a href="tel:${SITE.emergency.replace(/\D/g, "")}">${esc(SITE.emergency)}</a></p>
            <p><a href="mailto:${esc(SITE.email)}">${esc(SITE.email)}</a></p>
          </div>
          <div>
            <h2>Explore</h2>
            <ul>
              ${SITE.nav.map((n) => `<li><a href="${n.href}">${esc(n.label)}</a></li>`).join("")}
              <li><a href="${SITE.facebook}" rel="noopener">Facebook</a></li>
              <li><a href="${SITE.instagram}" rel="noopener">Instagram</a></li>
            </ul>
          </div>
        </div>
        <p class="legal">&copy; ${new Date().getFullYear()} ${esc(SITE.name)}, ${esc(SITE.place)}</p>
      </div>`;
  }
}

/* ---------- News ---------- */
function formatDate(iso) {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso || "");
  if (!m) return "";
  const d = new Date(+m[1], +m[2] - 1, +m[3]);
  return d.toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });
}

async function loadNews() {
  try {
    const res = await fetch("news/index.json", { cache: "no-cache" });
    if (!res.ok) throw new Error(res.status);
    const data = await res.json();
    return (data.posts || []).slice().sort((a, b) => (b.date || "").localeCompare(a.date || ""));
  } catch (e) {
    return null; // couldn't load (e.g. opened as a local file)
  }
}

function newsCard(p) {
  const img = p.image
    ? `<div class="thumb"><img src="${esc(p.image)}" alt="" loading="lazy"></div>`
    : `<div class="thumb"></div>`;
  return `
    <a class="news-card" href="${esc(p.url)}">
      ${img}
      <time datetime="${esc(p.date)}">${esc(formatDate(p.date))}</time>
      <h3>${esc(p.title)}</h3>
      ${p.excerpt ? `<p>${esc(p.excerpt)}</p>` : ""}
    </a>`;
}

async function renderNewsLists() {
  const targets = document.querySelectorAll("[data-news]");
  if (!targets.length) return;
  const posts = await loadNews();
  targets.forEach((el) => {
    const limit = parseInt(el.dataset.news, 10) || Infinity;
    if (posts === null) {
      el.innerHTML = `<p class="notice">News could not be loaded right now. Please try again later.</p>`;
    } else if (!posts.length) {
      el.innerHTML = `<p class="notice">No news or events have been posted yet. Please check back soon.</p>`;
    } else {
      el.innerHTML = posts.slice(0, limit).map(newsCard).join("");
    }
  });
}

/* ---------- Single article ---------- */
async function renderArticle() {
  const box = document.getElementById("article");
  if (!box) return;
  const slug = new URLSearchParams(location.search).get("p") || "";
  if (!/^[\w.\-]+$/.test(slug)) {
    box.innerHTML = `<p class="notice">That post could not be found. <a href="news.html">See all news and events</a>.</p>`;
    return;
  }
  const posts = (await loadNews()) || [];
  const meta = posts.find((p) => p.slug === slug) || {};
  try {
    const res = await fetch(`news/${slug}.html`, { cache: "no-cache" });
    if (!res.ok) throw new Error(res.status);
    const doc = new DOMParser().parseFromString(await res.text(), "text/html");
    doc.querySelectorAll("script, style, link, meta, title, noscript, object, embed").forEach((n) => n.remove());
    doc.body.querySelectorAll("*").forEach((n) => {
      [...n.attributes].forEach((a) => {
        if (/^on/i.test(a.name) || /^\s*javascript:/i.test(a.value)) n.removeAttribute(a.name);
      });
      n.removeAttribute("style");
    });
    // make relative images/links work from the news/ folder
    doc.body.querySelectorAll("img[src]").forEach((img) => {
      img.src = new URL(img.getAttribute("src"), new URL(`news/${slug}.html`, location.href)).href;
      img.loading = "lazy";
    });
    doc.body.querySelectorAll("a[href]").forEach((a) => {
      a.href = new URL(a.getAttribute("href"), new URL(`news/${slug}.html`, location.href)).href;
    });
    // the page title is already shown as our heading
    const title = meta.title || doc.querySelector("h1")?.textContent || slug;
    const firstH1 = doc.body.querySelector("h1");
    if (firstH1 && firstH1.textContent.trim() === title.trim()) firstH1.remove();

    document.title = `${title} | ${SITE.name}`;
    box.innerHTML = `
      <a class="back" href="news.html">&larr; All news and events</a>
      ${meta.date ? `<time datetime="${esc(meta.date)}">${esc(formatDate(meta.date))}</time>` : ""}
      <h1>${esc(title)}</h1>
      ${meta.image ? `<img class="hero-img" src="${esc(meta.image)}" alt="">` : ""}
      <div class="prose"></div>`;
    box.querySelector(".prose").innerHTML = doc.body.innerHTML;
  } catch (e) {
    box.innerHTML = `<p class="notice">That post could not be found. <a href="news.html">See all news and events</a>.</p>`;
  }
}

renderChrome();
renderNewsLists();
renderArticle();
