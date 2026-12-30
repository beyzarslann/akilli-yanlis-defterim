import assert from "node:assert/strict";
import { test } from "node:test";
import { createClient } from "@supabase/supabase-js";
import { getNotebookRows, getTopicQuestions } from "./notebook-data.ts";
import type { Database } from "./supabase/database.types";

// The real Supabase client, with canned answers instead of a network.
function fakeDb(answer: (url: URL) => Response) {
  const urls: URL[] = [];
  const supabase = createClient<Database>("http://db.test", "key", {
    auth: { persistSession: false },
    global: {
      fetch: async (input) => {
        const url = new URL(String(input));
        urls.push(url);
        return answer(url);
      },
    },
  });
  return { supabase, urls };
}

/** A table of `total` rows on a server that returns at most `max` at a time. */
function table(total: number, max: number) {
  return fakeDb((url) => {
    const offset = Number(url.searchParams.get("offset") ?? 0);
    const limit = Math.min(Number(url.searchParams.get("limit")), max);
    const rows = Array.from({ length: total }, (_, i) => ({ topic_id: `t${i}`, next_review_at: null }));
    return Response.json(rows.slice(offset, offset + limit), {
      headers: { "content-range": `${offset}-*/${total}` },
    });
  });
}

test("one request is enough for a normal notebook", async () => {
  const { supabase, urls } = table(3, 1000);
  assert.equal((await getNotebookRows(supabase)).length, 3);
  assert.equal(urls.length, 1);
  assert.equal(urls[0].searchParams.get("order"), "created_at.desc,id.asc");
});

test("reads every row once, even if the server returns less than asked", async () => {
  for (const max of [1000, 400]) {
    const { supabase } = table(2300, max);
    const ids = (await getNotebookRows(supabase)).map((r) => r.topic_id);
    assert.equal(ids.length, 2300);
    assert.equal(new Set(ids).size, 2300);
  }
});

test("an empty notebook is an empty list", async () => {
  assert.deepEqual(await getNotebookRows(table(0, 1000).supabase), []);
});

const card = (id: string) => ({
  id,
  mistake_type: "dikkatsizlik",
  status: "learning",
  created_at: "2026-12-30T10:00:00+00:00",
  image_path: `user/${id}.jpg`,
});

test("cards get their own photo link; a missing photo hides nothing", async () => {
  const { supabase, urls } = fakeDb((url) =>
    url.pathname.includes("/storage/")
      ? Response.json([
          // Another order on purpose: links are matched by path.
          { path: "user/b.jpg", signedURL: null, error: "not found" },
          { path: "user/a.jpg", signedURL: "/x?token=a", error: null },
        ])
      : Response.json([card("a"), card("b")]),
  );
  const cards = await getTopicQuestions(supabase, "turev", "learning");
  assert.deepEqual(cards.map((c) => c.id), ["a", "b"]);
  assert.match(cards[0].photoUrl ?? "", /token=a/);
  assert.equal(cards[1].photoUrl, null);
  assert.equal(urls[0].searchParams.get("topic_id"), "eq.turev");
  assert.equal(urls[0].searchParams.get("status"), "eq.learning");
  assert.equal(urls.length, 2); // all photos in one request
});

test("all statuses: no filter; no questions: no photo request", async () => {
  const { supabase, urls } = fakeDb(() => Response.json([]));
  assert.deepEqual(await getTopicQuestions(supabase, "turev", null), []);
  assert.equal(urls[0].searchParams.has("status"), false);
  assert.equal(urls.length, 1);
});

test("if all photo links fail, the cards still come", async (t) => {
  t.mock.method(console, "error", () => {});
  const { supabase } = fakeDb((url) =>
    url.pathname.includes("/storage/")
      ? Response.json({ message: "down" }, { status: 400 })
      : Response.json([card("a")]),
  );
  assert.equal((await getTopicQuestions(supabase, "turev", null))[0].photoUrl, null);
});

test("database errors are thrown, not shown as an empty notebook", async () => {
  const { supabase } = fakeDb(() => Response.json({ code: "42501", message: "no" }, { status: 403 }));
  await assert.rejects(getNotebookRows(supabase));
  await assert.rejects(getTopicQuestions(supabase, "turev", null));
});
