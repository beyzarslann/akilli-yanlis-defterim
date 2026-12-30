// App-level lists for questions columns. The DB enforces the same values
// with CHECK constraints; generated types only say `string`, so Zod schemas
// and TS types should come from here.

export const MISTAKE_TYPES = [
  "konu_eksikligi",
  "islem_hatasi",
  "dikkatsizlik",
  "sure_yetmedi",
] as const;

export type MistakeType = (typeof MISTAKE_TYPES)[number];

export const MISTAKE_TYPE_LABELS: Record<MistakeType, string> = {
  konu_eksikligi: "Konu eksikliği",
  islem_hatasi: "İşlem hatası",
  dikkatsizlik: "Dikkatsizlik",
  sure_yetmedi: "Süre yetmedi",
};

export const QUESTION_STATUSES = ["learning", "learned"] as const;

export type QuestionStatus = (typeof QUESTION_STATUSES)[number];

export const QUESTION_STATUS_LABELS: Record<QuestionStatus, string> = {
  learning: "Öğreniliyor",
  learned: "Öğrendim",
};

/** Where the photo of a question lives in the "questions" Storage bucket. */
export function questionImagePath(userId: string, questionId: string): string {
  return `${userId}/${questionId}.jpg`;
}

/** A lowercase UUID, the same rule as the Storage policies. */
export function isQuestionId(value: string): boolean {
  return /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(value);
}
