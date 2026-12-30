// Spaced repetition. Pure functions only: no DB, no Date.now() inside the
// rules, so they are easy to test. Callers pass `today` (see turkeyToday).
//
// Intervals: 1 → 3 → 7 → 14 → 30 days.
// review_count = consecutive correct reviews (0–5).
//   0 → next review in 1 day, 1 → 3 days, … 4 → 30 days.
//   Correct on the 30-day review (4 → 5) makes the question "learned".
//   Wrong at any point resets to 0 (next review tomorrow).

import type { QuestionStatus } from "./questions";

export const REVIEW_INTERVALS = [1, 3, 7, 14, 30] as const;

// Matches the DB columns. The DB requires:
// (status = 'learning') = (next_review_at is not null), review_count 0–5.
export type ReviewState = {
  status: QuestionStatus;
  review_count: number;
  next_review_at: string | null; // "YYYY-MM-DD" (Türkiye day)
};

export type ReviewOutcome = "correct" | "wrong";

const TURKEY_DATE = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Europe/Istanbul",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

/** Today's date in Türkiye as "YYYY-MM-DD" (en-CA formats dates that way). */
export function turkeyToday(now: Date = new Date()): string {
  return TURKEY_DATE.format(now);
}

/** Calendar math on "YYYY-MM-DD" strings, done in UTC so DST never shifts it. */
export function addDays(date: string, days: number): string {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

/** State for a newly added question. */
export function initialReview(today: string): ReviewState {
  return {
    status: "learning",
    review_count: 0,
    next_review_at: addDays(today, REVIEW_INTERVALS[0]),
  };
}

/** "Öğrendim" button: done, no more reviews. */
export function markLearned(state: ReviewState): ReviewState {
  return { ...state, status: "learned", next_review_at: null };
}

/**
 * Takes back "Öğrendim". Starts over from the first interval: after the last
 * review (count 5) there is no interval left to continue with.
 * A question that is still being learned stays as it is, so a double click
 * cannot wipe its progress.
 */
export function undoLearned(state: ReviewState, today: string): ReviewState {
  return state.status === "learned" ? initialReview(today) : state;
}

/** "Yarın · 1. tekrar". For the question page and review lists. */
export function reviewLabel(state: ReviewState, today: string): string {
  if (state.next_review_at === null) return "Tekrar listesinden çıkarıldı";
  return `${dayLabel(state.next_review_at, today)} · ${state.review_count + 1}. tekrar`;
}

const DAY_MS = 24 * 60 * 60 * 1000;

function dayLabel(date: string, today: string): string {
  // Both are UTC midnights, so the difference is a whole number of days.
  const days = (Date.parse(date) - Date.parse(today)) / DAY_MS;
  if (days < 0) return `${-days} gün gecikti`;
  if (days === 0) return "Bugün";
  if (days === 1) return "Yarın";
  return new Date(date).toLocaleDateString("tr-TR", {
    timeZone: "UTC", // the string is already a Türkiye day, do not shift it
    day: "numeric",
    month: "long",
    // The year only matters when it is not this one.
    year: date.slice(0, 4) === today.slice(0, 4) ? undefined : "numeric",
  });
}

/**
 * Result of one review on the review screen.
 *
 * Contract (lib/review.test.ts checks it):
 * - state.status === "learned" → throw (learned questions are not reviewed).
 * - "wrong"   → learning, review_count 0, next = today + 1 day.
 * - "correct" → review_count + 1.
 *     If it reaches REVIEW_INTERVALS.length (5) → learned, next = null.
 *     Otherwise next = today + REVIEW_INTERVALS[new review_count].
 */
export function applyReview(
  state: ReviewState,
  outcome: ReviewOutcome,
  today: string,
): ReviewState {
  if (state.status === "learned") {
    throw new Error("Öğrenilmiş bir soru tekrar edilemez.");
  }

  if (outcome === "wrong") {
    return initialReview(today);
  }

  const nextCount = state.review_count + 1;

  if (nextCount >= REVIEW_INTERVALS.length) {
    return { status: "learned", review_count: nextCount, next_review_at: null };
  }

  return {
    status: "learning",
    review_count: nextCount,
    next_review_at: addDays(today, REVIEW_INTERVALS[nextCount]),
  };
}
