"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export async function clockIn() {
  const supabase = await createClient();
  const { error } = await supabase.rpc("clock_in_officer");
  if (error) throw new Error(error.message);
  revalidatePath("/dashboard");
  revalidatePath("/admin");
}

export async function clockOut() {
  const supabase = await createClient();
  const { error } = await supabase.rpc("clock_out_officer");
  if (error) throw new Error(error.message);
  revalidatePath("/dashboard");
  revalidatePath("/admin");
}
