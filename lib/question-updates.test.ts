import assert from "node:assert/strict";
import { test } from "node:test";
import { createClient } from "@supabase/supabase-js";
import { setLearned, setSolutionReported } from "./question-updates.ts";
import type { Database } from "./supabase/database.types";

const ID = "22222222-2222-4222-8222-222222222222";
const TODAY = "2026-12-31";

// The real Supabase client in front of one fake row (null: no such question).
function fakeDb(row: object | null) {
  const updates: { url: string; body: unknown }[] = [];
  const supabase = createClient<Database>("http://db.test", "key", {
    auth: { persistSession: false },
    global: {
      fetch: async (url, init) => {
        if (init?.method === "PATCH") updates.push({ url: String(url), body: JSON.parse(String(init.body)) });
        return row
          ? Response.json(row)
          : Response.json({ code: "PGRST116", message: "0 rows" }, { status: 406 });
      },
    },
  });
  return { supabase, updates };
}

test("Öğrendim takes the question off the review list", async () => {
  const { supabase, updates } = fakeDb({ status: "learning", review_count: 2, next_review_at: "2027-01-05" });
  await setLearned(supabase, ID, true, TODAY);
  assert.deepEqual(updates[0].body, { status: "learned", review_count: 2, next_review_at: null });
  assert.match(updates[0].url, new RegExp(`id=eq\\.${ID}`));
});

test("taking it back starts over tomorrow", async () => {
  const { supabase, updates } = fakeDb({ status: "learned", review_count: 5, next_review_at: null });
  await setLearned(supabase, ID, false, TODAY);
  assert.deepEqual(updates[0].body, { status: "learning", review_count: 0, next_review_at: "2027-01-01" });
});

test("taking it back twice keeps the current progress", async () => {
  const row = { status: "learning", review_count: 3, next_review_at: "2027-01-05" };
  const { supabase, updates } = fakeDb(row);
  await setLearned(supabase, ID, false, TODAY);
  assert.deepEqual(updates[0].body, row);
});

test("reporting a solution stores the time, taking it back clears it", async () => {
  const { supabase, updates } = fakeDb({ id: ID });
  await setSolutionReported(supabase, ID, true, new Date("2026-12-31T10:00:00Z"));
  await setSolutionReported(supabase, ID, false, new Date());
  assert.deepEqual(updates.map((u) => u.body), [
    { solution_reported_at: "2026-12-31T10:00:00.000Z" },
    { solution_reported_at: null },
  ]);
});

test("a missing question is an error, not a silent success", async () => {
  const { supabase } = fakeDb(null);
  await assert.rejects(setLearned(supabase, ID, true, TODAY));
  await assert.rejects(setSolutionReported(supabase, ID, true, new Date()));
});
