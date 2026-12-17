/* ==========================================================================
   TGC MARKETING STUDIO — PRESENTATION ENGINE
   Every slide layout is described as a list of drawing "ops". The preview
   canvas runs all of them. The PowerPoint exporter rasterizes only the
   decorative "shape" ops into the slide background and rebuilds logos,
   icons and every word as native, editable PowerPoint objects.
   Canvas space is 1920 x 1080 (16:9). 1 px = 0.5 pt in PowerPoint.
   ========================================================================== */
(function () {
  const R = TGC.R, B = TGC.BRAND;
  const W = 1920, H = 1080, M = 110;

  const DECK_THEMES = {
    blueprint: { name: "Blueprint Blue", dark: TGC.THEMES.blueprint },
    slate:     { name: "Slate",          dark: TGC.THEMES.slate },
    charcoal:  { name: "Charcoal",       dark: TGC.THEMES.charcoal }
  };
  const LIGHT = TGC.THEMES.white;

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
  function darkBg(th) {
    return shape(ctx => { R.paintBackground(ctx, W, H, th); R.swoosh(ctx, W, H, th, "bottom-right"); });
  }
  function lightChrome(deck, index, opts) {
    opts = opts || {};
    return [
      shape(ctx => { ctx.fillStyle = "#FFFFFF"; ctx.fillRect(0, 0, W, H); R.bottomWave(ctx, W, H, 70); }),
      logoOp("Color", "mark", W - M, 64, 74, "right"),
      txt("footerL", `THE GARRETT COMPANIES  |  ${(deck.title || "").toUpperCase()}`, "subhead", 17, "#333E48", M, H - 112, 1100, 30, { lines: 1, caps: true, fixed: true }),
      txt("footerR", `${B.websiteDisplay}   ${String(index + 1).padStart(2, "0")}`, "subhead", 17, "#0070B9", W - M - 600, H - 112, 600, 30, { lines: 1, align: "right", fixed: true })
    ];
  }
  function titleWithBar(title, x, y, w, color, size) {
    return [
      shape(ctx => R.goldBar(ctx, x - 40, y + 6, size * 0.92, 14, "#FDB82B")),
      txt("title", title, "headline", size || 96, color || "#333E48", x, y, w, size * 1.0, { caps: true, lines: 1, min: 56 })
    ];
  }
  const lines = v => (Array.isArray(v) ? v : String(v || "").split("\n")).map(s => s.trim()).filter(Boolean);

  /* ----------------------------------------------------------- layouts */
  const L = {};
  L.title = (s, deck) => {
    const th = DECK_THEMES[deck.theme || "blueprint"].dark;
    return [
      darkBg(th),
      logoOp("Reverse", "horizontal", M, 90, 64),
      shape(ctx => R.goldBar(ctx, M, 380, 300, 16, "#FDB82B")),
      txt("eyebrow", s.eyebrow, "subhead", 34, th.eyebrow, M + 50, 372, 1100, 44, { caps: true, lines: 1 }),
      txt("title", s.title, "headline", 150, "#FFFFFF", M + 50, 430, 1150, 400, { caps: true, lines: 3, min: 80, valign: "top" }),
      txt("subtitle", s.subtitle, "subhead", 42, th.sub === "#FFFFFF" ? "#E6E7E8" : th.sub, M + 50, 790, 1100, 120, { lines: 2, min: 28 }),
      txt("presenter", s.presenter, "body", 30, "#E6E7E8", M + 50, 930, 1100, 50, { lines: 1 })
    ];
  };
  L.section = (s, deck, i) => {
    const th = TGC.THEMES.slate;
    return [
      darkBg(th),
      txt("number", s.number || String(i).padStart(2, "0"), "headline", 320, "#FDB82B", M, 230, 600, 320, { lines: 1, caps: true }),
      shape(ctx => { ctx.fillStyle = "#6EBCE9"; ctx.fillRect(M, 590, 220, 14); }),
      txt("title", s.title, "headline", 130, "#FFFFFF", M, 630, 1300, 260, { caps: true, lines: 2, min: 70 }),
      txt("subtitle", s.subtitle, "subhead", 40, "#6EBCE9", M, 900, 1300, 100, { lines: 2, min: 26 }),
      logoOp("Reverse", "mark", W - M, 90, 120, "right")
    ];
  };
  L.bullets = (s, deck, i) => {
    const items = lines(s.bullets).slice(0, 6);
    return [
      ...lightChrome(deck, i),
      ...titleWithBar(s.title, M + 40, 96, 1500),
      txt("bullets", items.join("\n"), "body", 42, "#333E48", M + 40, 270, 1560, 640, { bullets: true, lines: 12, min: 26, bulletColor: "#0070B9" })
    ];
  };
  L.image = (s, deck, i) => {
    const items = lines(s.bullets).slice(0, 4);
    const px = 1010, d = 110;
    return [
      ...lightChrome(deck, i).filter(o => o.key !== "footerR" && !(o.t === "image" && o.key.startsWith("logo:mark"))),
      shape((ctx, sp) => {
        ctx.save(); ctx.beginPath(); ctx.moveTo(px + d, 0); ctx.lineTo(W, 0); ctx.lineTo(W, H); ctx.lineTo(px - d, H); ctx.closePath(); ctx.clip();
        const ph = sp.photos && sp.photos[s._photoKey];
        if (ph) R.cover(ctx, ph, px - d, 0, W - px + d, H, s.crop); else R.placeholder(ctx, px - d, 0, W - px + d, H, "ADD A PHOTO");
        ctx.restore();
        ctx.fillStyle = "#6EBCE9"; ctx.beginPath(); ctx.moveTo(px + d, 0); ctx.lineTo(px + d + 22, 0); ctx.lineTo(px - d + 22, H); ctx.lineTo(px - d, H); ctx.closePath(); ctx.fill();
      }),
      ...titleWithBar(s.title, M + 40, 96, px - d - M - 80, "#333E48", 88),
      txt("body", s.body, "body", 36, "#333E48", M + 40, 250, px - d - M - 120, items.length ? 300 : 620, { lines: items.length ? 6 : 12, min: 24 }),
      items.length ? txt("bullets", items.join("\n"), "subhead", 34, "#333E48", M + 40, 590, px - d - M - 120, 330, { bullets: true, lines: 8, min: 22, bulletColor: "#FDB82B" }) : null
    ].filter(Boolean);
  };
  L.stats = (s, deck, i) => {
    const stats = lines(s.stats).slice(0, 4).map(l => { const [v, ...rest] = l.split("|"); return { v: (v || "").trim(), l: rest.join("|").trim() }; });
    const n = Math.max(1, stats.length), gap = 36, tw = (W - M * 2 - 80 - gap * (n - 1)) / n, ty = 300, thh = 520;
    const ops = [...lightChrome(deck, i), ...titleWithBar(s.title, M + 40, 96, 1500)];
    stats.forEach((st, k) => {
      const x = M + 40 + k * (tw + gap);
      ops.push(shape(ctx => { ctx.fillStyle = "#333E48"; ctx.fillRect(x, ty, tw, thh); R.texture(ctx, "blueprintLines", x, ty, tw, thh, 0.12); ctx.fillStyle = "#FDB82B"; ctx.fillRect(x, ty, tw, 12); }));
      ops.push(txt("stat" + k, st.v, "headline", n > 3 ? 150 : 190, "#FDB82B", x + 44, ty + 70, tw - 88, 210, { caps: true, lines: 1, min: 70 }));
      ops.push(txt("label" + k, st.l, "subhead", 34, "#FFFFFF", x + 44, ty + 310, tw - 88, 170, { caps: true, lines: 3, min: 20 }));
    });
    return ops;
  };
  L.quote = (s, deck) => {
    const th = DECK_THEMES[deck.theme || "blueprint"].dark;
    const q = (s.quote || "").replace(/^["\u201c]|["\u201d]$/g, "");
    return [
      darkBg(th),
      txt("mark", "\u201c", "headline", 360, "#FDB82B", M, 70, 300, 300, { lines: 1 }),
      txt("quote", q ? q + "\u201d" : "", "subhead", 64, "#FFFFFF", M + 20, 330, 1450, 420, { lines: 6, min: 34 }),
      shape(ctx => { ctx.fillStyle = "#FDB82B"; ctx.fillRect(M + 20, 790, 160, 12); }),
      txt("attribution", s.attribution, "headline", 52, th.sub === "#FFFFFF" ? "#6EBCE9" : th.sub, M + 20, 830, 1300, 70, { caps: true, lines: 1 }),
      logoOp("Reverse", "horizontal", M, H - 150, 56)
    ];
  };
  L.closing = (s, deck) => {
    const th = TGC.THEMES.slate;
    const ops = [
      shape(ctx => { R.paintBackground(ctx, W, H, th); R.bottomWave(ctx, W, H, 90); }),
      logoOp("Reverse", "stacked", W / 2, 110, 250, "center"),
      txt("title", s.title || "THANK YOU", "headline", 130, "#FFFFFF", 260, 420, W - 520, 150, { caps: true, lines: 1, align: "center", min: 70 }),
      txt("subtitle", s.subtitle, "subhead", 40, "#6EBCE9", 260, 580, W - 520, 110, { lines: 2, align: "center", min: 26 }),
      txt("contact", `${B.websiteDisplay}   |   ${B.phone}`, "subhead", 30, "#FDB82B", 260, 720, W - 520, 50, { lines: 1, align: "center", fixed: true })
    ];
    const cw = (W - M * 2) / 4;
    B.offices.forEach((o, k) => {
      ops.push(txt("office" + k, `${o.city.toUpperCase()}\n${o.lines.join("\n")}`, "body", 22, "#E6E7E8", M + k * cw, 860, cw - 30, 110, { lines: 3, align: "center", fixed: true, firstLineRole: "subhead" }));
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
      if (op.t === "shape") op.draw(ctx, { photos });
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
      slide.background = { data: c.toDataURL("image/png") };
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
      title: "Quarterly Update", theme: "blueprint",
      slides: [
        { layout: "title", eyebrow: "THE GARRETT COMPANIES", title: "Quarterly Update", subtitle: "Relentless pursuit of excellence", presenter: "Presented by Your Name  |  Month 2027" },
        { layout: "section", number: "01", title: "Where We Stand", subtitle: "Portfolio, people, and progress" },
        { layout: "bullets", title: "Key Highlights", bullets: "First highlight goes here\nSecond highlight goes here\nThird highlight goes here" },
        { layout: "stats", title: "By the Numbers", stats: "20,000+ | Apartment homes delivered\n22 | States\n4 | Headquarters offices" },
        { layout: "closing", title: "Thank You", subtitle: "One team moving forward together." }
      ]
    };
  }

  TGC.DECK = { W, H, DECK_THEMES, L, build, renderSlide, exportPPTX, newDeck, lines };
})();
