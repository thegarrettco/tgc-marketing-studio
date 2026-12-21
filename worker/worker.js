/* ==========================================================================
   TGC MARKETING STUDIO — CLOUDFLARE WORKER
   1. Claude proxy: keeps the Anthropic API key off the web page.
   2. Photo bank: reads community and corporate photography from the Marketing
      SharePoint library through Microsoft Graph (read-only, app-only access),
      and only ever serves images from the photo folders configured below.

   Secrets / variables (Cloudflare dashboard > Worker > Settings > Variables):
     ANTHROPIC_API_KEY   secret, required for Claude
     ALLOWED_ORIGINS     comma-separated sites allowed to use this Worker,
                         e.g. "https://thegarrettco.github.io"
     CLAUDE_MODEL        optional, defaults to claude-sonnet-5-5
     STUDIO_ACCESS_CODE  optional shared passcode (matches accessCode in js/config.js)

     Photo bank (all three needed; see IT-REQUEST.md):
     MS_TENANT_ID        Microsoft Entra tenant (directory) ID
     MS_CLIENT_ID        app registration's application (client) ID
     MS_CLIENT_SECRET    secret, the app registration's client secret
     Optional overrides:
     PHOTO_DRIVE_ID      Marketing document library drive ID
     COMMUNITIES_PATH    default "03 Residential/Communities"
     CORPORATE_PATH      default "01 Corporate/Photos_Videos/Photography"
   ========================================================================== */
const DEFAULT_MODEL = "claude-sonnet-5-5";
const MAX_BODY_BYTES = 200_000;
const MAX_TOKENS = 8000;
const GRAPH = "https://graph.microsoft.com/v1.0";
const DEFAULT_DRIVE = "b!TwURQ0-dAk6vyxZg_7N0SHtj9bIMNY9ImqkLT_GSoK3SVPkNFb1dRIilJg11nwZX";
const IMG = /\.(jpe?g|png|webp|heic|tiff?)$/i;
const SKIP_COMMUNITY = /^(z_|zz_|z |grill signs)|\bTBD\b/i;
const SKIP_SUBFOLDER = /original|raw|print|construction|manager|notes|video/i;

let tokenCache = null;            // { token, exp }
const itemCache = new Map();      // id -> item metadata (per Worker instance)

export default {
  async fetch(request, env, ctx) {
    const origin = request.headers.get("Origin") || "";
    const allowed = (env.ALLOWED_ORIGINS || "").split(",").map(s => s.trim()).filter(Boolean);
    const originOk = allowed.length === 0 || allowed.includes(origin);
    const cors = {
      // Echo the caller's origin so the browser can read our replies, including the
      // "not allowed" message below. Disallowed sites are still refused (403).
      "Access-Control-Allow-Origin": origin || "*",
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "content-type, x-studio-access",
      "Access-Control-Max-Age": "86400",
      "Vary": "Origin"
    };
    const json = (obj, status, extra) => new Response(JSON.stringify(obj), { status: status || 200, headers: { ...cors, "content-type": "application/json", ...(extra || {}) } });

    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
    const url = new URL(request.url);
    const photosReady = !!(env.MS_TENANT_ID && env.MS_CLIENT_ID && env.MS_CLIENT_SECRET);
    if (url.pathname === "/health") return json({ ok: true, model: env.CLAUDE_MODEL || DEFAULT_MODEL, apiKeySet: !!env.ANTHROPIC_API_KEY, photoBank: photosReady, allowedOrigins: allowed.length ? allowed : "any" });

    if (!originOk) return json({ error: { message: `This site (${origin || "unknown"}) isn't allowed to use the Studio's connection. In Cloudflare, add it to the Worker's ALLOWED_ORIGINS setting exactly as shown, then click Deploy.` } }, 403);
    if (env.STUDIO_ACCESS_CODE && request.headers.get("x-studio-access") !== env.STUDIO_ACCESS_CODE)
      return json({ error: { message: "Access code missing or incorrect." } }, 401);

    /* ------------------------------------------------------- photo bank */
    if (url.pathname.startsWith("/photos/")) {
      if (request.method !== "GET") return json({ error: { message: "Not found" } }, 404);
      if (url.pathname === "/photos/status") return json({ configured: photosReady });
      if (!photosReady) return json({ error: { message: "The photo bank isn't connected yet. See IT-REQUEST.md in the repo." }, configured: false }, 503);
      try {
        return await photos(url, env, ctx, cors, json);
      } catch (e) {
        const status = e.status || 502;
        return json({ error: { message: e.publicMessage || "The photo bank couldn't reach SharePoint. Try again in a moment." } }, status);
      }
    }

    /* ----------------------------------------------------------- Claude */
    if (url.pathname !== "/v1/messages" || request.method !== "POST") return json({ error: { message: "Not found" } }, 404);
    if (!env.ANTHROPIC_API_KEY) return json({ error: { message: "The Worker has no ANTHROPIC_API_KEY secret." } }, 500);

    const raw = await request.text();
    if (raw.length > MAX_BODY_BYTES) return json({ error: { message: "Request too large." } }, 413);
    let body;
    try { body = JSON.parse(raw); } catch (e) { return json({ error: { message: "Invalid JSON." } }, 400); }

    // Only the Studio's design tools may be used through this Worker.
    const toolNames = (body.tools || []).map(t => t && t.name);
    if (!toolNames.length || toolNames.some(n => !["create_marketing_piece", "create_presentation"].includes(n)))
      return json({ error: { message: "Unsupported request." } }, 400);

    const payload = {
      model: env.CLAUDE_MODEL || DEFAULT_MODEL,
      max_tokens: Math.min(Number(body.max_tokens) || 4096, MAX_TOKENS),
      system: body.system,
      messages: body.messages,
      tools: body.tools,
      tool_choice: body.tool_choice || { type: "auto" }
    };

    let res;
    try {
      res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "content-type": "application/json", "x-api-key": env.ANTHROPIC_API_KEY, "anthropic-version": "2023-06-01" },
        body: JSON.stringify(payload)
      });
    } catch (e) {
      return json({ error: { message: "The Worker couldn't reach Claude. Try again in a moment." } }, 502);
    }
    const text = await res.text();
    return new Response(text, { status: res.status, headers: { ...cors, "content-type": "application/json" } });
  }
};

/* =============================================================== PHOTOS */
function fail(status, publicMessage) { const e = new Error(publicMessage); e.status = status; e.publicMessage = publicMessage; return e; }
const cfg = env => ({
  drive: env.PHOTO_DRIVE_ID || DEFAULT_DRIVE,
  communities: (env.COMMUNITIES_PATH || "03 Residential/Communities").replace(/^\/|\/$/g, ""),
  corporate: (env.CORPORATE_PATH || "01 Corporate/Photos_Videos/Photography").replace(/^\/|\/$/g, "")
});
const encPath = p => p.split("/").map(encodeURIComponent).join("/");

async function token(env) {
  if (tokenCache && tokenCache.exp > Date.now() + 60_000) return tokenCache.token;
  const res = await fetch(`https://login.microsoftonline.com/${encodeURIComponent(env.MS_TENANT_ID)}/oauth2/v2.0/token`, {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ client_id: env.MS_CLIENT_ID, client_secret: env.MS_CLIENT_SECRET, scope: "https://graph.microsoft.com/.default", grant_type: "client_credentials" })
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.access_token) throw fail(502, "The photo bank couldn't sign in to Microsoft 365. Check MS_TENANT_ID, MS_CLIENT_ID and MS_CLIENT_SECRET on the Worker.");
  tokenCache = { token: data.access_token, exp: Date.now() + (data.expires_in || 3600) * 1000 };
  return tokenCache.token;
}
async function graph(env, path, opts) {
  const res = await fetch(GRAPH + path, { headers: { authorization: "Bearer " + await token(env) }, redirect: "follow", ...(opts || {}) });
  if (res.status === 404) return null;
  if (res.status === 401 || res.status === 403) throw fail(502, "The photo bank's Microsoft app doesn't have read access to the Marketing SharePoint site yet. See IT-REQUEST.md.");
  if (!res.ok) throw fail(502, "SharePoint returned an error. Try again in a moment.");
  return res;
}
const graphJSON = async (env, path) => { const r = await graph(env, path); return r ? r.json() : null; };

/* Cache JSON answers at the edge so browsing stays fast. */
async function cached(ctx, key, ttl, make) {
  const cache = caches.default, req = new Request("https://photo-cache.internal/" + key);
  const hit = await cache.match(req);
  if (hit) return hit.json();
  const val = await make();
  ctx.waitUntil(cache.put(req, new Response(JSON.stringify(val), { headers: { "content-type": "application/json", "cache-control": `public, max-age=${ttl}` } })));
  return val;
}

/* Every item served must live under one of the photo folders. */
const SELECT = "$select=id,name,file,folder,image,size,parentReference,lastModifiedDateTime";
async function itemMeta(env, id) {
  if (itemCache.has(id)) return itemCache.get(id);
  const it = await graphJSON(env, `/drives/${cfg(env).drive}/items/${encodeURIComponent(id)}?${SELECT}`);
  if (!it) throw fail(404, "That photo isn't available any more.");
  itemCache.set(id, it); if (itemCache.size > 2000) itemCache.clear();
  return it;
}
function pathOf(it) {
  let p = (it.parentReference && it.parentReference.path) || "";
  try { p = decodeURIComponent(p); } catch (e) { /* keep raw */ }
  const i = p.indexOf("root:"); return i >= 0 ? p.slice(i + 5).replace(/^\//, "") : "";
}
function scopeOf(env, it) {
  const c = cfg(env), full = (pathOf(it) + "/" + it.name).toLowerCase();
  if (full.startsWith(c.communities.toLowerCase() + "/")) return "community";
  if (full.startsWith(c.corporate.toLowerCase() + "/")) return "corporate";
  return null;
}

/* "Agave Ranch - Web Quality - 077 - 26 Exterior Pool.jpg" -> "Exterior Pool" */
function subjectOf(name) {
  let s = name.replace(/\.[a-z0-9]+$/i, "").replace(/-jpg$/i, "");
  const parts = s.split(/\s+-\s+/);
  s = parts[parts.length - 1].replace(/^[\d_.\s-]+/, "").replace(/[_]+/g, " ").trim();
  return s && !/^(img|dsc|dji|_mg)\s?\d*$/i.test(s) ? s : "";
}
function groupOf(subject, source) {
  const s = (subject || "").toLowerCase();
  if (/pool|spa\b|cabana|hot tub/.test(s)) return "pool";
  if (/exterior|front|sign|monument|aerial|drone|building|entry|elevation|facade|street|twilight|dusk|property/.test(s)) return "exterior";
  if (/kitchen|living|bed|bath|laundry|dining|breakfast|closet|unit|model|patio|balcony|interior|den\b|loft|townhome|flat/.test(s)) return "interiors";
  if (/club|leasing|lounge|fitness|gym|common|amenit|mail|package|play|dog|pet|grill|fire|courtyard|game|cowork|work|business|theater|theatre|yoga|bike|sauna|rooftop|park/.test(s)) return "amenities";
  return source === "lifestyle" ? "lifestyle" : "other";
}
const toPhoto = (it, source) => {
  const subject = subjectOf(it.name);
  return { id: it.id, name: it.name, subject, group: source === "lifestyle" && !/pool|exterior/.test(groupOf(subject)) ? "lifestyle" : groupOf(subject, source),
           source, w: it.image && it.image.width, h: it.image && it.image.height };
};
async function children(env, base, rel) {
  const c = cfg(env);
  const path = rel ? `/drives/${c.drive}/items/${encodeURIComponent(base)}:/${encPath(rel)}:/children` : `/drives/${c.drive}/items/${encodeURIComponent(base)}/children`;
  const out = []; let next = `${path}?${SELECT}&$top=999`;
  for (let page = 0; next && page < 5; page++) {
    const data = await graphJSON(env, next.replace(GRAPH, ""));
    if (!data) return page ? out : null;
    out.push(...(data.value || []));
    next = data["@odata.nextLink"] || null;
  }
  return out;
}
const images = list => (list || []).filter(it => it.file && IMG.test(it.name));
async function walkMatch(env, rootId, q) {
  const words = q.toLowerCase().split(/\s+/).filter(Boolean), hit = s => words.every(w => s.toLowerCase().includes(w));
  const out = [], queue = [{ id: rootId, match: false, depth: 0 }];
  for (let n = 0; queue.length && n < 60 && out.length < 120; n++) {
    const f = queue.shift(), list = await children(env, f.id) || [];
    for (const it of list) {
      if (it.folder && !/video/i.test(it.name) && f.depth < 4) queue.push({ id: it.id, match: f.match || hit(it.name), depth: f.depth + 1 });
      else if (it.file && IMG.test(it.name) && (f.match || hit(it.name))) out.push(it);
    }
  }
  return out;
}

async function photos(url, env, ctx, cors, json) {
  const c = cfg(env), p = url.pathname;

  /* List of communities (folders under 03 Residential/Communities). */
  if (p === "/photos/communities") {
    const list = await cached(ctx, "communities-v1", 3600, async () => {
      const items = await graphJSON(env, `/drives/${c.drive}/root:/${encPath(c.communities)}:/children?$select=id,name,folder&$top=999`);
      if (!items) throw fail(502, `Couldn't find the "${c.communities}" folder in SharePoint.`);
      return (items.value || []).filter(it => it.folder && !SKIP_COMMUNITY.test(it.name)).map(it => {
        const parts = it.name.split(/\s+-\s+/);
        return { id: it.id, folder: it.name, name: (parts[1] || parts[0]).trim(), area: parts.length > 1 ? parts[0].trim() : "" };
      }).sort((a, b) => a.name.localeCompare(b.name));
    });
    return json({ communities: list }, 200, { "cache-control": "private, max-age=600" });
  }

  /* Photos for one community: professional web-quality set first, then lifestyle. */
  if (p === "/photos/community") {
    const id = url.searchParams.get("id") || "";
    const folder = await itemMeta(env, id);
    if (!folder.folder || pathOf(folder).toLowerCase() !== c.communities.toLowerCase()) throw fail(404, "That community folder isn't in the photo bank.");
    const out = await cached(ctx, "community-v1-" + id, 1800, async () => {
      const seen = new Set(), photosOut = [];
      const add = (list, source) => images(list).forEach(it => {
        const key = it.name.toLowerCase().replace(/(web|print)\s*quality/g, "").replace(/[^a-z0-9]/g, "");
        if (seen.has(it.id) || seen.has(key)) return; seen.add(it.id); seen.add(key);
        photosOut.push(toPhoto(it, source));
      });
      const web = await children(env, id, "Photography/Professional Photography/Web Quality");
      if (web) {
        for (const sub of web.filter(it => it.folder && /select|gallery|website/i.test(it.name))) add(await children(env, sub.id), "featured");
        add(web, "professional");
      }
      if (photosOut.length < 6) {
        const pro = await children(env, id, "Photography/Professional Photography");
        if (pro) { add(pro, "professional"); for (const sub of pro.filter(it => it.folder && !SKIP_SUBFOLDER.test(it.name) && !/web quality/i.test(it.name)).slice(0, 4)) add(await children(env, sub.id), "professional"); }
      }
      const life = await children(env, id, "Photography/Lifestyle");
      if (life) add(life.slice(0, 200), "lifestyle");
      if (!photosOut.length) {
        const ph = await children(env, id, "Photography");
        if (ph) { add(ph, "professional"); for (const sub of ph.filter(it => it.folder && !SKIP_SUBFOLDER.test(it.name)).slice(0, 4)) add(await children(env, sub.id), "professional"); }
      }
      return { id, photos: photosOut.slice(0, 240) };
    });
    return json(out, 200, { "cache-control": "private, max-age=600" });
  }

  /* Corporate photography: browse folders, or search by keyword. */
  if (p === "/photos/corporate") {
    const q = (url.searchParams.get("q") || "").trim().slice(0, 60);
    const folderId = url.searchParams.get("folder") || "";
    const root = await cached(ctx, "corp-root-v1", 3600, async () => {
      const it = await graphJSON(env, `/drives/${c.drive}/root:/${encPath(c.corporate)}?$select=id,name`);
      if (!it) throw fail(502, `Couldn't find the "${c.corporate}" folder in SharePoint.`);
      return { id: it.id };
    });
    if (q) {
      const data = await cached(ctx, "corp-q-v1-" + encodeURIComponent(q.toLowerCase()), 1800, async () => {
        let r = null;
        try { r = await graphJSON(env, `/drives/${c.drive}/items/${root.id}/search(q='${encodeURIComponent(q.replace(/'/g, "''"))}')?$top=200&${SELECT}`); }
        catch (e) { r = null; }
        // With Sites.Selected, Graph search may be unavailable: walk the folders and match names instead.
        if (!r) r = { value: await walkMatch(env, root.id, q) };
        // Search is already scoped to the corporate folder; when Graph includes a path,
        // double-check it and skip anything filed under video folders.
        const list = images(r && r.value).filter(it => {
          const path = pathOf(it); if (!path) return true;
          return scopeOf(env, it) === "corporate" && !/\/video/i.test(path.slice(c.corporate.length));
        });
        return { photos: list.slice(0, 120).map(it => toPhoto(it, "corporate")) };
      });
      return json({ query: q, folders: [], ...data }, 200, { "cache-control": "private, max-age=600" });
    }
    let target = root.id, crumbs = [];
    if (folderId && folderId !== root.id) {
      const f = await itemMeta(env, folderId);
      if (!f.folder || scopeOf(env, f) !== "corporate") throw fail(404, "That folder isn't in the photo bank.");
      target = folderId;
      crumbs = pathOf(f).slice(c.corporate.length).split("/").filter(Boolean).concat(f.name);
    }
    const data = await cached(ctx, "corp-f-v1-" + target, 1800, async () => {
      const list = await children(env, target) || [];
      return {
        folders: list.filter(it => it.folder && !/video/i.test(it.name)).map(it => ({ id: it.id, name: it.name, count: it.folder.childCount }))
          .sort((a, b) => (/^\d{4}$/.test(b.name) - /^\d{4}$/.test(a.name)) || b.name.localeCompare(a.name, undefined, { numeric: true })),
        photos: images(list).slice(0, 200).map(it => toPhoto(it, "corporate"))
      };
    });
    return json({ folder: target, root: root.id, crumbs, ...data }, 200, { "cache-control": "private, max-age=600" });
  }

  /* One image, resized by SharePoint. size=thumb (480px) or large (2048px). */
  if (p === "/photos/image") {
    const id = url.searchParams.get("id") || "", size = url.searchParams.get("size") === "large" ? "large" : "thumb";
    const cache = caches.default, key = new Request(`https://photo-cache.internal/img-v1/${size}/${encodeURIComponent(id)}`);
    let hit = await cache.match(key);
    if (!hit) {
      const it = await itemMeta(env, id);
      if (!it.file || !IMG.test(it.name) || !scopeOf(env, it)) throw fail(404, "That photo isn't in the photo bank.");
      const dims = size === "large" ? "c2048x2048" : "c480x480";
      let res = await graph(env, `/drives/${cfg(env).drive}/items/${encodeURIComponent(id)}/thumbnails/0/${dims}/content`);
      if (!res && size === "large" && (it.size || 0) < 12e6) res = await graph(env, `/drives/${cfg(env).drive}/items/${encodeURIComponent(id)}/content`);
      if (!res) throw fail(404, "SharePoint couldn't make a preview of that photo.");
      const bytes = await res.arrayBuffer();
      hit = new Response(bytes, { headers: { "content-type": res.headers.get("content-type") || "image/jpeg", "cache-control": "public, max-age=86400" } });
      ctx.waitUntil(cache.put(key, hit.clone()));
    }
    const h = new Headers(hit.headers); Object.entries(cors).forEach(([k, v]) => h.set(k, v));
    h.set("cache-control", "private, max-age=86400");
    return new Response(hit.body, { status: 200, headers: h });
  }

  return json({ error: { message: "Not found" } }, 404);
}
