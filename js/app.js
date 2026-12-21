/* ==========================================================================
   TGC MARKETING STUDIO — APP
   Routes:  #home    Claude-first start page + layout starters
            #edit    editor (canvas + Claude / Content / Design panel)
            #brand   Brand Kit
            #assets  approved files
   ========================================================================== */
(function () {
  "use strict";
  const $ = s => document.querySelector(s);
  const $$ = s => Array.from(document.querySelectorAll(s));
  const B = TGC.BRAND, F = TGC.FORMATS, TH = TGC.THEMES, CT = TGC.CONTENT_TYPES, TP = TGC.TEMPLATES, FD = TGC.FIELDS;
  const CFG = window.TGC_CONFIG || {};
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const STORE = "tgc-marketing-studio-v2";
  const SPARK = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z" fill="currentColor"/></svg>`;

  /* ---------------------------------------------------- starter content
     SAMPLES load into the editor (brackets mark facts to fill in).
     DEMO is finished-looking copy for thumbnails only.                   */
  const SAMPLES = {
    general:     { eyebrow: "Announcement", headline: "We are just getting started", body: "The mission has grown. The goals have expanded." },
    multifamily: { eyebrow: "Now leasing", headline: "[Community Name]", body: "Resort-style apartment homes in [City, State].", cta: "Schedule a tour" },
    milestone:   { eyebrow: "Groundbreaking", headline: "[Project Name] is underway", body: "[Number] apartment homes coming to [City, State]." },
    award:       { eyebrow: "Award", statValue: "#1", statLabel: "[Award name]", body: "[One line on what it means to us.]" },
    spotlight:   { eyebrow: "Team spotlight", name: "[First Last]", role: "[Job title], [Office]", quote: "[A short quote in their own words.]" },
    recruiting:  { eyebrow: "Now hiring", headline: "Bring your best. Be your best.", bullets: "401(k) with company match\nGarrettEDU development\nFlexible workplace culture", cta: "Apply today" },
    whygarrett:  { eyebrow: "Why Garrett", headline: "Culture = people", body: "One integrated team, united by one mission." },
    event:       { eyebrow: "Save the date", date: "[Day, Month Date]", headline: "[Event Name]", time: "[Start] - [End]", location: "[Venue]", cta: "RSVP by [date]" },
    resident:    { eyebrow: "Resident event", date: "[Day, Month Date]", headline: "[Event Name]", time: "[Start] - [End]", location: "[Clubhouse / pool]", cta: "RSVP at the leasing office" },
    restaurant:  { eyebrow: "Now open", headline: "[Restaurant Name]", body: "Now serving at [Community Name].", details: "[Address]" },
    foundation:  { eyebrow: "Giving back", headline: "To whom much is given", body: "[What we did and who it helped.]" },
    investor:    { eyebrow: "By the numbers", statValue: "20,000+", statLabel: "Apartment homes delivered", body: "Across 22 states and growing." }
  };
  const QUOTE_SAMPLE = { eyebrow: "Core values", quote: "Good is never good enough. We relentlessly pursue excellence in all we do.", name: "Excellence", role: "The Garrett Companies" };
  const DEMO = {
    statement: { eyebrow: "Announcement", headline: "We are just getting started", body: "The mission has grown. The goals have expanded." },
    photo:     { eyebrow: "Now leasing", headline: "Agave Ranch", body: "Resort-style living in Glendale, Arizona.", cta: "Schedule a tour" },
    framed:    { eyebrow: "Now open", headline: "The Clubhouse", body: "Coffee bar, coworking and a chef's kitchen." },
    stat:      { eyebrow: "Top workplace", statValue: "#1", statLabel: "Top 50 Workplaces in Colorado", body: "Two years running. Our people make the difference." },
    spotlight: { eyebrow: "Team spotlight", name: "Jon Badger", role: "Director of Safety, Denver", quote: "Every person here is willing to support at all levels." },
    event:     { eyebrow: "Save the date", date: "Friday, March 6", headline: "Annual Meeting", time: "9:00 AM - 3:00 PM", location: "Greenwood HQ", cta: "RSVP by Feb 20" },
    points:    { eyebrow: "Now hiring", headline: "Bring your best", bullets: "401(k) with company match\nGarrettEDU development\nFlexible workplace culture", cta: "Apply today" },
    quote:     QUOTE_SAMPLE
  };
  const STARTERS = [
    { id: "general",     label: "Announcement",   sub: "News, updates, big moments",   ct: "general" },
    { id: "multifamily", label: "Now Leasing",    sub: "Community and leasing posts",  ct: "multifamily" },
    { id: "spotlight",   label: "Team Spotlight", sub: "People, promotions, welcomes", ct: "spotlight" },
    { id: "recruiting",  label: "Now Hiring",     sub: "Roles and reasons to join",    ct: "recruiting" },
    { id: "event",       label: "Event",          sub: "Save the dates and invites",   ct: "event" },
    { id: "award",       label: "Big Number",     sub: "Awards, milestones, stats",    ct: "award" },
    { id: "quote",       label: "Quote or Value", sub: "Core values, testimonials",    ct: "whygarrett", template: "quote", theme: "white" },
    { id: "deck",        label: "Presentation",   sub: "Editable PowerPoint deck",     deck: true }
  ];
  const DEMO_FOR_STARTER = { general: "statement", multifamily: "photo", spotlight: "spotlight", recruiting: "points", event: "event", award: "stat", quote: "quote" };

  /* --------------------------------------------------------------- state */
  const S = {
    route: "home", tab: "claude", started: false,
    format: "social-square", contentType: "general", template: "statement", theme: "slate",
    fields: Object.assign({}, SAMPLES.general), touched: {},
    photo: null, photoName: "", photoMeta: null, crop: { zoom: 100, x: 50, y: 50 },
    housingManual: false, showWebsite: true,
    caption: "", hashtags: "#TheGarrettCompanies",
    deck: TGC.DECK.newDeck(), slide: 0, projectId: null
  };
  const isDeck = () => S.format === "presentation";
  const housingOn = () => !!(CT[S.contentType] && CT[S.contentType].housing) || S.housingManual;
  const tplId = t => (TP[t] ? t : TGC.TEMPLATE_ALIASES[t] || "statement");
  const themeId = t => (TH[t] ? t : TGC.THEME_ALIASES[t] || "slate");
  function spec(over) {
    return Object.assign({ format: S.format, template: S.template, theme: S.theme, contentType: S.contentType, fields: S.fields,
      photo: S.photo, crop: S.crop, housing: housingOn(), showWebsite: S.showWebsite, caption: S.caption, hashtags: S.hashtags }, over || {});
  }
  function save() {
    try {
      const keep = {}; ["format", "contentType", "template", "theme", "fields", "touched", "housingManual", "showWebsite", "caption", "hashtags", "slide", "crop", "started", "projectId"].forEach(k => keep[k] = S[k]);
      keep.deck = Object.assign({}, S.deck, { photo: null, slides: S.deck.slides.map(s => Object.assign({}, s, { photo: null })) });
      localStorage.setItem(STORE, JSON.stringify(keep));
    } catch (e) { /* storage unavailable */ }
  }
  function restore() {
    try {
      const raw = localStorage.getItem(STORE) || localStorage.getItem("tgc-marketing-studio-v1"); if (!raw) return;
      const o = JSON.parse(raw);
      Object.keys(o).forEach(k => { if (k in S && k !== "route" && k !== "tab") S[k] = o[k]; });
      if (!F[S.format]) S.format = "social-square";
      if (!CT[S.contentType]) S.contentType = "general";
      S.template = tplId(S.template); S.theme = themeId(S.theme);
      if (S.fields && S.fields.subhead && !S.fields.body) S.fields.body = S.fields.subhead;
      if (S.fields) { delete S.fields.subhead; delete S.fields.accent; }
      if (!S.deck || !Array.isArray(S.deck.slides) || !S.deck.slides.length) S.deck = TGC.DECK.newDeck();
      if (!TGC.DECK.DECK_THEMES[S.deck.theme]) S.deck.theme = TGC.DECK.DECK_ALIASES[S.deck.theme] || "slate";
      S.slide = Math.min(S.slide || 0, S.deck.slides.length - 1);
      if (o.started === undefined) S.started = true;
    } catch (e) { /* ignore */ }
  }

  /* --------------------------------------------------------------- utils */
  let toastT;
  function toast(msg) { const t = $("#toast"); t.textContent = msg; t.classList.add("show"); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove("show"), 2800); }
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
  const SHORT = { "social-square": "Square Post", "social-portrait": "Portrait Post", "story": "Story", "landscape": "LinkedIn Post",
                  "flyer": "Flyer", "screen": "Screen 16:9", "email-header": "Email Banner", "presentation": "PowerPoint" };
  const dims = f => f.kind === "deck" ? "16:9 · Editable" : f.inches ? `${f.inches[0]} × ${f.inches[1]} in` : `${f.w} × ${f.h}`;

  /* ============================================================== ROUTES */
  const ROUTES = { home: 1, edit: 1, work: 1, brand: 1, assets: 1 };
  const LEGACY = { create: "home", claude: "home", library: "assets" };
  function go(r) { if (location.hash.slice(1) !== r) location.hash = r; else route(); }
  function route() {
    let r = location.hash.slice(1); r = LEGACY[r] || r; if (!ROUTES[r]) r = "home";
    const changed = S.route !== r; S.route = r;
    document.body.dataset.route = r;
    $$(".route").forEach(el => el.hidden = el.id !== "route-" + r);
    $$("[data-nav]").forEach(a => a.classList.toggle("on", a.dataset.nav === (r === "edit" ? "home" : r)));
    if (changed) window.scrollTo(0, 0);
    if (r === "home") buildHome();
    if (r === "edit") { refreshEditor(true); }
    if (r === "work") buildWork();
    if (r === "brand" && !$("#kit").childElementCount) buildKit();
    if (r === "assets" && !$("#assets").childElementCount) buildAssets();
  }

  /* ================================================================ HOME */
  const EXAMPLES = [
    ["Now Leasing Post", "social-square", "Instagram post: Agave Ranch in Glendale, AZ is now leasing. Resort-style pool and clubhouse. Tours this weekend."],
    ["Top Workplace", "social-square", "Instagram post: we were named a Top 50 Workplace in Colorado by the Denver Post for the second year in a row."],
    ["Hiring Story", "story", "Instagram story: Garrett Construction is hiring assistant superintendents in Denver and Nashville. Mention the 401(k) match and GarrettEDU."],
    ["Pool Party Flyer", "flyer", "Flyer for a resident pool party at [Community Name], Friday June 12, 5:30 to 8 PM at the pool. RSVP at the leasing office."],
    ["Team Welcome", "landscape", "LinkedIn post welcoming Jon Badger as our new Director of Safety in Denver."],
    ["All-Hands Deck", "presentation", "A 7-slide PowerPoint for our quarterly all-hands: wins, new projects, people, a core value, and what's next."]
  ];
  /* Mixed sizes shown before a format is chosen. */
  const MIXED = { general: "social-square", multifamily: "story", spotlight: "social-portrait", recruiting: "landscape",
                  event: "flyer", award: "screen", quote: "social-square", deck: "presentation" };
  /* Ready-made deck outlines for PowerPoint. */
  const DECK_KITS = [
    { id: "update", label: "Company Update", sub: "All-hands, quarterly or team updates", theme: "slate", deck: () => TGC.DECK.newDeck() },
    { id: "project", label: "Project Overview", sub: "A community or development at a glance", theme: "blue", deck: () => ({
      title: "[Project Name]", theme: "blue", slides: [
        { layout: "title", eyebrow: "Project overview", title: "[Project Name]", subtitle: "[City, State]", presenter: "[Your Name]  ·  [Month Year]" },
        { layout: "image", title: "The community", body: "[Two or three sentences on the location, design and residents it serves.]", bullets: "[Key amenity]\n[Key amenity]\n[Key amenity]" },
        { layout: "stats", title: "By the numbers", stats: "[000] | Apartment homes\n[00] | Acres\n[Q0 2027] | First deliveries" },
        { layout: "bullets", title: "Timeline", bullets: "[Milestone and date]\n[Milestone and date]\n[Milestone and date]\n[Milestone and date]" },
        { layout: "closing", title: "Thank you", subtitle: "Questions and next steps." }] }) },
    { id: "culture", label: "Team & Culture", sub: "Onboarding, recruiting, recognition", theme: "blue", deck: () => ({
      title: "Who We Are", theme: "blue", slides: [
        { layout: "title", eyebrow: "The Garrett Companies", title: "Who we are", subtitle: "One integrated team with one mission.", presenter: "[Your Name]  ·  [Month Year]" },
        { layout: "quote", quote: "Good is never good enough. We relentlessly pursue excellence in all we do.", attribution: "Core value: Excellence" },
        { layout: "bullets", title: "What makes us different", bullets: "One integrated team, from development to management\nA culture built on ownership and accountability\nGarrettEDU and real room to grow" },
        { layout: "stats", title: "Our reach", stats: "20,000+ | Apartment homes delivered\n22 | States\n4 | Headquarters offices" },
        { layout: "closing", title: "Welcome to the team", subtitle: "We are just getting started." }] }) },
    { id: "pitch", label: "Partner Pitch", sub: "Investors, landowners, municipalities", theme: "slate", deck: () => ({
      title: "Partnership Overview", theme: "slate", slides: [
        { layout: "title", eyebrow: "Partnership overview", title: "Building what's next together", subtitle: "[Partner or opportunity name]", presenter: "[Your Name]  ·  [Month Year]" },
        { layout: "stats", title: "Track record", stats: "20,000+ | Apartment homes delivered\n22 | States\n[0] | Active developments" },
        { layout: "bullets", title: "Why The Garrett Companies", bullets: "Vertically integrated: develop, build and manage\n[Proof point]\n[Proof point]" },
        { layout: "image", title: "[Featured community]", body: "[One or two sentences on a comparable project and its results.]" },
        { layout: "closing", title: "Let's talk", subtitle: "[Contact name, title and email]" }] }) },
    { id: "blank", label: "Blank Deck", sub: "A title and closing slide to build on", theme: "slate", deck: () => ({
      title: "Presentation", theme: "slate", slides: [
        { layout: "title", eyebrow: "The Garrett Companies", title: "[Presentation title]", subtitle: "[Subtitle]", presenter: "[Your Name]  ·  [Month Year]" },
        { layout: "closing", title: "Thank you", subtitle: "" }] }) }
  ];
  const PLACEHOLDERS = {
    "": "e.g. An Instagram post announcing that Agave Ranch is now leasing. Resort-style pool, one and two bedrooms, tours this weekend.",
    "social-square": "e.g. An Instagram post: we were named a Top 50 Workplace in Colorado for the second year in a row.",
    "social-portrait": "e.g. A portrait post welcoming Jon Badger as our new Director of Safety in Denver.",
    "story": "e.g. A story: Garrett Construction is hiring assistant superintendents in Denver and Nashville.",
    "landscape": "e.g. A LinkedIn post celebrating the groundbreaking of our newest community in Nashville.",
    "flyer": "e.g. A flyer for a resident pool party Friday, June 12, 5:30 to 8 PM. RSVP at the leasing office.",
    "screen": "e.g. A lobby screen welcoming visitors to our Greenwood headquarters.",
    "email-header": "e.g. An email banner for our year-end newsletter.",
    "presentation": "e.g. A 7-slide deck for our quarterly all-hands: wins, new projects, people, a core value, and what's next."
  };
  const fmtIcon = k => {
    if (!k) return `<i class="any"></i>`;
    const f = F[k], r = f.w / f.h, w = r >= 1 ? 22 : Math.round(22 * r), h = r >= 1 ? Math.max(8, Math.round(22 / r)) : 22;
    return `<i style="width:${w}px;height:${h}px"></i>`;
  };
  let homeBuilt = false, pendingPhoto = null, homeFormat = "";
  function buildHome() {
    if (!homeBuilt) {
      homeBuilt = true;
      $("#suggest").innerHTML = EXAMPLES.map(([l, f, t]) => `<button type="button" data-ex="${esc(t)}" data-exf="${f}">${esc(l)}</button>`).join("");
      $("#fmtMenu").innerHTML = `<button type="button" role="menuitemradio" class="fm any" data-fmt=""><span class="fmt-ico">${fmtIcon("")}</span><span><b>Any Format</b><small>Let Claude choose the best size</small></span></button>` +
        Object.entries(F).map(([k, f]) => `<button type="button" role="menuitemradio" class="fm" data-fmt="${k}"><span class="fmt-ico">${fmtIcon(k)}</span><span><b>${esc(SHORT[k])}</b><small>${esc(dims(f))}</small><small>${esc(f.desc)}</small></span></button>`).join("");
      $("#sizeTabs").innerHTML = `<button type="button" role="tab" data-fmt="">All Sizes</button>` +
        Object.keys(F).map(k => `<button type="button" role="tab" data-fmt="${k}"><span class="fmt-ico sm">${fmtIcon(k)}</span>${esc(SHORT[k])}</button>`).join("");
      setHomeFormat(homeFormat, true);
    }
    paintRecent();
  }
  function setHomeFormat(k, force) {
    if (k === homeFormat && !force) return;
    homeFormat = k;
    $("#fmtIco").innerHTML = fmtIcon(k);
    $("#fmtLabel").textContent = k ? SHORT[k] : "Any Format";
    $("#fmtBtn").classList.toggle("set", !!k);
    $$("#fmtMenu [data-fmt]").forEach(b => b.setAttribute("aria-checked", String(b.dataset.fmt === k)));
    $$("#sizeTabs [data-fmt]").forEach(b => b.setAttribute("aria-selected", String(b.dataset.fmt === k)));
    $("#prompt").placeholder = PLACEHOLDERS[k] || PLACEHOLDERS[""];
    const f = F[k];
    $("#startTitle").textContent = !k ? "Or Start From a Layout" : k === "presentation" ? "Start a PowerPoint" : `${SHORT[k]} Layouts`;
    $("#startSub").textContent = !k ? "Every piece shares one frame, type and color system. Pick a size to see every layout at that size."
      : k === "presentation" ? "Ready-made outlines in the brand slide system. Every slide stays editable in PowerPoint."
      : `${dims(f)} · ${f.desc}. Every layout, sized and ready to fill in.`;
    buildStarters();
  }
  function cardsFor(k) {
    if (k === "presentation") return DECK_KITS.map(d => ({ id: "kit:" + d.id, label: d.label, sub: d.sub, format: "presentation", kit: d }));
    if (!k) return STARTERS.map(s => ({ id: s.id, label: s.label, sub: s.sub, format: MIXED[s.id], starter: s }));
    return STARTERS.filter(s => !s.deck).map(s => ({ id: s.id, label: s.label, sub: s.sub, format: k, starter: s }));
  }
  const COLS = { "": 4, "social-square": 4, "social-portrait": 4, "story": 5, "landscape": 3, "flyer": 4, "screen": 3, "email-header": 2, "presentation": 3 };
  let starterSeq = 0;
  function buildStarters() {
    const k = homeFormat, cards = cardsFor(k), grid = $("#starters");
    grid.dataset.cols = COLS[k];
    grid.classList.toggle("mixed", !k);
    grid.innerHTML = cards.map(c => {
      const f = F[c.format], ratio = `${f.w} / ${f.h}`;
      return `<button class="starter" type="button" data-start="${c.id}" data-format="${c.format}">
        <span class="art" ${k ? `style="aspect-ratio:${ratio}"` : ""}><canvas data-art="${c.id}"></canvas>${!k ? `<span class="tag">${esc(SHORT[c.format])}</span>` : c.kit ? `<span class="tag">${c.kit.deck().slides.length} Slides</span>` : ""}</span>
        <span><b>${esc(c.label)}</b><small>${esc(c.sub)}</small></span></button>`;
    }).join("");
    drawStarters(cards, ++starterSeq);
  }
  async function drawStarters(cards, seq) {
    for (const c of cards) {
      if (seq !== starterSeq) return;
      const cv = document.querySelector(`[data-art="${c.id}"]`); if (!cv) continue;
      const f = F[c.format];
      if (c.format === "presentation") {
        const d = c.kit ? Object.assign(c.kit.deck(), { theme: c.kit.theme }) : TGC.DECK.newDeck();
        if (!c.kit) d.title = "Quarterly Update";
        await TGC.DECK.renderSlide(cv, d.slides[0], d, 0);
        continue;
      }
      const s = c.starter, ct = CT[s.ct], tpl = s.template || ct.template;
      const target = homeFormat ? 520 : 460;
      await TGC.TPL.draw(cv, { format: c.format, template: tpl, theme: s.theme || ct.theme, contentType: s.ct,
        fields: DEMO[DEMO_FOR_STARTER[s.id]] || DEMO[tpl], housing: ct.housing, showWebsite: true }, { scale: Math.min(1, target / Math.min(f.w, f.h) * (f.w / f.h > 2 ? 1.6 : 1)) });
    }
  }
  $("#suggest").addEventListener("click", e => { const b = e.target.closest("[data-ex]"); if (!b) return; setHomeFormat(b.dataset.exf); $("#prompt").value = b.dataset.ex; autoGrow($("#prompt")); $("#prompt").focus(); });
  $("#fmtBtn").addEventListener("click", e => { e.stopPropagation(); const m = $("#fmtMenu"); m.hidden = !m.hidden; $("#fmtBtn").setAttribute("aria-expanded", String(!m.hidden)); });
  $("#fmtMenu").addEventListener("click", e => { const b = e.target.closest("[data-fmt]"); if (!b) return; setHomeFormat(b.dataset.fmt); $("#fmtMenu").hidden = true; $("#fmtBtn").setAttribute("aria-expanded", "false"); $("#prompt").focus(); });
  document.addEventListener("click", e => { if (!e.target.closest(".fmt-pick")) { $("#fmtMenu").hidden = true; $("#fmtBtn").setAttribute("aria-expanded", "false"); } });
  $("#sizeTabs").addEventListener("click", e => { const b = e.target.closest("[data-fmt]"); if (b) setHomeFormat(b.dataset.fmt); });
  $("#starters").addEventListener("click", e => {
    const b = e.target.closest("[data-start]"); if (!b) return;
    const id = b.dataset.start, fmt = b.dataset.format;
    if (id.startsWith("kit:")) return startDeck(DECK_KITS.find(d => "kit:" + d.id === id));
    const s = STARTERS.find(x => x.id === id);
    if (s.deck) return startDeck(DECK_KITS[0]);
    startFrom(s, fmt);
  });
  function startDeck(kit) {
    resetChat(); newProject();
    S.format = "presentation"; S.deck = Object.assign(kit.deck(), { theme: kit.theme }); S.slide = 0;
    S.started = true; S.tab = "content"; save(); go("edit");
  }
  function startFrom(s, fmt) {
    resetChat(); newProject();
    const ct = CT[s.ct];
    S.format = fmt && fmt !== "presentation" ? fmt : "social-square";
    S.contentType = s.ct; S.template = s.template || ct.template; S.theme = s.theme || ct.theme;
    S.fields = Object.assign({}, s.template === "quote" ? QUOTE_SAMPLE : SAMPLES[s.ct]); S.touched = {};
    S.photo = null; S.photoName = ""; S.crop = { zoom: 100, x: 50, y: 50 }; S.housingManual = false; S.caption = "";
    S.started = true; S.tab = "content"; save(); go("edit");
  }

  /* composer */
  function autoGrow(t) { t.style.height = "auto"; t.style.height = Math.min(t.scrollHeight, 260) + "px"; }
  $("#prompt").addEventListener("input", e => autoGrow(e.target));
  $("#prompt").addEventListener("keydown", e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); $("#composer").requestSubmit(); } });
  $("#promptPhotoBtn").addEventListener("click", e => { if (e.target.tagName !== "INPUT") { e.preventDefault(); $("#promptPhoto").click(); } });
  $("#promptPhoto").addEventListener("change", async e => {
    const f = e.target.files[0]; if (!f) return;
    try {
      pendingPhoto = { data: await readPhoto(f, 3600), name: f.name };
      $("#promptPhotoThumb").src = pendingPhoto.data; $("#promptPhotoThumb").hidden = false;
      $("#promptPhotoLabel").textContent = "Photo Added"; $("#promptPhotoBtn").classList.add("has");
    } catch (err) { toast(err.message); }
  });
  function requestText(p, fmt, hasPhoto) {
    return [p, fmt ? `Format: ${fmt}${fmt === "presentation" ? " (use create_presentation)" : ""}.` : "",
            hasPhoto ? "I have a photo to use in the design." : TGC.PHOTOS.ready() ? "No photo attached: choose photography from the photo bank." : "I don't have a photo for this yet."].filter(Boolean).join("\n");
  }
  $("#composer").addEventListener("submit", e => {
    e.preventDefault();
    if ($("#composer").classList.contains("busy")) return;
    const p = $("#prompt").value.trim(); if (!p) return $("#prompt").focus();
    const fmt = homeFormat;
    askClaude(requestText(p, fmt, !!pendingPhoto), { fresh: true, display: p, format: fmt, photo: pendingPhoto });
  });
  function clearComposer() {
    pendingPhoto = null; $("#promptPhotoThumb").hidden = true; $("#promptPhotoLabel").textContent = "Add Photo"; $("#promptPhotoBtn").classList.remove("has"); $("#promptPhoto").value = "";
    $("#prompt").value = ""; autoGrow($("#prompt")); $("#homeErr").hidden = true;
  }
  function homeBusy(on) {
    $("#composer").classList.toggle("busy", on);
    $("#prompt").readOnly = on;
    $("#promptGo").querySelector("span").textContent = on ? "Designing…" : "Create";
    $("#promptGo").disabled = on;
    $("#homeStop").hidden = !on;
    if (on) $("#homeErr").hidden = true;
  }
  function homeError(msg) { const el = $("#homeErr"); el.innerHTML = `<b>Claude couldn't make that.</b> ${esc(msg)}`; el.hidden = false; }
  $("#homeStop").addEventListener("click", () => AIS.abort && AIS.abort.abort());

  /* ============================================================== EDITOR */
  function refreshEditor(rebuild) {
    selectTab(S.tab, true);
    $("#filmstrip").hidden = !isDeck();
    if (rebuild) { buildFields(); buildDesign(); buildQuick(); paintChat(); }
    renderNow(); save();
  }
  function selectTab(t, quiet) {
    S.tab = t;
    $$(".tabs [data-tab]").forEach(b => b.setAttribute("aria-selected", String(b.dataset.tab === t)));
    $$(".tabpanel").forEach(p => p.hidden = p.id !== "tab-" + t);
    if (t === "design" && !quiet) renderLayoutThumbs();
  }
  $(".tabs").addEventListener("click", e => { const b = e.target.closest("[data-tab]"); if (b) selectTab(b.dataset.tab); });

  /* ----------------------------------------------------------- content */
  function fieldHTML(k, def, value, prefix) {
    const id = (prefix || "f-") + k;
    const v = def.list ? (Array.isArray(value) ? value.join("\n") : value || "") : value || "";
    const max = def.list ? def.max * (def.itemMax + 1) : def.max;
    const n = def.list ? v.split("\n").filter(x => x.trim()).length : v.length;
    const input = def.multiline || def.list
      ? `<textarea id="${id}" data-field="${k}" rows="${def.list ? 4 : 3}" maxlength="${max}">${esc(v)}</textarea>`
      : `<input type="text" id="${id}" data-field="${k}" maxlength="${def.max}" value="${esc(v)}" />`;
    return `<div class="field"><label class="field-label" for="${id}"><span>${esc(def.label)}</span><span class="count ${n > def.max ? "over" : ""}" data-count>${n}/${def.max}</span></label>${input}${def.hint ? `<p class="hint">${esc(def.hint)}</p>` : ""}</div>`;
  }
  function buildFields() {
    if (isDeck()) return buildDeckFields();
    const t = TP[S.template];
    $("#fields").innerHTML = t.fields.map(k => fieldHTML(k, FD[k], S.fields[k])).join("");
    buildPhotoBox(t.photo !== "none", t.photo === "required");
    const social = F[S.format].kind === "social";
    $("#captionBox").innerHTML = social ? `<p class="section-title">Caption</p>
      <div class="field"><label class="field-label" for="caption"><span>Post Caption</span><span class="count" id="capCount"></span></label>
      <textarea id="caption" rows="5" placeholder="What goes under the post. Claude can write this for you.">${esc(S.caption)}</textarea></div>
      <div class="field"><label class="field-label" for="hashtags"><span>Hashtags</span></label><input type="text" id="hashtags" value="${esc(S.hashtags)}" /></div>
      <button class="btn small" type="button" id="copyCaption">Copy Caption + Hashtags</button>` : "";
    if (social) capCount();
  }
  function capCount() { const c = $("#capCount"); if (c) c.textContent = `${(S.caption || "").length.toLocaleString()} / 2,200`; }
  /* Photo targets: "piece" (the post), "slide" (current slide), "cover" (deck cover). */
  function photoOf(t) {
    if (t === "cover") return { src: S.deck.photo, crop: S.deck.photoCrop, meta: S.deck.photoMeta };
    if (t === "slide") { const sl = S.deck.slides[S.slide]; return { src: sl.photo, crop: sl.crop, meta: sl.photoMeta }; }
    return { src: S.photo, crop: S.crop, meta: S.photoMeta, name: S.photoName };
  }
  function setPhotoData(t, data, meta) {
    const crop = { zoom: 100, x: 50, y: 50 };
    if (t === "cover") { S.deck.photo = data; S.deck.photoCrop = crop; S.deck.photoMeta = meta || null; }
    else if (t === "slide") { const sl = S.deck.slides[S.slide]; sl.photo = data; sl.crop = crop; sl.photoMeta = meta || null; }
    else { S.photo = data; S.crop = crop; S.photoMeta = meta || null; S.photoName = meta ? meta.label : ""; }
  }
  const photoLabel = m => m ? (m.label || [m.subject, m.community].filter(Boolean).join(" · ")) : "";
  function photoBoxHTML(t, title, required) {
    const p = photoOf(t), cr = p.crop || { zoom: 100, x: 50, y: 50 };
    const bankBtn = `<button class="btn small dark" type="button" data-bank="${t}">${p.src ? "Swap From Photo Bank" : "Photo Bank"}</button>`;
    return `<p class="section-title">${esc(title)}${required ? "" : " · Optional"}</p>
      <div class="photo-actions">${bankBtn}<button class="btn small" type="button" data-upload="${t}">Upload</button><input type="file" accept="image/*" hidden data-file="${t}" /></div>
      ${p.src ? `<div class="photo-row"><img src="${p.src}" alt=""><span>${esc(photoLabel(p.meta) || p.name || "Your Photo")}</span><button class="btn small ghost" type="button" data-photo-remove="${t}">Remove</button></div>
      <div class="crop"><span>Zoom</span><input type="range" min="100" max="300" step="5" value="${cr.zoom}" data-crop="zoom" data-target="${t}">
        <span>Left / Right</span><input type="range" min="0" max="100" value="${cr.x}" data-crop="x" data-target="${t}">
        <span>Up / Down</span><input type="range" min="0" max="100" value="${cr.y}" data-crop="y" data-target="${t}"></div>`
      : `<div class="photo-drop-zone" data-drop="${t}">or drag a photo here</div>`}`;
  }
  function buildPhotoBox(show, required) {
    const box = $("#photoBox");
    if (!show) { box.innerHTML = ""; return; }
    box.innerHTML = photoBoxHTML(isDeck() ? "slide" : "piece", isDeck() ? "Slide Photo" : "Photo", required);
  }
  async function setPhoto(file, target) {
    const t = target || (isDeck() ? "slide" : "piece");
    try {
      setPhotoData(t, await readPhoto(file, t === "piece" ? 3600 : 2400), { source: "upload", label: file.name });
      buildFields(); renderNow(); renderLayoutThumbs(); save(); toast("Photo added. Adjust the crop with the sliders.");
    } catch (e) { toast(e.message); }
  }
  /* Photo controls (delegated: these are rebuilt often). */
  panel_photo_events: {
    const P = document.querySelector(".panel");
    P.addEventListener("click", e => {
      const up = e.target.closest("[data-upload]"); if (up) { const inp = P.querySelector(`[data-file="${up.dataset.upload}"]`); if (inp) inp.click(); return; }
      const bk = e.target.closest("[data-bank]"); if (bk) { openBank(bk.dataset.bank); return; }
      const rm = e.target.closest("[data-photo-remove]");
      if (rm) { setPhotoData(rm.dataset.photoRemove, null, null); buildFields(); renderNow(); renderLayoutThumbs(); save(); }
    });
    P.addEventListener("change", e => { const f = e.target.closest("[data-file]"); if (f && f.files[0]) setPhoto(f.files[0], f.dataset.file); });
    P.addEventListener("dragover", e => { const z = e.target.closest("[data-drop],.photo-actions"); if (z) { e.preventDefault(); z.classList.add("drag"); } });
    P.addEventListener("dragleave", e => { const z = e.target.closest("[data-drop],.photo-actions"); if (z) z.classList.remove("drag"); });
    P.addEventListener("drop", e => {
      const z = e.target.closest("[data-drop],.photo-actions"); if (!z) return;
      e.preventDefault(); z.classList.remove("drag");
      const f = e.dataTransfer.files[0], t = z.dataset.drop || (z.querySelector("[data-upload]") || {}).dataset?.upload;
      if (f) setPhoto(f, t);
    });
  }
  function buildDeckFields() {
    const s = S.deck.slides[S.slide];
    const lay = TGC.SLIDE_LAYOUTS[s.layout] || TGC.SLIDE_LAYOUTS.bullets;
    $("#fields").innerHTML = `
      <div class="field"><label class="field-label" for="deckTitle"><span>Deck Title</span><span class="count">In every footer</span></label>
        <input type="text" id="deckTitle" maxlength="60" value="${esc(S.deck.title)}" /></div>
      <div class="cover-box">${photoBoxHTML("cover", "Cover Photo", false)}<p class="hint">Shows softly behind the title, section, quote and closing slides.</p></div>
      <p class="section-title">Slide ${S.slide + 1} of ${S.deck.slides.length}</p>
      <div class="slide-tools">
        <button class="btn small" type="button" data-slide="up" ${S.slide === 0 ? "disabled" : ""}>Move Up</button>
        <button class="btn small" type="button" data-slide="down" ${S.slide === S.deck.slides.length - 1 ? "disabled" : ""}>Move Down</button>
        <button class="btn small" type="button" data-slide="dup">Duplicate</button>
        <button class="btn small" type="button" data-slide="del" ${S.deck.slides.length < 2 ? "disabled" : ""}>Delete</button>
      </div>
      <div class="field"><label class="field-label" for="slideLayout"><span>Slide Layout</span></label>
        <select id="slideLayout" class="full">${Object.entries(TGC.SLIDE_LAYOUTS).map(([k, l]) => `<option value="${k}" ${k === s.layout ? "selected" : ""}>${esc(l.name)}</option>`).join("")}</select></div>
      ${lay.fields.map(k => fieldHTML(k, Object.assign({}, TGC.SLIDE_FIELDS[k], { hint: k === "stats" ? "One per line:  20,000+ | Apartment homes delivered" : k === "bullets" ? "One point per line." : "" }), s[k], "s-")).join("")}
      <div class="field"><label class="field-label" for="slideNotes"><span>Speaker Notes</span></label>
        <textarea id="slideNotes" rows="3" placeholder="Optional. Saved into PowerPoint's notes.">${esc(s.notes || "")}</textarea></div>`;
    buildPhotoBox(!!lay.photo, false);
    $("#captionBox").innerHTML = "";
  }
  const panel = $(".panel");
  panel.addEventListener("input", e => {
    const el = e.target;
    if (el.dataset.field) {
      const k = el.dataset.field;
      if (isDeck()) S.deck.slides[S.slide][k] = el.value; else { S.fields[k] = el.value; S.touched[k] = true; }
      const def = isDeck() ? TGC.SLIDE_FIELDS[k] : FD[k];
      const cnt = el.closest(".field") && el.closest(".field").querySelector("[data-count]");
      if (cnt && def) { const n = def.list ? el.value.split("\n").filter(x => x.trim()).length : el.value.length; cnt.textContent = `${n}/${def.max}`; cnt.classList.toggle("over", n > def.max); }
      scheduleRender();
    } else if (el.dataset.crop) {
      const t = el.dataset.target || (isDeck() ? "slide" : "piece");
      const tgt = t === "cover" ? (S.deck.photoCrop = S.deck.photoCrop || { zoom: 100, x: 50, y: 50 })
        : t === "slide" ? (S.deck.slides[S.slide].crop = S.deck.slides[S.slide].crop || { zoom: 100, x: 50, y: 50 }) : S.crop;
      tgt[el.dataset.crop] = +el.value; scheduleRender(30);
    } else if (el.id === "deckTitle") { S.deck.title = el.value; scheduleRender(); }
    else if (el.id === "slideNotes") { S.deck.slides[S.slide].notes = el.value; save(); }
    else if (el.id === "caption") { S.caption = el.value; S.touched.__caption = true; capCount(); scheduleChecks(); save(); }
    else if (el.id === "hashtags") { S.hashtags = el.value; scheduleChecks(); save(); }
  });
  panel.addEventListener("change", e => {
    const el = e.target;
    if (el.id === "tHousing") { S.housingManual = el.checked; buildDesign(); renderNow(); }
    else if (el.id === "tWeb") { S.showWebsite = el.checked; renderNow(); }
    else if (el.id === "slideLayout") { S.deck.slides[S.slide].layout = el.value; buildFields(); renderNow(); }
    else if (el.id === "contentType") setContentType(el.value);
    save();
  });
  panel.addEventListener("click", async e => {
    const b = e.target.closest("button"); if (!b) return;
    if (b.dataset.slide) {
      const sl = S.deck.slides, i = S.slide, a = b.dataset.slide;
      if (a === "up" && i > 0) { [sl[i - 1], sl[i]] = [sl[i], sl[i - 1]]; S.slide--; }
      if (a === "down" && i < sl.length - 1) { [sl[i + 1], sl[i]] = [sl[i], sl[i + 1]]; S.slide++; }
      if (a === "dup") { sl.splice(i + 1, 0, JSON.parse(JSON.stringify(sl[i]))); S.slide++; }
      if (a === "del" && sl.length > 1) { sl.splice(i, 1); S.slide = Math.max(0, i - 1); }
      buildFields(); renderNow(); save();
    }
    if (b.id === "copyCaption") { const ok = await copy([S.caption, S.hashtags].filter(Boolean).join("\n\n")); toast(ok ? "Caption copied." : "Couldn't copy. Select the text and copy it."); }
    if (b.dataset.format) setFormat(b.dataset.format);
    if (b.dataset.tpl) setTemplate(b.dataset.tpl);
    if (b.dataset.theme) { if (isDeck()) S.deck.theme = b.dataset.theme; else S.theme = b.dataset.theme; buildDesign(); renderNow(); save(); }
    if (b.dataset.quick != null) quickAsk(b.dataset.quick);
  });

  /* ------------------------------------------------------------ design */
  function buildDesign() {
    $("#formats").innerHTML = Object.entries(F).map(([k, f]) => {
      const r = f.w / f.h, w = r >= 1 ? 26 : Math.round(26 * r), h = r >= 1 ? Math.max(9, Math.round(26 / r)) : 26;
      return `<button class="fmt" type="button" data-format="${k}" aria-pressed="${k === S.format}"><span class="r"><i style="width:${w}px;height:${h}px"></i></span><span><b>${esc(SHORT[k])}</b><small>${esc(dims(f))}</small></span></button>`;
    }).join("");
    $("#layoutGroup").hidden = isDeck();
    $("#typeGroup").hidden = isDeck();
    $("#optionsGroup").hidden = isDeck();
    if (!isDeck()) {
      $("#layouts").innerHTML = Object.entries(TP).map(([k, t]) => `<button class="lay" type="button" data-tpl="${k}" aria-pressed="${k === S.template}" title="${esc(t.desc)}"><span class="t"><canvas data-lt="${k}"></canvas></span>${esc(t.name)}</button>`).join("");
      if (S.tab === "design") renderLayoutThumbs();
    }
    const themes = isDeck() ? Object.entries(TGC.DECK.DECK_THEMES).map(([k, t]) => [k, t.name, t.dark.bg]) : Object.entries(TH).map(([k, t]) => [k, t.name, t.bg]);
    const cur = isDeck() ? S.deck.theme : S.theme;
    $("#themes").innerHTML = themes.map(([k, name, bg]) => `<button class="theme ${k}" type="button" data-theme="${k}" aria-pressed="${k === cur}"><i style="background:linear-gradient(150deg,${bg[0]},${bg[1]})"></i>${esc(name)}</button>`).join("");
    if (!isDeck()) {
      const req = CT[S.contentType].housing;
      $("#toggles").innerHTML = `
        <label class="toggle ${req ? "locked" : ""}"><input type="checkbox" id="tHousing" ${housingOn() ? "checked" : ""} ${req ? "disabled" : ""}>
          <span>Fair Housing Marks${req ? '<span class="lock">Required</span>' : ""}<br><small class="hint">Equal Housing, pet friendly and accessible. Use on anything advertising housing.</small></span></label>
        <label class="toggle"><input type="checkbox" id="tWeb" ${S.showWebsite ? "checked" : ""} ${housingOn() ? "disabled" : ""}><span>Show ${esc(B.websiteDisplay.toLowerCase())}</span></label>`;
      $("#contentType").innerHTML = Object.entries(CT).map(([k, c]) => `<option value="${k}" ${k === S.contentType ? "selected" : ""}>${esc(c.name)}</option>`).join("");
      $("#contentHint").textContent = CT[S.contentType].housing ? "Housing advertising: fair housing marks are added and locked on." : "Sets sensible defaults. It doesn't change your words.";
    }
  }
  const renderLayoutThumbs = debounce(async () => {
    if (isDeck() || S.route !== "edit") return;
    const fmt = F[S.format], scale = 150 / Math.max(fmt.w, fmt.h);
    for (const k of Object.keys(TP)) {
      const c = document.querySelector(`[data-lt="${k}"]`); if (!c) continue;
      const need = TP[k].fields, demo = DEMO[k], fields = {};
      need.forEach(f => fields[f] = S.fields[f] || demo[f] || "");
      if (k === "quote" && !S.fields.quote) Object.assign(fields, QUOTE_SAMPLE);
      try { await TGC.TPL.draw(c, spec({ template: k, fields }), { scale }); } catch (e) { console.warn(e); }
    }
  }, 250);
  function setFormat(fmt) {
    const wasDeck = isDeck(); S.format = fmt;
    if (isDeck() && !TGC.DECK.DECK_THEMES[S.deck.theme]) S.deck.theme = "slate";
    $("#filmstrip").hidden = !isDeck();
    buildDesign(); buildFields(); buildQuick();
    renderNow(); save();
  }
  function setTemplate(t) {
    S.template = t;
    const smp = SAMPLES[S.contentType] || {};
    TP[t].fields.forEach(k => { if (!S.fields[k] && !S.touched[k]) S.fields[k] = (t === "quote" ? QUOTE_SAMPLE[k] : smp[k]) || DEMO[t][k] || ""; });
    $$("#layouts .lay").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.tpl === t)));
    buildFields(); renderNow(); save();
  }
  function setContentType(ct) {
    S.contentType = ct; const c = CT[ct];
    S.template = c.template; S.theme = c.theme;
    const fresh = SAMPLES[ct] || SAMPLES.general, next = {};
    Object.keys(FD).forEach(k => next[k] = S.touched[k] ? S.fields[k] : (fresh[k] || ""));
    S.fields = next;
    buildDesign(); buildFields(); renderNow(); save();
  }

  /* ========================================================== RENDERING */
  const preview = $("#preview");
  let lastReport = null, renderSeq = 0, lastChecks = [];
  async function renderNow() {
    if (S.route !== "edit") return;
    const seq = ++renderSeq;
    if (isDeck()) return renderDeck(seq);
    const sp = spec(), f = F[S.format];
    let rep;
    try { rep = await TGC.TPL.draw(preview, sp, { scale: Math.min(1, 1500 / Math.max(f.w, f.h)) }); } catch (e) { console.error(e); rep = { overflow: [] }; }
    if (seq !== renderSeq) return;
    lastReport = rep;
    paintTitle();
    $("#stageMeta").textContent = `${f.name} · ${f.w} × ${f.h} px${f.inches ? " · prints at 300 dpi" : ""}`;
    paintChecks(TGC.GUARD.checkPiece(Object.assign(sp, { _photo: sp._photo }), rep));
    if (S.tab === "design") renderLayoutThumbs();
    queueProjectSave();
  }
  const scheduleRender = debounce(renderNow, 120);
  const scheduleChecks = debounce(() => { if (!isDeck()) paintChecks(TGC.GUARD.checkPiece(spec(), lastReport)); }, 200);
  function titleOf(d) {
    if (d.deck) return d.deck.title || "Untitled Deck";
    const used = TP[tplId(d.template)].fields, f = d.fields || {};
    for (const k of ["headline", "name", "statLabel", "quote"]) if (used.includes(k) && f[k]) return k === "quote" ? f[k].slice(0, 48) : f[k];
    return "Untitled";
  }
  const pieceTitle = () => titleOf({ template: S.template, fields: S.fields });
  function paintTitle() {
    const t = isDeck() ? S.deck.title : pieceTitle();
    $("#docTitle").textContent = t || "Untitled";
    $("#docMeta").textContent = isDeck() ? `PowerPoint · ${S.deck.slides.length} Slides` : `${SHORT[S.format]} · ${TP[S.template].name} · ${TH[S.theme].name}`;
  }

  const work = document.createElement("canvas");
  async function renderDeck(seq) {
    const d = S.deck, strip = $("#filmstrip"), reports = [], thumbs = [];
    for (let i = 0; i < d.slides.length; i++) {
      const rep = await TGC.DECK.renderSlide(work, d.slides[i], d, i);
      reports.push(rep);
      const t = document.createElement("canvas"); t.width = 384; t.height = 216;
      t.getContext("2d").drawImage(work, 0, 0, 384, 216); thumbs.push(t);
      if (i === S.slide) { preview.width = 1440; preview.height = 810; preview.getContext("2d").drawImage(work, 0, 0, 1440, 810); }
    }
    if (seq !== renderSeq) return;
    strip.innerHTML = "";
    thumbs.forEach((t, i) => {
      const b = document.createElement("button"); b.type = "button"; b.dataset.i = i; b.setAttribute("aria-pressed", String(i === S.slide)); b.setAttribute("aria-label", "Slide " + (i + 1));
      b.appendChild(t); const n = document.createElement("span"); n.className = "n"; n.textContent = i + 1; b.appendChild(n); strip.appendChild(b);
    });
    const add = document.createElement("button"); add.type = "button"; add.className = "add"; add.dataset.add = ""; add.textContent = "+ Slide"; strip.appendChild(add);
    paintTitle();
    $("#stageMeta").textContent = `Slide ${S.slide + 1} of ${d.slides.length} · PowerPoint 16:9 · text stays editable`;
    paintChecks(TGC.GUARD.checkDeck(d, reports));
    queueProjectSave();
  }
  $("#filmstrip").addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b) return;
    if (b.dataset.add != null) { S.deck.slides.splice(S.slide + 1, 0, { layout: "bullets", title: "New slide", bullets: "First point\nSecond point\nThird point" }); S.slide++; }
    else S.slide = +b.dataset.i;
    buildFields(); renderNow(); save();
    if (S.tab === "claude") selectTab("content");
  });

  function paintChecks(items) {
    const order = { fail: 0, warn: 1, pass: 2 };
    items.sort((a, b) => order[a.level] - order[b.level]);
    lastChecks = items;
    const open = items.filter(i => i.level !== "pass"), passed = items.filter(i => i.level === "pass");
    $("#checks").innerHTML = open.length ? open.map(i => `<li class="${i.level}">${esc(i.msg)}</li>`).join("") : `<li class="good">On brand and ready to download.</li>`;
    $("#checksPassed").innerHTML = passed.map(i => `<li class="pass">${esc(i.msg)}</li>`).join("");
    $("#passedSummary").textContent = `${passed.length} rule${passed.length === 1 ? "" : "s"} applied automatically`;
    const s = TGC.GUARD.summarize(items), pill = $("#checkPill");
    pill.className = "check-pill " + (!s.ok ? "bad" : s.warns ? "warn" : "ok");
    pill.querySelector("span").textContent = !s.ok ? `${s.fails} to Fix` : s.warns ? `On Brand · ${s.warns} Note${s.warns > 1 ? "s" : ""}` : "On Brand";
    buildDownloads(s.ok);
    return s;
  }

  /* popovers */
  function togglePop(btn, pop, force) {
    const open = force != null ? force : pop.hidden;
    $$(".popover").forEach(p => { if (p !== pop) p.hidden = true; });
    $$("[aria-expanded]").forEach(b => { if (b !== btn) b.setAttribute("aria-expanded", "false"); });
    pop.hidden = !open; btn.setAttribute("aria-expanded", String(open));
  }
  $("#checkPill").addEventListener("click", e => { e.stopPropagation(); togglePop($("#checkPill"), $("#checkPop")); });
  $("#dlBtn").addEventListener("click", e => { e.stopPropagation(); togglePop($("#dlBtn"), $("#dlMenu")); });
  document.addEventListener("click", e => { if (!e.target.closest(".pop-wrap")) $$(".popover").forEach(p => p.hidden = true); });
  document.addEventListener("keydown", e => { if (e.key === "Escape") { $$(".popover").forEach(p => p.hidden = true); closeModal(); if (!$("#bankModal").hidden) closeBank(); } });

  /* ============================================================ EXPORTS */
  const EXP = { png: ["PNG Image", "Best for social and screens"], pdf: ["PDF", "Print-ready or easy to share"], pptx: ["PowerPoint", "Fully editable .pptx"] };
  function buildDownloads(ok) {
    const f = F[S.format], m = $("#dlMenu");
    m.innerHTML = (ok ? "" : `<p class="hint" style="padding:8px 12px 4px;margin:0">Fix the Brand Check items first.</p>`) +
      f.exports.map(k => `<button type="button" data-export="${k}" ${ok ? "" : "disabled"}>${EXP[k][0]}<small>${EXP[k][1]}</small></button>`).join("") +
      (f.kind === "social" && S.caption ? `<hr><button type="button" data-copycap>Copy Caption<small>Caption and hashtags to paste</small></button>` : "") +
      (CFG.marketingEmail ? `<hr><button type="button" data-approve>Send to Marketing<small>Opens an approval email</small></button>` : "");
  }
  $("#dlMenu").addEventListener("click", async e => {
    const b = e.target.closest("button"); if (!b) return;
    if (b.dataset.approve != null) return approvalEmail();
    if (b.dataset.copycap != null) { const ok = await copy([S.caption, S.hashtags].filter(Boolean).join("\n\n")); toast(ok ? "Caption copied." : "Couldn't copy."); return; }
    if (!b.dataset.export) return;
    togglePop($("#dlBtn"), $("#dlMenu"), false);
    const btn = $("#dlBtn"), old = btn.innerHTML; btn.disabled = true; btn.textContent = "Preparing…";
    try {
      if (isDeck()) await exportDeck(b.dataset.export, S.deck); else await exportPiece(b.dataset.export, spec());
      saveProject({ downloaded: Date.now() });
      toast("Downloaded. Give it one last look before you share it.");
    } catch (err) { console.error(err); toast("Export failed: " + err.message); }
    btn.disabled = false; btn.innerHTML = old;
  });
  function fileBase(sp) {
    const t = titleOf(sp);
    const name = slug(t !== "Untitled" ? t : (CT[sp.contentType] || CT.general).name) || "piece";
    return `TGC-${name}-${sp.format}-${today()}`;
  }
  async function exportPiece(kind, sp) {
    const c = document.createElement("canvas");
    const rep = await TGC.TPL.draw(c, sp);
    if (!TGC.GUARD.summarize(TGC.GUARD.checkPiece(sp, rep)).ok) throw new Error("the Brand Check has items to fix");
    const fmt = F[sp.format], base = fileBase(sp);
    if (kind === "png") return download(await new Promise(r => c.toBlob(r, "image/png")), base + ".png");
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
    const what = isDeck() ? `PowerPoint deck: ${S.deck.title}` : `${F[S.format].name}: ${S.fields.headline || S.fields.name || ""}`;
    const body = `Hi Marketing,\n\nPlease review the attached piece I made in the TGC Marketing Studio.\n\n${what}\nWhere it will be used: \nDate needed: \n\n${S.caption ? "Caption:\n" + S.caption + "\n" + S.hashtags + "\n\n" : ""}(Download the file from the Studio and attach it to this email.)\n`;
    location.href = `mailto:${CFG.marketingEmail}?subject=${encodeURIComponent("Approval request: " + what)}&body=${encodeURIComponent(body)}`;
  }

  /* ============================================================== CLAUDE */
  const AIS = { messages: [], last: null, abort: null, chat: [] };
  function resetChat() { AIS.messages = []; AIS.last = null; AIS.chat = []; }
  function paintChat() {
    const c = $("#chat");
    if (!AIS.chat.length) {
      c.innerHTML = TGC.AI.connected()
        ? `<div class="chat-empty"><b>Ask Claude for Changes</b>Shorter copy, a different layout, a story version, a caption. Claude keeps everything on brand.</div>`
        : `<div class="claude-off"><b>Claude Works Through Claude.ai Here</b>Ask for a change below and we'll hand you a ready-made prompt to paste into Claude.ai. To connect Claude directly, follow step 3 in the README.</div>`;
    } else c.innerHTML = AIS.chat.map(m => m.who === "me" ? `<div class="msg me">${esc(m.text)}</div>`
      : `<div class="msg ai ${m.err ? "err" : ""}"><div class="who">${SPARK}Claude</div>${esc(m.text)}${m.tip ? `<span class="tip">${esc(m.tip)}</span>` : ""}</div>`).join("");
    c.scrollTop = c.scrollHeight;
  }
  function say(who, text, extra) { AIS.chat.push(Object.assign({ who, text }, extra || {})); paintChat(); }
  function buildQuick() {
    const q = isDeck() ? ["Tighten the Bullets", "Add a Slide on Next Steps", "Switch to Garrett Blue", "Write Speaker Notes"]
      : ["Shorter", "Punchier Headline", "Try Another Layout", S.format === "story" ? "Make a Square Post Version" : "Make a Story Version", F[S.format].kind === "social" ? "Write the Caption" : S.format === "flyer" ? "Make a Social Post Version" : "Make It a Flyer"];
    $("#quick").innerHTML = q.map(t => `<button type="button" data-quick="${esc(t)}">${esc(t)}</button>`).join("");
  }
  function quickAsk(t) { askClaude(t, { refine: true }); }
  $("#chatForm").addEventListener("submit", e => { e.preventDefault(); const t = $("#chatText").value.trim(); if (!t) return $("#chatText").focus(); $("#chatText").value = ""; askClaude(t, { refine: true }); });
  $("#chatText").addEventListener("keydown", e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); $("#chatForm").requestSubmit(); } });

  /* The editor's current state, in the shape Claude returns. */
  function currentForClaude() {
    if (isDeck()) return { title: S.deck.title, theme: S.deck.theme, slides: S.deck.slides.map(s => { const o = Object.assign({}, s); delete o.photo; delete o._photoKey; delete o.crop; return o; }) };
    const fields = {}; TP[S.template].fields.forEach(k => { if (S.fields[k]) fields[k] = S.fields[k]; });
    return { format: S.format, contentType: S.contentType, template: S.template, theme: S.theme, fields, caption: S.caption, hashtags: (S.hashtags || "").split(/\s+/).filter(Boolean), hasPhoto: !!S.photo,
             photo: S.photoMeta ? { subject: S.photoMeta.subject || "", community: S.photoMeta.community || "", from: S.photoMeta.source } : null };
  }
  function applyResult(r) {
    if (r.kind === "deck") {
      const photos = S.deck.slides.map(s => s.photo);
      S.format = "presentation"; S.deck = { title: r.title, theme: r.theme, slides: JSON.parse(JSON.stringify(r.slides)) };
      S.deck.slides.forEach((s, i) => { if (photos[i] && s.layout === "image") s.photo = photos[i]; });
      S.slide = Math.min(S.slide, S.deck.slides.length - 1);
    } else {
      S.format = r.format; S.contentType = r.contentType; S.template = r.template; S.theme = r.theme;
      S.fields = Object.assign({}, r.fields); S.touched = {}; Object.keys(r.fields).forEach(k => S.touched[k] = true);
      if (r.caption) { S.caption = r.caption; S.touched.__caption = true; }
      if (r.hashtags) S.hashtags = r.hashtags;
    }
    S.started = true;
    $("#filmstrip").hidden = !isDeck();
    buildFields(); buildDesign(); buildQuick(); renderNow(); save();
  }
  function busy(on, text) {
    $("#stageBusy").hidden = !on;
    if (text) $("#busyText").textContent = text;
    $("#chatForm button").disabled = on; $$("#quick button").forEach(b => b.disabled = on);
  }
  $("#busyStop").addEventListener("click", () => AIS.abort && AIS.abort.abort());

  /* When a request fails at the network level, test the connection to say why. */
  const isNetErr = e => e instanceof TypeError || /failed to fetch|networkerror|load failed/i.test(e.message || "");
  async function diagnose() {
    const base = TGC.AI.workerBase();
    if (!/^https?:\/\/[^\s/]+$/.test(base))
      return `The Worker address in js/config.js ("${base}") doesn't look right. It should look like https://name.account.workers.dev, with nothing after it.`;
    try {
      const r = await fetch(base + "/health", { cache: "no-store" });
      const j = await r.json().catch(() => ({}));
      if (j.apiKeySet === false) return "The Worker is missing its ANTHROPIC_API_KEY secret. Add it in Cloudflare under Settings > Variables and Secrets, then Deploy.";
      return `The Worker at ${base} is reachable and allows this site, but the request to Claude was cut off before an answer came back. Paste the latest worker.js into the Worker in Cloudflare and Deploy. If it keeps happening, a company firewall or VPN may be ending longer requests; try once off the VPN to check.`;
    } catch (e) {
      try {
        await fetch(base + "/health", { mode: "no-cors", cache: "no-store" });
        return `The Worker at ${base} answers, but it isn't giving this site (${location.origin}) permission to read its replies. Paste the latest worker.js into the Worker in Cloudflare, click Deploy, and confirm ALLOWED_ORIGINS is ${location.origin}.`;
      } catch (e2) {
        return `This browser can't reach ${base} at all. Open ${base}/health in a new tab: if it doesn't load, check the address in js/config.js. If it loads on your phone (off Wi-Fi) but not here, the company network is blocking workers.dev. Ask IT to allow ${base.replace(/^https:\/\//, "")}, or give the Worker a custom domain.`;
      }
    }
  }
  async function friendlyError(e) {
    if (e.name === "AbortError") return "Stopped.";
    if (isNetErr(e)) return diagnose();
    return e.message || "Something went wrong. Try again.";
  }
  /* Fresh requests (from the start page) leave the current piece alone until
     Claude returns a design; changes (from the editor) update it in place. */
  async function askClaude(userText, o) {
    o = o || {};
    const fresh = !!o.fresh;
    if (!fresh) { if (S.route !== "edit") { S.tab = "claude"; go("edit"); } else selectTab("claude"); }
    if (!TGC.AI.connected()) {
      const req = o.refine ? `Here is the piece I'm working on: ${JSON.stringify(currentForClaude())}\n\nChange it: ${userText}` : userText;
      pasteDisplay = o.display || userText.split("\n")[0]; pastePhoto = o.photo || null;
      return openPasteModal(req);
    }
    const display = o.display || userText.split("\n")[0];
    if (!fresh) say("me", display);
    const prev = AIS.messages.slice();
    if (o.refine && AIS.last) {
      AIS.messages.push({ role: "assistant", content: AIS.last.raw.content });
      AIS.messages.push({ role: "user", content: [
        { type: "tool_result", tool_use_id: AIS.last.id, content: "Rendered in the Studio. Current state, including any edits the user made by hand: " + JSON.stringify(currentForClaude()) },
        { type: "text", text: userText }] });
    } else if (o.refine) {
      AIS.messages = [{ role: "user", content: `Here is the piece I'm working on: ${JSON.stringify(currentForClaude())}\n\nChange it: ${userText}` }];
    } else AIS.messages = [{ role: "user", content: userText }];
    AIS.abort = new AbortController();
    if (fresh) homeBusy(true); else busy(true, "Claude is updating your design…");
    try {
      const force = fresh && o.format ? (o.format === "presentation" ? "create_presentation" : "create_marketing_piece") : undefined;
      await Promise.race([photosReady, new Promise(r => setTimeout(r, 5000))]);   // so Claude knows the communities
      const r = await TGC.AI.call(AIS.messages, { signal: AIS.abort.signal, forceTool: force });
      const hasPhoto = fresh ? !!o.photo : !!S.photo;
      const res = TGC.AI.toStudio(r.tool, r.input, { hasPhoto, format: o.format && o.format !== "presentation" ? o.format : undefined });
      if (fresh) {
        const keepMsgs = AIS.messages;
        resetChat(); AIS.messages = keepMsgs; newProject();
        if (o.photo) { S.photo = o.photo.data; S.photoName = o.photo.name; S.photoMeta = { source: "upload", label: o.photo.name }; }
        else { S.photo = null; S.photoName = ""; S.photoMeta = null; }
        S.crop = { zoom: 100, x: 50, y: 50 }; S.housingManual = false; S.caption = ""; S.slide = 0;
        if (res.kind === "deck") S.deck = { title: "", theme: "slate", slides: [] };
      }
      AIS.last = r;
      applyResult(res);
      // Photography: pull a matching photo from the bank unless the person supplied their own.
      let photoNote = "";
      const curMeta = isDeck() ? S.deck.photoMeta : S.photoMeta, curPhoto = isDeck() ? S.deck.photo : S.photo;
      const ownPhoto = !!curPhoto && (!curMeta || curMeta.source === "upload");
      const asksPhoto = /\b(photo|picture|image|shot|background|pic)s?\b/i.test(userText);
      const changed = curMeta && ((res.photoSubject && res.photoSubject !== curMeta.group) || (res.communityId || "") !== (curMeta.communityId || ""));
      if (TGC.PHOTOS.ready() && (fresh ? !o.photo : ((!ownPhoto || asksPhoto) && (!curPhoto || asksPhoto || changed)))) {
        if (fresh) $("#promptGo").querySelector("span").textContent = "Adding a photo…"; else $("#busyText").textContent = "Finding a photo…";
        try {
          const label = await autoPhoto(res, { another: !fresh && asksPhoto && !changed });
          if (label) { photoNote = `I added ${/^[aeiou]/i.test(label) ? "an" : "a"} ${label}. Swap it anytime under Content > Photo bank.`; buildFields(); renderNow(); }
        } catch (pe) { photoNote = "I couldn't load a photo from the photo bank: " + pe.message; }
      }
      const tip = photoNote || (res.kind === "piece" && res.needsPhoto && !S.photo ? `Add your photo in the Content tab.${res.photoDirection ? " Ideal shot: " + res.photoDirection : ""}` : "");
      if (fresh) { say("me", display); clearComposer(); }
      say("ai", res.notes || "Here's a first version. Edit anything in the Content tab, or ask me for changes.", { tip });
      if (fresh) { S.tab = "claude"; go("edit"); }
    } catch (e) {
      AIS.messages = prev;
      const msg = await friendlyError(e);
      if (fresh) { if (e.name !== "AbortError") homeError(msg); }
      else say("ai", msg, { err: true });
    }
    if (fresh) homeBusy(false); else busy(false);
  }

  /* copy / paste (no Worker) */
  let pastePrompt = "", pasteDisplay = "", pastePhoto = null;
  function openPasteModal(req) {
    pastePrompt = TGC.AI.portablePrompt(req);
    $("#pasteModal").hidden = false; $("#pasteErr").textContent = ""; $("#pasteReply").value = "";
    copy(pastePrompt).then(ok => { $("#copyOk").hidden = !ok; });
  }
  function closeModal() { $("#pasteModal").hidden = true; }
  $("#pasteModal").addEventListener("click", e => { if (e.target.id === "pasteModal" || e.target.closest("[data-close]")) closeModal(); });
  $("#copyPrompt").addEventListener("click", async () => { const ok = await copy(pastePrompt); $("#copyOk").hidden = !ok; if (!ok) toast("Couldn't copy automatically."); });
  $("#pasteBuild").addEventListener("click", () => {
    try {
      const { tool, input } = TGC.AI.parsePasted($("#pasteReply").value);
      const res = TGC.AI.toStudio(tool, input, { hasPhoto: !!S.photo });
      AIS.last = null; closeModal();
      if (S.route !== "edit") {
        resetChat(); newProject();
        if (pastePhoto) { S.photo = pastePhoto.data; S.photoName = pastePhoto.name; } else { S.photo = null; S.photoName = ""; }
        S.crop = { zoom: 100, x: 50, y: 50 }; S.caption = ""; S.slide = 0; clearComposer();
        S.tab = "claude"; go("edit");
      }
      applyResult(res);
      if (pasteDisplay) say("me", pasteDisplay);
      say("ai", res.notes || "Built from your Claude.ai reply.");
      if (!pastePhoto && TGC.PHOTOS.ready()) autoPhoto(res).then(label => { if (label) { buildFields(); renderNow(); say("ai", `I added ${/^[aeiou]/i.test(label) ? "an" : "a"} ${label}. Swap it anytime under Content > Photo bank.`); } }).catch(() => {});
    } catch (e) { $("#pasteErr").textContent = e.message; }
  });
  $("#claudePill").addEventListener("click", () => {
    if (TGC.AI.connected()) toast("Claude is connected. Describe what you need on the Create page or in the editor.");
    else toast("Claude runs through Claude.ai (copy and paste) until the Worker is set up. See the README.");
  });

  /* ========================================================= PHOTO BANK */
  let photosReady = Promise.resolve();
  const BANK = { target: "piece", source: "", group: "", query: "", folder: "", urls: [], seq: 0 };
  const GROUPS = [["", "All"], ["exterior", "Exterior"], ["pool", "Pool"], ["amenities", "Amenities"], ["interiors", "Interiors"], ["lifestyle", "Lifestyle"], ["other", "More"]];
  function guessCommunity() {
    const m = photoOf(BANK.target).meta || S.photoMeta || (S.deck && S.deck.photoMeta);
    if (m && m.communityId) return m.communityId;
    const text = isDeck() ? JSON.stringify(S.deck) : Object.values(S.fields || {}).join(" ");
    const hit = TGC.PHOTOS.state.communities.find(c => new RegExp("\\b" + c.name.replace(/[^\w\s]/g, "").replace(/^the\s+/i, "").trim() + "\\b", "i").test(text));
    return hit ? hit.id : "";
  }
  async function openBank(target) {
    BANK.target = target || (isDeck() ? "slide" : "piece");
    $("#bankModal").hidden = false;
    const st = TGC.PHOTOS.state;
    if (st.status === "unknown") { $("#bankGrid").innerHTML = `<div class="bank-empty"><div class="ring"></div>Connecting to the photo bank…</div>`; await photosReady; }
    if (!TGC.PHOTOS.ready()) {
      $("#bankSource").innerHTML = ""; $("#bankSource").disabled = true; $("#bankChips").innerHTML = ""; $("#bankSearch").hidden = true; $("#bankCrumbs").hidden = true;
      $("#bankGrid").innerHTML = `<div class="bank-empty"><b>The photo bank isn't connected yet.</b>${esc(st.message || "")}<br>You can still upload a photo from your computer.</div>`;
      return;
    }
    $("#bankSource").disabled = false;
    $("#bankSource").innerHTML = `<option value="corporate">Corporate Photography</option><optgroup label="Communities">` +
      st.communities.map(c => `<option value="${esc(c.id)}">${esc(c.name)}${c.area ? " · " + esc(c.area) : ""}</option>`).join("") + `</optgroup>`;
    BANK.source = guessCommunity() || BANK.source || "corporate";
    $("#bankSource").value = BANK.source;
    BANK.group = ""; BANK.query = ""; BANK.folder = ""; $("#bankSearch").value = "";
    loadBank();
  }
  function closeBank() { $("#bankModal").hidden = true; BANK.urls.forEach(u => URL.revokeObjectURL(u)); BANK.urls = []; }
  async function loadBank() {
    const seq = ++BANK.seq, grid = $("#bankGrid"), corp = BANK.source === "corporate";
    $("#bankSearch").hidden = !corp; $("#bankCrumbs").hidden = !corp; $("#bankChips").hidden = corp;
    grid.innerHTML = `<div class="bank-empty"><div class="ring"></div>Loading photos…</div>`;
    try {
      let photos = [], folders = [];
      if (corp) {
        const d = await TGC.PHOTOS.corporate(BANK.query ? { q: BANK.query } : { folder: BANK.folder });
        photos = d.photos || []; folders = d.folders || [];
        const crumbs = BANK.query ? [] : (d.crumbs || []);
        $("#bankCrumbs").innerHTML = BANK.query ? `Results for <b>${esc(BANK.query)}</b> · <button type="button" data-folder="">Browse Folders</button>`
          : `<button type="button" data-folder="">Photography</button>` + crumbs.map((c, i) => ` <span>/</span> ${i === crumbs.length - 1 ? `<b>${esc(c)}</b>` : esc(c)}`).join("");
      } else {
        const all = await TGC.PHOTOS.community(BANK.source);
        const counts = {}; all.forEach(p => counts[p.group] = (counts[p.group] || 0) + 1);
        $("#bankChips").innerHTML = GROUPS.filter(([k]) => !k || counts[k]).map(([k, l]) => `<button type="button" data-group="${k}" aria-pressed="${k === BANK.group}">${l}${k ? ` <i>${counts[k]}</i>` : ` <i>${all.length}</i>`}</button>`).join("");
        photos = BANK.group ? all.filter(p => p.group === BANK.group) : all;
      }
      if (seq !== BANK.seq) return;
      if (!photos.length && !folders.length) { grid.innerHTML = `<div class="bank-empty"><b>No photos here yet.</b>${corp ? "Try another search or folder." : "This community's Photography folder doesn't have web-quality or lifestyle photos yet."}</div>`; return; }
      grid.innerHTML = folders.map(f => `<button type="button" class="bank-folder" data-folder="${esc(f.id)}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6.5A1.5 1.5 0 0 1 4.5 5h4l2 2h9A1.5 1.5 0 0 1 21 8.5v9a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 17.5z" fill="none" stroke="currentColor" stroke-width="1.6"/></svg><b>${esc(f.name)}</b></button>`).join("")
        + photos.map(p => `<button type="button" class="bank-photo" data-photo="${esc(p.id)}" data-subject="${esc(p.subject || "")}" data-group="${esc(p.group)}" title="${esc(p.subject || p.name)}"><span class="img"></span><small>${esc(p.subject || p.name.replace(/\.[^.]+$/, ""))}</small></button>`).join("");
      const tiles = Array.from(grid.querySelectorAll("[data-photo]"));
      let i = 0;
      const worker = async () => { while (i < tiles.length && seq === BANK.seq) { const t = tiles[i++];
        try { const u = await TGC.PHOTOS.thumbURL(t.dataset.photo); BANK.urls.push(u); if (seq === BANK.seq) t.querySelector(".img").style.backgroundImage = `url("${u}")`; } catch (e) { t.classList.add("broken"); } } };
      await Promise.all([worker(), worker(), worker(), worker(), worker(), worker()]);
    } catch (e) { if (seq === BANK.seq) grid.innerHTML = `<div class="bank-empty"><b>Couldn't load photos.</b>${esc(e.message)}</div>`; }
  }
  $("#bankSource").addEventListener("change", e => { BANK.source = e.target.value; BANK.group = ""; BANK.folder = ""; BANK.query = ""; $("#bankSearch").value = ""; loadBank(); });
  $("#bankSearch").addEventListener("input", debounce(e => { BANK.query = e.target.value.trim(); loadBank(); }, 400));
  $("#bankModal").addEventListener("click", async e => {
    if (e.target.id === "bankModal" || e.target.closest("[data-close]")) return closeBank();
    const g = e.target.closest("[data-group]"); if (g && g.closest("#bankChips")) { BANK.group = g.dataset.group; return loadBank(); }
    const f = e.target.closest("[data-folder]"); if (f) { BANK.folder = f.dataset.folder; BANK.query = ""; $("#bankSearch").value = ""; return loadBank(); }
    const ph = e.target.closest("[data-photo]"); if (!ph || ph.classList.contains("loading")) return;
    ph.classList.add("loading");
    try {
      const data = await TGC.PHOTOS.dataURL(ph.dataset.photo);
      const c = TGC.PHOTOS.state.communities.find(x => x.id === BANK.source);
      const meta = { source: "bank", id: ph.dataset.photo, subject: ph.dataset.subject, group: ph.dataset.group, community: c ? c.name : "Corporate", communityId: c ? c.id : "" };
      meta.label = [meta.subject, meta.community].filter(Boolean).join(" · ");
      setPhotoData(BANK.target, data, meta);
      closeBank(); buildFields(); renderNow(); renderLayoutThumbs(); save();
      toast(`Photo added: ${meta.label}`);
    } catch (err) { ph.classList.remove("loading"); toast(err.message); }
  });

  /* After Claude answers: pull a matching photo from the bank. Returns a label or "". */
  const DEFAULT_KEYWORDS = { team: "team", event: "event", lifestyle: "team", exterior: "", pool: "", amenities: "", interiors: "" };
  async function autoPhoto(res, o) {
    o = o || {};
    if (!TGC.PHOTOS.ready() || !res) return "";
    const deck = res.kind === "deck";
    const needs = !deck && TP[res.template] && TP[res.template].photo === "required";
    let subject = res.photoSubject || (needs ? "exterior" : "");
    if (subject === "none" && !needs) return "";
    if (subject === "none") subject = "exterior";
    if (!subject && !res.communityId && !res.photoKeywords) return "";
    const current = deck ? S.deck.photoMeta : S.photoMeta;
    let list = [];
    if (res.communityId) list = await TGC.PHOTOS.community(res.communityId);
    else {
      const q = res.photoKeywords || DEFAULT_KEYWORDS[subject] || "";
      if (!q) return "";
      list = (await TGC.PHOTOS.corporate({ q })).photos || [];
    }
    const skip = o.another && current && current.id ? [current.id] : [];
    const choice = TGC.PHOTOS.pick(list, res.communityId ? subject : "", deck ? "presentation" : res.format, skip);
    if (!choice) return "";
    const meta = { source: "bank", id: choice.id, subject: choice.subject, group: choice.group, community: res.community || "Corporate", communityId: res.communityId || "" };
    meta.label = [meta.subject, meta.community].filter(Boolean).join(" · ");
    const data = await TGC.PHOTOS.dataURL(choice.id);
    if (deck) {
      S.deck.photo = data; S.deck.photoCrop = { zoom: 100, x: 50, y: 50 }; S.deck.photoMeta = meta;
      const used = [choice.id];
      for (const sl of S.deck.slides.filter(x => x.layout === "image" && !x.photo).slice(0, 3)) {
        const next = TGC.PHOTOS.pick(list, "", "presentation", used); if (!next) break;
        used.push(next.id);
        sl.photo = await TGC.PHOTOS.dataURL(next.id); sl.crop = { zoom: 100, x: 50, y: 50 };
        sl.photoMeta = { source: "bank", id: next.id, subject: next.subject, community: meta.community, communityId: meta.communityId };
      }
    } else { S.photo = data; S.crop = { zoom: 100, x: 50, y: 50 }; S.photoMeta = meta; S.photoName = meta.label; }
    return (meta.subject ? meta.subject.toLowerCase() + " photo" : "photo") + (res.community ? " from " + res.community : " from corporate photography");
  }

  /* ============================================================ MY WORK
     Every piece is saved automatically in this browser (IndexedDB), photos
     included, so people can reopen, copy or re-download it later.        */
  const DB = (() => {
    let dbp = null;
    const ok = typeof indexedDB !== "undefined";
    function open() {
      if (!dbp) dbp = new Promise((res, rej) => {
        const r = indexedDB.open("tgc-marketing-studio", 1);
        r.onupgradeneeded = () => r.result.createObjectStore("projects", { keyPath: "id" });
        r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
      });
      return dbp;
    }
    function run(mode, fn) {
      return open().then(db => new Promise((res, rej) => {
        const t = db.transaction("projects", mode), req = fn(t.objectStore("projects"));
        t.oncomplete = () => res(req && "result" in req ? req.result : undefined);
        t.onerror = () => rej(t.error); t.onabort = () => rej(t.error);
      }));
    }
    return { ok, put: p => run("readwrite", st => st.put(p)), get: id => run("readonly", st => st.get(id)),
             del: id => run("readwrite", st => st.delete(id)), all: () => run("readonly", st => st.getAll()) };
  })();
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  let lastSig = "", projSaveT;
  function newProject() { S.projectId = uid(); lastSig = ""; }
  function snapshot() {
    const deck = isDeck();
    return { format: S.format, contentType: S.contentType, template: S.template, theme: S.theme,
      fields: Object.assign({}, S.fields), touched: Object.assign({}, S.touched),
      photo: deck ? null : S.photo, photoName: deck ? "" : S.photoName, photoMeta: deck ? null : S.photoMeta, crop: Object.assign({}, S.crop),
      housingManual: S.housingManual, showWebsite: S.showWebsite, caption: S.caption, hashtags: S.hashtags,
      deck: deck ? JSON.parse(JSON.stringify(S.deck, (k, v) => k === "_photoKey" ? undefined : v)) : null, slide: deck ? S.slide : 0 };
  }
  function loadSnapshot(d) {
    S.photoMeta = d.photoMeta || null;
    ["format", "contentType", "template", "theme", "photo", "photoName", "housingManual", "showWebsite", "caption", "hashtags", "slide"]
      .forEach(k => { if (d[k] !== undefined) S[k] = d[k]; });
    S.fields = Object.assign({}, d.fields || {}); S.touched = Object.assign({}, d.touched || {});
    S.crop = Object.assign({ zoom: 100, x: 50, y: 50 }, d.crop || {});
    S.deck = d.deck ? JSON.parse(JSON.stringify(d.deck)) : TGC.DECK.newDeck();
    if (!F[S.format]) S.format = "social-square";
    if (!CT[S.contentType]) S.contentType = "general";
    S.template = tplId(S.template); S.theme = themeId(S.theme);
    if (!TGC.DECK.DECK_THEMES[S.deck.theme]) S.deck.theme = TGC.DECK.DECK_ALIASES[S.deck.theme] || "slate";
    S.slide = Math.min(S.slide || 0, S.deck.slides.length - 1);
  }
  const sigOf = d => JSON.stringify(d, (k, v) => k === "photo" && typeof v === "string" ? v.length + ":" + v.slice(-48) : v);
  function specFrom(d) {
    return { format: d.format, template: tplId(d.template), theme: themeId(d.theme), contentType: d.contentType, fields: d.fields || {},
      photo: d.photo, crop: d.crop, housing: !!(CT[d.contentType] && CT[d.contentType].housing) || !!d.housingManual,
      showWebsite: d.showWebsite !== false, caption: d.caption, hashtags: d.hashtags };
  }
  async function thumbFor(d) {
    const c = document.createElement("canvas");
    if (d.deck) await TGC.DECK.renderSlide(c, d.deck.slides[0], d.deck, 0);
    else { const f = F[d.format] || F["social-square"]; await TGC.TPL.draw(c, specFrom(d), { scale: Math.min(1, 520 / Math.max(f.w, f.h)) }); }
    const k = Math.min(1, 520 / Math.max(c.width, c.height)), o = document.createElement("canvas");
    o.width = Math.round(c.width * k); o.height = Math.round(c.height * k);
    o.getContext("2d").drawImage(c, 0, 0, o.width, o.height);
    return o.toDataURL("image/jpeg", 0.85);
  }
  function queueProjectSave() { if (!S.projectId || !DB.ok) return; clearTimeout(projSaveT); projSaveT = setTimeout(() => saveProject(), 700); }
  async function saveProject(extra) {
    if (!S.projectId || !DB.ok) return;
    try {
      const data = snapshot(), sig = sigOf(data), changed = sig !== lastSig;
      if (!changed && !extra) return;
      const prev = await DB.get(S.projectId), now = Date.now();
      const rec = Object.assign({}, prev || {}, extra || {}, {
        id: S.projectId, created: prev ? prev.created : now, updated: changed || !prev ? now : prev.updated,
        kind: data.deck ? "deck" : "piece", format: data.format, title: titleOf(data), data,
        thumb: changed || !prev || !prev.thumb ? await thumbFor(data) : prev.thumb });
      await DB.put(rec); lastSig = sig;
      $("#saveState").textContent = " · Saved to My Work";
      refreshWorkCount();
    } catch (e) { console.warn("Couldn't save to My Work", e); $("#saveState").textContent = " · Not saved"; }
  }
  async function allProjects() { if (!DB.ok) return []; try { return (await DB.all()).sort((a, b) => b.updated - a.updated); } catch (e) { return []; } }
  async function refreshWorkCount() {
    const n = (await allProjects()).length, el = $("#workCount");
    el.hidden = !n; el.textContent = n > 99 ? "99+" : n;
  }
  function ago(ts) {
    const s = (Date.now() - ts) / 1000;
    if (s < 60) return "just now";
    if (s < 3600) return `${Math.round(s / 60)} min ago`;
    if (s < 86400) return `${Math.round(s / 3600)} hr ago`;
    if (s < 86400 * 7) { const d = Math.round(s / 86400); return d === 1 ? "yesterday" : `${d} days ago`; }
    return new Date(ts).toLocaleDateString(undefined, { month: "short", day: "numeric", year: new Date(ts).getFullYear() === new Date().getFullYear() ? undefined : "numeric" });
  }
  async function openProject(id) {
    const p = await DB.get(id); if (!p) return toast("That piece couldn't be found.");
    resetChat(); loadSnapshot(p.data); S.projectId = p.id; lastSig = sigOf(snapshot());
    S.started = true; S.tab = "content"; save(); go("edit");
  }
  async function duplicateProject(id) {
    const p = await DB.get(id); if (!p) return;
    const now = Date.now(), copyData = JSON.parse(JSON.stringify(p.data));
    await DB.put(Object.assign({}, p, { id: uid(), created: now, updated: now, downloaded: null, title: p.title + " (copy)", data: copyData }));
    toast("Copy made. It's at the top of your list."); buildWork(); refreshWorkCount();
  }
  async function deleteProject(id) {
    const p = await DB.get(id); if (!p) return;
    if (!confirm(`Delete "${p.title}"? This can't be undone.`)) return;
    await DB.del(id);
    if (S.projectId === id) { S.projectId = null; S.started = false; save(); }
    toast("Deleted."); buildWork(); refreshWorkCount();
  }
  async function downloadProject(id, btn) {
    const p = await DB.get(id); if (!p) return;
    const f = F[p.format] || F["social-square"], kind = f.exports[0];
    const old = btn.textContent; btn.disabled = true; btn.textContent = "Preparing…";
    try {
      if (p.data.deck) await exportDeck(kind, p.data.deck); else await exportPiece(kind, specFrom(p.data));
      await DB.put(Object.assign({}, p, { downloaded: Date.now() }));
      toast(`Downloaded as ${EXP[kind][0]}. Open it for other file types.`);
    } catch (e) { toast(/Brand Check/.test(e.message) ? "This one has Brand Check items to fix. Open it to finish it." : "Download failed: " + e.message); }
    btn.disabled = false; btn.textContent = old;
  }
  const WORK_TABS = [["", "All"], ["social", "Social Posts"], ["story", "Stories"], ["flyer", "Flyers"], ["screen", "Screens & Banners"], ["presentation", "Presentations"]];
  const workGroup = fmt => ({ "social-square": "social", "social-portrait": "social", landscape: "social", story: "story", flyer: "flyer", screen: "screen", "email-header": "screen", presentation: "presentation" }[fmt] || "social");
  let workFilter = "", workQuery = "";
  function workCard(p, compact) {
    const f = F[p.format] || F["social-square"];
    const meta = `${SHORT[p.format] || "Piece"} · edited ${ago(p.updated)}${p.downloaded && !compact ? " · downloaded" : ""}`;
    return `<div class="wcard" data-id="${esc(p.id)}">
      <button class="art" type="button" data-open aria-label="Open ${esc(p.title)}">${p.thumb ? `<img src="${p.thumb}" alt="" style="aspect-ratio:${f.w}/${f.h}">` : ""}</button>
      <div class="wmeta"><b title="${esc(p.title)}">${esc(p.title)}</b><small>${esc(meta)}</small></div>
      ${compact ? "" : `<div class="wact"><button class="btn small dark" type="button" data-open>Open</button><button class="btn small" type="button" data-dl>Download</button>
        <button class="btn small ghost" type="button" data-dup>Copy</button><button class="btn small ghost danger icon" type="button" data-del aria-label="Delete" title="Delete"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></button></div>`}
    </div>`;
  }
  async function buildWork() {
    const tabs = $("#workTabs");
    if (!tabs.childElementCount) tabs.innerHTML = WORK_TABS.map(([k, l]) => `<button type="button" role="tab" data-wf="${k}">${l}</button>`).join("");
    $$("#workTabs [data-wf]").forEach(b => b.setAttribute("aria-selected", String(b.dataset.wf === workFilter)));
    const grid = $("#workGrid");
    if (!DB.ok) { grid.innerHTML = `<div class="work-empty"><b>Saving isn't available in this browser.</b>Private or incognito windows don't keep work between visits.</div>`; return; }
    const all = await allProjects(), q = workQuery.trim().toLowerCase();
    const list = all.filter(p => (!workFilter || workGroup(p.format) === workFilter) && (!q || (p.title || "").toLowerCase().includes(q) || JSON.stringify(p.data.fields || {}).toLowerCase().includes(q) || (p.data.deck && JSON.stringify(p.data.deck).toLowerCase().includes(q))));
    grid.innerHTML = list.length ? list.map(p => workCard(p)).join("")
      : all.length ? `<div class="work-empty"><b>Nothing matches.</b>Try another search or format.</div>`
      : `<div class="work-empty"><b>Nothing here yet.</b>Everything you make is saved here automatically.<a class="btn gold" href="#home">Make Something</a></div>`;
  }
  async function paintRecent() {
    const all = (await allProjects()).slice(0, 4), el = $("#recent");
    el.hidden = !all.length;
    $("#recentRow").innerHTML = all.map(p => workCard(p, true)).join("");
  }
  function onWorkClick(e) {
    const card = e.target.closest(".wcard"); if (!card) return;
    const id = card.dataset.id, b = e.target.closest("button");
    if (!b) return;
    if (b.dataset.open != null) openProject(id);
    else if (b.dataset.dl != null) downloadProject(id, b);
    else if (b.dataset.dup != null) duplicateProject(id);
    else if (b.dataset.del != null) deleteProject(id);
  }
  $("#workGrid").addEventListener("click", onWorkClick);
  $("#recentRow").addEventListener("click", onWorkClick);
  $("#workTabs").addEventListener("click", e => { const b = e.target.closest("[data-wf]"); if (b) { workFilter = b.dataset.wf; buildWork(); } });
  $("#workSearch").addEventListener("input", debounce(e => { workQuery = e.target.value; buildWork(); }, 150));
  $("#backupBtn").addEventListener("click", async () => {
    const all = await allProjects();
    if (!all.length) return toast("Nothing to back up yet.");
    download(new Blob([JSON.stringify({ app: "tgc-marketing-studio", version: 1, exported: new Date().toISOString(), projects: all })], { type: "application/json" }), `TGC-Studio-backup-${today()}.json`);
    toast(`Backed up ${all.length} piece${all.length === 1 ? "" : "s"}.`);
  });
  $("#restoreInput").addEventListener("change", async e => {
    const file = e.target.files[0]; e.target.value = ""; if (!file) return;
    try {
      const o = JSON.parse(await file.text());
      const list = (o && Array.isArray(o.projects) ? o.projects : []).filter(p => p && p.id && p.data);
      if (!list.length) throw new Error("no pieces");
      let n = 0;
      for (const p of list) { const cur = await DB.get(p.id); if (!cur || (p.updated || 0) > (cur.updated || 0)) { await DB.put(p); n++; } }
      toast(n ? `Restored ${n} piece${n === 1 ? "" : "s"}.` : "Everything in that backup is already here.");
      buildWork(); refreshWorkCount();
    } catch (err) { toast("That file isn't a Studio backup."); }
  });

  /* =========================================================== BRAND KIT */
  const sec = (title, sub, body) => `<section><h2><i></i>${esc(title)}</h2>${sub ? `<p class="sub">${esc(sub)}</p>` : ""}${body}</section>`;
  function buildKit() {
    const L = B.logos, C = B.colors;
    const logo = (src, bg, cap, file, cls) => `<div class="tile"><div class="pv ${cls || ""}" style="background:${bg}"><img src="${src}" alt="${esc(cap)}"></div><div class="meta"><span>${esc(cap)}</span>${file ? `<a href="${src}" download>Download</a>` : ""}</div></div>`;
    const fontRows = ["headline", "subhead", "body", "accent"].map(k => {
      const f = B.fonts[k];
      const sample = { headline: "RELENTLESS PURSUIT", subhead: "Clear, confident subheads", body: "Body copy is set in Century Gothic.", accent: "Excellence" }[k];
      const css = `font-family:'${f.family}','${f.standIn}';font-weight:${k === "body" || k === "accent" ? 400 : 700}`;
      return `<div class="type-row"><div class="spec" style="${css}">${esc(sample)}</div><small><b>${esc(f.brand)}</b>${esc(f.use)}</small></div>`;
    }).join("");
    $("#kit").innerHTML =
      sec("Logo", "Always use the supplied files. Full color on white; white everywhere else.", `<div class="grid g3">
          ${logo(L.horizontalColor, "#fff", "Primary · Full Color")}
          ${logo(L.horizontalReverse, "linear-gradient(150deg,#3A4652,#252E36)", "Reverse · On Slate")}
          ${logo(L.horizontalReverse, "linear-gradient(150deg,#0A7DC9,#00588F)", "Reverse · On Blue")}</div>
        <div class="grid g2" style="margin-top:18px"><div class="card"><h3>Do</h3><ul class="rules">${B.logoRules.map(r => `<li>${esc(r)}</li>`).join("")}</ul></div>
        <div class="card"><h3>Don't</h3><ul class="rules no">${B.logoMisuse.map(r => `<li>${esc(r)}</li>`).join("")}</ul></div></div>`) +
      sec("Color", "Slate, Garrett Blue and white carry almost everything. Gold is the accent: rules, labels, a single call to action. Click a color to copy its HEX.",
        `<div class="grid g4">${Object.values(C).map(c => `<button class="swatch-card" type="button" data-hex="${c.hex}"><div class="c" style="background:${c.hex}"></div><div class="t"><em>${esc(c.role)}</em><b>${esc(c.name)}</b>${c.hex} · RGB ${c.rgb}<br>CMYK ${c.cmyk} · ${esc(c.pms)}</div></button>`).join("")}</div>`) +
      sec("Type", "Condensed caps for headlines, a clean sans for everything else. The script accent is used rarely, and never in the Studio's templates.", fontRows) +
      sec("The System", "Every Studio piece shares one frame: a gold rule and label at the top, the message anchored low, a hairline and the logo in the footer. One message per piece. Space is part of the design.",
        `<div class="system" id="systemArt">${["statement|slate", "stat|blue", "event|white", "quote|slate"].map(x => `<figure><canvas data-sys="${x}"></canvas><figcaption><b>${esc(TP[x.split("|")[0]].name)}</b> · ${esc(TH[x.split("|")[1]].name)}</figcaption></figure>`).join("")}</div>`) +
      sec("Voice", "Confident and competitive, but humble and welcoming. Short, specific, plain.", `
        <div class="grid g3"><div class="card"><h3>We Are</h3><div class="chips">${B.voice.adjectives.map(a => `<span>${esc(a)}</span>`).join("")}</div></div>
        <div class="card"><h3>We Sound</h3><div class="chips gold">${B.voice.characteristics.map(a => `<span>${esc(a)}</span>`).join("")}</div></div>
        <div class="card"><h3>We Are Not</h3><div class="chips no">${B.voice.notThis.map(a => `<span>${esc(a)}</span>`).join("")}</div></div></div>
        <p class="tagline">${esc(B.tagline)}</p>`) +
      sec("Core Values", "", `<div class="values">${B.values.map(v => `<div><b>${esc(v.name)}</b>${esc(v.text)}</div>`).join("")}</div>`) +
      sec("Photography", "", `<table class="kv"><tr><th>Lifestyle</th><td>${esc(B.photography.lifestyle)}</td></tr><tr><th>Project</th><td>${esc(B.photography.project)}</td></tr></table>`) +
      sec("Fair Housing", B.housing.note + " The Studio adds them automatically to leasing and resident pieces.",
        `<div class="grid g2">${logo(B.housing.black, "#fff", "On Light Backgrounds", false, "short")}${logo(B.housing.white, "linear-gradient(150deg,#3A4652,#252E36)", "On Dark Backgrounds", false, "short")}</div>`) +
      sec("Offices", "", `<table class="kv"><tr><th>Web</th><td>${esc(B.websiteDisplay.toLowerCase())}</td></tr><tr><th>Phone</th><td>${esc(B.phone)}</td></tr>${B.offices.map(o => `<tr><th>${esc(o.city)}</th><td>${esc(o.lines.join(", "))}</td></tr>`).join("")}</table>`);
    $$("[data-sys]").forEach(async c => { const [t, th] = c.dataset.sys.split("|"); await TGC.TPL.draw(c, { format: "social-portrait", template: t, theme: th, contentType: "general", fields: DEMO[t], showWebsite: true }, { scale: 0.4 }); });
  }
  $("#kit").addEventListener("click", async e => { const b = e.target.closest("[data-hex]"); if (b) { await copy(b.dataset.hex); toast(`Copied ${b.dataset.hex}`); } });
  $("#printKit").addEventListener("click", () => window.print());

  /* ============================================================== ASSETS */
  function buildAssets() {
    const L = B.logos;
    const tile = (src, name, bg) => `<div class="tile"><div class="pv" style="background:${bg}"><img src="${src}" alt="${esc(name)}" loading="lazy"></div><div class="meta"><span>${esc(name)}</span><a href="${src}" download>Download</a></div></div>`;
    const dk = "linear-gradient(150deg,#3A4652,#252E36)", bl = "linear-gradient(150deg,#0A7DC9,#00588F)";
    $("#assets").innerHTML =
      sec("Logos", "PNG files with transparent backgrounds.", `<div class="grid g3">${
        tile(L.horizontalColor, "Horizontal · Full Color", "#fff") + tile(L.horizontalReverse, "Horizontal · White", dk) + tile(L.horizontalBW, "Horizontal · Grayscale", "#fff") +
        tile(L.stackedColor, "Stacked · Full Color", "#fff") + tile(L.stackedReverse, "Stacked · White", bl) + tile(L.stackedBW, "Stacked · Grayscale", "#fff") +
        tile(L.markColor, "Logo-Mark · Full Color", "#fff") + tile(L.markWhite, "Logo-Mark · White", dk)}</div>`) +
      sec("Fair Housing Marks", "Equal Housing Opportunity, pet friendly and accessible. Required on anything advertising housing.",
        `<div class="grid g2">${tile(B.housing.black, "Housing Marks · Black", "#fff") + tile(B.housing.white, "Housing Marks · White", dk)}</div>`) +
      sec("Textures", "Legacy brand textures, for print and environmental work.", `<div class="grid g4">${Object.values(B.textures).map(t => `<div class="tile"><div class="pv" style="background:#fff url(${t.src}) center/cover"></div><div class="meta"><span>${esc(t.name)}</span><a href="${t.src}" download>Download</a></div></div>`).join("")}</div>`) +
      sec("Everything Else", "Vector originals (EPS, AI, SVG, PDF), licensed fonts, affiliate logos and Teams backgrounds live in the Marketing SharePoint.",
        `<a class="btn dark" href="${esc(CFG.brandFolderUrl || B.sharepointBranding || "#")}" target="_blank" rel="noopener">Open the Branding Folder</a>`);
  }

  /* ================================================================ BOOT */
  document.addEventListener("paste", e => {
    if (S.route !== "edit") return;
    const it = Array.from(e.clipboardData && e.clipboardData.items || []).find(i => i.type.startsWith("image/"));
    if (!it) return;
    const show = isDeck() ? !!(TGC.SLIDE_LAYOUTS[S.deck.slides[S.slide].layout] || {}).photo : TP[S.template].photo !== "none";
    if (show) { e.preventDefault(); setPhoto(it.getAsFile()); }
  });
  window.addEventListener("resize", debounce(() => { if (S.route === "edit") renderNow(); }, 200));
  window.addEventListener("hashchange", route);

  async function boot() {
    restore();
    $("#claudePill").classList.toggle("on", TGC.AI.connected());
    $("#claudePill").querySelector("span").textContent = TGC.AI.connected() ? "Claude Connected" : "Claude via Claude.ai";
    const t0 = Date.now();
    photosReady = TGC.PHOTOS.init().then(st => { if (S.route === "edit" && S.tab === "content") buildFields(); return st; });
    await TGC.R.preload();
    if (DB.ok) {
      try {
        if (S.projectId) { const p = await DB.get(S.projectId); if (p) { loadSnapshot(p.data); lastSig = sigOf(snapshot()); } }
        else if (S.started) { newProject(); await saveProject(); }
      } catch (e) { /* storage unavailable */ }
      refreshWorkCount();
    }
    route();
    const boot = $("#boot");
    setTimeout(() => { boot.classList.add("out"); setTimeout(() => boot.remove(), 400); }, Math.max(0, 600 - (Date.now() - t0)));
  }
  boot();

  TGC.APP = { S, spec, renderNow, go, exportPiece, exportDeck, askClaude };
})();
