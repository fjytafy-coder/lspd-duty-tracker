import type { DutyLog } from "@/types/database";

export function formatHM(ms: number) {
  const totalMinutes = Math.max(0, Math.round(ms / 60000));
  const h = Math.floor(totalMinutes / 60);
  const m = totalMinutes % 60;
  return `${h} س ${m} د`;
}

export function logDuration(log: Pick<DutyLog, "clock_in" | "clock_out">) {
  const start = new Date(log.clock_in).getTime();
  const end = log.clock_out ? new Date(log.clock_out).getTime() : Date.now();
  return end - start;
}

export function weeklyDutyMs(logs: DutyLog[]) {
  const weekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
  return logs.reduce((sum, log) => {
    if (new Date(log.clock_in).getTime() < weekAgo) return sum;
    return sum + logDuration(log);
  }, 0);
}

export function monthAgoIso() {
  return new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString();
}

export function officerHours(
  logs: Pick<DutyLog, "officer_id" | "clock_in" | "clock_out">[]
) {
  const weekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
  const hours: Record<string, { week: number; month: number }> = {};

  for (const log of logs) {
    const duration = logDuration(log);
    const entry = hours[log.officer_id] ?? { week: 0, month: 0 };
    entry.month += duration;
    if (new Date(log.clock_in).getTime() >= weekAgo) entry.week += duration;
    hours[log.officer_id] = entry;
  }

  return hours;
}
