/** The whole video in seconds: scenes, captions and what the voice says. Plain data, shared with the scripts. */
export const FPS = 30;
export const TOTAL = 175;

export const SCENES = [
  { id: "landing", start: 30, end: 45, label: "Look up" },
  { id: "leaderboard", start: 45, end: 65, label: "Leaderboard" },
  { id: "caller", start: 65, end: 100, label: "Report card" },
  { id: "call", start: 100, end: 118, label: "One call" },
  { id: "compare", start: 118, end: 132, label: "Compare" },
  { id: "check", start: 132, end: 141, label: "Check a channel" },
  { id: "status", start: 141, end: 150, label: "Check a channel" },
  { id: "verify", start: 150, end: 165, label: "Proof on Solana" },
  { id: "api", start: 165, end: 170, label: "Open API" },
] as const;

/** `say` is only set when the voice should read something other than the caption. */
export interface Caption { from: number; to: number; text: string; say?: string }
export const CAPTIONS: Caption[] = [
  { from: 0.2, to: 3.9, text: "Telegram callers post Solana tokens all day, every day." },
  { from: 4.2, to: 9.7, text: "Winners get screenshotted. The rest quietly die." },
  { from: 10.2, to: 17.6, text: "Nobody keeps score. So we did." },
  { from: 18.4, to: 27.4, text: "Shillboard: a report card\nfor every caller, A to F.", say: "Shillboard. A report card for every caller, A to F. Priced by CoinGecko, dead tokens included, anchored on Solana." },
  { from: 31, to: 44.4, text: "Look up any caller in seconds." },
  { from: 45.6, to: 52.8, text: "Every channel ranked by what its calls really did." },
  { from: 53.2, to: 57.4, text: "Sort by how many tokens died." },
  { from: 57.8, to: 64.4, text: "Or filter by grade." },
  { from: 65.8, to: 70.8, text: "Each report starts in plain words." },
  { from: 71.1, to: 74.4, text: "One grade for the last 30 days." },
  { from: 74.7, to: 80, text: "Three numbers make the grade." },
  { from: 81.6, to: 85.6, text: "Up, down or died: all counted." },
  { from: 87, to: 91.2, text: "Wins and losses, side by side." },
  { from: 92.4, to: 98.6, text: "Every call is listed. Losers too." },
  { from: 100.7, to: 104.7, text: "Each call links to its chart." },
  { from: 105, to: 108.3, text: "Checked at 1 hour, 24 hours and 7 days." },
  { from: 109.5, to: 112.8, text: "Here is the original public message." },
  { from: 114.2, to: 117.7, text: "And the exact CoinGecko requests behind it." },
  { from: 119, to: 131.2, text: "Compare channels before you follow one." },
  { from: 132.7, to: 140.7, text: "Paste any public channel." },
  { from: 141.4, to: 149.4, text: "Get a grade, no account." },
  { from: 150.9, to: 155, text: "Every leaderboard is hashed and written to Solana." },
  { from: 156.2, to: 164.4, text: "Recompute it in your browser. It matches." },
  { from: 165.4, to: 169.6, text: "Free JSON API. Open methodology." },
  { from: 170.6, to: 174.9, text: "Shillboard. Know who's calling." },
];
