# Story, demo script and submission text

## Submission text (≤150 words)

Shillboard grades every public Solana Telegram caller from A to F. Call channels post token addresses all day; followers buy, the winners get screenshotted and the losers vanish. Shillboard keeps the score. It reads public channels, finds every called token, and uses CoinGecko's on-chain API to price it at the exact minute of the post and again 1 hour, 24 hours and 7 days later. Tokens that died stay in the sample. Each caller gets a report card built from three numbers: median 24h return, share of calls up after a week, and share that died. Every call links to its chart, its original message and the exact CoinGecko requests used. Each leaderboard is hashed into a Merkle root and written to Solana devnet, and anyone can recompute it in the browser. A free JSON API and a 20-call independent audit are included. Past performance, not financial advice.

## Business model (for the submission form)

Grades stay free; the tools around them pay. Traders pay $9 a month for alerts when a followed channel posts, with its grade attached. Channel owners pay $29 a month for a verified-owner badge and an embeddable live grade card; the badge never changes the grade. Bots, wallets and launchpads pay from $199 a month for webhooks, history and a commercial licence to show caller reputation next to a buy button. Costs are low because the site is static and the pipeline runs on GitHub Actions; the main cost is the CoinGecko API plan. Example scenario (assumptions, not traction): 1,000 traders, 100 channels and 10 API customers would be about $13.9K a month. Nothing is on sale yet; the Pro page is a waitlist.

## Demo video (under 3 minutes)

| Time | Screen | Voice-over |
|---|---|---|
| 0:00–0:15 | Landing, headline stamps in | "Telegram call channels post a token, followers buy, and nobody keeps score. Shillboard does." |
| 0:15–0:40 | Type a channel in the search card, open its report card; the grade badge stamps | "Every public Solana caller gets a grade, A to F, from three numbers: median 24-hour return, how many calls were up after a week, and how many tokens died." |
| 0:40–1:10 | Scroll the caller page: comparison rows, outcome bar, histogram, best and worst | "Dead tokens stay in. That is the part screenshots leave out." |
| 1:10–1:40 | Open one call: chart draws, CALLED marker, 1h/24h/7d dots, message card, Data sources | "Each call shows the original post and the price at the exact minute, from CoinGecko's on-chain OHLCV, with the requests listed." |
| 1:40–2:05 | Leaderboard: filter by grade, toggle 7D/30D, rows reorder | "The leaderboard ranks every channel the same way, with the rules public." |
| 2:05–2:35 | Verify page: press Recompute, Match appears, open the devnet transaction | "Each leaderboard is hashed into a Merkle root and written to Solana. Your browser can recompute it, so grades can't be changed quietly." |
| 2:35–2:55 | Methodology calculator, then the API page | "The formula is live on the methodology page, and everything is free JSON." |
| 2:55–3:00 | Logo + "Past performance, not financial advice" | "Shillboard. Know who's calling." |
