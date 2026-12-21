# TGC Marketing Studio

A self-service marketing tool for everyone at The Garrett Companies. Anyone can make an on-brand
social post, story, flyer, lobby screen, email banner, or PowerPoint deck, either by describing it to
Claude or by starting from a layout. Either way, the result comes out in one consistent, elevated
design system built on the 2026 TGC Brand Book.

## How it works

| Page | What people do there |
|---|---|
| **Create** (start page) | A single prompt: *"What are we making today?"* First pick a **Format** (square, portrait, story, LinkedIn, flyer, screen, email banner or PowerPoint), or leave it on *Any format* and let Claude choose. Then describe the piece, optionally attach a photo, and press **Create**. Claude writes the copy, picks the layout and color, and opens the editor. Below the prompt, the layout gallery follows the chosen format: *All sizes* shows a mix of real proportions, a social or print size shows every layout at that size, and **PowerPoint** shows ready-made deck outlines (Company update, Project overview, Team & culture, Partner pitch, Blank). The size tabs above the gallery and the Format picker stay in sync. |
| **Editor** | The canvas on the left, three tabs on the right. **Claude:** a chat for changes ("shorter", "try the blue", "make a story version") with one-tap suggestions. **Content:** every text field, photo upload with crop, and the social caption. **Design:** format, layout, color, footer options. The toolbar shows the live **Brand Check** and a **Download** menu (PNG, PDF, PowerPoint, copy caption, send to Marketing). |
| **My Work** | Every piece saves automatically as people work, photos included. Search or filter by format, then **Open** to edit, **Download** to grab the file again, **Copy** to start a new version, or delete. The start page also shows the four most recent pieces. Work is stored in that browser on that computer (no sign-in, nothing sent anywhere); **Back up** and **Restore** move it between computers. |
| **Photo bank** | Community and corporate photography straight from Marketing SharePoint. Ask Claude for "a post about Agave Ranch" and it picks the community and kind of shot (exterior, pool, amenities, interiors, lifestyle), and the Studio adds a matching Web Quality photo. Every layout takes a photo: Slate and Garrett Blue tint it behind the type, and White shows it as a clean band. Decks get a cover photo behind the title, section, quote and closing slides. Anyone can swap photos under **Content > Photo bank** (browse by community and category, or search corporate photography) or upload their own. Setup: see **IT-REQUEST.md**. |
| **Brand Kit** | Logo do's and don'ts, palette (click to copy HEX), type, the design system, voice, core values, photography, fair housing, offices. Prints to PDF. |
| **Assets** | Downloadable logos, fair-housing marks and textures, plus a link to the SharePoint Branding folder. |

**Formats:** square, portrait (4:5), story (9:16), LinkedIn / landscape, 8.5 x 11 print flyer (300 dpi),
16:9 screen / signage, 3:1 email or web banner, and editable 16:9 PowerPoint decks.

**Exports:** PNG, PDF (print flyers at true letter size), and PowerPoint (.pptx) with native,
editable text.

## The design system

Every piece is built on the same editorial frame, so a feed of TGC posts reads as one family:

- **Top left:** a short gold rule and a tracked, all-caps label (NOW LEASING, TEAM SPOTLIGHT).
- **Open space** in the middle. Restraint is what makes it feel premium.
- **The message, anchored low:** one condensed all-caps headline, one supporting line, and an
  optional call to action with a drawn arrow.
- **Footer:** a hairline, the logo, and either the website or the fair-housing marks.

There are **8 layouts** (Statement, Full Photo, Framed Photo, Big Number, Spotlight, Event,
Key Points, Quote) and **3 color themes** (Slate, Garrett Blue, White), each a soft gradient. Gold
is used only as an accent. There are no icons, textures, swooshes or script type in the pieces; the
only marks besides the logo are the Equal Housing Opportunity, pet-friendly and accessibility icons
on housing ads. Slides use the same language: dark title, section, quote and closing slides, and
light content slides with numbered rows and hairlines.

## How the brand is enforced

- **Locked templates.** Nobody, including Claude, places logos, picks colors, or chooses fonts.
  People supply words and photos; the templates do the design.
- **Logos.** Placed only from the official files: full color on white, the white logo everywhere
  else, with clear space reserved.
- **Fair housing.** Leasing and resident pieces get the housing marks automatically, and they can't
  be turned off.
- **Brand Check.** Runs on every change. It blocks export for missing required content, text that
  won't fit at a readable size, emoji in the design, missing photos, and leftover `[PLACEHOLDERS]`.
  It warns about busy pieces (more than 4 text elements), long headlines, stuffy wording, ALL CAPS
  body copy, low-resolution photos, and copy that a banner leaves out.
- **Claude's guardrails.** Claude receives the brand book (voice, narratives, values, facts, rules)
  plus design-restraint guidance, and can only answer through two structured tools limited to the
  approved ids and character limits. The Studio re-validates everything it returns: unknown values
  fall back to approved ones, text is trimmed at word boundaries, and emoji are stripped. Claude
  never invents facts; it writes `[BRACKETS]`, and the Studio won't export until they're replaced.

All brand data lives in one file, **`js/brand.js`**. Edit it there and it changes everywhere,
including Claude's instructions.

## Repository layout

```
index.html              The app (static site; no build step)
css/studio.css          Interface
css/fonts.css           Brand fonts with free stand-ins
js/config.js            <- the only file you edit after deploying
js/brand.js             Brand system: colors, fonts, logos, voice, themes, formats, layouts, limits
js/render.js            Canvas engine: logo placement, gradients, text fitting
js/templates.js         The 8 locked layouts, adaptive to every format
js/deck.js              PowerPoint slide layouts and .pptx export
js/guard.js             Brand Check rules
js/ai.js                Claude: system prompt, tools, validation, copy/paste fallback
js/photos.js            Photo bank client (communities, corporate, auto-pick)
js/app.js               Start page, editor, My Work, photo bank, Brand Kit, Assets, exports
assets/                 Logos, housing marks, textures (from SharePoint Branding), fonts folder
vendor/                 jsPDF, PptxGenJS, OFL stand-in fonts (bundled, so there are no CDN dependencies)
worker/                 Cloudflare Worker: Claude proxy + SharePoint photo bank
IT-REQUEST.md           Photo bank setup request for IT (Microsoft app registration)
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
Without this step the Studio still works: pressing **Create** opens a short copy-the-prompt /
paste-the-reply window that works with Claude.ai. The pill in the top-right corner shows which mode
you're in ("Claude connected" or "Claude via Claude.ai").

1. Create an API key in the Claude Console (https://console.anthropic.com).
2. Deploy the Worker. You can paste `worker/worker.js` into a new Worker in the Cloudflare
   dashboard (where the EG Dashboard Worker lives), or run this from the `worker/` folder:
   ```bash
   npx wrangler deploy
   npx wrangler secret put ANTHROPIC_API_KEY
   ```
3. Set the Worker variable `ALLOWED_ORIGINS` to the Pages URL, for example
   `https://your-org.github.io`. Requests from any other site are refused.
4. Put the Worker URL in `js/config.js`. **When you update the repo later, don't overwrite this
   file**, or Claude switches back to copy-and-paste mode:
   ```js
   workerUrl: "https://tgc-marketing-studio.<account>.workers.dev",
   ```
5. Optional: set `STUDIO_ACCESS_CODE` on the Worker and the same value as `accessCode` in
   `config.js`. This is light protection only, because the code is visible in the page source.
   For real sign-in, put the site and Worker behind **Cloudflare Access** (Microsoft 365 / Entra ID).

Check the connection at `https://<worker-url>/health`. The model defaults to `claude-sonnet-5-5`;
change `CLAUDE_MODEL` in `wrangler.toml` to use another model.

**Photo bank.** Needs a read-only Microsoft app registration. `IT-REQUEST.md` is a ready-to-forward
request for IT, plus the three Worker settings to add afterwards (`MS_TENANT_ID`, `MS_CLIENT_ID`,
`MS_CLIENT_SECRET`). Until then, the Studio says the photo bank isn't connected and uploads still work.

**Troubleshooting.** Open `https://<worker-url>/health`. It shows whether the API key is set
(`apiKeySet`) and which sites are allowed (`allowedOrigins`). Your Studio's address, for example
`https://your-org.github.io` with no page path, must be in that list. If a request fails, the Studio
shows the reason under the prompt box.

### 3. Add the licensed brand fonts (recommended)
See `assets/fonts/README.md`. Until then, the Studio uses close stand-ins: Barlow Condensed,
Inter, Questrial, and Kaushan Script. Computers with the brand fonts installed use them
automatically.

**PowerPoint files** name the real brand fonts. Anyone who edits a deck should have DIN Condensed,
Helvetica Neue, and Century Gothic installed (DIN Condensed and Helvetica Neue come with macOS; PCs
need them from SharePoint). Otherwise PowerPoint substitutes wider fonts and long headlines may wrap.

### 4. Optional settings in `js/config.js`
- `marketingEmail`: shows a **Send to Marketing for approval** button that opens a pre-filled email.
- `brandFolderUrl`: the SharePoint link shown on the Assets page.

## Extending it

- **Interface wording:** labels, names, buttons, tabs, menu items and headings use **Title Case**
  ("Portrait Post", "Pool Party Flyer", "Swap From Photo Bank"; small words like a, an, the, and,
  or, for, to, of, in, on and by stay lowercase unless they come first). Descriptions, hints and
  messages use sentence case. Design copy (headlines, labels on the pieces) is set by the templates.

- **New post target or topic:** add an entry to `TGC.CONTENT_TYPES` in `brand.js`, and optionally
  add starter copy in `SAMPLES` in `app.js`.
- **New deck outline:** add an entry to `DECK_KITS` in `app.js`. It appears under PowerPoint on the
  start page.
- **New size:** add it to `TGC.FORMATS`. Every layout adapts automatically.
- **New color theme:** add it to `TGC.THEMES` (a two-stop gradient plus ink, label and accent
  colors). Keep the set small; consistency is the point.
- **New layout:** add a function to `T` in `templates.js` and declare it in `TGC.TEMPLATES`.
  Claude picks it up automatically.
- **Affiliate brands** (Garrett Construction, Garrett Residential, and so on): the logo files are in
  SharePoint under `Logos/Affiliate Brand Logos`. The cleanest approach is a brand selector that
  swaps the logo set in `TGC.BRAND.logos` while keeping the TGC templates.

## Notes

- The textures in `assets/textures/` are offered on the Assets page for print and environmental
  work; the Studio's templates don't use them.
- Updating from an earlier version: replace everything except `js/config.js`. The old `assets/icons`
  folder is no longer used and can be deleted. Saved work from the previous version carries over.
- Work in progress is saved in the browser's local storage. Photos are not saved, so they need to be
  re-added after a page reload.
- Third-party licenses: jsPDF (MIT), PptxGenJS (MIT), and the stand-in fonts (SIL OFL). The license
  files are in `vendor/`.
