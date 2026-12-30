import assert from "node:assert/strict";
import { afterEach, test } from "node:test";
import type { Analysis } from "../ai/analysis";
import { requestAnalysis } from "./analyze.ts";
import { draftReducer, emptyDraft, newQuestionId, validateDraft, type Draft } from "./draft.ts";

const photo = { id: "1", blob: new Blob(["x"]), url: "blob:1" };
const result: Analysis = {
  subject_id: "ayt-matematik",
  topic_id: "ayt-matematik-turev",
  confidence: 0.9,
  solution: { steps: [{ title: "a", body: "b" }], answer: "C", likely_mistake: "d" },
};
const withPhoto: Draft = { ...emptyDraft, photo };

test("the AI fills in subject and topic", () => {
  const draft = draftReducer(withPhoto, { type: "analysis_done", result });
  assert.equal(draft.subjectId, "ayt-matematik");
  assert.equal(draft.topicId, "ayt-matematik-turev");
});

test("a late AI answer keeps the student's choice, but also the solution", () => {
  let draft = draftReducer(withPhoto, { type: "subject_picked", subjectId: "tyt-fizik" });
  draft = draftReducer(draft, { type: "analysis_done", result });
  assert.equal(draft.subjectId, "tyt-fizik");
  assert.equal(draft.topicId, "");
  assert.deepEqual(draft.analysis, { status: "done", result });
});

test("changing the subject clears the topic", () => {
  let draft = draftReducer(withPhoto, { type: "analysis_done", result });
  draft = draftReducer(draft, { type: "subject_picked", subjectId: "tyt-fizik" });
  assert.equal(draft.topicId, "");
});

test("a new photo resets the topic but keeps mistake type and note", () => {
  let draft: Draft = { ...withPhoto, mistakeType: "dikkatsizlik", note: "not" };
  draft = draftReducer(draft, { type: "topic_picked", topicId: "tyt-fizik-basinc" });
  draft = draftReducer(draft, { type: "photo_ready", photo: { ...photo, url: "blob:2" } });
  assert.equal(draft.topicId, "");
  assert.equal(draft.topicPicked, false);
  assert.equal(draft.mistakeType, "dikkatsizlik");
  assert.equal(draft.note, "not");
});

test("no matching topic leaves the selects empty", () => {
  const draft = draftReducer(withPhoto, {
    type: "analysis_done",
    result: { ...result, subject_id: null, topic_id: null, confidence: 0 },
  });
  assert.equal(draft.subjectId, "");
  assert.equal(draft.topicId, "");
});

test("validateDraft asks for the missing fields only", () => {
  assert.deepEqual(Object.keys(validateDraft(emptyDraft)), ["subject", "mistake"]);
  assert.deepEqual(Object.keys(validateDraft({ ...emptyDraft, subjectId: "x" })), ["topic", "mistake"]);
  const full: Draft = { ...emptyDraft, subjectId: "x", topicId: "y", mistakeType: "sure_yetmedi" };
  assert.deepEqual(validateDraft(full), {});
});

test("newQuestionId makes different lowercase v4 UUIDs", () => {
  const v4 = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
  assert.match(newQuestionId(), v4);
  assert.notEqual(newQuestionId(), newQuestionId());
});

const realFetch = globalThis.fetch;
afterEach(() => {
  globalThis.fetch = realFetch;
});

async function codeFor(answer: () => Promise<Response>) {
  globalThis.fetch = answer;
  const reply = await requestAnalysis(photo.blob, new AbortController().signal);
  return reply.ok ? "ok" : reply.code;
}

test("requestAnalysis turns every failure into a known code", async () => {
  assert.equal(await codeFor(async () => Response.json(result)), "ok");
  assert.equal(await codeFor(async () => Response.json({ error: "rate_limited" }, { status: 429 })), "rate_limited");
  assert.equal(await codeFor(async () => Response.json({ error: "surprise" }, { status: 500 })), "server_error");
  assert.equal(await codeFor(async () => Response.json({}, { status: 500 })), "server_error");
  assert.equal(await codeFor(async () => new Response("<html>", { status: 504 })), "server_error");
  assert.equal(await codeFor(() => Promise.reject(new TypeError("offline"))), "network");
});
