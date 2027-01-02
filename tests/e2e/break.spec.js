// Attempts to break the journey. Each of these once did something wrong (0.4.0 and earlier) or guards a promise.
import { expect, test } from "@playwright/test";
import { go, main, notes, reply, rosie, setup, thread, type, watch } from "./helpers.js";

const order = async (page, ...items) => { await go(page, "talk"); for (const t of [...items, "that's everything", "yes"]) await type(page, t); };
const approve = async (page) => { await order(page, "milk"); await page.getByRole("button", { name: "Open the text" }).click(); await reply(page, "yes"); await expect(page.getByRole("button", { name: "See how Mom is doing" })).toBeVisible(); };

test("E2E-60 a pause after “and” doesn't cut the sentence, even if the browser stops listening", async ({ page }) => {
  await setup(page); await page.goto("/#talk"); await page.locator("#mic").click(); await expect(page.locator("#miclabel")).toHaveText("Listening");
  await page.evaluate(() => new Promise((done) => { const m = window.mic; m.hear("I need milk and"); setTimeout(() => m.on.onend(), 100); setTimeout(() => { m.hear("bread"); done(); }, 500); }));
  await expect.poll(() => notes(page)).toEqual(["Milk", "Bread"]);
});
test("E2E-61 nothing says ordered before a yes", async ({ page }) => { await setup(page); await page.goto("/"); await go(page, "done"); await expect(page).toHaveURL(/#home$/); await expect(main(page)).not.toContainText("ordered"); });
test("E2E-62 a question mark is not a yes", async ({ page }) => {
  await setup(page); await page.goto("/"); await order(page, "milk"); await page.getByRole("button", { name: "Open the text" }).click(); await reply(page, "yes?");
  await expect(thread(page)).toContainText("The groceries $14.20. The total is $14.20. Is it OK to go ahead?"); await expect(thread(page)).not.toContainText("approved");
});
test("E2E-63 Back works after approving, and three taps approve once", async ({ page }) => {
  await setup(page); const problems = watch(page); await page.goto("/"); await order(page, "milk"); await page.getByRole("button", { name: "Open the text" }).click(); await expect(page.locator("#quick button").first()).toBeVisible();
  await page.locator("#quick .btn").evaluate((b) => { b.click(); b.click(); b.click(); }); await expect(page.locator("#quick [data-go]")).toBeVisible(); expect((await thread(page).innerText()).match(/approved/g)).toHaveLength(1);
  await page.goBack(); await expect(page).toHaveURL(/#keep$/); await page.goBack(); await expect(page).not.toHaveURL(/#(?:keep|talk)$/); expect(problems).toEqual([]);
});
test("E2E-64 a list being changed can't be approved from the old text", async ({ page }) => {
  await setup(page); await page.goto("/"); await order(page, "milk"); await type(page, "bread"); await go(page, "ask"); await expect(page).toHaveURL(/#talk$/); expect(await notes(page)).toEqual(["Milk", "Bread"]);
  await type(page, "that's everything"); await type(page, "yes"); await page.getByRole("button", { name: "Open the text" }).click(); await expect(thread(page)).toContainText("Bread");
});
test("E2E-65 leaving while Rosie talks causes no error", async ({ page }) => {
  await setup(page); const problems = watch(page); await page.goto("/#talk"); await page.evaluate(() => { window.slowVoice = 200; }); await type(page, "milk"); await go(page, "home"); await page.waitForTimeout(600); expect(problems).toEqual([]);
});
test("E2E-66 odd names are shown exactly as typed", async ({ page }) => {
  await setup(page); await page.goto("/"); for (const name of ["$&$1", "{ending}", "<img src=x>", "مريم"]) { await go(page, "setup"); await page.locator("#name").fill(name); await page.getByRole("button", { name: "Get Rosie’s number" }).click(); await go(page, "call"); await page.getByRole("button", { name: "Skip to the end" }).click(); await expect(page.locator("#talk li").first()).toContainText(`Hello ${name}, it’s Rosie`); await expect(main(page).locator("img")).toHaveCount(0); }
});
test("E2E-67 every button and link is easy to tap, from 280 px wide", async ({ page }) => {
  await page.setViewportSize({ width: 280, height: 640 }); await setup(page); await page.goto("/");
  for (const s of ["home", "setup", "card", "call", "talk", "ask", "keep", "week", "privacy", "licence"]) { await go(page, s); await expect(page.locator("h1")).toBeVisible(); if (s === "call") await page.locator("#skipcall").click(); expect(await page.evaluate(() => [...document.querySelectorAll("button,a,input:not([type=radio]):not([type=range])")].filter((e) => { const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1 && r.height < 24; }).map((e) => e.textContent)), s).toEqual([]); expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), s).toBe(true); }
});
test("E2E-68 an amount change by text is explained, not mistaken for a yes or a no", async ({ page }) => {
  await setup(page); await page.goto("/"); await order(page, "two bananas and milk"); await page.getByRole("button", { name: "Open the text" }).click(); await reply(page, "only one banana"); await expect(thread(page)).toContainText("I can’t change how many, so nothing has changed"); await expect(thread(page)).not.toContainText("approved");
});
test("E2E-69 an emergency said in passing still gets 911", async ({ page }) => { await setup(page); await page.goto("/#talk"); await type(page, "milk please, and I smell gas"); await expect(rosie(page)).toContainText("call 911"); });
