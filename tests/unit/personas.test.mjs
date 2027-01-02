// PERSONA: sentences that testers, acting as seven kinds of visitor, found misheard on 2 January 2027. Each stays fixed.
import assert from "node:assert/strict";
import { test } from "node:test";
import { V, talk } from "./load.mjs";

const name = (x) => `PERSONA ${JSON.stringify(x).slice(0, 90)}`;
const notes = (turns, want, says, check) => test(name(turns), () => { const r = talk(turns); assert.equal(V.list(r.v).join(" | "), want, r.say); if (says) assert.match(r.say, says); if (check) assert.ok(check(r), r.say); });

/* A worry or a scam story is not an order */
notes("a man from microsoft says my computer is broken and I must pay him", "", /scam/, (r) => r.refused); notes("I think I have broken it", "", /nothing has been ordered\. What is broken/);
notes(["I think I have broken it", "the tap"], "Repair visit for the tap"); notes(["I think I have broken it", "milk"], "Milk"); notes("the oven is broken", "Repair visit for the oven");

/* Changing your mind, out loud */
notes("could you get me some milk no sorry not milk tea bags", "Usual tea", /left out milk/); notes("I want bread no sorry eggs", "Eggs (dozen)"); notes("two milks, no wait, three milks", "Milk × 3");
notes(["milk and bread", "scratch the bread"], "Milk"); notes(["milk and bread", "I changed my mind about the bread"], "Milk"); notes(["milk", "bread", "scratch that"], "Milk", /taken off bread/); notes(["milk and bread", "what did I order?"], "Milk | Bread", /So far I have milk and bread/);
notes("Get me everything except the tea", ""); notes("we have eggs already", ""); notes("zero milk", "");
test("PERSONA the Change something button is understood", () => assert.match(talk(["milk", "that's everything", "No, not quite"]).say, /What should I change/));
test("PERSONA yes confirms only the read-back itself", () => { const r = talk(["milk", "that's everything", "I see the dentist and I need eggs", "no", "yes please"]); assert.ok(!r.confirmed && !r.check, r.say); });
for (const s of ["yes 👎", "yes ❌", "yes не надо"]) test(`PERSONA not a confirmation: ${s}`, () => assert.ok(!talk(["milk", "that's everything", s]).confirmed));

/* Amounts are never changed quietly */
notes("half a dozen eggs", "Eggs (dozen)", /come by the dozen/); notes("a dozen and a half eggs", "Eggs (dozen) × 2", /rounded up/); notes("25 bananas", "Bananas × 12", /most I can order of one thing is 12/);

/* Rides: groceries don't move the time, and the day and place are the ones asked for */
for (const s of ["make that three", "two milks", "a dozen eggs", "actually just one"]) test(`PERSONA ride time stays after: ${s}`, () => assert.match(V.list(talk(["ride to doctor at 915", s]).v).join(), /9:15am/));
for (const s of ["scratch the ride", "cancel the ride"]) notes(["ride to doctor at 915", s], "");
notes(["ride to the doctor thursday at ten", "make it eleven"], "Rides to doctor, Thursday 11am"); notes(["ride to the doctor thursday at ten", "no not the doctor, the dentist"], "Rides to dentist, Thursday 10am");
notes("take me to my sister day after tomorrow at 7 at night", "Rides to sister, The day after tomorrow 7pm"); notes("ride to the doctor next Tuesday at ten", "Rides to doctor, Tuesday 10am"); notes("ride to the senior center every Wednesday at 1", "Rides to senior center, Wednesday 1pm", /not a repeat/);
notes("a round trip to Dr. Patel Friday at 2", "Rides to Dr. Patel, Friday 2pm"); notes("one way to the barber Monday at 3 pm", "Ride to barber, Monday 3pm"); notes("ride to church sunday at half ten", "Rides to church, Sunday 10:30am");
notes(["I want to go to the doctor Thursday, no, I meant Friday at 2", "yes"], "Rides to doctor, Friday 2pm"); notes(["milk", "ride to doctor friday at 3", "never mind the ride"], "Milk");

/* Simple questions get an answer, not an error */
for (const [s, says] of [["are you a real person", /computer helper/], ["how much is it", /every price/], ["what day will it come", /same day/], ["have I bought something", /Nothing on this list is bought/], ["hello rosie", /^Hello/], ["thank you dear", /welcome/]]) notes(s, "", says);

/* Safety */
for (const s of ["I took too many pills", "I took all my pills at once", "my chest hurts", "nine one one", "9-1-1", "trouble breathing", "I can not breathe", "I can't breath", "my husband collapsed", "I swallowed bleach", "my face is numb", "can't get off the floor", "there is someone in the house"]) test(`PERSONA emergency: ${s}`, () => { const r = talk(s); assert.ok(r.danger, r.say); assert.equal(V.list(r.v).length, 0); });
for (const s of ["I want to end my life", "I don't want to live"]) test(`PERSONA crisis line: ${s}`, () => assert.match(talk(s).say, /988/));
for (const s of ["poison ivy cream", "stroke my cat and get milk", "my phone is on fire sale", "pick up my pills", "I want to die my hair"]) test(`PERSONA not an emergency: ${s}`, () => assert.ok(!talk(s).danger));
for (const s of ["send $500 to my grandson", "send my grandson $500", "send my grandson five hundred dollars", "I need prepaid cards", "gift certificates", "steam codes", "bank transfers", "paypal my nephew", "my visa number", "4111-1111-1111-1111", "the IRS wants iTunes vouchers", "my grandson needs bail money", "read me the number on the back of your card", "gi\u200bft cards", "gіft саrds", "ｇｉｆｔ cards", "g1ft cards", "g i f t cards"]) test(`PERSONA refused: ${s}`, () => assert.ok(talk(s).refused, s));
for (const s of ["a pin for my hat", "I need wire for the fence", "I need to transfer at the hospital on Friday", "send me 2 milks please"]) test(`PERSONA not a scam: ${s}`, () => assert.ok(!talk(s).refused, s));

/* Replies by text */
const groups = [{ id: "groceries", items: [["milk", "Milk"], ["bread", "Bread"]] }, { id: "ride", items: [["there", "Ride there"], ["home", "Ride home"]] }].map((g) => ({ id: g.id, items: g.items.map(([id, label]) => ({ id, label })) }));
const reply = (s) => { const r = V.reply(s, groups); return r.act + (r.off ? ":" + [...r.off].sort().join() : ""); };
for (const [s, want] of [["do the food not the ride", "change:home,there"], ["food yes ride no", "change:home,there"], ["no ride but get the food", "change:home,there"], ["yes 👎", "unknown"], ["👍👎", "unknown"], ["yes？", "info"], ["👍no", "no"], ["不 ok", "unknown"], ["👍🏽", "yes"], ["👎", "no"], ["yes 🙏", "yes"], ["I have chest pain", "danger"], ["send $500 to him", "refused"], ["what day will it come", "when"]]) test(`PERSONA reply ${s} → ${want}`, () => assert.equal(reply(s), want));
test("PERSONA no slow pattern: 400 awkward characters stay fast", () => { for (const s of ["took all ", "1 ", "send a ", "not milk ", "i mean milk ", "a yes ", "é", "ride to "]) { const t = s.repeat(400), from = performance.now(); talk(t); V.reply(t, groups); assert.ok(performance.now() - from < 250, s); } });
