import type { Rank } from "@/types/database";

export function RankBadge({ rank }: { rank: Rank | null }) {
  if (!rank) {
    return (
      <span className="inline-flex items-center rounded-full border border-slate-600 px-3 py-1 text-xs font-medium text-slate-400">
        بدون رتبة
      </span>
    );
  }

  return (
    <span
      className="inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold"
      style={{
        borderColor: `${rank.color}55`,
        backgroundColor: `${rank.color}1a`,
        color: rank.color,
      }}
    >
      {rank.name}
    </span>
  );
}
