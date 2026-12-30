"use server";

import { refresh } from "next/cache";
import { setLearned, setSolutionReported } from "@/lib/question-updates";
import { isQuestionId } from "@/lib/questions";
import { turkeyToday } from "@/lib/review";
import { createClient } from "@/lib/supabase/server";

type Supabase = Awaited<ReturnType<typeof createClient>>;

// Both return an error message for the student, or null when it worked.

export async function setLearnedAction(id: string, learned: boolean): Promise<string | null> {
  return change(id, learned, (supabase) => setLearned(supabase, id, learned, turkeyToday()));
}

export async function setSolutionReportedAction(id: string, reported: boolean): Promise<string | null> {
  return change(id, reported, (supabase) => setSolutionReported(supabase, id, reported, new Date()));
}

async function change(id: unknown, value: unknown, run: (supabase: Supabase) => Promise<void>) {
  const failed = "Değişiklik kaydedilemedi. Lütfen tekrar dene.";
  // A Server Action is a public endpoint: the types above prove nothing.
  if (typeof id !== "string" || !isQuestionId(id) || typeof value !== "boolean") return failed;

  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getClaims();
  if (!auth?.claims) return "Oturumun sona ermiş. Tekrar giriş yapman gerekiyor.";

  try {
    await run(supabase);
  } catch (error) {
    console.error("soru: change failed", error);
    return failed;
  }
  refresh(); // the page shows the new state together with this answer
  return null;
}
