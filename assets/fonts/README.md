# Brand fonts

The Studio already renders on-brand with free look-alike fonts. To render with the **exact** brand
fonts, copy these licensed files from SharePoint
(`Marketing > 01 Corporate > Branding > Fonts`) into this folder, using these exact names:

| Brand role | SharePoint file | Save here as |
|---|---|---|
| Headline: DIN Condensed Bold | `din-condensed/DIN Condensed-Bold.ttf` | `DINCondensed-Bold.ttf` |
| Sub headline: Helvetica Neue Bold | not in the folder as a single file (only `.ttc` / `.dfont`). Export Helvetica Neue Bold as `.otf` from a Mac, or skip it. | `HelveticaNeue-Bold.otf` |
| Body: Century Gothic Regular | `Century Gothic/CenturyGothicStd.otf` | `CenturyGothicStd.otf` |
| Accent: Cosmoball Script | `Cosmoball/CosmoballScript.otf` | `CosmoballScript.otf` |

Steelfish is reserved for the logo, which the Studio always places from the approved logo files,
so it is not needed here.

**Licensing:** these are commercial fonts. Putting them in a repository that is published to a
public website distributes them. Check the license terms in each font's `Licenses` folder before
committing them, and keep the repository private if the license requires it. If you can't host
them, skip this step: computers that have the fonts installed will still use them (the Studio
checks for installed fonts first), and everyone else gets the stand-ins.

The footer of the Preview card shows which brand fonts the browser found.
