/* ==========================================================================
   TGC MARKETING STUDIO — BRAND SYSTEM
   Single source of truth for The Garrett Companies brand standards.
   Templates, the Brand Check, the Brand Snapshot, and Claude's instructions
   all read from this file. Change a rule here and it changes everywhere.

   Source: 2026 TGC Brand Book, 2026 TGC Who We Are, and the
   Marketing > 01 Corporate > Branding folder in SharePoint.
   ========================================================================== */
window.TGC = window.TGC || {};

TGC.BRAND = {
  name: "The Garrett Companies",
  shortName: "TGC",
  website: "thegarrettco.com",
  websiteDisplay: "THEGARRETTCO.COM",
  phone: "317.886.7923",
  tagline: "Relentless Pursuit of Excellence",
  sharepointBranding:
    "https://thegarrettco2.sharepoint.com/sites/Marketing/Marketing/01%20Corporate/Branding",

  /* ---------------------------------------------------------------- COLORS */
  colors: {
    blue:     { name: "Garrett Blue",  hex: "#0070B9", rgb: "0-112-185",   cmyk: "91-53-0-0",   pms: "PMS 285C",  role: "Primary" },
    slate:    { name: "Slate",         hex: "#333E48", rgb: "51-62-72",    cmyk: "78-64-53-44", pms: "PMS 432C",  role: "Primary dark" },
    gold:     { name: "Gold",          hex: "#FDB82B", rgb: "253-184-43",  cmyk: "0-31-93-0",   pms: "PMS 1235C", role: "Accent" },
    steel:    { name: "Steel Blue",    hex: "#7792A5", rgb: "119-146-165", cmyk: "57-35-27-1",  pms: "PMS 5425C", role: "Secondary" },
    sky:      { name: "Sky Blue",      hex: "#6EBCE9", rgb: "110-188-233", cmyk: "53-10-0-0",   pms: "PMS 297C",  role: "Secondary" },
    charcoal: { name: "Charcoal",      hex: "#282828", rgb: "40-40-40",    cmyk: "71-65-64-68", pms: "PMS 4280C", role: "Neutral dark" },
    yellow:   { name: "Bright Yellow", hex: "#F4C522", rgb: "244-197-34",  cmyk: "0-18-100-0",  pms: "PMS 7-8 C", role: "Accent" },
    mist:     { name: "Mist Gray",     hex: "#E6E7E8", rgb: "230-231-232", cmyk: "0-0-0-10",    pms: "PMS 0",     role: "Neutral light" }
  },
  white: "#FFFFFF",

  /* ------------------------------------------------------------ TYPOGRAPHY
     family = the CSS family the Studio registers (see css/fonts.css).
     Each one tries the licensed brand font first, then a free stand-in.  */
  fonts: {
    headline: { family: "TGC Headline", brand: "DIN Condensed Bold",     standIn: "Barlow Condensed",
                use: "Headlines, major call outs, attention-grabbing copy.", case: "ALL CAPS", pptx: "DIN Condensed" },
    subhead:  { family: "TGC Subhead",  brand: "Helvetica Neue Bold",    standIn: "Inter",
                use: "Sub headings, bullets, names and titles. If unsure, use this one.", case: "ALL CAPS / Sentence case", pptx: "Helvetica Neue" },
    body:     { family: "TGC Body",     brand: "Century Gothic Regular", standIn: "Questrial",
                use: "All body copy, paragraphs, and bullets.", case: "Sentence case", pptx: "Century Gothic" },
    accent:   { family: "TGC Accent",   brand: "Cosmoball Script",       standIn: "Kaushan Script",
                use: "A single word or short phrase as an accent. Never a sentence.", case: "Sentence case / ALL CAPS", pptx: "Cosmoball" },
    logo:     { family: null,           brand: "Steelfish Bold",         standIn: null,
                use: "Reserved for the logo lock-up. Never typed out by the Studio.", case: "ALL CAPS", pptx: null }
  },

  /* ----------------------------------------------------------------- LOGOS */
  logos: {
    horizontalColor:   "assets/logos/tgc-logo-horizontal-color.png",
    horizontalReverse: "assets/logos/tgc-logo-horizontal-reverse.png",
    horizontalBW:      "assets/logos/tgc-logo-horizontal-bw.png",
    stackedColor:      "assets/logos/tgc-logo-stacked-color.png",
    stackedReverse:    "assets/logos/tgc-logo-stacked-reverse.png",
    stackedBW:         "assets/logos/tgc-logo-stacked-bw.png",
    markColor:         "assets/logos/tgc-logomark-color.png",
    markWhite:         "assets/logos/tgc-logomark-white.png"
  },
  logoRules: [
    "The horizontal logo is the primary logo and is used in most instances.",
    "The stacked logo is for large-scale use. Avoid it at small sizes.",
    "Full-color logo only on white, black, or blue-hue backgrounds.",
    "On photographs and color backgrounds, use the one-color white logo.",
    "Always use the provided logo files. Never re-create the logo.",
    "Keep clear space around the logo equal to half its height."
  ],
  logoMisuse: [
    "Do not crop the logo", "Do not change the transparency", "Do not shuffle the logo colors",
    "Do not use different colors", "Do not resize or move the logo-mark vs. logotype",
    "Do not distort the logo", "Do not add drop shadows or effects",
    "Do not re-create it in another typeface", "Do not outline the logotype", "Do not rotate any part of the logo"
  ],

  housing: {
    white: "assets/housing/housing-logos-white.png",
    black: "assets/housing/housing-logos-black.png",
    note: "Equal Housing Opportunity, pet friendly, and accessible marks. Required on anything that advertises housing to renters."
  },

  textures: {
    blueprint:      { name: "Blueprint grid (blue)",        src: "assets/textures/blueprint-grid-blue.jpg" },
    blueprintLines: { name: "Blueprint grid (transparent)", src: "assets/textures/blueprint-grid-transparent.png" },
    concrete:       { name: "Concrete",                     src: "assets/textures/concrete-1.jpg" },
    concrete2:      { name: "Concrete (weathered)",         src: "assets/textures/concrete-2.jpg" }
  },


  /* ---------------------------------------------------------- VOICE & TONE */
  voice: {
    adjectives: ["Disciplined", "Elite", "Dedicated", "Goal driven", "Sense of ownership", "Humble", "Accomplished",
                 "Competitive", "Professional", "Dynamic", "Innovative"],
    characteristics: ["Curious", "Sense of urgency", "Articulate", "Success", "Resilient", "Strong", "Bold", "Prestigious",
                      "Gritty", "Focused", "Welcoming", "Collaborative", "Team", "Coachable"],
    notThis: ["Stuffy", "Overtly corporate", "Pretentious"]
  },
  narratives: [
    "We want to be the best, and we are unapologetic about it.",
    "We believe that through the relentless pursuit of excellence we can become the most successful multifamily company in the country.",
    "A place where you can bring your best and be your best.",
    "We are more than our jobs. We are more than our projects. We are more than our education.",
    "Team of hard working people working together to make things happen.",
    "Culture = People",
    "One integrated team united with one mission: dominate the competition.",
    "We are just getting started. The mission has grown, the goals have expanded.",
    "We are one team moving forward together and we cannot be stopped.",
    "We are broom pushers. Every member of our team is willing to work and support at all levels.",
    "We are trend setters and standards breakers. Our intent is to consistently surprise our audiences by being excellent."
  ],
  values: [
    { name: "Excellence", text: "\u201cGood\u201d is never good enough. We relentlessly pursue excellence in all we do, going beyond basic requirements and expectations." },
    { name: "Sense of Duty", text: "We prioritize the greater good of the team over individual self-interest." },
    { name: "Accountability", text: "We take full responsibility for our actions. When mistakes happen, we own them quickly and work collaboratively to find solutions." },
    { name: "Teamwork", text: "We rely on, support, and defend each other." },
    { name: "Courage", text: "We face challenges head-on, without hesitation." },
    { name: "Honesty & Integrity", text: "Our words and actions align. We adhere to strong moral principles." },
    { name: "The Golden Rule", text: "Do unto others as you would have them do unto you." },
    { name: "To Whom Much Is Given, Much Is Expected", text: "We believe in giving back and making a difference." }
  ],
  mission: "To build, grow, and maintain a championship team that executes our vision by living our core values and delivering exceptional experiences to our teammates, partners and residents.",
  purpose: "To be known as the most dynamic, efficient, and innovative real estate platform in the country.",
  audiences: {
    "Tier 1": ["Bankers / Investors", "Internal Employees"],
    "Tier 2": ["Third Party Vendors", "Future Employees", "Municipalities"],
    "Tier 3": ["Local Communities", "Current Renters", "Prospective Renters"]
  },
  facts: [
    "Full-service multifamily development, construction, and property management.",
    "Offices in Denver (CO), Carmel (IN), Greenwood (IN), and Nashville (TN).",
    "Multifamily communities across 22 states; more than 20,000 apartment homes delivered.",
    "Founded in 2014 by Eric Garrett (Founder & CEO).",
    "Every project must meet the CORE FIVE; only 2-4% of sites researched qualify.",
    "Also specializes in mixed-use, retail, office, and restaurant development."
  ],
  offices: [
    { city: "Greenwood", lines: ["1051 Greenwood Springs Blvd.", "Greenwood, IN 46143"] },
    { city: "Carmel",    lines: ["401 Pennsylvania Pkwy., Suite 300", "Indianapolis, IN 46280"] },
    { city: "Denver",    lines: ["5075 S. Syracuse St., 8th Floor", "Denver, CO 80237"] },
    { city: "Nashville", lines: ["6700 Tower Circle, Suite 300", "Franklin, TN 37067"] }
  ],
  photography: {
    lifestyle: "Aspirational, alludes to collaboration, confident, clear, focused, environmentally inclusive (the subject is part of something bigger).",
    project: "Aspirational, good lighting, clean, bright, sharp, and on trend."
  },

  /* Words that read stuffy or overtly corporate. The Brand Check flags them. */
  voiceFlags: ["synergy", "synergies", "utilize", "utilization", "paradigm", "circle back", "pursuant", "heretofore",
               "per our", "hereby", "aforementioned", "best-in-class", "world-class", "low-hanging fruit",
               "touch base", "move the needle", "think outside the box", "amazing", "awesome", "super excited"]
};

/* ----------------------------------------------------------------------------
   APPROVED COLOR THEMES — the only background/text pairings the Studio allows.
   logo: which logo file is placed (color only on white, white everywhere else).
---------------------------------------------------------------------------- */
TGC.THEMES = {
  slate: { name: "Slate", bg: ["#3A4652", "#252E36"], ink: "#FFFFFF", body: "rgba(255,255,255,0.80)", muted: "rgba(255,255,255,0.55)",
           eyebrow: "#FDB82B", accent: "#FDB82B", hair: "rgba(255,255,255,0.18)", scrim: "#151C22", logo: "reverse", housing: "white", dark: true },
  blue:  { name: "Garrett Blue", bg: ["#0A7DC9", "#00588F"], ink: "#FFFFFF", body: "rgba(255,255,255,0.86)", muted: "rgba(255,255,255,0.62)",
           eyebrow: "#FDB82B", accent: "#FDB82B", hair: "rgba(255,255,255,0.24)", scrim: "#002E50", logo: "reverse", housing: "white", dark: true },
  white: { name: "White", bg: ["#FFFFFF", "#F2F4F6"], ink: "#2B343D", body: "#55606B", muted: "#7792A5",
           eyebrow: "#0070B9", accent: "#0070B9", hair: "rgba(51,62,72,0.16)", scrim: "#151C22", logo: "color", housing: "black", dark: false }
};
/* Older saved work used these theme names. */
TGC.THEME_ALIASES = { blueprint: "blue", concrete: "white", charcoal: "slate", photo: "slate" };

/* ----------------------------------------------------------------------------
   FORMATS — every size the Studio can produce.
---------------------------------------------------------------------------- */
TGC.FORMATS = {
  "social-square":   { name: "Social post (square)",   desc: "Instagram, Facebook, LinkedIn feed", w: 1080, h: 1080, exports: ["png", "pdf"], kind: "social" },
  "social-portrait": { name: "Social post (portrait)", desc: "Instagram / Facebook 4:5 feed",     w: 1080, h: 1350, exports: ["png", "pdf"], kind: "social" },
  "story":           { name: "Story / Reel cover",     desc: "Instagram & Facebook stories 9:16",  w: 1080, h: 1920, exports: ["png", "pdf"], kind: "social" },
  "landscape":       { name: "LinkedIn / link post",   desc: "Landscape feed image 1.91:1",       w: 1200, h: 628,  exports: ["png", "pdf"], kind: "social" },
  "flyer":           { name: "Flyer 8.5 x 11",         desc: "Print-ready letter flyer (300 dpi)", w: 2550, h: 3300, exports: ["pdf", "png"], kind: "print", inches: [8.5, 11] },
  "screen":          { name: "Screen / signage 16:9",  desc: "TVs, Teams backgrounds, lobby screens", w: 1920, h: 1080, exports: ["png", "pdf"], kind: "screen" },
  "email-header":    { name: "Email / web banner",     desc: "Email header or web banner 3:1",    w: 1800, h: 600,  exports: ["png"], kind: "screen" },
  "presentation":    { name: "PowerPoint deck",        desc: "Editable 16:9 PowerPoint + PDF",     w: 1920, h: 1080, exports: ["pptx", "pdf"], kind: "deck" }
};

/* ----------------------------------------------------------------------------
   POST TARGETS / CONTENT TYPES (from the Brand Book social section, plus the
   most common internal requests). housing:true forces the fair-housing marks.
---------------------------------------------------------------------------- */
TGC.CONTENT_TYPES = {
  "general":     { name: "General announcement",          template: "statement", theme: "slate", housing: false, eyebrows: ["ANNOUNCEMENT", "NEWS", "UPDATE"] },
  "multifamily": { name: "Community / leasing highlight", template: "photo",     theme: "slate", housing: true,  eyebrows: ["NOW LEASING", "NOW OPEN", "COMING SOON"] },
  "milestone":   { name: "Project milestone",             template: "photo",     theme: "slate", housing: false, eyebrows: ["GROUNDBREAKING", "TOPPING OUT", "NOW DELIVERING"] },
  "award":       { name: "Award or recognition",          template: "stat",      theme: "slate", housing: false, eyebrows: ["AWARD", "RECOGNIZED", "TOP WORKPLACE"] },
  "spotlight":   { name: "Team spotlight",                template: "spotlight", theme: "white", housing: false, eyebrows: ["TEAM SPOTLIGHT", "WELCOME TO THE TEAM", "PROMOTION"] },
  "recruiting":  { name: "Hiring / benefits",             template: "points",    theme: "blue",  housing: false, eyebrows: ["NOW HIRING", "JOIN THE TEAM", "WHY GARRETT"] },
  "whygarrett":  { name: "Culture / Why Garrett",         template: "statement", theme: "blue",  housing: false, eyebrows: ["WHY GARRETT", "CULTURE", "ONE TEAM"] },
  "event":       { name: "Company or community event",    template: "event",     theme: "blue",  housing: false, eyebrows: ["SAVE THE DATE", "YOU'RE INVITED", "JOIN US"] },
  "resident":    { name: "Resident event / promotion",    template: "event",     theme: "white", housing: true,  eyebrows: ["RESIDENT EVENT", "LEASING SPECIAL"] },
  "restaurant":  { name: "Restaurant / retail opening",   template: "framed",    theme: "white", housing: false, eyebrows: ["NOW OPEN", "GRAND OPENING"] },
  "foundation":  { name: "Giving back",                   template: "framed",    theme: "white", housing: false, eyebrows: ["GIVING BACK", "COMMUNITY"] },
  "investor":    { name: "Investor / partner update",     template: "stat",      theme: "white", housing: false, eyebrows: ["BY THE NUMBERS", "PORTFOLIO UPDATE"] }
};

/* ----------------------------------------------------------------------------
   FIELD DEFINITIONS — limits are enforced by the builder, the Brand Check,
   and the instructions given to Claude.
---------------------------------------------------------------------------- */
TGC.FIELDS = {
  eyebrow:    { label: "Label",            max: 28,  hint: "Small label at the top, e.g. NOW LEASING.", caps: true },
  headline:   { label: "Headline",         max: 40,  hint: "2 to 6 words land best.", caps: true, required: true },
  body:       { label: "Supporting line",  max: 140, hint: "One short sentence.", multiline: true },
  cta:        { label: "Call to action",   max: 32,  hint: "2 to 4 words, e.g. Apply today.", caps: true },
  details:    { label: "Details",          max: 60,  hint: "Website, phone, or address." },
  statValue:  { label: "Number",           max: 8,   hint: "e.g. 20,000+, #1, 22", required: true },
  statLabel:  { label: "What it means",    max: 44,  hint: "e.g. Apartment homes delivered", caps: true, required: true },
  name:       { label: "Name",             max: 30,  hint: "Full name.", caps: true, required: true },
  role:       { label: "Title",            max: 46,  hint: "Job title and office." },
  quote:      { label: "Quote",            max: 160, hint: "Short and real, in their words.", multiline: true },
  date:       { label: "Date",             max: 26,  hint: "e.g. Friday, June 12", caps: true, required: true },
  time:       { label: "Time",             max: 24,  hint: "e.g. 5:30 - 8:00 PM" },
  location:   { label: "Place",            max: 40,  hint: "Venue or address." },
  bullets:    { label: "Points",           max: 4,   itemMax: 42, hint: "One per line, up to 4.", list: true }
};

/* ----------------------------------------------------------------------------
   TEMPLATES (LAYOUTS) — the locked designs. Each declares its fields.
---------------------------------------------------------------------------- */
TGC.TEMPLATES = {
  "statement": { name: "Statement",   desc: "Type-led. A bold headline with room to breathe.",       fields: ["eyebrow", "headline", "body", "cta", "details"], photo: "optional" },
  "photo":     { name: "Full Photo",  desc: "Your photo, edge to edge, with the headline over it.",  fields: ["eyebrow", "headline", "body", "cta", "details"], photo: "required" },
  "framed":    { name: "Framed Photo",desc: "Photo set in a clean frame, words beneath.",            fields: ["eyebrow", "headline", "body", "cta", "details"], photo: "required" },
  "stat":      { name: "Big Number",  desc: "One proud number, front and center.",                   fields: ["eyebrow", "statValue", "statLabel", "body", "details"], photo: "optional" },
  "spotlight": { name: "Spotlight",   desc: "A person: portrait, name, title, and a quote.",         fields: ["eyebrow", "name", "role", "quote"], photo: "required" },
  "event":     { name: "Event",       desc: "Date-led invitation with time and place.",              fields: ["eyebrow", "date", "headline", "time", "location", "cta", "details"], photo: "optional" },
  "points":    { name: "Key Points",  desc: "Headline with up to four numbered points.",             fields: ["eyebrow", "headline", "bullets", "cta"], photo: "optional" },
  "quote":     { name: "Quote",       desc: "A quote or core value, set large.",                     fields: ["eyebrow", "quote", "name", "role"], photo: "optional" }
};
/* Older saved work used these layout names. */
TGC.TEMPLATE_ALIASES = { headline: "statement", "photo-split": "framed", list: "points" };

/* Slide layouts for PowerPoint decks. */
TGC.SLIDE_LAYOUTS = {
  "title":    { name: "Title",           fields: ["eyebrow", "title", "subtitle", "presenter"] },
  "section":  { name: "Section divider", fields: ["number", "title", "subtitle"] },
  "bullets":  { name: "Title + bullets", fields: ["title", "bullets"] },
  "image":    { name: "Image + text",    fields: ["title", "body", "bullets"], photo: true },
  "stats":    { name: "Key numbers",     fields: ["title", "stats"] },
  "quote":    { name: "Quote / value",   fields: ["quote", "attribution"] },
  "closing":  { name: "Closing / contact", fields: ["title", "subtitle"] }
};
TGC.SLIDE_FIELDS = {
  eyebrow: { label: "Eyebrow", max: 32 }, title: { label: "Title", max: 48 }, subtitle: { label: "Subtitle", max: 90 },
  presenter: { label: "Presenter / date", max: 60 }, number: { label: "Section number", max: 3 },
  body: { label: "Body", max: 320, multiline: true }, bullets: { label: "Bullets (one per line)", max: 6, itemMax: 90, list: true },
  stats: { label: "Stats (value | label, one per line)", max: 4, itemMax: 50, list: true },
  quote: { label: "Quote", max: 220, multiline: true }, attribution: { label: "Attribution", max: 60 }
};
