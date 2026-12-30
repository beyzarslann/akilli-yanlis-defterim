import { Suspense } from "react";
import { notFound } from "next/navigation";
import { QuestionView } from "@/components/question/question-view";
import { getQuestion } from "@/lib/question-detail";
import { reviewLabel, turkeyToday } from "@/lib/review";
import { subjectLabel } from "@/lib/subject-label";
import { createClient } from "@/lib/supabase/server";

export const metadata = { title: "Soru · Akıllı Yanlış Defterim" };

export default function QuestionPage({ params }: PageProps<"/soru/[id]">) {
  return (
    <Suspense fallback={<p className="text-mu">Yükleniyor…</p>}>
      <QuestionLoader params={params} />
    </Suspense>
  );
}

// Reads the session cookie and the URL, so it must render inside <Suspense>.
async function QuestionLoader({ params }: Pick<PageProps<"/soru/[id]">, "params">) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getClaims();
  if (!auth) return null; // proxy.ts already redirects signed-out users

  const question = await getQuestion(supabase, id).catch((error: unknown) => {
    console.error("soru: could not be read", error);
    return "error" as const;
  });
  if (question === "error") {
    return (
      <p role="alert" className="text-ac2">
        Soru yüklenemedi. Sayfayı yenileyip tekrar dene.
      </p>
    );
  }
  if (!question) notFound();

  return (
    <QuestionView
      question={{
        id,
        subjectId: question.topics.subjects.id,
        subject: subjectLabel(question.topics.subjects),
        topicId: question.topics.id,
        topic: question.topics.name,
        mistakeType: question.mistake_type,
        status: question.status,
        note: question.note,
        photoUrl: question.photoUrl,
        nextReview: reviewLabel(question, turkeyToday()),
        solution: question.ai_solution,
        solutionReported: question.solution_reported_at !== null,
      }}
    />
  );
}
