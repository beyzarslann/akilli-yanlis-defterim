import assert from "node:assert/strict";
import { test } from "node:test";
import { createClient } from "@supabase/supabase-js";
import { getQuestion } from "./question-detail.ts";
import type { Database } from "./supabase/database.types";

const ID = "22222222-2222-4222-8222-222222222222";
const solution = { steps: [{ title: "a", body: "b" }], answer: "C", likely_mistake: "d" };
const row = {
  note: null,
  mistake_type: "dikkatsizlik",
  status: "learning",
  review_count: 0,
  next_review_at: "2026-12-31",
  ai_solution: solution as unknown,
  image_path: `user/${ID}.jpg`,
  topics: { name: "Türev", subjects: { name: "Matematik", section: "AYT" } },
};

// The real Supabase client, with canned answers instead of a network.
function run(id: string, rows: () => Response, photo = () => Response.json({ signedURL: "/x?token=t" })) {
  const urls: string[] = [];
  const supabase = createClient<Database>("http://db.test", "key", {
    auth: { persistSession: false },
    global: {
      fetch: async (url) => {
        urls.push(String(url));
        return String(url).includes("/storage/") ? photo() : rows();
      },
    },
  });
  return { result: getQuestion(supabase, id), urls };
}

test("returns the question with a temporary photo link", async () => {
  const { result, urls } = run(ID, () => Response.json([row]));
  const question = await result;
  assert.equal(question?.topics.subjects.section, "AYT");
  assert.deepEqual(question?.ai_solution, solution);
  assert.match(question?.photoUrl ?? "", /token=t/);
  assert.match(urls[0], new RegExp(`id=eq\\.${ID}`));
});

test("a missing question is null and asks for no photo", async () => {
  const { result, urls } = run(ID, () => Response.json([]));
  assert.equal(await result, null);
  assert.equal(urls.length, 1);
});

test("a malformed id never reaches the database", async () => {
  const { result, urls } = run("abc", () => Response.json([row]));
  assert.equal(await result, null);
  assert.equal(urls.length, 0);
});

test("a broken solution or photo does not hide the rest", async (t) => {
  t.mock.method(console, "error", () => {});
  const { result } = run(
    ID,
    () => Response.json([{ ...row, ai_solution: { steps: [] } }]),
    () => Response.json({ message: "not found" }, { status: 404 }),
  );
  const question = await result;
  assert.equal(question?.ai_solution, null);
  assert.equal(question?.photoUrl, null);
  assert.equal(question?.topics.name, "Türev");
});

test("a database error is not reported as a missing question", async () => {
  const { result } = run(ID, () => Response.json({ code: "42501", message: "no" }, { status: 403 }));
  await assert.rejects(result);
});
