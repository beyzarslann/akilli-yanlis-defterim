import { createQuestion } from "@/app/(app)/soru-ekle/actions";
import type { Draft, Photo } from "@/lib/add-question/draft";
import { questionImagePath, type MistakeType } from "@/lib/questions";
import { createClient } from "@/lib/supabase/client";

export type SaveErrorCode = "upload_failed" | "unauthorized" | "save_failed" | "network";

export const SAVE_ERRORS: Record<SaveErrorCode, string> = {
  upload_failed: "Fotoğraf yüklenemedi. İnternetini kontrol edip tekrar dene.",
  unauthorized: "Oturumun sona ermiş. Tekrar giriş yapman gerekiyor.",
  save_failed: "Soru kaydedilemedi. Lütfen tekrar dene.",
  network: "Bağlantı koptu. Tekrar dene; soru iki kez eklenmez.",
};

/** A draft that passed validateDraft. */
export type CompleteDraft = Draft & { photo: Photo; mistakeType: MistakeType };

/** Uploads the photo, then saves the question. Returns null when it worked. */
export async function saveQuestion(
  userId: string,
  { photo, topicId, mistakeType, note, analysis }: CompleteDraft,
): Promise<SaveErrorCode | null> {
  // Straight to Storage, not through our server. Its rules only allow the
  // user's own folder. upsert: a second try may find the photo already there.
  try {
    const { error } = await createClient()
      .storage.from("questions")
      .upload(questionImagePath(userId, photo.id), photo.blob, {
        contentType: "image/jpeg",
        upsert: true,
      });
    if (error) throw error;
  } catch (error) {
    console.error("saveQuestion: upload failed", error);
    return "upload_failed";
  }

  try {
    const result = await createQuestion({
      id: photo.id,
      topic_id: topicId,
      mistake_type: mistakeType,
      note,
      analysis:
        analysis.status === "done"
          ? { confidence: analysis.result.confidence, solution: analysis.result.solution }
          : null,
    });
    return result.ok ? null : result.code;
  } catch {
    return "network";
  }
}
