// State of the "Soru ekle" screen, without React so it can be tested.
import type { Analysis } from "../ai/analysis";
import type { MistakeType } from "../questions";
import type { AnalyzeErrorCode } from "./analyze";

/** Below this the screen says the AI is unsure and asks for a closer look. */
export const UNSURE_BELOW = 0.7;

/** id becomes the question's id, so saving the same photo twice is one question. */
export type Photo = { id: string; blob: Blob; url: string };

/**
 * Random UUID (v4). crypto.randomUUID() is missing on plain http pages, for
 * example when a phone opens the dev server by its IP address.
 */
export function newQuestionId(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  bytes[6] = (bytes[6] & 0x0f) | 0x40; // version 4
  bytes[8] = (bytes[8] & 0x3f) | 0x80; // variant
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
  return hex.replace(/^(.{8})(.{4})(.{4})(.{4})/, "$1-$2-$3-$4-");
}

export type AnalysisState =
  | { status: "running" }
  | { status: "done"; result: Analysis }
  | { status: "failed"; code: AnalyzeErrorCode };

export type Draft = {
  photo: Photo | null;
  analysis: AnalysisState;
  subjectId: string;
  topicId: string;
  /** The student chose the subject or topic: the AI must not overwrite it. */
  topicPicked: boolean;
  mistakeType: MistakeType | null;
  note: string;
};

export const emptyDraft: Draft = {
  photo: null,
  analysis: { status: "running" }, // only shown once there is a photo
  subjectId: "",
  topicId: "",
  topicPicked: false,
  mistakeType: null,
  note: "",
};

export type DraftAction =
  | { type: "photo_ready"; photo: Photo }
  | { type: "analysis_started" }
  | { type: "analysis_done"; result: Analysis }
  | { type: "analysis_failed"; code: AnalyzeErrorCode }
  | { type: "subject_picked"; subjectId: string }
  | { type: "topic_picked"; topicId: string }
  | { type: "mistake_picked"; mistakeType: MistakeType }
  | { type: "note_changed"; note: string }
  | { type: "reset" };

export function draftReducer(draft: Draft, action: DraftAction): Draft {
  switch (action.type) {
    case "photo_ready":
      // A new photo means a new topic. The mistake type and note stay:
      // usually it is a better photo of the same question.
      return {
        ...draft,
        photo: action.photo,
        analysis: { status: "running" },
        subjectId: "",
        topicId: "",
        topicPicked: false,
      };
    case "analysis_started":
      return { ...draft, analysis: { status: "running" } };
    case "analysis_done": {
      const analysis: AnalysisState = { status: "done", result: action.result };
      if (draft.topicPicked) return { ...draft, analysis };
      return {
        ...draft,
        analysis,
        subjectId: action.result.subject_id ?? "",
        topicId: action.result.topic_id ?? "",
      };
    }
    case "analysis_failed":
      return { ...draft, analysis: { status: "failed", code: action.code } };
    case "subject_picked":
      // The old topic belongs to the old subject.
      return { ...draft, subjectId: action.subjectId, topicId: "", topicPicked: true };
    case "topic_picked":
      return { ...draft, topicId: action.topicId, topicPicked: true };
    case "mistake_picked":
      return { ...draft, mistakeType: action.mistakeType };
    case "note_changed":
      return { ...draft, note: action.note };
    case "reset":
      return emptyDraft;
  }
}

export type DraftErrors = { subject?: string; topic?: string; mistake?: string };

export function validateDraft(draft: Draft): DraftErrors {
  const errors: DraftErrors = {};
  if (!draft.subjectId) errors.subject = "Dersi seç.";
  else if (!draft.topicId) errors.topic = "Konuyu seç.";
  if (!draft.mistakeType) errors.mistake = "Neden yanlış yaptığını seç.";
  return errors;
}
