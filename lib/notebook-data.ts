// Reads the notebook from the database. Gets the Supabase client as an
// argument, so the tests can run it without a real database.
// No user_id filter: RLS only returns the signed-in user's rows.
import type { SupabaseClient } from "@supabase/supabase-js";
import { z } from "zod";
import type { NotebookRow } from "./notebook";
import { MISTAKE_TYPES, QUESTION_STATUSES, type QuestionStatus } from "./questions.ts";
import type { Database } from "./supabase/database.types";

/** Seconds a photo link works. */
const PHOTO_URL_TTL = 60 * 60;

const PAGE_SIZE = 1000;

/** Every question of the user, newest first, with only the columns for counting. */
export async function getNotebookRows(supabase: SupabaseClient<Database>): Promise<NotebookRow[]> {
  const rows: NotebookRow[] = [];
  // Supabase silently cuts off long answers (1000 rows by default), which would
  // make the counts wrong. So compare with the real total and keep asking.
  for (;;) {
    const { data, count, error } = await supabase
      .from("questions")
      .select("topic_id, next_review_at", { count: "exact" })
      .order("created_at", { ascending: false })
      .order("id") // a fixed order for equal times, or pages could overlap
      .range(rows.length, rows.length + PAGE_SIZE - 1);
    if (error) throw new Error(`Defter okunamadı: ${error.message}`, { cause: error });

    rows.push(...data);
    if (data.length === 0 || rows.length >= (count ?? 0)) return rows;
  }
}

// The generated types only know `string` for these columns.
const cardSchema = z.object({
  id: z.string(),
  mistake_type: z.enum(MISTAKE_TYPES),
  status: z.enum(QUESTION_STATUSES),
  created_at: z.string(),
  image_path: z.string(),
});

/** The question cards of one topic, newest first. `status` null means all. */
export async function getTopicQuestions(
  supabase: SupabaseClient<Database>,
  topicId: string,
  status: QuestionStatus | null,
) {
  let query = supabase
    .from("questions")
    .select("id, mistake_type, status, created_at, image_path")
    .eq("topic_id", topicId);
  if (status) query = query.eq("status", status);

  const { data, error } = await query.order("created_at", { ascending: false }).order("id");
  if (error) throw new Error(`Sorular okunamadı: ${error.message}`, { cause: error });

  const cards = z.array(cardSchema).parse(data);
  if (cards.length === 0) return [];

  // The bucket is private. One request signs all links.
  const { data: photos, error: photoError } = await supabase.storage
    .from("questions")
    .createSignedUrls(cards.map((card) => card.image_path), PHOTO_URL_TTL);
  if (photoError) console.error("getTopicQuestions: no photo links", photoError);

  const urls = new Map(photos?.map((photo) => [photo.path, photo.signedUrl]));
  return cards.map(({ image_path, ...card }) => ({
    ...card,
    photoUrl: urls.get(image_path) || null, // null: the photo could not be loaded
  }));
}

export type NotebookCard = Awaited<ReturnType<typeof getTopicQuestions>>[number];
