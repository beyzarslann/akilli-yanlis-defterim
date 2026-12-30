import Link from "next/link";
import { addedLabel } from "@/lib/notebook";
import type { NotebookCard } from "@/lib/notebook-data";
import { MISTAKE_TYPE_LABELS, QUESTION_STATUS_LABELS, type QuestionStatus } from "@/lib/questions";

type QuestionCardsProps = {
  cards: NotebookCard[];
  status: QuestionStatus | null; // the active filter
  today: string;
};

export function QuestionCards({ cards, status, today }: QuestionCardsProps) {
  if (cards.length === 0) {
    return (
      <p className="rounded-card border border-dashed border-ln p-5 text-mu">
        {status === "learned"
          ? "Bu konuda henüz öğrendiğin soru yok."
          : status === "learning"
            ? "Bu konudaki bütün soruları öğrendin."
            : "Bu konuda soru yok."}
      </p>
    );
  }

  return (
    <ul className="grid gap-3.5 sm:grid-cols-2 md:grid-cols-1 xl:grid-cols-2">
      {cards.map((card) => (
        <li key={card.id} className="min-w-0">
          <Link
            href={`/soru/${card.id}`}
            className="paper flex h-full flex-col gap-3 rounded-[14px] border border-ln py-4 pr-4 pl-14 text-tx transition-colors hover:border-ac"
          >
            {card.photoUrl ? (
              // A plain <img>, for the same reasons as in QuestionPhoto. The top
              // of the photo is enough to recognize the question.
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={card.photoUrl}
                alt="Sorunun fotoğrafı"
                loading="lazy"
                className="h-36 w-full rounded-md bg-[#F7F4EC] object-cover object-top text-[#1B1B1B]"
              />
            ) : (
              <span className="flex h-36 items-center text-sm text-mu">Fotoğraf yüklenemedi</span>
            )}
            <span className="mt-auto flex flex-wrap items-center gap-1.5 text-xs font-medium">
              <span className="rounded-full bg-sf2 px-2.5 py-1 text-mu">
                {MISTAKE_TYPE_LABELS[card.mistake_type]}
              </span>
              <span
                className={`rounded-full bg-sf2 px-2.5 py-1 ${card.status === "learned" ? "text-ac" : "text-ac2"}`}
              >
                {QUESTION_STATUS_LABELS[card.status]}
              </span>
              <time dateTime={card.created_at} className="ml-auto font-normal text-mu">
                {addedLabel(card.created_at, today)}
              </time>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
