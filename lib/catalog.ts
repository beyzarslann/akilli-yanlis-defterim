import { cacheLife } from "next/cache";
import { createPublicClient } from "@/lib/supabase/public";

export type CatalogTopic = { id: string; name: string };
export type CatalogSubject = {
  id: string;
  name: string;
  section: string | null;
  topics: CatalogTopic[];
};

// Subjects and topics of one exam, in curriculum order.
// Reference data, the same for every visitor: cached, no cookies involved.
export async function getCatalog(examId: string): Promise<CatalogSubject[]> {
  "use cache";
  cacheLife("days");

  const supabase = createPublicClient();
  const { data, error } = await supabase
    .from("subjects")
    .select("id, name, section, topics(id, name)")
    .eq("exam_id", examId)
    .order("sort_order")
    .order("sort_order", { referencedTable: "topics" });
  if (error) throw new Error(`Konu listesi alınamadı: ${error.message}`);

  return data;
}
