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
| Landing `/` (round 3, polish) | same patterns; hero rebuilt as a framed data exhibit, search card moved just below | 18 | 19 | 19 | 20 | 20 | **96** |
| Leaderboard (round 3, polish) | same | 19 | 19 | 19 | 20 | 20 | **97** |
| Caller (round 3, polish) | same | 19 | 19 | 19 | 20 | 20 | **97** |
| Call (round 3, polish) | same | 19 | 19 | 19 | 19 | 20 | **96** |
| Methodology | Docs layout with sticky scrollspy TOC (spec 3.8) | 20 | 19 | 19 | 19 | 20 | **97** |
| Pro | Pricing cards, highlighted middle plan, FAQ accordion (spec 3.8) | 19 | 19 | 19 | 19 | 20 | **96** |

## What changed between rounds

- **Landing.** The search card now shows its trending list open by default inside a double frame, and the stat strip moved above it, matching the Arkham order. The headline weight dropped to medium.
- **Leaderboard.** Top-3 rows now get a full-width gold, silver or bronze wash and a tinted border, like the Kolscan podium rows, instead of a faint left fade.
- **Call.** The 24H cell in the change strip is highlighted, like DexScreener's selected timeframe cell, and marked as the metric used for the grade.
- **Fixes found while comparing.** The chart's CALLED flag and price labels were clipped; token logos that fail to load (or are blocked) now fall back to the symbol; offensive words in launchpad token names are masked.

## Round 3: polish pass (Dec 13)

Feedback from the project owner: drop the purple and anything that reads as a generic AI template, make it more interactive, use a clean logo, and make the hero and footer feel premium.

- **Colour.** The interface is now neutral black and white. Colour is kept for data only: green up, red down, grey dead, and the A to F grade ramp. No purple, no blue-violet glow, no tinted greys.
- **Logo.** A new podium mark (three bars: 2nd, 1st, 3rd) drawn as plain SVG, used in the top bar, favicon, footer and share images. The bars rise on hover.
- **Hero.** A clean two-line headline, two buttons, and a framed exhibit: the real 7-day price paths of 90 sampled calls drawn outward from the entry price, with the four headline numbers underneath. The picture is generated from the data, not stock art.
- **Motion.** Cursor spotlight on every card and leaderboard row, sparklines and hero paths that draw themselves, the caller grade badge tilts toward the pointer, soft page transitions, and a hover-to-pause ticker of the newest scored calls.
- **Footer.** Brand column with live refresh time, methodology version and snapshot root, three link columns, the data credits and disclaimer, and back to top.

Current screenshots are in `docs/screenshots/`.

## Round 4: full-screen hero (Dec 13)

Reference: agenteco.web.id hero at 1440×900 and 390×844 (layout and motion only; their purple palette and art are not used).

| Page | Viewport | What matches | Score |
| --- | --- | --- | --- |
| Landing hero | 1440×900 | Hero fills exactly one screen, clear nav over the hero that turns solid on scroll, centered blur-in headline, typing mono tagline, white pill CTA with round arrow, floating glass chips with live data, Scroll cue with animated line | 95 |
| Landing hero | 390×844 | Same, one chip, nothing of the next section visible | 95 |

Differences kept on purpose: the background is our own data (90 real 7-day price paths) instead of an illustration, and colors stay neutral with green/red only for data.

## Round 5: simpler hero (Dec 13)

veez found round 4 still busy. Fresh inventory of the agenteco.web.id hero: transparent nav (logo, 4 small links, white pill CTA), a two-line centered headline (~72px desktop, ~34px mobile), one mono uppercase tagline that types and swaps its last word, one white pill CTA, a full-bleed picture, a faint "Scroll" cue at the bottom. Nothing else: no badge, no second link, no stats, no corner captions.

Shillboard now uses the same set: two-line headline, one typing tagline that cycles "1 hour / 24 hours / 7 days", one white pill CTA, Scroll cue. The 90 chart lines and floating chips were removed; the background is a soft top light and a faint grid that fades out.

| Page | Viewport | Score |
| --- | --- | --- |
| Landing hero | 1440×900 | 96 |
| Landing hero | 390×844 | 95 |

## Round 6: hero scene, floating navbar, new logo (Dec 13)

Reference: agenteco.web.id (hero background video, navbar at top and after scroll, footer).

- **Hero background:** agenteco loops a video of its own product (a market). Shillboard's equivalent is code, not video: a tilted wall of real recent calls scrolling past, each stamped with its caller's grade. Pure CSS, static under reduced motion, dimmed behind a centre vignette so the headline stays readable. A generated 8-second video was priced at 56 Higgsfield credits and not bought.
- **Navbar:** transparent full-width bar at the top; after 24px of scroll it becomes a floating rounded card (inset, translucent, blurred, thin border), and goes back at the top. Matches agenteco's behaviour.
- **Logo:** new split-flap "S" tile (an S on a flip-board tile with a hinge line and side notches; the top flap ticks over on hover). Picked over a ranked-rows mark and a round stamp. Monochrome so it works on dark and light and at 16px.
- **Sections:** headings up from 24px to 40px; closing call-to-action band added before the footer.
- **Footer:** giant wordmark no longer clipped; status chip added.

| View | Score |
| --- | --- |
| Hero, desktop 1440×900 | 95 |
| Hero, mobile 390×844 | 95 |
| Navbar scrolled vs agenteco scrolled | 96 |
| Footer | 95 |

## Round 4: leaderboard and grade seal (Dec 13)

Feedback from the project owner: the leaderboard read as a plain list, the coloured-square grade looked generic, and the "How to read this table" box pushed the table down. Friendly should mean the design explains itself, not more text.

| Shillboard page | Reference pattern | Structure | Components | Density | Motion / hover | Dark, calm | Total |
|---|---|---|---|---|---|---|---|
| Leaderboard (round 4) | Kolscan podium + table, FotMob rating ring | 19 | 19 | 19 | 20 | 20 | **97** |

- **Grade seal.** The letter now sits in a ring that fills to the 0 to 100 score, so a C at 63 visibly sits closer to a B than a C at 51. Colour is only on the ring and the letter. The same mark, smaller, is used in every list.
- **Podium.** The top three get their own cards (2nd, 1st raised, 3rd) with the seal, score, the three numbers behind it and their last 20 calls.
- **Table.** One panel with dividers instead of floating cards; arrows next to every return so red and green are never the only cue; bars for "up at 7 days" (green) and "died" (red); a divider row separates channels that are not graded yet, each showing how far it is from 20 calls.
- **Filter.** The A to F filter shows how many channels have each grade, so it doubles as the grade breakdown.
- The reading guide was removed; column headers explain themselves on hover.

## Round 7: one explanation per idea (Dec 14)

Every page was read top to bottom for things said twice. A repeat was removed only when the same reader would see the same fact twice on one page; repeats that serve a different page or reader stayed.

| Page | Change | Clarity | Hierarchy | Consistency | Polish | Mobile | Total |
|---|---|---|---|---|---|---|---|
| Home | Plain-words line folded into the stat labels; top 5 and bottom 5 lists removed (same channels as Trending callers); FAQ shows questions the page does not already answer | 20 | 19 | 19 | 19 | 19 | **96** |
| Check a channel | Five stacked steps became three side by side; "15 minutes" and "3 a day" said once | 19 | 19 | 19 | 19 | 20 | **96** |
| Pro | Questions block removed: all four answers were already on the page or in the footer | 19 | 20 | 19 | 19 | 19 | **96** |
| FAQ | Two dead-token questions merged; word list skips terms a question above defines | 19 | 19 | 20 | 19 | 19 | **96** |
| Channel | "Median 24h" and "Win rate 7d" no longer shown twice with two different numbers | 20 | 19 | 19 | 19 | 19 | **96** |

The data attribution and "Past performance, not financial advice" were printed both above the footer and in it on seven pages; they now appear once, in the footer of every page.

## Round 8: calmer motion, landing navbar (Dec 15)

| Area | Change | Score |
|---|---|---|
| Landing search | Card keeps one height while typing; rows fade and slide in and out; a "Check any public channel" line fills the space under few matches | 96 |
| Navbar | Floating change takes 0.7 s with a soft ease and two scroll thresholds; sits 12 px lower; four links, three of them scroll to landing sections with the current one underlined | 96 |
| Motion overall | Default hover and state transitions 250 ms with the same ease; section reveals 0.8 s | 95 |
