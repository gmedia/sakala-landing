import assert from "node:assert/strict";
import { test } from "node:test";
import {
  parseReference,
  parseRejection,
  saveDraft,
  submittedLength,
  takeDraft,
} from "../src/lib/abuse-report.ts";

function memoryStorage(): Storage {
  const items = new Map<string, string>();
  return {
    get length() {
      return items.size;
    },
    clear: () => items.clear(),
    key: (index) => [...items.keys()][index] ?? null,
    getItem: (key) => items.get(key) ?? null,
    setItem: (key, value) => void items.set(key, value),
    removeItem: (key) => void items.delete(key),
  };
}

test("no rejection without an error code", () => {
  assert.equal(parseRejection(""), null);
  assert.equal(parseRejection("?fields=category"), null);
});

test("each error code of the contract is recognised", () => {
  for (const code of ["captcha", "rate_limited", "unavailable"]) {
    assert.deepEqual(parseRejection(`?error=${code}`), {
      error: code,
      fields: [],
    });
  }
});

test("invalid keeps known field names only, in form order", () => {
  assert.deepEqual(
    parseRejection("?error=invalid&fields=description,%3Cb%3E,target_url,lang"),
    { error: "invalid", fields: ["target_url", "description"] },
  );
  assert.deepEqual(parseRejection("?error=invalid"), {
    error: "invalid",
    fields: [],
  });
});

test("an unknown code is shown as a failure on our side", () => {
  assert.equal(parseRejection("?error=toString")?.error, "unavailable");
});

test("only a report number is accepted as a reference", () => {
  assert.equal(parseReference("?ref=LP-7KQ2M9XWTB"), "LP-7KQ2M9XWTB");
  assert.equal(parseReference("?ref=Telepon+0812"), null);
  assert.equal(parseReference("?ref=LP-<img>"), null);
  assert.equal(parseReference(""), null);
});

test("length is counted the way the form is submitted", () => {
  assert.equal(submittedLength("a\nb"), 4);
  assert.equal(submittedLength("a\r\nb"), 4);
  assert.equal(submittedLength("🙂"), 1);
});

test("a draft is returned once and then gone", () => {
  const storage = memoryStorage();
  saveDraft(storage, { target_url: "contoh.sakala.app", reporter_name: "" });
  assert.deepEqual(takeDraft(storage), { target_url: "contoh.sakala.app" });
  assert.equal(storage.length, 0);
  assert.equal(takeDraft(storage), null);
});

test("a damaged or foreign draft is ignored", () => {
  const storage = memoryStorage();
  for (const value of ["{", "null", '"x"', '{"website":"x","category":3}']) {
    storage.setItem("sakala:laporan", value);
    assert.equal(takeDraft(storage), null);
    assert.equal(storage.length, 0);
  }
});
