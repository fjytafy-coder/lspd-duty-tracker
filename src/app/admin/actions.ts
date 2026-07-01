"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getCurrentOfficer } from "@/lib/officer";

async function requireAdmin() {
  const officer = await getCurrentOfficer();
  if (!officer?.is_admin) {
    throw new Error("غير مصرح لك بهذا الإجراء");
  }
  return officer;
}

export async function addOfficer(discordUsername: string, rankId: string | null) {
  await requireAdmin();
  const username = discordUsername.trim();
  if (!username) throw new Error("اكتب يوزر الديسكورد");

  const supabase = await createClient();

  const { data: rows } = await supabase.from("officers").select("*");

  const existing = (rows ?? []).find(
    (r) => r.discord_username.toLowerCase() === username.toLowerCase()
  );

  if (existing) {
    const { error } = await supabase
      .from("officers")
      .update({ rank_id: rankId })
      .eq("id", existing.id);
    if (error) throw new Error(error.message);
  } else {
    const { error } = await supabase
      .from("officers")
      .insert({ discord_username: username, rank_id: rankId, account_linked: false });
    if (error) throw new Error(error.message);
  }

  revalidatePath("/admin");
}

export async function updateOfficerRank(officerId: string, rankId: string | null) {
  await requireAdmin();
  const supabase = await createClient();
  const { error } = await supabase
    .from("officers")
    .update({ rank_id: rankId })
    .eq("id", officerId);
  if (error) throw new Error(error.message);
  revalidatePath("/admin");
}

export async function setOfficerAdmin(officerId: string, isAdmin: boolean) {
  const admin = await requireAdmin();
  if (officerId === admin.id && !isAdmin) {
    throw new Error("ما تقدر تشيل صلاحية الإدارة عن نفسك");
  }
  const supabase = await createClient();
  const { error } = await supabase
    .from("officers")
    .update({ is_admin: isAdmin })
    .eq("id", officerId);
  if (error) throw new Error(error.message);
  revalidatePath("/admin");
}

export async function removeOfficer(officerId: string) {
  const admin = await requireAdmin();
  if (officerId === admin.id) {
    throw new Error("ما تقدر تحذف نفسك");
  }
  const supabase = await createClient();
  const { error } = await supabase.from("officers").delete().eq("id", officerId);
  if (error) throw new Error(error.message);
  revalidatePath("/admin");
}

export async function createRank(name: string, level: number, color: string) {
  await requireAdmin();
  if (!name.trim()) throw new Error("اكتب اسم الرتبة");
  const supabase = await createClient();
  const { error } = await supabase
    .from("ranks")
    .insert({ name: name.trim(), level, color });
  if (error) throw new Error(error.message);
  revalidatePath("/admin");
}

export async function updateRank(
  rankId: string,
  fields: { name?: string; level?: number; color?: string }
) {
  await requireAdmin();
  const supabase = await createClient();
  const { error } = await supabase.from("ranks").update(fields).eq("id", rankId);
  if (error) throw new Error(error.message);
  revalidatePath("/admin");
}

export async function deleteRank(rankId: string) {
  await requireAdmin();
  const supabase = await createClient();
  const { error } = await supabase.from("ranks").delete().eq("id", rankId);
  if (error) throw new Error(error.message);
  revalidatePath("/admin");
}
