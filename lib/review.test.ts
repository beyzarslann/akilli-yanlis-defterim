// Run: npm test  (Node's built-in test runner; Node 26 runs .ts directly)
import assert from "node:assert/strict";
import { describe, test } from "node:test";

import {
  addDays,
  applyReview,
  initialReview,
  markLearned,
  reviewLabel,
  turkeyToday,
  undoLearned,
  type ReviewState,
} from "./review.ts";

const TODAY = "2026-12-11";

const learning = (review_count: number): ReviewState => ({
  status: "learning",
  review_count,
  next_review_at: TODAY,
});

describe("turkeyToday", () => {
  test("uses Türkiye time (UTC+3), not UTC", () => {
    // 22:30 UTC on Dec 11 is 01:30 on Dec 12 in Türkiye.
    assert.equal(turkeyToday(new Date("2026-12-11T22:30:00Z")), "2026-12-12");
    assert.equal(turkeyToday(new Date("2026-12-11T20:59:00Z")), "2026-12-11");
  });
});

describe("addDays", () => {
  test("crosses month and year boundaries", () => {
    assert.equal(addDays("2026-12-30", 3), "2027-01-02");
    assert.equal(addDays("2028-02-28", 1), "2028-02-29"); // leap year
    assert.equal(addDays("2026-03-28", 7), "2026-04-04");
  });
});

describe("initialReview", () => {
  test("new question: learning, count 0, review tomorrow", () => {
    assert.deepEqual(initialReview(TODAY), {
      status: "learning",
      review_count: 0,
      next_review_at: "2026-12-12",
    });
  });
});

describe("markLearned", () => {
  test("clears next review date and keeps count", () => {
    assert.deepEqual(markLearned(learning(2)), {
      status: "learned",
      review_count: 2,
      next_review_at: null,
    });
  });
});

describe("undoLearned", () => {
  test("starts over, also after all five reviews", () => {
    for (const count of [0, 2, 5]) {
      const learned = markLearned(learning(count));
      assert.deepEqual(undoLearned(learned, TODAY), initialReview(TODAY));
    }
  });

  test("does not touch a question that is still being learned", () => {
    assert.deepEqual(undoLearned(learning(3), TODAY), learning(3));
  });
});

describe("reviewLabel", () => {
  const label = (next_review_at: string, review_count = 0) =>
    reviewLabel({ status: "learning", review_count, next_review_at }, TODAY);

  test("names close days, writes out the others", () => {
    assert.equal(label("2026-12-11"), "Bugün · 1. tekrar");
    assert.equal(label("2026-12-12"), "Yarın · 1. tekrar");
    assert.equal(label("2026-12-14", 1), "14 Aralık · 2. tekrar");
    assert.equal(label("2027-01-10", 4), "10 Ocak 2027 · 5. tekrar");
  });

  test("says how late an overdue review is", () => {
    assert.equal(label("2026-12-08"), "3 gün gecikti · 1. tekrar");
  });

  test("learned questions have no next review", () => {
    assert.equal(reviewLabel(markLearned(learning(5)), TODAY), "Tekrar listesinden çıkarıldı");
  });
});

describe("applyReview", () => {
  test("correct moves to the next interval", () => {
    const cases: Array<[number, string]> = [
      [0, "2026-12-14"], // → count 1, +3 days
      [1, "2026-12-18"], // → count 2, +7 days
      [2, "2026-12-25"], // → count 3, +14 days
      [3, "2027-01-10"], // → count 4, +30 days
    ];
    for (const [count, next] of cases) {
      assert.deepEqual(applyReview(learning(count), "correct", TODAY), {
        status: "learning",
        review_count: count + 1,
        next_review_at: next,
      });
    }
  });

  test("correct on the 30-day review makes it learned", () => {
    assert.deepEqual(applyReview(learning(4), "correct", TODAY), {
      status: "learned",
      review_count: 5,
      next_review_at: null,
    });
  });

  test("wrong resets to the start", () => {
    for (const count of [0, 2, 4]) {
      assert.deepEqual(applyReview(learning(count), "wrong", TODAY), {
        status: "learning",
        review_count: 0,
        next_review_at: "2026-12-12",
      });
    }
  });

  test("learned questions cannot be reviewed", () => {
    const learned = markLearned(learning(3));
    assert.throws(() => applyReview(learned, "correct", TODAY));
    assert.throws(() => applyReview(learned, "wrong", TODAY));
  });

  test("result always satisfies the DB constraints", () => {
    for (let count = 0; count <= 4; count++) {
      for (const outcome of ["correct", "wrong"] as const) {
        const s = applyReview(learning(count), outcome, TODAY);
        assert.ok(s.review_count >= 0 && s.review_count <= 5);
        assert.equal(s.status === "learning", s.next_review_at !== null);
      }
    }
  });
});
