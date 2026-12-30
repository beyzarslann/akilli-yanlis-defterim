import assert from "node:assert/strict";
import { test } from "node:test";
import { matchesSearch } from "./search.ts";

test("Turkish letters and case do not matter", () => {
  for (const [text, query] of [
    ["Türev", "turev"],
    ["Türev", "TÜREV"],
    ["İntegral", "INTEGRAL"],
    ["İntegral", "integral"],
    ["Işık", "isik"],
    ["Çember", "cember"],
    ["Doğru", "DOGRU"],
    ["Turev", "türev"], // the other way around works too
  ]) {
    assert.ok(matchesSearch(text, query), `${query} → ${text}`);
  }
});

test("i, İ, ı and I all find each other", () => {
  const letters = ["i", "İ", "ı", "I"];
  for (const a of letters) {
    for (const b of letters) assert.ok(matchesSearch(`x${a}y`, `X${b}Y`), `${b} → ${a}`);
  }
});

test("letters typed as letter + mark match too (some phones and Macs)", () => {
  assert.ok(matchesSearch("Türev", "türev".normalize("NFD")));
  assert.ok(matchesSearch("Türev".normalize("NFD"), "türev"));
});

test("part of a word is enough, and words may come in any order", () => {
  assert.ok(matchesSearch("Limit ve Süreklilik", "surek"));
  assert.ok(matchesSearch("Limit ve Süreklilik", "  süreklilik   limit "));
  assert.ok(!matchesSearch("Limit ve Süreklilik", "limit türev"));
});

test("symbols are plain text, not a pattern", () => {
  assert.ok(!matchesSearch("Türev", ".*"));
  assert.ok(matchesSearch("Felsefe: MÖ 6. yy", "6."));
});
