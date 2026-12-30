// The rules of the notebook page (/defterim), without DB or React:
// questions grouped by subject and topic, and what the URL selects.
import type { CatalogSubject } from "./catalog";
import type { QuestionStatus } from "./questions";
import { addDays, turkeyToday } from "./review.ts";

/** The few columns needed to count questions. */
export type NotebookRow = { topic_id: string; next_review_at: string | null };

export type NotebookTopic = {
  id: string;
  name: string;
  count: number;
  /** Reviews due within 7 days, today and overdue ones included. */
  dueSoon: number;
};

export type NotebookSubject = {
  id: string;
  name: string;
  section: string | null;
  count: number;
  topics: NotebookTopic[];
};

export type Notebook = {
  questionCount: number;
  topicCount: number;
  /** Only subjects and topics that have questions, in curriculum order. */
  subjects: NotebookSubject[];
  /** Topic of the newest question. null: the notebook is empty. */
  latestTopicId: string | null;
};

/** `rows` must be sorted newest first (see getNotebookRows). */
export function buildNotebook(
  catalog: CatalogSubject[],
  rows: NotebookRow[],
  today: string,
): Notebook {
  const lastDay = addDays(today, 6);
  const totals = new Map<string, { count: number; dueSoon: number }>();
  for (const { topic_id, next_review_at } of rows) {
    const total = totals.get(topic_id) ?? { count: 0, dueSoon: 0 };
    total.count += 1;
    // "YYYY-MM-DD" strings sort like dates.
    if (next_review_at !== null && next_review_at <= lastDay) total.dueSoon += 1;
    totals.set(topic_id, total);
  }

  const subjects = catalog.flatMap(({ id, name, section, topics: allTopics }) => {
    const topics = allTopics.flatMap((topic) => {
      const total = totals.get(topic.id);
      return total ? [{ id: topic.id, name: topic.name, ...total }] : [];
    });
    if (topics.length === 0) return [];
    return [{ id, name, section, count: sum(topics.map((t) => t.count)), topics }];
  });

  const shown = new Set(subjects.flatMap((s) => s.topics.map((t) => t.id)));
  return {
    questionCount: sum(subjects.map((s) => s.count)),
    topicCount: shown.size,
    subjects,
    latestTopicId: rows.find((row) => shown.has(row.topic_id))?.topic_id ?? null,
  };
}

function sum(numbers: number[]): number {
  return numbers.reduce((total, n) => total + n, 0);
}

// ?durum= values. No value means all questions.
const STATUS_SLUGS: Record<QuestionStatus, string> = {
  learning: "ogreniliyor",
  learned: "ogrendim",
};

export type NotebookSelection = {
  subject: NotebookSubject;
  topic: NotebookTopic;
  status: QuestionStatus | null; // null: all
};

/**
 * What the URL selects. Anyone can type anything there, and a link may be old,
 * so unknown values fall back instead of failing:
 * a valid ?konu wins (it already determines the subject), then the first topic
 * of ?ders, then the topic of the newest question.
 * Returns null when the notebook is empty.
 */
export function resolveSelection(
  notebook: Notebook,
  params: Record<string, string | string[] | undefined>,
): NotebookSelection | null {
  const status: QuestionStatus | null =
    params.durum === STATUS_SLUGS.learning
      ? "learning"
      : params.durum === STATUS_SLUGS.learned
        ? "learned"
        : null;

  const byTopic = (id: unknown): NotebookSelection | null => {
    for (const subject of notebook.subjects) {
      const topic = subject.topics.find((t) => t.id === id);
      if (topic) return { subject, topic, status };
    }
    return null;
  };

  const selected = byTopic(params.konu);
  if (selected) return selected;

  const subject = notebook.subjects.find((s) => s.id === params.ders);
  if (subject) return { subject, topic: subject.topics[0], status };

  return byTopic(notebook.latestTopicId);
}

/** The link that selects a subject or a topic. The inverse of resolveSelection. */
export function notebookHref(
  target: { subjectId: string } | { topicId: string },
  status: QuestionStatus | null = null,
): string {
  const params = new URLSearchParams(
    "topicId" in target ? { konu: target.topicId } : { ders: target.subjectId },
  );
  if (status) params.set("durum", STATUS_SLUGS[status]);
  return `/defterim?${params}`;
}

/** "30 Ara", for a timestamp from the database. Shown on the question cards. */
export function addedLabel(createdAt: string, today: string): string {
  const added = new Date(createdAt);
  return added.toLocaleDateString("tr-TR", {
    timeZone: "Europe/Istanbul",
    day: "numeric",
    month: "short",
    // The year only matters when it is not this one.
    year: turkeyToday(added).slice(0, 4) === today.slice(0, 4) ? undefined : "numeric",
  });
}
