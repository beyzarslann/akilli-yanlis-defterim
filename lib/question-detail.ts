// Reads one question for its page. Gets the Supabase client as an argument,
// so the tests can run it without a real database.
import type { SupabaseClient } from "@supabase/supabase-js";
import { z } from "zod";
import { solutionSchema } from "./ai/analysis.ts";
import { isQuestionId, MISTAKE_TYPES, QUESTION_STATUSES } from "./questions.ts";
import type { Database } from "./supabase/database.types";

/** Seconds a photo link works. Long enough to study one question. */
const PHOTO_URL_TTL = 60 * 60;

// The generated types only know `string` and `Json` for these columns.
const rowSchema = z.object({
  mistake_type: z.enum(MISTAKE_TYPES),
  status: z.enum(QUESTION_STATUSES),
  // An unreadable solution should not hide the photo and the note.
  ai_solution: solutionSchema.nullable().catch(null),
});

/**
 * Returns null when there is no such question. RLS hides other users' rows,
 * so "not yours" and "does not exist" look the same. Throws on DB errors.
 */
export async function getQuestion(supabase: SupabaseClient<Database>, id: string) {
  if (!isQuestionId(id)) return null; // Postgres would reject it with an error

  const { data, error } = await supabase
    .from("questions")
    .select(
      "note, mistake_type, status, review_count, next_review_at, ai_solution, solution_reported_at, image_path, topics(id, name, subjects(id, name, section))",
    )
    .eq("id", id)
    .maybeSingle();
  if (error) throw new Error(`Soru okunamadı: ${error.message}`, { cause: error });
  if (!data) return null;

  // The bucket is private: the browser gets a link that expires.
  const { data: photo, error: photoError } = await supabase.storage
    .from("questions")
    .createSignedUrl(data.image_path, PHOTO_URL_TTL);
  if (photoError) console.error("getQuestion: no photo link", photoError);

  return { ...data, ...rowSchema.parse(data), photoUrl: photo?.signedUrl ?? null };
}
