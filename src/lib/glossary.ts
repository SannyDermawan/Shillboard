/** Plain-language definitions for every word a newcomer might trip on. Used by <Term> tooltips, the glossary grid and the FAQ. */
export const GLOSSARY = {
  call: { term: "Call", def: "A public Telegram post that shares a Solana token address, usually as a tip to buy it. Ticker-only posts don't count." },
  caller: { term: "Caller", def: "The Telegram channel that posts calls. Shillboard grades the channel, not any single person." },
  grade: { term: "Grade", def: "A to F report card for a caller, from how its calls did over the last 30 days. A is the best, F the worst." },
  score: { term: "Score", def: "A number from 0 to 100 behind the grade. A is 80 or more, B 65, C 50, D 35, and below that is F." },
  entry: { term: "Entry price", def: "The token's price in the first full minute after the post. Every return is measured from here." },
  median: { term: "Median", def: "The middle value when all results are lined up. Unlike an average, one lucky 50x call can't hide many losers." },
  median24h: { term: "Median 24h", def: "The typical result one day after a call. −40% means half the calls lost at least 40% within a day." },
  up7d: { term: "Up after 7d", def: "Share of calls whose price was higher a week later than at entry. 30% means 3 calls in 10 were in profit." },
  winRate: { term: "Win rate", def: "Share of calls that were in profit at that point in time (1 hour, 24 hours or 7 days after the post)." },
  dead: { term: "Dead token", def: "A token that has basically stopped trading by day 7: under $10K of liquidity, or under $1K traded in 48 hours. You usually can't sell it." },
  died: { term: "Died", def: "Share of a caller's tokens that were dead 7 days after the call. Lower is better." },
  liquidity: { term: "Liquidity", def: "Money sitting in the trading pool. Low liquidity means even a small sale moves the price a lot." },
  percentile: { term: "Percentile", def: "Where a caller ranks against the others. 80th percentile means better than 80% of graded callers." },
  scored: { term: "Scored calls", def: "Calls whose 7-day window has finished, so all three prices are known. A grade needs at least 20 in 30 days." },
  community: { term: "Community-submitted", def: "A channel someone added with Check a channel. It gets a grade but is kept apart from the curated ranking." },
  merkle: { term: "Merkle root", def: "One short fingerprint made from every grade. Change any single grade and the fingerprint changes completely." },
  memo: { term: "Solana memo", def: "A tiny public note stored in a Solana transaction. Once written, nobody can edit or delete it, including us." },
  devnet: { term: "Devnet", def: "Solana's public test network. It costs nothing, but records are just as public and permanent as on the main network." },
  buyLift: { term: "Buying after the post", def: "Dollar volume of buys in the 30 minutes after a call compared with the 30 minutes before. Shows whether followers piled in." },
  holders: { term: "Holders", def: "Number of wallets that own the token. A falling count a week later means people sold and left." },
} as const;

export type GlossaryKey = keyof typeof GLOSSARY;
