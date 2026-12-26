// The theme picker works as on jayantgoswami.com: dark first, light or system on request, remembered.
import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { watch } from "./helpers.js";
const LIGHT = "rgb(255, 255, 255)", DARK = "rgb(33, 6, 27)";
const toggle = (page) => page.locator("[data-theme-toggle]");
const pick = async (page, name) => { await toggle(page).click(); await page.getByRole("menuitemradio", { name }).click(); };
const back = (page) => expect(page.locator("body"));

test("E2E-50 dark is the default, a choice is remembered and reaches the 404 page", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light" }); const problems = watch(page); await page.goto("/"); await back(page).toHaveCSS("background-color", DARK); await expect(toggle(page)).toHaveAccessibleName("Change theme (current: Dark)");
  await pick(page, "Light"); await expect(toggle(page)).toBeFocused(); await back(page).toHaveCSS("background-color", LIGHT); await page.reload(); await back(page).toHaveCSS("background-color", LIGHT); expect(problems).toEqual([]);
  await page.goto("/nothing-here"); await expect(page.locator("h1")).toContainText("nothing at this address"); await back(page).toHaveCSS("background-color", LIGHT); expect((await new AxeBuilder({ page }).analyze()).violations.map((v) => v.id)).toEqual([]);
});
test("E2E-51 system follows the device", async ({ page }) => { await page.emulateMedia({ colorScheme: "light" }); await page.goto("/"); await pick(page, "System"); await back(page).toHaveCSS("background-color", LIGHT); await page.emulateMedia({ colorScheme: "dark" }); await back(page).toHaveCSS("background-color", DARK); });
test("E2E-52 the menu works from the keyboard and has readable contrast", async ({ page }) => {
  await page.goto("/"); await toggle(page).focus(); await page.keyboard.press("ArrowDown"); await expect(page.getByRole("menuitemradio", { name: "Dark" })).toBeFocused(); expect((await new AxeBuilder({ page }).analyze()).violations.map((v) => v.id)).toEqual([]);
  await page.keyboard.press("ArrowDown"); await expect(page.getByRole("menuitemradio", { name: "Light" })).toBeFocused(); await page.keyboard.press("Escape"); await expect(page.locator("#theme-menu")).toBeHidden(); await expect(toggle(page)).toBeFocused();
});
test("E2E-53 open tabs stay in step, a bad saved value falls back to dark, and changing theme keeps your place", async ({ page, context }) => {
  await page.goto("/#pricing"); const other = await context.newPage(); await other.goto("/"); await pick(other, "Light"); await back(page).toHaveCSS("background-color", LIGHT); await expect(page).toHaveURL(/#pricing$/); await page.evaluate(() => localStorage.setItem("theme", "constructor")); await page.reload(); await back(page).toHaveCSS("background-color", DARK);
});
