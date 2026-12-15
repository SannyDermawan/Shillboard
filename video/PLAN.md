# Scene plan

175 s at 1920x1080, 30 fps. The exact caption text and times live in `src/timeline.ts`; what the cursor does in each scene lives in `scripts/record.ts`.

| Time | Scene | Page |
|---|---|---|
| 0:00-0:10 | Call cards arrive, winners get framed, the rest fall with their real 24h return | built from data |
| 0:10-0:18 | Share of tokens dead by day 7, median 24h return | built from data |
| 0:18-0:30 | Logo, grade scale, three proof pills, browser window | built from data |
| 0:30-0:45 | Search a caller | `/` |
| 0:45-1:05 | Podium, sort by died, filter by grade | `/leaderboard` |
| 1:05-1:40 | Summary, grade, three numbers, outcome, histogram, calls | `/caller/<rank 1>` |
| 1:40-1:58 | Chart, checkpoints, message, CoinGecko requests | `/call/<demo call>` |
| 1:58-2:12 | Top three side by side | `/compare` |
| 2:12-2:30 | Type a link (never submitted), then a finished check | `/check`, `/check/livetest01` |
| 2:30-2:45 | Devnet transaction, recompute, match | `/verify` |
| 2:45-2:50 | API reference | `/api-docs` |
| 2:50-2:55 | Outro | built |

## Choices that differ from the PRD

- **First caption** says "Telegram callers post Solana tokens all day, every day." The PRD had "hundreds of Solana tokens a day", which the dataset does not show (about 53 tracked calls a day).
- **Recording** uses a 1440x810 page at 1.333x instead of 1920x1080 at 1x. The clip is still exactly 1920x1080, but the site's text is a third larger.
- **The hook is 2D** with depth from scale, blur and parallax, not Three.js.

## Voice

ElevenLabs, free plan, voice "Max - Elearning and Documentary", Eleven v3. Script: 975 characters. Credits before: 10,000; after: 9,049 (shown on the page after the last line). One clip per caption, `public/voice/line-01.mp3` to `line-25.mp3`.
