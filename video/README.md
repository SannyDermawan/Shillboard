# Shillboard demo video

Source of the 2:55 demo video: the live site recorded by a script, and everything else drawn in [Remotion](https://www.remotion.dev). The spec is [`docs/video/PRD.md`](../docs/video/PRD.md), the scene list is [`PLAN.md`](PLAN.md).

```bash
cd video
npm install
npx playwright install chromium
npm run build:video     # read data, record the site, render, check
```

Results land in `out/` (not in git): the MP4, an SRT, a thumbnail and six stills. Single steps: `npm run record -- caller verify` re-records two scenes, `npm run render` and `npm run check` do what they say, `npm run studio` opens the Remotion editor.

- **Numbers** come from `data/public` when the video is built. Nothing is typed by hand.
- **The recorder never submits anything.** It blocks every POST request.
- **Voice** is optional: put `line-01.mp3`, `line-02.mp3`, ... (one per caption in `src/timeline.ts`) in `.cache/voice/`, then `npm run voice && npm run render`. Without them the video is captions only.
- **Music** is optional: `assets/music.mp3`, only a track you have the rights to.

If something is blocked: `SITE_URL=http://localhost:3100` records a local build (`npm run build && npx next start -p 3100` in the repo root), and `CHROME=/path/to/chrome` makes Remotion use that browser.
