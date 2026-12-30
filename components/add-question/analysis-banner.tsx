import Link from "next/link";
import { LoaderCircle, Sparkles, TriangleAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ANALYZE_ERRORS } from "@/lib/add-question/analyze";
import { UNSURE_BELOW, type AnalysisState } from "@/lib/add-question/draft";
import type { CatalogSubject } from "@/lib/catalog";
import { subjectLabel } from "@/lib/subject-label";

type AnalysisBannerProps = {
  analysis: AnalysisState;
  catalog: CatalogSubject[];
  onRetry: () => void;
};

export function AnalysisBanner({ analysis, catalog, onRetry }: AnalysisBannerProps) {
  const failure = analysis.status === "failed" ? ANALYZE_ERRORS[analysis.code] : null;
  const Icon = failure ? TriangleAlert : analysis.status === "running" ? LoaderCircle : Sparkles;

  return (
    <div className="flex items-start gap-2.5 rounded-control bg-sf2 px-3.5 py-3 text-sm">
      <Icon
        aria-hidden
        size={20}
        className={`shrink-0 ${failure ? "text-ac2" : "text-ac"} ${
          analysis.status === "running" ? "motion-safe:animate-spin" : ""
        }`}
      />
      <div className="flex min-w-0 flex-col items-start gap-2">
        {/* Always in the page, so screen readers announce each change. */}
        <p role="status">
          {failure ? failure.message : <AnalysisText analysis={analysis} catalog={catalog} />}
        </p>
        {failure?.canRetry && (
          <Button variant="ghost" onClick={onRetry}>
            Tekrar dene
          </Button>
        )}
        {analysis.status === "failed" && analysis.code === "unauthorized" && (
          <Link
            href="/giris"
            className="inline-flex min-h-11 items-center font-semibold underline-offset-4 hover:underline"
          >
            Giriş yap
          </Link>
        )}
      </div>
    </div>
  );
}

function AnalysisText({ analysis, catalog }: Pick<AnalysisBannerProps, "analysis" | "catalog">) {
  if (analysis.status !== "done") {
    return <>Yapay zekâ soruyu inceliyor. Bu sırada formu doldurabilirsin.</>;
  }

  const { subject_id, topic_id, confidence } = analysis.result;
  const subject = catalog.find((s) => s.id === subject_id);
  const topic = subject?.topics.find((t) => t.id === topic_id);
  if (!subject || !topic) {
    return <>Yapay zekâ soruyu çözdü ama konusunu bulamadı. Dersi ve konuyu sen seç.</>;
  }

  const name = (
    <b>
      {subjectLabel(subject)} › {topic.name}
    </b>
  );
  return confidence < UNSURE_BELOW ? (
    <>Yapay zekâ emin değil, bu soru {name} olabilir. Lütfen kontrol et.</>
  ) : (
    <>Yapay zekâ bu soruyu {name} olarak tanıdı. Yanlışsa değiştir.</>
  );
}
