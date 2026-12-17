# TGC Marketing Studio

A self-service marketing tool for everyone at The Garrett Companies. Anyone can make an on-brand
social post, story, flyer, lobby screen, email banner, or PowerPoint deck, either by filling in a
pre-approved template or by describing what they need to Claude. Whichever route they take, the
result follows the 2026 TGC Brand Book: approved logos, colors, type roles, textures, icons, voice,
and fair-housing marks.

The interface matches the Asset Management / EG Executive Dashboard (same header, background,
cards, selects, and Poppins type).

## What it does

| Workspace | What people do there |
|---|---|
| **Create a piece** | Pick a format, a topic (post target), one of 7 locked layouts, and an approved color theme. Fill in the content, add a photo, then download. |
| **Ask Claude** | Describe the piece in plain English ("Instagram post: we were named a Top Workplace…"). Claude picks the format, layout and theme and writes the copy, and the Studio renders it. People can ask for changes, export directly, or open it in the builder to fine-tune. |
| **Brand snapshot** | One-page brand reference: logos, rules and misuse, palette with HEX/RGB/CMYK/PMS, type, voice and tone, narratives, core values, icons, textures, photography, audiences, fair housing, offices. Prints to PDF. |
| **Asset library** | Download approved logos, icons, textures, and housing marks. Links to the SharePoint Branding folder for vector files. |

**Formats:** square, portrait (4:5), story (9:16), LinkedIn / landscape, 8.5 x 11 print flyer (300 dpi),
16:9 screen / signage, 3:1 email or web banner, and editable 16:9 PowerPoint decks.

**Exports:** PNG, PDF (print flyers at true letter size), and PowerPoint (.pptx) with native,
editable text.

## How the brand is enforced

- **Locked templates.** Nobody, including Claude, places logos, picks colors, or chooses fonts.
  People supply words and photos; the templates do the design.
- **Logos.** Placed only from the official files. The color logo appears only on white (or a white
  tab on concrete); the white logo is used everywhere else. Clear space is reserved, and no effects
  are applied.
- **Type roles.** DIN Condensed for headlines (ALL CAPS), Helvetica Neue Bold for sub heads,
  Century Gothic for body copy, and Cosmoball for a single accent word or short phrase. Steelfish
  is never typed.
- **Colors.** Six approved themes built from the brand palette.
- **Fair housing.** Housing ads (leasing and resident pieces) get the Equal Housing Opportunity
  marks automatically, and they can't be turned off.
- **Brand Check.** Runs on every change. It blocks export for missing required content, text that
  won't fit at a readable size, emoji in the design, over-long accent phrases, missing photos, and
  leftover `[PLACEHOLDERS]`. It warns about stuffy or overtly corporate wording, ALL CAPS body copy,
  low-resolution photos, and copy that a banner format leaves out.
- **Claude's guardrails.** Claude receives the full brand book (voice, narratives, values, facts,
  rules) and can only answer through two structured tools whose fields are limited to the approved
  ids and character limits. The Studio re-validates everything it returns: unknown values fall back
  to approved ones, text is trimmed at word boundaries, emoji are stripped, and rule-breaking accents
  are dropped. Claude is told never to invent facts; it writes `[BRACKETS]` instead, and the Studio
  won't export until they are replaced.

All brand data lives in one file, **`js/brand.js`**. Edit it there and it changes everywhere,
including Claude's instructions.

## Repository layout

```
index.html              The app (static site; no build step)
css/studio.css          Dashboard-matched interface
css/fonts.css           Brand fonts with free stand-ins
js/config.js            <- the only file you edit after deploying
js/brand.js             Brand system: colors, fonts, logos, icons, voice, themes, formats, layouts, limits
js/render.js            Canvas engine: logo placement, textures, text fitting
js/templates.js         The 7 locked layouts, adaptive to every format
js/deck.js              PowerPoint slide layouts and .pptx export
js/guard.js             Brand Check rules
js/ai.js                Claude: system prompt, tools, validation, copy/paste fallback
js/app.js               Interface wiring and exports
assets/                 Logos, icons, textures, housing marks (from SharePoint Branding), fonts folder
vendor/                 jsPDF, PptxGenJS, OFL stand-in fonts (bundled, so there are no CDN dependencies)
worker/                 Cloudflare Worker that holds the Anthropic API key
.github/workflows/      GitHub Pages deployment
```

## Setup

### 1. Publish the site (GitHub Pages)
1. Create the repository and push these files to `main`.
2. In the repository, open **Settings > Pages** and set **Source** to **GitHub Actions**.
3. The included workflow publishes on every push. The site URL appears in the Actions run.
   This is the same hosting as the dashboards.

To try it locally first, run `python3 -m http.server 8080` in this folder and open
http://localhost:8080. Opening `index.html` directly from disk won't work, because browsers block
canvas exports from `file://` pages.

### 2. Connect Claude (Cloudflare Worker)
Without this step the Studio still works: **Ask Claude** switches to a copy-the-prompt /
paste-the-reply flow that works with Claude.ai.

1. Create an API key in the Claude Console (https://console.anthropic.com).
2. Deploy the Worker. You can paste `worker/worker.js` into a new Worker in the Cloudflare
   dashboard (where the EG Dashboard Worker lives), or run this from the `worker/` folder:
   ```bash
   npx wrangler deploy
   npx wrangler secret put ANTHROPIC_API_KEY
   ```
3. Set the Worker variable `ALLOWED_ORIGINS` to the Pages URL, for example
   `https://your-org.github.io`. Requests from any other site are refused.
4. Put the Worker URL in `js/config.js`:
   ```js
   workerUrl: "https://tgc-marketing-studio.<account>.workers.dev",
   ```
5. Optional: set `STUDIO_ACCESS_CODE` on the Worker and the same value as `accessCode` in
   `config.js`. This is light protection only, because the code is visible in the page source.
   For real sign-in, put the site and Worker behind **Cloudflare Access** (Microsoft 365 / Entra ID).

Check the connection at `https://<worker-url>/health`. The model defaults to `claude-sonnet-5-5`;
change `CLAUDE_MODEL` in `wrangler.toml` to use another model.

### 3. Add the licensed brand fonts (recommended)
See `assets/fonts/README.md`. Until then, the Studio uses close stand-ins: Barlow Condensed,
Inter, Questrial, and Kaushan Script. Computers with the brand fonts installed use them
automatically. The Preview card shows which brand fonts were found.

**PowerPoint files** name the real brand fonts. Anyone who edits a deck should have DIN Condensed,
Helvetica Neue, and Century Gothic installed (DIN Condensed and Helvetica Neue come with macOS; PCs
need them from SharePoint). Otherwise PowerPoint substitutes wider fonts and long headlines may wrap.

### 4. Optional settings in `js/config.js`
- `marketingEmail`: shows a **Send to Marketing for approval** button that opens a pre-filled email.
- `brandFolderUrl`: the SharePoint link shown in the Asset Library.

## Extending it

- **New post target or topic:** add an entry to `TGC.CONTENT_TYPES` in `brand.js`, and optionally
  add starter copy in `SAMPLES` in `app.js`.
- **New size:** add it to `TGC.FORMATS`. Every layout adapts automatically.
- **New icon or texture:** drop the PNG in `assets/` and register it in `TGC.BRAND.icons` or
  `TGC.BRAND.textures`.
- **New layout:** add a function to `T` in `templates.js` and declare it in `TGC.TEMPLATES`.
  Claude picks it up automatically.
- **Affiliate brands** (Garrett Construction, Garrett Residential, and so on): the logo files are in
  SharePoint under `Logos/Affiliate Brand Logos`. The cleanest approach is a brand selector that
  swaps the logo set in `TGC.BRAND.logos` while keeping the TGC templates.

## Notes

- The concrete textures in `assets/textures/` were taken from the Brand Book PDF (648 px). The
  full-resolution files in SharePoint (`Textures/concrete-wall.jpg`, about 14 MB) are too large to
  host as they are. To use them, export a 2000 px JPG and replace `concrete-1.jpg`.
- The header and page background images load from the same Wix URLs the dashboards use. If those
  are unavailable, the header falls back to solid slate.
- Work in progress is saved in the browser's local storage. Photos are not saved, so they need to be
  re-added after a page reload.
- Third-party licenses: jsPDF (MIT), PptxGenJS (MIT), and the stand-in fonts (SIL OFL). The license
  files are in `vendor/`.
