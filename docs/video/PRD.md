# Shillboard demo video: PRD

Owner: veez · Builder: a Claude Code session working in this repo · Hard deadline for the finished MP4: before Wed 16 Dec 2026 06:59 WIB (Tue 15 Dec 23:59 UTC), the Long Tail submission deadline.

## 1. Goal

One video, **at most 3:00** (target 2:50 to 2:55), that makes a hackathon judge understand Shillboard in the first 10 seconds and want to keep watching. No human voice and no screen recording by veez. Everything is generated from code and from the real site.

A judge skims hundreds of projects and may give this one 20 to 60 seconds, often on mute. So:

- **By 0:10** the judge knows *what it is*: "Shillboard grades Solana Telegram callers A to F, from on-chain prices."
- **By 0:30** they know *why it matters* and *why it's credible*: dead tokens stay in, CoinGecko on-chain prices at 1h/24h/7d, results anchored on Solana.
- **0:30 to the end** proves it is real: the actual website, not mockups.
- The video works **with sound off**. Every point is on screen as text. A voiceover is optional and only repeats the captions.

## 2. Audience and success criteria

Audience: Long Tail judges (CoinGecko x Superteam). They care about real use of the CoinGecko API, real Solana use, polish, and a clear user problem.

The video succeeds if a judge who watches only the first 30 seconds, muted, can say back: "It scores Telegram crypto callers by what their tokens actually did on-chain, including the ones that died, using CoinGecko data, and puts proof on Solana."

Checks before delivery:
1. Duration ≤ 180.0 s (ffprobe).
2. Every caption stays on screen ≥ 1.8 s and is ≤ 9 words per line, 2 lines max.
3. No flashes above 3 per second, no full-screen white frames, no camera shake.
4. Text contrast ≥ 4.5:1 on its background.
5. All numbers on screen come from the repo's data files at build time, never typed by hand.
6. Attribution and disclaimer visible in the outro.

## 3. Structure and timeline

| Time | Part | What the judge sees | On-screen text (main line) |
|---|---|---|---|
| 0:00–0:04 | Hook | A dark screen fills with Telegram-style call cards sliding in fast ("🚀 next 100x", token tickers, contract addresses). A counter ticks up to the real total of calls tracked. | "Telegram callers post hundreds of Solana tokens a day." |
| 0:04–0:10 | Hook → problem | A few cards glow green and get "screenshotted" (a camera-flash frame, soft, not white). Most cards turn grey, shrink and drop, each tagged with a real negative 24h return. | "Winners get screenshotted. The rest quietly die." |
| 0:10–0:18 | Problem | Two big numbers count up, side by side, from data/public/meta.json: tokens that died within 7 days (%) and the median return 24h after a call. Small source line under them. | "Nobody keeps score. So we did." |
| 0:18–0:30 | Solution | The Shillboard logo assembles; a grade badge stamps in (A → F scale shown as five colored chips). Three short proof pills appear one by one. The view then zooms into a browser frame showing the real landing page, which becomes the live recording. | "Shillboard: a report card for every caller, A to F." Pills: "Priced by CoinGecko at 1h · 24h · 7d" · "Dead tokens included" · "Anchored on Solana" |
| 0:30–0:45 | Demo 1, landing | Real landing page. Type a caller name in the search card; results animate. | "Look up any caller in seconds." |
| 0:45–1:05 | Demo 2, leaderboard | Leaderboard: podium (top 3), grade badges, sort by a column, filter by grade. | "Every channel ranked by what its calls really did." |
| 1:05–1:40 | Demo 3, caller report | The #1 caller's page: plain-words summary, 30-day grade dial, the three score numbers, outcome bar (up/down/died), 24h histogram, calls table. Smooth zoom-ins on each block. | "Three numbers make the grade." then "Every call is listed. Losers too." |
| 1:40–1:58 | Demo 4, one call as evidence | Open one call: price chart with the post time marked, returns at 1h/24h/7d, the original message, the exact CoinGecko requests used. | "Each call links to its chart and its CoinGecko data." |
| 1:58–2:12 | Demo 5, compare | Compare two or three channels side by side. | "Compare channels before you follow one." |
| 2:12–2:30 | Demo 6, check a channel | Open "Check a channel", type a public channel link (do NOT submit), then cut to an existing finished status page. | "Paste any public channel. Get a grade, no account." |
| 2:30–2:45 | Demo 7, Solana proof | /verify: the Merkle root, the devnet transaction, the in-browser recompute. | "Every leaderboard is hashed and written to Solana." |
| 2:45–2:50 | Demo 8, open API | /api-docs or /methodology, quick scroll. | "Free JSON API. Open methodology." |
| 2:50–2:55 | Outro | Logo, tagline, URL, repo. Attribution and disclaimer in small text. | "Shillboard. Know who's calling." · shillboard-drab.vercel.app · "Data provided by CoinGecko · On-chain data provided by GeckoTerminal · Past performance, not financial advice." |

The demo part may shift a few seconds between scenes, but the first 30 s are fixed and the total must stay ≤ 3:00.

## 4. Visual direction

- **Match the site.** Background #0a0a0a, surfaces #111111 / #171717, borders #242424, text #f2f2f2 / #a3a3a3 / #737373. Positive #22c55e, negative #ef4444, dead #737373. Grade colors A #22c55e, B #a3e635, C #facc15, D #fb923c, F #ef4444. Medals #e8c76a / #d4d4d4 / #d9a27a. Font: Geist and Geist Mono (npm package `geist`). Logo: `src/app/icon.svg`.
- **No purple, no cream, no neon gradients, no stock "AI" glow.** One accent at a time.
- **Calm motion.** Ease-out cubic-bezier(0.22, 1, 0.36, 1), 400 to 700 ms for UI moves. The hook may cut faster (one beat every ~0.5 s) but never flashes. Camera moves on the recording are slow zooms (scale 1.0 → 1.35 max) and pans; no rotation, no shake.
- **Readable on a laptop at 50% size.** Main captions 56 to 64 px at 1080p, labels 28 to 32 px, Geist semibold, generous letter spacing on mono labels. Captions sit in a soft dark pill at the bottom center or upper left, never over the data being shown.
- **3D is allowed, used once.** The hook's call cards can live in a light Three.js scene (cards floating in depth, gentle parallax) via `@remotion/three`. It must stay dark, sharp and slow enough to read. If 3D adds risk to rendering, do the same idea in 2D with depth blur; the idea matters more than the tech.
- **Focus the eye.** During the demo, dim everything except the block being explained (a spotlight mask at 55% black) and draw a thin 1.5 px rounded outline around it. One spotlight at a time.
- **A visible cursor.** The headless recording has no cursor, so inject a small cursor dot that moves along eased paths and shows a soft ring on click.

## 5. Audio

- The video must still work **muted**: captions carry every point.
- **Voiceover, first choice: ElevenLabs**, through veez's own Chrome, where ElevenLabs is already signed in and the Claude in Chrome extension is connected. A calm, clear English voice reads the caption lines at about 150 words per minute, mixed at -16 LUFS. Use only what the account already includes: check the remaining character quota first and stay well inside it. Never buy, upgrade, change plan, settings or payment, accept new terms, clone a voice, or read or copy an API key.
- If Chrome or ElevenLabs is not reachable from the build session, fall back to Piper (open-source, MIT, `en_US-lessac-high` or `en_US-ryan-high`), and if that fails too, ship captions only.
- If the ElevenLabs plan asks for attribution, add "Voice by ElevenLabs" to the outro's small print.
- Music: none unless veez puts a track veez has rights to at `video/assets/music.mp3`. A short ElevenLabs sound effect (a soft whoosh, a stamp) is allowed only within the same quota. Music under the voice at -26 LUFS, fade in 1 s, fade out 2 s.

## 6. Data and honesty rules

- Pull every number at build time from `data/public/meta.json` and `data/public/leaderboard.json` (e.g. `calls`, `channels`, `pctDeadAll`, `medianR24hAll`, top-ranked rows). Show them as they are, rounded sensibly.
- Neutral language. Never call a person or channel a scam, fraud, rug or similar. Grades describe how posted tokens moved, not intent.
- Show "Past performance, not financial advice." in the outro.
- Hook call cards are illustrative and must not show a real channel's name next to a negative claim. Use generic handles like "@channel_A" or real tickers without channel names.

## 7. Recording the real site

- Prefer the live site https://shillboard-drab.vercel.app. If the builder's network cannot reach it, run the site locally from this repo (`npm ci --legacy-peer-deps && npm run build && npm start`), which serves the same data.
- 1920×1080, device scale factor 1, dark color scheme, reduced motion OFF (the site's own animations should show).
- One clip per scene, recorded with a scripted browser so it is repeatable.
- **Do not press "Grade this channel"** or anything that starts a new check, a GitHub workflow or a Pro signup. Check-a-channel is shown by typing a link and then cutting to an existing finished status page.

## 8. Deliverables

1. `video/` folder in the repo: the source (Remotion project, recording scripts, README with one command to rebuild).
2. `video/out/shillboard-demo.mp4`: 1920×1080, 30 fps, H.264 High, yuv420p, CRF ≤ 18, AAC 192 kbps if audio, `+faststart`. Not committed to git (gitignored); also copied to `/mnt/project-files/shillboard-video/` if that folder exists.
3. `video/out/shillboard-demo.srt`: captions matching the on-screen text.
4. `video/out/thumbnail.png`: 1280×720 frame from 0:20 to 0:28 (logo + grade scale).
5. Six review stills (one per part), so veez can check without watching.

## 9. Out of scope

Posting the video anywhere, filling the submission form, any paid generation service other than the ElevenLabs quota veez already has, any change to the website itself.

## 10. Risks

| Risk | Fallback |
|---|---|
| Live site unreachable from the build machine | Record the local build |
| Remotion cannot download its Chrome | Point Remotion at an existing Chromium (`browserExecutable`), e.g. Playwright's or `@sparticuz/chromium` |
| Three.js scene fails to render headless | 2D version of the hook |
| Chrome or ElevenLabs not reachable, or quota too low | Piper TTS, then captions only |
| ElevenLabs audio can't be moved from Chrome into the build | Pull it from the page in chunks (see prompt), or ask veez to download the clips and hand them over |
| Run out of time | Ship the captions-only cut once it passes the checks in §2, then improve |
