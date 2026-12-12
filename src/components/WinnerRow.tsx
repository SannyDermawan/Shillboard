/** FotMob-style comparison row: the better value sits in a filled pill. */
export function WinnerRow({
  label,
  left,
  right,
  leftBetter,
}: {
  label: string;
  left: string;
  right: string;
  leftBetter: boolean | null;
}) {
  const pill = "rounded-full px-2.5 py-0.5 font-semibold";
  return (
    <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3 py-2">
      <span className="justify-self-start">
        <span className={`num text-[14px] ${leftBetter ? `${pill} bg-accent text-bg` : "text-fg"}`}>{left}</span>
      </span>
      <span className="text-center text-[13px] text-fg-2">{label}</span>
      <span className="justify-self-end">
        <span className={`num text-[14px] ${leftBetter === false ? `${pill} bg-surface-3 text-fg shadow-[inset_0_0_0_1px_#343A44]` : "text-fg-2"}`}>{right}</span>
      </span>
    </div>
  );
}
