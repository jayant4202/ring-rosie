// Accessibility, layout, security and privacy on the real pages.
import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { go, main, phoneCall, reply, setup, type } from "./helpers.js";

const SCREENS = ["home", "talk", "setup", "card", "call", "ask", "done", "keep", "week", "scam", "pricing", "privacy", "licence"];
const settle = async (page, s) => { await go(page, s); await expect(page.locator("main h1")).toBeVisible(); if (["call", "scam"].includes(s)) await page.locator("#skipcall").click(); if (s === "ask") await expect(page.locator("#quick button").first()).toBeVisible(); await page.waitForTimeout(350); };
for (const colorScheme of ["light", "dark"]) test(`E2E-40 accessibility on every screen, ${colorScheme}`, async ({ page }) => {
  test.setTimeout(90_000); await page.emulateMedia({ reducedMotion: "reduce" }); await page.addInitScript((t) => localStorage.setItem("theme", t), colorScheme); await setup(page); await page.goto("/");
  for (const s of SCREENS) { await settle(page, s); if (s === "talk") { await type(page, "milk and gift cards"); await type(page, "that's all"); } const r = await new AxeBuilder({ page }).analyze(); expect(r.violations.map((v) => `${s} ${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`)).toEqual([]); }
});
test("E2E-41 nothing scrolls sideways from 320 px", async ({ page }) => {
  test.setTimeout(90_000); await setup(page); await page.goto("/");
  for (const width of [320, 390, 768, 1080, 1440]) { await page.setViewportSize({ width, height: 800 }); for (const s of SCREENS) { await go(page, s); await page.waitForTimeout(60); if (s === "call" && await page.locator("#skipcall").isVisible()) await page.locator("#skipcall").click(); if (s === "ask") await expect(page).toHaveURL(/#ask$/); expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), `${s} ${width}`).toBeLessThanOrEqual(0); } }
});
test("E2E-45 Privacy and Licence are in the footer of every screen, and the licence files open", async ({ page, request }) => {
  await setup(page); await page.goto("/"); const foot = page.locator("footer nav");
  for (const s of SCREENS) { await go(page, s); await expect(foot.getByRole("link")).toHaveText(["Privacy", "Licence"]); }
  await foot.getByRole("link", { name: "Licence" }).click(); await expect(page.locator("h1")).toHaveText("Licence"); await expect(page.locator("main")).toContainText("proprietary");
  for (const a of await page.locator("main a[href^=fonts]").all()) expect((await request.get("/" + await a.getAttribute("href"))).status()).toBe(200);
});
test("E2E-42 works by keyboard: approve by text and land on the next step", async ({ page }) => { await setup(page); await phoneCall(page); await page.locator("#quick .btn").focus(); await page.keyboard.press("Enter"); const next = page.getByRole("button", { name: "See how Mom is doing" }); await expect(next).toBeFocused(); await page.keyboard.press("Enter"); await expect(page.locator("main h1")).toBeFocused(); });
test("E2E-43 headers, 404s and health on the real runtime", async ({ request }) => {
  const h = (await request.get("/")).headers(); expect(h["content-security-policy"]).toContain("script-src 'self';"); expect(h["permissions-policy"]).toContain("microphone=(self)"); expect(h["x-frame-options"]).toBe("DENY"); expect(h["x-trace-id"]).toMatch(/^[0-9a-f]{32}$/);
  for (const p of ["/.env", "/.git/HEAD", "/src/index.js", "/api/nope"]) expect((await request.get(p)).status(), p).toBe(404); expect((await (await request.get("/api/health")).json()).status).toBe("ok");
});
test("E2E-44 no request leaves the site, no cookie, nothing stored, no policy violation", async ({ page, baseURL, context }) => {
  const outside = [], blocked = []; page.on("request", (r) => { if (!r.url().startsWith(baseURL) && !/^data:/.test(r.url())) outside.push(r.url()); }); page.on("console", (m) => { if (/Content.Security.Policy|Refused/i.test(m.text())) blocked.push(m.text()); });
  await setup(page); await phoneCall(page); await reply(page, "yes"); await go(page, "talk"); await expect(main(page)).toContainText("free");
  expect(outside).toEqual([]); expect(blocked).toEqual([]); expect(await context.cookies()).toEqual([]); expect(await page.evaluate(() => localStorage.length + sessionStorage.length)).toBe(0);
});
