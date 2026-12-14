<div align="center">
  <img src="docs/readme/logo.svg" alt="Shillboard" width="96">
  <br><br>
  <h1>Shillboard</h1>
  <p><strong>Every Solana Telegram caller gets a grade.</strong></p>
  <p>Shillboard logs every token that public Telegram call channels post, checks the price 1 hour, 24 hours and 7 days later with CoinGecko on-chain data, keeps the tokens that died, and gives each caller an A to F report card anchored on Solana.</p>
  <p>
    <a href="https://sannydermawan.github.io/Shillboard"><strong>Live App</strong></a>
    &nbsp;|&nbsp;
    <a href="https://sannydermawan.github.io/Shillboard/leaderboard"><strong>Leaderboard</strong></a>
    &nbsp;|&nbsp;
    <a href="docs/METHODOLOGY.md"><strong>Methodology</strong></a>
    &nbsp;|&nbsp;
    <a href="https://sannydermawan.github.io/Shillboard/verify"><strong>Verify</strong></a>
    &nbsp;|&nbsp;
    <a href="https://sannydermawan.github.io/Shillboard/faq"><strong>FAQ</strong></a>
    &nbsp;|&nbsp;
    <a href="https://sannydermawan.github.io/Shillboard/api-docs"><strong>API</strong></a>
    &nbsp;|&nbsp;
    <a href="data/public/audit.json"><strong>Audit</strong></a>
    &nbsp;|&nbsp;
    <a href="src/lib/scoring/"><strong>Source</strong></a>
  </p>
  <p>
    <a href="https://www.coingecko.com/en/api"><img alt="CoinGecko on-chain API" src="https://img.shields.io/badge/CoinGecko_On--chain_API-8DC63F?style=for-the-badge&logoColor=111111"></a>
    <a href="https://solscan.io/tx/3wHKgBvMGvspAXee25hrEGFaBMS6W36uDd5Swa3naKEnpKutca1WUNnAHptcDgEpkmLJkeETHmQ6B9AffFU2S6Xn?cluster=devnet"><img alt="Solana devnet memo published" src="https://img.shields.io/badge/Solana_Devnet_memo-published-000000?style=for-the-badge&logo=solana&logoColor=white"></a>
    <a href="https://nextjs.org/"><img alt="Next.js 16" src="https://img.shields.io/badge/Next.js_16-000000?style=for-the-badge&logo=nextdotjs&logoColor=white"></a>
    <a href="https://www.typescriptlang.org/"><img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white"></a>
    <a href="https://vitest.dev/"><img alt="Vitest, 74 tests" src="https://img.shields.io/badge/Vitest_74_tests-6E9F18?style=for-the-badge&logo=vitest&logoColor=white"></a>
    <a href=".github/workflows/"><img alt="Refreshed twice a day" src="https://img.shields.io/badge/Refreshed_twice_a_day-2088FF?style=for-the-badge&logo=githubactions&logoColor=white"></a>
    <a href="data/public/audit.json"><img alt="Audit 20 of 20 match" src="https://img.shields.io/badge/Audit-20%2F20_match-22C55E?style=for-the-badge"></a>
    <a href="LICENSE"><img alt="MIT license" src="https://img.shields.io/badge/License-MIT-F2F2F2?style=for-the-badge"></a>
  </p>
</div>

<img src="docs/readme/landing.png" alt="Shillboard landing page: a wall of real calls, each stamped with its caller's grade, behind the headline Every caller gets a grade. The navbar reads Leaderboard, Check a channel, Compare, How it works, Verify, FAQ" width="100%">

<img src="docs/readme/hero.gif" alt="Animated hero: columns of real public calls scroll past, each stamped with the caller's A to F grade" width="100%">

| Real data | Checked twice | Tamper-evident |
|---|---|---|
| **2,208 calls** from **38** public Solana call channels, **2,021** priced with CoinGecko on-chain minute candles, dead tokens included | An [independent audit](data/public/audit.json) re-fetches 20 random calls with no cache: **20 of 20 match**. Plus [74 tests](#tests) for the parser, the scoring and the Solana code | Every leaderboard is hashed into a Merkle root and written to a **Solana devnet memo** ([latest transaction](https://solscan.io/tx/3wHKgBvMGvspAXee25hrEGFaBMS6W36uDd5Swa3naKEnpKutca1WUNnAHptcDgEpkmLJkeETHmQ6B9AffFU2S6Xn?cluster=devnet)). The [Verify page](https://sannydermawan.github.io/Shillboard/verify) recomputes it in your browser and shows **✓ Match** |

Public Telegram "call" channels post token addresses all day, and tens of thousands of people buy what they post. Nobody keeps score: the winners get screenshotted, the losers get deleted, and the tokens that died disappear. **Shillboard keeps the score.** It reads only public channels, prices every call at fixed checkpoints from the token's own pool, and turns each caller's last 30 days into one grade with the three numbers behind it.

**Data status.** The pipeline runs in GitHub Actions at **01:17 and 13:17 UTC**, commits the new data and redeploys the site. The current dataset covers 45 days of history, 1,565 distinct tokens and **20 graded callers** (a grade needs at least 20 scored calls in 30 days). Across every scored call, the **median 24-hour return is −60.0%** and **74% of called tokens were dead by day 7**.

**Deployment record:**

| Field | Value |
|---|---|
| Live app | https://sannydermawan.github.io/Shillboard (static export on GitHub Pages) |
| Data refresh | [`pipeline.yml`](.github/workflows/pipeline.yml) twice a day, then [`audit.yml`](.github/workflows/audit.yml) and [`pages.yml`](.github/workflows/pages.yml) |
| Market data | CoinGecko on-chain API (server-side only, cached), with the keyless GeckoTerminal API as fallback |
| Methodology version | `1.0.0`, see [`docs/METHODOLOGY.md`](docs/METHODOLOGY.md) |
| Latest snapshot root | `c486ed74ac98cefdd90d9465fa0e5d69375945223c34b8a3b9599e9bbeaebe00` (20 leaves, 13 Dec 2026 07:35 UTC) |
| Latest memo transaction | [`3wHKgBvM…U2S6Xn`](https://solscan.io/tx/3wHKgBvMGvspAXee25hrEGFaBMS6W36uDd5Swa3naKEnpKutca1WUNnAHptcDgEpkmLJkeETHmQ6B9AffFU2S6Xn?cluster=devnet), devnet slot 532,547,191, status finalized |
| Snapshot network | Solana **devnet**, Memo program |
| Snapshot signer | [`2MXCCjs7C9oRJz9cKZb9GsgM9ncUWaDW6HdJtjLtYzyx`](https://solscan.io/account/2MXCCjs7C9oRJz9cKZb9GsgM9ncUWaDW6HdJtjLtYzyx?cluster=devnet), a throwaway devnet key that lives only in the Actions cache |
| Audit | 20 random calls re-fetched from GeckoTerminal with no cache, tolerance 0.5% on entry price and 1 point on the 24h return: **20 / 20 match** (seed `20261213`) |
| Public API | Static JSON with open CORS: `/api/v1/leaderboard`, `/callers/{channel}`, `/calls/{slug}`, `/snapshot`, `/meta` |
| Hackathon | Long Tail (CoinGecko × Superteam), Analytics, Data & Media track |

---

## The problem

Solana memecoin trading runs on Telegram. Call channels with tens of thousands of subscribers post a contract address, and followers buy within minutes. Choosing which channel to follow is mostly guesswork.

- **Only the wins are shown.** Channels repost their best calls. The calls that went to zero are deleted or never mentioned again.
- **Dead tokens vanish from the record.** A token whose pool was drained has no price page anymore, so it quietly drops out of any track record.
- **Peaks are not returns.** "Up 40x" usually means the highest candle, which almost nobody sold at.
- **There is no shared yardstick.** Every channel measures itself with its own rules, at its own times, from its own screenshots.
- **Records can be rewritten.** Even an honest tracker could change a number later, and nobody would know.

## The solution

| Problem | How Shillboard handles it |
|---|---|
| Only the wins are shown | Every message with a valid Solana token address counts as a call, read from the channel's public page. Repeat calls of the same token within 7 days count once |
| Dead tokens vanish | A token is **dead** when, at day 7, its liquidity is under $10k or its last 48 hours of volume is under $1k. Dead tokens stay in every metric |
| Peaks are not returns | The entry price is the close of the first 1-minute candle after the post. Returns are measured at exactly 1h, 24h and 7d. The peak is shown, labelled "peak, not achievable" |
| No shared yardstick | One published formula for everyone, one data source, the same checkpoints for every caller |
| Records can be rewritten | Each refresh is hashed into a Merkle root and written to a Solana memo. `/verify` recomputes it in the browser and shows a proof for any caller |
| Fairness to channels | Numbers only, never labels about people. "Past performance, not financial advice" on every page with a grade, and a [correction request](https://github.com/SannyDermawan/Shillboard/issues/new?template=correction.yml) form for channel owners |

## Why Shillboard

- **Built on the long tail.** Most called tokens are hours old and have no CoinGecko coin page. Shillboard prices them from their own pools through the CoinGecko on-chain API, minute by minute.
- **Honest by construction.** Dead tokens are kept, peaks are not counted as returns, and a grade needs at least 20 scored calls, so one lucky call cannot make an A.
- **Explainable.** Every grade shows the three numbers behind it. Every call page shows the chart, the checkpoints and the exact CoinGecko requests behind its numbers.
- **Checked from outside.** A separate audit job re-derives 20 random calls from another source with no cache, and the result is published.
- **Verifiable.** The snapshot root on Solana lets anyone check that today's grades are the ones that were published.
- **Open data.** Every number on the site is also a JSON file anyone can use.

## Built during the hackathon

Shillboard was built from scratch during the Long Tail hackathon (build window 1 to 15 December 2026). The first commit is from 12 December 2026, and the full history is in this repo. The design research and each design round's similarity score are in [`docs/DESIGN-RESEARCH.md`](docs/DESIGN-RESEARCH.md) and [`docs/DESIGN-SCORES.md`](docs/DESIGN-SCORES.md).

---

## 60-second tour

The navbar follows the order a first-time visitor needs: **Leaderboard, Check a channel, Compare, How it works, Verify, FAQ**. The API reference sits in the footer.

1. **Start on the landing page.** A wall of real calls, each stamped with its caller's grade. Right below it, a "New here? Get it in 30 seconds" strip lights up four steps that cover the whole product, one at a time, each a link. Press <kbd>/</kbd> anywhere to search a caller.
2. **Read the leaderboard.** The top three stand on a podium with gold, silver and bronze crowns. Below it, one clean table: rank, grade seal, the day-after move, the share of calls up after 7 days, the share that died and the last 20 calls as a sparkline. Filter by grade, switch 7D/30D, sort any column. Channels without enough calls sit below a divider and show how far they are from a grade.
3. **Read a grade at a glance.** Each grade is a ring seal: the letter in the grade's colour and a ring that fills with the score out of 100. A ring that is nearly full is a strong B; a thin ring is a weak one.
4. **Open a report card.** The grade seal and the three numbers behind it, a plain-words summary, win rates, median 1h/24h/7d returns, calls per week, activity by day and hour, the most-called tokens, best and worst calls, what happened on-chain after the calls, and every call in a sortable table.
5. **Open a call.** The original public message, the price chart around the post with the 1h, 24h and 7d checkpoints, entry price, peak, liquidity, outcome, and the market reaction around the post from CoinGecko's Analyst endpoints: USD bought before vs. after, buying wallets and the holder change.
6. **Compare.** Put up to four callers side by side at `/compare?c=a,b,c`; the best value in each row is marked and the link can be shared.
7. **Check a channel.** Paste any public t.me link on `/check` and press **Grade this channel**. No sign-in and no wallet. You land on a status page at `/check/<id>` with a live timer (usually about 15 minutes) and four steps: received, in line, reading and pricing, grade ready. Close it whenever you like: the same link, or coming back to `/check`, picks the timer up where it was, because the state comes from the server. Submitted channels are listed as community-submitted, apart from the curated ranking.
8. **Verify.** Press Recompute: your browser rebuilds the Merkle root from the published grades and shows **✓ Match** against the root written to Solana devnet.
9. **Still unsure? Read the FAQ.** Short answers in plain words for people who have never traded a memecoin, with a search box and a glossary.

| Leaderboard | Caller report card |
|---|---|
| <img src="docs/readme/leaderboard.png" alt="Leaderboard with the top three on a podium under gold, silver and bronze crowns, and a table of ring grade seals below" width="100%"> | <img src="docs/readme/caller.png" alt="Caller report card with a B grade seal and the three metrics behind it" width="100%"> |
| The podium crowns the top three. Every row shows a ring seal whose fill is the score out of 100. | The grade, the three numbers behind it and how the caller compares with the median caller. |

| Call detail | Verify on Solana |
|---|---|
| <img src="docs/readme/call.png" alt="Call detail page with the price chart and the 1h, 24h and 7d checkpoints" width="100%"> | <img src="docs/readme/verify.png" alt="Verify page showing the published root, the root computed in the browser and a Match" width="100%"> |
| Entry price from the first 1-minute candle after the post, exact prices at each checkpoint, and the market reaction around the post. | The root is rebuilt from the published grades in your browser and matches the one in the devnet memo. |

| Compare callers | Check a channel |
|---|---|
| <img src="docs/readme/compare.png" alt="Compare page with three callers side by side and the best value in each row marked" width="100%"> | <img src="docs/readme/check.png" alt="Check a channel page with a Telegram link field, a Grade this channel button and the five steps of a check" width="100%"> |
| Grades, returns, survival and on-chain reaction side by side, with a shareable link. | Ask for any public channel to be graded; a bot replies on GitHub. |

| How it works | FAQ |
|---|---|
| <img src="docs/readme/methodology.png" alt="How it works page with every rule in plain words" width="100%"> | <img src="docs/readme/faq.png" alt="FAQ page with topics, a search box and short answers" width="100%"> |
| Every rule in plain words, with a live grade calculator. | Short answers for first-time visitors, grouped by topic and searchable. |

### Proof

| Check | Result |
|---|---|
| Independent audit, 20 random calls, GeckoTerminal public API, no cache | [**20 / 20 match**](data/public/audit.json) (seed `20261213`, run 13 Dec 2026 07:44 UTC) |
| Merkle root of the current leaderboard | `c486ed74…eabe00`, computed by [`src/lib/merkle.ts`](src/lib/merkle.ts) and again by `/verify` in the browser |
| Solana devnet memo | **Published.** [Transaction `3wHKgBvM…U2S6Xn`](https://solscan.io/tx/3wHKgBvMGvspAXee25hrEGFaBMS6W36uDd5Swa3naKEnpKutca1WUNnAHptcDgEpkmLJkeETHmQ6B9AffFU2S6Xn?cluster=devnet) at slot 532,547,191, finalized. A new memo is written after each refresh and linked from `/verify` and [`data/public/snapshot.json`](data/public/snapshot.json) |
| Browser recompute on `/verify` | **✓ Match**: the root rebuilt from the published grades equals the root in the memo |

All Solana activity uses devnet and a throwaway key. No mainnet transaction is ever sent.

---

## How a refresh works

```mermaid
%%{init: {"theme": "neutral"}}%%
sequenceDiagram
    participant GH as GitHub Actions (01:17, 13:17 UTC)
    participant TG as t.me/s (public channels)
    participant P as Pipeline (scripts/pipeline.ts)
    participant CG as CoinGecko on-chain API
    participant S as Solana devnet
    participant W as Website (GitHub Pages)

    GH->>P: run
    loop each tracked channel
        P->>TG: read new public posts (1 request / 2.1 s, cached)
    end
    P->>P: detect calls: valid base58 mint, dedupe within 7 days
    loop each new call
        P->>CG: token pools and token info
        P->>CG: minute OHLCV around the post (entry, 1h, 24h, 7d)
        P->>CG: hourly OHLCV (7-day path, peak, 48h volume)
    end
    P->>P: score calls, grade callers, write data/public/*.json
    P->>P: Merkle root over one line per graded caller
    P->>S: Memo transaction with the root (devnet only)
    GH->>GH: audit job re-checks 20 random calls
    GH->>W: static rebuild and deploy
```

## How the grade works

A **call** is a public message containing a valid Solana token address. The entry price **P0** is the close of the first 1-minute candle within 10 minutes after the post, from the token's most liquid pool. Returns are measured at exactly **1h, 24h and 7d**.

```
score = 0.4 × percentile(median 24h return)
      + 0.3 × % of calls up after 7 days
      + 0.3 × (100 − % of tokens that died)

A ≥ 80 · B ≥ 65 · C ≥ 50 · D ≥ 35 · F below 35        (needs ≥ 20 scored calls in 30 days)
```

| Metric | Weight | Why |
|---|---|---|
| Median 24h return, as a percentile among callers | 40% | What a follower who bought the call typically had a day later. The median ignores one lucky moonshot |
| Share of calls up after 7 days | 30% | Whether calls hold up past the first spike |
| Share of tokens still alive at day 7 | 30% | Calling tokens that die is the most common way followers lose everything |

Full rules and edge cases: [`docs/METHODOLOGY.md`](docs/METHODOLOGY.md) and `/methodology` on the site. The code is in [`src/lib/scoring/`](src/lib/scoring/).

## How Coingecko API is used

All CoinGecko calls run server-side in the pipeline ([`scripts/lib/coingecko.ts`](scripts/lib/coingecko.ts)); the key never reaches the browser. Responses for closed time windows are cached, so a refresh only asks for what is new. The plan is detected automatically (Pro, then Demo, then the keyless GeckoTerminal API).

| Endpoint (on-chain API) | Used for |
|---|---|
| `GET /onchain/networks/solana/tokens/{address}/pools` | The token's most liquid pools (up to 3 are tried) and the liquidity at call time |
| `GET /onchain/networks/solana/tokens/{address}` | Symbol, name and logo |
| `GET /onchain/networks/solana/pools/{pool}` | Which side of the pool is the called token, and current liquidity |
| `GET /onchain/networks/solana/pools/{pool}/ohlcv/minute` | Entry price P0 and the exact 1h, 24h and 7d prices (`before_timestamp`, `token=`, `currency=usd`) |
| `GET /onchain/networks/solana/pools/{pool}/ohlcv/hour` | The 7-day price path, the peak, and 48h volume for the "died" test |
| `GET /onchain/networks/solana/pools/{pool}/trades/range` (Analyst) | Every trade from 30 minutes before to 30 minutes after a post (`from`, `to`, `token=`, cursor paging, anomalous trades dropped): USD bought and sold and distinct buying wallets on each side of the post |
| `GET /onchain/networks/solana/tokens/{address}/holders_chart` (Analyst, beta) | Daily holder counts: holders at the time of the call, 7 days later, and today |

The two Analyst endpoints answer a question price alone cannot: **did the post move real buyers, or did the buying happen before it?** The call page shows "Market reaction around the post" (bought before vs. after, wallets, holder change), the channel page rolls it up into "What happened on-chain after a call" (median USD bought in the 30 minutes after a post, buy lift, median holder change after 7 days), and the Compare page puts those numbers side by side. Trade windows are closed in the past, so each is fetched once and cached for good; holder charts are refreshed once a day.

Every call page lists the exact requests behind its numbers under "Data sources". Each page that shows these numbers says "Data provided by CoinGecko" with a link to the CoinGecko API, and "On-chain data provided by GeckoTerminal".

## How Solana is used

1. **The calls are Solana tokens.** Addresses are validated as base58 32-byte public keys and resolved through Solana pools on CoinGecko on-chain.
2. **Every leaderboard is anchored on Solana devnet.** After each refresh, each graded caller becomes one line (`shillboard/v1|channel|grade|score|calls|median24h|%up7d|%died`). The lines are hashed into a SHA-256 Merkle tree ([`src/lib/merkle.ts`](src/lib/merkle.ts)) and the root is written in a **Memo program** transaction ([`scripts/publish-snapshot.ts`](scripts/publish-snapshot.ts)). The transaction is built by hand and signed with Node's ed25519 ([`scripts/lib/solana.ts`](scripts/lib/solana.ts)), and the RPC client refuses any URL that is not devnet.
3. **Anyone can check it.** `/verify` recomputes the root in the browser, shows a Merkle proof for any caller and links the transaction on Solana Explorer. The latest memo is [on Solscan](https://solscan.io/tx/3wHKgBvMGvspAXee25hrEGFaBMS6W36uDd5Swa3naKEnpKutca1WUNnAHptcDgEpkmLJkeETHmQ6B9AffFU2S6Xn?cluster=devnet).

---

## Architecture

```
┌────────────────────────────────────────┐        ┌──────────────────────────────┐
│ GitHub Actions (twice a day)           │ ─────▶ │ t.me/s/<channel>             │
│  pipeline.ts   read, detect, price,    │  read  │ public pages only, cached    │
│                score, grade            │        └──────────────────────────────┘
│  publish-snapshot.ts   Merkle → memo   │ ─────▶ ┌──────────────────────────────┐
│  audit.ts      20-call outside check   │ price  │ CoinGecko on-chain API       │
└──────────────┬──────────────┬──────────┘        │ (GeckoTerminal for the audit)│
               │ commits      │ memo              └──────────────────────────────┘
               ▼              ▼
┌──────────────────────────┐  ┌──────────────────────────────┐
│ data/public/*.json       │  │ Solana devnet, Memo program  │
│ leaderboard, callers,    │  │ one root per refresh         │
│ calls, snapshot, audit   │  └──────────────▲───────────────┘
└──────────────┬───────────┘                 │ link + browser recompute
               │ static build                │
               ▼                             │
┌────────────────────────────────────────────┴───┐
│ Next.js 16 static site on GitHub Pages         │
│ landing, leaderboard, report cards, calls,     │
│ methodology, audit, verify, /api/v1 JSON       │
└────────────────────────────────────────────────┘
```

| Layer | Tech | Responsibility |
|---|---|---|
| Pipeline | Node.js, TypeScript, tsx, cheerio | Reads public channel pages, detects calls, fetches prices, scores and grades, writes the public JSON |
| Scoring | TypeScript library ([`src/lib/scoring/`](src/lib/scoring/)) | Call detection, deduplication, returns at fixed checkpoints, the "died" test, percentiles and grades. Shared by the pipeline, the site and the tests |
| Market data | CoinGecko on-chain API | Pools, token info, minute and hourly OHLCV. Key server-side only, responses cached |
| Anchoring | Solana devnet, Memo program | SHA-256 Merkle root of each leaderboard, signed with a throwaway devnet key |
| Website | Next.js 16, React 19, Tailwind v4, motion | Static pages generated from the data, plus the static JSON API |
| Automation | GitHub Actions | Twice-daily refresh, audit, snapshot and deploy |

**Secrets.** The CoinGecko key is a repository secret, used only inside Actions. The devnet signer is created inside Actions and kept only in the Actions cache: it is never committed, printed or shared, and only its public address is published ([`data/public/signer.json`](data/public/signer.json)). `.env` and any keypair are git-ignored.

---

## Testing guide for judges

1. Open the [live app](https://sannydermawan.github.io/Shillboard) and search for a channel, or open the [leaderboard](https://sannydermawan.github.io/Shillboard/leaderboard).
2. Open any graded caller (the ring around the letter is the score out of 100) and check that the three numbers on the report card produce the grade, using the calculator on `/methodology`.
3. Open any call and compare its entry price and 24h price with the pool on [GeckoTerminal](https://www.geckoterminal.com), using the pool link on the page.
4. Open `/verify` and press Recompute: the page rebuilds the Merkle root from the published leaderboard in your browser and shows ✓ Match against the snapshot. Open the [memo transaction](https://solscan.io/tx/3wHKgBvMGvspAXee25hrEGFaBMS6W36uDd5Swa3naKEnpKutca1WUNnAHptcDgEpkmLJkeETHmQ6B9AffFU2S6Xn?cluster=devnet) to see the same root on Solana devnet.
5. Read [`data/public/audit.json`](data/public/audit.json) for the 20-call outside check, or run it yourself with `npx tsx scripts/audit.ts`.

## Privacy, fairness and safety

- **Public sources only.** Only channels that anyone can open at `t.me/s/<channel>` without an account are read, at most one request every 2.1 seconds, and cached.
- **Numbers, not labels.** Pages show measured outcomes of public posts. They never call a person anything, and they do not judge intent.
- **Not financial advice.** "Past performance, not financial advice" is on every page with a grade.
- **Corrections.** Channel owners can [request a correction](https://github.com/SannyDermawan/Shillboard/issues/new?template=correction.yml) or read [`/for-channels`](https://sannydermawan.github.io/Shillboard/for-channels).
- **Devnet only.** The Solana client refuses any RPC URL that is not devnet, and the signer holds only devnet SOL.

---

## Public API

Free, read-only, static JSON with open CORS. Full reference on [`/api-docs`](https://sannydermawan.github.io/Shillboard/api-docs).

```bash
curl https://sannydermawan.github.io/Shillboard/api/v1/leaderboard.json
curl https://sannydermawan.github.io/Shillboard/api/v1/callers/cryptoizoffice.json
curl https://sannydermawan.github.io/Shillboard/api/v1/snapshot.json
```

| Endpoint | Returns |
|---|---|
| `/api/v1/leaderboard` | Every tracked channel with its 7-day and 30-day stats and grade |
| `/api/v1/callers/{channel}` | One caller's report card and every call |
| `/api/v1/calls/{slug}` | One call with its prices, outcome and data sources |
| `/api/v1/snapshot` | The current Merkle root, its leaves and the memo transaction |
| `/api/v1/meta` | Dataset size, refresh time and methodology version |

---

## Running locally

Requires Node.js 22+.

```bash
git clone https://github.com/SannyDermawan/Shillboard
cd Shillboard
npm install --legacy-peer-deps
cp .env.example .env          # COINGECKO_API_KEY (Demo or Pro); optional, the keyless API works too
npm run dev                   # website on http://localhost:3000, using the committed data
npm run pipeline              # refresh the data (reads Telegram and CoinGecko; takes a while)
```

`.env.example` documents every variable: `COINGECKO_API_KEY`, `COINGECKO_PLAN`, `BACKFILL_DAYS`, `MAX_CALLS_PER_CHANNEL`, `MAX_TELEGRAM_PAGES`, `SOLANA_KEYPAIR_PATH`, `SOLANA_RPC_URL`, `SHILLBOARD_GITHUB_TOKEN`, `SHILLBOARD_REPO`. Never commit `.env` or a keypair; both are git-ignored.

### Deploying on Vercel (Check a channel on the site)

The same code builds two ways. `STATIC_EXPORT=1` gives the static site GitHub Pages serves, where Check a channel falls back to a GitHub issue. A normal build on Vercel's free Hobby plan adds two serverless functions, so visitors grade a channel right on the site:

| Route | What it does |
|---|---|
| `POST /api/check` | Validates the t.me link, refuses channels already graded, rate-limits (3 channels per visitor a day, 20 new channels a day, one request per 15 s), then starts [`check-request.yml`](.github/workflows/check-request.yml) with `workflow_dispatch`. The visitor is sent as a 10-character HMAC hash, never as an IP address. |
| `GET /api/check/<id>` | Reads that run, the data pipeline run after it and the leaderboard on `main`, and answers `received`, `queued`, `running`, `publishing`, `done` (with the grade) or `failed`. Cached at the edge for 10 s while running and 5 min once final. |

<img src="docs/readme/check-status.png" alt="Status page of a channel check: a grade C seal with score 58.4 of 100 from 41 calls, graded in 14:12, four finished steps and the outcome of the calls" width="100%">

There is no database and no always-on server: GitHub Actions does the grading and holds the state. Set one environment variable in Vercel:

- `SHILLBOARD_GITHUB_TOKEN`: a fine-grained token limited to this repository, with **Actions: Read and write** and **Contents: Read-only** (Metadata read is added automatically). It never reaches the browser.
- `SHILLBOARD_REPO` (optional): defaults to `SannyDermawan/Shillboard`.

Without the token the form says checking on the site is not switched on yet and offers the GitHub issue instead.

### Tests

```bash
npm test                      # 74 tests: scoring, Telegram parser, pipeline end to end, Solana memo and Merkle, Check a channel API
npx tsc --noEmit              # type check
STATIC_EXPORT=1 npm run build # the same static build GitHub Pages serves
```

## Repository structure

```
├── .github/workflows/   pipeline.yml (twice a day), audit.yml, publish-snapshot.yml, pages.yml
├── scripts/
│   ├── pipeline.ts          Read channels, detect calls, price, score, grade, write data/public
│   ├── publish-snapshot.ts  Merkle root → Solana devnet memo
│   ├── audit.ts             20-call independent check against GeckoTerminal
│   ├── build-public.ts      Public JSON and snapshot
│   ├── lib/                 coingecko.ts, telegram.ts, solana.ts, stores.ts (caches)
│   └── __tests__/           Parser, pipeline end-to-end and Solana tests
├── src/
│   ├── lib/scoring/         detect.ts, returns.ts, grade.ts, constants.ts and their tests
│   ├── lib/merkle.ts        SHA-256 Merkle tree shared by the pipeline and /verify
│   ├── app/                 Pages: landing, leaderboard, caller, call, compare, check, methodology, faq, audit, verify, pro, api-docs, api/v1
│   └── components/          UI components
├── data/
│   ├── channels.json        Tracked public channels (see docs/CHANNELS.md)
│   └── public/              Everything the site and the API serve
└── docs/                    METHODOLOGY.md, CHANNELS.md, STORY.md, design research and scores, README images
```

---

## Limitations

- **Public channels only.** Private groups and paid channels are out of scope, and a post deleted before the next read is never seen.
- **Fixed checkpoints.** Returns use exact 1h, 24h and 7d prices. A follower who sold at another time had a different result.
- **Pool data.** Tokens whose pools never reached a priceable state are listed as "no data" and are not scored.
- **Twice-daily refresh.** Calls from the last 7 days are still open and count by their 24h result until day 7.
- **Devnet anchoring.** The snapshot memo is on devnet, which proves the mechanism but is not permanent storage.
- **Not financial advice.** Grades describe past, measured outcomes of public posts. They do not predict future calls.

## Business model

Grades stay free for everyone. That is what makes them useful and what makes them trusted. Money comes from the tools around the same data. Nothing is on sale yet: the [Pro page](https://sannydermawan.github.io/Shillboard/pro/) is a waitlist and takes no payment.

| Plan | Who pays | Why they pay | Planned price |
|---|---|---|---|
| Free | Everyone | Leaderboard, report cards, compare, JSON API, on-chain verification | $0 |
| Trader | People who follow many call channels | An alert the moment a followed channel posts, with its grade and past results attached | $9 / month |
| Verified channel | Channel owners | A badge that proves the channel is theirs, an embeddable live grade card and a monthly report. The badge never changes the grade | $29 / month |
| Data API | Trading bots, wallets, launchpads, research desks | Webhooks, full history and a commercial licence to show caller reputation next to a buy button | from $199 / month |

**Why this can work.** The expensive step, reading channels and matching every call to on-chain prices, is done once in the pipeline. Each buyer gets a different view of the same dataset. The site is static and the pipeline runs on GitHub Actions, so the main running cost is the CoinGecko API plan.

**Rough numbers (assumptions, not traction).** 1,000 Trader subscribers at $9, 100 verified channels at $29 and 10 API customers at $199 would bring about $13,890 a month. Shillboard has no paying users today; the table only shows the scale at which it pays for itself.

**What we will not sell.** A better grade, a hidden call or a removed bad call. Every leaderboard is hashed and anchored on Solana, so a quiet edit after a payment would be visible.

## Roadmap

Done during the hackathon:

- Call detection from public channel pages, with deduplication and a curated list of 38 Solana call channels, Indonesian ones included.
- Pricing at fixed checkpoints from CoinGecko on-chain minute candles, the "died" test and the A to F grade.
- Leaderboard, caller report cards, call pages, methodology with a live calculator, audit and verify pages.
- Twice-daily refresh in GitHub Actions, the 20-call outside audit and the Merkle snapshot on Solana devnet.
- A free static JSON API.
- Richer report cards, the Compare page and Check a channel (graded on the site with a live status page, GitHub issue as fallback).
- Trade flow around each call and holder change after it, from CoinGecko's Analyst endpoints.
- The first snapshot memo published on Solana devnet, with a browser recompute that matches it.
- A redesigned leaderboard (crowned podium, ring grade seals), the split-flap logo, a 30-second tour on the landing page and an FAQ in plain words.

Next:

- Review community-submitted channels and promote the good ones to the curated board.
- Alerts when a followed caller posts, with the caller's grade attached.
- A Telegram bot that answers "what grade does this channel have?".
- Mainnet anchoring of each snapshot.

## License

Shillboard is released under the [MIT License](LICENSE). The data it publishes comes from public Telegram posts and CoinGecko on-chain prices, and describes past calls only.

---

Data provided by [CoinGecko](https://www.coingecko.com/en/api). On-chain data provided by [GeckoTerminal](https://www.geckoterminal.com). Past performance, not financial advice.
