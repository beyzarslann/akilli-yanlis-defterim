import type { ReactNode } from "react";
import Link from "next/link";
import { Card } from "@/components/ui/card";
import { QuestionPhoto } from "@/components/ui/question-photo";
import type { Solution } from "@/lib/ai/analysis";
import { notebookHref } from "@/lib/notebook";
import {
  MISTAKE_TYPE_LABELS,
  QUESTION_STATUS_LABELS,
  type MistakeType,
  type QuestionStatus,
} from "@/lib/questions";
import { LearnedButton } from "./question-buttons";
import { SolutionCard } from "./solution-card";

export type QuestionDetail = {
  id: string;
  subjectId: string;
  subject: string;
  topicId: string;
  topic: string;
  mistakeType: MistakeType;
  status: QuestionStatus;
  note: string | null;
  photoUrl: string | null; // null: the photo could not be loaded
  nextReview: string;
  solution: Solution | null;
  solutionReported: boolean;
};

// Pure view: all data comes in through props.
export function QuestionView({ question }: { question: QuestionDetail }) {
  const { id, subject, topic, mistakeType, status, note, photoUrl, nextReview } = question;

  return (
    <div className="flex flex-col gap-[22px]">
      <header>
        <nav aria-label="Konum">
          <ol className="flex flex-wrap items-center gap-x-2 text-sm font-medium text-mu">
            <Crumb href="/defterim">Defterim</Crumb>
            <li aria-hidden>/</li>
            <Crumb href={notebookHref({ subjectId: question.subjectId })}>{subject}</Crumb>
            <li aria-hidden>/</li>
            <Crumb href={notebookHref({ topicId: question.topicId })}>{topic}</Crumb>
          </ol>
        </nav>
        <div className="flex flex-wrap items-center gap-2.5">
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
          <Card className="flex flex-wrap items-center gap-3.5">
            <div className="grow">
              <h2 className="text-sm text-mu">Sonraki tekrar</h2>
              <p className="mt-0.5 font-semibold">{nextReview}</p>
            </div>
            <LearnedButton id={id} learned={status === "learned"} />
          </Card>
        </div>

        <SolutionCard
          questionId={id}
          solution={question.solution}
          reported={question.solutionReported}
        />
      </div>
    </div>
  );
}

function Crumb({ href, children }: { href: string; children: ReactNode }) {
  return (
    <li>
      <Link
        href={href}
        className="inline-flex min-h-11 items-center text-mu underline-offset-4 hover:text-tx hover:underline"
      >
        {children}
      </Link>
    </li>
  );
}

function Chip({ className = "text-mu", children }: { className?: string; children: ReactNode }) {
  return (
    <span className={`rounded-full bg-sf2 px-3 py-1.5 text-[13px] font-medium ${className}`}>
      {children}
    </span>
  );
}
