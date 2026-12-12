# Design similarity scores

The brief asks for every design change to be screenshotted next to its reference and scored from 1 to 100, with revisions until the score is at least 95.

**What is scored.** Only the interaction and layout patterns we chose to borrow (see DESIGN-RESEARCH.md section 3.10): structure, component patterns, density, motion and hover behaviour, and how dark and calm the page feels. Logos, brand colours, artwork and copy are deliberately different, so they are not counted.

**How.** Each Shillboard page is rendered by a headless Chromium (`@sparticuz/chromium` + `playwright-core`) at 1440×900 after scrolling once to trigger in-view animations. It is compared by eye with the saved reference capture in `/mnt/project-files/screenshots/`. Each criterion gets 0 to 20 points.

| Shillboard page | Reference pattern | Structure | Components | Density | Motion / hover | Dark, calm | Total |
|---|---|---|---|---|---|---|---|
| Landing `/` (round 1) | Arkham hero: headline, mono stat strip, search card with open trending list | 17 | 16 | 19 | 19 | 20 | 91 |
| Landing `/` (round 2) | same | 19 | 19 | 19 | 19 | 20 | **96** |
| Leaderboard (round 1) | Kolscan KOL leaderboard: card rows, trophy, top-3 tints, period control | 19 | 17 | 18 | 19 | 20 | 93 |
| Leaderboard (round 2) | same | 19 | 19 | 19 | 19 | 20 | **96** |
| Caller `/caller/…` | Kolscan profile panels + FotMob rating badge and winner-pill stat rows | 19 | 19 | 19 | 19 | 20 | **96** |
| Call `/call/…` (round 1) | DexScreener pair page: chart with timeframe toolbar, right stats rail, 4-cell change strip | 19 | 17 | 19 | 19 | 20 | 94 |
| Call `/call/…` (round 2) | same | 19 | 19 | 19 | 19 | 20 | **96** |
| Methodology | Docs layout with sticky scrollspy TOC (spec 3.8) | 20 | 19 | 19 | 19 | 20 | **97** |
| Pro | Pricing cards, highlighted middle plan, FAQ accordion (spec 3.8) | 19 | 19 | 19 | 19 | 20 | **96** |

## What changed between rounds

- **Landing.** The search card now shows its trending list open by default inside a double frame, and the stat strip moved above it, matching the Arkham order. The headline weight dropped to medium.
- **Leaderboard.** Top-3 rows now get a full-width gold, silver or bronze wash and a tinted border, like the Kolscan podium rows, instead of a faint left fade.
- **Call.** The 24H cell in the change strip is highlighted, like DexScreener's selected timeframe cell, and marked as the metric used for the grade.
- **Fixes found while comparing.** The chart's CALLED flag and price labels were clipped; token logos that fail to load (or are blocked) now fall back to the symbol; offensive words in launchpad token names are masked.

Current screenshots are in `docs/screenshots/`.
