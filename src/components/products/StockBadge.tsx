export function StockBadge({ out, low }: { out: boolean; low: boolean }) {
  if (out) {
    return (
      <span className="inline-flex whitespace-nowrap rounded-full bg-[#9f1239] px-2 py-0.5 text-xs font-medium text-[#fff8f8]">
        Rupture
      </span>
    );
  }
  if (low) {
    return (
      <span className="inline-flex whitespace-nowrap rounded-full bg-[#8a4b08] px-2 py-0.5 text-xs font-medium text-[#fff8ef]">
        Sous le seuil
      </span>
    );
  }
  return null;
}
