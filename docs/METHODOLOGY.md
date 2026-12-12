# Methodology v1.0.0

The rules below are implemented in `src/lib/scoring/` (constants in `constants.ts`). Any change to a constant is a new methodology version and gets a changelog line here.

## 1. Sources

- **Calls:** public Telegram channels read through the web preview `https://t.me/s/<channel>`, at most one request every 2.1 seconds, cached in `data/raw/telegram/`. Reply previews are ignored; links in the text, inline buttons and link previews are read.
- **Prices:** CoinGecko on-chain API (`/onchain/networks/solana/...`), server-side only, cached in `data/cache/`. GeckoTerminal's public API is the keyless fallback and the independent audit source.

## 2. What counts as a call

- A message that contains a valid Solana mint address (base58, 32 bytes) in its text, a link, a button or a preview.
- Addresses that are not tokens (wallets, programs, pools) are resolved: a pool address maps to its base token; anything CoinGecko does not know as a token is dropped and rechecked once a day.
- **Repeats.** The same channel posting the same mint within 7 days of its *last counted call* is not a new call. A post 7 or more days later counts again, because a follower acting on it would buy at the new price. This includes "update" posts that repeat an old address to show gains.
- **Cap.** At most the 150 most recent calls per channel inside a 45-day backfill window (`MAX_CALLS_PER_CHANNEL`, `BACKFILL_DAYS`).

## 3. Pool and entry price

- The pool is the token's most liquid pool on CoinGecko on-chain. If it has no 1-minute candles around the call, the next two pools are tried.
- Prices are always of the called token (`token=<mint>`, `currency=usd`), whichever side of the pool it is on.
- **P0** is the close of the first 1-minute candle that starts at or after the message and within 10 minutes of it. No such candle: status `no_data`, not scored.

## 4. Checkpoints

- `R(h) = P(t0 + h) / P0 − 1` for h = 1h, 24h, 7d, where t0 is the start of the P0 candle and P(t) is the close of the last candle starting at or before t (no trades means the last price carries forward).
- 1h uses 1-minute candles. 24h and 7d use a precise 1-minute window fetched at the target; if that is missing they fall back to hourly candles.
- **Peak 7d** is the highest high between P0 and day 7. It is shown as "peak, not achievable" and never used in a grade.
- A checkpoint in the future is `null` (pending).

## 5. Died

At the end of the 7-day window a call **died** if liquidity < $10,000 **or** volume over the last 48 hours of the window < $1,000. `deadReason` records which. Liquidity is the snapshot taken at call time for calls the pipeline saw live, otherwise the value at window close or the current value (`liquidityKind` says which). Dead calls stay in every metric.

## 6. Grade

Over the trailing 30 days, for callers with at least 20 scored calls:

```
score = 0.4 × percentile(median R24h among graded callers)
      + 0.3 × % of calls up after 7d
      + 0.3 × (100 − % of calls that died)
A ≥ 80, B ≥ 65, C ≥ 50, D ≥ 35, else F
```

Percentile is the share of other graded callers with a lower median (ties count half). Callers below 20 scored calls get no grade ("–") and their raw numbers are shown.

## 7. Snapshot and verification

Each graded caller becomes `shillboard/v1|channel|grade|score|scoredCalls|medianR24h|pctPositive7d|pctDead` (numbers to 4 decimals). Leaves are sorted by channel, hashed with SHA-256, and paired left to right (an odd node moves up unchanged). The root is written to Solana devnet with the Memo program. `/verify` recomputes it in the browser.

## 8. Known limitations

- Only public channels; deleted or edited posts may be missing.
- Followers may have bought before the post or later than P0.
- One pool per call; thin pools can show wicks that could not be traded.
- A mention is treated as a call even if the message warns against the token. These can be reported through the correction form.
- Token names come from launchpads; slurs are masked in the UI.

## Changelog

- **v1.0.0** (Dec 2026): first public version.
