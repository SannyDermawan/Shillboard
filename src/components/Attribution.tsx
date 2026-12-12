/** Required data attribution, shown next to every page that displays market data. */
export function Attribution({ className = "" }: { className?: string }) {
  return (
    <p className={`text-[12px] leading-relaxed text-fg-3 ${className}`}>
      Data provided by{" "}
      <a href="https://www.coingecko.com/en/api" target="_blank" rel="noreferrer" className="text-fg-2 underline decoration-border-strong underline-offset-2 hover:text-fg">
        CoinGecko
      </a>
      . On-chain data provided by{" "}
      <a href="https://www.geckoterminal.com" target="_blank" rel="noreferrer" className="text-fg-2 underline decoration-border-strong underline-offset-2 hover:text-fg">
        GeckoTerminal
      </a>
      . Calls are read from public Telegram channels. Past performance, not financial advice.
    </p>
  );
}
