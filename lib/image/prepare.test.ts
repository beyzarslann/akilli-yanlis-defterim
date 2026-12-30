// Only the pure parts. Decoding and canvas need a real browser.
import assert from "node:assert/strict";
import { describe, test } from "node:test";

import { fitWithin, looksLikeHeic } from "./prepare.ts";

describe("fitWithin", () => {
  test("scales the longest side down and keeps the ratio", () => {
    assert.deepEqual(fitWithin(4000, 3000, 1600), { width: 1600, height: 1200 });
    assert.deepEqual(fitWithin(3000, 4000, 1600), { width: 1200, height: 1600 });
  });

  test("never scales up", () => {
    assert.deepEqual(fitWithin(800, 600, 1600), { width: 800, height: 600 });
  });

  test("very thin images keep at least 1px", () => {
    assert.deepEqual(fitWithin(10000, 2, 1600), { width: 1600, height: 1 });
  });
});

describe("looksLikeHeic", () => {
  const withHeader = (text: string) => new Blob(["\0\0\0\x18", text]);

  test("accepts HEIC brands", async () => {
    assert.equal(await looksLikeHeic(withHeader("ftypheic")), true);
    assert.equal(await looksLikeHeic(withHeader("ftypmif1")), true);
  });

  test("rejects other files", async () => {
    assert.equal(await looksLikeHeic(withHeader("ftypisom")), false); // MP4
    assert.equal(await looksLikeHeic(new Blob(["just some plain text"])), false);
    assert.equal(await looksLikeHeic(new Blob([])), false);
  });
});
