import { redirect } from "next/navigation";
import { getCurrentOfficer } from "@/lib/officer";
import { createClient } from "@/lib/supabase/server";
import { Navbar } from "@/components/Navbar";
import { AddOfficerForm } from "@/components/AddOfficerForm";
import { RosterTable } from "@/components/RosterTable";
import { RankManager } from "@/components/RankManager";
import { monthAgoIso, officerHours } from "@/lib/duty";
import type { OfficerWithRank, Rank } from "@/types/database";

export default async function AdminPage() {
  const officer = await getCurrentOfficer();
  if (!officer) redirect("/");
  if (!officer.is_admin) redirect("/dashboard");

  const supabase = await createClient();

  const [{ data: ranksData }, { data: officersData }] = await Promise.all([
    supabase.from("ranks").select("*").order("level", { ascending: false }),
    supabase.from("officers").select("*, rank:ranks(*)"),
  ]);

  const ranks = (ranksData ?? []) as Rank[];
  const officers = ((officersData ?? []) as unknown as OfficerWithRank[]).sort(
    (a, b) =>
      (b.rank?.level ?? -1) - (a.rank?.level ?? -1) ||
      a.discord_username.localeCompare(b.discord_username)
  );

  const officerIds = officers.map((o) => o.id);
  const { data: logsData } =
    officerIds.length > 0
      ? await supabase
          .from("duty_logs")
          .select("officer_id, clock_in, clock_out")
          .in("officer_id", officerIds)
          .gte("clock_in", monthAgoIso())
      : { data: [] };

  const hours = officerHours(logsData ?? []);

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar officer={officer} />
      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-8 px-6 py-10">
        <div>
          <h1 className="text-xl font-semibold text-white">لوحة الإدارة</h1>
          <p className="text-sm text-slate-500">
            إدارة الضباط، الرتب، وساعات الدوام
          </p>
        </div>

        <AddOfficerForm ranks={ranks} />

        <RosterTable
          officers={officers}
          ranks={ranks}
          hours={hours}
          currentOfficerId={officer.id}
        />

        <RankManager ranks={ranks} />
      </main>
    </div>
  );
}
