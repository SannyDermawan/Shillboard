# Hackathon research: Long Tail, Analytics, Data & Media track

Refreshed 13 December 2026. Sources:

- Hackathon page: https://superteam.fun/earn/hackathon/long-tail
- Track listing: https://superteam.fun/earn/listing/long-tail-analytics-data-and-media-with-coin
- CoinGecko API endpoint overview (plan per endpoint): https://docs.coingecko.com/reference/endpoint-overview
- CoinGecko attribution and brand guide: https://brand.coingecko.com

The track listing was read in full on 13 December. A second read later that day returned an error page, so nothing newer was visible. No announcement or rule change dated after 9 December was found on either page. The "Builder Kit" mentioned in the brief could not be found by search; it is not needed for any rule below.

## Theme

Long Tail is a CoinGecko x Superteam hackathon with five tracks and a prize pool of more than $125K. The build window is 1 to 15 December 2026. Submissions close **15 December 2026, 23:59 UTC**. Results are announced on 22 December.

The Analytics, Data & Media track asks for products that turn CoinGecko data into insight people find useful and want to share. The judges' lens: **is the insight original and accurate, and would people share it?**

## Eligibility

1. Built during the hackathon. An existing project may enter only with a new feature built from 1 December, described in the README.
2. CoinGecko API data must be core to the product.
3. It must use Solana.
4. Leaked API keys or fabricated results disqualify an entry.

## Submission requirements

1. A live app or demo link (a repo link only if there is no UI).
2. A public GitHub repository.
3. A demo video of at most 3 minutes (YouTube, Loom or X).
4. A README with setup steps, a `.env.example`, and sections titled exactly **"How Coingecko API is used"** and **"How Solana is used"**.
5. 2 to 4 screenshots or GIFs.
6. CoinGecko attribution as the brand guide asks.
7. Slides or mockups without a working build are not considered.

## Judging criteria (no weights published)

1. Usefulness
2. CoinGecko data at work
3. Execution: a judge can run it from the README
4. Solana integration
5. Design and demo

## Prizes

1st $3,000 + CoinGecko Lite plan; 2nd $2,000 + Lite; 3rd $1,250 + Lite; 4th and 5th: Analyst plan for one year.

## API key terms

Participants get a free Analyst key until 31 December 2026: 500,000 calls, 500 requests per minute. It must not be shared or published. Webhooks are not included.

## Analyst-only endpoints (from the endpoint overview), and whether Shillboard uses them

| Endpoint | Used | Why or why not |
|---|---|---|
| `pools/{pool}/trades/range` | **Yes** | Buying and selling 30 minutes before and after every call, and distinct buying wallets |
| `tokens/{address}/holders_chart` | **Yes** | Holders at call time, 7 days later and today |
| `pools/{pool}/ohlcv/minute` and `/hour` | Yes (all plans) | Entry price and the 1h, 24h, 7d checkpoints, peak, death test |
| `tokens/{address}/pools`, `tokens/{address}`, `pools/{pool}` | Yes (all plans) | Resolve the called address, pick the pool, logo and liquidity |
| `tokens/{address}/top_traders`, `top_holders` | Not yet | Would show who bought, which drifts toward profiling wallets; not needed for a neutral grade |
| `megafilter`, `trending_search`, `categories` | Not yet | Discovery features; not part of grading what a channel posted |
| Webhooks | No | Not included in the hackathon key |

## Compliance check (13 December)

| Rule | Status |
|---|---|
| Built during the window | Met. First commit 12 December; README says so. |
| CoinGecko data is core | Met. Every number on the site comes from CoinGecko on-chain data. |
| Uses Solana | Met in code. The leaderboard's Merkle root is anchored on Solana devnet with the Memo program; `/verify` recomputes it. **Gap:** the devnet signer has no SOL yet, so no snapshot transaction exists on chain. |
| No leaked keys | Met. Keys live in GitHub Actions secrets; `.env` is gitignored; the browser never sees a key. |
| No fabricated results | Met. All grades come from the pipeline; the Pro page's revenue table is labelled as assumptions with no traction. |
| Live app link | **Gap.** GitHub Pages is not switched on yet (Settings, Pages, Source: GitHub Actions). |
| Public repo | Met. |
| Demo video ≤ 3 min | **Gap.** Not recorded yet; a shot list is in `docs/STORY.md`. |
| README sections and `.env.example` | Met. "How Coingecko API is used" and "How Solana is used" are present. |
| 2 to 4 screenshots | Met (README has more than 4, plus a hero GIF). |
| Attribution | Met. "Data provided by CoinGecko" and "On-chain data provided by GeckoTerminal" in the footer of every page, with both links. |
| Submission form | **Gap.** To be filled in by the team before 15 December, 23:59 UTC. |
