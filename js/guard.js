/* ==========================================================================
   TGC MARKETING STUDIO — BRAND CHECK
   Runs on every change. "fail" items block export; "warn" items are shown
   but do not block. Claude's output goes through the exact same checks.
   ========================================================================== */
(function () {
  const B = TGC.BRAND;
  const EMOJI = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{1F000}-\u{1F2FF}]/u;
  const PLACEHOLDER = /\[[^\]]{2,}\]/;
  const label = k => (TGC.FIELDS[k] && TGC.FIELDS[k].label) || (TGC.SLIDE_FIELDS[k] && TGC.SLIDE_FIELDS[k].label) || k;

  function textOf(v) { return Array.isArray(v) ? v.join("\n") : String(v || ""); }
  function voiceHits(text) {
    const t = " " + text.toLowerCase() + " ";
    return B.voiceFlags.filter(w => new RegExp("[^a-z]" + w.replace(/[-/\\^$*+?.()|[\]{}]/g, "\\$&") + "[^a-z]").test(t));
  }

  /* Single-page pieces --------------------------------------------------- */
  function checkPiece(spec, report) {
    const out = [];
    const tid = TGC.TEMPLATES[spec.template] ? spec.template : TGC.TEMPLATE_ALIASES[spec.template];
    const tpl = TGC.TEMPLATES[tid];
    const fmt = TGC.FORMATS[spec.format];
    const f = spec.fields || {};
    const used = tpl ? tpl.fields : [];
    const push = (level, msg) => out.push({ level, msg });

    if (!tpl) push("fail", "Choose one of the approved layouts.");
    if (!TGC.THEMES[spec.theme] && !TGC.THEME_ALIASES[spec.theme]) push("fail", "Choose one of the approved color themes.");

    // required content
    const req = { spotlight: ["name"], quote: ["quote"], stat: ["statValue", "statLabel"], event: ["headline", "date"], points: ["headline", "bullets"] }[tid] || ["headline"];
    req.forEach(k => { if (!textOf(f[k]).trim()) push("fail", `${label(k)} is required for this layout.`); });

    if (tpl && tpl.photo === "required" && !spec.photo) push("fail", "This layout needs a photo. Upload one, or pick a different layout.");

    // limits
    used.forEach(k => {
      const def = TGC.FIELDS[k]; const v = f[k];
      if (!def || v == null) return;
      if (def.list) {
        const items = textOf(v).split("\n").map(s => s.trim()).filter(Boolean);
        if (items.length > def.max) push("fail", `${label(k)}: use ${def.max} or fewer.`);
        items.forEach((it, i) => { if (it.length > def.itemMax) push("fail", `${label(k)} #${i + 1} is ${it.length} characters. Keep it under ${def.itemMax}.`); });
      } else if (String(v).length > def.max) push("fail", `${label(k)} is ${String(v).length} characters. Keep it under ${def.max}.`);
    });

    // typography rules
    const bodyLetters = (f.body || "").replace(/[^A-Za-z]/g, "");
    if (bodyLetters.length > 20 && bodyLetters.replace(/[^A-Z]/g, "").length / bodyLetters.length > 0.6)
      push("warn", "Body copy should be sentence case, not ALL CAPS.");
    const onImage = used.map(k => textOf(f[k])).join(" ");
    if (EMOJI.test(onImage)) push("fail", "Emoji are not part of the brand type system. Remove them from the design (they're fine in the caption).");
    if (PLACEHOLDER.test(onImage)) push("fail", "Replace the [BRACKETED] placeholders with real details.");
    if ((f.headline || "").split("!").length > 2) push("warn", "One exclamation point at most. Confident, not loud.");
    const filled = used.filter(k => !["details", "time", "location"].includes(k) && String(f[k] || "").trim()).length;
    if (filled > 4) push("warn", `This piece has ${filled} text elements. The strongest posts say one thing: try dropping the supporting line or the call to action.`);
    if ((f.headline || "").split(/\s+/).filter(Boolean).length > 9) push("warn", "Headlines land best at 9 words or fewer.");
    const hits = voiceHits(onImage + " " + (spec.caption || ""));
    if (hits.length) push("warn", `Voice check: "${hits.join('", "')}" reads stuffy or overtly corporate. Try plainer words.`);

    // render results
    (report && report.overflow || []).filter((k, i, a) => k && a.indexOf(k) === i)
      .forEach(k => push("fail", `${label(k)} doesn't fit at a readable size. Shorten it.`));

    (report && report.hidden || []).forEach(k => push("warn", `${label(k)} isn't shown on wide banners. Keep banners to a headline and call to action.`));

    // photo quality
    if (spec.photo && spec._photo && fmt) {
      const need = Math.min(fmt.w, fmt.h) * (fmt.kind === "print" ? 0.55 : 0.6);
      const have = Math.min(spec._photo.naturalWidth || spec._photo.width, spec._photo.naturalHeight || spec._photo.height);
      if (have < need) push("warn", `Photo is low resolution (${have}px on its short side). It may look soft${fmt.kind === "print" ? " in print" : ""}.`);
    }

    // fair housing
    const ct = TGC.CONTENT_TYPES[spec.contentType];
    if (ct && ct.housing) push("pass", "Fair housing marks added (required for housing advertising).");

    // completeness for print
    if (fmt && fmt.kind === "print" && !f.cta && !f.details) push("warn", "Flyers work best with a call to action or a contact line.");

    // caption
    if (fmt && fmt.kind === "social") {
      if ((spec.caption || "").length > 2200) push("warn", "Caption is longer than Instagram allows (2,200 characters).");
      const tags = (spec.hashtags || "").split(/\s+/).filter(t => t.startsWith("#"));
      if (tags.length > 8) push("warn", "Keep it to 8 hashtags or fewer.");
      if (PLACEHOLDER.test(spec.caption || "")) push("fail", "Replace the [BRACKETED] placeholders in the caption.");
    }

    push("pass", "Approved logo file, colorway, and clear space applied automatically.");
    push("pass", "Brand colors, type, margins and layout locked.");
    return out;
  }

  /* Presentations -------------------------------------------------------- */
  function checkDeck(deck, reports) {
    const out = [];
    const push = (level, msg) => out.push({ level, msg });
    if (!deck.slides || !deck.slides.length) push("fail", "Add at least one slide.");
    (deck.slides || []).forEach((s, i) => {
      const n = `Slide ${i + 1}`;
      const rep = reports && reports[i];
      if (["bullets", "image", "stats", "section", "title"].includes(s.layout) && !(s.title || "").trim()) push("fail", `${n}: add a title.`);
      if (s.layout === "quote" && !(s.quote || "").trim()) push("fail", `${n}: add the quote.`);
      if (s.layout === "image" && !s.photo) push("warn", `${n}: add a photo.`);
      const all = ["eyebrow", "title", "subtitle", "presenter", "body", "bullets", "stats", "quote", "attribution"].map(k => textOf(s[k])).join(" ");
      if (EMOJI.test(all)) push("fail", `${n}: remove emoji from the slide text.`);
      if (PLACEHOLDER.test(all)) push("fail", `${n}: replace the [BRACKETED] placeholders.`);
      const bl = TGC.DECK.lines(s.bullets);
      if (bl.length > 6) push("fail", `${n}: 6 bullets max. Split it into two slides.`);
      const st = TGC.DECK.lines(s.stats);
      if (st.length > 4) push("fail", `${n}: 4 numbers max.`);
      if (s.layout === "stats" && st.some(x => x.indexOf("|") < 0)) push("warn", `${n}: write each number as  value | label.`);
      const hits = voiceHits(all);
      if (hits.length) push("warn", `${n}: "${hits.join('", "')}" reads stuffy. Try plainer words.`);
      (rep && rep.overflow || []).forEach(k => push("fail", `${n}: ${({ b: "A bullet", n: "A number", stat: "A number", label: "A label", office: "Office" }[k.replace(/\d+$/, "")] || label(k.replace(/\d+$/, "")))} doesn't fit. Shorten it.`));
    });
    push("pass", "Brand slide masters, colors, logo files, and type roles applied automatically.");
    return out;
  }

  function summarize(items) {
    const fails = items.filter(i => i.level === "fail").length, warns = items.filter(i => i.level === "warn").length;
    return { fails, warns, ok: fails === 0 };
  }

  TGC.GUARD = { checkPiece, checkDeck, summarize, PLACEHOLDER, EMOJI };
})();
