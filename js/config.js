/* ==========================================================================
   TGC MARKETING STUDIO — SETTINGS
   This is the only file you need to edit after deploying.
   ========================================================================== */
window.TGC_CONFIG = {
  /* URL of the Cloudflare Worker that talks to Claude (see README.md, "Connect Claude").
     Example: "https://tgc-marketing-studio.<your-account>.workers.dev"
     Leave empty and the Studio still works: "Ask Claude" switches to a
     copy-the-prompt / paste-the-reply flow that works with Claude.ai.      */
  workerUrl: "https://tgc-marketing-studio.bshives.workers.dev",

  /* Optional shared passcode. If you set STUDIO_ACCESS_CODE on the Worker,
     put the same value here. (Light protection only — the code is visible
     in the page source. Use Cloudflare Access for real sign-in.)           */
  accessCode: "",

  /* Where "Send to Marketing for approval" emails go. Leave empty to hide
     that button.                                                          */
  marketingEmail: "",

  /* Shown on the Asset Library page for the original/vector files. */
  brandFolderUrl: "https://thegarrettco2.sharepoint.com/sites/Marketing/Marketing/01%20Corporate/Branding"
};
