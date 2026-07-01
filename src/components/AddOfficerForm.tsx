"use client";

import { useRef, useState, useTransition } from "react";
import { addOfficer } from "@/app/admin/actions";
import type { Rank } from "@/types/database";

export function AddOfficerForm({ ranks }: { ranks: Rank[] }) {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const formRef = useRef<HTMLFormElement>(null);

  function handleSubmit(formData: FormData) {
    setError(null);
    const username = String(formData.get("discord_username") || "");
    const rankId = String(formData.get("rank_id") || "") || null;

    startTransition(async () => {
      try {
        await addOfficer(username, rankId);
        formRef.current?.reset();
      } catch (e) {
        setError(e instanceof Error ? e.message : "صار خطأ");
      }
    });
  }

  return (
    <form
      ref={formRef}
      action={handleSubmit}
      className="flex flex-col gap-3 rounded-2xl border border-white/10 bg-white/[0.03] p-6 sm:flex-row sm:items-end"
    >
      <div className="flex-1">
        <label className="mb-1 block text-xs text-slate-400">
          يوزر الديسكورد
        </label>
        <input
          name="discord_username"
          required
          placeholder="username"
          className="w-full rounded-lg border border-white/10 bg-[#0b0e17] px-3 py-2 text-sm text-slate-200 placeholder:text-slate-600"
        />
      </div>
      <div>
        <label className="mb-1 block text-xs text-slate-400">الرتبة</label>
        <select
          name="rank_id"
          className="w-full rounded-lg border border-white/10 bg-[#0b0e17] px-3 py-2 text-sm text-slate-200 sm:w-48"
        >
          <option value="">بدون رتبة</option>
          {ranks.map((r) => (
            <option key={r.id} value={r.id}>
              {r.name}
            </option>
          ))}
        </select>
      </div>
      <button
        type="submit"
        disabled={isPending}
        className="rounded-lg bg-blue-600 px-5 py-2 text-sm font-medium text-white transition hover:bg-blue-500 disabled:opacity-50"
      >
        {isPending ? "..." : "إضافة"}
      </button>
      {error && <p className="text-xs text-red-400 sm:mr-2">{error}</p>}
    </form>
  );
}
