/* ==========================================================================
   TGC MARKETING STUDIO — RENDER ENGINE
   Canvas helpers shared by every template. Brand rules that can be enforced
   in code live here: font roles, logo choice and clear space, approved
   textures, text fitting (never shrink below a readable minimum), scrims on
   photos, and fair-housing marks.
   ========================================================================== */
(function () {
  const B = TGC.BRAND;

  /* ---------------------------------------------------------------- fonts */
  const FONT = {
    headline: { stack: '"TGC Headline","Barlow Condensed","DIN Condensed","Arial Narrow",sans-serif', weight: 700, lh: 0.92, track: 0.01 },
    subhead:  { stack: '"TGC Subhead","Inter","Helvetica Neue",Helvetica,Arial,sans-serif',          weight: 700, lh: 1.18, track: 0.02 },
    body:     { stack: '"TGC Body","Questrial","Century Gothic",sans-serif',                         weight: 400, lh: 1.42, track: 0 },
    accent:   { stack: '"TGC Accent","Kaushan Script",cursive',                                       weight: 400, lh: 1.05, track: 0 },
    eyebrow:  { stack: '"TGC Subhead","Inter","Helvetica Neue",Helvetica,Arial,sans-serif',          weight: 700, lh: 1.2,  track: 0.16 }
  };
  function font(role, size) { const f = FONT[role]; return `${f.weight} ${Math.round(size)}px ${f.stack}`; }

  async function loadFonts() {
    const probes = [];
    for (const role of Object.keys(FONT).filter(r => r !== "eyebrow")) {
      const f = FONT[role];
      f.stack.split(",").slice(0, 2).forEach(fam => probes.push(`${f.weight} 40px ${fam.trim()}`));
    }
    await Promise.all(probes.map(p => document.fonts.load(p).catch(() => null)));
    if (document.fonts.ready) await document.fonts.ready;
  }

  /* --------------------------------------------------------------- images */
  const cache = new Map();
  function loadImage(src) {
    if (!src) return Promise.resolve(null);
    if (cache.has(src)) return cache.get(src);
    const p = new Promise(res => {
      const img = new Image();
      if (!src.startsWith("data:") && !src.startsWith("blob:")) img.crossOrigin = "anonymous";
      img.onload = () => res(img);
      img.onerror = () => { console.warn("[TGC] image failed", src); res(null); };
      img.src = src;
    });
    cache.set(src, p);
    return p;
  }
  const assets = {};
  async function preload() {
    const jobs = [];
    for (const [k, src] of Object.entries(B.logos)) jobs.push(loadImage(src).then(i => assets["logo:" + k] = i));
    for (const [k, t] of Object.entries(B.textures)) jobs.push(loadImage(t.src).then(i => assets["tex:" + k] = i));
    for (const [k, src] of Object.entries({ white: B.housing.white, black: B.housing.black })) jobs.push(loadImage(src).then(i => assets["housing:" + k] = i));
    await Promise.all(jobs);
    await loadFonts();
    return assets;
  }

  /* --------------------------------------------------------- text layout */
  function setText(ctx, role, size, color, caps) {
    ctx.font = font(role, size);
    ctx.fillStyle = color || "#000";
    ctx.textBaseline = "alphabetic";
    if ("letterSpacing" in ctx) ctx.letterSpacing = (FONT[role].track * size).toFixed(2) + "px";
  }
  function prep(text, caps) {
    text = (text || "").replace(/\s+\n/g, "\n").trim();
    return caps ? text.toUpperCase() : text;
  }
  function wrap(ctx, text, maxW) {
    const out = [];
    for (const para of text.split("\n")) {
      const words = para.split(/\s+/).filter(Boolean);
      let line = "";
      for (const w of words) {
        const t = line ? line + " " + w : w;
        if (ctx.measureText(t).width <= maxW + 1 || !line) {
          line = t;
          // a single word wider than the box gets broken (rare: URLs)
          if (ctx.measureText(line).width > maxW + 1 && line.indexOf(" ") < 0) {
            let cut = line;
            while (cut.length > 1 && ctx.measureText(cut + "-").width > maxW) cut = cut.slice(0, -1);
            out.push(cut + "-"); line = line.slice(cut.length);
          }
        } else { out.push(line); line = w; }
      }
      out.push(line);
    }
    return out.filter((l, i, a) => l !== "" || (i > 0 && i < a.length - 1));
  }
  /* Fits text into width with a max line count, shrinking from max to min size. */
  function fit(ctx, text, role, maxW, maxSize, minSize, maxLines, caps) {
    text = prep(text, caps);
    if (!text) return null;
    let size = maxSize, lines;
    for (;;) {
      setText(ctx, role, size);
      lines = wrap(ctx, text, maxW);
      const widest = Math.max(...lines.map(l => ctx.measureText(l).width));
      const longestWord = Math.max(0, ...text.split(/\s+/).map(w => ctx.measureText(w).width));
      if ((lines.length <= maxLines && widest <= maxW + 1 && longestWord <= maxW + 1) || size <= minSize) break;
      size = Math.max(minSize, size * 0.94);
    }
    const lh = FONT[role].lh * size;
    const overflow = lines.length > maxLines;
    if (overflow) lines = lines.slice(0, maxLines);
    return { text, role, size, lines, lh, h: lines.length * lh, overflow, caps };
  }
  function drawFitted(ctx, f, x, y, color, align) {
    if (!f) return 0;
    setText(ctx, f.role, f.size, color);
    ctx.textAlign = align || "left";
    // first baseline sits at ~0.8 of the line for caps fonts
    let by = y + f.size * (f.role === "headline" ? 0.86 : f.role === "accent" ? 0.9 : 0.92);
    for (const l of f.lines) { ctx.fillText(l, x, by); by += f.lh; }
    ctx.textAlign = "left";
    return f.h;
  }

  /* ------------------------------------------------------------- stacking
     blocks: [{key, kind:'text'|'custom', role, text, caps, color, max, min,
               lines, gap, align, measure(ctx,w,scale)->h, draw(ctx,x,y,w,scale)}]
     Shrinks everything uniformly until it fits the rect. */
  function stack(ctx, rect, blocks, opts) {
    opts = opts || {};
    const align = opts.align || "left", valign = opts.valign || "center";
    blocks = blocks.filter(b => b && (b.kind === "custom" || (b.text && String(b.text).trim())));
    let scale = 1, measured, total;
    for (;;) {
      measured = blocks.map(b => {
        if (b.kind === "custom") return { b, h: b.measure(ctx, rect.w, scale) };
        const sc = b.lock ? Math.max(scale, 0.9) : scale;   // locked blocks (supporting copy) stay readable; headlines flex
        const f = fit(ctx, b.text, b.role, b.width ? b.width * rect.w : rect.w, b.max * sc, Math.max(b.min, b.max * sc * 0.55), b.lines || 3, b.caps);
        return { b, f, h: f ? f.h : 0 };
      });
      total = measured.reduce((s, m, i) => s + m.h + (i < measured.length - 1 ? (m.b.gap || 0) * scale : 0), 0);
      const anyLineOverflow = measured.some(m => m.f && m.f.overflow);
      if ((total <= rect.h && !anyLineOverflow) || scale <= 0.62) break;
      scale -= 0.04;
    }
    const overflow = [];
    measured.forEach(m => { if (m.f && m.f.overflow) overflow.push(m.b.key); });
    if (total > rect.h + 2) overflow.push(...measured.filter(m => m.b.key).map(m => m.b.key).slice(-1));
    let y = rect.y;
    if (valign === "center") y = rect.y + Math.max(0, (rect.h - total) / 2);
    if (valign === "bottom") y = rect.y + Math.max(0, rect.h - total);
    const placed = [];
    measured.forEach((m, i) => {
      const x = align === "center" ? rect.x + rect.w / 2 : align === "right" ? rect.x + rect.w : rect.x;
      if (m.b.kind === "custom") m.b.draw(ctx, rect.x, y, rect.w, scale);
      else drawFitted(ctx, m.f, x, y, m.b.color, align);
      placed.push({ key: m.b.key, y, h: m.h });
      y += m.h + (m.b.gap || 0) * scale;
    });
    return { overflow, scale, placed, top: placed.length ? placed[0].y : rect.y, bottom: y };
  }

  /* ------------------------------------------------------------- drawing */
  function cover(ctx, img, x, y, w, h, crop) {
    if (!img) return;
    crop = crop || {};
    const zoom = Math.max(1, (crop.zoom || 100) / 100);
    const s = Math.max(w / img.width, h / img.height) * zoom;
    const dw = img.width * s, dh = img.height * s;
    const px = (crop.x == null ? 50 : crop.x) / 100, py = (crop.y == null ? 50 : crop.y) / 100;
    const dx = x - (dw - w) * px, dy = y - (dh - h) * py;
    ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
    ctx.drawImage(img, dx, dy, dw, dh);
    ctx.restore();
  }
  function texture(ctx, key, x, y, w, h, alpha, tileScale) {
    const img = assets["tex:" + key];
    if (!img) return;
    ctx.save();
    ctx.globalAlpha = alpha == null ? 1 : alpha;
    ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
    if (key.startsWith("concrete")) { ctx.filter = `blur(${Math.max(0.5, Math.max(w, h) / 1400).toFixed(2)}px)`; cover(ctx, img, x - 4, y - 4, w + 8, h + 8); ctx.filter = "none"; }
    else {
      const t = tileScale || Math.max(w, h) / 1000;   // one grid tile sized to the long side
      const tw = img.width * t, th = img.height * t;
      // anchor the grid's open corner bottom-left so the pattern reads like the brand book
      for (let ty = y; ty < y + h; ty += th) for (let tx = x; tx < x + w; tx += tw) ctx.drawImage(img, tx, ty, tw, th);
    }
    ctx.restore();
  }
  /* Solid themes use a soft diagonal gradient (top-left light to bottom-right
     deep). It reads as rich and photographic instead of flat. */
  function fillBg(ctx, x, y, w, h, bg) {
    if (Array.isArray(bg)) {
      const g = ctx.createLinearGradient(x, y, x + w * 0.55, y + h);
      g.addColorStop(0, bg[0]); g.addColorStop(1, bg[1]);
      ctx.fillStyle = g;
    } else ctx.fillStyle = bg;
    ctx.fillRect(x, y, w, h);
  }
  function paintBackground(ctx, W, H, theme, spec) {
    fillBg(ctx, 0, 0, W, H, theme.bg);
    if (theme.texture) texture(ctx, theme.texture, 0, 0, W, H, theme.textureAlpha == null ? 1 : theme.textureAlpha);

  }
  /* Full-bleed photo with an on-brand scrim so text always stays legible. */
  function photoBackground(ctx, W, H, img, crop, tint, strength) {
    ctx.fillStyle = "#333E48"; ctx.fillRect(0, 0, W, H);
    if (img) cover(ctx, img, 0, 0, W, H, crop);
    const g = ctx.createLinearGradient(0, 0, W * 0.25, H);
    const c = hexToRgb(tint || "#333E48");
    const s = strength == null ? 0.78 : strength;
    g.addColorStop(0, `rgba(${c},${s * 0.55})`);
    g.addColorStop(0.45, `rgba(${c},${s * 0.8})`);
    g.addColorStop(1, `rgba(${c},${s})`);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  }
  function hexToRgb(hex) { const n = parseInt(hex.replace("#", ""), 16); return `${(n >> 16) & 255},${(n >> 8) & 255},${n & 255}`; }
  function roundRect(ctx, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  }

  /* The brand "swoosh": two sweeping bands echoing the logo-mark's arcs. */
  function swoosh(ctx, W, H, theme, where) {
    const s = Math.min(W, H);
    ctx.save();
    if (where === "bottom-right" || !where) {
      ctx.fillStyle = theme.shape;
      ctx.beginPath();
      ctx.moveTo(W, H - s * 0.62);
      ctx.bezierCurveTo(W - s * 0.12, H - s * 0.30, W - s * 0.42, H - s * 0.08, W - s * 0.86, H);
      ctx.lineTo(W, H); ctx.closePath(); ctx.fill();
      ctx.fillStyle = theme.shape2;
      ctx.beginPath();
      ctx.moveTo(W, H - s * 0.70);
      ctx.bezierCurveTo(W - s * 0.15, H - s * 0.34, W - s * 0.48, H - s * 0.10, W - s * 0.95, H);
      ctx.lineTo(W - s * 0.91, H);
      ctx.bezierCurveTo(W - s * 0.44, H - s * 0.09, W - s * 0.13, H - s * 0.31, W, H - s * 0.655);
      ctx.closePath(); ctx.fill();
    }
    ctx.restore();
  }
  /* Soft blue wave along the bottom edge, from the brand book page footer. */
  function bottomWave(ctx, W, H, depth) {
    const d = depth || Math.min(W, H) * 0.07;
    const g = ctx.createLinearGradient(0, 0, W, 0);
    g.addColorStop(0, "#0070B9"); g.addColorStop(1, "#6EBCE9");
    ctx.save(); ctx.fillStyle = g;
    ctx.beginPath(); ctx.moveTo(0, H); ctx.lineTo(0, H - d * 0.25);
    ctx.bezierCurveTo(W * 0.35, H - d * 0.15, W * 0.7, H - d * 0.55, W, H - d);
    ctx.lineTo(W, H); ctx.closePath(); ctx.fill(); ctx.restore();
  }
  /* Thin gradient strip along the bottom edge: the Studio's one signature accent. */
  function strip(ctx, W, H, colors, h) {
    const g = ctx.createLinearGradient(0, 0, W, 0);
    g.addColorStop(0, colors[0]); g.addColorStop(1, colors[1] || colors[0]);
    ctx.fillStyle = g; ctx.fillRect(0, H - h, W, h);
  }
  /* Gold vertical bar used beside headings throughout the brand book. */
  function goldBar(ctx, x, y, h, w, color) { ctx.fillStyle = color || "#FDB82B"; ctx.fillRect(x, y, w, h); }

  /* --------------------------------------------------------------- logos
     The only place a logo is ever drawn. Picks the correct colorway for the
     theme, keeps proportions, and reserves clear space. */
  function logo(ctx, theme, x, y, height, opts) {
    opts = opts || {};
    const kind = opts.kind || "horizontal";
    let variant = theme.logo === "color" || theme.logo === "color-tab" ? "Color" : "Reverse";
    if (opts.forceVariant) variant = opts.forceVariant;
    const key = kind === "mark" ? (variant === "Color" ? "markColor" : "markWhite") : kind + variant;
    const img = assets["logo:" + key];
    if (!img) return { x, y, w: 0, h: 0 };
    const h = height, w = img.width / img.height * h;
    let dx = x;
    if (opts.align === "right") dx = x - w;
    if (opts.align === "center") dx = x - w / 2;
    if (theme.logo === "color-tab" && !opts.noTab) {
      const pad = h * 0.5;            // clear space = half the logo height
      ctx.save(); ctx.fillStyle = "#FFFFFF";
      roundRect(ctx, dx - pad, y - pad, w + pad * 2, h + pad * 2, h * 0.18); ctx.fill(); ctx.restore();
    }
    ctx.save(); ctx.shadowColor = "transparent"; ctx.globalAlpha = 1;
    ctx.drawImage(img, dx, y, w, h); ctx.restore();
    return { x: dx, y, w, h };
  }
  function housing(ctx, theme, x, y, height, align) {
    const img = assets["housing:" + (theme.housing || "white")];
    if (!img) return { w: 0, h: 0 };
    const w = img.width / img.height * height;
    const dx = align === "right" ? x - w : align === "center" ? x - w / 2 : x;
    ctx.drawImage(img, dx, y, w, height);
    return { x: dx, y, w, h: height };
  }

  function circlePhoto(ctx, img, cx, cy, r, crop, ringColor, ring2) {
    ctx.save();
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.closePath();
    ctx.fillStyle = "#7792A5"; ctx.fill(); ctx.clip();
    if (img) cover(ctx, img, cx - r, cy - r, r * 2, r * 2, crop);
    ctx.restore();
    ctx.save();
    ctx.lineWidth = r * 0.035; ctx.strokeStyle = ringColor || "#0070B9";
    ctx.beginPath(); ctx.arc(cx, cy, r + ctx.lineWidth / 2, 0, Math.PI * 2); ctx.stroke();
    if (ring2) {   // an open arc, a nod to the logo-mark
      ctx.lineWidth = r * 0.035; ctx.strokeStyle = ring2; ctx.lineCap = "round";
      ctx.beginPath(); ctx.arc(cx, cy, r * 1.17, Math.PI * 0.95, Math.PI * 1.75); ctx.stroke();
      ctx.beginPath(); ctx.arc(cx, cy, r * 1.17, Math.PI * 0.05, Math.PI * 0.55); ctx.stroke();
    }
    ctx.restore();
  }
  /* Shown until a photo is added: quiet, obviously a slot, never mistaken for art. */
  function placeholder(ctx, x, y, w, h, label) {
    ctx.save();
    const g = ctx.createLinearGradient(x, y, x + w, y + h);
    g.addColorStop(0, "#8FA4B4"); g.addColorStop(1, "#6C8394");
    ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
    const k = Math.min(w, h);
    ctx.strokeStyle = "rgba(255,255,255,0.55)"; ctx.lineWidth = Math.max(2, k * 0.006);
    const cx = x + w / 2, cy = y + h / 2 - k * 0.03, r = k * 0.06;
    roundRect(ctx, cx - r * 1.3, cy - r, r * 2.6, r * 2, r * 0.3); ctx.stroke();
    ctx.beginPath(); ctx.arc(cx, cy, r * 0.55, 0, Math.PI * 2); ctx.stroke();
    setText(ctx, "eyebrow", Math.max(10, k * 0.03), "rgba(255,255,255,0.85)");
    ctx.textAlign = "center"; ctx.fillText(label || "ADD A PHOTO", cx, cy + r * 2.1); ctx.textAlign = "left";
    ctx.restore();
  }

  TGC.R = { FONT, font, loadFonts, loadImage, preload, assets, setText, prep, wrap, fit, drawFitted, stack, cover, texture,
            fillBg, paintBackground, photoBackground, hexToRgb, roundRect, swoosh, bottomWave, strip, goldBar, logo, housing, circlePhoto, placeholder };
})();
