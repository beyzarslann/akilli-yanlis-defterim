"use server";

import { insertQuestion, questionInputSchema, type QuestionInput } from "@/lib/add-question/create";
import { turkeyToday } from "@/lib/review";
import { createClient } from "@/lib/supabase/server";

export type CreateQuestionResult =
  | { ok: true }
  | { ok: false; code: "unauthorized" | "save_failed" };

// Called after the browser has uploaded the photo to Storage.
export async function createQuestion(input: QuestionInput): Promise<CreateQuestionResult> {
  // A Server Action is a public endpoint: the type above proves nothing.
  const parsed = questionInputSchema.safeParse(input);
  if (!parsed.success) {
    console.error("createQuestion: invalid input", parsed.error.issues);
    return { ok: false, code: "save_failed" };
  }

  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getClaims();
  if (!auth?.claims) return { ok: false, code: "unauthorized" };

  const result = await insertQuestion(supabase, auth.claims.sub, parsed.data, turkeyToday());
  if (!result.ok) {
    console.error("createQuestion: insert failed", result.cause);
    return { ok: false, code: "save_failed" };
  }
  return { ok: true };
}
