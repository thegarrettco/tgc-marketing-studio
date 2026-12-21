/* ==========================================================================
   TGC MARKETING STUDIO — CLAUDE PROXY (Cloudflare Worker)
   Keeps the Anthropic API key off the web page. The Studio POSTs to
   /v1/messages; this Worker checks where the request came from, caps the
   request size, pins the model, and forwards it to the Anthropic API.

   Secrets / variables (set in the Cloudflare dashboard or with wrangler):
     ANTHROPIC_API_KEY   (secret, required)
     ALLOWED_ORIGINS     comma-separated origins, e.g.
                         "https://thegarrettco.github.io,http://localhost:8080"
     CLAUDE_MODEL        optional, defaults to claude-sonnet-5-5
     STUDIO_ACCESS_CODE  optional shared passcode (matches accessCode in js/config.js)
   ========================================================================== */
const DEFAULT_MODEL = "claude-sonnet-5-5";
const MAX_BODY_BYTES = 200_000;
const MAX_TOKENS = 8000;

export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin") || "";
    const allowed = (env.ALLOWED_ORIGINS || "").split(",").map(s => s.trim()).filter(Boolean);
    const originOk = allowed.length === 0 || allowed.includes(origin);
    const cors = {
      // Echo the caller's origin so the browser can read our replies, including the
      // "not allowed" message below. Disallowed sites are still refused (403).
      "Access-Control-Allow-Origin": origin || "*",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "content-type, x-studio-access",
      "Access-Control-Max-Age": "86400",
      "Vary": "Origin"
    };
    const json = (obj, status) => new Response(JSON.stringify(obj), { status: status || 200, headers: { ...cors, "content-type": "application/json" } });

    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
    const url = new URL(request.url);
    if (url.pathname === "/health") return json({ ok: true, model: env.CLAUDE_MODEL || DEFAULT_MODEL, apiKeySet: !!env.ANTHROPIC_API_KEY, allowedOrigins: allowed.length ? allowed : "any" });
    if (url.pathname !== "/v1/messages" || request.method !== "POST") return json({ error: { message: "Not found" } }, 404);
    if (!originOk) return json({ error: { message: `This site (${origin || "unknown"}) isn't allowed to use the Studio's Claude connection. In Cloudflare, add it to the Worker's ALLOWED_ORIGINS setting exactly as shown, then click Deploy.` } }, 403);
    if (env.STUDIO_ACCESS_CODE && request.headers.get("x-studio-access") !== env.STUDIO_ACCESS_CODE)
      return json({ error: { message: "Access code missing or incorrect." } }, 401);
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
      headers: {
        "content-type": "application/json",
        "x-api-key": env.ANTHROPIC_API_KEY,
        "anthropic-version": "2023-06-01"
      },
      body: JSON.stringify(payload)
      });
    } catch (e) {
      return json({ error: { message: "The Worker couldn't reach Claude. Try again in a moment." } }, 502);
    }
    const text = await res.text();
    return new Response(text, { status: res.status, headers: { ...cors, "content-type": "application/json" } });
  }
};
