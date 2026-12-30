import assert from "node:assert/strict";
import { test } from "node:test";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "../supabase/database.types";
import { insertQuestion, questionInputSchema, type QuestionInput } from "./create.ts";

const USER = "11111111-1111-4111-8111-111111111111";
const ID = "22222222-2222-4222-8222-222222222222";
const input: QuestionInput = {
  id: ID,
  topic_id: "ayt-matematik-turev",
  mistake_type: "dikkatsizlik",
  note: "",
  analysis: {
    confidence: 0.9,
    solution: { steps: [{ title: "a", body: "b" }], answer: "C", likely_mistake: "d" },
  },
};

// The real Supabase client, with canned answers instead of a network.
async function run(answers: Record<string, () => Response>, value = input) {
  const calls: { key: string; url: string; body: unknown }[] = [];
  const supabase = createClient<Database>("http://db.test", "key", {
    auth: { persistSession: false },
    global: {
      fetch: async (url, init) => {
        const key = `${init?.method} ${new URL(String(url)).pathname.split("/")[1]}`;
        calls.push({ key, url: String(url), body: JSON.parse(String(init?.body)) });
        return answers[key]();
      },
    },
  });
  const result = await insertQuestion(supabase, USER, value, "2026-12-31");
  return { ok: result.ok, calls };
}
const created = () => new Response(null, { status: 201 });
const dbError = (code: string, status: number) => () =>
  Response.json({ code, message: "x", details: null, hint: null }, { status });

test("saves the question with its photo path and first review day", async () => {
  const { ok, calls } = await run({ "POST rest": created });
  assert.equal(ok, true);
  assert.equal(calls.length, 1);
  assert.deepEqual(calls[0].body, {
    id: ID,
    image_path: `${USER}/${ID}.jpg`,
    topic_id: "ayt-matematik-turev",
    mistake_type: "dikkatsizlik",
    note: null,
    ai_solution: input.analysis?.solution,
    ai_confidence: 0.9,
    next_review_at: "2027-01-01",
  });
});

test("saves without a solution when the AI failed", async () => {
  const { ok, calls } = await run({ "POST rest": created }, { ...input, analysis: null });
  assert.equal(ok, true);
  const body = calls[0].body as Record<string, unknown>;
  assert.equal(body.ai_solution, null);
  assert.equal(body.ai_confidence, null);
});

test("a repeated save updates the existing question and keeps the photo", async () => {
  const { ok, calls } = await run({
    "POST rest": dbError("23505", 409),
    "PATCH rest": () => new Response(null, { status: 204 }),
  });
  assert.equal(ok, true);
  assert.deepEqual(calls.map((c) => c.key), ["POST rest", "PATCH rest"]);
  assert.match(calls[1].url, new RegExp(`id=eq\\.${ID}`));
});

test("removes the photo when the database rejects the question", async () => {
  const { ok, calls } = await run({
    "POST rest": dbError("23503", 409), // unknown topic
    "DELETE storage": () => Response.json([]),
  });
  assert.equal(ok, false);
  assert.deepEqual(calls[1].body, { prefixes: [`${USER}/${ID}.jpg`] });
});

test("keeps the photo when it is unclear whether the question was saved", async () => {
  const offline = await run({
    "POST rest": () => {
      throw new TypeError("fetch failed");
    },
  });
  assert.equal(offline.ok, false);
  assert.equal(offline.calls.some((c) => c.key === "DELETE storage"), false);

  const crashed = await run({ "POST rest": dbError("XX000", 500) });
  assert.equal(crashed.ok, false);
  assert.equal(crashed.calls.some((c) => c.key === "DELETE storage"), false);
});

test("questionInputSchema rejects bad input and trims the note", () => {
  const accepts = (change: object) => questionInputSchema.safeParse({ ...input, ...change }).success;
  assert.equal(accepts({}), true);
  assert.equal(accepts({ id: ID.replace("8222", "../.") }), false);
  assert.equal(accepts({ mistake_type: "baska" }), false);
  assert.equal(accepts({ note: "a".repeat(2001) }), false);
  assert.equal(accepts({ analysis: { confidence: 2, solution: input.analysis?.solution } }), false);
  assert.equal(accepts({ analysis: { confidence: 1, solution: { steps: [] } } }), false);
  assert.equal(questionInputSchema.parse({ ...input, note: "  " }).note, "");
});
