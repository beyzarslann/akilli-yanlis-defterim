import assert from "node:assert/strict";
import { test } from "node:test";
import { addedLabel, buildNotebook, notebookHref, resolveSelection } from "./notebook.ts";

const TODAY = "2026-12-30";
const catalog = [
  { id: "tyt-fizik", name: "Fizik", section: "TYT", topics: [{ id: "optik", name: "Optik" }] },
  {
    id: "ayt-matematik",
    name: "Matematik",
    section: "AYT",
    topics: [
      { id: "limit", name: "Limit" },
      { id: "turev", name: "Türev" },
      { id: "integral", name: "İntegral" },
    ],
  },
  { id: "tyt-kimya", name: "Kimya", section: "TYT", topics: [{ id: "atom", name: "Atom" }] },
];
const row = (topic_id: string, next_review_at: string | null = null) => ({ topic_id, next_review_at });

// Newest first.
const notebook = buildNotebook(
  catalog,
  [row("turev"), row("atom"), row("limit"), row("turev")],
  TODAY,
);

test("groups by subject and topic, in curriculum order, without empty ones", () => {
  assert.deepEqual(
    notebook.subjects.map((s) => [s.id, s.count, s.topics.map((t) => [t.id, t.count])]),
    [
      ["ayt-matematik", 3, [["limit", 1], ["turev", 2]]],
      ["tyt-kimya", 1, [["atom", 1]]],
    ],
  );
  assert.equal(notebook.questionCount, 4);
  assert.equal(notebook.topicCount, 3);
  assert.equal(notebook.latestTopicId, "turev");
});

test("dueSoon counts overdue, today and the next 6 days, not learned questions", () => {
  const dates = ["2026-12-01", TODAY, "2027-01-05", "2027-01-06", null];
  const { subjects } = buildNotebook(catalog, dates.map((d) => row("turev", d)), TODAY);
  assert.equal(subjects[0].topics[0].dueSoon, 3);
});

test("questions outside the catalog are not counted anywhere", () => {
  const result = buildNotebook(catalog, [row("lgs-konu"), row("atom")], TODAY);
  assert.equal(result.questionCount, 1);
  assert.equal(result.latestTopicId, "atom");
});

function select(params: Record<string, string | string[] | undefined>) {
  const selection = resolveSelection(notebook, params);
  return selection && [selection.subject.id, selection.topic.id, selection.status];
}

test("without parameters the topic of the newest question is selected", () => {
  assert.deepEqual(select({}), ["ayt-matematik", "turev", null]);
});

test("a subject selects its first topic", () => {
  assert.deepEqual(select({ ders: "ayt-matematik" }), ["ayt-matematik", "limit", null]);
});

test("the topic wins over a subject that contradicts it", () => {
  assert.deepEqual(select({ ders: "ayt-matematik", konu: "atom" }), ["tyt-kimya", "atom", null]);
});

test("unknown, empty-topic and repeated values fall back", () => {
  assert.deepEqual(select({ konu: "yok", ders: "tyt-kimya" }), ["tyt-kimya", "atom", null]);
  assert.deepEqual(select({ konu: "integral" }), ["ayt-matematik", "turev", null]);
  assert.deepEqual(select({ konu: ["atom", "limit"], durum: "constructor" }), [
    "ayt-matematik",
    "turev",
    null,
  ]);
});

test("an empty notebook selects nothing", () => {
  assert.equal(resolveSelection(buildNotebook(catalog, [], TODAY), { konu: "turev" }), null);
});

test("links select what they were made for", () => {
  const follow = (href: string) =>
    select(Object.fromEntries(new URL(href, "http://x").searchParams));
  assert.equal(notebookHref({ topicId: "atom" }), "/defterim?konu=atom");
  assert.deepEqual(follow(notebookHref({ topicId: "atom" }, "learned")), ["tyt-kimya", "atom", "learned"]);
  assert.deepEqual(follow(notebookHref({ subjectId: "ayt-matematik" }, "learning")), [
    "ayt-matematik",
    "limit",
    "learning",
  ]);
});

test("the added date is a Türkiye day, with the year only for other years", () => {
  assert.equal(addedLabel("2026-11-30T12:00:00+00:00", TODAY), "30 Kas");
  assert.equal(addedLabel("2026-11-29T22:30:00+00:00", TODAY), "30 Kas"); // 01:30 in Türkiye
  assert.equal(addedLabel("2025-11-30T12:00:00+00:00", TODAY), "30 Kas 2025");
});
