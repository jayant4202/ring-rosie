// TALK: Rosie keeps listening until "that's everything". REPLY: what a texted answer means.
import assert from "node:assert/strict";
import { test } from "node:test";
import { V, talk } from "./load.mjs";

test("TALK-01 one request is never treated as the whole list", () => {
  const r = talk("I need milk and bread");
  assert.match(r.say, /^Got it: milk and bread\. Anything else\?$/); assert.ok(!r.check && !r.confirmed);
});
test("TALK-02 three requests, then done, one read-back, then yes", () => {
  const turns = ["milk and bread", "and a ride to Dr. Patel on Thursday at ten", "can someone fix the faucet"];
  assert.match(talk(turns).say, /Anything else\?/);
  const back = talk([...turns, "no, that's everything"]);
  assert.ok(back.check && !back.confirmed); assert.match(back.say, /milk, bread, rides to Dr\. Patel, Thursday 10am and a repair visit for the faucet\. Is that right\?/);
  const done = talk([...turns, "no, that's everything", "yes"]); assert.ok(done.confirmed); assert.equal(Object.keys(V.requests(done.v)).join(), "groceries,ride,repair");
});
test("TALK-03 a yes before the read-back means keep going, not order", () => { const r = talk(["milk", "yes"]); assert.ok(!r.confirmed && !r.check); assert.match(r.say, /What else/); });
for (const end of ["that's all", "thats all", "That’s everything", "no", "no thanks", "nothing else thank you", "I'm done", "that's it for now", "that's all I need", "that's right", "ok that's all"]) test(`TALK-04 ends the list: ${end}`, () => { const r = talk(["milk", end]); assert.ok(r.check && !r.confirmed, r.say); });
test("TALK-05 done in the same breath still gets a read-back", () => { const r = talk("milk and bread, that's all thanks"); assert.ok(r.check && !r.confirmed); assert.deepEqual([...V.list(r.v)], ["Milk", "Bread"]); });
test("TALK-06 a change after the read-back is read back again", () => { const r = talk(["milk", "that's all", "actually add eggs"]); assert.ok(!r.check); assert.match(r.say, /a dozen eggs/); assert.ok(talk(["milk", "that's all", "add eggs", "no"]).check); });
test("TALK-07 no to the read-back asks what to change", () => assert.match(talk(["milk", "that's all", "no"]).say, /What should I change/));
test("TALK-08 mumbling never confirms", () => { const r = talk(["milk", "that's all", "hmm"]); assert.ok(!r.confirmed && r.check); assert.match(talk(["milk", "blah blah"]).say, /didn’t catch|can’t help/); });
test("TALK-09 no gets out of a ride question", () => { assert.match(talk(["I need a ride", "no"]).say, /No ride/); assert.deepEqual([...V.list(talk(["milk", "I need a ride", "no"]).v)], ["Milk"]); });
test("TALK-10 done with nothing asked for", () => assert.match(talk("that's everything").say, /What do you need/));
test("TALK-11 a scam in the middle is refused, the rest is kept", () => { const r = talk(["milk", "gift cards please", "that's all", "yes"]); assert.ok(r.confirmed); assert.deepEqual([...V.list(r.v)], ["Milk"]); });

const groups = [{ id: "groceries", items: [["milk", "Milk"], ["bread", "Bread"], ["bananas", "Two bananas"], ["tea", "Usual tea"]] }, { id: "ride", items: [["there", "Ride there, 9:30am"], ["home", "Ride home, 11am"]] }].map((g) => ({ id: g.id, items: g.items.map(([id, label]) => ({ id, label })) }));
const reply = (text, off = []) => { const r = V.reply(text, groups, off); return r.act + (r.act === "change" ? ":" + [...r.off].sort().join() : ""); };
for (const [text, want] of [["yes", "yes"], ["YES!", "yes"], ["y", "yes"], ["👍", "yes"], ["Yes please", "yes"], ["ok great", "yes"], ["no", "no"], ["Not this time", "no"], ["cancel everything", "no"], ["no tea", "change:tea"], ["yes but no tea", "change:tea"], ["yes, just not the tea", "change:tea"],
  ["skip the rides", "change:home,there"], ["no ride home", "change:home"], ["only the groceries", "change:home,there"], ["yes to groceries, no to the rides", "change:home,there"], ["yes to the groceries", "change:home,there"], ["everything except the bananas", "change:bananas"], ["no milk, bread or tea", "change:bread,milk,tea"], ["remove bread but keep milk", "change:bread"], ["just the ride there", "change:bananas,bread,home,milk,tea"],
  ["add eggs", "extra"], ["how much is it?", "info"], ["gift cards", "refused"], ["yes and send him money", "refused"], ["yesterday", "unknown"], ["no problem, go ahead", "unknown"], ["asdf", "unknown"], ["", "unknown"], ["<b>yes</b>", "unknown"]]) test(`REPLY ${JSON.stringify(text)} → ${want}`, () => assert.equal(reply(text), want));
test("REPLY puts things back, and knows when nothing changed", () => { assert.equal(reply("add the tea back", ["tea"]), "change:"); assert.equal(reply("no tea", ["tea"]), "same"); });
test("REPLY-FUZZ only a reply made of plain yes words approves", () => {
  const W = "yes ok no tea milk not the rides but only gift cards how much and cancel , . great please never add".split(" "); let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 30000; i++) { let s = ""; for (let j = 0; j <= rnd() * 6; j++) s += W[Math.floor(rnd() * W.length)] + " "; if (V.reply(s, groups).act === "yes") assert.doesNotMatch(s, /\b(?:no|not|tea|milk|rides|only|gift|cards|cancel|never|add|how|but)\b/, s); }
});
