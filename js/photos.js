/* ==========================================================================
   TGC MARKETING STUDIO — PHOTO BANK
   Community and corporate photography from SharePoint, served through the
   Worker (see worker/worker.js and IT-REQUEST.md). Nothing here is stored
   in the repo; photos are fetched on demand and resized by SharePoint.
   ========================================================================== */
(function () {
  const CFG = window.TGC_CONFIG || {};
  const state = { status: "unknown", communities: [], byCommunity: {}, message: "" };
  const headers = () => (CFG.accessCode ? { "x-studio-access": CFG.accessCode } : {});
  const base = () => TGC.AI.workerBase();

  async function getJSON(path) {
    const res = await fetch(base() + path, { headers: headers() });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) { const e = new Error((data.error && data.error.message) || `Photo bank error (${res.status}).`); e.status = res.status; throw e; }
    return data;
  }

  /* Called once at start-up. Never throws. */
  async function init() {
    if (!TGC.AI.connected()) { state.status = "off"; state.message = "The Studio isn't connected to its Worker."; return state; }
    try {
      const s = await getJSON("/photos/status");
      if (!s.configured) { state.status = "off"; state.message = "The photo bank isn't connected yet. Upload a photo for now."; return state; }
      const c = await getJSON("/photos/communities");
      state.communities = c.communities || [];
      state.status = "on";
    } catch (e) {
      state.status = e.status === 404 ? "off" : "error";
      state.message = e.status === 404 ? "The Worker needs the latest worker.js to use the photo bank." : e.message;
    }
    return state;
  }
  const ready = () => state.status === "on";

  async function community(id) {
    if (!state.byCommunity[id]) state.byCommunity[id] = getJSON("/photos/community?id=" + encodeURIComponent(id)).then(d => d.photos || []);
    try { return await state.byCommunity[id]; } catch (e) { delete state.byCommunity[id]; throw e; }
  }
  const corporate = opts => getJSON("/photos/corporate?" + new URLSearchParams(Object.entries(opts || {}).filter(([, v]) => v)).toString());

  /* Image bytes -> data URL, so the photo works offline in My work and in exports. */
  const blobCache = new Map();
  async function imageBlob(id, size) {
    const key = size + ":" + id;
    if (!blobCache.has(key)) blobCache.set(key, fetch(base() + `/photos/image?id=${encodeURIComponent(id)}&size=${size}`, { headers: headers() })
      .then(r => { if (!r.ok) throw new Error("That photo couldn't be loaded."); return r.blob(); }));
    try { return await blobCache.get(key); } catch (e) { blobCache.delete(key); throw e; }
  }
  async function thumbURL(id) { return URL.createObjectURL(await imageBlob(id, "thumb")); }
  async function dataURL(id) {
    const blob = await imageBlob(id, "large");
    return new Promise((res, rej) => { const fr = new FileReader(); fr.onload = () => res(fr.result); fr.onerror = () => rej(fr.error); fr.readAsDataURL(blob); });
  }

  /* Fuzzy community lookup for Claude's answer ("Agave Ranch", "the gallery"...). */
  const norm = s => String(s || "").toLowerCase().replace(/^the\s+/, "").replace(/[^a-z0-9]+/g, " ").trim();
  function findCommunity(name) {
    const n = norm(name); if (!n) return null;
    return state.communities.find(c => norm(c.name) === n) || state.communities.find(c => norm(c.folder) === n)
      || state.communities.find(c => norm(c.name).includes(n) || n.includes(norm(c.name)))
      || state.communities.find(c => norm(c.area) === n) || null;
  }

  /* Best photo for a subject and format. `skip` lists ids already used. */
  const SOURCE_RANK = { featured: 0, professional: 1, lifestyle: 2, corporate: 1 };
  function pick(list, subject, format, skip) {
    const f = (TGC.FORMATS[format] || {}), wide = f.w && f.w / f.h > 1.1, tall = f.w && f.w / f.h < 0.9;
    const pool = list.filter(p => !(skip || []).includes(p.id));
    let cands = subject && subject !== "any" ? pool.filter(p => p.group === subject) : [];
    if (!cands.length) cands = pool.filter(p => p.group === "exterior" || p.group === "pool");
    if (!cands.length) cands = pool;
    const score = p => (SOURCE_RANK[p.source] || 1) * 2
      + (p.w && p.h ? (wide && p.w < p.h ? 3 : 0) + (tall && p.w > p.h * 1.2 ? 1 : 0) : 0)
      + (p.subject ? 0 : 1);
    return cands.slice().sort((a, b) => score(a) - score(b))[0] || null;
  }

  TGC.PHOTOS = { state, init, ready, community, corporate, thumbURL, dataURL, findCommunity, pick };
})();
