/* ==========================================================================
   TGC MARKETING STUDIO — PRESENTATION ENGINE
   Every slide layout is described as a list of drawing "ops". The preview
   canvas runs all of them. The PowerPoint exporter rasterizes only the
   decorative "shape" ops into the slide background and rebuilds the logo
   and every word as native, editable PowerPoint objects.
   Canvas space is 1920 x 1080 (16:9). 1 px = 0.5 pt in PowerPoint.
   ========================================================================== */
(function () {
  const R = TGC.R, B = TGC.BRAND;
  const W = 1920, H = 1080, M = 110;

  /* Two dark looks for title / section / quote / closing slides. Content
     slides are always light so decks stay readable on any projector. */
  const DECK_THEMES = {
    slate: { name: "Slate",        dark: TGC.THEMES.slate, body: "#C9D0D6", muted: "#93A0AB" },
    blue:  { name: "Garrett Blue", dark: TGC.THEMES.blue,  body: "#D6E8F5", muted: "#9CC6E6" }
  };
  const DECK_ALIASES = { blueprint: "blue", charcoal: "slate" };
  const dt = deck => DECK_THEMES[deck.theme] || DECK_THEMES[DECK_ALIASES[deck.theme]] || DECK_THEMES.slate;
  if (!B.fonts.eyebrow) B.fonts.eyebrow = B.fonts.subhead;

  /* ------------------------------------------------------------ op helpers */
  const shape = draw => ({ t: "shape", draw });
  const img = (key, x, y, w, h, o) => Object.assign({ t: "image", key, x, y, w, h }, o || {});
  const txt = (key, text, role, size, color, x, y, w, h, o) =>
    Object.assign({ t: "text", key, text: text || "", role, size, color, x, y, w, h, align: "left", valign: "top", lines: 3 }, o || {});

  function logoOp(variant, kind, x, y, h, align) {
    const key = kind === "mark" ? (variant === "Color" ? "markColor" : "markWhite") : kind + variant;
    const im = R.assets["logo:" + key];
    const w = im ? im.width / im.height * h : h * 4.8;
    const dx = align === "right" ? x - w : align === "center" ? x - w / 2 : x;
    return img("logo:" + key, dx, y, w, h);
  }
  const rule = (x, y, w, color, h) => shape(ctx => { ctx.fillStyle = color; ctx.fillRect(x, y, w, h || 2); });
  /* Label: short gold rule + tracked caps, same as the social pieces. */
  function label(key, text, color, x, y, w) {
    if (!text) return [];
    return [rule(x, y + 13, 56, color, 3), txt(key, text, "eyebrow", 24, color, x + 78, y, w - 78, 34, { caps: true, lines: 1, fixed: true })];
  }
  /* Dark slides: brand gradient, with the deck's cover photo under a tint if it has one. */
  function darkBg(ctx, sp, th) {
    R.paintBackground(ctx, W, H, th);
    const ph = sp && sp.photos && sp.photos.__cover;
    if (!ph) return;
    R.cover(ctx, ph, 0, 0, W, H, sp.coverCrop);
    const [a, b] = (Array.isArray(th.bg) ? th.bg : [th.bg, th.bg]).map(R.hexToRgb);
    const g = ctx.createLinearGradient(0, 0, W * 0.5, H);
    g.addColorStop(0, `rgba(${a},0.80)`); g.addColorStop(0.6, `rgba(${b},0.88)`); g.addColorStop(1, `rgba(${b},0.95)`);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  }
  function darkFrame(deck, th, index, opts) {
    opts = opts || {};
    return [
      shape((ctx, sp) => { darkBg(ctx, sp, th); ctx.fillStyle = "rgba(255,255,255,0.16)"; ctx.fillRect(M, H - 150, W - M * 2, 2); }),
      opts.noLogo ? null : logoOp("Reverse", "horizontal", M, H - 116, 46),
      txt("footerR", opts.right != null ? opts.right : B.websiteDisplay, "eyebrow", 18, dt(deck).muted, W - M - 700, H - 104, 700, 28, { caps: true, lines: 1, align: "right", fixed: true })
    ].filter(Boolean);
  }
  function lightFrame(deck, index) {
    return [
      shape(ctx => { R.paintBackground(ctx, W, H, TGC.THEMES.white); ctx.fillStyle = "#E1E5E9"; ctx.fillRect(M, H - 130, W - M * 2, 2); }),
      ...label("label", deck.title, "#0070B9", M, 96, 1200),
      logoOp("Color", "horizontal", M, H - 98, 40),
      txt("footerR", String(index + 1).padStart(2, "0"), "eyebrow", 20, "#7792A5", W - M - 200, H - 92, 200, 30, { lines: 1, align: "right", fixed: true })
    ];
  }
  const title = (t, x, y, w, size) => txt("title", t, "headline", size || 92, "#2B343D", x, y, w, (size || 92) * 2, { caps: true, lines: 2, min: 56 });
  const lines = v => (Array.isArray(v) ? v : String(v || "").split("\n")).map(s => s.trim()).filter(Boolean);

  /* ----------------------------------------------------------- layouts */
  const L = {};
  L.title = (s, deck, i) => {
    const th = dt(deck).dark;
    return [
      ...darkFrame(deck, th, i),
      ...label("eyebrow", s.eyebrow, "#FDB82B", M, 120, 1200),
      txt("title", s.title, "headline", 150, "#FFFFFF", M, 300, 1400, 450, { caps: true, lines: 3, min: 84, valign: "bottom" }),
      txt("subtitle", s.subtitle, "body", 40, dt(deck).body, M, 790, 1300, 60, { lines: 1, min: 26 }),
      txt("presenter", s.presenter, "eyebrow", 22, "#FDB82B", M, 870, 1300, 34, { lines: 1, caps: true, min: 16 })
    ];
  };
  L.section = (s, deck, i) => {
    const th = dt(deck).dark;
    return [
      ...darkFrame(deck, th, i, { right: String(i + 1).padStart(2, "0") }),
      txt("number", s.number || String(i).padStart(2, "0"), "headline", 200, "#FDB82B", M, 300, 500, 200, { lines: 1, caps: true }),
      txt("title", s.title, "headline", 130, "#FFFFFF", M, 520, 1500, 250, { caps: true, lines: 2, min: 70 }),
      txt("subtitle", s.subtitle, "body", 40, dt(deck).body, M, 790, 1400, 110, { lines: 2, min: 26 })
    ];
  };
  /* Bullets set as numbered editorial rows, each its own editable text box. */
  L.bullets = (s, deck, i) => {
    const items = lines(s.bullets).slice(0, 6);
    const ops = [...lightFrame(deck, i), title(s.title, M, 160, 1600)];
    const top = 400, bottom = H - 190, n = Math.max(1, items.length), rh = Math.min(140, (bottom - top) / n);
    items.forEach((t, k) => {
      const y = top + k * rh;
      ops.push(rule(M, y, W - M * 2, "#E1E5E9", 2));
      ops.push(txt("n" + k, String(k + 1).padStart(2, "0"), "headline", 40, "#FDB82B", M, y + rh * 0.5 - 22, 100, 50, { lines: 1, fixed: true }));
      ops.push(txt("b" + k, t, "body", 38, "#2B343D", M + 130, y + rh * 0.5 - 24, W - M * 2 - 130, rh - 20, { lines: 2, min: 24 }));
    });
    return ops;
  };
  L.image = (s, deck, i) => {
    const items = lines(s.bullets).slice(0, 4);
    const px = Math.round(W * 0.52), tw = px - M * 2;
    const ops = [
      ...lightFrame(deck, i).filter(o => o.key !== "footerR"),
      shape((ctx, sp) => {
        const ph = sp.photos && sp.photos[s._photoKey];
        if (ph) R.cover(ctx, ph, px, 0, W - px, H, s.crop); else R.placeholder(ctx, px, 0, W - px, H, "ADD A PHOTO");
      }),
      title(s.title, M, 160, tw, 84),
      txt("body", s.body, "body", 34, "#55606B", M, 400, tw, items.length ? 220 : 480, { lines: items.length ? 5 : 10, min: 22 })
    ];
    const top = s.body ? 650 : 420, rh = 84;
    items.forEach((t, k) => {
      const y = top + k * rh;
      ops.push(rule(M, y, tw, "#E1E5E9", 2));
      ops.push(txt("n" + k, String(k + 1).padStart(2, "0"), "headline", 30, "#FDB82B", M, y + 24, 70, 40, { lines: 1, fixed: true }));
      ops.push(txt("b" + k, t, "body", 30, "#2B343D", M + 90, y + 22, tw - 90, 60, { lines: 2, min: 20 }));
    });
    return ops;
  };
  L.stats = (s, deck, i) => {
    const stats = lines(s.stats).slice(0, 4).map(l => { const [v, ...rest] = l.split("|"); return { v: (v || "").trim(), l: rest.join("|").trim() }; });
    const n = Math.max(1, stats.length), gap = 70, tw = (W - M * 2 - gap * (n - 1)) / n, ty = 470;
    const ops = [...lightFrame(deck, i), title(s.title, M, 160, 1600)];
    stats.forEach((st, k) => {
      const x = M + k * (tw + gap);
      ops.push(rule(x, ty, tw, "#FDB82B", 4));
      ops.push(txt("stat" + k, st.v, "headline", n > 3 ? 150 : 180, "#0070B9", x, ty + 50, tw, 200, { caps: true, lines: 1, min: 70 }));
      ops.push(txt("label" + k, st.l, "eyebrow", 24, "#2B343D", x, ty + 270, tw, 110, { caps: true, lines: 3, min: 16 }));
    });
    return ops;
  };
  L.quote = (s, deck, i) => {
    const th = dt(deck).dark;
    const q = (s.quote || "").replace(/^["\u201c]|["\u201d]$/g, "");
    return [
      ...darkFrame(deck, th, i),
      shape(ctx => {                                   // drawn quote mark
        const h = 110, r = h * 0.26, x = M, y = 170; ctx.fillStyle = "#FDB82B";
        [0, h * 0.78].forEach(dx => { const cx = x + dx + r, cy = y + h - r;
          ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
          ctx.beginPath(); ctx.moveTo(cx - r, cy); ctx.quadraticCurveTo(cx - r, y + h * 0.12, cx + r * 0.9, y);
          ctx.lineTo(cx + r * 1.05, y + h * 0.13); ctx.quadraticCurveTo(cx - r * 0.05, y + h * 0.3, cx + r * 0.2, cy - r * 0.6); ctx.closePath(); ctx.fill(); });
      }),
      txt("quote", q ? q + "\u201d" : "", "body", 64, "#FFFFFF", M, 340, 1500, 420, { lines: 5, min: 34 }),
      txt("attribution", s.attribution, "headline", 44, "#FDB82B", M, 790, 1300, 60, { caps: true, lines: 1, min: 28 })
    ];
  };
  L.closing = (s, deck, i) => {
    const th = dt(deck).dark;
    const ops = [
      shape((ctx, sp) => { darkBg(ctx, sp, th); ctx.fillStyle = "rgba(255,255,255,0.16)"; ctx.fillRect(M, 800, W - M * 2, 2); }),
      logoOp("Reverse", "horizontal", M, 120, 60),
      txt("title", s.title || "Thank You", "headline", 150, "#FFFFFF", M, 360, 1500, 170, { caps: true, lines: 1, min: 80 }),
      txt("subtitle", s.subtitle, "body", 40, dt(deck).body, M, 545, 1400, 110, { lines: 2, min: 26 }),
      txt("contact", `${B.websiteDisplay}   \u00b7   ${B.phone}`, "eyebrow", 24, "#FDB82B", M, 690, 1400, 36, { lines: 1, caps: true, fixed: true })
    ];
    const cw = (W - M * 2) / 4;
    B.offices.forEach((o, k) => {
      ops.push(txt("office" + k, `${o.city.toUpperCase()}\n${o.lines.join("\n")}`, "body", 22, dt(deck).body, M + k * cw, 850, cw - 40, 110, { lines: 3, fixed: true, firstLineRole: "subhead" }));
    });
    return ops;
  };

  function build(slide, deck, index) { return (L[slide.layout] || L.bullets)(slide, deck, index); }

  /* --------------------------------------------------------- canvas render */
  function fitOp(ctx, op) {
    if (op.fixed) { op._size = op.size; return op; }
    const min = op.min || Math.round(op.size * 0.6);
    let size = op.size, f;
    for (;;) {
      f = fitText(ctx, op, size);
      if ((f.h <= op.h + 1 && !f.overflow) || size <= min) break;
      size = Math.max(min, size * 0.94);
    }
    op._size = Math.round(size); op._fit = f; op._overflow = f.h > op.h + 2 || f.overflow;
    return op;
  }
  function fitText(ctx, op, size) {
    const indent = op.bullets ? size * 1.1 : 0;
    const items = op.bullets ? lines(op.text) : [R.prep(op.text, op.caps)];
    R.setText(ctx, op.role, size);
    let all = [], overflow = false;
    items.forEach(it => {
      const w = R.wrap(ctx, op.caps ? it.toUpperCase() : it, op.w - indent);
      all.push({ lines: w });
    });
    const lh = R.FONT[op.role].lh * size;
    const paraGap = op.bullets ? size * 0.55 : 0;
    const count = all.reduce((n, p) => n + p.lines.length, 0);
    if (count > op.lines) overflow = true;
    const words = items.join(" ").split(/\s+/).filter(Boolean);
    if (words.some(w => ctx.measureText(op.caps ? w.toUpperCase() : w).width > op.w - indent)) overflow = true;
    const h = count * lh + Math.max(0, all.length - 1) * paraGap;
    return { paras: all, lh, h, overflow, indent, paraGap };
  }
  function drawText(ctx, op) {
    if (!op.text) return;
    fitOp(ctx, op);
    const size = op._size;
    if (op.fixed) op._fit = fitText(ctx, op, size);
    const f = op._fit;
    let y = op.y;
    if (op.valign === "middle") y = op.y + (op.h - f.h) / 2;
    if (op.valign === "bottom") y = op.y + op.h - f.h;
    const base = size * (op.role === "headline" ? 0.86 : 0.92);
    f.paras.forEach((p, pi) => {
      p.lines.forEach((l, li) => {
        const role = op.firstLineRole && pi === 0 && li === 0 ? op.firstLineRole : op.role;
        R.setText(ctx, role, size, op.color);
        ctx.textAlign = op.align;
        const x = op.align === "center" ? op.x + op.w / 2 : op.align === "right" ? op.x + op.w : op.x + f.indent;
        if (op.bullets && li === 0) { ctx.fillStyle = op.bulletColor || "#0070B9"; const sq = size * 0.34; ctx.fillRect(op.x, y + base - size * 0.5 - sq / 2, sq, sq); ctx.fillStyle = op.color; }
        ctx.fillText(l, x, y + base);
        y += f.lh;
      });
      y += f.paraGap;
    });
    ctx.textAlign = "left";
  }
  async function renderSlide(canvas, slide, deck, index, opts) {
    opts = opts || {};
    canvas.width = W; canvas.height = H;
    const ctx = canvas.getContext("2d");
    const photos = await loadPhotos(deck);
    const ops = build(slide, deck, index);
    const report = { overflow: [] };
    for (const op of ops) {
      if (op.t === "shape") op.draw(ctx, { photos, coverCrop: deck.photoCrop });
      else if (op.t === "image" && !opts.shapesOnly) { const im = R.assets[op.key]; if (im) ctx.drawImage(im, op.x, op.y, op.w, op.h); }
      else if (op.t === "text" && !opts.shapesOnly) { drawText(ctx, op); if (op._overflow) report.overflow.push(op.key); }
      else if (op.t === "text" && opts.shapesOnly) { fitOp(ctx, op); }
    }
    report.ops = ops;
    return report;
  }
  async function loadPhotos(deck) {
    const out = {};
    for (const s of deck.slides || []) if (s.photo) { s._photoKey = s.photo.slice(-40); out[s._photoKey] = await R.loadImage(s.photo); }
    if (deck.photo) out.__cover = await R.loadImage(deck.photo);
    return out;
  }

  /* --------------------------------------------------------- PPTX export */
  async function exportPPTX(deck, filename) {
    if (!window.PptxGenJS) throw new Error("PowerPoint library did not load.");
    const pptx = new PptxGenJS();
    pptx.layout = "LAYOUT_WIDE";            // 13.333 x 7.5 in
    pptx.author = "TGC Marketing Studio"; pptx.company = B.name; pptx.title = deck.title || "Presentation";
    const k = 13.333 / W;                  // px -> inches
    const c = document.createElement("canvas");
    for (let i = 0; i < deck.slides.length; i++) {
      const s = deck.slides[i];
      const rep = await renderSlide(c, s, deck, i, { shapesOnly: true });
      const slide = pptx.addSlide();
      slide.background = { data: c.toDataURL("image/jpeg", 0.9) };
      for (const op of rep.ops) {
        if (op.t === "image") {
          const im = R.assets[op.key]; if (!im) continue;
          slide.addImage({ data: toDataURL(im), x: op.x * k, y: op.y * k, w: op.w * k, h: op.h * k });
        }
        if (op.t === "text" && op.text) {
          const fontFace = TGC.BRAND.fonts[op.role].pptx;
          const size = Math.max(8, Math.round((op._size || op.size) / 2));
          const common = { x: op.x * k, y: op.y * k, w: op.w * k, h: Math.max(op.h * 1.15, (op._fit ? op._fit.h * 1.2 : op.h)) * k,
                           fontFace, fontSize: size, color: op.color.replace("#", ""), align: op.align, valign: op.valign === "middle" ? "middle" : op.valign,
                           margin: 0, bold: op.role === "headline" || op.role === "subhead", lineSpacingMultiple: op.role === "headline" ? 0.9 : op.role === "body" ? 1.15 : 1.05,
                           wrap: op.lines !== 1, isTextBox: true };
          if (op.role === "eyebrow") { common.bold = true; common.charSpacing = Math.round(size * 0.16 * 10) / 10; }
          if (op.bullets) {
            const items = lines(op.text).map(t => ({ text: t, options: { bullet: { code: "25A0", indent: Math.round(size * 1.1) }, paraSpaceAfter: Math.round(size * 0.5), breakLine: true } }));
            slide.addText(items, common);
          } else if (op.firstLineRole) {
            const [first, ...rest] = op.text.split("\n");
            slide.addText([{ text: first, options: { bold: true, fontFace: TGC.BRAND.fonts.subhead.pptx, breakLine: true } },
                           { text: rest.join("\n"), options: { bold: false } }], common);
          } else {
            slide.addText(op.caps ? op.text.toUpperCase() : op.text, common);
          }
        }
      }
      if (s.notes) slide.addNotes(s.notes);
    }
    await pptx.writeFile({ fileName: filename || "TGC-Presentation.pptx" });
  }
  const dataUrlCache = new WeakMap();
  function toDataURL(im) {
    if (dataUrlCache.has(im)) return dataUrlCache.get(im);
    const c = document.createElement("canvas"); c.width = im.naturalWidth || im.width; c.height = im.naturalHeight || im.height;
    c.getContext("2d").drawImage(im, 0, 0); const u = c.toDataURL("image/png"); dataUrlCache.set(im, u); return u;
  }

  function newDeck() {
    return {
      title: "Quarterly Update", theme: "slate",
      slides: [
        { layout: "title", eyebrow: "THE GARRETT COMPANIES", title: "Quarterly Update", subtitle: "Relentless pursuit of excellence", presenter: "Your Name  \u00b7  Month 2027" },
        { layout: "section", number: "01", title: "Where We Stand", subtitle: "Portfolio, people, and progress" },
        { layout: "bullets", title: "Key Highlights", bullets: "First highlight goes here\nSecond highlight goes here\nThird highlight goes here" },
        { layout: "stats", title: "By the Numbers", stats: "20,000+ | Apartment homes delivered\n22 | States\n4 | Headquarters offices" },
        { layout: "closing", title: "Thank You", subtitle: "One team moving forward together." }
      ]
    };
  }

  TGC.DECK = { W, H, DECK_THEMES, DECK_ALIASES, L, build, renderSlide, exportPPTX, newDeck, lines };
})();
