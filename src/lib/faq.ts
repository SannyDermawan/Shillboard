export type FaqItem = { id?: string; q: string; a: string; link?: { href: string; label: string } };
export type FaqGroup = { title: string; items: FaqItem[] };

export const FAQ: FaqGroup[] = [
  {
    title: "The basics",
    items: [
      {
        id: "what",
        q: "What is Shillboard, in one sentence?",
        a: "A free report card for Solana Telegram channels that post token tips: we track every tip they post, check what the price did afterwards, and give each channel a grade from A to F.",
        link: { href: "/leaderboard", label: "See the grades" },
      },
      {
        id: "call",
        q: "What is a \"call\" and a \"caller\"?",
        a: "A call is a public Telegram post that shares a Solana token address, usually as a tip to buy it. The caller is the channel that posted it. A post with only a ticker and no address is ignored, and the same token posted again within 7 days counts once.",
      },
      {
        id: "who",
        q: "Who is this for?",
        a: "Anyone about to follow a Telegram tip. Before you buy what a channel posts, you can see how its last few dozen tips actually turned out, including the ones it stopped talking about.",
        link: { href: "/check", label: "Check a channel" },
      },
      {
        id: "free",
        q: "Is it free?",
        a: "Yes. The leaderboard, every channel and call page, the API and the verification page are free and need no account. A Pro plan with alerts is only a waitlist for now and takes no payment.",
      },
    ],
  },
  {
    title: "How grades work",
    items: [
      {
        id: "grade",
        q: "How is the A to F grade worked out?",
        a: "For each call we note the price in the first minute after the post, then again after 1 hour, 24 hours and 7 days. Over the last 30 days we combine three things into a score from 0 to 100: how the channel's typical 24-hour result ranks against other channels (40%), how many calls were in profit after 7 days (30%), and how many tokens were still alive (30%). 80 or more is an A, 65 a B, 50 a C, 35 a D, and anything lower an F.",
        link: { href: "/methodology", label: "Try the grade calculator" },
      },
      {
        id: "median",
        q: "Why use the median and not the average?",
        a: "One lucky 50x call would push an average way up and hide twenty losers. The median is the middle result, so it shows what a typical follower actually got.",
      },
      {
        id: "dead",
        q: "What is a \"dead\" token?",
        a: "A token that has basically stopped trading 7 days after the call: under $10K of money in its trading pool, or under $1K traded in the last 48 hours. In practice you usually can't sell it at any sensible price.",
      },
      {
        id: "why-dead",
        q: "Why do dead tokens count against a channel?",
        a: "Because followers lost that money. Many trackers quietly drop tokens that disappear, which makes everyone look better than they are. We keep them, so a channel can't hide its worst tips.",
      },
      {
        id: "no-grade",
        q: "Why does a channel have no grade?",
        a: "A grade needs at least 20 calls in the last 30 days whose 7-day window has finished. With fewer, one good or bad week would decide everything, so we show the calls but no grade.",
      },
      {
        id: "pay",
        q: "Can a channel pay to change its grade?",
        a: "No. Grades come only from public prices and fixed, open code. Planned paid extras such as alerts or a verified ownership badge never touch the grade. If a channel thinks a call was read wrongly, it can open a public correction with the post link, and fixes apply to everyone.",
        link: { href: "/for-channels", label: "For channel owners" },
      },
      {
        id: "advice",
        q: "Is a high grade a reason to buy?",
        a: "No. A grade describes past results, not future ones, and it is not financial advice. Even an A channel loses on many calls. Use it to spot channels with a poor record, not to pick tokens.",
      },
    ],
  },
  {
    title: "Data and trust",
    items: [
      {
        id: "data",
        q: "Where does the data come from?",
        a: "Posts come from the public web preview of each Telegram channel. Prices, pools, trades and holder counts come from CoinGecko's on-chain API (GeckoTerminal). Everything refreshes twice a day.",
      },
      {
        id: "solana",
        q: "What does the Solana record prove?",
        a: "After each refresh we turn every grade into one short fingerprint and write it into a public Solana transaction that nobody can edit. On the Verify page your browser rebuilds the fingerprint from the grades on the site. If they match, the grades are exactly the ones published that day.",
        link: { href: "/verify", label: "Verify it yourself" },
      },
      {
        id: "check",
        q: "How do I check a channel that isn't listed?",
        a: "Paste its public t.me link on the Check a channel page. It opens a short form on GitHub, and a bot posts the grade in about 15 minutes. Private groups and invite links can't be read.",
        link: { href: "/check", label: "Check a channel" },
      },
      {
        id: "wrong",
        q: "I think a call is wrong. What can I do?",
        a: "Open a correction with the link to the Telegram post and what you think is off. Corrections are public, and any fix is applied in the next refresh.",
        link: { href: "https://github.com/SannyDermawan/Shillboard/issues/new?template=correction.yml", label: "Request a correction" },
      },
    ],
  },
];

export const FAQ_TOP_IDS = ["what", "call", "grade", "dead", "solana", "pay"];
export const faqById = (id: string) => FAQ.flatMap((g) => g.items).find((i) => i.id === id);
