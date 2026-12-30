// Server side of saving a question. Gets the Supabase client as an argument,
// so the tests can run it without a real database.
import type { SupabaseClient } from "@supabase/supabase-js";
import { z } from "zod";
import { solutionSchema } from "../ai/analysis.ts";
import { MISTAKE_TYPES, questionImagePath } from "../questions.ts";
import { initialReview } from "../review.ts";
import type { Database } from "../supabase/database.types";

// The browser sends this, so everything is checked again here. That includes
// the AI answer: it went through the browser on its way back to us.
export const questionInputSchema = z.object({
  id: z.string().regex(/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/), // same rule as Storage
  topic_id: z.string().min(1),
  mistake_type: z.enum(MISTAKE_TYPES),
  note: z.string().trim().max(2000),
  analysis: z
    .object({ confidence: z.number().min(0).max(1), solution: solutionSchema })
    .nullable(), // null: the AI failed and the student filled in the form
});
export type QuestionInput = z.infer<typeof questionInputSchema>;

const DUPLICATE_KEY = "23505";

/**
 * Inserts the row for a photo that is already in Storage. Safe to repeat with
 * the same id: a retry updates the row instead of adding a second question.
 */
export async function insertQuestion(
  supabase: SupabaseClient<Database>,
  userId: string,
  input: QuestionInput,
  today: string,
): Promise<{ ok: true } | { ok: false; cause: unknown }> {
  const imagePath = questionImagePath(userId, input.id);
  const details = {
    topic_id: input.topic_id,
    mistake_type: input.mistake_type,
    note: input.note || null, // the DB rejects empty notes
    ai_solution: input.analysis?.solution ?? null,
    ai_confidence: input.analysis?.confidence ?? null,
  };

  const { error, status } = await supabase.from("questions").insert({
    ...details,
    id: input.id,
    image_path: imagePath,
    next_review_at: initialReview(today).next_review_at,
  });
  if (!error) return { ok: true };

  // An earlier try was saved, only its answer got lost. The student may have
  // changed the form since then.
  if (error.code === DUPLICATE_KEY) {
    const retry = await supabase.from("questions").update(details).eq("id", input.id);
    return retry.error ? { ok: false, cause: retry.error } : { ok: true };
  }

  // 4xx: the DB said no, so the photo belongs to nothing. After a network
  // error (status 0) or a 5xx the row may exist, so the photo must stay.
  if (status >= 400 && status < 500) {
    const { error: removeError } = await supabase.storage.from("questions").remove([imagePath]);
    if (removeError) console.error("insertQuestion: photo not removed", removeError);
  }
  return { ok: false, cause: error };
}
