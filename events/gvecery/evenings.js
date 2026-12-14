(function () {
  "use strict";
  const data = window.GRAFIT_EVENINGS || {events: []};
  const lang = document.body.dataset.lang === "en" ? "en" : "cs";
  // An invitation must not stay on the upcoming list while the feed is offline.
  const now = Date.now();
  const events = (data.events || []).map((event) => {
    if (event.status === "upcoming" && Date.parse(event.endsAt) <= now) {
      return { ...event, status: "archive", notice: { cs: "Archiv pozvánky", en: "Past invitation" } };
    }
    return event;
  });
  const t = (value) => value && typeof value === "object" && !Array.isArray(value) ? (value[lang] || value.cs || value.en || "") : (value || "");
  const esc = (value) => String(value).replace(/[&<>"']/g, (char) => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[char]);
  const fmt = (event) => t(event.dateLabel) || event.date || (lang === "en" ? "Details to be added" : "Údaje doplníme");
  const detailUrl = (id) => (lang === "en" ? "./event.html" : "event.html") + "?id=" + encodeURIComponent(id);

  // Older editorial copy uses <strong>. Treat all other markup as plain text.
  const paragraphHtml = (text) => esc(text).replace(/&lt;(\/?strong)&gt;/g, "<$1>");

  function photoCount(n) {
    if (lang === "en") return n === 1 ? "1 photo" : n + " photos";
    return n + (n < 5 ? " fotografie" : " fotografií");
  }

  function cardImage(event) {
    const photos = event.gallery?.photos || [];
    const cover = photos.find((photo) => !photo.solution);
    if (!cover) return `<img loading="lazy" src="${esc(event.image)}" alt="${esc(t(event.title))}">`;
    return `<a class="photo-cover" href="${detailUrl(event.id)}#fotky">
      <img loading="lazy" src="${esc(cover.src)}" alt="${esc(t(cover.caption))}">
      <span>${photoCount(photos.length)} ↗</span>
    </a>`;
  }

  function renderGallery(gallery) {
    const slot = document.querySelector("[data-gallery]");
    if (!slot || !gallery?.photos?.length) return;
    const en = lang === "en";
    const photos = gallery.photos;
    const regular = photos.filter((photo) => !photo.solution);
    const solutions = photos.filter((photo) => photo.solution);
    const heading = en ? "Photos from the evening" : "Fotky z večera";
    const source = gallery.source?.startsWith("https://")
      ? `<a href="${esc(gallery.source)}" target="_blank" rel="noopener noreferrer">${esc(gallery.credit)} ↗</a>`
      : esc(gallery.credit);
    slot.innerHTML = `
      <div class="gallery-heading">
        <h2 id="gallery-title">${heading}</h2>
        <span>${photoCount(photos.length)} · ${source}</span>
      </div>
      <div class="photo-grid"></div>
      <dialog class="photo-viewer" aria-label="${heading}">
        <div class="viewer-toolbar">
          <span data-position aria-live="polite"></span>
          <button type="button" data-close autofocus aria-label="${en ? "Close" : "Zavřít"}">×</button>
        </div>
        <figure><img alt=""><figcaption aria-live="polite"></figcaption></figure>
        <div class="viewer-nav">
          <button type="button" data-step="-1">← ${en ? "Previous" : "Předchozí"}</button>
          <button type="button" data-step="1">${en ? "Next" : "Další"} →</button>
        </div>
      </dialog>`;
    slot.hidden = false;
    const jump = document.querySelector("[data-photo-jump]");
    if (jump) {
      jump.textContent = photoCount(photos.length) + " ↓";
      jump.hidden = false;
    }
    const viewer = slot.querySelector("dialog");
    const picture = viewer.querySelector("img");
    const caption = viewer.querySelector("figcaption");
    let group = [], index = 0;
    function display(i) {
      index = (i + group.length) % group.length;
      const photo = group[index];
      picture.src = photo.src;
      picture.alt = caption.textContent = t(photo.caption);
      viewer.querySelector("[data-position]").textContent = (photo.solution ? (en ? "Solutions · " : "Řešení · ") : "") + (index + 1) + " / " + group.length;
      viewer.querySelector(".viewer-nav").hidden = group.length < 2;
    }
    viewer.querySelector("[data-close]").addEventListener("click", () => viewer.close());
    viewer.querySelectorAll("[data-step]").forEach((btn) => {
      btn.addEventListener("click", () => display(index + Number(btn.dataset.step)));
    });
    viewer.addEventListener("keydown", (e) => {
      if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
      e.preventDefault();
      display(index + (e.key === "ArrowLeft" ? -1 : 1));
    });
    viewer.addEventListener("click", (e) => {
      if (e.target !== viewer) return;
      const box = viewer.getBoundingClientRect();
      if (e.clientX < box.left || e.clientX > box.right || e.clientY < box.top || e.clientY > box.bottom) viewer.close();
    });
    viewer.addEventListener("close", () => {
      picture.removeAttribute("src");
      caption.textContent = picture.alt = "";
    });
    function thumbnails(grid, items) {
      grid.replaceChildren();
      grid.hidden = !items.length;
      for (const [i, photo] of items.entries()) {
        const button = document.createElement("button");
        button.type = "button";
        button.setAttribute("aria-haspopup", "dialog");
        button.setAttribute("aria-label", (en ? "Enlarge photo · " : "Zvětšit fotku · ") + t(photo.caption));
        const image = new Image();
        image.loading = "lazy";
        image.alt = t(photo.caption);
        image.src = photo.src;
        button.append(image);
        button.addEventListener("click", () => {
          group = items;
          display(i);
          viewer.showModal();
        });
        grid.append(button);
      }
    }
    thumbnails(slot.querySelector(".photo-grid"), regular);
    // Keep solutions out of the regular slideshow and load them only on request.
    if (solutions.length) {
      const reveal = document.createElement("details");
      reveal.className = "photo-solutions";
      reveal.innerHTML = `<summary>${en ? "Puzzle solutions" : "Řešení šifer"} · ${photoCount(solutions.length)}</summary><div class="photo-grid"></div>`;
      reveal.addEventListener("toggle", () => {
        thumbnails(reveal.querySelector(".photo-grid"), reveal.open ? solutions : []);
      });
      slot.append(reveal);
    }
  }

  function card(event) {
    const searchText = ((event.gallery ? (lang === "en" ? "photos gallery " : "fotky fotografie galerie ") : "") + t(event.title) + " " + fmt(event) + " " + event.date + " " + t(event.summary) + " " + t(event.lecturer) + " " + ((event.tags && event.tags[lang]) || []).join(" ")).toLowerCase();
    return `<article class="card" data-event data-search-text="${esc(searchText)}">${cardImage(event)}<div class="card-body"><div class="status">${esc(t(event.notice))}</div><h3>${esc(t(event.title))}</h3><div class="meta"><span>${esc(fmt(event))}</span>${event.time ? `<span>${esc(event.time)}</span>` : ""}</div><p>${esc(t(event.summary))}</p><div class="tags">${((event.tags && event.tags[lang]) || []).slice(0,4).map((tag) => `<span class="tag">${esc(tag)}</span>`).join("")}</div><p class="card-action"><a class="card-link" href="${detailUrl(event.id)}">${lang === "en" ? "Read the event story →" : "Číst o večeru →"}</a></p></div></article>`;
  }

  function renderOverview() {
    const seriesEvents = events.filter((event) => event.series !== "course");
    const sorted = seriesEvents.slice().sort((a, b) => (b.date || "").localeCompare(a.date || ""));
    const archive = sorted.filter((event) => event.status === "archive");
    const upcoming = sorted.filter((event) => event.status === "upcoming").reverse();
    const feature = document.querySelector("[data-feature-event]");
    const event = upcoming[0] || archive[0];
    if (feature && event) {
      feature.innerHTML = `<img src="${esc(event.image)}" alt="${esc(t(event.title))}"><div class="card-body"><div class="status">${esc(t(event.notice))}</div><h2>${esc(t(event.title))}</h2><div class="meta"><span>${esc(fmt(event))}</span>${event.time ? `<span>${esc(event.time)}</span>` : ""}<span>${esc(event.venue)}</span></div><p>${esc(t(event.lead))}</p><a class="card-link" href="${detailUrl(event.id)}">${lang === "en" ? "Event details →" : "Detail večera →"}</a></div>`;
    }
    const archiveGrid = document.querySelector("[data-archive-grid]");
    if (archiveGrid) archiveGrid.innerHTML = archive.map(card).join("");
    const upcomingGrid = document.querySelector("[data-upcoming-grid]");
    const empty = document.querySelector("[data-upcoming-empty]");
    if (upcomingGrid) upcomingGrid.innerHTML = upcoming.map(card).join("");
    if (empty) empty.style.display = upcoming.length ? "none" : "block";
    const intro = document.querySelector("#upcoming .section-intro");
    if (intro) intro.hidden = upcoming.length > 0;
    const jump = document.querySelector(".hero .button.primary");
    if (jump && upcoming.length) {
      jump.href = "#upcoming";
      jump.textContent = lang === "en" ? "Upcoming events ↓" : "Nejbližší termíny ↓";
    }
    const count = document.querySelector("[data-archive-count]");
    if (count) count.textContent = archive.length;
    const stat = document.querySelector("[data-stat-events]");
    if (stat) stat.textContent = seriesEvents.length;

    const allTags = [];
    archive.forEach((event) => ((event.tags && event.tags[lang]) || []).forEach((tag) => { if (!allTags.includes(tag)) allTags.push(tag); }));
    const tagList = document.querySelector("[data-tag-list]");
    if (tagList) tagList.innerHTML = `<button class="tag active" data-tag="">${lang === "en" ? "All" : "Vše"}</button>` + allTags.sort().map((tag) => `<button class="tag" data-tag="${esc(tag)}">${esc(tag)}</button>`).join("");
    const search = document.querySelector("[data-search]");
    let active = "";
    function filter() {
      const query = (search && search.value || "").toLowerCase();
      document.querySelectorAll("[data-archive-grid] [data-event]").forEach((node) => {
        const matches = (!query || node.dataset.searchText.includes(query)) && (!active || node.dataset.searchText.includes(active.toLowerCase()));
        node.hidden = !matches;
      });
      const reset = document.querySelector("[data-reset]");
      if (reset) reset.hidden = !query && !active;
    }
    if (search) search.addEventListener("input", filter);
    document.addEventListener("click", (event) => {
      const button = event.target.closest("[data-tag]");
      if (!button) return;
      active = button.dataset.tag;
      document.querySelectorAll("[data-tag]").forEach((item) => item.classList.toggle("active", item === button));
      filter();
    });
    const reset = document.querySelector("[data-reset]");
    if (reset) reset.addEventListener("click", () => { if (search) search.value = ""; active = ""; document.querySelectorAll("[data-tag]").forEach((item, index) => item.classList.toggle("active", index === 0)); filter(); });
  }

  function renderDetail() {
    const id = new URLSearchParams(location.search).get("id");
    const event = events.find((item) => item.id === id);
    const notFound = document.querySelector("[data-not-found]");
    if (!event) { if (notFound) notFound.hidden = false; return; }
    document.title = t(event.title) + (event.series === "course" ? " · GRAFIT" : lang === "en" ? " · Graphic Evenings" : " · Grafické večery");
    const set = (selector, value) => { const node = document.querySelector(selector); if (node) node.innerHTML = value; };
    set("[data-detail-type]", esc(t(event.type))); set("[data-detail-status]", esc(t(event.notice))); set("[data-detail-title]", esc(t(event.title))); set("[data-detail-lead]", esc(t(event.lead)));
    const image = document.querySelector("[data-detail-image]"); if (image) { image.src = event.image; image.alt = t(event.title); }
    [["date",fmt(event)],["time",event.time],["venue",event.venue],["lecturer",t(event.lecturer)],["language",t(event.language)],["credits",event.credits]].forEach(([name,value]) => { const node = document.querySelector(`[data-detail-${name}]`); if (node) { node.textContent = value || ""; node.hidden = !value; } });
    const tags = document.querySelector("[data-detail-tags]"); if (tags) tags.innerHTML = ((event.tags && event.tags[lang]) || []).map((tag) => `<span class="tag">${esc(tag)}</span>`).join("");
    const sections = document.querySelector("[data-detail-sections]"); if (sections) sections.innerHTML = (event.sections || []).map((section) => `<section class="detail-section"><div class="eyebrow">${esc(section.icon || "")} · ${esc(t(section.eyebrow))}</div><h2>${esc(t(section.title))}</h2>${((section.paragraphs && section.paragraphs[lang]) || []).map((paragraph) => `<p>${paragraphHtml(paragraph)}</p>`).join("")}${section.cards && section.cards.length ? `<div class="detail-cards">${section.cards.map((item) => `<div class="detail-card"><h3>${esc(t(item.title))}</h3><p>${esc(t(item.text))}</p></div>`).join("")}</div>` : ""}</section>`).join("");
    renderGallery(event.gallery);
    const external = document.querySelector("[data-external]");
    if (external) {
      const discord = /^\d{17,20}$/.test(event.discordEventId)
        ? "https://discord.com/events/1006958076718497833/" + event.discordEventId : "";
      const url = discord || event.externalUrl;
      if (url && url.startsWith("https://")) {
        external.href = url;
        external.hidden = false;
        if (discord) external.textContent = lang === "en" ? "Discord event ↗" : "Událost na Discordu ↗";
      }
      for (const link of event.links || []) {
        if (!link.url.startsWith("https://")) continue;
        const anchor = document.createElement("a");
        anchor.className = "button";
        anchor.href = link.url;
        anchor.textContent = t(link.label) + " ↗";
        anchor.target = "_blank";
        anchor.rel = "noopener noreferrer";
        external.before(anchor);
      }
    }
    const languageLink = document.querySelector("[data-language-link]");
    if (languageLink) {
      const updateLanguageLink = () => {
        const anchor = event.gallery && location.hash === "#fotky" ? "#fotky" : "";
        languageLink.href = (lang === "en" ? "../event.html" : "./en/event.html") + "?id=" + encodeURIComponent(event.id) + anchor;
      };
      updateLanguageLink();
      window.addEventListener("hashchange", updateLanguageLink);
    }
  }

  if (document.body.dataset.page === "detail") renderDetail(); else renderOverview();
}());
