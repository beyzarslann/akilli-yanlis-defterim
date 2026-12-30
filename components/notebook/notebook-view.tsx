import type { ReactNode } from "react";
import Link from "next/link";
import { buttonClass } from "@/components/ui/button";
import { notebookHref, type Notebook, type NotebookSelection } from "@/lib/notebook";
import { QUESTION_STATUS_LABELS, QUESTION_STATUSES } from "@/lib/questions";
import { subjectLabel } from "@/lib/subject-label";
import { LinkLabel } from "./link-label";
import { ScrollRow } from "./scroll-row";
import { TopicSearch } from "./topic-search";

/** `summary` null: still loading. */
export function NotebookHeader({ summary }: { summary: string | null }) {
  return (
    <header>
      <h1 className="font-heading text-[32px] leading-tight font-bold tracking-tight">Defterim</h1>
      {/* Keeps its height while loading so the page does not jump. */}
      <p className="mt-1.5 min-h-6 text-mu">{summary}</p>
    </header>
  );
}

export function EmptyNotebook() {
  return (
    <>
      <NotebookHeader summary="Henüz soru yok" />
      <div className="paper flex min-h-[260px] flex-col items-start justify-center gap-3 rounded-card border border-ln py-8 pr-6 pl-16">
        <h2 className="font-heading text-xl font-semibold">Defterin seni bekliyor</h2>
        <p className="text-mu">Çözemediğin ilk sorunun fotoğrafını yükle, konusuna göre buraya yerleşsin.</p>
        <Link href="/soru-ekle" className={buttonClass("primary", "mt-2")}>
          Soru ekle
        </Link>
      </div>
    </>
  );
}

type NotebookViewProps = {
  notebook: Notebook;
  selection: NotebookSelection;
  children: ReactNode; // the cards, which load on their own
};

export function NotebookView({ notebook, selection, children }: NotebookViewProps) {
  const { subject, topic, status } = selection;
  const { questionCount, subjects, topicCount } = notebook;

  return (
    <TopicSearch
      topics={subjects.flatMap((s) =>
        s.topics.map(({ id, name, count }) => ({ id, name, count, subject: subjectLabel(s) })),
      )}
      current={notebookHref({ topicId: topic.id }, status)}
      header={
        <NotebookHeader
          summary={`${questionCount} soru · ${subjects.length} ders · ${topicCount} konu`}
        />
      }
    >
      <nav aria-label="Dersler">
        <ScrollRow selected={subject.id} className="md:flex-wrap">
          {subjects.map((s) => {
            const active = s.id === subject.id;
            return (
              <li key={s.id} className="shrink-0">
                <Link
                  href={notebookHref({ subjectId: s.id }, status)}
                  aria-current={active ? "true" : undefined}
                  className={`inline-flex min-h-11 items-center rounded-control border px-4 text-sm font-medium transition-colors ${
                    active
                      ? "border-ac bg-ac text-on-ac"
                      : "border-ln bg-sf text-tx hover:border-mu"
                  }`}
                >
                  <LinkLabel className="flex items-baseline gap-1.5">
                    {subjectLabel(s)} <Count value={s.count} className={active ? "" : "text-mu"} />
                  </LinkLabel>
                </Link>
              </li>
            );
          })}
        </ScrollRow>
      </nav>

      <div className="flex flex-col gap-[22px] md:flex-row md:items-start">
        <nav
          aria-label="Konular"
          className="min-w-0 md:w-[240px] md:shrink-0 md:rounded-card md:border md:border-ln md:bg-sf md:p-2.5"
        >
          <ScrollRow selected={topic.id} className="md:m-0 md:flex-col md:gap-0 md:p-0">
            {subject.topics.map((t) => {
              const active = t.id === topic.id;
              return (
                <li key={t.id} className="shrink-0">
                  <Link
                    href={notebookHref({ topicId: t.id }, status)}
                    aria-current={active ? "true" : undefined}
                    className={`flex min-h-11 items-center rounded-[10px] border px-3 py-2 text-sm text-tx transition-colors hover:bg-sf2 md:border-transparent ${
                      active ? "border-ac bg-sf2 font-medium" : "border-ln"
                    }`}
                  >
                    <LinkLabel className="flex grow items-baseline justify-between gap-2">
                      {t.name} <Count value={t.count} className="text-mu" />
                    </LinkLabel>
                  </Link>
                </li>
              );
            })}
          </ScrollRow>
        </nav>

        <section aria-labelledby="topic-title" className="flex min-w-0 grow flex-col gap-3.5">
          <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
            <div>
              {/* tabIndex: gets the focus after a search (see TopicSearch). */}
              <h2 id="topic-title" tabIndex={-1} className="text-xl font-semibold outline-none">
                {topic.name}{" "}
                <span className="text-[15px] font-normal text-mu">· {topic.count} soru</span>
              </h2>
              {topic.dueSoon > 0 && (
                <p className="mt-0.5 text-sm text-ac2">
                  {topic.dueSoon} soru 7 gün içinde tekrar edilecek
                </p>
              )}
            </div>
            <nav aria-label="Durum" className="flex gap-1.5 text-[13px] font-medium">
              {[null, ...QUESTION_STATUSES].map((s) => (
                <Link
                  key={s ?? "all"}
                  href={notebookHref({ topicId: topic.id }, s)}
                  aria-current={s === status ? "true" : undefined}
                  className={`inline-flex min-h-11 items-center rounded-full px-3.5 transition-colors ${
                    s === status ? "bg-sf2 text-tx" : "text-mu hover:text-tx"
                  }`}
                >
                  <LinkLabel>{s ? QUESTION_STATUS_LABELS[s] : "Tümü"}</LinkLabel>
                </Link>
              ))}
            </nav>
          </div>
          {children}
        </section>
      </div>
    </TopicSearch>
  );
}

function Count({ value, className }: { value: number; className: string }) {
  return (
    <span className={`text-[13px] font-normal ${className}`}>
      {value}
      <span className="sr-only"> soru</span>
    </span>
  );
}
