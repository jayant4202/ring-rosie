import { expect } from "@playwright/test";

/** Fast timings, a silent voice and a microphone the test can speak into. */
export async function setup(page, { mic = "ok" } = {}) {
  await page.addInitScript((mode) => {
    let conf; Object.defineProperty(window, "RR_CONFIG", { get: () => conf, set: (c) => { c.timing = { charMs: 5, minLineMs: 30, stepMs: 60, textMs: 30 }; Object.assign(c.voice, { pauseMs: 250, midMs: 900, waitMs: 1500 }); conf = c; } });
    window.spoken = [];
    Object.defineProperty(window, "speechSynthesis", { value: { getVoices: () => [], cancel() { const u = this.u; this.u = null; u?.onerror?.(); }, speak(u) { this.u = u; window.spoken.push(u.text); setTimeout(() => { if (this.u === u) { this.u = null; u.onend?.(); } }, window.slowVoice || 40); } }, configurable: true });
    window.SpeechSynthesisUtterance = class { constructor(t) { this.text = t; } };
    window.mic = { on: null, starts: 0, hear(text, final = true) { const r = [{ transcript: text }]; r.isFinal = final; this.on?.onresult?.({ results: [r] }); } };
    const SR = class {
      start() { if (mode === "throw") throw new Error("no"); window.mic.starts++; if (mode === "deny") return void setTimeout(() => this.onerror?.({ error: "not-allowed" }), 10); window.mic.on = this; }
      stop() { if (window.mic.on === this) window.mic.on = null; setTimeout(() => this.onend?.(), 5); }
      abort() { this.stop(); }
    };
    window.SpeechRecognition = window.webkitSpeechRecognition = mode === "none" ? undefined : SR;
  }, mic);
}
export const main = (page) => page.locator("main");
export const go = (page, hash) => page.evaluate((h) => { location.hash = h; }, hash);
/** Says one thing out loud, after Rosie has started listening. */
export async function say(page, text) { await expect(page.locator("#miclabel")).toHaveText("Listening"); await page.waitForFunction(() => window.mic.on); await page.evaluate((t) => window.mic.hear(t), text); }
export async function type(page, text) { await page.getByLabel("Or type it").fill(text); await page.getByLabel("Or type it").press("Enter"); }
export const notes = (page) => page.locator("#notes li").allInnerTexts();
export const rosie = (page) => page.locator("#heard");
export const thread = (page) => page.locator("#thread");
export async function reply(page, text) { await expect(page.locator("#quick button").first()).toBeVisible(); await page.getByLabel("Reply to Rosie").fill(text); await page.getByLabel("Reply to Rosie").press("Enter"); }
/** The sample phone call, up to the family's texts. */
export async function phoneCall(page) { await page.goto("/#call"); await page.getByRole("button", { name: "Skip to the end" }).click(); await page.getByRole("button", { name: "Open the text" }).click(); await expect(page.locator("#quick button").first()).toBeVisible(); }
export async function setLimit(page, value) { await page.locator("#limit").evaluate((l, v) => { l.value = v; l.dispatchEvent(new Event("input")); }, value); }
export function watch(page) { const p = []; page.on("pageerror", (e) => p.push(e.message)); page.on("console", (m) => { if (m.type() === "error") p.push(m.text()); }); return p; }
