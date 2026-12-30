import type { ReactNode } from "react";
import { Card } from "@/components/ui/card";
import { QuestionPhoto } from "@/components/ui/question-photo";
import type { Solution } from "@/lib/ai/analysis";
import {
  MISTAKE_TYPE_LABELS,
  QUESTION_STATUS_LABELS,
  type MistakeType,
  type QuestionStatus,
} from "@/lib/questions";
import { SolutionCard } from "./solution-card";

export type QuestionDetail = {
  subject: string;
  topic: string;
  mistakeType: MistakeType;
  status: QuestionStatus;
  note: string | null;
  photoUrl: string | null; // null: the photo could not be loaded
  nextReview: string;
  solution: Solution | null;
};

// Pure view: all data comes in through props.
export function QuestionView({ question }: { question: QuestionDetail }) {
  const { subject, topic, mistakeType, status, note, photoUrl, nextReview, solution } = question;

  return (
    <div className="flex flex-col gap-[22px]">
      <header>
        {/* "Defterim" becomes a link once that page exists. */}
        <p className="text-sm font-medium text-mu">
          Defterim / {subject} / {topic}
        </p>
        <div className="mt-2.5 flex flex-wrap items-center gap-2.5">
          <h1 className="font-heading text-[30px] leading-tight font-bold tracking-tight">{topic}</h1>
          <Chip>{MISTAKE_TYPE_LABELS[mistakeType]}</Chip>
          <Chip className={status === "learned" ? "text-ac" : "text-ac2"}>
            {QUESTION_STATUS_LABELS[status]}
          </Chip>
        </div>
      </header>

      <div className="grid items-start gap-6 lg:grid-cols-2">
        <div className="flex min-w-0 flex-col gap-4">
          <section
            aria-label="Soru"
            className="paper overflow-hidden rounded-card border border-ln py-[26px] pr-6 pl-16"
          >
            {photoUrl ? (
              <QuestionPhoto src={photoUrl} alt={`${topic} sorusunun fotoğrafı`} />
            ) : (
              <p className="text-ac2">Fotoğraf yüklenemedi. Sayfayı yenileyip tekrar dene.</p>
            )}
            {note && (
              <>
                <h2 className="mt-[22px] text-sm font-medium text-mu">Kendime not</h2>
                <p className="mt-1 whitespace-pre-line wrap-anywhere">{note}</p>
              </>
            )}
          </section>
          <Card>
            <h2 className="text-sm text-mu">Sonraki tekrar</h2>
            <p className="mt-0.5 font-semibold">{nextReview}</p>
          </Card>
        </div>

        <SolutionCard solution={solution} />
      </div>
    </div>
  );
}

function Chip({ className = "text-mu", children }: { className?: string; children: ReactNode }) {
  return (
    <span className={`rounded-full bg-sf2 px-3 py-1.5 text-[13px] font-medium ${className}`}>
      {children}
    </span>
  );
}
