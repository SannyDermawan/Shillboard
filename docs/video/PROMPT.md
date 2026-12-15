# Prompt for Claude Code: build the Shillboard demo video

Copy everything below the line into a new Claude Code session that has the repo https://github.com/SannyDermawan/Shillboard checked out.

---

You are building the hackathon demo video for **Shillboard**, the app in this repo. Shillboard grades public Solana Telegram "caller" channels A to F by pricing every token they post with CoinGecko's on-chain API at 1 hour, 24 hours and 7 days after the post, dead tokens included, and anchors each leaderboard as a Merkle root on Solana devnet. Live site: https://shillboard-drab.vercel.app

The full spec is in `docs/video/PRD.md`. Read it first, then read `README.md` and `docs/STORY.md`. The PRD wins if anything here seems to differ.

## What you must deliver

A finished MP4 of **at most 180 seconds** (target 170 to 175), 1920×1080, 30 fps, plus captions, a thumbnail and review stills, all built from code in a new `video/` folder. Nobody will record their screen or speak; you generate everything.

Deadline: the file must exist and pass the checks below well before Tue 15 Dec 2026 23:59 UTC. Ship a complete captions-only version first, then improve it if time remains.

## Hard rules

1. Do not change the website (`src/`, `data/`, `scripts/`, `.github/`). Only add `video/`, small edits to root `tsconfig.json` / ESLint config / `.gitignore` so the site ignores `video/`, and `docs/video/`.
2. After any root config edit, run `npm ci --legacy-peer-deps` if needed, then `npm run build` and `npm test` at the repo root. Both must still pass, because Vercel redeploys the site on every push to main.
3. Never commit video files, recordings, `node_modules` or large binaries. Add `video/out/`, `video/recordings/`, `video/node_modules/` and `video/.cache/` to `.gitignore`.
4. On the site, never press "Grade this channel", never submit any form, never join the Pro waitlist, never open GitHub issue links. These start real jobs. Typing into a field without submitting is fine.
5. Use no paid service and no API key. No AI video generators, no stock music. The one exception is ElevenLabs for the voiceover, used only through veez's own Chrome and only within the quota the account already has (see step 7). Everything else is open-source from npm or pip.
6. Every number on screen is read at build time from `data/public/meta.json` and `data/public/leaderboard.json`. Never type a statistic by hand.
7. Neutral language only. Never call a person or channel a scam, fraud, rug, rugger or similar. Hook cards never pair a real channel name with a loss.
8. Outro must show: "Data provided by CoinGecko", "On-chain data provided by GeckoTerminal", "Past performance, not financial advice."
9. Do not post the video anywhere.
10. Commit in two or three milestone commits to `main` with clear messages; don't push after every small change.

## Tools to use

- **Remotion v4** (`remotion`, `@remotion/cli`, `@remotion/renderer`, `@remotion/media-utils`, optional `@remotion/three` with `three` and `@react-three/fiber`) in `video/`, its own `package.json`, React + TypeScript. Remotion is free for individuals.
- **Playwright** (`playwright` npm package) with Chromium to record the real site.
- **ffmpeg** (Remotion bundles one; `ffprobe` is needed for checks: use the system one or `@remotion/renderer`'s binaries, or `npx remotion ffprobe`).
- Fonts: the `geist` npm package (Geist and Geist Mono), loaded with `@remotion/fonts` or `staticFile`.
- Voice, first choice: **ElevenLabs in veez's Chrome**, through the Claude in Chrome tools (`mcp__claude-in-chrome__*`). veez is already signed in to ElevenLabs there and the extension is connected. See step 7.
- Voice fallback: **Piper TTS** (`pip install piper-tts`, voice `en_US-lessac-high` or `en_US-ryan-high`). If both fail, captions only.

If a browser download is blocked by the network: install `@sparticuz/chromium` and pass its `executablePath()` to both Playwright (`chromium.launch({ executablePath })`) and Remotion (`browserExecutable` in `remotion.config.ts` / render options). If the live site is blocked, run the site locally: at the repo root `npm ci --legacy-peer-deps && npm run build && npx next start -p 3100`, and record `http://localhost:3100`. The local build uses the same data.

## Step by step

### 1. Read and plan (10 min)
- Read `docs/video/PRD.md`, `README.md`, `docs/STORY.md`, `src/app/globals.css` (colors), `src/app/icon.svg` (logo).
- Open the site in Playwright once and list the real routes you will show: `/`, `/leaderboard`, `/caller/<top channel>`, `/call/<one call>`, `/compare?c=a&c=b` (check the real query format in `src/app/compare`), `/check`, `/check/livetest01` (an existing finished request; confirm it still shows a grade, otherwise pick another finished one or show only the form), `/verify`, `/api-docs`, `/methodology`.
- Pick the demo caller as the rank 1 row in `data/public/leaderboard.json`, and the demo call as one of its calls with a full 7-day result and a visible chart.
- Write `video/PLAN.md` with the final scene list, exact seconds, caption text and which URL each scene uses.

### 2. Set up `video/`
- `video/package.json`, `video/tsconfig.json`, `video/remotion.config.ts`, `video/src/Root.tsx`, one composition `ShillboardDemo` at 1920×1080, 30 fps, duration from the plan.
- Exclude `video` in the root `tsconfig.json` (`"exclude": ["node_modules", "video"]`) and the root ESLint config, then confirm `npm run build` and `npm test` at the root still pass.
- `video/src/data.ts` reads the two JSON files at build time (copy them into `video/public/data/` with a small script, or import them with `resolveJsonModule`) and exports the numbers: total calls, channels, `pctDeadAll`, `medianR24hAll`, the top three rows, the demo caller and call.

### 3. Record the real site (`video/scripts/record.ts`)
- Playwright Chromium, viewport 1920×1080, `deviceScaleFactor: 1`, `colorScheme: 'dark'`, `reducedMotion: 'no-preference'`.
- One clip per scene. Use `recordVideo` at 1920×1080, or for sharper output use CDP `Page.startScreencast` (format `jpeg`, quality 92+) and assemble the frames with ffmpeg at a constant 30 fps. Re-encode clips to H.264 CRF 16 into `video/public/recordings/`.
- Before each clip: load the page, wait for network idle and fonts (`document.fonts.ready`), hide nothing that the site shows to users, wait 1 s.
- Scroll with an eased in-page function (requestAnimationFrame, cubic ease-out, 900 to 1400 ms per move), never `scrollTo` jumps. Pause 1.2 to 2 s on each block that a caption talks about.
- Inject a cursor: a 14 px white dot with a 1 px dark border and soft shadow, moved along eased paths, with a soft ring on click. Type with `page.keyboard.type(text, { delay: 70 })`.
- Save, for every clip, a JSON sidecar with the on-screen bounding boxes (`element.boundingBox()`) of the blocks you will spotlight and the timestamps when each pause starts, so the Remotion side can place spotlights and zooms exactly.
- Scene clips to record (see PRD §3): landing + search; leaderboard (podium, sort, grade filter); caller page (plain-words box, grade dial, three score tiles, outcome bar, histogram, calls table); one call (chart with the post marker, 1h/24h/7d returns, original message, CoinGecko requests); compare; check (type `https://t.me/<some public channel>` but do not submit, then the finished status page); verify; API docs or methodology.

### 4. Build the opening 30 seconds in Remotion
This part decides whether a judge keeps watching. Make it excellent.
- **0:00–0:04:** dark scene, Telegram-style call cards slide in quickly from depth (Three.js via `@remotion/three` for a gentle 3D parallax, or a 2D version with blur for depth). Cards show tickers, "🚀", short contract addresses, generic handles. A mono counter ticks up to the real total calls. Caption: "Telegram callers post hundreds of Solana tokens a day."
- **0:04–0:10:** a few cards turn green and get a soft "screenshot" frame; most turn grey, shrink, fall and fade, each with a real negative 24h return pulled from the data. Caption: "Winners get screenshotted. The rest quietly die."
- **0:10–0:18:** two big numbers count up: share of tokens that died within 7 days, and the median return 24h after a call (from `meta.json`), with a small "across N calls from M channels" line. Caption: "Nobody keeps score. So we did."
- **0:18–0:30:** the logo builds from `icon.svg`, the five grade chips A to F appear in their colors, one stamps in. Three proof pills appear one by one: "Priced by CoinGecko at 1h · 24h · 7d", "Dead tokens included", "Anchored on Solana". Caption: "Shillboard: a report card for every caller, A to F." Then zoom into a clean browser frame that cross-fades into the first real recording.

A muted judge who stops at 0:30 must understand what Shillboard is, why it is different, and that it uses CoinGecko and Solana.

### 5. Build the demo part (0:30 to ~2:50)
- Show each recording inside a minimal browser frame (rounded 14 px, 1 px #242424 border, tiny address bar showing `shillboard-drab.vercel.app/...`) on the #0a0a0a background, or full-bleed when zooming in.
- Use the sidecar boxes for slow zoom-ins (max scale 1.35) and a spotlight: everything outside the box dims to 55% black, a 1.5 px rounded outline around the box. One spotlight at a time.
- A chapter label in mono at the top left ("02 · Leaderboard") and one caption line at the bottom, both in a soft dark pill. Captions follow PRD §3.
- Transitions between scenes: 450 to 600 ms cross-fade or slide, eased. No wipes, spins or flashes.

### 6. Outro (~2:50 to the end)
Logo, "Shillboard. Know who's calling.", the URL, `github.com/SannyDermawan/Shillboard`, then in small text: "Data provided by CoinGecko · On-chain data provided by GeckoTerminal · Past performance, not financial advice." Hold 4 s.

### 7. Audio
Build the captions-only cut first and make sure it is complete. Then add the voiceover.

**ElevenLabs through Claude in Chrome (first choice)**
1. Check whether you have the Claude in Chrome tools (`mcp__claude-in-chrome__*`, maybe deferred: load them with ToolSearch in one call). If not, skip to the Piper fallback.
2. Call `tabs_context_mcp`, then open a **new tab** at https://elevenlabs.io/app/speech-synthesis. veez is already signed in. If it shows a sign-in page, stop using ElevenLabs and fall back; do not sign in, create an account or enter any code.
3. **Check the quota before generating anything.** Count the characters of the whole voiceover script (all caption lines from `PLAN.md`, joined) and read the remaining credits on the account's usage or subscription page. Only go on if the script needs **less than half** of what is left, so there is room for one retake of a few lines. Write both numbers in `video/PLAN.md`.
4. Pick one calm, clear English voice from the default library (no voice cloning, no Voice Design). Keep the model and settings the account already uses; stability around 0.5, style low.
5. Generate **one clip per caption line**, so each line can be placed on its scene. Retake a line at most once, only if it is mispronounced ("Shillboard" = "SHILL-board", "CoinGecko" = "coin-GECK-oh", "Solana" = "so-LAH-nah").
6. Get each clip into `video/public/voice/line-XX.mp3`:
   - If Chrome's downloads land on the machine you are working on, download each clip and move it there.
   - If they don't (for example, you run in a cloud container and Chrome is on veez's computer), read the clip inside the page with `javascript_tool`: fetch the audio element's `src` (a blob or an https URL on elevenlabs.io), base64-encode it, and return it in chunks of at most 30,000 characters per call. Reassemble and decode in your workspace, then check each file with `ffprobe`.
   - If neither works, list the clip filenames and line texts in your report and ask veez to download them and hand them over. Meanwhile ship the Piper or captions-only version.
7. Never buy anything, upgrade, change the plan, payment, settings or profile, accept new terms, open the API keys page, or read or copy any key or token. Close the tab when done.
8. If the account's plan asks for attribution, add "Voice by ElevenLabs" to the outro's small print.
9. Optional, same quota rule: one or two short ElevenLabs sound effects (a soft whoosh for the zoom into the browser, a light stamp for the grade badge). No music generation.

**Mixing**
Place each line at the start of its caption with Remotion `<Audio>`, mix the voice at about -16 LUFS, and make sure no line runs past its scene (lengthen the scene a little, or speed the clip by at most 5% with ffmpeg `atempo`, keeping the total ≤ 180 s). If `video/assets/music.mp3` exists, mix it at -26 LUFS under the voice with a 1 s fade in and 2 s fade out.

**Piper fallback**
If ElevenLabs is not reachable or the quota is too low, generate the same lines with Piper and mix them the same way. If Piper sounds robotic or will not install, ship captions only.

### 8. Render and check
- `npx remotion render ShillboardDemo out/shillboard-demo.mp4 --codec h264 --crf 18 --pixel-format yuv420p` (add `--browser-executable` if needed), then `ffmpeg -i … -c copy -movflags +faststart`.
- Write `out/shillboard-demo.srt` from the caption data.
- Export `out/thumbnail.png` (1280×720) from a frame between 0:20 and 0:28.
- Export six review stills (`out/still-1.png` … `still-6.png`): 0:02, 0:08, 0:14, 0:25, one from the caller page, and the outro.
- Checks (all must pass, fix and re-render if not):
  1. `ffprobe` duration ≤ 180.0 s.
  2. 1920×1080, 30 fps, h264, yuv420p.
  3. Every caption is on screen ≥ 1.8 s, ≤ 9 words a line, ≤ 2 lines.
  4. No frame-to-frame flashes: no more than 3 big brightness jumps in any 1 s window (sample frames with ffmpeg and compare mean luma).
  5. Look at all six stills yourself: text readable, nothing cut off, colors match the site, no purple, no placeholder text, no "lorem", no browser error page, no cookie banner.
  6. Root `npm run build` and `npm test` still pass.
- If `/mnt/project-files` exists, copy the MP4, SRT, thumbnail and stills to `/mnt/project-files/shillboard-video/`.

### 9. Finish
- `video/README.md`: what the folder is, how to rebuild in one command (`npm run build:video` that records and renders), and the fallbacks.
- Commit to `main` (no video files), push.
- Report: final duration, where the files are, which voice path you used (ElevenLabs, Piper or none) and how many ElevenLabs credits it used, what you could not do, and anything a human should look at before submitting.
