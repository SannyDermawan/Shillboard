import "server-only";

/** Read-only JSON with open CORS. Every endpoint is generated at build time from data/public. */
export function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body, null, 2), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "access-control-allow-origin": "*",
      "cache-control": "public, max-age=300, s-maxage=3600",
      "x-data-attribution": "Data provided by CoinGecko (https://www.coingecko.com/en/api)",
    },
  });
}

export const ATTRIBUTION = {
  attribution: "Data provided by CoinGecko (https://www.coingecko.com/en/api). On-chain data provided by GeckoTerminal (https://www.geckoterminal.com).",
  disclaimer: "Past performance, not financial advice.",
};
