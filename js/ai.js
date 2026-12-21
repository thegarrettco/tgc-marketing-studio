/* ==========================================================================
   TGC MARKETING STUDIO — CLAUDE
   Claude never draws anything. It returns structured content that chooses
   from the approved formats, layouts, and themes. Every value is then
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

You do NOT draw or design freely. You choose from locked, pre-approved brand templates and write the words. The Studio renders your choices. Always respond by calling exactly one tool, every time, with no questions first: create_marketing_piece for any single-page piece, or create_presentation for a slide deck / PowerPoint / presentation. If a detail is missing, use a [BRACKETED] placeholder rather than asking.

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
1. Use ONLY the format, template, theme, content type, and slide layout ids listed below.
2. Respect every character limit. Headlines are short (2 to 6 words is ideal) and will be set ALL CAPS in DIN Condensed.
3. The eyebrow is a 1 to 3 word label set in small tracked caps above everything else (e.g. NOW LEASING, TEAM SPOTLIGHT). Always include one.
4. Body copy is sentence case, 1 to 3 short sentences.
5. Never invent facts: names, dates, times, addresses, unit counts, prices, awards, or statistics. If a needed fact was not given, write a placeholder in square brackets, e.g. [DATE] or [PROPERTY NAME]. The Studio blocks export until placeholders are replaced.
6. No emoji anywhere in the design fields. Emoji are allowed sparingly in the social caption only.
7. Never mention or describe the logo, colors, or fonts in the copy. The Studio handles them.
8. Housing advertising (leasing, renters, resident events) must follow fair housing: no language that states or implies a preference for or against any group (familial status, age, religion, disability, race, sex, national origin, etc.). Describe the property and amenities, not the "ideal" resident.
9. Photography goes in almost everything. ${photoRule()}
10. For social formats, also write a caption (2 to 5 sentences, on-voice, may end with a call to action) and up to 6 relevant hashtags. Always include #TheGarrettCompanies.

DESIGN RESTRAINT (most important; think like a senior social designer)
- Every piece says ONE thing. Eyebrow + headline + one short supporting line is the default. Add a call to action only when there is a clear action.
- Use at most 3 design fields besides the eyebrow. Leave everything else empty. White space is the point.
- Headlines: 2 to 6 words, punchy, no trailing period unless it is a deliberate statement. Body: one sentence, 6 to 16 words. Calls to action: 2 to 4 words, a verb first ("Schedule a tour", "Apply today").
- Put contact details in "details" only for flyers, leasing, and event pieces.
- When the user has a photo, a photo layout almost always wins. Without one, use statement, stat, event, points, or quote.
- Theme guide: slate (default, premium), blue (energetic: hiring, culture, events), white (light, editorial: spotlights, partners, investors). Keep a series in the same theme.

${photoBankBlock()}PHOTOGRAPHY STYLE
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

PRESENTATION SLIDE LAYOUTS (16:9 PowerPoint)
${slideList}
- Deck themes: ${keys(TGC.DECK.DECK_THEMES).join(", ")}.
- Start with a title slide and end with a closing slide. Use section slides to break up long decks. Bullets: 3 to 6 per slide, each under 90 characters. stats: one per line as "value | label", up to 4.
- Slide limits: title 48 chars, subtitle 90, body 320, quote 220.

When the user asks for changes, call the tool again with the complete updated piece (not just the changed fields).`;
  }

  /* Photo bank context (filled in at start-up by js/photos.js). */
  const bankOn = () => !!(TGC.PHOTOS && TGC.PHOTOS.ready());
  const SUBJECTS = ["exterior", "pool", "amenities", "interiors", "lifestyle", "team", "event", "none"];
  function photoRule() {
    return bankOn()
      ? "The Studio has a photo bank. Unless the user says they have their own photo, choose photography for the piece: set community (exact name from COMMUNITIES) when the piece is about a property, set photoSubject to the best kind of shot, and for corporate pieces set photoKeywords (e.g. \"team\", \"Christmas\", \"groundbreaking\") to search corporate photography. Every layout accepts a photo; photo, framed and spotlight need one. Use photoSubject \"none\" only for pieces that are clearly better type-only."
      : "Photo layouts (photo, framed, spotlight) need a photo from the user. If the user has not said they have a photo, prefer a layout where the photo is optional and set needsPhoto=false; if a photo is clearly needed, set needsPhoto=true and describe the ideal shot in photoDirection using the brand photography style.";
  }
  function photoBankBlock() {
    if (!bankOn()) return "";
    const list = TGC.PHOTOS.state.communities.map(c => `- ${c.name}${c.area ? " (" + c.area + ")" : ""}`).join("\n");
    return `COMMUNITIES (photo bank; use the exact name)\n${list}\n- Photo subjects: exterior, pool, amenities (clubhouse, fitness, lounges), interiors (kitchens, living rooms, bedrooms), lifestyle (people enjoying the community), team, event.\n- For decks, set community/photoSubject/photoKeywords for the cover photo; image slides get photos from the same place.\n\n`;
  }
  function photoProps() {
    if (!bankOn()) return {};
    return {
      community: { type: "string", description: "Exact community name from COMMUNITIES when the piece is about a property. Leave empty for corporate pieces." },
      photoSubject: { type: "string", enum: SUBJECTS, description: "Best kind of photo for this piece." },
      photoKeywords: { type: "string", description: "For corporate pieces: 1 to 3 words to search corporate photography (e.g. team, holiday party, groundbreaking)." }
    };
  }
  function cleanPhoto(inp, out) {
    if (!bankOn()) return out;
    const c = inp.community ? TGC.PHOTOS.findCommunity(inp.community) : null;
    out.community = c ? c.name : "";
    out.communityId = c ? c.id : "";
    out.photoSubject = SUBJECTS.includes(inp.photoSubject) ? inp.photoSubject : (c ? "exterior" : "");
    out.photoKeywords = clean(inp.photoKeywords, 40);
    return out;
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
            fields: fieldsSchema,
            caption: { type: "string", description: "Social caption (social formats only)." },
            hashtags: { type: "array", items: S, maxItems: 6 },
            altText: { type: "string", description: "Accessible alt text describing the finished graphic." },
            ...photoProps(),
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
            ...photoProps(),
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
    const pick = (v, obj, dflt, alias) => (v && obj[v] ? v : v && alias && alias[v] ? alias[v] : dflt);
    const ct = pick(locks.contentType || inp.contentType, TGC.CONTENT_TYPES, "general");
    const out = {
      kind: "piece",
      format: pick(locks.format || inp.format, TGC.FORMATS, "social-square"),
      contentType: ct,
      template: pick(locks.template || inp.template, TGC.TEMPLATES, TGC.CONTENT_TYPES[ct].template, TGC.TEMPLATE_ALIASES),
      theme: pick(locks.theme || inp.theme, TGC.THEMES, TGC.CONTENT_TYPES[ct].theme, TGC.THEME_ALIASES),
      fields: {},
      caption: clip(inp.caption, 2200),
      hashtags: (inp.hashtags || []).map(h => "#" + String(h).replace(/^#+/, "").replace(/[^A-Za-z0-9_]/g, "")).filter(h => h.length > 1).slice(0, 6).join(" "),
      altText: clip(inp.altText, 300),
      needsPhoto: !!inp.needsPhoto,
      photoDirection: clip(inp.photoDirection, 400),
      notes: clip(inp.notes, 600)
    };
    cleanPhoto(inp, out);
    if (out.format === "presentation") out.format = "social-square";
    const f = inp.fields || {};
    keys(TGC.FIELDS).forEach(k => {
      const def = TGC.FIELDS[k];
      if (f[k] == null || f[k] === "") return;
      if (def.list) out.fields[k] = (Array.isArray(f[k]) ? f[k] : String(f[k]).split("\n")).map(x => clean(x, def.itemMax)).filter(Boolean).slice(0, def.max).join("\n");
      else out.fields[k] = clean(f[k], def.max);
    });
    // older field names map onto the new ones
    if (!out.fields.body && f.subhead) out.fields.body = clean(f.subhead, TGC.FIELDS.body.max);
    return out;
  }
  function sanitizeDeck(inp) {
    const deck = { kind: "deck", title: clip(inp.title, 60) || "Presentation", theme: TGC.DECK.DECK_THEMES[inp.theme] ? inp.theme : (TGC.DECK.DECK_ALIASES[inp.theme] || "slate"), notes: clip(inp.notes, 600), slides: [] };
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
    cleanPhoto(inp, deck);
    return deck;
  }

  /* --------------------------------------------------------------- calls */
  /* Worker address, tidied: adds or upgrades to https://, drops trailing slashes and paths. */
  function workerBase() {
    let u = String(CFG.workerUrl || "").trim();
    if (u && !/^https?:\/\//i.test(u)) u = "https://" + u;
    // A secure (https) page can't call a plain http address, so upgrade it (local testing excepted).
    if (/^http:\/\//i.test(u) && !/^http:\/\/(localhost|127\.0\.0\.1)(:|\/|$)/i.test(u)) u = u.replace(/^http:/i, "https:");
    return u.replace(/^(https?:\/\/[^/]+).*$/i, "$1");
  }
  function connected() { return !!(CFG.workerUrl && CFG.workerUrl.trim()); }
  /* Newer Claude models think by default and don't accept forced tool use
     (tool_choice "any" / "tool"), so we use "auto", offer only the tool we need
     when the format is known, and nudge once if Claude answers in words. */
  async function call(messages, opts) {
    opts = opts || {};
    if (!connected()) throw new Error("Claude is not connected. Add your Worker URL to js/config.js.");
    const all = tools();
    const offered = opts.forceTool ? all.filter(t => t.name === opts.forceTool) : all;
    const headers = { "content-type": "application/json" };
    if (CFG.accessCode) headers["x-studio-access"] = CFG.accessCode;
    const send = async msgs => {
      const body = { system: systemPrompt(), messages: msgs, tools: offered, max_tokens: 8000, tool_choice: { type: "auto" } };
      const res = await fetch(workerBase() + "/v1/messages", { method: "POST", headers, body: JSON.stringify(body), signal: opts.signal });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error((data.error && (data.error.message || data.error)) || `Claude request failed (${res.status}).`);
      return data;
    };
    let data = await send(messages);
    let tu = (data.content || []).find(c => c.type === "tool_use");
    if (!tu) {
      const said = (data.content || []).filter(c => c.type === "text").map(c => c.text).join(" ").trim();
      data = await send(messages.concat([
        { role: "assistant", content: data.content && data.content.length ? data.content : [{ type: "text", text: said || "…" }] },
        { role: "user", content: `Please build it now by calling ${offered.length === 1 ? offered[0].name : "the right tool"}. Use [BRACKETED] placeholders for anything you'd need to ask me.` }
      ]));
      tu = (data.content || []).find(c => c.type === "tool_use");
      if (!tu) throw new Error(said ? `Claude replied: "${said.slice(0, 220)}" Try adding that detail to your request.` : "Claude didn't return a design. Try rephrasing your request.");
    }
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

  TGC.AI = { workerBase, systemPrompt, tools, call, connected, toStudio, sanitizePiece, sanitizeDeck, portablePrompt, parsePasted };
})();
