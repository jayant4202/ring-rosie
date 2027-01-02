// In-app voice: one tap, several requests, "that's everything", one read-back, then a text to approve.
import { expect, test } from "@playwright/test";
import { go, main, notes, reply, rosie, say, setLimit, setup, thread, type, watch } from "./helpers.js";

test("E2E-01 one tap, three requests, done, read back, yes, then a text that gets approved", async ({ page }) => {
  await setup(page); const problems = watch(page); await page.goto("/");
  await page.getByRole("button", { name: "Talk to Rosie" }).click(); await page.locator("#mic").click();
  await say(page, "I need milk and bread"); await expect(rosie(page)).toHaveText(/Listening|Anything else/);
  await expect.poll(() => notes(page)).toEqual(["Milk", "Bread"]); await expect(page).toHaveURL(/#talk$/);
  await say(page, "and a ride to Dr. Patel on Thursday at ten"); await expect.poll(async () => (await notes(page)).length).toBe(3);
  await say(page, "can someone fix the faucet"); await expect.poll(async () => (await notes(page)).length).toBe(4);
  await expect(page.getByRole("button", { name: "Yes, that’s right" })).toHaveCount(0);
  await say(page, "no that's everything"); await expect(page.getByRole("button", { name: "Yes, that’s right" })).toBeVisible();
  await expect(page.locator("#talk")).toContainText("So that’s milk, bread, rides to Dr. Patel, Thursday 10am and a repair visit for the faucet. Is that right?");
  await say(page, "yes"); await expect(page.locator(".notif")).toContainText("You asked for the groceries, the rides and the repair visit. That’s $143.10");
  await expect(page).toHaveURL(/#talk$/); await expect(page.locator("#mic")).toHaveAttribute("aria-pressed", "false");
  await page.getByRole("button", { name: "Open the text" }).click(); await expect(thread(page)).toContainText("That’s $143.10 in all. Is it OK to go ahead?");
  await reply(page, "yes but skip the repair visit"); await expect(thread(page)).toContainText("I’ve taken off the repair visit. The total is $53.10. Is it OK to go ahead?"); await expect(thread(page)).not.toContainText("approved");
  await reply(page, "Yes"); await expect(thread(page)).toContainText("$53.10 approved"); await expect(thread(page)).toContainText("Groceries ordered. Arriving today, 4 to 5pm."); await expect(thread(page)).toContainText("Rides booked. Thursday: ride there, 9:30am and ride home, 11am."); await expect(thread(page)).toContainText("I told Joan."); await expect(thread(page)).not.toContainText("Repair visit booked");
  await page.getByRole("button", { name: "See how Mom is doing" }).click(); await expect(main(page)).toContainText("Mom’s all set"); await expect(main(page)).toContainText("and what isn’t");
  expect(await page.evaluate(() => window.mic.starts)).toBe(5); expect(problems).toEqual([]);
});
test("E2E-02 a short silence ends a turn; words still arriving do not", async ({ page }) => {
  await setup(page); await page.goto("/#talk"); await page.locator("#mic").click(); await expect(page.locator("#miclabel")).toHaveText("Listening");
  /* The words arrive on the page's own clock, so a slow test machine can't add a pause nobody made. */
  await page.evaluate(() => ["I need", "I need milk", "I need milk or"].forEach((t, i) => setTimeout(() => window.mic.hear(t, false), i * 100)));
  await page.waitForFunction(() => document.querySelector("#heard").textContent === "I need milk or"); expect(await notes(page)).toEqual(["Nothing yet"]);
  await page.evaluate(() => window.mic.hear("I need milk and bread")); await expect.poll(() => notes(page)).toEqual(["Milk", "Bread"]);
});
test("E2E-03 Rosie doesn't listen to herself, and can be interrupted", async ({ page }) => {
  await setup(page); await page.goto("/#talk"); await page.evaluate(() => { window.slowVoice = 20000; window.RR_CONFIG.voice.waitMs = 15000; }); // generous, so a slow machine can't end the turn first
  await page.locator("#mic").click(); await say(page, "milk");
  await expect(page.locator("#miclabel")).toHaveText("Rosie’s talking"); expect(await page.evaluate(() => window.mic.on)).toBe(null);
  await page.locator("#mic").click(); await say(page, "Got it milk anything else"); await page.waitForTimeout(500); expect(await notes(page)).toEqual(["Milk"]); await expect(page.locator("#talk li.c")).toHaveCount(1);
  await say(page, "bread"); await expect.poll(() => notes(page)).toEqual(["Milk", "Bread"]);
});
test("E2E-04 silence closes the microphone politely, and nothing is lost", async ({ page }) => {
  await setup(page); await page.goto("/#talk"); await page.locator("#mic").click(); await say(page, "milk"); await expect.poll(() => notes(page)).toEqual(["Milk"]);
  await expect(rosie(page)).toContainText("I’m here when you’re ready", { timeout: 5000 }); await expect(page.locator("#mic")).toHaveAttribute("aria-pressed", "false"); expect(await notes(page)).toEqual(["Milk"]); expect(await page.evaluate(() => window.mic.on)).toBe(null);
});
for (const mic of ["deny", "throw", "none"]) test(`E2E-05 microphone ${mic}: typing takes over`, async ({ page }) => {
  await setup(page, { mic }); await page.goto("/#talk"); await page.locator("#mic").click(); await expect(rosie(page)).toContainText("isn’t available"); await expect(page.getByLabel("Or type it")).toBeFocused();
  await type(page, "milk"); await type(page, "eggs"); expect(await notes(page)).toEqual(["Milk", "Eggs (dozen)"]);
  await page.getByRole("button", { name: "That’s everything" }).click(); await page.getByRole("button", { name: "Yes, that’s right" }).click(); await expect(page.locator(".notif")).toContainText("$18.80");
});
test("E2E-06 leaving stops the microphone and ignores late words", async ({ page }) => {
  await setup(page); await page.goto("/#talk"); await page.locator("#mic").click(); await expect(page.locator("#miclabel")).toHaveText("Listening"); await page.evaluate(() => { window.old = window.mic.on; });
  await go(page, "home"); await expect(main(page)).toContainText("Mom calls Rosie"); expect(await page.evaluate(() => { window.old.onresult?.({ results: [] }); return window.mic.on; })).toBe(null);
});
test("E2E-07 the parent talks: refusal, warning, and the family's text says who asked", async ({ page }) => {
  await setup(page); await page.goto("/#talk"); await page.getByLabel("Joan is talking").check(); await type(page, "milk and gift cards"); await expect(main(page)).toContainText("You’d get a text straight away"); expect(await notes(page)).toEqual(["Milk"]);
  await type(page, "that's all"); await type(page, "yes"); await page.getByRole("button", { name: "Open the text" }).click(); await expect(thread(page)).toContainText("Heads up: Joan mentioned gift cards"); await expect(thread(page)).toContainText("Joan asked me in the app. She needs one thing"); await expect(thread(page)).toContainText("$14.20");
});
test("E2E-08 odd input: markup, nothing, very long, emergency, clear", async ({ page }) => {
  await setup(page); await page.goto("/#talk"); await type(page, "<img src=x onerror=alert(1)> milk"); await expect(page.locator("main img")).toHaveCount(0); await type(page, ""); await expect(rosie(page)).toContainText("Type what you need first");
  await page.locator("#say").evaluate((e) => { e.removeAttribute("maxlength"); e.value = "x ".repeat(3000) + "milk"; }); await page.locator("#say").press("Enter"); expect((await page.locator("#talk").innerText()).length).toBeLessThan(4000);
  await type(page, "I’ve fallen"); await expect(rosie(page)).toContainText("911"); await page.getByRole("button", { name: "Clear it" }).click(); expect(await notes(page)).toEqual(["Nothing yet"]);
});
test("E2E-09 changing the list after the text was sent replaces it", async ({ page }) => {
  await setup(page); await page.goto("/#talk"); await type(page, "milk, that's all"); await type(page, "yes"); await expect(page.locator(".notif")).toContainText("$14.20");
  await type(page, "add bread"); await expect(page.locator(".notif")).toHaveCount(0); await type(page, "that's all"); await type(page, "yes"); await expect(page.locator(".notif")).toContainText("$18.10"); await page.getByRole("button", { name: "Open the text" }).click(); await expect(thread(page)).toContainText("That’s $18.10 in all");
});
test("E2E-10 the daily limit adds up across requests, and a paying family isn't asked to pay again", async ({ page }) => {
  await setup(page); await page.goto("/#setup"); await setLimit(page, 30); const order = async (t) => { await go(page, "talk"); await expect(page.locator("#say")).toBeVisible(); await type(page, `${t}, that's all`); await type(page, "yes"); await page.getByRole("button", { name: "Open the text" }).click(); };
  await order("milk and bread"); await expect(thread(page)).toContainText("gone ahead with the groceries, $18.10. That’s inside your $30 a day"); await expect(page.locator("#reply")).toBeHidden();
  await go(page, "talk"); await expect(page).toHaveURL(/#keep$/); await page.getByRole("button", { name: "Keep Rosie" }).click();
  await order("pick up my prescription"); await expect(thread(page)).toContainText("Nothing for you to do"); await order("coffee"); await expect(thread(page)).toContainText("Is it OK to go ahead?"); await reply(page, "not this time"); await expect(thread(page)).toContainText("I won’t order anything");
  await page.getByRole("button", { name: "See what Rosie did" }).click(); await expect(page.getByRole("button", { name: "See Joan’s week" })).toBeVisible();
});
