import { cacheLife } from "next/cache";
import { createPublicClient } from "@/lib/supabase/public";

// Exams with content. Others are listed as "Yakında" and cannot be chosen.
// The sign-up action checks this list too, so a crafted form cannot pick LGS.
export const ENABLED_EXAM_IDS = ["yks"] as const;
export type EnabledExamId = (typeof ENABLED_EXAM_IDS)[number];

// Display order; the table has no sort_order column.
const EXAM_ORDER = ["yks", "lgs", "kpss"];

export type ExamOption = { id: string; name: string; enabled: boolean };

// Reference data, the same for every visitor: cached, no cookies involved.
export async function getExams(): Promise<ExamOption[]> {
  "use cache";
  cacheLife("days");

  const supabase = createPublicClient();
  const { data, error } = await supabase.from("exams").select("id, name");
  if (error) throw new Error(`Sınav listesi alınamadı: ${error.message}`);

  return data
    .map((exam) => ({
      ...exam,
      enabled: (ENABLED_EXAM_IDS as readonly string[]).includes(exam.id),
    }))
    .sort((a, b) => EXAM_ORDER.indexOf(a.id) - EXAM_ORDER.indexOf(b.id));
}
