import { createClient } from "@/lib/supabase/server";
import type { OfficerWithRank } from "@/types/database";

export async function getCurrentOfficer(): Promise<OfficerWithRank | null> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return null;

  const { data } = await supabase
    .from("officers")
    .select("*, rank:ranks(*)")
    .eq("user_id", user.id)
    .maybeSingle();

  return (data as unknown as OfficerWithRank) ?? null;
}
