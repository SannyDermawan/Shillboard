# Shillboard

**Every Solana Telegram caller gets a grade.**

Public Telegram "call" channels post token addresses all day. Followers buy, and nobody keeps score: the winners get screenshotted, the losers get deleted, and the tokens that died disappear. Shillboard keeps the score. It logs every token a public channel calls, checks the price 1 hour, 24 hours and 7 days later with CoinGecko on-chain data, keeps the dead tokens in the sample, and gives each caller an A to F report card. Every leaderboard is anchored on Solana so nobody, including us, can quietly change a grade later.

Built for the Long Tail hackathon (CoinGecko × Superteam), Analytics, Data & Media track.

| Landing | Leaderboard |
|---|---|
| ![Landing](docs/screenshots/home.png) | ![Leaderboard](docs/screenshots/lb.png) |
| **Caller report card** | **Call detail** |
| ![Caller](docs/screenshots/caller.png) | ![Call](docs/screenshots/call.png) |

Past performance, not financial advice. Shillboard shows measured outcomes of public posts. It does not judge intent.

## What it does

- **Leaderboard** of public Solana call channels, ranked by score over 30 days, with search, grade filters, 7D/30D view and sortable columns.
- **Caller report card**: grade, the three metrics behind it, how the caller compares with the median caller, outcome split, return histogram, timeline, best and worst calls, and every call in a table.
- **Call detail**: the original public message, the token's price chart around the call with the 1h, 24h and 7d checkpoints marked, entry price, peak, liquidity, outcome and the exact CoinGecko requests used.
- **Methodology** with a live grade calculator, **Audit** of 20 random calls recomputed independently, **Verify** page that recomputes the on-chain Merkle root in your browser, and a free **JSON API**.

## How the grade works

A call is a public message containing a valid Solana token address. Entry price P0 is the close of the first 1-minute candle within 10 minutes after the post, from the token's most liquid pool. Returns are measured at exactly 1h, 24h and 7d. A token **died** if, at day 7, liquidity is under $10k or its last 48h volume is under $1k. Dead tokens stay in every metric.

```
score = 0.4 × percentile(median 24h return) + 0.3 × %up after 7d + 0.3 × (100 − %died)
A ≥ 80 · B ≥ 65 · C ≥ 50 · D ≥ 35 · F below 35   (needs ≥ 20 scored calls in 30 days)
```

Full rules: [docs/METHODOLOGY.md](docs/METHODOLOGY.md) and `/methodology` on the site. The code is in `src/lib/scoring/`.

## How the CoinGecko API is used

All CoinGecko calls run server-side in the data pipeline (`scripts/lib/coingecko.ts`); the key never reaches the browser. Responses for closed time windows are cached, so a refresh only asks for what is new. The plan is detected automatically (Pro → Demo → keyless GeckoTerminal fallback).

| Endpoint (on-chain API) | Used for |
|---|---|
| `GET /onchain/networks/solana/tokens/{address}/pools` | Find the token's most liquid pools (up to 3 are tried) and the liquidity at call time |
| `GET /onchain/networks/solana/tokens/{address}` | Symbol, name and logo |
| `GET /onchain/networks/solana/pools/{pool}` | Which side of the pool is the called token; current liquidity |
| `GET /onchain/networks/solana/pools/{pool}/ohlcv/minute` | Entry price P0 and the exact 1h, 24h and 7d prices (`before_timestamp`, `token=`, `currency=usd`) |
| `GET /onchain/networks/solana/pools/{pool}/ohlcv/hour` | The 7-day price path, the peak, and 48h volume for the "died" test |

Every call page lists the exact requests behind its numbers under "Data sources". The audit job (`scripts/audit.ts`) re-fetches 20 random calls through GeckoTerminal's free public API, with no cache, and compares.

## How Solana is used

1. **The calls are Solana tokens.** Addresses are validated as base58 32-byte public keys and resolved through Solana pools on CoinGecko on-chain.
2. **Every leaderboard is anchored on Solana devnet.** After each refresh, each graded caller becomes one line (`shillboard/v1|channel|grade|score|calls|median24h|%up7d|%died`). The lines are hashed into a SHA-256 Merkle tree (`src/lib/merkle.ts`) and the root is written in a **Memo program** transaction (`scripts/publish-snapshot.ts`). The transaction is hand-built and signed with Node's ed25519 (`scripts/lib/solana.ts`), and the RPC client refuses any URL that is not devnet. The signer is a throwaway devnet key created inside GitHub Actions and kept only in the Actions cache: it is never committed, printed or shared, and only its public address is published (`data/public/signer.json`).
3. **Anyone can check it.** `/verify` recomputes the root in your browser, shows a Merkle proof for any caller, and links the transaction on Solana Explorer.

## Architecture

```
GitHub Actions (twice a day)
  scripts/pipeline.ts
    1. read public channels via t.me/s/<channel>  (1 request / 2.1 s, cached)
    2. detect calls (src/lib/scoring/detect.ts)
    3. CoinGecko on-chain: pools, token info, minute + hour OHLCV (cached)
    4. score every call, grade every caller (src/lib/scoring/)
    5. write data/public/*.json + Merkle snapshot
  scripts/publish-snapshot.ts → Solana devnet Memo
  scripts/audit.ts → 20-call independent check
        │ commits data/public
        ▼
Next.js 16 (static) reads data/public → pages + /api/v1 JSON
```

## Run it locally

```bash
git clone https://github.com/SannyDermawan/Shillboard
cd Shillboard
npm install --legacy-peer-deps
cp .env.example .env          # add COINGECKO_API_KEY (Demo or Pro); optional otherwise
npm test                      # unit, parser, pipeline end-to-end and Solana tests
npm run dev                   # website on http://localhost:3000, using the committed data
npm run pipeline              # refresh data (reads Telegram + CoinGecko; takes a while)
```

`.env.example` lists every variable: `COINGECKO_API_KEY`, `COINGECKO_PLAN`, `BACKFILL_DAYS`, `MAX_CALLS_PER_CHANNEL`, `MAX_TELEGRAM_PAGES`, `SOLANA_KEYPAIR_PATH`, `SOLANA_RPC_URL`. Never commit `.env` or a keypair; both are git-ignored.

## API

Free, read-only, static JSON with open CORS: `/api/v1/leaderboard`, `/api/v1/callers/{channel}`, `/api/v1/calls/{slug}`, `/api/v1/snapshot`, `/api/v1/meta`. See `/api-docs`.

## Fairness

Only public channels that anyone can open at `t.me/s/…` are read, slowly and cached. Pages show numbers only and never label people. Anyone can [request a correction](https://github.com/SannyDermawan/Shillboard/issues/new?template=correction.yml). See `/for-channels`.

## Attribution

Data provided by [CoinGecko](https://www.coingecko.com/en/api). On-chain data provided by [GeckoTerminal](https://www.geckoterminal.com).

## Docs

- [docs/METHODOLOGY.md](docs/METHODOLOGY.md): every rule and edge case
- [docs/CHANNELS.md](docs/CHANNELS.md): which channels are tracked and why
- [docs/DESIGN-RESEARCH.md](docs/DESIGN-RESEARCH.md) and [docs/DESIGN-SCORES.md](docs/DESIGN-SCORES.md): design references and similarity scores
- [docs/STORY.md](docs/STORY.md): demo video script and submission text
