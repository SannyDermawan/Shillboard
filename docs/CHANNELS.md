# Channel candidates (checked 2026-12-12)

Full data: `data/channels.candidates.json` (85 channels checked; channels whose web preview does not work are kept there with `previewWorks: false` so they are not re-checked, but they are **not** in the shortlist below).

## How the check was done
- Each channel's public preview `https://t.me/s/<username>` was read (no account, no joining). Latest page = up to 20 posts.
- "Mints" = posts among the latest ~20 that contain a Solana base58 mint (32-44 chars, often `...pump`) as text or inside a dexscreener.com/solana, gmgn.ai/sol, pump.fun/coin, birdeye or bot-start link. Counted by reading the page, so treat as approximate (+/-2).
- Newest post date and history depth were read from single-post embeds `https://t.me/<username>/<id>?embed=1&mode=tme`, which show a full date ("Nov 26 at 12:09"; previous years add ", 2025").
- `historyReachableDays` = age in days of the deepest post probed (normally latest id - 300; for very busy channels latest - 4000/5000). It is a lower bound: `?before=` paging kept working past it everywhere except Doxxed Gems (see below).

## Shortlist criteria
Preview works, newest post on or after 2026-12-05 (last 7 days), and at least 3 posts with Solana mints in the latest ~20.

## Recommended shortlist

### Global / English (34)
| Channel | Subscribers | Mints / latest 20 | Newest post | History probed (days) | Note |
|---|---|---|---|---|---|
| @mad_apes_call | 76,100 | 7 | 2026-12-12 | 15 | many posts are reply/update posts quoting the original call |
| @SIGNALCALLS | 41,300 | 3 | 2026-12-12 | 10 | ~30 posts/day, mostly commentary |
| @DefiApeGems | 39,800 | 4 | 2026-12-12 | 72 | mints mostly inside bot links |
| @DegenSeals | 33,700 | 4 | 2026-12-12 | 40 | also EVM calls |
| @pandacalls0 | 30,200 | 6 | 2026-12-12 | 81 | also EVM calls |
| @LevisAIpha | 28,200 | 4 | 2026-12-11 | 55 | |
| @badassAlphaCalls | 24,400 | 4 | 2026-12-08 | 111 | |
| @Doxxedgems | 23,100 | 14 | 2026-12-12 | 3 | **deletes old posts**: only ~3 days kept |
| @MonkeCage | 19,400 | 6 | 2026-12-12 | 84 | 6 more calls are pump.fun/c/<uuid> links (no mint) |
| @RichKidcalls | 19,000 | 6 | 2026-12-12 | 77 | |
| @skyrimcall | 17,600 | 6 | 2026-12-11 | 235 | low volume |
| @BrodyCalls | 12,900 | 11 | 2026-12-12 | 36 | also EVM calls |
| @maniacapes | 12,000 | 4 | 2026-12-12 | 26 | |
| @casgems | 9,480 | 14 | 2026-12-11 | 65 | |
| @spacemancallzsolana | 8,580 | 3 | 2026-12-12 | 7 | ~40 posts/day; dexscreener links |
| @Green_Apes_Calls | 8,540 | 9 | 2026-12-12 | 36 | |
| @skyrimcallgamble | 6,480 | 8 | 2026-12-11 | 119 | |
| @PawGems | 5,990 | 8 | 2026-12-11 | 44 | |
| @GemsmineEth | 5,860 | 20 | 2026-12-12 | 34 | ~150 posts/day; every post has gmgn.ai/sol link |
| @LeoClub69 | 5,580 | 3 | 2026-12-12 | 7 | ~40 posts/day, low mint density |
| @nomsgems | 5,400 | 7 | 2026-12-11 | 28 | plus mints quoted in reply headers |
| @Kulture_Kall | 5,320 | 10 | 2026-12-08 | 32 | |
| @kobecalls | 4,840 | 5 | 2026-12-11 | 106 | |
| @memelottery2024 | 4,620 | 16 | 2026-12-12 | 32 | ~130 posts/day |
| @NiksGambles | 4,620 | 3 | 2026-12-12 | n/a | low mint density |
| @nakamoto_gamble | 3,790 | 10 | 2026-12-12 | 58 | |
| @Trench_Signals | 3,090 | 9 | 2026-12-12 | 387 | low volume |
| @dcacalls | 2,660 | 9 | 2026-12-12 | 86 | |
| @KurokoxGems1 | 2,540 | 13 | 2026-12-12 | 41 | |
| @smartmaxidegens | 2,120 | 7 | 2026-12-06 | 425 | low volume |
| @HypeGodCalls | 2,100 | 8 | 2026-12-11 | 59 | |
| @legerlegends | 1,650 | 18 | 2026-12-12 | 90 | |
| @cryptoplatov | 609 | 12 | 2026-12-12 | 56 | mints in padre/Maestro links |
| @jackjhonnychannel | 579 | 7 | 2026-12-11 | n/a | also EVM calls |

Reserve (borderline): @marcellcooks (46,000; 3; newest 2026-12-05, possibly pump.fun callout links), @bangercall (10,500; 9; newest 2026-11-26).

### Indonesia / Southeast Asia (1)
| Channel | Subscribers | Mints / latest 20 | Newest post | History probed (days) | Note |
|---|---|---|---|---|---|
| @cryptoizoffice (Cryptoiz Research) | 8,520 | 2 (+3 in previous 18) | 2026-12-12 | 30 | Indonesian; Solana calls with CA + buy zone + stop-loss, mixed with paid-tool promos. Below the 3-mint bar; included as the only usable ID source found |

Indonesian / SEA findings: public Indonesian Solana call channels with readable contract addresses were hard to find. 18 ID/SEA channels were checked (16 Indonesian, 1 Malaysian, 1 Laos-flagged); most post spot/futures signals, airdrops, exchange promos or TA (no mints). The largest Indonesian memecoin call channel found, @micindotid (MICIN.ID, 17.5K, active 2026-12-09), posts "CALL #N · TICKER" with chain/MC/liquidity, but the CA sits behind a "Buka CA" bot button (UUID parameter), so it can't be parsed from the preview without resolving tickers. @ZORROGEMSCALLS is Indonesian-run but inactive since July 2026.

Second search (2026-12-13): the Telemetr Indonesia "Cryptocurrencies" catalog (top channels by subscribers), web searches in Indonesian ("channel call koin micin solana", "grup telegram call memecoin indonesia") and X searches. The catalog is dominated by airdrop, exchange, education and slot-promo channels; no listing matched "call", "meme", "sol" or "alpha". Two new candidates were checked and rejected: @once_upon_a_boyhood_a (BoyHood Moon Gems, 39K, preview disabled) and @dutacryptosignal (Duta Crypto Signal, 28K, daily news and liquidation data, no mints). No new channel passed, even with the relaxed bar used for @cryptoizoffice. Indonesian channels can still be suggested on the site ("Check a channel").

## Preview HTML structure (for the parser)
- Page: `https://t.me/s/<username>`; older pages: `?before=<id>` (returns the ~20 posts with id < <id>). An over-large `before` (e.g. 97531246) returns the latest page.
- Header: channel title, `@username`, and counters "10.5K subscribers / photos / videos / links" (abbreviated K/M; e.g. "17 395" with a space for some).
- Each post: `div.tgme_widget_message[data-post="<channel>/<id>"]`. Contains author link, optional "Forwarded from" block, optional reply preview (quoted text of an earlier post — **can contain the quoted post's mint, avoid double-counting**), `div.tgme_widget_message_text` (text; mints often inside `<code>`), link preview cards, views, and footer `a[href="https://t.me/<ch>/<id>"] > time[datetime]` (visible text is only HH:MM).
- Date separators ("November 26") are separate service elements; rely on `time[datetime]` instead.
- Service posts ("pinned a photo", "Channel created") also appear as message blocks with little or no text.
- Top of page has a "Loading" link `href="/s/<ch>?before=<oldest id on page>"` usable for paging.
- Mints appear as: plain text / `<code>`, `dexscreener.com/solana/<pair or mint>` (dexscreener URLs may hold the **pair** address, not the mint), `gmgn.ai/sol/token/<mint>`, `pump.fun/coin/<mint>`, and bot start params (`t.me/spydefi_bot?start=<mint>`, Maestro, trade.padre.gg). `pump.fun/c/<uuid>/...` callout links and `pump.fun/u/<name>` profile links contain **no mint**.
- Preview disabled: `/s/<ch>` redirects to `https://t.me/<ch>` (a "View in Telegram / Preview channel" landing page with no message blocks). Groups show "members" instead of "subscribers" and no posts. Detect by final URL lacking `/s/` or zero `.tgme_widget_message` blocks.
- Single-post embed `https://t.me/<ch>/<id>?embed=1&mode=tme` returns one message with a full date; deleted ids show "Post not found" (ids have gaps).

## Problems noticed
- Many channels found by web search are dormant (newest post in 2025 or months ago) or were renamed/reset (e.g. @richduckofficial, @faster100x now 2-post channels).
- Several "calls" channels are mostly EVM/BSC/Base/Robinhood-chain now; mixed-chain channels need chain filtering (0x vs base58).
- Some channels delete posts (gaps in ids; @Doxxedgems keeps only ~3 days).
- Some cached copies of t.me pages served by fetch services were weeks old; always fetch live.

## Third search (2026-12-13, Indonesian channels from X and the web)

X search needs a signed-in account (it redirects to the login page), and Shillboard has no X account, so X itself could not be searched. Instead: web searches for X posts and t.me pages with Indonesian crypto words (cuan, micin, sinyal, gem, gratis), directories (TGStat, Telemetr), and the channels that Indonesian channels mention or forward.

| Channel | Result |
|---|---|
| @shitcoinearly (Shitcoin Trader, 1.07K) | **Added.** Suggested by the team. Newest post 10 Dec, 10 of the latest 20 posts carry Solana mints. Also the live test of Check a channel (issue #2). |
| @micindotid (MICIN.ID, 17.5K) | Rejected for now. Active Indonesian call channel, but every contract address is hidden behind a Telegram bot button, so the calls cannot be matched to a token without an account. |
| @solanagemindo (Crypto luck cuan, 443) | Rejected: inactive since April 2025. |
| @Shitcointradergamble | Rejected: no public preview (contact page). |
| @micinsquadd (Micin Squad Launch, 57) | Rejected: launches its own tokens; not calls. |

Earlier rounds already rejected the larger Indonesian channels (Kapten Saham Crypto 707, CUKONG inCRYPTO, Duta Crypto Signal, CryptoNesia and others) because they post BTC/futures signals, news or promos with no Solana addresses.
