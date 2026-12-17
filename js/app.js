/* ==========================================================================
   TGC MARKETING STUDIO — APP
   Wires the interface to the brand system, templates, Brand Check, exports
   and Claude.
   ========================================================================== */
(function () {
  "use strict";
  const $ = s => document.querySelector(s);
  const $$ = s => Array.from(document.querySelectorAll(s));
  const B = TGC.BRAND, F = TGC.FORMATS, TH = TGC.THEMES, CT = TGC.CONTENT_TYPES, TP = TGC.TEMPLATES, FD = TGC.FIELDS;
  const CFG = window.TGC_CONFIG || {};
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const STORE = "tgc-marketing-studio-v1";

  /* --------------------------------------------------- starter content */
  const SAMPLES = {
    general:     { eyebrow: "ANNOUNCEMENT", headline: "We are just getting started", accent: "One team", subhead: "The mission has grown. The goals have expanded.", body: "Thank you to every teammate, partner, and resident who helped us get here.", cta: "", details: B.website },
    multifamily: { eyebrow: "NOW LEASING", headline: "[Community Name]", accent: "Welcome home", subhead: "Luxury apartment homes in [City, State]", body: "Resort-style amenities, thoughtful finishes, and the best of [City] right outside your door.", cta: "TOUR TODAY", details: "[website] | [phone]" },
    milestone:   { eyebrow: "GROUNDBREAKING", headline: "[Project Name] is underway", accent: "", subhead: "[Number] apartment homes coming to [City, State]", body: "Shovels are in the ground. Thank you to our partners and the [City] community for making it happen.", cta: "", details: B.website },
    award:       { eyebrow: "AWARD", statValue: "#1", statLabel: "[Award name]", headline: "Our people matter most", body: "Every single person at The Garrett Companies plays a part in shaping who we are.", details: B.website },
    spotlight:   { eyebrow: "TEAM SPOTLIGHT", name: "[First Last]", role: "[Job title], [Office]", accent: "Congrats!", quote: "[A short quote in their words about the team, the work, or what drives them.]", details: "" },
    recruiting:  { eyebrow: "NOW HIRING", headline: "Bring your best. Be your best.", accent: "Join us", bullets: "401(k) with company match\nGarrettEDU professional development\nFlexible workplace culture\nPaid holidays and PTO", cta: "APPLY TODAY", details: "thegarrettco.com/careers" },
    whygarrett:  { eyebrow: "WHY GARRETT?", headline: "Competitive edge", accent: "Culture = People", subhead: "One integrated team united with one mission.", body: "We are broom pushers. Every member of our team is willing to work and support at all levels.", cta: "", details: B.website },
    restaurant:  { eyebrow: "NOW OPEN", headline: "[Restaurant Name]", accent: "Come hungry", subhead: "Now serving at [Community Name]", body: "[One or two sentences about the menu, the space, and the hours.]", cta: "", details: "[address]" },
    event:       { eyebrow: "SAVE THE DATE", headline: "[Event Name]", accent: "Join us", date: "[Day, Month Date]", time: "[Start] - [End]", location: "[Venue or address]", body: "[One sentence about what to expect.]", cta: "RSVP BY [DATE]", details: "" },
    resident:    { eyebrow: "RESIDENT EVENT", headline: "[Event Name]", accent: "Bring a friend", date: "[Day, Month Date]", time: "[Start] - [End]", location: "[Clubhouse / pool]", body: "Join your neighbors for an evening of [food, music, activities].", cta: "RSVP AT THE LEASING OFFICE", details: "[Community Name] | [phone]" },
    foundation:  { eyebrow: "GIVING BACK", headline: "To whom much is given, much is expected", accent: "Community", subhead: "Garrett Family Foundation", body: "[What we did, who it helped, and how the team showed up.]", cta: "", details: B.website },
    investor:    { eyebrow: "BY THE NUMBERS", statValue: "20,000+", statLabel: "Apartment homes delivered", headline: "22 states and growing", body: "A disciplined, research-driven model built to deliver superior risk-adjusted returns.", details: B.website }
  };
  const QUOTE_SAMPLE = { eyebrow: "CORE VALUES", quote: "\u201cGood\u201d is never good enough. We relentlessly pursue excellence in all we do.", name: "Excellence", role: "The Garrett Companies core value" };

  /* --------------------------------------------------------------- state */
  const S = {
    view: "create",
    format: "social-square", contentType: "general", template: "headline", theme: "blueprint",
    fields: Object.assign({}, SAMPLES.general), touched: {},
    photo: null, photoName: "", crop: { zoom: 100, x: 50, y: 50 }, photoAsBackground: true,
    icon: "checkmark", bulletIcons: [], housingManual: false, showWebsite: true,
    caption: "", hashtags: "#TheGarrettCompanies",
    deck: TGC.DECK.newDeck(), slide: 0
  };
  function save() {
    try {
      const keep = Object.assign({}, S, { photo: null, photoName: "", deck: Object.assign({}, S.deck, { slides: S.deck.slides.map(s => Object.assign({}, s, { photo: null, _photoKey: undefined })) }) });
      localStorage.setItem(STORE, JSON.stringify(keep));
    } catch (e) { /* storage unavailable: fine */ }
  }
  function restore() {
    try {
      const raw = localStorage.getItem(STORE); if (!raw) return;
      const o = JSON.parse(raw);
      ["format", "contentType", "template", "theme", "fields", "touched", "icon", "bulletIcons", "housingManual", "showWebsite", "caption", "hashtags", "deck", "slide", "crop", "photoAsBackground"]
        .forEach(k => { if (o[k] !== undefined) S[k] = o[k]; });
      if (!F[S.format]) S.format = "social-square";
      if (!CT[S.contentType]) S.contentType = "general";
      if (!TP[S.template]) S.template = CT[S.contentType].template;
      if (!TH[S.theme]) S.theme = "blueprint";
      if (!S.deck || !Array.isArray(S.deck.slides) || !S.deck.slides.length) S.deck = TGC.DECK.newDeck();
      S.slide = Math.min(S.slide || 0, S.deck.slides.length - 1);
      S.view = "create";
    } catch (e) { /* ignore */ }
  }
  const isDeck = () => S.format === "presentation";
  const housingOn = () => !!(CT[S.contentType] && CT[S.contentType].housing) || S.housingManual;
  function spec() {
    return { format: S.format, template: S.template, theme: S.theme, contentType: S.contentType, fields: S.fields,
             photo: S.photo, crop: S.crop, photoAsBackground: S.photoAsBackground && TP[S.template].photo === "optional",
             icon: S.icon, bulletIcons: S.bulletIcons, housing: housingOn(), showWebsite: S.showWebsite, caption: S.caption, hashtags: S.hashtags };
  }

  /* --------------------------------------------------------------- utils */
  let toastT;
  function toast(msg) { const t = $("#toast"); t.textContent = msg; t.classList.add("show"); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove("show"), 2600); }
  async function copy(text) {
    try { await navigator.clipboard.writeText(text); return true; }
    catch (e) { const ta = document.createElement("textarea"); ta.value = text; document.body.appendChild(ta); ta.select(); let ok = false; try { ok = document.execCommand("copy"); } catch (_) {} ta.remove(); return ok; }
  }
  function download(blob, name) {
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
  }
  const today = () => new Date().toISOString().slice(0, 10);
  const slug = s => String(s || "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40);
  function debounce(fn, ms) { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; }
  function readPhoto(file, maxSide) {
    return new Promise((res, rej) => {
      if (!file || !/^image\//.test(file.type)) return rej(new Error("Please choose an image file (JPG or PNG)."));
      const fr = new FileReader();
      fr.onload = () => {
        const im = new Image();
        im.onload = () => {
          const k = Math.min(1, (maxSide || 3600) / Math.max(im.width, im.height));
          if (k === 1 && file.size < 6e6) return res(fr.result);
          const c = document.createElement("canvas"); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k);
          c.getContext("2d").drawImage(im, 0, 0, c.width, c.height); res(c.toDataURL("image/jpeg", 0.92));
        };
        im.onerror = () => rej(new Error("That image couldn't be read."));
        im.src = fr.result;
      };
      fr.readAsDataURL(file);
    });
  }

  /* Dashboard-style overlay used while Claude works. */
  function overlay(label, sub, onStop) {
    const o = document.createElement("div");
    o.className = "eg-loading-overlay";
    o.innerHTML = `<div class="eg-loading-spinner-ring">
        <svg class="eg-spin-ring" viewBox="0 0 140 140" fill="none" xmlns="http://www.w3.org/2000/svg">
          <circle cx="70" cy="70" r="62" stroke="rgba(255,255,255,0.18)" stroke-width="4"/>
          <path d="M70 8 A62 62 0 0 1 132 70" stroke="#fdb82b" stroke-width="4" stroke-linecap="round"/></svg>
        <div class="eg-inner-icon"><img src="${B.logos.markWhite}" alt=""></div></div>
      <div class="eg-loading-label">${esc(label)}</div>${sub ? `<div class="eg-loading-sub">${esc(sub)}</div>` : ""}
      ${onStop ? `<button class="btn small" type="button">Stop</button>` : ""}`;
    if (onStop) o.querySelector("button").onclick = onStop;
    document.body.appendChild(o);
    return { close() { o.classList.add("eg-fade-out"); setTimeout(() => o.remove(), 400); } };
  }

  /* =============================================================== VIEWS */
  const VIEW_TITLES = {
    create:  ["Marketing Studio", "Create a Piece"],
    claude:  ["Marketing Studio", "Ask Claude"],
    brand:   ["Brand Snapshot", "The Garrett Companies"],
    library: ["Asset Library", "Approved Logos, Icons & Textures"]
  };
  function setView(v) {
    if (S.view !== v) window.scrollTo(0, 0);
    S.view = v;
    $$(".view").forEach(el => el.classList.toggle("active", el.id === "view-" + v));
    $("#viewSelector").value = v;
    $("#formatSelector").style.display = v === "create" ? "" : "none";
    $("#pageTitle").textContent = VIEW_TITLES[v][0]; $("#pageSub").textContent = VIEW_TITLES[v][1];
    if (v === "brand" && !$("#snap").childElementCount) buildSnapshot();
    if (v === "library" && !$("#library").childElementCount) buildLibrary();
    if (location.hash.slice(1) !== v) history.replaceState(null, "", "#" + v);
  }

  /* ============================================================== CREATE */
  const SHORT = { "social-square": "Square Post", "social-portrait": "Portrait Post", "story": "Story", "landscape": "LinkedIn Post",
                  "flyer": "Flyer", "screen": "Screen 16:9", "email-header": "Email Banner", "presentation": "PowerPoint" };
  const dims = f => f.kind === "deck" ? "16:9 · Editable" : f.inches ? `${f.inches[0]} × ${f.inches[1]} in` : `${f.w} × ${f.h}`;
  function buildFormatControls() {
    const sel = $("#formatSelector"), grid = $("#formatGrid");
    sel.innerHTML = Object.entries(F).map(([k, f]) => `<option value="${k}">${esc(f.name)}</option>`).join("");
    grid.innerHTML = Object.entries(F).map(([k, f]) => {
      const r = f.w / f.h, w = r >= 1 ? 34 : Math.round(34 * r), h = r >= 1 ? Math.max(10, Math.round(34 / r)) : 34;
      return `<button class="tile" data-format="${k}" aria-pressed="false" title="${esc(f.name)}: ${esc(f.desc)}"><span class="ratio"><i style="width:${w}px;height:${h}px"></i></span><span><b>${esc(SHORT[k] || f.name)}</b><small>${esc(dims(f))}</small></span></button>`;
    }).join("");
    grid.addEventListener("click", e => { const b = e.target.closest("[data-format]"); if (b) setFormat(b.dataset.format); });
    sel.addEventListener("change", () => setFormat(sel.value));
    $("#contentType").innerHTML = Object.entries(CT).map(([k, c]) => `<option value="${k}">${esc(c.name)}</option>`).join("");
    $("#contentType").addEventListener("change", e => setContentType(e.target.value));
  }
  function setFormat(fmt) {
    S.format = fmt;
    if (fmt !== "presentation" && S.template === "photo-split" && !S.photo) { /* keep; check will ask for a photo */ }
    if (isDeck() && !TGC.DECK.DECK_THEMES[S.deck.theme]) S.deck.theme = "blueprint";
    refreshCreate(true);
  }
  function setContentType(ct) {
    const prev = S.contentType; S.contentType = ct;
    const c = CT[ct];
    S.template = c.template; S.theme = c.theme === "photo" && !S.photo ? "slate" : c.theme; S.icon = c.icon;
    const fresh = Object.assign({}, SAMPLES[ct] || SAMPLES.general);
    // keep anything the user typed; refresh the rest with the new starter copy
    const next = {};
    Object.keys(FD).forEach(k => { next[k] = S.touched[k] ? S.fields[k] : (fresh[k] || ""); });
    S.fields = next;
    if (!S.touched.__caption) S.caption = "";
    refreshCreate(true);
  }
  function setTemplate(t) {
    S.template = t;
    if (t === "quote") Object.keys(QUOTE_SAMPLE).forEach(k => { if (!S.touched[k] && !S.fields[k]) S.fields[k] = QUOTE_SAMPLE[k]; });
    const smp = SAMPLES[S.contentType] || {};
    TP[t].fields.forEach(k => { if (!S.fields[k] && !S.touched[k] && smp[k]) S.fields[k] = smp[k]; });
    if (t === "spotlight") ["name", "role", "quote"].forEach(k => { if (!S.fields[k] && !S.touched[k]) S.fields[k] = SAMPLES.spotlight[k]; });
    if (t === "stat") ["statValue", "statLabel"].forEach(k => { if (!S.fields[k] && !S.touched[k]) S.fields[k] = SAMPLES.investor[k]; });
    if (t === "event") ["date", "time", "location"].forEach(k => { if (!S.fields[k] && !S.touched[k]) S.fields[k] = SAMPLES.event[k]; });
    if (t === "list" && !S.fields.bullets && !S.touched.bullets) S.fields.bullets = SAMPLES.recruiting.bullets;
    refreshCreate(true);
  }

  function refreshCreate(rebuild) {
    $$("#formatGrid .tile").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.format === S.format)));
    $("#formatSelector").value = S.format;
    $("#contentType").value = S.contentType;
    $("#contentTypeWrap").style.display = isDeck() ? "none" : "";
    const c = CT[S.contentType];
    $("#contentTypeHint").textContent = c.housing ? "Housing advertising: the Equal Housing Opportunity marks are added and locked on." : "";
    $("#tplSection").style.display = isDeck() ? "none" : "";
    $("#captionCard").style.display = !isDeck() && F[S.format].kind === "social" ? "" : "none";
    $("#slideStrip").hidden = !isDeck();
    $("#draftWithClaude").hidden = !TGC.AI.connected();
    if (rebuild) { buildThemeSwatches(); buildContentEditor(); buildExports(); buildTemplateGrid(); }
    $("#caption").value = S.caption; $("#hashtags").value = S.hashtags; updateCaptionCount();
    renderNow();
    save();
  }

  /* ----------------------------------------------------- templates/themes */
  const thumbCanvases = {};
  function buildTemplateGrid() {
    if (isDeck()) return;
    const grid = $("#tplGrid");
    grid.innerHTML = Object.entries(TP).map(([k, t]) => `<button class="tpl" data-tpl="${k}" aria-pressed="${k === S.template}" title="${esc(t.desc)}"><span class="thumb"><canvas data-thumb="${k}"></canvas></span><span>${esc(t.name)}</span></button>`).join("");
    grid.querySelectorAll("canvas").forEach(c => thumbCanvases[c.dataset.thumb] = c);
    renderThumbs();
  }
  const renderThumbs = debounce(async () => {
    if (isDeck()) return;
    const fmt = F[S.format], scale = 260 / Math.max(fmt.w, fmt.h);
    for (const k of Object.keys(TP)) {
      const c = thumbCanvases[k]; if (!c || !c.isConnected) continue;
      const sp = spec(); sp.template = k;
      if (TP[k].photo === "none") sp.photoAsBackground = false;
      if (k === "quote") sp.fields = Object.assign({}, QUOTE_SAMPLE, S.fields.quote ? { quote: S.fields.quote, name: S.fields.name, role: S.fields.role } : {});
      if (k === "spotlight" && !S.fields.name) sp.fields = Object.assign({}, S.fields, SAMPLES.spotlight);
      if (k === "stat" && !S.fields.statValue) sp.fields = Object.assign({}, S.fields, { statValue: SAMPLES.investor.statValue, statLabel: SAMPLES.investor.statLabel });
      if (k === "event" && !S.fields.date) sp.fields = Object.assign({}, S.fields, { date: SAMPLES.event.date, time: SAMPLES.event.time });
      if (k === "list" && !S.fields.bullets) sp.fields = Object.assign({}, S.fields, { bullets: SAMPLES.recruiting.bullets });
      try { await TGC.TPL.draw(c, sp, { scale }); } catch (e) { console.warn(e); }
    }
  }, 350);
  function buildThemeSwatches() {
    const wrap = $("#themeSwatches");
    if (isDeck()) {
      wrap.innerHTML = Object.entries(TGC.DECK.DECK_THEMES).map(([k, t]) =>
        `<button class="swatch" data-theme="${k}" aria-pressed="${k === S.deck.theme}"><i style="background:${t.dark.bg}"></i>${esc(t.name)}</button>`).join("");
    } else {
      wrap.innerHTML = Object.entries(TH).map(([k, t]) => {
        const bg = t.texture === "concrete" ? `url(${B.textures.concrete.src})` : t.photo ? "linear-gradient(135deg,#7792A5,#333E48)" : t.bg;
        const dis = t.photo && !S.photo ? "disabled title='Upload a photo to use this theme'" : "";
        return `<button class="swatch" data-theme="${k}" aria-pressed="${k === S.theme}" ${dis}><i style="background:${bg};background-size:cover"></i>${esc(t.name)}</button>`;
      }).join("");
    }
  }
  $("#themeSwatches").addEventListener("click", e => {
    const b = e.target.closest("[data-theme]"); if (!b || b.disabled) return;
    if (isDeck()) S.deck.theme = b.dataset.theme; else S.theme = b.dataset.theme;
    $$("#themeSwatches .swatch").forEach(x => x.setAttribute("aria-pressed", String(x === b)));
    renderNow(); renderThumbs(); save();
  });
  $("#tplGrid").addEventListener("click", e => { const b = e.target.closest("[data-tpl]"); if (b) setTemplate(b.dataset.tpl); });

  /* ------------------------------------------------------- content editor */
  function fieldHTML(k, def, value, prefix) {
    const id = (prefix || "f-") + k;
    const v = def.list ? (Array.isArray(value) ? value.join("\n") : value || "") : value || "";
    const max = def.list ? def.max * (def.itemMax + 1) : def.max;
    const count = def.list ? `${v.split("\n").filter(x => x.trim()).length}/${def.max}` : `${v.length}/${def.max}`;
    const input = def.multiline || def.list
      ? `<textarea id="${id}" data-field="${k}" rows="${def.list ? 4 : 3}" maxlength="${max}">${esc(v)}</textarea>`
      : `<input type="text" id="${id}" data-field="${k}" maxlength="${def.max}" value="${esc(v)}" />`;
    return `<div class="fld"><label class="fld-label" for="${id}"><span>${esc(def.label)}${def.required ? ' <span style="color:#8b0000">*</span>' : ""}</span><span class="count" data-count="${k}">${count}</span></label>${input}${def.hint ? `<p class="fld-hint">${esc(def.hint)}${def.caps ? " Set in ALL CAPS automatically." : ""}</p>` : ""}</div>`;
  }
  function buildContentEditor() {
    if (isDeck()) return buildDeckEditor();
    const t = TP[S.template];
    $("#fieldsWrap").innerHTML = t.fields.map(k => fieldHTML(k, FD[k], S.fields[k])).join("");
    // photo
    const pw = $("#photoWrap");
    if (t.photo === "none") pw.innerHTML = "";
    else {
      pw.innerHTML = `
        <span class="section-label" style="margin-top:1.5rem">Photo ${t.photo === "required" ? '<span style="color:#8b0000">*</span>' : "· optional"}</span>
        <div class="photo-drop" id="photoDrop" tabindex="0" role="button" aria-label="Upload a photo"><span class="ic">+</span><span><b>Upload a photo</b> or drag one here<small>Real TGC photos work best: clean, bright, sharp. JPG or PNG. You can also paste one.</small></span></div>
        <input type="file" id="photoInput" accept="image/*" hidden />
        <div id="photoMeta"></div>`;
      paintPhotoMeta();
      const drop = $("#photoDrop"), inp = $("#photoInput");
      drop.onclick = () => inp.click();
      drop.onkeydown = e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); inp.click(); } };
      inp.onchange = () => inp.files[0] && setPhoto(inp.files[0]);
      drop.ondragover = e => { e.preventDefault(); drop.classList.add("drag"); };
      drop.ondragleave = () => drop.classList.remove("drag");
      drop.ondrop = e => { e.preventDefault(); drop.classList.remove("drag"); const f = e.dataTransfer.files[0]; if (f) setPhoto(f); };
    }
    // icons
    const iw = $("#iconWrap");
    const iconKeys = Object.keys(B.icons);
    if (S.template === "list") {
      const n = Math.max(1, Math.min(4, String(S.fields.bullets || "").split("\n").filter(x => x.trim()).length));
      iw.innerHTML = `<span class="section-label" style="margin-top:1.5rem">Icon for each point</span><div class="row2">${Array.from({ length: n }, (_, i) =>
        `<select class="full" data-bicon="${i}" aria-label="Icon for point ${i + 1}">${iconKeys.map(k => `<option value="${k}" ${(S.bulletIcons[i] || "checkmark") === k ? "selected" : ""}>${i + 1}. ${esc(B.icons[k].name)}</option>`).join("")}</select>`).join("")}</div>`;
    } else if (S.template === "stat" || S.template === "event") {
      iw.innerHTML = `<span class="section-label" style="margin-top:1.5rem">Brand icon · optional</span><div class="icon-picker" id="iconPicker">
        <button data-icon="" aria-pressed="${!S.icon}" title="No icon" style="font-size:.7rem;color:#333E48">None</button>
        ${iconKeys.map(k => `<button data-icon="${k}" aria-pressed="${S.icon === k}" title="${esc(B.icons[k].name)}"><img src="${B.icons[k].src}" alt="${esc(B.icons[k].name)}"></button>`).join("")}</div>`;
    } else iw.innerHTML = "";
    // toggles
    const req = CT[S.contentType].housing;
    $("#toggleWrap").innerHTML = `<div class="toggles">
      <label class="toggle ${req ? "locked" : ""}"><input type="checkbox" id="tHousing" ${housingOn() ? "checked" : ""} ${req ? "disabled" : ""}>
        <span>Fair housing marks in the footer ${req ? '<span class="lockpill">Required</span>' : "(use on anything that advertises housing)"}</span></label>
      <label class="toggle"><input type="checkbox" id="tWeb" ${S.showWebsite ? "checked" : ""} ${housingOn() ? "disabled" : ""}><span>Show ${esc(B.websiteDisplay.toLowerCase())} in the footer</span></label>
      ${t.photo === "optional" && S.photo ? `<label class="toggle"><input type="checkbox" id="tBg" ${S.photoAsBackground ? "checked" : ""}><span>Use my photo as the background (a brand color overlay keeps text readable)</span></label>` : ""}</div>`;
  }
  function paintPhotoMeta() {
    const m = $("#photoMeta"); if (!m) return;
    if (!S.photo) { m.innerHTML = ""; return; }
    m.innerHTML = `<div class="photo-chip"><img src="${S.photo}" alt=""><span>${esc(S.photoName || "Your photo")}</span><button class="btn small ghost" id="photoRemove">Remove</button></div>
      <div class="crop">
        <span>Zoom</span><input type="range" min="100" max="300" step="5" value="${S.crop.zoom}" data-crop="zoom">
        <span>Left / right</span><input type="range" min="0" max="100" value="${S.crop.x}" data-crop="x">
        <span>Up / down</span><input type="range" min="0" max="100" value="${S.crop.y}" data-crop="y">
      </div>`;
    $("#photoRemove").onclick = () => { S.photo = null; S.photoName = ""; if (S.theme === "photo") S.theme = "slate"; refreshCreate(true); };
  }
  async function setPhoto(file) {
    try {
      S.photo = await readPhoto(file, 3600); S.photoName = file.name; S.crop = { zoom: 100, x: 50, y: 50 };
      refreshCreate(true); toast("Photo added. Use the sliders to adjust the crop.");
    } catch (e) { toast(e.message); }
  }

  // one delegated listener for all content inputs
  $("#contentCard").addEventListener("input", e => {
    const el = e.target;
    if (el.dataset.field) {
      const k = el.dataset.field;
      if (isDeck()) { S.deck.slides[S.slide][k] = el.value; }
      else { S.fields[k] = el.value; S.touched[k] = true; }
      const def = isDeck() ? TGC.SLIDE_FIELDS[k] : FD[k];
      const cnt = el.closest(".fld") && el.closest(".fld").querySelector("[data-count]");
      if (cnt && def) {
        const n = def.list ? el.value.split("\n").filter(x => x.trim()).length : el.value.length;
        cnt.textContent = `${n}/${def.max}`; cnt.classList.toggle("over", n > def.max);
      }
      if (!isDeck() && k === "bullets" && S.template === "list") { /* icon rows follow bullet count */ debounceIconRows(); }
      scheduleRender();
    } else if (el.dataset.crop) {
      if (isDeck()) { const s = S.deck.slides[S.slide]; s.crop = s.crop || { zoom: 100, x: 50, y: 50 }; s.crop[el.dataset.crop] = +el.value; }
      else S.crop[el.dataset.crop] = +el.value;
      scheduleRender(30);
    } else if (el.id === "deckTitle") { S.deck.title = el.value; scheduleRender(); }
    else if (el.id === "slideNotes") { S.deck.slides[S.slide].notes = el.value; save(); }
  });
  $("#contentCard").addEventListener("change", e => {
    const el = e.target;
    if (el.id === "tHousing") { S.housingManual = el.checked; buildContentEditor(); renderNow(); }
    else if (el.id === "tWeb") { S.showWebsite = el.checked; renderNow(); }
    else if (el.id === "tBg") { S.photoAsBackground = el.checked; renderNow(); renderThumbs(); }
    else if (el.dataset.bicon != null) { S.bulletIcons[+el.dataset.bicon] = el.value; renderNow(); }
    else if (el.id === "slideLayout") { S.deck.slides[S.slide].layout = el.value; buildDeckEditor(); renderNow(); }
    save();
  });
  $("#contentCard").addEventListener("click", e => {
    const ic = e.target.closest("[data-icon]");
    if (ic) { S.icon = ic.dataset.icon || ""; $$("#iconPicker button").forEach(b => b.setAttribute("aria-pressed", String(b === ic))); renderNow(); save(); }
  });
  const debounceIconRows = debounce(() => {
    const focused = document.activeElement && document.activeElement.id;
    const iw = $("#iconWrap"); if (!iw) return;
    const n = Math.max(1, Math.min(4, String(S.fields.bullets || "").split("\n").filter(x => x.trim()).length));
    if (iw.querySelectorAll("[data-bicon]").length !== n) { buildContentEditor(); if (focused) { const f = document.getElementById(focused); if (f) { f.focus(); f.selectionStart = f.selectionEnd = f.value.length; } } }
  }, 500);

  /* ------------------------------------------------------- deck editor */
  function buildDeckEditor() {
    const s = S.deck.slides[S.slide];
    const lay = TGC.SLIDE_LAYOUTS[s.layout] || TGC.SLIDE_LAYOUTS.bullets;
    $("#fieldsWrap").innerHTML = `
      <div class="fld"><label class="fld-label" for="deckTitle"><span>Deck title</span><span class="count">Shown in every slide footer</span></label>
      <input type="text" id="deckTitle" maxlength="60" value="${esc(S.deck.title)}" /></div>
      <div>
        <div class="slide-head">
          <b>Slide ${S.slide + 1} of ${S.deck.slides.length}</b>
          <div class="slide-tools">
            <button class="btn small ghost" data-slide="up" ${S.slide === 0 ? "disabled" : ""}>Move up</button>
            <button class="btn small ghost" data-slide="down" ${S.slide === S.deck.slides.length - 1 ? "disabled" : ""}>Move down</button>
            <button class="btn small ghost" data-slide="dup">Duplicate</button>
            <button class="btn small ghost" data-slide="del" ${S.deck.slides.length < 2 ? "disabled" : ""}>Delete</button>
          </div>
        </div>
        <div class="fld"><label class="fld-label" for="slideLayout">Slide layout</label>
        <select id="slideLayout" class="full">${Object.entries(TGC.SLIDE_LAYOUTS).map(([k, l]) => `<option value="${k}" ${k === s.layout ? "selected" : ""}>${esc(l.name)}</option>`).join("")}</select></div>
        ${lay.fields.map(k => fieldHTML(k, Object.assign({ hint: k === "stats" ? "e.g.  20,000+ | Apartment homes delivered" : "" }, TGC.SLIDE_FIELDS[k]), s[k], "s-")).join("")}
        <div class="fld"><label class="fld-label" for="slideNotes">Speaker notes</label>
        <textarea id="slideNotes" rows="2" placeholder="Optional. Saved into PowerPoint's speaker notes.">${esc(s.notes || "")}</textarea></div>
      </div>`;
    const pw = $("#photoWrap");
    if (lay.photo) {
      pw.innerHTML = `<span class="section-label" style="margin-top:1.5rem">Slide photo</span>
        <div class="photo-drop" id="slidePhotoDrop" tabindex="0" role="button"><span class="ic">+</span><span><b>Upload a photo</b> for this slide<small>JPG or PNG. It fills the right side of the slide.</small></span></div>
        <input type="file" id="slidePhotoInput" accept="image/*" hidden />
        ${s.photo ? `<div class="photo-chip"><img src="${s.photo}" alt=""><span>Slide photo</span><button class="btn small ghost" id="slidePhotoRemove">Remove</button></div>
        <div class="crop"><span>Zoom</span><input type="range" min="100" max="300" step="5" value="${(s.crop || {}).zoom || 100}" data-crop="zoom"><span>Left / right</span><input type="range" min="0" max="100" value="${(s.crop || {}).x == null ? 50 : s.crop.x}" data-crop="x"><span>Up / down</span><input type="range" min="0" max="100" value="${(s.crop || {}).y == null ? 50 : s.crop.y}" data-crop="y"></div>` : ""}`;
      $("#slidePhotoDrop").onclick = () => $("#slidePhotoInput").click();
      $("#slidePhotoInput").onchange = async () => { try { s.photo = await readPhoto($("#slidePhotoInput").files[0], 2400); s.crop = { zoom: 100, x: 50, y: 50 }; buildDeckEditor(); renderNow(); } catch (e) { toast(e.message); } };
      const rm = $("#slidePhotoRemove"); if (rm) rm.onclick = () => { s.photo = null; buildDeckEditor(); renderNow(); };
    } else pw.innerHTML = "";
    $("#iconWrap").innerHTML = ""; $("#toggleWrap").innerHTML = "";
  }
  $("#fieldsWrap").addEventListener("click", e => {
    const b = e.target.closest("[data-slide]"); if (!b || !isDeck()) return;
    const sl = S.deck.slides, i = S.slide;
    if (b.dataset.slide === "up" && i > 0) { [sl[i - 1], sl[i]] = [sl[i], sl[i - 1]]; S.slide--; }
    if (b.dataset.slide === "down" && i < sl.length - 1) { [sl[i + 1], sl[i]] = [sl[i], sl[i + 1]]; S.slide++; }
    if (b.dataset.slide === "dup") { sl.splice(i + 1, 0, JSON.parse(JSON.stringify(sl[i]))); S.slide++; }
    if (b.dataset.slide === "del" && sl.length > 1) { sl.splice(i, 1); S.slide = Math.max(0, i - 1); }
    buildDeckEditor(); renderNow(); save();
  });
  $("#slideStrip").addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b) return;
    if (b.dataset.add != null) {
      const layout = S.deck.slides[S.slide] && S.deck.slides[S.slide].layout === "title" ? "bullets" : "bullets";
      S.deck.slides.splice(S.slide + 1, 0, { layout, title: "New Slide", bullets: "First point\nSecond point\nThird point" });
      S.slide++;
    } else S.slide = +b.dataset.i;
    buildDeckEditor(); renderNow(); save();
  });

  /* ------------------------------------------------------------ caption */
  function updateCaptionCount() { const n = (S.caption || "").length; $("#captionCount").textContent = `${n.toLocaleString()} / 2,200 characters`; }
  $("#caption").addEventListener("input", e => { S.caption = e.target.value; S.touched.__caption = true; updateCaptionCount(); scheduleChecks(); save(); });
  $("#hashtags").addEventListener("input", e => { S.hashtags = e.target.value; scheduleChecks(); save(); });
  $("#copyCaption").addEventListener("click", async () => { const ok = await copy([S.caption, S.hashtags].filter(Boolean).join("\n\n")); toast(ok ? "Caption copied." : "Couldn't copy. Select the text and copy it."); });

  /* ============================================================ RENDERING */
  const preview = $("#preview");
  let lastReport = null, lastChecks = [], renderSeq = 0;
  async function renderNow() {
    const seq = ++renderSeq;
    if (isDeck()) return renderDeck(seq);
    const sp = spec();
    let rep;
    try { rep = await TGC.TPL.draw(preview, sp); } catch (e) { console.error(e); rep = { overflow: [] }; }
    if (seq !== renderSeq) return;
    lastReport = rep;
    const f = F[S.format];
    $("#sizeBadge").textContent = dims(f);
    $("#sizeMeta").textContent = `${f.name} · ${f.w} × ${f.h} px${f.inches ? " · 300 dpi" : ""}`;
    paintChecks(TGC.GUARD.checkPiece(Object.assign(sp, { _photo: sp._photo }), rep), "#checks", "#checkSummary");
    renderThumbs();
  }
  const scheduleRender = debounce(renderNow, 110);
  const scheduleChecks = debounce(() => { if (!isDeck()) paintChecks(TGC.GUARD.checkPiece(Object.assign(spec(), {}), lastReport), "#checks", "#checkSummary"); }, 200);

  const work = document.createElement("canvas");
  async function renderDeck(seq) {
    const d = S.deck, strip = $("#slideStrip");
    const reports = [];
    const thumbs = [];
    for (let i = 0; i < d.slides.length; i++) {
      const rep = await TGC.DECK.renderSlide(work, d.slides[i], d, i);
      reports.push(rep);
      const t = document.createElement("canvas"); t.width = 276; t.height = 155;
      t.getContext("2d").drawImage(work, 0, 0, 276, 155); thumbs.push(t);
      if (i === S.slide) { preview.width = work.width; preview.height = work.height; preview.getContext("2d").drawImage(work, 0, 0); }
    }
    if (seq !== renderSeq) return;
    strip.innerHTML = "";
    thumbs.forEach((t, i) => {
      const b = document.createElement("button"); b.dataset.i = i; b.setAttribute("aria-pressed", String(i === S.slide)); b.setAttribute("aria-label", "Slide " + (i + 1));
      b.appendChild(t); const n = document.createElement("span"); n.className = "n"; n.textContent = i + 1; b.appendChild(n); strip.appendChild(b);
    });
    const add = document.createElement("button"); add.className = "add"; add.dataset.add = ""; add.textContent = "+ Add slide"; strip.appendChild(add);
    $("#sizeBadge").textContent = `${d.slides.length} slide${d.slides.length === 1 ? "" : "s"}`;
    $("#sizeMeta").textContent = `PowerPoint 16:9 · text stays editable`;
    paintChecks(TGC.GUARD.checkDeck(d, reports), "#checks", "#checkSummary");
  }

  function paintChecks(items, listSel, sumSel) {
    lastChecks = items;
    const order = { fail: 0, warn: 1, pass: 2 };
    items.sort((a, b) => order[a.level] - order[b.level]);
    const open = items.filter(i => i.level !== "pass"), passed = items.filter(i => i.level === "pass");
    if (listSel === "#checks") {
      $("#checks").innerHTML = open.length ? open.map(i => `<li class="${i.level}">${esc(i.msg)}</li>`).join("") : `<li class="pass" style="color:var(--pos-green)">Everything checks out. It's ready to download.</li>`;
      $("#checksPassed").innerHTML = passed.map(i => `<li class="pass">${esc(i.msg)}</li>`).join("");
      $("#passedSummary").textContent = `${passed.length} brand rule${passed.length === 1 ? "" : "s"} applied automatically`;
      $("#passedWrap").hidden = !passed.length;
    }
    const s = TGC.GUARD.summarize(items), el = $(sumSel);
    el.hidden = false;
    el.className = "excel-card-badge " + (s.ok ? "is-ok" : "is-bad");
    el.textContent = s.ok ? (s.warns ? `On brand · ${s.warns} note${s.warns > 1 ? "s" : ""}` : "On brand") : `${s.fails} to fix`;
    if (listSel === "#checks") $$("#exportRow .btn[data-export]").forEach(b => { b.disabled = !s.ok; b.title = s.ok ? "" : "Fix the Brand Check items first."; });
    return s;
  }

  /* ============================================================== EXPORTS */
  function exportButtons(kinds) {
    const label = { png: "Download PNG", pdf: "Download PDF", pptx: "Download PowerPoint" };
    return kinds.map((k, i) => `<button class="btn ${i === 0 ? "gold" : ""}" data-export="${k}">${label[k]}</button>`).join("")
      + (CFG.marketingEmail ? `<button class="btn" data-approve>Send to Marketing</button>` : "");
  }
  function buildExports() { $("#exportRow").innerHTML = exportButtons(F[S.format].exports); }
  $("#exportRow").addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b) return;
    if (b.dataset.approve != null) return approvalEmail();
    if (b.dataset.export) runExport(b, b.dataset.export, isDeck() ? { kind: "deck", deck: S.deck } : { kind: "piece", spec: spec() });
  });
  async function runExport(btn, kind, what) {
    const old = btn.innerHTML; btn.disabled = true; btn.innerHTML = `<span class="spinner"></span> Preparing…`;
    try {
      if (what.kind === "deck") await exportDeck(kind, what.deck);
      else await exportPiece(kind, what.spec);
      toast("Downloaded. Check it once more before you share it.");
    } catch (e) { console.error(e); toast("Export failed: " + e.message); }
    btn.disabled = false; btn.innerHTML = old;
  }
  function fileBase(sp) {
    const name = slug(sp.fields.headline || sp.fields.name || sp.fields.statLabel || CT[sp.contentType].name) || "piece";
    return `TGC-${name}-${sp.format}-${today()}`;
  }
  async function exportPiece(kind, sp) {
    const c = document.createElement("canvas");
    const rep = await TGC.TPL.draw(c, sp);
    const checks = TGC.GUARD.checkPiece(sp, rep);
    if (!TGC.GUARD.summarize(checks).ok) throw new Error("the Brand Check has items to fix");
    const fmt = F[sp.format], base = fileBase(sp);
    if (kind === "png") {
      const blob = await new Promise(r => c.toBlob(r, "image/png"));
      download(blob, base + ".png");
    } else if (kind === "pdf") {
      const { jsPDF } = window.jspdf;
      let pdf;
      if (fmt.inches) {
        pdf = new jsPDF({ orientation: "portrait", unit: "in", format: fmt.inches, compress: true });
        pdf.addImage(c.toDataURL("image/jpeg", 0.95), "JPEG", 0, 0, fmt.inches[0], fmt.inches[1]);
      } else {
        const w = fmt.w * 0.75, h = fmt.h * 0.75;
        pdf = new jsPDF({ orientation: w > h ? "landscape" : "portrait", unit: "pt", format: [w, h], compress: true });
        pdf.addImage(c.toDataURL("image/png"), "PNG", 0, 0, w, h);
      }
      pdf.setProperties({ title: sp.fields.headline || "TGC", author: B.name, creator: "TGC Marketing Studio" });
      pdf.save(base + ".pdf");
    }
  }
  async function exportDeck(kind, deck) {
    const base = `TGC-${slug(deck.title) || "presentation"}-${today()}`;
    const reports = [];
    for (let i = 0; i < deck.slides.length; i++) reports.push(await TGC.DECK.renderSlide(work, deck.slides[i], deck, i));
    if (!TGC.GUARD.summarize(TGC.GUARD.checkDeck(deck, reports)).ok) throw new Error("the Brand Check has items to fix");
    if (kind === "pptx") return TGC.DECK.exportPPTX(deck, base + ".pptx");
    const { jsPDF } = window.jspdf;
    const pdf = new jsPDF({ orientation: "landscape", unit: "in", format: [13.333, 7.5], compress: true });
    for (let i = 0; i < deck.slides.length; i++) {
      await TGC.DECK.renderSlide(work, deck.slides[i], deck, i);
      if (i) pdf.addPage([13.333, 7.5], "landscape");
      pdf.addImage(work.toDataURL("image/jpeg", 0.93), "JPEG", 0, 0, 13.333, 7.5);
    }
    pdf.setProperties({ title: deck.title, author: B.name, creator: "TGC Marketing Studio" });
    pdf.save(base + ".pdf");
  }
  function approvalEmail() {
    const what = isDeck() ? `PowerPoint deck: ${S.deck.title}` : `${F[S.format].name} — ${CT[S.contentType].name}: ${S.fields.headline || S.fields.name || ""}`;
    const body = `Hi Marketing,\n\nPlease review the attached piece I made in the TGC Marketing Studio.\n\n${what}\nWhere it will be used: \nDate needed: \n\n${S.caption ? "Caption:\n" + S.caption + "\n" + S.hashtags + "\n\n" : ""}(Download the file from the Studio and attach it to this email.)\n`;
    location.href = `mailto:${CFG.marketingEmail}?subject=${encodeURIComponent("Approval request: " + what)}&body=${encodeURIComponent(body)}`;
  }

  /* ==================================================== DRAFT WITH CLAUDE */
  $("#draftWithClaude").addEventListener("click", () => { $("#draftBox").hidden = false; $("#draftPrompt").focus(); });
  $("#draftCancel").addEventListener("click", () => { $("#draftBox").hidden = true; });
  $("#draftGo").addEventListener("click", async () => {
    const ask = $("#draftPrompt").value.trim(); if (!ask) return $("#draftPrompt").focus();
    const btn = $("#draftGo"); btn.disabled = true; $("#draftStatus").textContent = "";
    const ov = overlay("Claude is writing…", "Using the TGC voice and the brand's limits for this layout.");
    try {
      if (isDeck()) {
        const r = await TGC.AI.call([{ role: "user", content: `${ask}\n\nMake this a presentation (PowerPoint deck). Current deck title: "${S.deck.title}". Deck theme: ${S.deck.theme}.` }], { forceTool: "create_presentation" });
        const deck = TGC.AI.toStudio(r.tool, r.input);
        S.deck = { title: deck.title, theme: deck.theme, slides: deck.slides }; S.slide = 0;
        $("#draftStatus").textContent = deck.notes || "Done.";
      } else {
        const msg = `${ask}\n\nWrite the copy for this piece. Keep format=${S.format}, template=${S.template}, theme=${S.theme}, contentType=${S.contentType}. Only fill these fields: ${TP[S.template].fields.join(", ")}. ${S.photo ? "The user has a photo." : "No photo yet."}`;
        const r = await TGC.AI.call([{ role: "user", content: msg }], { forceTool: "create_marketing_piece" });
        const p = TGC.AI.toStudio(r.tool, r.input, { format: S.format, template: S.template, theme: S.theme, contentType: S.contentType, hasPhoto: !!S.photo });
        TP[S.template].fields.forEach(k => { S.fields[k] = p.fields[k] || ""; S.touched[k] = true; });
        if (p.caption) { S.caption = p.caption; S.touched.__caption = true; }
        if (p.hashtags) S.hashtags = p.hashtags;
        if (p.bulletIcons.length) S.bulletIcons = p.bulletIcons;
        $("#draftStatus").textContent = p.notes || "Done. Review every detail before you export.";
      }
      refreshCreate(true);
    } catch (e) { $("#draftStatus").textContent = e.message; }
    ov.close(); btn.disabled = false;
  });

  /* ============================================================ ASK CLAUDE */
  const AIS = { messages: [], result: null, last: null, abort: null };
  function buildClaudeView() {
    const on = TGC.AI.connected();
    $("#claudeBadge").className = "excel-card-badge " + (on ? "is-ok" : "");
    $("#claudeBadge").textContent = on ? "Connected" : "Not connected";
    $("#manualClaude").hidden = on;
    $("#aiGo").textContent = on ? "Create with Claude" : "Build my prompt";
    $("#aiFormat").innerHTML = `<option value="">Let Claude choose</option>` + Object.entries(F).map(([k, f]) => `<option value="${k}">${esc(f.name)}</option>`).join("");
    const ex = [
      ["Award post", "Instagram post: The Garrett Companies was named a Top 50 Workplace in Colorado by the Denver Post for the second year in a row."],
      ["Hiring story", "Instagram story: we're hiring assistant superintendents for Garrett Construction in Denver and Nashville. Highlight 401(k) match, GarrettEDU, and flexible workplace."],
      ["Resident flyer", "8.5 x 11 flyer for a resident pool party at [Community Name] on Friday, June 12 from 5:30 to 8 PM at the resort-style pool. RSVP at the leasing office."],
      ["Groundbreaking", "LinkedIn post announcing the groundbreaking of a new multifamily community. I'll fill in the name and city."],
      ["Team spotlight", "Employee spotlight post congratulating Jon Badger, named our New Hire of the Year as Director of Safety."],
      ["Company deck", "A 7-slide PowerPoint for a quarterly all-hands update: wins, new projects, people, core values, and what's next."],
      ["Lobby screen", "A 16:9 lobby screen welcoming visitors to our Greenwood headquarters."]
    ];
    $("#aiChips").innerHTML = ex.map(([l, t]) => `<button data-ex="${esc(t)}">${esc(l)}</button>`).join("");
  }
  $("#aiChips").addEventListener("click", e => { const b = e.target.closest("[data-ex]"); if (b) { $("#aiPrompt").value = b.dataset.ex; $("#aiPrompt").focus(); } });
  function requestText() {
    const p = $("#aiPrompt").value.trim();
    const fmt = $("#aiFormat").value, aud = $("#aiAudience").value, photo = $("#aiHasPhoto").checked;
    return [p, fmt ? `Format: ${fmt}${fmt === "presentation" ? " (use create_presentation)" : ""}.` : "", aud ? `Audience: ${aud}.` : "", photo ? "I have a photo I'll upload." : "I don't have a photo yet."].filter(Boolean).join("\n");
  }
  function bubble(text, who, html) {
    $("#convoCard").hidden = false;
    const d = document.createElement("div"); d.className = "bubble " + who;
    if (html) d.innerHTML = html; else d.textContent = text;
    $("#convo").appendChild(d); $("#convo").scrollTop = $("#convo").scrollHeight;
  }
  async function askClaude(userText, isRefine) {
    if (!TGC.AI.connected()) {
      const prompt = TGC.AI.portablePrompt(userText);
      const ok = await copy(prompt);
      $("#manualClaude").hidden = false;
      $("#manualClaude").scrollIntoView({ behavior: "smooth", block: "start" });
      toast(ok ? "Prompt copied. Paste it into Claude.ai, then paste the reply back here." : "Couldn't copy automatically. Use the Copy prompt button.");
      return;
    }
    const go = $("#aiGo");
    go.disabled = true; $("#aiRefineGo").disabled = true; $("#aiStatus").textContent = "";
    const ov = overlay(isRefine ? "Claude is updating your design…" : "Claude is designing…", "Choosing an approved layout and writing on-brand copy.", () => AIS.abort && AIS.abort.abort());
    bubble(userText.split("\n")[0], "me");
    if (isRefine && AIS.last) {
      AIS.messages.push({ role: "assistant", content: AIS.last.raw.content });
      AIS.messages.push({ role: "user", content: [
        { type: "tool_result", tool_use_id: AIS.last.id, content: "Rendered in the Studio. Current state: " + JSON.stringify(stripForClaude(AIS.result)) },
        { type: "text", text: userText }
      ] });
    } else AIS.messages = [{ role: "user", content: userText }];
    AIS.abort = new AbortController();
    try {
      const r = await TGC.AI.call(AIS.messages, { signal: AIS.abort.signal });
      AIS.last = r;
      const hasPhoto = $("#aiHasPhoto").checked;
      AIS.result = TGC.AI.toStudio(r.tool, r.input, { hasPhoto, format: $("#aiFormat").value && $("#aiFormat").value !== "presentation" ? $("#aiFormat").value : undefined });
      if (AIS.result.kind === "piece" && AIS.result.needsPhoto && !hasPhoto) { /* keep; preview shows placeholder + note */ }
      const extra = AIS.result.kind === "piece" && AIS.result.photoDirection ? `<br><b>Photo idea:</b> ${esc(AIS.result.photoDirection)}` : "";
      bubble("", "claude", `<b>Claude:</b> ${esc(AIS.result.notes || "Here's a first version.")}${extra}`);
      await showAIResult();
      $("#refineWrap").hidden = false;
      $("#aiStatus").textContent = "";
    } catch (e) {
      if (e.name === "AbortError") { $("#aiStatus").textContent = "Stopped."; if (isRefine) AIS.messages.splice(-2); }
      else { bubble(e.message, "claude err"); $("#aiStatus").textContent = ""; if (isRefine) AIS.messages.splice(-2); }
    }
    ov.close(); go.disabled = false; $("#aiRefineGo").disabled = false;
  }
  function stripForClaude(r) {
    if (!r) return {};
    if (r.kind === "deck") return { title: r.title, theme: r.theme, slides: r.slides.map(s => { const o = Object.assign({}, s); delete o.photo; delete o._photoKey; return o; }) };
    const o = Object.assign({}, r); delete o.kind; return o;
  }
  async function showAIResult() {
    const r = AIS.result, stage = $("#aiStage"), strip = $("#aiStrip");
    stage.innerHTML = ""; strip.hidden = true; strip.innerHTML = "";
    const cv = document.createElement("canvas"); stage.appendChild(cv);
    let items;
    if (r.kind === "deck") {
      const reports = [];
      for (let i = 0; i < r.slides.length; i++) {
        const rep = await TGC.DECK.renderSlide(work, r.slides[i], r, i); reports.push(rep);
        const t = document.createElement("canvas"); t.width = 276; t.height = 155; t.getContext("2d").drawImage(work, 0, 0, 276, 155);
        const b = document.createElement("button"); b.dataset.i = i; b.setAttribute("aria-pressed", String(i === 0)); b.appendChild(t);
        const n = document.createElement("span"); n.className = "n"; n.textContent = i + 1; b.appendChild(n); strip.appendChild(b);
        if (i === 0) { cv.width = work.width; cv.height = work.height; cv.getContext("2d").drawImage(work, 0, 0); }
      }
      strip.hidden = false;
      strip.onclick = async e => {
        const b = e.target.closest("button"); if (!b) return;
        await TGC.DECK.renderSlide(work, r.slides[+b.dataset.i], r, +b.dataset.i);
        cv.getContext("2d").drawImage(work, 0, 0);
        strip.querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", String(x === b)));
      };
      items = TGC.GUARD.checkDeck(r, reports);
      $("#aiExportRow").innerHTML = exportButtons(["pptx", "pdf"]).replace(/<button class="btn" data-approve>.*?<\/button>/, "");
    } else {
      const sp = Object.assign({ photo: null, crop: { zoom: 100, x: 50, y: 50 }, housing: !!CT[r.contentType].housing, showWebsite: true, photoAsBackground: false }, r);
      const rep = await TGC.TPL.draw(cv, sp);
      items = TGC.GUARD.checkPiece(sp, rep);
      $("#aiExportRow").innerHTML = exportButtons(F[r.format].exports).replace(/<button class="btn" data-approve>.*?<\/button>/, "");
    }
    const s = paintChecks(items, "#aiChecksHidden", "#aiCheckSummary");
    $$("#aiExportRow .btn").forEach(b => { b.disabled = !s.ok; b.title = s.ok ? "" : "Open it in the builder to fix the Brand Check items."; });
    const fails = items.filter(i => i.level === "fail").map(i => i.msg);
    $("#aiNotes").innerHTML = (r.kind === "piece" ? `<b>${esc(F[r.format].name)}</b> · ${esc(TP[r.template].name)} · ${esc(TH[r.theme].name)}` : `<b>PowerPoint</b> · ${r.slides.length} slides · ${esc(TGC.DECK.DECK_THEMES[r.theme].name)}`)
      + (fails.length ? `<span class="fix">To finish in the builder: ${esc(fails.slice(0, 3).join(" "))}</span>` : "");
    $("#aiActions").hidden = false;
  }
  $("#aiExportRow").addEventListener("click", e => {
    const b = e.target.closest("[data-export]"); if (!b || !AIS.result) return;
    const r = AIS.result;
    if (r.kind === "deck") runExport(b, b.dataset.export, { kind: "deck", deck: r });
    else runExport(b, b.dataset.export, { kind: "piece", spec: Object.assign({ photo: null, crop: { zoom: 100, x: 50, y: 50 }, housing: !!CT[r.contentType].housing, showWebsite: true }, r) });
  });
  $("#aiGo").addEventListener("click", () => { const t = requestText(); if (!$("#aiPrompt").value.trim()) return $("#aiPrompt").focus(); askClaude(t, false); });
  $("#aiRefineGo").addEventListener("click", () => { const t = $("#aiRefine").value.trim(); if (!t) return; $("#aiRefine").value = ""; askClaude(t, true); });
  $("#aiReset").addEventListener("click", () => { AIS.messages = []; AIS.result = null; AIS.last = null; $("#convo").innerHTML = ""; $("#refineWrap").hidden = true; $("#convoCard").hidden = true; $("#aiStage").innerHTML = `<div class="empty-state"><img src="${B.logos.markColor}" alt="">Your design will appear here.</div>`; $("#aiStrip").hidden = true; $("#aiActions").hidden = true; $("#aiNotes").innerHTML = ""; $("#aiExportRow").innerHTML = ""; $("#aiCheckSummary").hidden = true; });
  $("#aiOpenBuilder").addEventListener("click", () => {
    const r = AIS.result; if (!r) return;
    if (r.kind === "deck") { S.format = "presentation"; S.deck = { title: r.title, theme: r.theme, slides: JSON.parse(JSON.stringify(r.slides)) }; S.slide = 0; }
    else {
      S.format = r.format; S.contentType = r.contentType; S.template = r.template; S.theme = r.theme; S.icon = r.icon;
      S.bulletIcons = r.bulletIcons; S.fields = Object.assign({}, r.fields); S.touched = {}; Object.keys(r.fields).forEach(k => S.touched[k] = true);
      S.caption = r.caption; S.hashtags = r.hashtags || "#TheGarrettCompanies"; S.touched.__caption = true;
    }
    setView("create"); refreshCreate(true); window.scrollTo({ top: 0, behavior: "smooth" });
    toast(r.kind === "piece" && TP[r.template].photo === "required" && !S.photo ? "Loaded. Add your photo to finish." : "Loaded into the builder.");
  });
  $("#copyPortable").addEventListener("click", async () => {
    const t = requestText() || "Ask me what I need, then create it.";
    const ok = await copy(TGC.AI.portablePrompt(t));
    toast(ok ? "Prompt copied. Paste it into Claude.ai." : "Couldn't copy automatically.");
  });
  $("#importReply").addEventListener("click", async () => {
    try {
      const { tool, input } = TGC.AI.parsePasted($("#pasteReply").value);
      AIS.result = TGC.AI.toStudio(tool, input, { hasPhoto: $("#aiHasPhoto").checked });
      AIS.last = null;
      bubble("", "claude", `<b>Claude:</b> ${esc(AIS.result.notes || "Imported.")}`);
      await showAIResult();
      $("#importStatus").textContent = "Built. Review it on the right.";
    } catch (e) { $("#importStatus").textContent = e.message; }
  });

  /* ===================================================== BRAND SNAPSHOT */
  const card = (title, badge, body, cls) => `<div class="financial-section ${cls || ""}"><div class="card-header"><h4>${esc(title)}</h4>${badge ? `<div class="excel-card-badge">${esc(badge)}</div>` : ""}</div>${body}</div>`;
  const divider = () => `<hr class="home-divider">`;
  function buildSnapshot() {
    const L = B.logos, C = B.colors;
    const logoBox = (src, bg, cap, dark) => `<div class="logo-box ${dark ? "dark" : "light"}" style="background:${bg}"><img src="${src}" alt="${esc(cap)}"><span class="cap">${esc(cap)}</span></div>`;
    const fontRows = ["headline", "subhead", "body", "accent", "logo"].map(k => {
      const f = B.fonts[k];
      const sample = { headline: "RELENTLESS PURSUIT", subhead: "Helvetica Neue Bold", body: "Century Gothic for all body copy.", accent: "Excellence" }[k];
      const css = `font-family:'${f.family}','${f.standIn}';font-weight:${k === "body" || k === "accent" ? 400 : 700}`;
      return `<div class="type-row">${k === "logo" ? `<div class="spec" style="font-size:1.05rem;font-weight:600">Steelfish Bold</div>` : `<div class="spec" style="${css}">${esc(sample)}</div>`}
        <small><b>${esc(f.brand)}</b> · ${esc(f.case)} · ${esc(f.use)}${f.standIn ? ` Web stand-in: ${esc(f.standIn)}.` : ""}</small></div>`;
    }).join("");
    $("#snap").innerHTML =
      card("Logos", "Use the provided files only", `<div class="logo-boxes">
          ${logoBox(L.horizontalColor, "#fff", "Primary · full color", false)}
          ${logoBox(L.horizontalReverse, "#333E48", "On slate", true)}
          ${logoBox(L.horizontalReverse, "#0070B9", "On blue", true)}
          ${logoBox(L.horizontalReverse, "#282828", "On charcoal", true)}
          ${logoBox(L.stackedColor, "#fff", "Stacked · large scale", false)}
          ${logoBox(L.markColor, "#E6E7E8", "Logo-mark", false)}</div>`, "span-two") +
      card("Logo Rules", "", `<ul class="rule-list">${B.logoRules.map(r => `<li>${esc(r)}</li>`).join("")}</ul>`) +
      card("Logo Misuse", "Never", `<ul class="rule-list no">${B.logoMisuse.map(r => `<li>${esc(r)}</li>`).join("")}</ul>`) +
      divider() +
      card("Color Palette", "Click to copy HEX", `<div class="palette">${Object.values(C).map(c => `<button class="chip-btn" data-hex="${c.hex}" title="Copy ${c.hex}"><div class="c" style="background:${c.hex}"></div><div class="t"><b>${esc(c.name)}</b>HEX ${c.hex}<br>RGB ${c.rgb}<br>CMYK ${c.cmyk}<br>${esc(c.pms)}</div></button>`).join("")}</div>`, "span-two") +
      card("Typography", "4 roles", fontRows) +
      card("Voice & Tone", "", `
          <div class="pill-group"><span>Adjectives</span><div class="pills">${B.voice.adjectives.map(a => `<span class="pill">${esc(a)}</span>`).join("")}</div></div>
          <div class="pill-group"><span>Characteristics</span><div class="pills">${B.voice.characteristics.map(a => `<span class="pill gold">${esc(a)}</span>`).join("")}</div></div>
          <div class="pill-group"><span>What we are not</span><div class="pills">${B.voice.notThis.map(a => `<span class="pill no">${esc(a)}</span>`).join("")}</div></div>
          <p class="tagline">${esc(B.tagline.toUpperCase())}</p>`) +
      divider() +
      card("Core Values", "8 values", `<div class="values">${B.values.map(v => `<div><b>${esc(v.name.toUpperCase())}</b>${esc(v.text)}</div>`).join("")}</div>`, "span-two") +
      card("Narratives", "Headline starters", `<ul class="rule-list plain">${B.narratives.map(n => `<li>${esc(n)}</li>`).join("")}</ul>`) +
      card("Audiences & Post Targets", "", `<table class="kv">${Object.entries(B.audiences).map(([t, a]) => `<tr><th>${esc(t)}</th><td>${esc(a.join(", "))}</td></tr>`).join("")}</table>
          <div class="pill-group" style="margin-top:1.25rem"><span>Social post targets</span><div class="pills">${Object.values(CT).map(c => `<span class="pill">${esc(c.name)}</span>`).join("")}</div></div>`) +
      divider() +
      card("Iconography", "Business · Perks & Benefits", `<div class="icon-grid">${Object.values(B.icons).map(i => `<img src="${i.src}" alt="${esc(i.name)}" title="${esc(i.name)}">`).join("")}</div>`) +
      card("Patterns, Textures & Photography", "", `<div class="tex-grid">
            <div style="background-image:url(${B.textures.concrete.src})"></div><div style="background-image:url(${B.textures.concrete2.src})"></div>
            <div style="background:#fff url(${B.textures.blueprintLines.src}) center/cover"></div><div style="background-image:url(${B.textures.blueprint.src})"></div></div>
          <table class="kv" style="margin-top:1.1rem"><tr><th>Lifestyle</th><td>${esc(B.photography.lifestyle)}</td></tr><tr><th>Project</th><td>${esc(B.photography.project)}</td></tr></table>`) +
      card("Fair Housing", "Required on housing ads", `<div class="logo-box light" style="aspect-ratio:auto;min-height:110px;background:#fff"><img src="${B.housing.black}" alt="Fair housing marks" style="max-height:54px"></div>
          <p class="hint" style="margin-top:1rem">${esc(B.housing.note)} The Studio adds them automatically to leasing and resident pieces.</p>`) +
      card("Offices & Contact", "", `<table class="kv"><tr><th>Web</th><td>${esc(B.websiteDisplay)}</td></tr><tr><th>Phone</th><td>${esc(B.phone)}</td></tr>${B.offices.map(o => `<tr><th>${esc(o.city)}</th><td>${esc(o.lines.join(", "))}</td></tr>`).join("")}</table>`);
    $("#snap").addEventListener("click", async e => { const b = e.target.closest("[data-hex]"); if (b) { await copy(b.dataset.hex); toast(`Copied ${b.dataset.hex}`); } });
  }
  $("#printSnap").addEventListener("click", () => window.print());

  /* ======================================================= ASSET LIBRARY */
  function buildLibrary() {
    const L = B.logos;
    const tile = (src, name, bg, file) => `<div class="asset"><div class="pv" style="background:${bg}"><img src="${src}" alt="${esc(name)}" loading="lazy"></div><div class="meta"><span title="${esc(name)}">${esc(name)}</span><a href="${src}" download="${file || src.split("/").pop()}">Download</a></div></div>`;
    $("#library").innerHTML =
      card("Logos", "PNG", `<p class="hint">White versions go on photos and colored backgrounds. Full color only on white, black, or blue.</p><div class="lib-grid">${
        tile(L.horizontalColor, "Horizontal · full color", "#fff") + tile(L.horizontalReverse, "Horizontal · white", "#333E48") + tile(L.horizontalBW, "Horizontal · grayscale", "#fff") +
        tile(L.stackedColor, "Stacked · full color", "#fff") + tile(L.stackedReverse, "Stacked · white", "#0070B9") + tile(L.stackedBW, "Stacked · grayscale", "#fff") +
        tile(L.markColor, "Logo-mark · full color", "#fff") + tile(L.markWhite, "Logo-mark · white", "#333E48")}</div>`, "span-two") +
      divider() +
      card("Icons", `${Object.keys(B.icons).length} icons`, `<div class="lib-grid">${Object.values(B.icons).map(i => tile(i.src, i.name, "#f8f9fb")).join("")}</div>`, "span-two") +
      divider() +
      card("Patterns & Textures", "", `<div class="lib-grid">${Object.values(B.textures).map(t => `<div class="asset"><div class="pv" style="background-image:url(${t.src});background-color:#fff"></div><div class="meta"><span>${esc(t.name)}</span><a href="${t.src}" download>Download</a></div></div>`).join("")}</div>`) +
      card("Fair Housing Marks", "Required on housing ads", `<div class="lib-grid">${tile(B.housing.black, "Housing marks · black", "#fff") + tile(B.housing.white, "Housing marks · white", "#333E48")}</div>`) +
      card("Vector Files, Fonts & Affiliate Logos", "SharePoint", `<p class="hint">EPS, AI, SVG and PDF originals, the licensed fonts, affiliate brand logos and Teams backgrounds live in the Marketing SharePoint Branding folder.</p>
        <div class="btn-row"><a class="btn dark" href="${esc(CFG.brandFolderUrl || B.sharepointBranding)}" target="_blank" rel="noopener">Open the Branding folder</a></div>`, "span-two");
  }

  /* ================================================================ FONTS */
  function fontStatus() {
    const roles = [["TGC Headline", "DIN Condensed"], ["TGC Subhead", "Helvetica Neue"], ["TGC Body", "Century Gothic"], ["TGC Accent", "Cosmoball"]];
    const loaded = roles.filter(([fam]) => Array.from(document.fonts).some(f => f.family.replace(/"/g, "") === fam && f.status === "loaded"));
    const missing = roles.filter(r => !loaded.includes(r)).map(r => r[1]);
    $("#fontMeta").textContent = missing.length ? `Brand fonts: ${loaded.length} of 4 installed` : "Brand fonts: all installed";
    $("#fontMeta").title = missing.length ? "Add the licensed font files to assets/fonts (see README) or install them on this computer for exact brand type." : "";
  }

  /* ================================================================ BOOT */
  async function boot() {
    restore();
    buildFormatControls();
    buildClaudeView();
    $("#viewSelector").addEventListener("change", e => setView(e.target.value));
    window.addEventListener("hashchange", () => { const v = location.hash.slice(1); if (VIEW_TITLES[v] && v !== S.view) setView(v); });
    document.addEventListener("paste", e => {
      if (S.view !== "create" || isDeck() || TP[S.template].photo === "none") return;
      const it = Array.from(e.clipboardData && e.clipboardData.items || []).find(i => i.type.startsWith("image/"));
      if (it) { e.preventDefault(); setPhoto(it.getAsFile()); }
    });
    const t0 = Date.now();
    await TGC.R.preload();
    fontStatus();
    refreshCreate(true);
    const v = location.hash.slice(1);
    setView(VIEW_TITLES[v] ? v : "create");
    // hidden list for Claude-view checks (summary only is shown)
    const ul = document.createElement("ul"); ul.id = "aiChecksHidden"; ul.hidden = true; document.body.appendChild(ul);
    const boot = $("#bootOverlay");
    setTimeout(() => { boot.classList.add("eg-fade-out"); setTimeout(() => boot.remove(), 400); }, Math.max(0, 900 - (Date.now() - t0)));
  }
  boot();

  TGC.APP = { S, spec, renderNow, setView, exportPiece, exportDeck };
})();
