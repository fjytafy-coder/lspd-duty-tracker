"use client";

import { useState, useTransition } from "react";
import { LiveTimer } from "@/components/LiveTimer";

export function ClockControl({
  onDuty,
  since,
  clockIn,
  clockOut,
}: {
  onDuty: boolean;
  since: string | null;
  clockIn: () => Promise<void>;
  clockOut: () => Promise<void>;
}) {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function handleClick() {
    setError(null);
    startTransition(async () => {
      try {
        await (onDuty ? clockOut() : clockIn());
      } catch (e) {
        setError(e instanceof Error ? e.message : "صار خطأ");
      }
    });
  }

  return (
    <div className="flex flex-col items-center gap-4 rounded-2xl border border-white/10 bg-white/[0.03] p-8 text-center">
      <span
        className={`h-3 w-3 rounded-full ${
          onDuty ? "bg-emerald-400 shadow-[0_0_12px_2px_rgba(52,211,153,0.6)]" : "bg-slate-600"
        }`}
      />
      <p className="text-sm text-slate-400">
        {onDuty ? "على رأس العمل منذ" : "خارج الدوام"}
      </p>
      {onDuty && since && (
        <p className="text-3xl font-semibold text-white">
          <LiveTimer since={since} />
        </p>
      )}
      <button
        onClick={handleClick}
        disabled={isPending}
        className={`mt-2 w-full rounded-xl px-6 py-3 font-medium transition active:scale-[0.98] disabled:opacity-50 ${
          onDuty
            ? "bg-red-600 text-white hover:bg-red-500"
            : "bg-emerald-600 text-white hover:bg-emerald-500"
        }`}
      >
        {isPending ? "..." : onDuty ? "إنهاء الدوام" : "بدء الدوام"}
      </button>
      {error && <p className="text-xs text-red-400">{error}</p>}
    </div>
  );
}
