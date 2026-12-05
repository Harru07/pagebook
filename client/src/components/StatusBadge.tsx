const STYLES: Record<string, string> = {
  pending: "bg-acid-yellow text-ink",
  confirmed: "bg-electric-blue text-chalk",
  processing: "bg-electric-blue text-chalk",
  shipped: "bg-dirty-pink text-ink",
  delivered: "bg-neon-green text-ink",
  cancelled: "bg-ink text-chalk",
};

// A small coloured label for an order's status, for example "PENDING".
export default function StatusBadge({ status }: { status: string | null }) {
  const value = status ?? "unknown";
  return (
    <span
      className={`inline-block border-[3px] border-ink px-2.5 py-0.5 font-mono text-xs font-bold uppercase tracking-wider ${
        STYLES[value] ?? "bg-bone text-ink"
      }`}
    >
      {value}
    </span>
  );
}
