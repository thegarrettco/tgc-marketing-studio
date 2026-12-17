/* ==========================================================================
   TGC MARKETING STUDIO — CLAUDE
   Claude never draws anything. It returns structured content that chooses
   from the approved formats, layouts, themes, and icons. Every value is then
   validated (allowlists + length limits) and rendered by the locked
   templates, so whatever someone asks for comes out on brand.

   Requests go to a small Cloudflare Worker (worker/worker.js) that holds the
   Anthropic API key. Without a Worker, the "copy prompt / paste reply" flow
   works with Claude.ai.
   ========================================================================== */
(function () {
  const B = TGC.BRAND, CFG = window.TGC_CONFIG || {};
  const keys = o => Object.keys(o);

  /* ------------------------------------------------------- system prompt */
  function systemPrompt() {
    const fmtList = keys(TGC.FORMATS).map(k => `- ${k}: ${TGC.FORMATS[k].name} (${TGC.FORMATS[k].desc})`).join("\n");
    const tplList = keys(TGC.TEMPLATES).map(k => {
      const t = TGC.TEMPLATES[k];
      return `- ${k}: ${t.name}. ${t.desc} Fields: ${t.fields.join(", ")}. Photo: ${t.photo}.`;
    }).join("\n");
    const fieldList = keys(TGC.FIELDS).map(k => {
      const f = TGC.FIELDS[k];
      return `- ${k}: max ${f.max}${f.list ? " items, " + f.itemMax + " chars each" : " chars"}. ${f.hint}`;
    }).join("\n");
    const themeList = keys(TGC.THEMES).map(k => `- ${k}: ${TGC.THEMES[k].name}${TGC.THEMES[k].photo ? " (needs a photo)" : ""}`).join("\n");
    const ctList = keys(TGC.CONTENT_TYPES).map(k => {
      const c = TGC.CONTENT_TYPES[k];
      return `- ${k}: ${c.name}. Default layout ${c.template}, theme ${c.theme}. Eyebrow ideas: ${c.eyebrows.join(", ")}.${c.housing ? " HOUSING AD: fair-housing marks are added automatically." : ""}`;
    }).join("\n");
    const slideList = keys(TGC.SLIDE_LAYOUTS).map(k => `- ${k}: ${TGC.SLIDE_LAYOUTS[k].name}. Fields: ${TGC.SLIDE_LAYOUTS[k].fields.join(", ")}`).join("\n");

    return `You are the brand copywriter and art director inside the TGC Marketing Studio, a self-service tool that anyone at The Garrett Companies (TGC) uses to make social posts, stories, flyers, screens, email banners, and PowerPoint decks.

You do NOT draw or design freely. You choose from locked, pre-approved brand templates and write the words. The Studio renders your choices. Always respond by calling exactly one tool: create_marketing_piece for any single-page piece, or create_presentation for a slide deck / PowerPoint / presentation.

ABOUT TGC
${B.facts.map(x => "- " + x).join("\n")}
- Tagline: ${B.tagline}
- Mission: ${B.mission}
- Purpose: ${B.purpose}
- Website: ${B.website} | Phone: ${B.phone}
- Core values: ${B.values.map(v => v.name).join("; ")}
- Affiliates and partners: Garrett Construction, Garrett Residential, Garrett Family Foundation, Blue Star Mechanical, Blue Horseshoe Framing, Apex Lumber and Materials, Teldar Drywall & Paint, EDGE Multifamily Design Group, Telis, Legacy Development Partners.

VOICE AND TONE
- Sound like: ${B.voice.adjectives.join(", ")}; ${B.voice.characteristics.join(", ")}.
- Never sound: ${B.voice.notThis.join(", ")}.
- Confident and competitive, but humble and welcoming. Short, punchy, specific. Plain words.
- Avoid: ${B.voiceFlags.join(", ")}.
- Brand narratives you can draw on (adapt, don't paste every time):
${B.narratives.map(n => "  - " + n).join("\n")}

STRICT RULES
1. Use ONLY the format, template, theme, content type, icon, and slide layout ids listed below.
2. Respect every character limit. Headlines are short (2 to 6 words is ideal) and will be set ALL CAPS in DIN Condensed.
3. The accent field is set in a script font: one word or a short phrase (3 words max), never a sentence. Leave it empty if it doesn't add something.
4. Body copy is sentence case, 1 to 3 short sentences.
5. Never invent facts: names, dates, times, addresses, unit counts, prices, awards, or statistics. If a needed fact was not given, write a placeholder in square brackets, e.g. [DATE] or [PROPERTY NAME]. The Studio blocks export until placeholders are replaced.
6. No emoji anywhere in the design fields. Emoji are allowed sparingly in the social caption only.
7. Never mention or describe the logo, colors, or fonts in the copy. The Studio handles them.
8. Housing advertising (leasing, renters, resident events) must follow fair housing: no language that states or implies a preference for or against any group (familial status, age, religion, disability, race, sex, national origin, etc.). Describe the property and amenities, not the "ideal" resident.
9. Photo-first layouts (photo-split, spotlight) need a photo from the user. If the user has not said they have a photo, prefer a layout where the photo is optional and set needsPhoto=false; if a photo is clearly needed, set needsPhoto=true and describe the ideal shot in photoDirection using the brand photography style.
10. For social formats, also write a caption (2 to 5 sentences, on-voice, may end with a call to action) and up to 6 relevant hashtags. Always include #TheGarrettCompanies.

PHOTOGRAPHY STYLE
- Lifestyle: ${B.photography.lifestyle}
- Project: ${B.photography.project}

FORMATS
${fmtList}

LAYOUTS (template ids) for single-page pieces
${tplList}

FIELDS AND LIMITS
${fieldList}

THEMES (approved color pairings)
${themeList}

CONTENT TYPES
${ctList}

ICONS (for icon and bulletIcons)
${keys(B.icons).join(", ")}

PRESENTATION SLIDE LAYOUTS (16:9 PowerPoint)
${slideList}
- Deck themes: ${keys(TGC.DECK.DECK_THEMES).join(", ")}.
- Start with a title slide and end with a closing slide. Use section slides to break up long decks. Bullets: 3 to 6 per slide, each under 90 characters. stats: one per line as "value | label", up to 4.
- Slide limits: title 48 chars, subtitle 90, body 320, quote 220.

When the user asks for changes, call the tool again with the complete updated piece (not just the changed fields).`;
  }

  /* ----------------------------------------------------------------- tools */
  function tools() {
    const S = { type: "string" };
    const fieldsSchema = { type: "object", properties: {}, additionalProperties: false };
    keys(TGC.FIELDS).forEach(k => {
      const f = TGC.FIELDS[k];
      fieldsSchema.properties[k] = f.list ? { type: "array", items: S, maxItems: f.max, description: f.hint } : { type: "string", description: `${f.hint} Max ${f.max} characters.` };
    });
    return [
      {
        name: "create_marketing_piece",
        description: "Create or update a single-page, on-brand marketing piece (social post, story, flyer, screen, email banner).",
        input_schema: {
          type: "object",
          properties: {
            format: { type: "string", enum: keys(TGC.FORMATS).filter(k => k !== "presentation") },
            contentType: { type: "string", enum: keys(TGC.CONTENT_TYPES) },
            template: { type: "string", enum: keys(TGC.TEMPLATES) },
            theme: { type: "string", enum: keys(TGC.THEMES) },
            icon: { type: "string", enum: keys(B.icons), description: "Icon used by the stat, event, and list layouts." },
            bulletIcons: { type: "array", items: { type: "string", enum: keys(B.icons) }, maxItems: 4, description: "One icon per bullet for the list layout." },
            fields: fieldsSchema,
            caption: { type: "string", description: "Social caption (social formats only)." },
            hashtags: { type: "array", items: S, maxItems: 6 },
            altText: { type: "string", description: "Accessible alt text describing the finished graphic." },
            needsPhoto: { type: "boolean" },
            photoDirection: { type: "string", description: "If a photo is needed, describe the ideal shot in one or two sentences." },
            notes: { type: "string", description: "One or two sentences to the user: what you made and anything they must fill in or check." }
          },
          required: ["format", "contentType", "template", "theme", "fields", "notes"]
        }
      },
      {
        name: "create_presentation",
        description: "Create or update an on-brand 16:9 PowerPoint deck.",
        input_schema: {
          type: "object",
          properties: {
            title: { type: "string", description: "Deck title (used in the slide footer)." },
            theme: { type: "string", enum: keys(TGC.DECK.DECK_THEMES) },
            slides: {
              type: "array", minItems: 1, maxItems: 20,
              items: {
                type: "object",
                properties: {
                  layout: { type: "string", enum: keys(TGC.SLIDE_LAYOUTS) },
                  eyebrow: S, title: S, subtitle: S, presenter: S, number: S, body: S,
                  bullets: { type: "array", items: S, maxItems: 6 },
                  stats: { type: "array", items: S, maxItems: 4, description: "Each: value | label" },
                  quote: S, attribution: S,
                  notes: { type: "string", description: "Speaker notes." }
                },
                required: ["layout"]
              }
            },
            notes: { type: "string", description: "One or two sentences to the user about the deck." }
          },
          required: ["title", "theme", "slides", "notes"]
        }
      }
    ];
  }

  /* ------------------------------------------------------------ sanitize */
  const EMOJI_G = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{1F000}-\u{1F2FF}\u{FE0F}\u{200D}]/gu;
  /* Trims to a limit without cutting a word in half. */
  function clip(v, n) {
    let t = (v == null ? "" : String(v)).replace(/\s+/g, m => (m.includes("\n") ? "\n" : " ")).trim();
    if (t.length <= n) return t;
    t = t.slice(0, n + 1);
    const cut = Math.max(t.lastIndexOf(" "), t.lastIndexOf("\n"));
    return (cut > n * 0.5 ? t.slice(0, cut) : t.slice(0, n)).replace(/[\s,;:–-]+$/, "");
  }
  const clean = (v, n) => clip(String(v == null ? "" : v).replace(EMOJI_G, "").replace(/ {2,}/g, " "), n);
  function sanitizePiece(inp, locks) {
    locks = locks || {};
    const pick = (v, obj, dflt) => (v && obj[v] ? v : dflt);
    const ct = pick(locks.contentType || inp.contentType, TGC.CONTENT_TYPES, "general");
    const out = {
      kind: "piece",
      format: pick(locks.format || inp.format, TGC.FORMATS, "social-square"),
      contentType: ct,
      template: pick(locks.template || inp.template, TGC.TEMPLATES, TGC.CONTENT_TYPES[ct].template),
      theme: pick(locks.theme || inp.theme, TGC.THEMES, TGC.CONTENT_TYPES[ct].theme),
      icon: pick(inp.icon, B.icons, TGC.CONTENT_TYPES[ct].icon),
      bulletIcons: (inp.bulletIcons || []).filter(k => B.icons[k]).slice(0, 4),
      fields: {},
      caption: clip(inp.caption, 2200),
      hashtags: (inp.hashtags || []).map(h => "#" + String(h).replace(/^#+/, "").replace(/[^A-Za-z0-9_]/g, "")).filter(h => h.length > 1).slice(0, 6).join(" "),
      altText: clip(inp.altText, 300),
      needsPhoto: !!inp.needsPhoto,
      photoDirection: clip(inp.photoDirection, 400),
      notes: clip(inp.notes, 600)
    };
    if (out.format === "presentation") out.format = "social-square";
    if (out.theme === "photo" && !locks.hasPhoto) out.theme = TGC.CONTENT_TYPES[ct].theme === "photo" ? "slate" : TGC.CONTENT_TYPES[ct].theme;
    const f = inp.fields || {};
    keys(TGC.FIELDS).forEach(k => {
      const def = TGC.FIELDS[k];
      if (f[k] == null || f[k] === "") return;
      if (def.list) out.fields[k] = (Array.isArray(f[k]) ? f[k] : String(f[k]).split("\n")).map(x => clean(x, def.itemMax)).filter(Boolean).slice(0, def.max).join("\n");
      else out.fields[k] = clean(f[k], def.max);
    });
    // the accent script is one word or a short phrase; drop it rather than break the rule
    if (out.fields.accent && (out.fields.accent.split(/\s+/).length > 3 || /[.!?]\s*\S/.test(out.fields.accent))) delete out.fields.accent;
    return out;
  }
  function sanitizeDeck(inp) {
    const deck = { kind: "deck", title: clip(inp.title, 60) || "Presentation", theme: TGC.DECK.DECK_THEMES[inp.theme] ? inp.theme : "blueprint", notes: clip(inp.notes, 600), slides: [] };
    const L = TGC.SLIDE_FIELDS;
    (inp.slides || []).slice(0, 20).forEach(s => {
      const layout = TGC.SLIDE_LAYOUTS[s.layout] ? s.layout : "bullets";
      const o = { layout };
      ["eyebrow", "title", "subtitle", "presenter", "number", "body", "quote", "attribution"].forEach(k => { if (s[k]) o[k] = clean(s[k], L[k].max); });
      ["bullets", "stats"].forEach(k => { if (s[k]) o[k] = (Array.isArray(s[k]) ? s[k] : String(s[k]).split("\n")).map(x => clean(x, L[k].itemMax)).filter(Boolean).slice(0, L[k].max).join("\n"); });
      if (s.notes) o.notes = clip(s.notes, 2000);
      deck.slides.push(o);
    });
    if (!deck.slides.length) deck.slides = TGC.DECK.newDeck().slides;
    return deck;
  }

  /* --------------------------------------------------------------- calls */
  function connected() { return !!(CFG.workerUrl && CFG.workerUrl.trim()); }
  async function call(messages, opts) {
    opts = opts || {};
    if (!connected()) throw new Error("Claude is not connected. Add your Worker URL to js/config.js.");
    const body = { system: systemPrompt(), messages, tools: tools(), max_tokens: 4096,
                   tool_choice: opts.forceTool ? { type: "tool", name: opts.forceTool } : { type: "any" } };
    const headers = { "content-type": "application/json" };
    if (CFG.accessCode) headers["x-studio-access"] = CFG.accessCode;
    const res = await fetch(CFG.workerUrl.replace(/\/+$/, "") + "/v1/messages", { method: "POST", headers, body: JSON.stringify(body), signal: opts.signal });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error((data.error && (data.error.message || data.error)) || `Claude request failed (${res.status}).`);
    const tu = (data.content || []).find(c => c.type === "tool_use");
    if (!tu) throw new Error("Claude didn't return a design. Try rephrasing your request.");
    return { tool: tu.name, input: tu.input, id: tu.id, raw: data };
  }

  /* Converts a tool result into a validated Studio object. */
  function toStudio(tool, input, locks) {
    return tool === "create_presentation" ? sanitizeDeck(input) : sanitizePiece(input, locks);
  }

  /* ------------------------------------------- copy / paste (no Worker) */
  function portablePrompt(request) {
    const schema = {
      single_piece: tools()[0].input_schema,
      presentation: tools()[1].input_schema
    };
    return `${systemPrompt()}

OUTPUT FORMAT FOR THIS CONVERSATION
You cannot call tools here. Instead reply with ONLY one JSON object (no commentary, no code fences):
- For a single piece: {"tool":"create_marketing_piece","input":{...}} where input follows this JSON schema:
${JSON.stringify(schema.single_piece)}
- For a deck: {"tool":"create_presentation","input":{...}} where input follows this JSON schema:
${JSON.stringify(schema.presentation)}

REQUEST
${request}`;
  }
  function parsePasted(text) {
    let t = String(text || "").trim().replace(/^```(?:json)?/i, "").replace(/```$/, "").trim();
    const a = t.indexOf("{"), b = t.lastIndexOf("}");
    if (a < 0 || b < 0) throw new Error("Couldn't find the JSON in that reply. Copy Claude's whole answer.");
    const obj = JSON.parse(t.slice(a, b + 1));
    const tool = obj.tool || (obj.slides || (obj.input && obj.input.slides) ? "create_presentation" : "create_marketing_piece");
    return { tool, input: obj.input || obj };
  }

  TGC.AI = { systemPrompt, tools, call, connected, toStudio, sanitizePiece, sanitizeDeck, portablePrompt, parsePasted };
})();
