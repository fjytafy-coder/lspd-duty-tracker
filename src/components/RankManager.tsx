"use client";

import { useRef, useState, useTransition } from "react";
import { createRank, updateRank, deleteRank } from "@/app/admin/actions";
import type { Rank } from "@/types/database";

export function RankManager({ ranks }: { ranks: Rank[] }) {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const formRef = useRef<HTMLFormElement>(null);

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

  function handleCreate(formData: FormData) {
    const name = String(formData.get("name") || "");
    const level = Number(formData.get("level") || 0);
    const color = String(formData.get("color") || "#3b82f6");
    run(async () => {
      await createRank(name, level, color);
      formRef.current?.reset();
    });
  }

  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-6">
      <h3 className="mb-4 text-sm font-medium text-slate-400">
        الرتب — الأعلى بالأعلى
      </h3>

      {error && (
        <p className="mb-3 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-2 text-sm text-red-300">
          {error}
        </p>
      )}

      <div className="flex flex-col gap-2">
        {ranks.map((rank) => (
          <div
            key={rank.id}
            className="flex flex-wrap items-center gap-2 rounded-lg border border-white/5 bg-black/20 px-3 py-2"
          >
            <input
              type="color"
              defaultValue={rank.color}
              disabled={isPending}
              onBlur={(e) => {
                if (e.target.value !== rank.color) {
                  run(() => updateRank(rank.id, { color: e.target.value }));
                }
              }}
              className="h-8 w-8 cursor-pointer rounded border border-white/10 bg-transparent"
            />
            <input
              defaultValue={rank.name}
              disabled={isPending}
              onBlur={(e) => {
                if (e.target.value.trim() && e.target.value !== rank.name) {
                  run(() => updateRank(rank.id, { name: e.target.value.trim() }));
                }
              }}
              className="min-w-0 flex-1 rounded-lg border border-white/10 bg-[#0b0e17] px-2 py-1 text-sm text-slate-200"
            />
            <input
              type="number"
              defaultValue={rank.level}
              disabled={isPending}
              onBlur={(e) => {
                const v = Number(e.target.value);
                if (!Number.isNaN(v) && v !== rank.level) {
                  run(() => updateRank(rank.id, { level: v }));
                }
              }}
              className="w-20 rounded-lg border border-white/10 bg-[#0b0e17] px-2 py-1 text-sm text-slate-200"
              title="المستوى (أعلى رقم = أعلى رتبة)"
            />
            <button
              disabled={isPending}
              onClick={() => {
                if (confirm(`حذف رتبة ${rank.name}؟`)) {
                  run(() => deleteRank(rank.id));
                }
              }}
              className="rounded-lg border border-red-500/30 px-2 py-1 text-xs text-red-300 transition hover:bg-red-500/10 disabled:opacity-40"
            >
              حذف
            </button>
          </div>
        ))}
      </div>

      <form
        ref={formRef}
        action={handleCreate}
        className="mt-4 flex flex-wrap items-center gap-2 border-t border-white/5 pt-4"
      >
        <input
          type="color"
          name="color"
          defaultValue="#3b82f6"
          className="h-8 w-8 cursor-pointer rounded border border-white/10 bg-transparent"
        />
        <input
          name="name"
          required
          placeholder="اسم الرتبة"
          className="min-w-0 flex-1 rounded-lg border border-white/10 bg-[#0b0e17] px-2 py-1 text-sm text-slate-200 placeholder:text-slate-600"
        />
        <input
          name="level"
          type="number"
          required
          placeholder="المستوى"
          className="w-24 rounded-lg border border-white/10 bg-[#0b0e17] px-2 py-1 text-sm text-slate-200 placeholder:text-slate-600"
        />
        <button
          type="submit"
          disabled={isPending}
          className="rounded-lg bg-blue-600 px-4 py-1.5 text-sm font-medium text-white transition hover:bg-blue-500 disabled:opacity-50"
        >
          إضافة رتبة
        </button>
      </form>
    </div>
  );
}
