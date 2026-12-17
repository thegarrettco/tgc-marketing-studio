/* ==========================================================================
   TGC MARKETING STUDIO — TEMPLATES
   Each template is a locked layout. Users (and Claude) only ever supply
   content, a template id, and an approved theme id. Every template adapts to
   every format: square, portrait, story, landscape, wide banner, flyer.
   ========================================================================== */
(function () {
  const R = TGC.R, B = TGC.BRAND;

  /* ------------------------------------------------------------ geometry */
  function geo(W, H, spec) {
    const s = Math.min(W, H), ar = W / H;
    const orient = ar > 2.2 ? "wide" : ar > 1.15 ? "landscape" : ar < 0.86 ? "portrait" : "square";
    const story = H / W > 1.7;
    const print = spec.format === "flyer";
    const m = s * (orient === "wide" ? 0.085 : print ? 0.075 : 0.068);
    const safeTop = story ? H * 0.105 : 0;
    const safeBottom = story ? H * 0.135 : 0;
    const logoH = s * (orient === "wide" ? 0.08 : orient === "landscape" ? 0.068 : print ? 0.048 : 0.056);
    const waveDepth = s * 0.07;
    const footerLift = (spec._wave ? waveDepth * 0.9 : 0);
    const footerY = H - safeBottom - m - logoH - footerLift;
    return { W, H, s, ar, orient, story, print, m, safeTop, safeBottom, logoH, footerY,
             top: safeTop + m, bottom: footerY - m * 0.55, barW: s * 0.012, barGap: s * 0.028 };
  }

  /* Wide banners are glanced at: small copy (body, details) is left off and
     reported so the Brand Check can tell the user. */
  function stackT(g, ctx, rect, blocks, opts) {
    const drop = g.orient === "wide" ? ["body", "details"] : [];
    const hidden = [];
    blocks = blocks.filter(b => { if (b && drop.includes(b.key) && b.text && String(b.text).trim()) { hidden.push(b.key); return false; } return true; });
    const res = R.stack(ctx, rect, blocks, opts);
    res.hidden = hidden;
    return res;
  }

  /* ------------------------------------------------------------- footer */
  function footer(ctx, g, th, spec, opts) {
    opts = opts || {};
    const y = g.footerY;
    const x0 = opts.x == null ? g.m : opts.x;
    const lg = R.logo(ctx, th, x0, y, g.logoH, { kind: "horizontal" });
    const right = opts.right == null ? g.W - g.m : opts.right;
    if (spec.housing) {
      let hh = g.logoH * 1.15;
      const img = R.assets["housing:" + (th.housing || "white")];
      const ratio = img ? img.width / img.height : 3.8;
      const room = right - (lg.x + lg.w + g.logoH * 0.6);
      if (hh * ratio > room) hh = Math.max(g.logoH * 0.7, room / ratio);
      if (opts.housingTab && hh * ratio > room) {
        // not enough room in the text panel: set the marks on a tab in the corner
        const tw = g.logoH * 1.1 * ratio, pad = g.logoH * 0.35, tx = g.W - g.m - tw, ty = y + (g.logoH - g.logoH * 1.1) / 2;
        ctx.fillStyle = opts.housingTab; R.roundRect(ctx, tx - pad, ty - pad, tw + pad * 2, g.logoH * 1.1 + pad * 2, pad * 0.6); ctx.fill();
        R.housing(ctx, th, tx, ty, g.logoH * 1.1, "left");
      } else R.housing(ctx, th, right, y + (g.logoH - hh) / 2, hh, "right");
    } else if (spec.showWebsite !== false) {
      R.setText(ctx, "subhead", g.logoH * 0.34, th.body);
      ctx.textAlign = "right";
      ctx.fillText(B.websiteDisplay, right, y + g.logoH * 0.62);
      ctx.textAlign = "left";
    }
    return lg;
  }

  /* ------------------------------------------------------- block makers */
  function ctaBlock(text, th, s, key) {
    let f = null;
    return {
      key: key || "cta", kind: "custom",
      measure(ctx, w, k) {
        if (!text) return 0;
        f = R.fit(ctx, text, "headline", w * 0.92, s * 0.046 * k, s * 0.026, 1, true);
        return f ? f.size * 1.0 + f.size * 0.62 * 2 : 0;
      },
      draw(ctx, x, y, w, k, align) {
        if (!f) return;
        R.setText(ctx, "headline", f.size, "#333E48");
        const tw = ctx.measureText(f.lines[0]).width, pad = f.size * 0.62;
        const bw = tw + pad * 2.2, bh = f.size + pad * 2;
        const bx = this.align === "center" ? x + (w - bw) / 2 : x;
        ctx.fillStyle = th.ctaBg || "#FDB82B"; ctx.fillRect(bx, y, bw, bh);
        R.setText(ctx, "headline", f.size, th.ctaInk || "#333E48");
        ctx.fillText(f.lines[0], bx + pad * 1.1, y + pad + f.size * 0.86);
      }
    };
  }
  function rule(color, s, wFrac, align) {
    return { kind: "custom", measure: (ctx, w, k) => s * 0.006 * k + 2,
             draw(ctx, x, y, w, k) { const rw = s * (wFrac || 0.12); ctx.fillStyle = color;
               ctx.fillRect(align === "center" ? x + (w - rw) / 2 : x, y, rw, Math.max(3, s * 0.006 * k)); } };
  }
  function std(spec, th, g, o) {
    o = o || {};
    const f = spec.fields || {}, s = g.s, big = (o.big || 1);
    const boost = g.story ? 1.2 : g.orient === "portrait" ? 1.08 : 1;
    const hl = g.orient === "wide" ? 0.15 : g.orient === "landscape" ? 0.125 : 0.125;
    return {
      eyebrow: { key: "eyebrow", role: "subhead", text: f.eyebrow, caps: true, color: th.eyebrow, max: s * 0.034 * boost, min: s * 0.02, lines: 1, gap: s * 0.024 },
      headline:{ key: "headline", role: "headline", text: f.headline, caps: true, color: th.ink, max: s * hl * big * boost, min: s * 0.05, lines: o.hlLines || (g.story || g.orient === "portrait" ? 4 : 3), gap: s * 0.006 },
      accent:  { key: "accent", role: "accent", text: f.accent, color: th.accent, max: s * 0.085 * boost, min: s * 0.04, lines: 1, gap: s * 0.03 },
      subhead: { key: "subhead", role: "subhead", text: f.subhead, color: th.sub, max: s * 0.042 * boost, min: s * 0.024, lines: 2, gap: s * 0.022 },
      body:    { key: "body", role: "body", text: f.body, color: th.body, max: s * (g.print ? 0.03 : 0.034) * boost, min: s * 0.02, lines: g.orient === "wide" ? 2 : g.orient === "landscape" ? 3 : 6, gap: s * 0.036 },
      cta:     f.cta ? Object.assign(ctaBlock(f.cta, th, s), { gap: s * 0.03 }) : null,
      details: { key: "details", role: "subhead", text: f.details, color: th.body, max: s * 0.026, min: s * 0.017, lines: 2, gap: 0 }
    };
  }
  /* Draws the brand-book gold bar beside the eyebrow + headline. */
  function barFor(ctx, res, g, th, x) {
    const keys = ["eyebrow", "headline", "statValue", "name", "quoteMark"];
    const parts = res.placed.filter(p => keys.includes(p.key));
    if (!parts.length) return;
    const top = parts[0].y, bot = parts[parts.length - 1].y + parts[parts.length - 1].h;
    R.goldBar(ctx, x - g.barGap - g.barW, top, bot - top, g.barW, th.rule);
  }
  function decorate(ctx, g, th, spec, hasPhoto) {
    if (hasPhoto) return;
    if (th.dark) R.swoosh(ctx, g.W, g.H, th, "bottom-right");
    else R.bottomWave(ctx, g.W, g.H, g.s * 0.07);
  }
  function background(ctx, g, th, spec) {
    const img = spec._photo;
    if (img && (th.photo || spec.photoAsBackground)) { R.photoBackground(ctx, g.W, g.H, img, spec.crop, th.photo ? "#333E48" : th.bg, th.photo ? 0.72 : 0.86); return true; }
    R.paintBackground(ctx, g.W, g.H, th, spec);
    return false;
  }
  function textRect(g, o) {
    o = o || {};
    const x = g.m + (o.bar ? g.barW + g.barGap : 0);
    const wFrac = o.wFrac || (g.orient === "wide" ? 0.6 : g.orient === "landscape" ? 0.62 : 0.8);
    return { x, y: g.top, w: g.W * wFrac - (x - g.m), h: g.bottom - g.top };
  }
  function cornerIcon(ctx, g, th, key) {
    if (!key || !B.icons[key]) return;
    const size = g.s * (g.orient === "wide" ? 0.16 : 0.12);
    R.icon(ctx, key, g.W - g.m - size * 0.62, g.top + size * 0.62, size, th.dark ? "#FFFFFF" : "#FFFFFF");
  }

  /* ============================================================ TEMPLATES */
  const T = {};

  /* Bold Statement ------------------------------------------------------ */
  T["headline"] = function (ctx, g, spec, th) {
    const photo = background(ctx, g, th, spec);
    decorate(ctx, g, th, spec, photo);
    const b = std(spec, th, g, { big: 1.08 });
    const rect = textRect(g, { bar: true });
    const res = stackT(g, ctx, rect, [b.eyebrow, b.headline, b.accent, b.subhead, b.body, b.cta, b.details], { valign: "center" });
    barFor(ctx, res, g, th, rect.x);
    footer(ctx, g, th, spec);
    return res;
  };

  /* Photo Feature -------------------------------------------------------- */
  T["photo-split"] = function (ctx, g, spec, th) {
    const { W, H, s } = g;
    const panel = th.photo ? TGC.THEMES.slate : th;
    const img = spec._photo;
    let res;
    if (g.orient === "landscape" || g.orient === "wide") {
      const px = W * (g.orient === "wide" ? 0.5 : 0.47), d = s * 0.12;
      if (img) R.cover(ctx, img, px - d, 0, W - px + d, H, spec.crop); else R.placeholder(ctx, px - d, 0, W - px + d, H);
      ctx.save(); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(px + d, 0); ctx.lineTo(px - d, H); ctx.lineTo(0, H); ctx.closePath(); ctx.clip();
      R.paintBackground(ctx, W, H, panel, spec); ctx.restore();
      ctx.fillStyle = panel.shape2; ctx.beginPath();
      ctx.moveTo(px + d, 0); ctx.lineTo(px + d + s * 0.022, 0); ctx.lineTo(px - d + s * 0.022, H); ctx.lineTo(px - d, H); ctx.closePath(); ctx.fill();
      const b = std(spec, panel, g);
      const rect = { x: g.m + g.barW + g.barGap, y: g.top, w: px - d - g.m * 1.6 - g.barW - g.barGap, h: g.bottom - g.top };
      res = stackT(g, ctx, rect, [b.eyebrow, b.headline, b.accent, b.subhead, b.body, b.cta, b.details], { valign: "center" });
      barFor(ctx, res, g, panel, rect.x);
      footer(ctx, g, panel, spec, { right: px - d - g.m * 0.4, housingTab: panel.bg });
    } else {
      const ph = H * (g.story ? 0.4 : g.orient === "portrait" ? 0.46 : 0.43), d = s * 0.06;
      if (img) R.cover(ctx, img, 0, 0, W, ph + d, spec.crop); else R.placeholder(ctx, 0, 0, W, ph + d);
      ctx.save(); ctx.beginPath(); ctx.moveTo(0, ph + d); ctx.lineTo(W, ph - d); ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath(); ctx.clip();
      R.paintBackground(ctx, W, H, panel, spec); ctx.restore();
      ctx.fillStyle = panel.shape2; ctx.beginPath();
      ctx.moveTo(0, ph + d); ctx.lineTo(W, ph - d); ctx.lineTo(W, ph - d - s * 0.02); ctx.lineTo(0, ph + d - s * 0.02); ctx.closePath(); ctx.fill();
      const b = std(spec, panel, g, { hlLines: 2 });
      b.body.lines = g.story ? 5 : 3;
      const rect = { x: g.m + g.barW + g.barGap, y: ph + d + g.m * 0.55, w: W - g.m * 2 - g.barW - g.barGap, h: g.bottom - (ph + d + g.m * 0.55) };
      res = stackT(g, ctx, rect, [b.eyebrow, b.headline, b.accent, b.subhead, b.body, b.cta, b.details], { valign: "center" });
      barFor(ctx, res, g, panel, rect.x);
      footer(ctx, g, panel, spec);
    }
    return res;
  };

  /* Big Number ----------------------------------------------------------- */
  T["stat"] = function (ctx, g, spec, th) {
    const photo = background(ctx, g, th, spec);
    decorate(ctx, g, th, spec, photo);
    const f = spec.fields || {}, s = g.s;
    const b = std(spec, th, g);
    const statMax = g.orient === "wide" ? 0.36 : g.orient === "landscape" ? 0.30 : 0.30;
    const blocks = [
      b.eyebrow,
      { key: "statValue", role: "headline", text: f.statValue, caps: true, color: th.accent, max: s * statMax, min: s * 0.12, lines: 1, gap: s * 0.004 },
      { key: "statLabel", role: "subhead", text: f.statLabel, caps: true, color: th.ink, max: s * 0.044, min: s * 0.024, lines: 2, gap: s * 0.03 },
      f.headline || f.body ? Object.assign(rule(th.rule, s, 0.1), { gap: s * 0.03 }) : null,
      Object.assign({}, b.headline, { max: s * 0.07, color: th.sub, lines: 2, gap: s * 0.018 }),
      b.body, b.details
    ];
    const rect = textRect(g, { bar: true, wFrac: g.orient === "wide" ? 0.62 : g.orient === "landscape" ? 0.66 : 0.8 });
    const res = stackT(g, ctx, rect, blocks, { valign: "center" });
    barFor(ctx, res, g, th, rect.x);
    cornerIcon(ctx, g, th, spec.icon);
    footer(ctx, g, th, spec);
    return res;
  };

  /* Team Spotlight -------------------------------------------------------- */
  T["spotlight"] = function (ctx, g, spec, th) {
    const { W, H, s } = g, f = spec.fields || {};
    background(ctx, Object.assign({}, g), Object.assign({}, th, { photo: false }), Object.assign({}, spec, { _photo: null }));
    if (th.dark) R.swoosh(ctx, W, H, th, "bottom-right"); else R.bottomWave(ctx, W, H, s * 0.07);
    const quote = f.quote ? "\u201c" + f.quote.replace(/^["\u201c]|["\u201d]$/g, "") + "\u201d" : "";
    const mk = (align) => [
      { key: "eyebrow", role: "subhead", text: f.eyebrow, caps: true, color: th.eyebrow, max: s * 0.032, min: s * 0.02, lines: 1, gap: s * 0.02 },
      { key: "accent", role: "accent", text: f.accent, color: th.accent, max: s * 0.075, min: s * 0.04, lines: 1, gap: s * 0.008 },
      { key: "name", role: "headline", text: f.name, caps: true, color: th.ink, max: s * 0.105, min: s * 0.05, lines: 2, gap: s * 0.008 },
      { key: "role", role: "subhead", text: f.role, color: th.sub, max: s * 0.036, min: s * 0.022, lines: 2, gap: s * 0.03 },
      { key: "quote", role: "body", text: quote, color: th.body, max: s * 0.032, min: s * 0.02, lines: g.orient === "landscape" || g.orient === "wide" ? 4 : 5, gap: s * 0.02 },
      { key: "details", role: "subhead", text: f.details, color: th.body, max: s * 0.024, min: s * 0.016, lines: 1, gap: 0 }
    ];
    let res;
    if (g.orient === "landscape" || g.orient === "wide") {
      const r = Math.min(H * 0.3, W * 0.17), cx = g.m + r * 1.3, cy = (g.top + g.bottom) / 2;
      R.circlePhoto(ctx, spec._photo, cx, cy, r, spec.crop, th.shape, th.rule);
      if (!spec._photo) { R.setText(ctx, "subhead", r * 0.16, "#FFFFFF"); ctx.textAlign = "center"; ctx.fillText("ADD A PHOTO", cx, cy); ctx.textAlign = "left"; }
      const x = cx + r * 1.5;
      res = stackT(g, ctx, { x, y: g.top, w: W - x - g.m, h: g.bottom - g.top }, mk("left"), { valign: "center" });
    } else {
      const r = s * (g.story ? 0.23 : g.orient === "portrait" ? 0.19 : 0.145);
      const cy = g.top + r * 1.22 + (g.story ? s * 0.03 : 0);
      R.circlePhoto(ctx, spec._photo, W / 2, cy, r, spec.crop, th.shape, th.rule);
      if (!spec._photo) { R.setText(ctx, "subhead", r * 0.16, "#FFFFFF"); ctx.textAlign = "center"; ctx.fillText("ADD A PHOTO", W / 2, cy); ctx.textAlign = "left"; }
      const y = cy + r * 1.3;
      res = stackT(g, ctx, { x: g.m * 1.2, y, w: W - g.m * 2.4, h: g.bottom - y }, mk("center"), { valign: "center", align: "center" });
    }
    footer(ctx, g, th, spec);
    return res;
  };

  /* Event / Save the Date --------------------------------------------------- */
  T["event"] = function (ctx, g, spec, th) {
    const photo = background(ctx, g, th, spec);
    decorate(ctx, g, th, spec, photo);
    const f = spec.fields || {}, s = g.s;
    const b = std(spec, th, g, { hlLines: 2 });
    let df = null, tf = null;
    const dateBlock = (f.date || f.time) ? {
      key: "date", kind: "custom", gap: s * 0.03,
      measure(ctx, w, k) {
        df = R.fit(ctx, f.date || "", "headline", w * 0.86, s * 0.085 * k, s * 0.04, 1, true);
        tf = f.time ? R.fit(ctx, f.time, "subhead", w * 0.86, s * 0.036 * k, s * 0.02, 1, true) : null;
        const pad = s * 0.032 * k;
        return pad * 2 + (df ? df.h : 0) + (tf ? tf.h + s * 0.012 * k : 0);
      },
      draw(ctx, x, y, w, k) {
        const pad = s * 0.032 * k;
        R.setText(ctx, "headline", df ? df.size : 10); const dw = df ? Math.max(...df.lines.map(l => ctx.measureText(l).width)) : 0;
        R.setText(ctx, "subhead", tf ? tf.size : 10); const tw = tf ? ctx.measureText(tf.lines[0]).width : 0;
        const bw = Math.max(dw, tw) + pad * 2.4, bh = this.measure(ctx, w, k);
        ctx.fillStyle = th.dark ? "#FDB82B" : "#333E48"; ctx.fillRect(x, y, bw, bh);
        let yy = y + pad;
        if (df) yy += R.drawFitted(ctx, df, x + pad * 1.2, yy, th.dark ? "#333E48" : "#FFFFFF");
        if (tf) R.drawFitted(ctx, tf, x + pad * 1.2, yy + s * 0.012 * k, th.dark ? "#333E48" : "#FDB82B");
      }
    } : null;
    const loc = { key: "location", role: "subhead", text: f.location, caps: true, color: th.ink, max: s * 0.036, min: s * 0.02, lines: 2, gap: s * 0.026 };
    const rect = textRect(g, { bar: true, wFrac: g.orient === "wide" ? 0.62 : g.orient === "landscape" ? 0.64 : 0.84 });
    const res = stackT(g, ctx, rect, [b.eyebrow, b.headline, b.accent, dateBlock, loc, b.body, b.cta, b.details], { valign: "center" });
    barFor(ctx, res, g, th, rect.x);
    cornerIcon(ctx, g, th, spec.icon);
    footer(ctx, g, th, spec);
    return res;
  };

  /* Benefits / Key Points -------------------------------------------------- */
  T["list"] = function (ctx, g, spec, th) {
    const photo = background(ctx, g, th, spec);
    decorate(ctx, g, th, spec, photo);
    const f = spec.fields || {}, s = g.s;
    const b = std(spec, th, g, { hlLines: 2, big: 0.9 });
    const items = (Array.isArray(f.bullets) ? f.bullets : String(f.bullets || "").split("\n")).map(t => t.trim()).filter(Boolean).slice(0, 4);
    const icons = spec.bulletIcons || [];
    let fits = [];
    const list = items.length ? {
      key: "bullets", kind: "custom", gap: s * 0.034,
      measure(ctx, w, k) {
        const isz = s * 0.075 * k;
        fits = items.map(t => R.fit(ctx, t, "subhead", w - isz * 1.75, s * 0.04 * k, s * 0.022, 2, false));
        this._over = fits.some(x => x && x.overflow);
        return fits.reduce((h, x) => h + Math.max(isz * 1.24, x ? x.h : 0), 0) + (items.length - 1) * s * 0.022 * k;
      },
      draw(ctx, x, y, w, k) {
        const isz = s * 0.075 * k; let yy = y;
        fits.forEach((ft, i) => {
          const rowH = Math.max(isz * 1.24, ft ? ft.h : 0);
          R.icon(ctx, icons[i] || spec.icon || "checkmark", x + isz * 0.62, yy + rowH / 2, isz, "#FFFFFF");
          if (ft) R.drawFitted(ctx, ft, x + isz * 1.75, yy + (rowH - ft.h) / 2, th.ink);
          yy += rowH + s * 0.022 * k;
        });
      }
    } : null;
    const rect = textRect(g, { bar: true, wFrac: g.orient === "wide" ? 0.64 : g.orient === "landscape" ? 0.7 : 0.86 });
    const res = stackT(g, ctx, rect, [b.eyebrow, b.headline, b.accent, list, b.cta, b.details], { valign: "center" });
    if (list && list._over) res.overflow.push("bullets");
    barFor(ctx, res, g, th, rect.x);
    footer(ctx, g, th, spec);
    return res;
  };

  /* Quote / Value ----------------------------------------------------------- */
  T["quote"] = function (ctx, g, spec, th) {
    const photo = background(ctx, g, th, spec);
    decorate(ctx, g, th, spec, photo);
    const f = spec.fields || {}, s = g.s;
    const q = (f.quote || "").replace(/^["\u201c]|["\u201d]$/g, "");
    const blocks = [
      { key: "eyebrow", role: "subhead", text: f.eyebrow, caps: true, color: th.eyebrow, max: s * 0.032, min: s * 0.02, lines: 1, gap: s * 0.01 },
      { key: "quoteMark", role: "headline", text: "\u201c", color: th.accent, max: s * 0.22, min: s * 0.12, lines: 1, gap: -s * 0.05 },
      { key: "quote", role: "subhead", text: q ? q + "\u201d" : "", color: th.ink, max: s * (g.orient === "wide" ? 0.05 : 0.058), min: s * 0.028, lines: g.orient === "wide" ? 3 : 6, gap: s * 0.04 },
      Object.assign(rule(th.rule, s, 0.08), { gap: s * 0.026 }),
      { key: "name", role: "headline", text: f.name, caps: true, color: th.sub, max: s * 0.05, min: s * 0.03, lines: 1, gap: s * 0.006 },
      { key: "role", role: "body", text: f.role, color: th.body, max: s * 0.03, min: s * 0.02, lines: 2, gap: 0 }
    ];
    const rect = textRect(g, { bar: true, wFrac: g.orient === "wide" ? 0.7 : 0.84 });
    const res = stackT(g, ctx, rect, blocks, { valign: "center" });
    barFor(ctx, res, g, th, rect.x);
    footer(ctx, g, th, spec);
    return res;
  };

  /* =============================================================== draw */
  async function draw(canvas, spec, opts) {
    const fmt = TGC.FORMATS[spec.format] || TGC.FORMATS["social-square"];
    const scale = (opts && opts.scale) || 1;
    const W = Math.round(fmt.w * scale), H = Math.round(fmt.h * scale);
    if (canvas.width !== W) canvas.width = W;
    if (canvas.height !== H) canvas.height = H;
    const ctx = canvas.getContext("2d");
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, W, H);
    const th = TGC.THEMES[spec.theme] || TGC.THEMES.blueprint;
    spec._photo = spec.photo ? await R.loadImage(spec.photo) : null;
    spec._wave = !th.dark && !(spec._photo && (th.photo || spec.photoAsBackground)) && spec.template !== "photo-split";
    const g = geo(W, H, spec);
    const fn = T[spec.template] || T.headline;
    const res = fn(ctx, g, spec, th) || { overflow: [] };
    res.geo = g;
    return res;
  }

  TGC.TPL = { draw, geo, T };
})();
