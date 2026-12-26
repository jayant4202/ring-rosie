// BREAK: things real people say that once broke Rosie (found 26 December 2026). Each stays fixed.
import assert from "node:assert/strict";
import { test } from "node:test";
import { V, talk } from "./load.mjs";

const notes = (turns, want, says) => test(`BREAK ${JSON.stringify(turns).slice(0, 80)}`, () => { const r = talk(turns); assert.equal(V.list(r.v).join(" | "), want, r.say); if (says) assert.match(r.say, says); });

/* Safety: emergencies and scams */
for (const s of ["I've had a fall", "I can't get up", "I smell gas", "someone is in my house", "someone broke into my house", "there's a fire", "the kitchen is on fire", "he is choking"]) test(`BREAK emergency: ${s}`, () => assert.ok(talk(s).danger, s));
for (const s of ["I fell in love with that cheese", "I need a fire log"]) test(`BREAK not an emergency: ${s}`, () => assert.ok(!talk(s).danger, s));
for (const s of ["send my grandson fifty dollars", "he wants my bank card", "read me the verification code", "give him remote access"]) test(`BREAK refused: ${s}`, () => assert.ok(talk(s).refused, s));

/* The right thing, the right amount */
notes("how much is milk?", "", /haven’t added/); notes("I'm allergic to milk", ""); notes(["milk", "how much is bread"], "Milk");
notes("half a dozen eggs", "Eggs (dozen)"); notes("twenty eggs", "Eggs (dozen) × 2"); notes("a dozen bananas", "Bananas × 12"); notes("2x milk", "Milk × 2"); notes("milk x2", "Milk × 2", /2 milks/);
notes(["milk", "one more milk"], "Milk × 2"); notes(["milk", "another milk"], "Milk × 2"); notes(["milk", "make that two"], "Milk × 2"); notes(["milk", "two please"], "Milk × 2"); notes(["milk", "another one"], "Milk × 2");
notes(["milk", "that's everything", "not milk, bread"], "Bread"); notes("I don't need milk, bread or eggs, just tea", "Usual tea");

/* Nothing is lost quietly */
notes("orange juice and milk", "Milk", /orange juice/); notes("almond milk", "", /almond milk/); notes("tea towels and bread", "Bread", /tea towels/); notes("coffee filters", "", /coffee filters/);
notes("chicken soup", "Soup"); notes("I ran out of my blood pressure pills", "Prescription pickup"); notes("good morning, milk please", "Milk", /^Got it/);

/* Rides: the right time, and one at a time */
for (const s of ["ten thirty", "10.30", "1030", "10:30", "half past ten"]) notes(`ride to church sunday at ${s}`, "Rides to church, Sunday 10:30am");
notes("ride to the dentist Friday at two fifteen", "Rides to dentist, Friday 2:15pm");
notes("ride to the dentist Friday at 2 and a ride to church Sunday at 9", "Rides to dentist, Friday 2pm", /one ride at a time/);
notes("ride to the dentist Friday at 2 and a ride to church Sunday at 9 and milk", "Milk | Rides to dentist, Friday 2pm", /one ride at a time/);
notes(["ride to the dentist Friday at 2", "also a ride to church on Sunday at 9"], "Rides to dentist, Friday 2pm", /one ride at a time/);
notes(["ride to the dentist Friday at 2", "actually make the ride to church on Sunday at 9"], "Rides to church, Sunday 9am");
notes("a ride to the dentist Friday at 2 and a ride home", "Rides to dentist, Friday 2pm");

/* Yes and "that's all", the way people say them */
for (const s of ["yes it is", "yes that is right", "that's perfect", "y", "yes yes", "ok then", "uh yes", "yes, um, that's right", "I said yes"]) test(`BREAK confirms: ${s}`, () => assert.ok(talk(["milk", "that's everything", s]).confirmed, s));
for (const s of ["yes but add bread", "no", "yes?no", "maybe", "not yet"]) test(`BREAK does not confirm: ${s}`, () => assert.ok(!talk(["milk", "that's everything", s]).confirmed, s));
for (const s of ["that will be it", "that's all for today", "that's enough", "goodbye", "bye rosie"]) test(`BREAK ends the list: ${s}`, () => assert.ok(talk(["milk", s]).check, s));
test("BREAK an unfinished sentence is noticed", () => { for (const s of ["I need milk and", "a ride to the", "milk,", "I need"]) assert.ok(V.unfinished(s), s); for (const s of ["I need milk", "that's everything", "bread and milk", ""]) assert.ok(!V.unfinished(s), s); });

/* Text replies. A question is never a yes. */
const groups = [{ id: "groceries", items: [["milk", "Milk"], ["bread", "Bread"], ["bananas", "Two bananas"], ["tea", "Usual tea"]] }, { id: "ride", items: [["there", "Ride there, 9:30am"], ["home", "Ride home, 11am"]] }].map((g) => ({ id: g.id, items: g.items.map(([id, label]) => ({ id, label })) }));
const act = (t) => V.reply(t, groups).act;
for (const [want, list] of Object.entries({
  yes: ["that's fine", "thats ok", "that's fine thanks", "yes let's do it", "go for it", "please do", "of course", "absolutely", "I approve", "yes I approve", "k", "yea", "yes yes", "okay thank you so much", "yes, all of it", "sounds good to me", "yes order it"],
  no: ["nah", "no no", "don't", "no way", "never", "don't approve", "not ok", "it's not ok", "remove everything", "cancel everything"],
  info: ["yes?", "ok?", "is that all good?".replace("is that ", "")],
  amount: ["only one banana", "2 milks", "one banana", "two more milks"],
  unknown: ["maybe", "yes if it's under $50", "yes but only up to $50", "wait", "yes no", "no, that's fine", "too expensive", "can it come tomorrow"],
  change: ["fine, but no tea", "yes to the milk", "cancel the ride"],
})) for (const t of list) test(`BREAK reply ${want}: ${t}`, () => assert.equal(act(t), want));
