"use client";

import { useState, useTransition } from "react";
import { RankBadge } from "@/components/RankBadge";
import {
  updateOfficerRank,
  setOfficerAdmin,
  removeOfficer,
} from "@/app/admin/actions";
import type { OfficerWithRank, Rank } from "@/types/database";

function formatHM(ms: number) {
  const totalMinutes = Math.max(0, Math.round(ms / 60000));
  const h = Math.floor(totalMinutes / 60);
  const m = totalMinutes % 60;
  return `${h} س ${m} د`;
}

export function RosterTable({
  officers,
  ranks,
  hours,
  currentOfficerId,
}: {
  officers: OfficerWithRank[];
  ranks: Rank[];
  hours: Record<string, { week: number; month: number }>;
  currentOfficerId: string;
}) {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function run(fn: () => Promise<void>) {
    setError(null);
    startTransition(async () => {
      try {
        await fn();
      } catch (e) {
        setError(e instanceof Error ? e.message : "صار خطأ");
      }
    });
  }

  return (
    <div>
      {error && (
        <p className="mb-3 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-2 text-sm text-red-300">
          {error}
        </p>
      )}
      <div className="overflow-x-auto rounded-2xl border border-white/10">
        <table className="w-full min-w-[720px] text-sm">
          <thead className="bg-white/5 text-slate-400">
            <tr>
              <th className="px-4 py-3 text-right font-medium">الضابط</th>
              <th className="px-4 py-3 text-right font-medium">الحالة</th>
              <th className="px-4 py-3 text-right font-medium">الرتبة</th>
              <th className="px-4 py-3 text-right font-medium">ساعات الأسبوع</th>
              <th className="px-4 py-3 text-right font-medium">ساعات الشهر</th>
              <th className="px-4 py-3 text-right font-medium">إدارة</th>
              <th className="px-4 py-3 text-right font-medium" />
            </tr>
          </thead>
          <tbody>
            {officers.map((officer) => {
              const h = hours[officer.id] ?? { week: 0, month: 0 };
              return (
                <tr key={officer.id} className="border-t border-white/5">
                  <td className="px-4 py-3">
                    <div className="font-medium text-white">
                      {officer.display_name || officer.discord_username}
                    </div>
                    <div className="text-xs text-slate-500">
                      @{officer.discord_username}
                      {!officer.account_linked && " (لم يسجل دخول بعد)"}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-flex items-center gap-1.5 text-xs ${
                        officer.on_duty ? "text-emerald-400" : "text-slate-500"
                      }`}
                    >
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${
                          officer.on_duty ? "bg-emerald-400" : "bg-slate-600"
                        }`}
                      />
                      {officer.on_duty ? "على رأس العمل" : "خارج الدوام"}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <select
                      disabled={isPending}
                      value={officer.rank_id ?? ""}
                      onChange={(e) =>
                        run(() =>
                          updateOfficerRank(officer.id, e.target.value || null)
                        )
                      }
                      className="rounded-lg border border-white/10 bg-[#0b0e17] px-2 py-1 text-slate-200"
                    >
                      <option value="">بدون رتبة</option>
                      {ranks.map((r) => (
                        <option key={r.id} value={r.id}>
                          {r.name}
                        </option>
                      ))}
                    </select>
                    <div className="mt-1">
                      <RankBadge rank={officer.rank} />
                    </div>
                  </td>
                  <td className="px-4 py-3 text-slate-300">
                    {formatHM(h.week)}
                  </td>
                  <td className="px-4 py-3 text-slate-300">
                    {formatHM(h.month)}
                  </td>
                  <td className="px-4 py-3">
                    <label className="flex items-center gap-2 text-xs text-slate-400">
                      <input
                        type="checkbox"
                        disabled={isPending || officer.id === currentOfficerId}
                        checked={officer.is_admin}
                        onChange={(e) =>
                          run(() => setOfficerAdmin(officer.id, e.target.checked))
                        }
                      />
                      إدارة
                    </label>
                  </td>
                  <td className="px-4 py-3">
                    <button
                      disabled={isPending || officer.id === currentOfficerId}
                      onClick={() => {
                        if (confirm(`تأكيد حذف ${officer.discord_username}؟`)) {
                          run(() => removeOfficer(officer.id));
                        }
                      }}
                      className="rounded-lg border border-red-500/30 px-2 py-1 text-xs text-red-300 transition hover:bg-red-500/10 disabled:opacity-40"
                    >
                      حذف
                    </button>
                  </td>
                </tr>
              );
            })}
            {officers.length === 0 && (
              <tr>
                <td colSpan={7} className="px-4 py-6 text-center text-slate-500">
                  لا يوجد ضباط بعد
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
