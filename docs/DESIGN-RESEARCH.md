# Shillboard: Design Research and Spec

Studied 2026-12-12 in a cloud browser at 1440x900. Mobile checks used 500x844, because the browser's minimum width is 500. We copy interaction patterns and layout ideas only. No logos, brand colors or assets are taken from any site. All hex values below are approximations read from screenshots.

---

## 0. TL;DR

- **Fully dark and cool-neutral.** The base is near-black, about #0A0B0D, with three stepped surfaces and 1px borders. There is no beige, no cream and no warm grey.
- **The letter grade is the hero element.** Each grade A to F has its own hue (mint, lime, amber, orange, rose). The grade is drawn as a big rounded-square badge with a soft glow in the same hue. FotMob's rating pill is the model: color carries the meaning, and the number or letter sits on top.
- **The leaderboard uses row cards, not a bare table.** This follows Kolscan. Top-3 rows get a tinted surface and a medal-tone rank, as on Kolscan and Kaito. A segmented time filter (7D / 30D / All) sits top-right.
- **Every number uses tabular figures.** Green and red are for returns only. Grades never use plain green and red, so "grade" and "return" stay readable as two separate signals.
- **The evidence (call detail) page borrows DexScreener's layout.** The chart is on the left with a timeframe bar, a stats panel is on the right, and a dense table sits below. We add our own vertical "CALL" marker and 1h / 24h / 7d checkpoint dots.
- **Motion has a purpose.** On load: the grade letter springs in, numbers count up, and rows stagger in. On hover: rows lift by 1px and the border brightens. On scroll: sections reveal once. Everything respects `prefers-reduced-motion`.

---

## 1. Per-site findings

### 1.1 Kolscan: KOL leaderboard and KOL profile

**What it is.** A ranked list of crypto KOL wallets by realized PnL. This is the closest analogue to Shillboard.

**Colors.** Page #121315. Row card #1B1D20 with a 1px #3A3D42 border. Top-3 tints: #1 gold/olive #4A3F1E (a trophy icon replaces the number), #2 grey #26282B, #3 bronze #2A2616. PnL green #16C60C / #22C55E. Wins/losses are split green/red ("15/10"). Active chain chip: #0B3A6B fill with a blue border. Inactive chip: grey text, #2A2C30 border.

**Typography.** A plain Helvetica or Arial look. Names are bold, about 18–20px. Numbers are about 18px bold. Short wallet addresses (e.g. "5YRgrP") are grey and about 15px.

**Spacing and radii.** Row cards are about 58px tall with about 10px between them, radius about 4–6px. The main column is centered and about 770px wide. A ~190px promo card sits on the right.

**Components**

- Daily / Weekly / Monthly segmented control. It has a 1px outline container, and the active item has a #3A3D42 fill with radius 4.
- Chain filter chips: a full-radius pill row under the navigation.
- Each row: rank, 28px circle avatar, name, Telegram and X icon badges, short address, then a right-aligned win/loss count and PnL.
- Profile header: avatar, name (22px bold), social icons and address on the left. A "PnL Calendar" outline button and a 1d / 3d / 7d / 14d / 30d segmented control on the right.
- Profile body: two bordered panels (#4A4D52 border, radius 6).
  - "Stats / Holdings" (title acts as a tab): label-left, value-right rows for Win Rate, Avg Duration, Top Win, Volume and Realized/Unrealized profit, colored by sign.
  - "Defi Trades": a scrolling feed with a search box. Buy is green, Sell is red, with relative time ("3hr").
- Full-width "Token PnL" panel: a sort dropdown and a two-column grid of token cards with Bought (green), Sold (red), Holding (amber), ROI and Duration.
- Skeleton loaders: flat grey bars (#1E2023) while data loads.

**Hover and focus.** Rows lighten slightly on hover. Focus rings were not observed.

**Motion.** Almost none, apart from skeleton-to-content swaps.

**Mobile (500px).** Panels stack into one column, the navigation collapses to a hamburger, and button labels shorten ("Pump app" becomes "App").

**Take for Shillboard.** The row-card leaderboard, the top-3 tint, the inline wins/losses split, the label/value stat panel, and the skeletons. **Avoid:** bright saturated green everywhere (it is tiring) and the generic Arial look.

### 1.2 Polymarket: not studied

polymarket.com could not be opened in this browser because it is on the browser's blocked-site list. Nothing here was observed. From general prior knowledge, its probability cards with a big percentage and a Yes/No split bar are a useful idea for our "% positive after 7d" stat. That idea is not verified here.

### 1.3 Kaito: Yapper and mindshare leaderboards

**Colors.** Page #0B0F14 (deep navy-black, with a faint aurora-blue gradient strip at the top). Left sidebar #0E1217, ~210px, active item #1E2329 radius 6. Teal accent #2EE6B6 / #19D3A2. Deltas ▲ #2BD4A0 and ▼ #F0506E. Treemap tiles run #163A2C → #1E5A3F (up) or #3A1820 → #8A2236 (down), deeper as the change grows. Top tile borders: #1 gold #F3D98B, #3 peach #F2C9A8. Top-3 table row tints: gold #2A2616, silver #26292E, bronze #2B211C.

**Typography.** An Inter-like sans. Table numbers are 12–13px. Tile names in the treemap are large (up to about 28px). Rank numbers on tiles are large and sit top-right.

**Components**

- **Mindshare treemap.** Tile area equals share. Tile color shows change direction and intensity. Each tile has a faint sparkline in a lighter tone, the name and a %.
- **Tier breadcrumb.** "• Top20 > Top21-50 > Top51-100", with a teal dot marking the active tier. A "3M" period dropdown pill sits beside it.
- **Hover tooltip.** A glass card (#1A1F27, border #2C333D, radius 8) with avatar, name, handle, the current value in accent color, and a mini 12-month sparkline. This was the best micro-interaction seen across all sites.
- **"Top Gainer" table.** A segmented "Absolute (bps) / Relative (%)" control. Columns: Current, Δ7D, Δ30D…
- **Full Leaderboard.** Three side-by-side table cards (by sector, region and smart following). Each card has an icon header and a faint big icon watermark. Column headers are sortable with ⇕ icons. Rows are about 40px. The top 3 have tinted rows and colored rank numbers.
- **CTA bar.** "Explore Full Leaderboard" on a full-width gradient bar.
- **Promo modal.** A glass modal with a gradient CTA. It closes on Esc.

**Motion.** Tooltips follow the cursor and fade in. The treemap re-lays out when the tier changes.

**Take for Shillboard.**

- The hover-card with a sparkline, for leaderboard rows and grade badges.
- Medal tints for the top 3.
- An optional treemap-style "Hall of Shame / Fame" block on the landing page, with tile size equal to follower reach and color equal to grade.
- Sortable headers with an arrow icon.

**Avoid:** teal as our brand color, and image-backed tabs.

### 1.4 Arkham Intel: landing page and entity page

intel.arkm.com redirects to arkm.com. The landing page was studied in full. The entity page (/explorer/entity/blackrock) rendered its skeleton and then stopped at a Cloudflare "Verify you're human" check. The check was left untouched, so the entity layout below comes from the pre-check skeleton only.

**Landing**

- **Background.** Near-black navy, about #0D0F14. Behind the hero, a heavily darkened black-and-white portrait slowly cross-fades.
- **Headline.** "See Who's Behind the Blockchain", about 56px, light weight (300–400), centered.
- **Stat strip.** Uppercase monospace numbers with wide letter-spacing, grey (#8A8F99), separated by "|". Example: "4B+ ADDRESSES IDENTIFIED | 1.2M+ ENTITIES TRACKED …".
- **Search card.** A large centered card (radius about 16, border #2A2E37, fill #12151B). The placeholder cycles entity names with a typewriter animation. A "TRENDING ENTITIES" mono label heads rows of avatar, name and a right-aligned type. The first row is highlighted (#1C1F26, radius 8); lower rows fade out with a gradient mask.
- **Logo marquee** of partners.
- **Navigation.** Text links, a search pill with a "/" keyboard hint, a dark "Log in" button and a blue (#3B6FD6) "Sign up" button.
- **Cookie banner.** Offers "Reject optional", which we picked.

**Entity page skeleton**

- An identity block: a ~90px circle avatar with name and tag bars.
- A 2x2 grid of panels (bg #11131A, border #20232B, radius about 8), each with **UPPERCASE monospace tabs**: PORTFOLIO / HOLDINGS BY CHAIN / ARCHIVE; BALANCES HISTORY / PROFIT & LOSS; EXCHANGES / TOP COUNTERPARTIES; TRANSFERS / INFLOW / OUTFLOW. The active tab is brighter; inactive tabs sit on a slightly lighter strip.
- Zebra-row tables. While loading: pill-shaped placeholder bars and a faint large logo watermark. Footer: small uppercase mono links.

**Take for Shillboard.**

- A hero with a big search box: "Look up any caller…", cycling placeholder names, and a trending-callers list inside the card.
- A monospace uppercase stat strip ("1,284 CALLS GRADED | 212 CALLERS | 61% DIED").
- Monospace uppercase panel tabs on the caller profile.
- The `/` keyboard shortcut to focus search.

### 1.5 FotMob: player rating badge and match stats

The site is light mode. We borrow the pattern only, not the colors.

**Rating pill**

- Fully rounded, with a bold white number of about 12–13px and padding about 2x6px. It overlaps the avatar's top-right corner.
- Color scale observed:
  - orange (#F08022) for 5.5–6.9
  - green (#33C771 / #1EC66C) for 7.0–7.9
  - deeper green for 8+
  - blue (#1E8FFF) with a ★ for Player of the Match
  - red is expected below about 5, but was not seen
- The pill always shows the exact number. Color only reinforces it.

**Lineup pitch.** Players sit at their formation positions, each with an avatar, a rating pill and small event icons (goal, card, captain "C", sub arrow with minute).

**Stats tab**

- **Possession split bar.** Two adjoining pills with the % inside: left team black, right team red (#C40C0C).
- **"Winner pill" comparison rows.** The label is centered and a value sits at each end. The higher value is wrapped in a filled pill in that team's color; the lower one stays plain text. You see who won the stat in a fraction of a second.
- **Grouped sections:** Expected goals / Shots / Duels / Passes / Defense.
- A chip group filters the player-stats table (Top stats / Attack / Passes…). The table has a sortable rating column.
- A shot map with a ‹ 44' › stepper that moves through events.

**Other observations.** Cards are white with radius about 16. Tabs have an underline on the active tab. A "Live" chip shows a dot. A horizontal carousel shows avatar + rating pill + score.

**Take for Shillboard.**

- The grade badge works like the rating pill: color scale plus exact value, overlapping the caller avatar in lists.
- **Winner-pill rows** on the caller-vs-caller compare view and on the caller profile ("Caller vs. market median").
- A split bar for "positive / negative / died" outcomes.
- An event stepper (‹ call 3 of 41 ›) on the call detail page.

### 1.6 DexScreener: Solana list and pair page

**List page**

- Left sidebar about #17181B; main background about #0F1012. A row of DEX tabs, then a "Metas" ticker strip with ▲ / ▼ arrows, then three stat cards (24H VOLUME / 24H TXNS / LATEST BLOCK "0s ago").
- Filter bar: a blue "Last 24 hours" pill; a "Trending" group with 5M / 1H / 6H / 24H chips inside a blue container (active chip white on blue); Top / Gainers / New Pairs buttons; a "Rank by" dropdown.
- Dense table with a #1E1F23 header in small uppercase. Rows are about 40px: grey "#1", 28px token icon (radius 4), bold symbol, grey "/SOL", name. MCAP is blue #5AA9F5, AGE yellow-green #C9D86A, percent columns green #3FBF6F / red #E5484D, and grey for 0%.

**Pair page**

- **Left (~860px).** A TradingView candle chart in market-cap mode.
  - Toolbar: 1s / 1m / 5m / **15m** / 1h / 4h / D intervals (active one blue), Line/Candles toggle, "Price / Mcap" and "USD / SOL" two-state text toggles, and a Full screen button.
  - Below the chart: a range bar 5y / 1y / 6m / 3m / 1m / 5d / 1d, a clock "15:51:26 (UTC)", and % / log / auto.
  - Candles: green #26A69A-like and red #EF5350-like. Volume bars are muted copies of the same. The last price sits on the right axis as a red tag with a dotted horizontal line.
  - An OHLC readout in the top-left updates on crosshair hover.
- **Bottom.** Tabs: Transactions / Top Traders / KOLs / Holders (32,118) / Maps. The panel can be minimized or maximized, and a drag handle resizes the split.
  - Transactions table columns: DATE (relative, "8s ago", in monospace), TYPE (↑ Buy green / ↓ Sell red with a round icon), USD, TOKEN, SOL, PRICE, TRADER (short address with a tiny holdings bar), filter funnels on every header, and a TXN external link.
  - Every cell in a row takes the row's side color (green or red). The table reads as a stream at a glance.
- **Right panel (~300px).**
  - Token name with a copy icon, rank badge "#2", and the breadcrumb chain > DEX via launchpad.
  - Banner image, then Website / Twitter / Telegram link chips.
  - A grid of boxed stat tiles: PRICE USD, PRICE in SOL, LIQUIDITY, FDV, MKT CAP. Each has an uppercase 11px label over a bold 15px value inside a 1px-bordered box with radius 6.
  - A 4-cell period strip (5M / 1H / 6H / 24H), each cell showing its % change in green or red. The selected cell (24H) has a lighter fill and drives the stats below it.
  - **Buy/sell pressure bars.** BUYS vs SELLS, BUY VOL vs SELL VOL, BUYERS vs SELLERS. Each pair has its two numbers above a thin two-color bar (green left, red right) split in proportion.
  - Watchlist / Alerts buttons and a Buy / Sell button pair.
  - Pair info rows: Pair created "10mo 7d ago", pooled amounts, and addresses shortened to "A6KHM...1vrq" with copy and an "EXP" explorer link.
  - An audit row: "No issues ✓".
- **Top ticker** of trending pairs: "#1 BEAT 3K% 10h", with the current pair highlighted.

**Take for Shillboard**

- Use this exact information architecture for the call detail page: chart on the left, evidence panel on the right, table below.
- The period strip, where clicking a period re-scopes the stats.
- The two-color proportion bars.
- The shortened address with copy and explorer link.
- Relative times in monospace.
- Whole rows tinted by side.

**Avoid:** the cluttered sidebar, ads, and the TradingView dependency. Use lightweight-charts or a custom SVG so we can draw our own call marker.

### 1.7 godly.website (optional)

godly.website now redirects to recent.design, a light-mode gallery, so no dark landing trends could be sampled directly. One relevant tile was "Texture Progress": dark cards with chunky textured gradient progress bars and big percentage numbers. This is a good idea for our "% positive after 7d" meters. General trends seen there: masonry cards with radius about 12, a pill category filter row, and a hover arrow button on each card.

---

## 2. Saved screenshots

All are under `/mnt/project-files/screenshots/`.

| File | Shows |
|---|---|
| page-2026-12-12T15-46-42-931Z.png | Kolscan KOL leaderboard, desktop: top-3 tints, trophy, Daily/Weekly/Monthly control, chain chips |
| page-2026-12-12T15-47-33-451Z.png | Kolscan leaderboard, second desktop capture |
| page-2026-12-12T15-47-45-431Z.png | Kolscan KOL profile: stats panel, Defi Trades feed, Token PnL cards |
| page-2026-12-12T15-47-51-386Z.png | Kolscan profile at mobile width (500x844), single-column stack |
| page-2026-12-12T15-48-09-672Z.png | Kaito leaderboard with promo modal (glass modal, gradient CTA) |
| page-2026-12-12T15-48-16-421Z.png | Kaito mindshare treemap + Top Gainer table |
| page-2026-12-12T15-48-26-396Z.png | Kaito treemap hover tooltip with sparkline |
| page-2026-12-12T15-48-33-326Z.png | Kaito Full Leaderboard: three sortable table cards, top-3 row tints |
| page-2026-12-12T15-48-46-501Z.png | Arkham landing hero: light headline, mono stat strip, search card with trending list |
| page-2026-12-12T15-49-01-944Z.png | Arkham entity page blurred behind the Cloudflare human check (shows the stop) |
| page-2026-12-12T15-49-45-636Z.png | FotMob lineup pitch with colored rating pills |
| page-2026-12-12T15-50-03-954Z.png | FotMob match stats: possession split bar, winner-pill rows |
| page-2026-12-12T15-51-26-875Z.png | DexScreener pair page: chart toolbar, timeframes, right stats panel, buy/sell bars, transactions table |

---

## 3. Shillboard design spec

### 3.1 Principles

1. **One glance, one verdict.** The letter grade is always the largest and most colorful element in its context.
2. **Evidence is one click away.** Every number links to the calls behind it. Every call links to its chart.
3. **Color carries meaning, never decoration.** The grade hues are reserved for grades. Green and red are reserved for returns. Everything else is greyscale plus one accent.
4. **Calm dark.** Low-chroma neutrals, no pure #000, no pure #FFF body text, and no warm or beige tints.

### 3.2 Color tokens (dark only)

| Token | Hex | Use |
|---|---|---|
| `bg` | #0A0B0D | page background |
| `surface-1` | #111317 | cards, panels, table body |
| `surface-2` | #171A1F | hovered rows, inputs, table header, segmented track |
| `surface-3` | #1F232A | active segment, pressed, tooltips, popovers |
| `border` | #252A32 | default 1px hairline |
| `border-strong` | #343A44 | hover and focus borders, dividers in dense tables |
| `text-primary` | #ECEEF2 | headings, values |
| `text-secondary` | #A4ABB8 | labels, body |
| `text-muted` | #6B7380 | captions, axis ticks, placeholders |
| `accent` | #8B7CFF | brand violet: links, focus ring, active tab underline, primary button |
| `accent-hover` | #A193FF | |
| `accent-soft` | #8B7CFF1F | accent at 12% alpha, for selected chip fill |
| `positive` | #2FD08A | positive return, "pumped" |
| `positive-soft` | #2FD08A1A | |
| `negative` | #F2596B | negative return |
| `negative-soft` | #F2596B1A | |
| `dead` | #7A808C | died / rugged tokens: grey with a ✕ glyph, never red, so the "died" stat reads separately |
| `warning` | #F5B544 | low-sample warnings ("only 4 calls") |

**Grade scale.** These hues are deliberately distinct from the references: no Kolscan green, Kaito teal, FotMob orange or blue, or DexScreener blue. Each grade has a fill (for text and border), a soft background (at 14% alpha) and a glow.

| Grade | Fill | Soft bg | Glow (box-shadow) | Meaning |
|---|---|---|---|---|
| A | #5BE3A6 (mint) | #5BE3A624 | 0 0 32px #5BE3A640 | consistently profitable calls |
| B | #B8E05C (lime) | #B8E05C24 | 0 0 28px #B8E05C33 | |
| C | #F2CF4A (amber) | #F2CF4A24 | 0 0 24px #F2CF4A2E | |
| D | #F59A4C (tangerine) | #F59A4C24 | 0 0 24px #F59A4C2E | |
| F | #F0506E (rose) | #F0506E24 | 0 0 36px #F0506E4D | exit-liquidity farmer |
| N/A | #6B7380 | #6B738024 | none | fewer than the minimum number of calls |

Rules for grade colors:

- Grade badges use a dark text color (#0A0B0D) on the solid fill at large sizes. Small chips use the soft background with fill-colored text.
- Contrast: every fill reaches at least 7:1 against `bg`, and #0A0B0D on every fill passes AA.
- F gets the strongest glow on purpose. Shaming is the product's hook.
- Optional +/- modifiers (A-, B+) render as a superscript in `text-secondary`.

**Medal tints** for top-3 leaderboard rows are applied as an inset gradient from the left over `surface-1`:

- #1: #E8C76A at 10% (`#E8C76A1A`), plus a 2px left border #E8C76A
- #2: #C9D1DC at 8%
- #3: #D9A27A at 8%

### 3.3 Typography

**Fonts.** Geist Sans for UI and Geist Mono for numbers, addresses and labels. Both ship with Next.js through `next/font/google`, so there are no extra assets. Set `font-feature-settings: "tnum" 1, "ss01" 1` on all numeric cells. In Tailwind that is `tabular-nums`.

| Token | Size / line height | Weight | Tracking | Use |
|---|---|---|---|---|
| `display-grade` | 160 / 1 (mobile 112) | 800 | -0.04em | the giant letter on a caller profile |
| `grade-lg` | 56 / 1 | 800 | -0.03em | leaderboard badge, hero sample cards |
| `display` | 56 / 1.05 (mobile 36) | 600 | -0.03em | landing H1 |
| `h1` | 36 / 1.15 | 600 | -0.02em | page titles |
| `h2` | 24 / 1.25 | 600 | -0.01em | section titles |
| `h3` | 18 / 1.35 | 600 | 0 | card titles |
| `body` | 15 / 1.55 | 400 | 0 | paragraphs |
| `body-sm` | 13 / 1.5 | 400 | 0 | table cells |
| `label` | 11 / 1.2, mono, UPPERCASE | 500 | +0.08em | stat labels, panel tabs, stat strip (Arkham style) |
| `num-xl` | 32 / 1.1, mono | 600 | -0.01em | key stats (median 24h return) |
| `num` | 14 / 1.4, mono | 500 | 0 | table numbers |

### 3.4 Spacing, radii, borders, elevation

- **Spacing.** A 4px base. Card padding is 20 on desktop and 16 on mobile. Gaps between sections are 64 on desktop and 40 on mobile. Leaderboard rows are 64px tall with an 8px gap.
- **Radii:**
  - `xs` 4: chips inside tables
  - `sm` 6: inputs, segmented items
  - `md` 10: row cards, stat tiles
  - `lg` 14: panels, chart card
  - `xl` 20: hero search card, pricing cards
  - `full`: pills, avatars
  - The grade badge uses a squircle: radius at 28% of its size.
- **Borders.** 1px `border` everywhere. On hover and focus use `border-strong`. The focus ring is 2px `accent`, offset 2px, `focus-visible` only.
- **Shadows.** There are no drop shadows on dark surfaces. Elevation comes from a lighter surface plus a border. The only shadows are:
  - `shadow-pop: 0 12px 32px -8px #00000099, 0 0 0 1px #343A44` for popovers and tooltips (the Kaito-style hover card)
  - the grade glows listed above
  - `glow-accent: 0 0 0 1px #8B7CFF66, 0 8px 24px -6px #8B7CFF55` for the primary button on hover
- **Background texture.**
  - Landing hero only: a radial gradient `radial-gradient(60% 50% at 50% 0%, #8B7CFF14, transparent)` plus a 2% noise PNG. Everything else stays flat.
  - A faint giant "A+" or "F" watermark letter (#FFFFFF05) may sit behind the profile header, borrowing Kaito's and Arkham's watermark idea.

### 3.5 Tailwind v4 theme (`src/app/globals.css`)

```css
@import "tailwindcss";

@theme {
  --color-bg: #0A0B0D;
  --color-surface-1: #111317;
  --color-surface-2: #171A1F;
  --color-surface-3: #1F232A;
  --color-border: #252A32;
  --color-border-strong: #343A44;
  --color-fg: #ECEEF2;
  --color-fg-2: #A4ABB8;
  --color-fg-3: #6B7380;
  --color-accent: #8B7CFF;
  --color-accent-hover: #A193FF;
  --color-pos: #2FD08A;
  --color-neg: #F2596B;
  --color-dead: #7A808C;
  --color-warn: #F5B544;
  --color-grade-a: #5BE3A6;
  --color-grade-b: #B8E05C;
  --color-grade-c: #F2CF4A;
  --color-grade-d: #F59A4C;
  --color-grade-f: #F0506E;
  --color-grade-na: #6B7380;

  --font-sans: var(--font-geist-sans), ui-sans-serif, system-ui, sans-serif;
  --font-mono: var(--font-geist-mono), ui-monospace, monospace;

  --radius-xs: 4px; --radius-sm: 6px; --radius-md: 10px;
  --radius-lg: 14px; --radius-xl: 20px;

  --shadow-pop: 0 12px 32px -8px #00000099, 0 0 0 1px #343A44;
  --shadow-glow-a: 0 0 32px #5BE3A640;
  --shadow-glow-f: 0 0 36px #F0506E4D;

  --ease-out-expo: cubic-bezier(0.16, 1, 0.3, 1);
  --ease-out-quint: cubic-bezier(0.22, 1, 0.36, 1);

  --animate-shimmer: shimmer 1.6s linear infinite;
  @keyframes shimmer { to { background-position: -200% 0; } }
}

html { background: var(--color-bg); color: var(--color-fg); color-scheme: dark; }
.num { font-family: var(--font-mono); font-variant-numeric: tabular-nums; }
.skeleton {
  background: linear-gradient(90deg, #171A1F 0%, #1F232A 50%, #171A1F 100%);
  background-size: 200% 100%; animation: var(--animate-shimmer); border-radius: 6px;
}
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after { animation-duration: 1ms !important; transition-duration: 1ms !important; }
}
```

Use a `grade` map in TypeScript for dynamic classes, because Tailwind cannot see interpolated class names:

```ts
export const GRADE = {
  A: { text: "text-grade-a", bg: "bg-grade-a", soft: "bg-grade-a/15", ring: "ring-grade-a/40", glow: "shadow-[0_0_32px_#5BE3A640]" },
  B: { text: "text-grade-b", bg: "bg-grade-b", soft: "bg-grade-b/15", ring: "ring-grade-b/40", glow: "shadow-[0_0_28px_#B8E05C33]" },
  C: { text: "text-grade-c", bg: "bg-grade-c", soft: "bg-grade-c/15", ring: "ring-grade-c/40", glow: "shadow-[0_0_24px_#F2CF4A2E]" },
  D: { text: "text-grade-d", bg: "bg-grade-d", soft: "bg-grade-d/15", ring: "ring-grade-d/40", glow: "shadow-[0_0_24px_#F59A4C2E]" },
  F: { text: "text-grade-f", bg: "bg-grade-f", soft: "bg-grade-f/15", ring: "ring-grade-f/40", glow: "shadow-[0_0_36px_#F0506E4D]" },
} as const;
```

### 3.6 Motion spec (Framer Motion)

Framer Motion is not installed yet. Add the `motion` package (`npm i motion`) and import from `motion/react`. It is the current name of Framer Motion and has the same API.

**Tokens**

| Name | Value | Used for |
|---|---|---|
| `instant` | 0.12s, ease-out | hover color and border, chip toggle |
| `quick` | 0.2s, `[0.22,1,0.36,1]` | tooltips, segmented indicator, tab underline |
| `base` | 0.35s, `[0.16,1,0.3,1]` | entrances, panel swaps |
| `slow` | 0.8–1.2s, `[0.16,1,0.3,1]` | number count-ups, chart line draw |
| `spring-ui` | `{ type: "spring", stiffness: 500, damping: 38 }` | `layoutId` pill indicators, row reorder |
| `spring-grade` | `{ type: "spring", stiffness: 260, damping: 18, mass: 0.9 }` | grade letter stamp (slight overshoot) |

**On load**

- **Page shell.** Fade plus `y: 8 → 0`, `base`. No full-page transitions between routes; they feel slow.
- **Leaderboard rows.** Staggered by 0.03s (cap the stagger at the first 15 rows), `opacity 0 → 1`, `y: 6 → 0`.
- **Grade badge ("the stamp").**
  - `scale: 1.4 → 1`, `rotate: -8° → 0°`, `opacity 0 → 1`, using `spring-grade`.
  - Delay 0.15s after the header.
  - The glow fades in 0.2s after the letter lands.
  - For F only: one 0.3s horizontal shake (`x: [0,-4,4,-2,0]`). Use sparingly.
- **Key stats.** Count up from 0 over 0.9s with `animate()` + `useMotionValue`, formatted per frame with tabular-nums so widths do not jitter.
- **Chart on call detail.**
  - The price line draws with `pathLength 0 → 1` over 0.9s.
  - Then the call marker drops in (`y: -12 → 0`, spring).
  - Then the 1h / 24h / 7d checkpoint dots pop in one by one (0.12s stagger, `scale 0 → 1`).
  - Each checkpoint label slides out from its dot.

**On scroll** (`whileInView`, `viewport={{ once: true, margin: "-80px" }}`)

- Landing sections fade up 16px over `base`.
- Methodology steps reveal one after another, with a vertical progress line that fills as you scroll. Use `useScroll` + `scaleY`.
- Distribution bars (outcome split) grow from 0 width over `slow`.

**On hover and press**

- **Row cards.** Background `surface-1 → surface-2`, border to `border-strong`, `y: -1`, all `instant`. The chevron on the right slides 2px. The whole row is a link.
- **Grade badge hover.** The glow intensifies (alpha +15%). The tooltip shows the grade breakdown: three metric bars plus the sample size.
- **Kaito-style hover card** on a caller name or avatar. Delay 250ms, `quick`. It shows avatar, handle, grade chip, a 30-call return sparkline and channel size.
- **Buttons.** `whileTap={{ scale: 0.97 }}`. The primary button gets `glow-accent` on hover.
- **Segmented controls and tabs.** A shared `layoutId="seg-pill"` background slides between options with `spring-ui`. The tab underline uses `layoutId` the same way.
- **Sorting the leaderboard.** Wrap rows in `<LayoutGroup>` with `layout` on each row so rows glide to their new positions (`spring-ui`). This is the single most "alive" interaction, so make sure it works.

**Live and loading**

- Skeletons use the shimmer class, matching the real layout exactly (Kolscan/Arkham pattern). Swap to content with a 0.2s crossfade.
- A "Last graded 2m ago" chip has a pulsing 6px dot (`opacity [1,0.4,1]`, 2s loop).

**Reduced motion.** Read `useReducedMotion()`. When it is true, drop the transforms, keep only opacity fades of 0.15s, and skip the count-ups (show the final values).

### 3.7 Core components

1. **`<GradeBadge grade size="sm|md|lg|xl" />`**: a squircle in the solid grade fill with a dark letter. Sizes sm 28, md 44, lg 72, xl 168. `xl` adds the glow and a 1px inner highlight (`inset 0 1px 0 #FFFFFF33`). A `<GradeChip>` variant (soft background, colored letter, 20px tall) is for tables. On avatars the badge overlaps the bottom-right corner, borrowing FotMob's pill-on-avatar layout.
2. **`<SegmentedControl>`**: track `surface-2` with border, radius sm, padding 2. Items are 28px tall in `label` font. The active item is `surface-3` with the sliding pill.
3. **`<StatTile label value delta? hint?>`**: DexScreener/Kolscan style. Mono uppercase 11px label, `num-xl` value, optional colored delta. A dotted underline on the label opens a definition tooltip that links to Methodology.
4. **`<SplitBar parts=[pos, neg, dead]>`**: a 6px full-radius bar with `pos` / `neg` / `dead` segments. Hover shows counts; width animates on view.
5. **`<WinnerRow label left right>`**: FotMob comparison. The better value sits inside a filled pill in its side's color. Used in compare views and "vs. median".
6. **`<HoverCard>`**: Kaito style. `surface-3`, `shadow-pop`, radius md, 280px wide, with a sparkline.
7. **`<Sparkline>`**: SVG, 2px stroke, `pos` or `neg` by the sign of the last value, 10% area fill in the same hue, no axes.
8. **`<AddressPill>`**: "7xKp…3fQa" in mono, with a copy icon (✓ for 1.2s after copying) and an explorer link icon.
9. **`<OutcomeTag>`**: PUMPED (pos-soft), FLAT (surface-3), DUMPED (neg-soft), DIED ✕ (dead, strikethrough-style).

### 3.8 Page layouts

The global shell is a top bar 60px tall with `bg/80` and `backdrop-blur-md`, sticky, with a bottom border. It holds:

- left: wordmark
- center: Leaderboard / Methodology / API
- right: search pill with a `/` hint (Arkham), then a "Get Pro" accent button

The content max width is 1200px, with 24px side padding (16px on mobile). There is no sidebar, because the app has few pages.

#### Landing `/`

1. **Hero.** Centered, with the soft violet radial gradient.
   - Mono `label` eyebrow: "TELEGRAM CALLER REPORT CARDS".
   - H1 (`display`): "Every caller gets a grade."
   - Subline in `fg-2`, 18px.
   - Below it, an Arkham-style search card (radius xl, 640px wide). The placeholder cycles through caller handles with a typewriter effect.
     - Focusing the card opens a list: "TRENDING CALLERS", each row with avatar, handle and a `GradeChip`. Lower rows fade with a mask.
     - Keyboard: ↑↓ to move and Enter to open.
2. **Stat strip.** Mono uppercase, `fg-3`, numbers in `fg`, separated by "|". Example: "1,284 CALLS TRACKED | 212 CALLERS GRADED | 61% OF CALLED TOKENS DIED". The numbers count up on view.
3. **"Report cards" row.**
   - Three to five sample caller cards. Each shows avatar, name, a big `GradeBadge lg` with a stamp animation on view, three mini stats and a sparkline.
   - Show a mix: one A, one C and one F. The F card gets the glow.
   - Horizontal scroll-snap on mobile.
4. **"Hall of Fame / Hall of Shame" split.** Two columns, each a top-5 mini-leaderboard. An optional treemap variant: tile area equals channel size and color equals grade (Kaito idea).
5. **How grading works.** Three steps with icons:
   - We log every call.
   - We check price at 1h / 24h / 7d.
   - We grade on median return, hit rate and death rate.

   Links to Methodology.
6. **API/Pro teaser band**, then the footer, which uses Arkham-style mono uppercase links.

#### Leaderboard `/leaderboard`

**Header row.** H1 "Leaderboard" plus a "Last graded 2m ago" live dot. Right side: a time `SegmentedControl` (7D / 30D / 90D / ALL) and a search input.

**Filter chip row.** Grade chips A / B / C / D / F (each toggleable; the active state uses that grade's soft color), a "Min calls ≥ 10" chip, a chain chip (Solana) and a "Sort: Grade ▾" dropdown.

**List.** Kolscan-style row cards, 64px tall, radius md, with these columns:

| Column | Width | Content |
|---|---|---|
| Rank | 40px | mono; medal-tinted rows for 1–3, otherwise a grey number |
| Caller | flex | avatar 36 with the grade chip overlapping bottom-right, name, @handle, subscriber count in `fg-3` |
| Grade | 72px | `GradeBadge md` |
| Median 24h | 110px | `num`, pos/neg colored |
| % positive 7d | 120px | number plus a mini 40px `SplitBar` |
| Died | 80px | `dead` color, with ✕ |
| Calls | 64px | count |
| Trend | 100px | 30-call sparkline |
| Chevron | — | right edge |

**Behavior.** A sticky header row (`label` style) has clickable sort headers with ▲/▼; changing the sort reorders rows with a layout animation. Hovering a row shows `HoverCard` on the avatar, lifts the row and slides the chevron.

**States.** Empty: "No callers match those filters" with a reset button. Loading: 10 skeleton rows. Below the minimum sample, the grade shows N/A with a `warn` dot and the tooltip "Needs 10+ calls".

**Mobile.** Rows become 2-line cards (line 1: rank, avatar, name, grade badge on the right; line 2: median 24h · % positive · died as three mini stats). Sort moves into a bottom sheet.

#### Caller profile `/caller/[handle]`

**Hero section.** A two-column grid at 1200px.

- **Left, the identity card.** Avatar 72, name in h1, @handle, Telegram link button, subscriber count, "Tracking since …", and `AddressPill` if a wallet is known.
- **Right, the report card.** A panel (radius xl, `surface-1`) with the faint giant grade watermark behind.
  - `GradeBadge xl` stamps in.
  - Beside it is a breakdown: three `StatTile`s, one per grading metric (Median 24h return / % positive after 7d / % died). Each tile has a small sub-grade chip and a percentile bar ("better than 82% of callers").
  - Footer line: "Based on 41 calls · Jan 3 to Dec 10". A link "How is this graded?" opens Methodology at that section.

**Metric details**

- A `WinnerRow` group, "vs. all-caller median", for the three metrics (FotMob pattern).
- Outcome `SplitBar` (pumped / dumped / died) at full width, with a legend.

**Panels row.** Two panels with Arkham-style mono uppercase tabs.

- *RETURNS*: a histogram of 24h returns per call, with bins colored by sign. A second tab, *TIMELINE*, shows a scatter of calls over time, y = 7d return, with dots colored by outcome. Hovering a dot previews the call.
- *BEST CALLS / WORST CALLS*: top-5 lists.

**Calls table.** Full width; the evidence index. Columns: date (mono, relative with an absolute tooltip), token (icon, symbol, `AddressPill`), entry mcap, 1h / 24h / 7d returns (colored), outcome tag, message preview (truncated, `fg-3`) and a "View evidence →" arrow. Rows are tinted very faintly by outcome (DexScreener's whole-row color, at 4% alpha). A filter chip row above offers All / Pumped / Dumped / Died. Pagination is 25 rows per page. Hovering a row shows its sparkline inline.

**Mobile.** The report card stacks above the identity card, the giant grade drops to 112px, the metrics become a horizontal scroll of tiles, and the table becomes call cards.

#### Call detail `/call/[id]`

This page follows the DexScreener layout.

**Breadcrumb.** "Caller › Calls › $TOKEN · Dec 9, 14:02 UTC". The right side holds an event stepper: "‹ Call 12 of 41 ›" (FotMob stepper), with ← and → keys bound.

**Main grid: `grid-cols-[1fr_320px]`.**

- **Left: chart card** (radius lg, `surface-1`).
  - **Toolbar.** A range `SegmentedControl`: 1H / 24H / 7D / ALL. Default is 7D, starting 1h before the call. Also a Price / Mcap text toggle and a Line / Candles toggle.
  - **Chart.** Use a line by default, with a 10% area fill in `pos` or `neg` according to the 7d outcome. Use `lightweight-charts`, or a custom SVG for the MVP.
  - **Call marker.** A vertical 1px `accent` line at the call timestamp, with a pill flag at the top: "CALLED @ $412K mcap".
  - **Checkpoint dots** at +1h, +24h and +7d. Each is an 8px dot ringed in `surface-1`, with a label chip showing "+1h · +38.2%", colored by sign. A dashed horizontal line runs from the call price to each checkpoint so the change is visible.
  - If the token died, draw a ✕ at the death point, grey out the line from there on, and add a "DIED" label.
  - **Crosshair tooltip** shows time, price, mcap and the % from the call price (DexScreener OHLC readout, simplified).
  - Below the chart: "Data: Solana DEX price feed · times in your local zone".
- **Right: evidence panel.** A sticky stack of tiles.
  1. Token header: icon, $SYMBOL, name, `AddressPill`, explorer links.
  2. A 2x2 `StatTile` grid: Entry price, Entry mcap, Peak after call (with time-to-peak), Current/final.
  3. A **checkpoint strip**: three cells, 1H / 24H / 7D. Each shows its % in pos/neg, styled like DexScreener's period strip. Clicking a cell moves the chart crosshair to that checkpoint.
  4. An outcome card: a big `OutcomeTag`, plus "This call counted toward: median 24h ✓, 7d positive ✗, died ✗".
  5. "Caller's grade" mini card: `GradeChip`, name and a link back to the profile.

**Below the grid**

- **"The call" message card.** The original Telegram message, quoted in a chat-bubble style (`surface-2`, radius lg, with a left border in `accent`). It shows the timestamp, the channel name and a "Open in Telegram" link.
- Optional: other callers who called the same token, as a small table with grade chips.

**Mobile.** The chart comes first at full width and 280px tall. The evidence panel follows as stacked tiles, then the message card.

#### Methodology `/methodology`

- **Layout.** A docs layout with a 220px sticky table of contents on the left (scrollspy highlights the active section with an `accent` 2px left bar) and a 720px reading column.
- **Sections:** what counts as a call; price checkpoints (1h / 24h / 7d), with a small inline diagram of the call marker and dots that reuses the chart component with sample data; the three metrics; grade thresholds; minimum sample size; what "died" means; limitations; changelog.
- **Grade thresholds table.** One row per grade A to F: `GradeBadge md`, plus the threshold for each metric.
- **Interactive "try it" calculator.** Three sliders for the three metrics. A live `GradeBadge lg` re-stamps whenever the computed grade changes. This is the best interactive moment on the page.
- **Scroll progress line** for the step sections (see 3.6).
- Formulas sit in mono code blocks on `surface-2`.

#### Pro / API pricing `/pro`

- **Hero.** "Grades as a feed." with a subline and a monthly/yearly `SegmentedControl` (yearly shows a "-20%" chip).
- **Three pricing cards** (radius xl, `surface-1`, border):
  - **Free:** web leaderboard and profiles.
  - **Pro:** this card is highlighted with an `accent` 1px border, the `glow-accent` shadow and a "Most popular" label chip. It offers alerts when a caller you follow posts, full call history and CSV export.
  - **API:** REST plus webhooks, with the rate limit shown.

  Each card has a price in `num-xl` and a feature list with ✓ icons in `fg-2`. The CTA button is full width. Cards lift 2px and their border brightens on hover.
- **API preview.** A code card with tabs (curl / TS / Python) showing `GET /v1/callers/{handle}` and a sample JSON response. Grade letters inside the JSON are tinted with the grade colors. There is a copy button.
- **Comparison table**, then an FAQ accordion (height animated with `motion`, 0.25s).
- **No payment step on the page itself.** The CTA links to sign-up or checkout handled elsewhere.

### 3.9 Accessibility and quality bar

- The grade is never conveyed by color alone. The letter is always present, and the outcome tags carry text plus a glyph.
- Every interactive element is reachable by keyboard. Use `focus-visible` rings in `accent`. `/` focuses search and `Esc` closes overlays.
- Text contrast: `fg-2` on `surface-1` is about 8:1 and `fg-3` on `bg` is about 4.6:1. Never use `fg-3` for essential data.
- Tap targets are at least 40px on mobile. Do not show hover-only information without a tap equivalent; tapping a grade opens the breakdown in a bottom sheet.
- Numbers use `tabular-nums` and right alignment in tables. Percentages always carry a sign (+38.2% / -12.0%).
- Show relative times with absolute times in a tooltip, and always label the time zone.

### 3.10 What we explicitly do NOT copy

- No reference logos, wordmarks, brand colors, illustrations or images.
- No casino-ad energy: no rainbow tickers or banner ads.
- No teal brand accent (Kaito), no blue brand accent (Arkham, DexScreener, Kolscan), no FotMob orange/green/blue rating scale. Our grade hues and violet accent are our own.
- No light mode for now (dark only, as requested). No beige, cream or warm greys anywhere.
