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
