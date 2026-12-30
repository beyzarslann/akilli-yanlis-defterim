// Changes to a saved question. Gets the Supabase client as an argument, so the
// tests can run it without a real database. RLS limits every query to the
// signed-in user's own questions.
import type { SupabaseClient } from "@supabase/supabase-js";
import { z } from "zod";
import { QUESTION_STATUSES } from "./questions.ts";
import { markLearned, undoLearned } from "./review.ts";
import type { Database } from "./supabase/database.types";

type Client = SupabaseClient<Database>;

const statusSchema = z.enum(QUESTION_STATUSES);

/** "Öğrendim" and taking it back. Throws when the question was not changed. */
export async function setLearned(supabase: Client, id: string, learned: boolean, today: string) {
  // The new state depends on the stored one, never on what the browser shows.
  const { data, error } = await supabase
    .from("questions")
    .select("status, review_count, next_review_at")
    .eq("id", id)
    .single();
  if (error) throw error;

  const state = { ...data, status: statusSchema.parse(data.status) };
  const next = learned ? markLearned(state) : undoLearned(state, today);
  await update(supabase, id, next);
}

/** "Çözüm yanlış" and taking it back. Throws when the question was not changed. */
export async function setSolutionReported(supabase: Client, id: string, reported: boolean, now: Date) {
  await update(supabase, id, { solution_reported_at: reported ? now.toISOString() : null });
}

async function update(
  supabase: Client,
  id: string,
  values: Database["public"]["Tables"]["questions"]["Update"],
) {
  // single() fails when no row matched; a bare update would look successful.
  const { error } = await supabase.from("questions").update(values).eq("id", id).select("id").single();
  if (error) throw error;
}
