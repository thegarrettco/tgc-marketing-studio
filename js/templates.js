/* ==========================================================================
   TGC MARKETING STUDIO — TEMPLATES
   One editorial frame shared by every layout, so a feed of TGC posts reads
   as a single, consistent system:

     ┌──────────────────────────────┐
     │ ── LABEL                     │  gold rule + tracked label, top-left
     │                              │
     │        (open space)          │  room to breathe is the luxury
     │                              │
     │ HEADLINE SET LARGE           │  message anchored low
     │ One supporting line.         │
     │ CALL TO ACTION  ──>          │
     │ ──────────────────────────── │  hairline
     │ [logo]          WEBSITE / EHO│  footer
     └──────────────────────────────┘

   Users (and Claude) only supply words, a photo, a layout and a theme.
   ========================================================================== */
(function () {
  const R = TGC.R, B = TGC.BRAND;

  /* ------------------------------------------------------------ geometry */
  function geo(W, H, spec) {
    const s = Math.min(W, H), ar = W / H;
    const orient = ar > 2.2 ? "wide" : ar > 1.15 ? "landscape" : ar < 0.86 ? "portrait" : "square";
    const story = H / W > 1.7;
    const print = spec.format === "flyer";
    const m = s * (orient === "wide" ? 0.085 : orient === "landscape" ? 0.08 : 0.075);
    const safeTop = story ? H * 0.1 : 0;
    const safeBottom = story ? H * 0.11 : 0;
    const logoH = s * (orient === "wide" ? 0.07 : orient === "landscape" ? 0.052 : print ? 0.036 : 0.042);
    const logoY = H - safeBottom - m - logoH;
    const hairY = logoY - s * (orient === "wide" ? 0 : 0.034);
    const k = story ? 1.28 : orient === "portrait" ? 1.06 : 1;       // type scale
    return { W, H, s, ar, orient, story, print, m, k, safeTop, safeBottom, logoH, logoY, hairY,
             top: safeTop + m, bottom: hairY - s * 0.06 };
  }
  const wideish = g => g.orient === "landscape" || g.orient === "wide";

  /* ----------------------------------------------------------- the frame */
  function label(ctx, g, th, text, x, y, maxW, color) {
    if (!text) return 0;
    const s = g.s, size = s * 0.021 * g.k, lw = s * 0.045, gap = s * 0.018;
    const f = R.fit(ctx, text, "eyebrow", maxW - lw - gap, size, s * 0.015, 1, true);
    if (!f) return 0;
    ctx.fillStyle = color || th.eyebrow;
    ctx.fillRect(x, y + f.size * 0.42, lw, Math.max(2, s * 0.0028));
    R.drawFitted(ctx, f, x + lw + gap, y - f.size * 0.08, color || th.eyebrow);
    return f.size * 1.1;
  }
  function footer(ctx, g, th, spec, x0, x1) {
    x0 = x0 == null ? g.m : x0; x1 = x1 == null ? g.W - g.m : x1;
    if (g.orient !== "wide") { ctx.fillStyle = th.hair; ctx.fillRect(x0, g.hairY, x1 - x0, Math.max(1, g.s * 0.0014)); }
    const lg = R.logo(ctx, th, x0, g.logoY, g.logoH, { kind: "horizontal", noTab: true });
    if (spec.housing) {
      const img = R.assets["housing:" + (th.housing || "white")];
      const ratio = img ? img.width / img.height : 3.8;
      let hh = g.logoH * 1.05;
      const room = x1 - (lg.x + lg.w + g.logoH);
      if (hh * ratio > room) hh = Math.max(g.logoH * 0.6, room / ratio);
      R.housing(ctx, th, x1, g.logoY + (g.logoH - hh) / 2, hh, "right");
    } else if (spec.showWebsite !== false) {
      R.setText(ctx, "eyebrow", g.logoH * 0.3, th.muted);
      ctx.textAlign = "right"; ctx.fillText(B.websiteDisplay, x1, g.logoY + g.logoH * 0.62); ctx.textAlign = "left";
    }
  }

  /* ------------------------------------------------------------- blocks */
  function cta(text, th, g) {
    let f = null; const s = g.s;
    return { key: "cta", kind: "custom", gap: s * 0.03,
      measure(ctx, w, k) {
        if (!text) return 0;
        f = R.fit(ctx, text, "headline", w * 0.8, s * 0.034 * g.k * k, s * 0.022, 1, true);
        return f ? f.size * 1.05 : 0;
      },
      draw(ctx, x, y) {
        if (!f) return;
        R.setText(ctx, "headline", f.size, th.accent);
        if ("letterSpacing" in ctx) ctx.letterSpacing = (f.size * 0.06).toFixed(1) + "px";
        const t = f.lines[0]; ctx.fillText(t, x, y + f.size * 0.86);
        const tw = ctx.measureText(t).width, ax = x + tw + f.size * 0.45, ay = y + f.size * 0.48, al = f.size * 1.15;
        ctx.strokeStyle = th.accent; ctx.lineWidth = Math.max(2, f.size * 0.08); ctx.lineCap = "round"; ctx.lineJoin = "round";
        ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(ax + al, ay);
        ctx.moveTo(ax + al - f.size * 0.3, ay - f.size * 0.26); ctx.lineTo(ax + al, ay); ctx.lineTo(ax + al - f.size * 0.3, ay + f.size * 0.26); ctx.stroke();
      } };
  }
  function blocks(spec, th, g, o) {
    o = o || {};
    const f = spec.fields || {}, s = g.s, k = g.k;
    const long = g.story || g.orient === "portrait" || g.print;
    const hl = (g.orient === "wide" ? 0.16 : g.orient === "landscape" ? 0.118 : long ? 0.128 : 0.112) * (o.big || 1) * k;
    return {
      headline: { key: "headline", role: "headline", text: f.headline, caps: true, color: o.ink || th.ink, max: s * hl, min: s * 0.05, lines: o.hlLines || (long ? 4 : 3), gap: s * 0.032 },
      body:     { key: "body", role: "body", lock: true, text: f.body, color: o.body || th.body, max: s * (g.print ? 0.027 : 0.029) * k, min: s * 0.019, lines: wideish(g) ? 3 : 4, gap: s * 0.042, width: wideish(g) ? 1 : 0.86 },
      cta:      f.cta ? cta(f.cta, o.accentTheme || th, g) : null,
      details:  { key: "details", role: "eyebrow", lock: true, text: f.details, caps: true, color: o.muted || th.muted, max: s * 0.018 * k, min: s * 0.014, lines: 2, gap: 0 }
    };
  }
  /* Message area: bottom-anchored between the label and the footer. */
  function run(g, ctx, rect, list, opts, alsoDrop) {
    const drop = g.orient === "wide" ? ["body", "details"].concat(alsoDrop || []) : [];
    const hidden = [];
    list = list.filter(b => { if (!b) return false; if (drop.includes(b.key) && b.text && String(b.text).trim()) { hidden.push(b.key); return false; } return true; });
    const res = R.stack(ctx, rect, list, Object.assign({ valign: "bottom" }, opts));
    res.hidden = hidden;
    return res;
  }
  const area = (g, x, w, labelH) => ({ x, y: g.top + labelH + g.s * 0.05, w, h: g.bottom - (g.top + labelH + g.s * 0.05) });

  /* Photo with a polished, even scrim (darkest where the words sit). */
  function photoScrim(ctx, g, th, x, y, w, h, side) {
    const c = R.hexToRgb(th.scrim || "#151C22");
    ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
    ctx.fillStyle = `rgba(${c},0.12)`; ctx.fillRect(x, y, w, h);
    let lg;
    if (side === "left") { lg = ctx.createLinearGradient(x, 0, x + w * 0.72, 0); }
    else { lg = ctx.createLinearGradient(0, y + h, 0, y + h * 0.3); }
    lg.addColorStop(0, `rgba(${c},0.9)`); lg.addColorStop(0.5, `rgba(${c},0.55)`); lg.addColorStop(1, `rgba(${c},0)`);
    ctx.fillStyle = lg; ctx.fillRect(x, y, w, h);
    const tg = ctx.createLinearGradient(0, y, 0, y + h * 0.24);
    tg.addColorStop(0, `rgba(${c},0.5)`); tg.addColorStop(1, `rgba(${c},0)`);
    ctx.fillStyle = tg; ctx.fillRect(x, y, w, h * 0.24);
    ctx.restore();
  }
  const ON_PHOTO = { ink: "#FFFFFF", body: "rgba(255,255,255,0.88)", muted: "rgba(255,255,255,0.7)", eyebrow: "#FDB82B", accent: "#FDB82B",
                     hair: "rgba(255,255,255,0.28)", logo: "reverse", housing: "white", dark: true };

  /* Photography behind any layout. Dark themes: full-bleed photo under a brand
     tint (the photo reads as texture, the type stays crisp). White theme: a clean
     photo band on top (tall formats) or on the right (wide formats).            */
  function backdrop(ctx, g, spec, th) {
    R.paintBackground(ctx, g.W, g.H, th);
    const fr = { top: g.top, right: g.W - g.m, band: null };
    const ph = spec._photo;
    if (ph) {
      if (th.dark) {
        R.cover(ctx, ph, 0, 0, g.W, g.H, spec.crop);
        const [a, b] = (Array.isArray(th.bg) ? th.bg : [th.bg, th.bg]).map(R.hexToRgb);
        const gr = ctx.createLinearGradient(0, 0, g.W * 0.4, g.H);
        gr.addColorStop(0, `rgba(${a},0.78)`); gr.addColorStop(0.55, `rgba(${b},0.86)`); gr.addColorStop(1, `rgba(${b},0.94)`);
        ctx.fillStyle = gr; ctx.fillRect(0, 0, g.W, g.H);
      } else if (wideish(g)) {
        const px = Math.round(g.W * (g.orient === "wide" ? 0.6 : 0.56));
        R.cover(ctx, ph, px, 0, g.W - px, g.H, spec.crop);
        fr.right = px - g.m;
      } else {
        const h = Math.round(g.H * (g.story ? 0.34 : g.orient === "portrait" || g.print ? 0.34 : 0.3));
        R.cover(ctx, ph, 0, 0, g.W, h, spec.crop);
        fr.top = Math.max(g.top, h + g.s * 0.055);
      }
    }
    fr.g = Object.assign({}, g, { top: fr.top });
    return fr;
  }

  /* ============================================================ LAYOUTS */
  const T = {};

  /* Statement — type-led ------------------------------------------------ */
  T.statement = function (ctx, g, spec, th) {
    const fr = backdrop(ctx, g, spec, th); g = fr.g;
    const f = spec.fields || {};
    const w = Math.min((wideish(g) ? 0.62 : 0.86) * g.W - g.m, fr.right - g.m);
    const lh = label(ctx, g, th, f.eyebrow, g.m, g.top, w);
    const b = blocks(spec, th, g, { big: 1.1 });
    const res = run(g, ctx, area(g, g.m, w, lh), [b.headline, b.body, b.cta, b.details]);
    footer(ctx, g, th, spec, g.m, fr.right);
    return res;
  };

  /* Full Photo — edge to edge ------------------------------------------- */
  T.photo = function (ctx, g, spec, th) {
    const t = Object.assign({}, th, ON_PHOTO, { scrim: th.scrim });
    ctx.fillStyle = "#2B343D"; ctx.fillRect(0, 0, g.W, g.H);
    if (spec._photo) R.cover(ctx, spec._photo, 0, 0, g.W, g.H, spec.crop); else R.placeholder(ctx, 0, 0, g.W, g.H);
    photoScrim(ctx, g, t, 0, 0, g.W, g.H, wideish(g) ? "left" : "bottom");
    const f = spec.fields || {};
    const w = (wideish(g) ? 0.6 : 0.86) * g.W - g.m;
    const lh = label(ctx, g, t, f.eyebrow, g.m, g.top, w);
    const b = blocks(spec, t, g, { big: 1.05 });
    const res = run(g, ctx, area(g, g.m, w, lh), [b.headline, b.body, b.cta, b.details]);
    footer(ctx, g, t, spec);
    return res;
  };

  /* Framed Photo — magazine layout -------------------------------------- */
  T.framed = function (ctx, g, spec, th) {
    R.paintBackground(ctx, g.W, g.H, th);
    const f = spec.fields || {}, s = g.s;
    let res;
    if (wideish(g)) {
      const px = Math.round(g.W * 0.5), py = g.orient === "wide" ? 0 : g.m, pw = g.W - px - (g.orient === "wide" ? 0 : g.m), ph = g.H - py * 2;
      if (spec._photo) R.cover(ctx, spec._photo, px, py, pw, ph, spec.crop); else R.placeholder(ctx, px, py, pw, ph);
      const w = px - g.m * 2;
      const lh = label(ctx, g, th, f.eyebrow, g.m, g.top, w);
      const b = blocks(spec, th, g);
      res = run(g, ctx, area(g, g.m, w, lh), [b.headline, b.body, b.cta, b.details]);
      footer(ctx, g, th, spec, g.m, px - g.m);
    } else {
      const ph = Math.round(g.H * (g.story ? 0.4 : g.orient === "portrait" ? 0.46 : 0.42));
      const py = g.top;
      if (spec._photo) R.cover(ctx, spec._photo, g.m, py, g.W - g.m * 2, ph, spec.crop); else R.placeholder(ctx, g.m, py, g.W - g.m * 2, ph);
      const y0 = py + ph + s * 0.06;
      const lh = label(ctx, g, th, f.eyebrow, g.m, y0, g.W - g.m * 2);
      const b = blocks(spec, th, g, { hlLines: g.story ? 3 : 2, big: 0.88 });
      const y1 = y0 + lh + s * 0.035;
      res = run(g, ctx, { x: g.m, y: y1, w: g.W - g.m * 2, h: g.bottom - y1 }, [b.headline, b.body, b.cta, b.details], { valign: "top" });
      footer(ctx, g, th, spec);
    }
    return res;
  };

  /* Big Number ----------------------------------------------------------- */
  T.stat = function (ctx, g, spec, th) {
    const fr = backdrop(ctx, g, spec, th); g = fr.g;
    const f = spec.fields || {}, s = g.s;
    const w = Math.min((wideish(g) ? 0.66 : 0.86) * g.W - g.m, fr.right - g.m);
    const lh = label(ctx, g, th, f.eyebrow, g.m, g.top, w);
    const b = blocks(spec, th, g);
    const list = [
      { key: "statValue", role: "headline", text: f.statValue, caps: true, color: th.accent, max: s * (g.orient === "wide" ? 0.4 : 0.3) * g.k, min: s * 0.12, lines: 1, gap: s * 0.018 },
      { key: "statLabel", role: "eyebrow", text: f.statLabel, caps: true, color: th.ink, max: s * 0.03 * g.k, min: s * 0.019, lines: 2, gap: s * 0.04 },
      b.body, b.details
    ];
    const res = run(g, ctx, area(g, g.m, w, lh), list);
    footer(ctx, g, th, spec, g.m, fr.right);
    return res;
  };

  /* Spotlight — a person ------------------------------------------------- */
  T.spotlight = function (ctx, g, spec, th) {
    R.paintBackground(ctx, g.W, g.H, th);
    const f = spec.fields || {}, s = g.s;
    const quote = f.quote ? "\u201c" + f.quote.replace(/^["\u201c]|["\u201d]$/g, "") + "\u201d" : "";
    const list = () => [
      { key: "name", role: "headline", text: f.name, caps: true, color: th.ink, max: s * 0.082 * g.k, min: s * 0.045, lines: 2, gap: s * 0.014 },
      { key: "role", role: "subhead", text: f.role, color: th.accent, max: s * 0.026 * g.k, min: s * 0.018, lines: 2, gap: s * 0.04 },
      { key: "quote", role: "body", text: quote, color: th.body, max: s * 0.028 * g.k, min: s * 0.018, lines: wideish(g) ? 4 : 6, gap: 0 }
    ];
    let res;
    if (g.orient === "square" || wideish(g)) {
      const pw = Math.round(g.W * (g.orient === "square" ? 0.46 : 0.4));
      if (spec._photo) R.cover(ctx, spec._photo, 0, 0, pw, g.H, spec.crop); else R.placeholder(ctx, 0, 0, pw, g.H);
      const x = pw + g.m, w = g.W - x - g.m;
      const lh = label(ctx, g, th, f.eyebrow, x, g.top, w);
      res = run(g, ctx, area(g, x, w, lh), list(), null, ["quote"]);
      footer(ctx, g, th, spec, x, g.W - g.m);
    } else {
      const ph = Math.round(g.H * (g.story ? 0.5 : 0.5));
      if (spec._photo) R.cover(ctx, spec._photo, 0, 0, g.W, ph, spec.crop); else R.placeholder(ctx, 0, 0, g.W, ph);
      const y0 = ph + s * 0.065;
      const lh = label(ctx, g, th, f.eyebrow, g.m, y0, g.W - g.m * 2);
      const y1 = y0 + lh + s * 0.035;
      res = run(g, ctx, { x: g.m, y: y1, w: g.W - g.m * 2, h: g.bottom - y1 }, list(), { valign: "top" });
      footer(ctx, g, th, spec);
    }
    return res;
  };

  /* Event — date-led -------------------------------------------------------- */
  T.event = function (ctx, g, spec, th) {
    const fr = backdrop(ctx, g, spec, th); g = fr.g;
    const f = spec.fields || {}, s = g.s;
    const w = Math.min((wideish(g) ? 0.64 : 0.86) * g.W - g.m, fr.right - g.m);
    const lh = label(ctx, g, th, f.eyebrow, g.m, g.top, w);
    const b = blocks(spec, th, g, { hlLines: 3 });
    const meta = [f.time, f.location].filter(Boolean).join("   \u00b7   ");
    const list = [
      { key: "date", role: "headline", text: f.date, caps: true, color: th.accent, max: s * 0.062 * g.k, min: s * 0.036, lines: 1, gap: s * 0.022 },
      b.headline,
      { key: "location", role: "eyebrow", text: meta, caps: true, color: th.body, max: s * 0.022 * g.k, min: s * 0.016, lines: 2, gap: s * 0.045 },
      b.cta, b.details
    ];
    const res = run(g, ctx, area(g, g.m, w, lh), list);
    footer(ctx, g, th, spec, g.m, fr.right);
    return res;
  };

  /* Key Points — numbered, editorial ----------------------------------------- */
  T.points = function (ctx, g, spec, th) {
    const fr = backdrop(ctx, g, spec, th); g = fr.g;
    const f = spec.fields || {}, s = g.s;
    const w = Math.min((wideish(g) ? 0.66 : 0.86) * g.W - g.m, fr.right - g.m);
    const lh = label(ctx, g, th, f.eyebrow, g.m, g.top, w);
    const b = blocks(spec, th, g, { hlLines: 3, big: 0.82 });
    b.headline.gap = s * 0.05;
    const items = (Array.isArray(f.bullets) ? f.bullets : String(f.bullets || "").split("\n")).map(t => t.trim()).filter(Boolean).slice(0, 4);
    let fits = [];
    const list = items.length ? {
      key: "bullets", kind: "custom", gap: s * 0.045,
      measure(ctx2, w2, kk) {
        const nw = s * 0.07;
        fits = items.map(t => R.fit(ctx2, t, "subhead", w2 - nw, s * 0.03 * g.k * kk, s * 0.019, 2, false));
        this._over = fits.some(x => x && x.overflow);
        this._pad = s * 0.026 * kk;
        return fits.reduce((h, x) => h + (x ? x.h : 0) + this._pad * 2, 0);
      },
      draw(ctx2, x, y, w2, kk) {
        const nw = s * 0.07; let yy = y;
        fits.forEach((ft, i) => {
          ctx2.fillStyle = th.hair; ctx2.fillRect(x, yy, w2, Math.max(1, s * 0.0014));
          const top = yy + this._pad;
          R.setText(ctx2, "headline", ft.size * 1.05, th.accent);
          ctx2.fillText(String(i + 1).padStart(2, "0"), x, top + ft.size * 0.95);
          R.drawFitted(ctx2, ft, x + nw, top, th.ink);
          yy = top + ft.h + this._pad;
        });
      }
    } : null;
    const res = run(g, ctx, area(g, g.m, w, lh), [b.headline, list, b.cta]);
    if (list && list._over) res.overflow.push("bullets");
    footer(ctx, g, th, spec, g.m, fr.right);
    return res;
  };

  /* A drawn opening quote mark (type faces vary too much to trust the glyph). */
  function quoteMark(color, size) {
    return { key: "quoteMark", kind: "custom", gap: size * 0.45,
      measure: (ctx, w, k) => size * k,
      draw(ctx, x, y, w, k) {
        const h = size * k, r = h * 0.26;
        ctx.fillStyle = color;
        [0, h * 0.78].forEach(dx => {
          const cx = x + dx + r, cy = y + h - r;
          ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
          ctx.beginPath();
          ctx.moveTo(cx - r, cy);
          ctx.quadraticCurveTo(cx - r, y + h * 0.12, cx + r * 0.9, y);
          ctx.lineTo(cx + r * 1.05, y + h * 0.13);
          ctx.quadraticCurveTo(cx - r * 0.05, y + h * 0.3, cx + r * 0.2, cy - r * 0.6);
          ctx.closePath(); ctx.fill();
        });
      } };
  }

  /* Quote --------------------------------------------------------------------- */
  T.quote = function (ctx, g, spec, th) {
    const fr = backdrop(ctx, g, spec, th); g = fr.g;
    const f = spec.fields || {}, s = g.s;
    const q = (f.quote || "").replace(/^["\u201c]|["\u201d]$/g, "");
    const w = Math.min((wideish(g) ? 0.72 : 0.86) * g.W - g.m, fr.right - g.m);
    const lh = label(ctx, g, th, f.eyebrow, g.m, g.top, w);
    const list = [
      quoteMark(th.accent, s * (g.orient === "wide" ? 0.05 : 0.07)),
      { key: "quote", role: "body", text: q ? q + "\u201d" : "", color: th.ink, max: s * (g.orient === "wide" ? 0.044 : 0.05) * g.k, min: s * 0.026, lines: g.orient === "wide" ? 3 : 6, gap: s * 0.045 },
      { key: "name", role: "headline", text: f.name, caps: true, color: th.accent, max: s * 0.04 * g.k, min: s * 0.026, lines: 1, gap: s * 0.008 },
      { key: "role", role: "body", text: f.role, color: th.muted, max: s * 0.024 * g.k, min: s * 0.017, lines: 2, gap: 0 }
    ];
    const res = run(g, ctx, area(g, g.m, w, lh), list);
    footer(ctx, g, th, spec, g.m, fr.right);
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
    const th = TGC.THEMES[spec.theme] || TGC.THEMES[TGC.THEME_ALIASES[spec.theme]] || TGC.THEMES.slate;
    spec._photo = spec.photo ? await R.loadImage(spec.photo) : null;
    const g = geo(W, H, spec);
    const id = TGC.TEMPLATES[spec.template] ? spec.template : (TGC.TEMPLATE_ALIASES[spec.template] || "statement");
    const res = T[id](ctx, g, spec, th) || { overflow: [] };
    res.geo = g;
    return res;
  }

  TGC.TPL = { draw, geo, T };
})();
