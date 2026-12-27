// Every numbered test case must be described in docs/engineering/TESTING.md, so the catalogue can't fall behind the code.
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { test } from "node:test";
const root = new URL("../../", import.meta.url), read = (p) => readFileSync(new URL(p, root), "utf8");
const code = ["tests/unit/", "tests/e2e/"].flatMap((d) => readdirSync(new URL(d, root)).map((f) => read(d + f))).join("\n");
const ids = [...new Set([...code.matchAll(/test\([`"]((?:TALK|API|E2E|DOC)-\d+)/g)].map((m) => m[1]))];
const listed = [...read("docs/engineering/TESTING.md").matchAll(/^\| ((?:TALK|API|E2E|DOC)-\d+) \|/gm)].map((m) => m[1]);
test("DOC-01 every numbered test is in the catalogue once, and nothing else is", () => { assert.ok(ids.length > 50); assert.deepEqual([...listed].sort(), [...ids].sort()); });
