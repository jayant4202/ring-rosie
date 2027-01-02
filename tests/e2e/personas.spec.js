// Found on 2 January 2027 by testers acting as seven kinds of visitor (docs/engineering/TESTING.md). Each fault stays fixed.
import { expect, test } from "@playwright/test";
import { go, main, notes, phoneCall, reply, rosie, setLimit, setup, thread, type, watch } from "./helpers.js";

const button = (page, name) => page.getByRole("button", { name, exact: true });
const order = async (page, text) => { await type(page, `${text}, that's all`); await type(page, "yes"); await expect(page.locator(".notif")).toBeVisible(); };
const setUp = async (page, limit, name) => { await go(page, "setup"); await setLimit(page, limit); if (name) await page.locator("#name").fill(name); await button(page, "Get Rosie’s number").click(); await expect(page).toHaveURL(/#card$/); };
const family = async (page, limit) => { await setup(page); await phoneCall(page); await reply(page, "not this time"); await button(page, "See what Rosie did").click(); await button(page, "Keep Rosie for Mom").click(); await button(page, "Keep Rosie").click(); await setLimit(page, limit); await button(page, "Ask Rosie for something").click(); await expect(page.locator("#say")).toBeVisible(); };

test("E2E-70 Back after a new setup can't order or ask for something nobody requested", async ({ page }) => {
  await setup(page); await page.goto("/#talk"); await order(page, "milk"); await button(page, "Open the text").click(); await expect(thread(page)).toContainText("$14.20");
  await setUp(page, 100, "Frank"); await page.goBack(); await page.goBack(); await expect(page).toHaveURL(/#home$/); await expect(main(page)).not.toContainText("gone ahead"); expect(await page.evaluate(() => window.RR_EVENTS.some((e) => e.name === "approved"))).toBe(false);
});
test("E2E-71 Start again, then Back or a typed address, shows no approval", async ({ page }) => {
  await setup(page); await phoneCall(page); await button(page, "Start again").click(); await expect(page).toHaveURL(/#home$/); await page.goBack(); await expect(page).toHaveURL(/#home$/); await go(page, "ask"); await expect(page).toHaveURL(/#home$/); await expect(main(page)).toContainText("Mom calls Rosie");
});
test("E2E-72 moving the limit never approves a text that is waiting, or changes its total", async ({ page }) => {
  await setup(page); await phoneCall(page); await reply(page, "no tea"); await expect(thread(page)).toContainText("The total is $53.90"); await go(page, "setup"); await setLimit(page, 100); await page.goBack();
  await expect(button(page, "Yes, $53.90 is fine")).toBeVisible(); await expect(thread(page)).not.toContainText("gone ahead");
});
test("E2E-73 what Rosie says she has ordered stays ordered, counts towards the day, and is told even if the text wasn't opened", async ({ page }) => {
  await family(page, 40); await order(page, "milk and bread"); await expect(page.locator(".notif")).toContainText("gone ahead with the groceries"); expect(await notes(page)).toEqual(["Milk, ordered", "Bread, ordered"]);
  await order(page, "milk and bread"); await expect(page.locator(".notif")).toContainText("gone ahead"); await order(page, "milk and bread"); await expect(page.locator(".notif")).toContainText("Is it OK");
  await button(page, "Open the text").click(); await expect(thread(page)).toContainText("You let me spend $40 a day without asking, and $36.20 of it is used. That’s $18.10 in all."); expect((await thread(page).innerText()).match(/gone ahead with the groceries, \$18\.10/g)).toHaveLength(2);
});
test("E2E-74 a booked ride is never taken back when something else is asked for", async ({ page }) => {
  await family(page, 50); await order(page, "ride to Dr. Patel Thursday at ten"); await expect(page.locator(".notif")).toContainText("gone ahead with the rides"); await order(page, "milk and bread"); await button(page, "Open the text").click();
  await expect(page.locator("#quick button").first()).toBeVisible(); await expect(thread(page)).toContainText("gone ahead with the rides, $35.00"); await expect(thread(page)).toContainText("$18.10 in all"); await reply(page, "cancel the ride"); await expect(thread(page)).toContainText("I didn’t follow that"); await reply(page, "no"); await expect(thread(page)).toContainText("I won’t order");
});
test("E2E-75 part of an order inside the limit: the ordered part can't be changed by text, and Rosie says why", async ({ page }) => {
  await setup(page); await page.goto("/"); await setUp(page, 30); await go(page, "call"); await button(page, "Skip to the end").click(); await button(page, "Open the text").click(); await reply(page, "skip the bananas"); await expect(thread(page)).toContainText("I’ve already ordered the groceries");
});
test("E2E-76 the one free errand is one, however it was ordered", async ({ page }) => {
  await setup(page); await page.goto("/"); await setUp(page, 60); await go(page, "talk"); await order(page, "milk"); await type(page, "bread, that's all"); await type(page, "yes"); await expect(page).toHaveURL(/#keep$/);
  await button(page, "Keep Rosie").click(); await expect(main(page)).toContainText("nothing was charged"); await button(page, "Ask Rosie for something").click(); await expect.poll(() => notes(page)).toEqual(["Bread"]);
});
test("E2E-77 Back to a finished call shows it finished, and doesn't ring or order again", async ({ page }) => {
  await setup(page); await phoneCall(page); await page.goBack(); await expect(button(page, "Open the text")).toBeVisible(); await expect(page.locator("#notes li")).toHaveCount(7); await expect(page.locator("#skipcall")).toBeHidden(); await button(page, "Open the text").click(); await expect(button(page, "Yes, $60.30 is fine")).toBeVisible();
});
test("E2E-78 Change something asks what to change, and the keyboard stays in place", async ({ page }) => {
  await setup(page); await page.goto("/#talk"); await type(page, "milk and bread"); await button(page, "That’s everything").focus(); await page.keyboard.press("Enter"); await expect(button(page, "Yes, that’s right")).toBeFocused();
  await button(page, "Change something").focus(); await page.keyboard.press("Enter"); await expect(rosie(page)).toContainText("What should I change?"); await expect(page.locator("#say")).toBeFocused(); await page.keyboard.type("no bread"); await page.keyboard.press("Enter"); expect(await notes(page)).toEqual(["Milk"]);
  await button(page, "That’s everything").focus(); await page.keyboard.press("Enter"); await page.keyboard.press("Enter"); await expect(button(page, "Open the text")).toBeFocused(); await expect(page.locator("#told")).toContainText("That’s $14.20");
});
test("E2E-79 at 200% zoom the box you type in stays on screen with Rosie's answer", async ({ page }) => {
  await page.setViewportSize({ width: 640, height: 400 }); await setup(page); await page.goto("/#talk"); for (const t of ["milk", "bread", "eggs"]) { await type(page, t); await page.waitForTimeout(150); await expect(page.locator("#say")).toBeInViewport(); await expect(page.locator("#say")).toBeFocused(); }
});
test("E2E-80 a reload says the setup is gone instead of showing someone else's name", async ({ page }) => {
  await setup(page); await page.goto("/"); await setUp(page, 40, "Ramesh"); await expect(main(page)).toContainText("Ramesh’s fridge"); await page.reload(); await expect(page).toHaveURL(/#home$/); await expect(main(page)).toContainText("cleared your setup"); await go(page, "pricing"); await go(page, "home"); await expect(main(page)).not.toContainText("cleared your setup");
});
test("E2E-81 an emergency reaches the family, by voice and by text", async ({ page }) => {
  await setup(page); await page.goto("/#talk"); await page.getByLabel("Joan is talking").check(); await type(page, "I took too many pills"); await expect(rosie(page)).toContainText("call 911"); await expect(page.locator(".alert")).toContainText("may be in danger"); expect(await notes(page)).toEqual(["Nothing yet"]);
  await order(page, "milk"); await expect(page.locator(".alert")).toHaveCount(0); await button(page, "Open the text").click(); await expect(thread(page)).toContainText("Please call her now"); await reply(page, "she has chest pain"); await expect(thread(page)).toContainText("call 911 now"); await expect(thread(page)).not.toContainText("approved");
});
test("E2E-82 a thumbs-down next to a yes doesn't spend", async ({ page }) => { await setup(page); await phoneCall(page); for (const t of ["yes 👎", "👍👎", "yes ❌"]) { await reply(page, t); await expect(page.locator("#quick button").first()).toBeVisible(); } await expect(thread(page)).not.toContainText("approved"); await reply(page, "yes 👍"); await expect(thread(page)).toContainText("approved"); });
test("E2E-83 very long words and odd names don't break the page", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 }); await setup(page); const problems = watch(page); await page.goto("/"); await go(page, "setup"); await page.locator("#name").fill("\u200b\u200b"); await button(page, "Get Rosie’s number").click(); await expect(page.locator("#e-name")).toContainText("first name");
  await page.locator("#name").fill("W".repeat(24)); await button(page, "Get Rosie’s number").click(); const fits = () => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth); expect(await fits()).toBe(true); await go(page, "talk"); await type(page, "x".repeat(400)); expect(await fits()).toBe(true); await type(page, "{ending} milk"); await expect(page.locator("#talk")).toContainText("{ending} milk"); expect(problems).toEqual([]);
});
test("E2E-84 the plan can be stopped, and nothing claims a charge", async ({ page }) => { await setup(page); await page.goto("/#pricing"); await go(page, "keep"); await button(page, "Keep Rosie").click(); await button(page, "Stop the plan").click(); await expect(page).toHaveURL(/#home$/); await go(page, "week"); await expect(button(page, "Stop the plan")).toHaveCount(0); });
