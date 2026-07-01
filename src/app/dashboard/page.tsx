import { redirect } from "next/navigation";
import { getCurrentOfficer } from "@/lib/officer";
import { createClient } from "@/lib/supabase/server";
import { Navbar } from "@/components/Navbar";
import { ClockControl } from "@/components/ClockControl";
import { clockIn, clockOut } from "@/app/dashboard/actions";
import { formatHM, logDuration, weeklyDutyMs } from "@/lib/duty";
import type { DutyLog } from "@/types/database";

export default async function DashboardPage() {
  const officer = await getCurrentOfficer();
  if (!officer) redirect("/");

  const supabase = await createClient();
  const { data: logs } = await supabase
    .from("duty_logs")
    .select("*")
    .eq("officer_id", officer.id)
    .order("clock_in", { ascending: false })
    .limit(20);

  const dutyLogs = (logs ?? []) as DutyLog[];
  const openLog = dutyLogs.find((l) => l.clock_out === null) ?? null;
  const weeklyMs = weeklyDutyMs(dutyLogs);

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar officer={officer} />
      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-8 px-6 py-10">
        <div className="grid gap-6 sm:grid-cols-2">
          <ClockControl
            onDuty={officer.on_duty}
            since={openLog?.clock_in ?? null}
            clockIn={clockIn}
            clockOut={clockOut}
          />
          <div className="flex flex-col justify-center rounded-2xl border border-white/10 bg-white/[0.03] p-8">
            <p className="text-sm text-slate-400">ساعات هذا الأسبوع</p>
            <p className="mt-2 text-3xl font-semibold text-white">
              {formatHM(weeklyMs)}
            </p>
          </div>
        </div>

        <section>
          <h2 className="mb-3 text-sm font-medium text-slate-400">
            سجل الدوام الأخير
          </h2>
          <div className="overflow-hidden rounded-2xl border border-white/10">
            <table className="w-full text-sm">
              <thead className="bg-white/5 text-slate-400">
                <tr>
                  <th className="px-4 py-3 text-right font-medium">دخول</th>
                  <th className="px-4 py-3 text-right font-medium">خروج</th>
                  <th className="px-4 py-3 text-right font-medium">المدة</th>
                </tr>
              </thead>
              <tbody>
                {dutyLogs.length === 0 && (
                  <tr>
                    <td colSpan={3} className="px-4 py-6 text-center text-slate-500">
                      لا يوجد سجل دوام بعد
                    </td>
                  </tr>
                )}
                {dutyLogs.map((log) => (
                  <tr key={log.id} className="border-t border-white/5">
                    <td className="px-4 py-3 text-slate-300">
                      {new Date(log.clock_in).toLocaleString("ar-SA")}
                    </td>
                    <td className="px-4 py-3 text-slate-300">
                      {log.clock_out
                        ? new Date(log.clock_out).toLocaleString("ar-SA")
                        : "على رأس العمل"}
                    </td>
                    <td className="px-4 py-3 text-slate-300">
                      {formatHM(logDuration(log))}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </div>
  );
}
