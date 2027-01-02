/* Ring Rosie prototype. No network calls, no storage, no payment. Everything that may change lives in config.js. */
{
  const C = window.RR_CONFIG;
  const $ = (q, el = document) => el.querySelector(q);
  const $$ = (q, el = document) => [...el.querySelectorAll(q)];
  const main = $('main');
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const clamp = (n, lo, hi, d) => Number.isFinite(+n) ? Math.min(hi, Math.max(lo, +n)) : d;
  const money = (n, whole) => new Intl.NumberFormat('en-US', { style: 'currency', currency: C.currency, minimumFractionDigits: whole ? 0 : 2 }).format(n);
  const PRICE = clamp(C.plan.price, 0, 500, 29), MAX = clamp(C.limits.max, 0, 500, 100), START = clamp(C.limits.start, 0, MAX, 0);

  const fresh = () => ({ rel: C.relations[0].id, name: C.relations[0].name, limit: START, sound: C.flags.sound, off: [], no: [], paid: false, by: 'me', via: 'phone', req: null, sent: false, used: 0, spent: 0, v: null, talk: [], alert: false, danger: false, handed: false, thread: null, shown: 0, pend: [], auto: [], placed: [], unseen: [], called: false, counted: false });
  let S = fresh(), run = 0;
  const who = () => C.relations.find(r => r.id === S.rel);
  const how = () => esc(who().how);

  /* Product events, in memory only. Never a name, an item or an amount. */
  const events = window.RR_EVENTS = [];
  const track = name => events.push({ name, at: Date.now() });

  /* The one rule that decides who says yes. "never" always wins, whatever the limit. */
  const decide = (r, limit, spent = 0) => r.never || r.kind === 'never' ? 'never' : limit > 0 && Math.round((spent + r.cost) * 100) / 100 <= limit ? 'ok' : 'ask';
  window.RR_DECIDE = decide;
  const V = window.RR_VOICE, reqs = () => S.req || {}, keys = () => Object.keys(reqs());
  const cost = key => { const q = reqs()[key], on = q.items.filter(i => !S.off.includes(i.id)); return on.length ? Math.round((on.reduce((s, i) => s + i.cost, 0) + (q.fee?.cost || 0)) * 100) / 100 : 0; };
  /* The limit covers the day, not each request, so many small requests can't slip past it. */
  const split = () => { let spent = S.spent; const ask = [], auto = []; for (const k of keys()) { const c = cost(k); if (decide({ cost: c }, S.limit, spent) === 'ok') { spent += c; auto.push(k); } else ask.push(k); } return { ask, auto, spent }; };
  /* An errand exists only after a finished call or a confirmed list, never because a screen was opened. Whatever is inside the limit is
     ordered and counted here, at the moment Rosie says so, and is never asked about or ordered again. */
  const newErrand = (req, via) => {
    S.counted = S.counted && !!S.req && !S.sent; Object.assign(S, { req, via, sent: false, off: [], no: [], open: false }); const { ask, auto, spent } = split(), before = S.spent;
    Object.assign(S, { pend: ask, auto, spent }); compose(before); if (auto.length) count(); if (!ask.length) { S.sent = true; S.thread.push(...summary()); }
  };
  const count = () => { if (!S.counted) { S.counted = true; S.used++; } };
  /* One way out of approval, for calls and for the app. A second yes or the Back button can't order twice. */
  const send = () => { if (S.sent) return; S.sent = true; if (S.via === 'app') S.v = null; if (keys().some(yes)) count(); };
  const pending = () => !!S.req && !S.sent;
  const locked = () => !S.paid && S.used >= C.plan.freeErrands;
  const yes = k => !S.no.includes(k) && cost(k) > 0;

  const tick = '<svg viewBox="0 0 30 30" aria-hidden="true"><circle cx="15" cy="15" r="15" fill="#ffd84d"/><path d="M8 15.500l5 5 9-11" fill="none" stroke="#35092b" stroke-width="3.400" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const play = '<svg viewBox="0 0 18 18" aria-hidden="true"><path d="M4 2l12 7-12 7z" fill="currentColor"/></svg>';
  const mic = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="8.500" y="2" width="7" height="12.500" rx="3.500" fill="currentColor"/><path d="M5 11.500a7 7 0 0 0 14 0M12 18.500V22" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round"/></svg>';
  const phone = '<path d="M14 62q0-26 24-30h44q24 4 24 30v20q0 8-8 8H22q-8 0-8-8z" fill="#d4163c"/><path d="M14 74h92v8q0 8-8 8H22q-8 0-8-8z" fill="#a30c2c"/><circle cx="60" cy="60" r="21" fill="#fff"/><circle cx="60" cy="60" r="8" fill="#a30c2c"/>' + [...Array(9)].map((_, i) => { const a = i * .6 - 2.2; return `<circle cx="${(60 + 14.500 * Math.cos(a)).toFixed(1)}" cy="${(60 + 14.500 * Math.sin(a)).toFixed(1)}" r="2.600" fill="#35092b"/>`; }).join('');
  const handset = '<path d="M2 26Q2 4 30 4h60q28 0 28 22v6q0 6-6 6H94q-6 0-6-6v-7H32v7q0 6-6 6H8q-6 0-6-6z" fill="#d4163c"/><path d="M8 20Q12 9 30 9h60" fill="none" stroke="#ff6d86" stroke-width="4" stroke-linecap="round"/>';
  const telephone = `<svg viewBox="0 0 120 94" aria-hidden="true">${phone}${handset}</svg>`;

  /* The picture: a red telephone on one side, the family's phone on the other, joined by the cord. */
  const coil = () => { let d = "M372 322"; for (let i = 1; i <= 240; i++) { const t = i / 240, a = t * Math.PI * 18; d += `L${(372 + 142 * t + 9 * Math.sin(a)).toFixed(1)} ${(322 + 30 * Math.sin(t * Math.PI) - 52 * t - 11 * (1 - Math.cos(a))).toFixed(1)}`; } return d; };
  const person = look => `<path d="M34 392V214q0-62 62-62h92q62 0 62 62v178z" fill="#8e1f5c"/><path d="M34 392V214q0-62 62-62h26q-52 10-52 70v170z" fill="#a8306f"/>
    <path d="M78 392v-78q0-62 64-62t64 62v78z" fill="${look === 'w' ? '#ffd84d' : '#3e7cc4'}"/><path d="M168 262q38 12 38 52v78h-26z" fill="#35092b" opacity=".14"/>
    <rect x="127" y="216" width="30" height="46" rx="14" fill="#dc9c7a"/>
    ${look === 'w' ? '<g fill="#f4eef4"><circle cx="102" cy="166" r="25"/><circle cx="122" cy="142" r="27"/><circle cx="156" cy="138" r="27"/><circle cx="183" cy="162" r="24"/><circle cx="98" cy="192" r="19"/><circle cx="186" cy="190" r="19"/></g>' : '<path d="M98 190q-8-62 44-62t44 62z" fill="#e9e3ea"/>'}
    <ellipse cx="142" cy="188" rx="39" ry="46" fill="#f0b795"/>
    ${look === 'w' ? '<g fill="#f4eef4"><circle cx="118" cy="150" r="16"/><circle cx="142" cy="145" r="17"/><circle cx="165" cy="151" r="15"/></g>' : '<path d="M104 172q4-32 38-32t38 32q-14-16-38-16t-38 16z" fill="#e9e3ea"/><path d="M122 206q20-12 40 0-4 8-20 5-16 3-20-5z" fill="#e9e3ea"/>'}
    <g fill="none" stroke="#35092b" stroke-width="3.500" stroke-linecap="round"><circle cx="126" cy="187" r="12"/><circle cx="158" cy="187" r="12"/><path d="M138 186h8M121 186q5-5 10 0M153 186q5-5 10 0M128 215q14 12 28 0"/></g><g fill="#ff8f92" opacity=".6"><circle cx="114" cy="206" r="7"/><circle cx="170" cy="206" r="7"/></g>
    <g transform="translate(196 142) rotate(78) scale(.78)">${handset}</g><path d="M200 330q36-40 2-104" fill="none" stroke="${look === 'w' ? '#eebf28' : '#2f66a8'}" stroke-width="32" stroke-linecap="round"/><circle cx="196" cy="216" r="16" fill="#f0b795"/>
    <path d="M14 392v-84q0-24 24-24t24 24v84zM222 392v-84q0-24 24-24t24 24v84z" fill="#c23a80"/>`;
  const scene = (label, right) => `<svg class="scene" viewBox="0 0 720 400" role="img" aria-label="${esc(label)}">
    <path d="M0 392h720" stroke="#35092b" stroke-width="5" stroke-linecap="round" class="floor"/><path d="M284 392l8-46h86l8 46z" fill="#c2577c"/><rect x="274" y="336" width="122" height="13" rx="6" fill="#8e1f5c"/>
    ${person(who().look)}<g transform="translate(286 252) scale(.95)">${phone}</g>
    <path class="cord" d="${coil()}" fill="none" stroke="#d4163c" stroke-width="4" stroke-linejoin="round"/>
    <rect x="512" y="52" width="182" height="326" rx="28" fill="#35092b" stroke="#fff" stroke-width="3"/><rect x="522" y="62" width="162" height="306" rx="20" fill="#fff"/><rect x="574" y="70" width="58" height="9" rx="5" fill="#35092b"/>
    <g font-family="Atkinson,Verdana,sans-serif" fill="#35092b">${right}</g></svg>`;
  const total = () => Object.values(C.requests).reduce((s, q) => s + q.items.reduce((n, i) => n + i.cost, q.fee?.cost || 0), 0);
  const homeRight = () => `<text x="536" y="112" font-size="19" font-weight="700">Rosie</text><text x="536" y="142" font-size="17">${how()} needs milk,</text><text x="536" y="164" font-size="17">bread and a ride</text><text x="536" y="186" font-size="17">on Thursday.</text><text x="536" y="234" font-size="38" font-weight="700" font-family="Baloo,sans-serif">${money(total())}</text><rect x="534" y="256" width="138" height="46" rx="23" fill="#d4163c"/><text x="603" y="286" font-size="20" font-weight="700" text-anchor="middle" fill="#fff">Yes</text><rect x="534" y="312" width="138" height="42" rx="21" fill="none" stroke="#35092b" stroke-width="2"/><text x="603" y="339" font-size="17" text-anchor="middle">Change it</text>`;
  const doneRight = ok => `<circle cx="603" cy="176" r="46" fill="#ffd84d"/><path d="M581 177l15 16 29-34" fill="none" stroke="#35092b" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/><text x="603" y="264" font-size="24" font-weight="700" text-anchor="middle">${ok ? 'All set' : how() + ' knows'}</text><text x="603" y="290" font-size="17" text-anchor="middle">Rosie told ${who().them}</text>`;

  const fill = s => s.replace(/\{(name|ending)\}/g, (_, k) => k === 'name' ? S.name : `Lovely. I’ll ${total() > S.limit - S.spent ? 'check with your family' : 'arrange it now'} and call you back in a few minutes.`);
  /* Read out by screen readers when something arrives on the family's phone. */
  const told = '<p class="skip" id="told" role="status"></p>';
  const callView = (kind, title) => `<section class="band grow"><div class="wrap stack big fill"><div class="row"><h1>${title}</h1></div><div class="row"><button type="button" class="ghost" id="sound" aria-pressed="${S.sound}">Sound ${S.sound ? 'on' : 'off'}</button><button type="button" class="link" id="skipcall">Skip to the end</button></div>
    <div class="callgrid"><ol class="talk" id="talk" data-call="${kind}" aria-label="What’s being said" aria-live="polite"></ol><div class="pad"><h2>Rosie’s notes</h2><ul id="notes"></ul></div><div id="after"></div></div>${told}</div></section>`;

  const included = () => `<ul class="ticks">${[`Calls from any phone, plus voice in the app: about ${C.plan.minutes} minutes a month`, 'Groceries, rides, prescriptions and repairs', 'Your approval and your spending limit', 'Scam requests refused, and you’re told', 'A person steps in if Rosie gets stuck'].map(t => `<li>${tick}<span>${t}</span></li>`).join('')}</ul>`;
  const saysWhat = r => ({ ok: 'Inside your limit, so Rosie went ahead', ask: 'Rosie asked you first', never: 'Rosie refused and told you' })[decide(r, S.limit)];
  const weekLog = () => C.week.map(r => `<li class="${r.never ? 'stop' : ''}"><b>${r.day}</b><span>${esc(r.what)}</span><span class="cost">${money(r.cost)}</span><span class="tag">${saysWhat(r)}</span></li>`).join('');
  const weekSum = () => { const n = C.week.filter(r => decide(r, S.limit) === 'ask').length; return n ? `Rosie would ask you ${n} ${n === 1 ? 'time' : 'times'} in this week` : 'Rosie wouldn’t need to ask you this week'; };
  const limitText = () => S.limit ? `Up to ${money(S.limit, true)} a day is fine` : 'Ask me every time';
  const slider = () => `<div><label for="limit">When can Rosie go ahead without asking?</label><output class="money" id="limitout" for="limit">${limitText()}</output><input type="range" id="limit" min="0" max="${MAX}" step="${C.limits.step}" value="${S.limit}" aria-valuetext="${limitText()}"></div>`;

  const ava = '<span class="ava" aria-hidden="true">R</span>';
  const They = () => who().they === 'he' ? 'He' : 'She';
  /* What happened, once: the text thread and the "all set" page both read from here. */
  const results = () => { const got = keys().filter(yes);
    const L = got.map(k => { const q = reqs()[k]; if (q.done) return q.done; const r = q.items.filter(i => !S.off.includes(i.id)); return [r.length > 1 ? 'Rides booked' : 'Ride booked', `${q.day}: ${r.map(i => i.label.toLowerCase()).join(' and ')}`]; });
    return [...L, [S.via === 'phone' ? `Rosie called ${S.name} back` : `Rosie told ${S.name}`, got.length ? `${They()} knows what’s coming${got.length < keys().length || S.off.length ? ', and what isn’t' : ' and when'}` : 'Nothing was ordered. Rosie said you’ll be in touch']]; };
  const mine = () => S.via === 'app' && S.by === 'me';
  const due = () => Math.round(S.pend.reduce((s, k) => s + cost(k), 0) * 100) / 100;
  const names = ks => V.say(ks.map(k => SHORT[k])), SHORT = { groceries: 'the groceries', ride: 'the rides', pickup: 'the prescription', repair: 'the repair visit' };
  /* The first texts the family gets. Requests inside the daily limit are already ordered, so those texts only tell them. */
  const compose = before => {
    const { pend: ask, auto } = S, sum = auto.reduce((s, k) => s + cost(k), 0), T = S.unseen;
    const from = mine() ? `You asked me for ${keys().length > 1 ? 'these' : 'this'} for ${S.name}` : S.via === 'app' ? `${S.name} asked me in the app` : `${S.name} just called`;
    if (S.danger && S.via === 'app' && !mine()) T.push({ say: `Please call ${who().them} now. ${S.name} said something that sounded like an emergency, and I said to call 911.` });
    if (S.alert && S.via === 'app' && !mine()) T.push({ say: `Heads up: ${S.name} mentioned gift cards or sending money. I said no. It may be a scam, so please call ${who().them}.` });
    if (auto.length) T.push({ say: `${from}. I’ve gone ahead with ${names(auto)}, ${money(sum)}. That’s inside your ${money(S.limit, true)} a day.${ask.length ? '' : ' Nothing for you to do.'}` });
    S.alert = S.danger = false; S.thread = T; S.shown = 0; S.unseen = [...T]; /* what has to be said even if this text is never opened */
    const over = before > 0 && S.limit > 0 ? `You let me spend ${money(S.limit, true)} a day without asking, and ${money(before)} of it is used. ` : '';
    if (ask.length) { const n = ask.length; T.push({ say: auto.length ? `${n > 1 ? 'These need' : 'This needs'} your OK:` : `${from}${mine() ? '' : `. ${They()} needs ${n > 1 ? `${['', '', 'two', 'three', 'four'][n]} things` : 'one thing'}`}. Here’s what it costs:` }, ...ask.map(k => ({ card: k })), { say: `${over}That’s ${money(due())} in all. Is it OK to go ahead? You can also tell me what to change.` }); }
  };
  const summary = () => results().map(([a, b]) => ({ say: `${a.replace(/^Rosie/, 'I')}. ${b}.` }));
  const preview = () => { const { pend: ask, auto } = S, n = ask.length, t = ask.reduce((s, k) => s + cost(k), 0); if (n && S.sent) return 'That’s all settled. Open the text to see what happened.'; return n ? `${auto.length ? `I’ve gone ahead with ${names(auto)}. ` : ''}${mine() ? 'You asked' : `${S.name} asked`} for ${names(ask)}. That’s ${money(t)}. Is it OK to go ahead?` : `I’ve gone ahead with ${names(keys())}. Nothing for you to do.`; };
  /* The moment the family's phone buzzes. It looks and works the same after a call and after in-app voice. */
  const buzz = () => `<div class="notif"><p class="small">On your phone, now</p><div>${ava}<p><b>Rosie</b>${esc(preview())}</p></div><button type="button" class="btn" data-go="ask">Open the text</button></div>`;
  const bubble = m => m.card ? `<li class="r"><div class="bill"><p class="head"><b>${esc(m.title)}</b><b class="cost">${money(m.sum)}</b></p>${m.rows.map(([a, b]) => `<p><span>${esc(a)}</span><span>${money(b)}</span></p>`).join('')}</div></li>` : `<li class="${m.me ? 'c' : 'r'}"><b class="skip">${m.me ? 'You' : 'Rosie'}: </b>${esc(m.say)}</li>`;

  const views = {
    home: () => `<section class="pink hero band grow"><div class="wrap two"><div class="stack big">${S.lost ? '<p class="card" role="status">Reloading the page cleared your setup, because nothing here is saved. Please start again.</p>' : ''}<h1>${how()} calls Rosie. It gets done.</h1><p class="lead">Rosie is an AI helper for older parents. They call from any phone, or you talk to her in the app. She handles groceries, rides and errands, and checks with you before spending.</p><div class="row"><button type="button" class="btn" data-go="setup">Set Rosie up</button>${C.voice.on ? `<button type="button" class="ghost" data-go="talk">${mic}Talk to Rosie</button>` : ''}</div><div class="row"><p class="small">${S.used ? '' : 'First errand free. Then '}${money(PRICE, true)} a month.</p><button type="button" class="link" id="hear">Hear a sample call</button></div><ol class="talk mini" id="mini" aria-live="polite"></ol></div>${scene(`${who().how} on a red telephone. Its cord runs to your phone, which shows the cost and a Yes button.`, homeRight())}</div></section>`,
    setup: () => `<section class="band grow"><form class="wrap two top" id="setup" novalidate><div class="stack big fill"><h1>Who’s Rosie helping?</h1><fieldset><legend>I call them</legend><div class="picks">${C.relations.map(r => `<label><input type="radio" name="rel" id="r-${r.id}" value="${r.id}" ${r.id === S.rel ? 'checked' : ''}>${esc(r.how)}</label>`).join('')}</div></fieldset>
      <div class="stack fill"><label for="name">First name, so Rosie can say hello</label><input type="text" id="name" maxlength="${C.limits.nameChars}" autocomplete="off" value="${esc(S.name)}" aria-describedby="e-name"><p class="err" id="e-name" role="alert"></p></div>${slider()}<div><button class="btn">Get Rosie’s number</button></div></div>
      <div class="card stack fill"><h2>Rosie will never</h2><ul class="never">${C.never.map(n => `<li>${esc(n)}</li>`).join('')}</ul><p class="soft">These are locked, even if you or your parent asks.</p></div></form></section>`,
    card: () => `<section class="pink band grow"><div class="wrap two"><div class="stack big"><h1>Put this on ${esc(S.name)}’s fridge</h1><p class="lead">That’s all ${who().they} needs: no app, no password, any phone. Rosie knows it’s ${esc(S.name)} by ${who().their} phone number. This sample ends in ${C.callerEnds}.</p><p>${esc(S.name)}’s first errand is free. You only pay if you keep Rosie.</p><button type="button" class="btn" data-go="call">${play}${esc(S.name)} is calling. Listen in</button>${C.voice.on ? `<button type="button" class="ghost" data-go="talk">${mic}Talk to Rosie in the app</button>` : ''}</div>
      <div class="fridge">${telephone}<h2>${esc(S.name)}, need anything?</h2><p class="num">${esc(C.number)}</p><p>Ask for Rosie, day or night.<br>Groceries, rides, fixing things.</p></div></div></section>`,
    call: () => callView('errand', `${esc(S.name)} is on the phone`),
    scam: () => callView('scam', `${esc(S.name)} gets a strange request`),
    talk: () => `<section class="band grow"><div class="wrap stack big fill"><h1>${S.by === 'me' ? `What does ${esc(S.name)} need?` : `What do you need, ${esc(S.name)}?`}</h1>
      <div class="row"><fieldset class="picks"><legend class="skip">Who’s talking</legend>${[['me', `I’m asking for ${esc(S.name)}`], ['them', `${esc(S.name)} is talking`]].map(([v, t]) => `<label><input type="radio" name="by" id="by-${v}" value="${v}" ${S.by === v ? 'checked' : ''}>${t}</label>`).join('')}</fieldset><button type="button" class="ghost" id="sound" aria-pressed="${S.sound}">Sound ${S.sound ? 'on' : 'off'}</button></div>
      <div class="callgrid talking"><div class="stack fill" id="speak"><div class="micbox"><button type="button" class="mic" id="mic" aria-pressed="false" aria-describedby="heard">${mic}<span id="miclabel">Tap and talk</span></button><p id="heard" role="status">Ask for as many things as you like. Say “that’s everything” when you’re done.</p></div>
        <form class="say" id="sayform"><label for="say">Or type it</label><div><input type="text" id="say" maxlength="${C.voice.maxChars}" autocomplete="off"><button class="btn">Send</button></div></form>
        <div><p class="small" id="try">Or tap one to try</p><ul class="tries" aria-labelledby="try">${C.voice.samples.map(s => `<li><button type="button">${esc(s)}</button></li>`).join('')}</ul></div>
        <p class="small soft">Your browser, or the app you opened this in, turns speech into text. Ring Rosie saves nothing.</p></div>
        <div class="stack fill" id="heardbox"><div class="pad"><h2>Rosie’s notes</h2><ul id="notes"></ul></div><div id="after"></div><ol class="talk" id="talk" aria-label="What’s been said"></ol></div></div>${told}</div></section>`,
    ask: () => `<section class="pink band grow"><div class="wrap two top"><div class="stack big"><h1>Rosie texts you</h1><p class="lead">This is your phone. Answer the way you’d answer anyone: “yes”, “no tea”, or “not this time”. Nothing is bought until you say yes${S.limit ? `, unless it’s inside your ${money(S.limit, true)} a day` : ''}.</p><p class="small">You pay the store and the driver directly. Rosie adds nothing on top.</p></div>
      <div class="handset" role="group" aria-label="Your messages with Rosie"><div class="mhead">${ava}<div><h2>Rosie</h2><p>Text message</p></div></div><div class="msgs" id="msgs" role="log" tabindex="0" aria-label="Messages"><ol id="thread"></ol></div><div class="quick" id="quick"></div>
      <form class="say compose" id="reply"><label class="skip" for="text">Reply to Rosie</label><div><input type="text" id="text" maxlength="${C.voice.maxChars}" autocomplete="off" placeholder="Reply to Rosie"><button class="btn">Send</button></div></form></div></div></section>`,
    done: () => { const ok = keys().some(yes);
      return `<section class="pink band grow"><div class="wrap two"><div class="stack big"><h1>${ok ? `${how()}’s all set` : `Rosie let ${esc(S.name)} know`}</h1><ol class="steps" id="steps">${results().map(([a, b]) => `<li>${tick}<div><h2>${esc(a)}</h2><p>${esc(b)}</p></div></li>`).join('')}</ol><button type="button" class="btn" data-go="${S.paid ? 'week' : 'keep'}">${S.paid ? `See ${esc(S.name)}’s week` : `Keep Rosie for ${how()}`}</button></div>${scene(ok ? `${who().how} relaxed at home. Your phone says all set.` : `${who().how} at home. Your phone says Rosie told ${who().them}.`, doneRight(ok))}</div></section>`; },
    keep: () => `<section class="band grow"><div class="wrap two top"><div class="stack big"><h1>${S.used || (S.sent && keys().some(yes)) ? 'That errand was free. Keep Rosie?' : 'Keep Rosie on the line?'}</h1><p class="lead">${esc(S.name)} can call whenever ${who().they} needs something, you can ask in the app, and you approve what it costs.</p><p><span class="price">${money(PRICE, true)}</span> a month for one parent</p><div class="row"><button type="button" class="btn" id="pay">Keep Rosie</button><button type="button" class="link" data-go="home">Not now</button></div><p class="small soft">Cancel any time. Groceries, rides and repairs cost what they cost, with nothing added.</p></div><div class="card stack fill"><h2>What you get</h2>${included()}</div></div></section>`,
    week: () => `<section class="band grow"><div class="wrap two top"><div class="stack big fill"><h1>${esc(S.name)}’s week</h1>${S.paid ? `<p class="card">Rosie is staying on for ${esc(S.name)}. This is a prototype, so nothing was charged. <button type="button" class="link" id="stop">Stop the plan</button></p>` : ''}<p class="lead">Move the limit and see how often Rosie would have needed you. It’s your real limit, so it applies from now on.</p>${slider()}<p id="weeksum" role="status"><b>${weekSum()}</b></p>${C.voice.on ? `<div><button type="button" class="btn" data-go="talk">${mic}Ask Rosie for something</button></div>` : ''}${C.flags.scamCall ? `<div class="card stack"><h2>Rosie stopped a scam</h2><p>Someone told ${esc(S.name)} to buy $500 in gift cards. Rosie said no and told you.</p><button type="button" class="ghost" data-go="scam">${play}Hear the call</button></div>` : ''}</div><div class="card"><h2>An example week</h2><ul class="log" id="log">${weekLog()}</ul></div></div></section>`,
    privacy: () => `<section class="band grow"><div class="wrap stack big"><h1>Privacy</h1><p class="lead">This is a prototype. What you type or say here stays in this browser tab and is gone when you close or reload it. If you choose a theme, your browser remembers that choice.</p><h2>Your voice</h2><p>The microphone is used only after you press the button. Your browser, or the app you opened this in, turns speech into text, and some browsers send the audio to their maker to do that. Ring Rosie never receives or keeps the audio. You can type instead.</p><h2>Visits</h2><p>When this runs on its own website, each visit is logged with the page, time, country and type of browser. That log keeps no name, IP address or cookie. The hosting company, Cloudflare, handles IP addresses to deliver the page and block attacks.</p><h2>Orders</h2><p>Nothing is ordered, nobody is called or texted, and no payment is taken.</p></div></section>`,
    licence: () => `<section class="band grow"><div class="wrap stack big"><h1>Licence</h1><p class="lead">Copyright © 2026 Jayant Goswami. All rights reserved. ${C.brand} is proprietary software, not free or open source.</p><h2>What you may do</h2><p>Use this prototype for personal evaluation, and view the source code on GitHub.</p><h2>What needs a paid licence</h2><p>Any other use, including copying, changing, sharing, hosting, selling or reverse engineering the software, its design or its documentation. Each needs written permission under a separate paid agreement.</p><h2>Fonts and artwork</h2><p>Baloo 2 (<a href="fonts/OFL-Baloo2.txt">licence</a>) and Atkinson Hyperlegible (<a href="fonts/LICENSE-Atkinson.txt">licence</a>) keep their own terms. The drawings were made for this project.</p><h2>No warranty</h2><p>The software is provided “as is”, without warranty of any kind.</p><h2>Full terms</h2><p>This is a summary. If it differs from the <a href="${C.links.licence}" rel="noopener">LICENSE file on GitHub</a>, the file applies. To ask for permission, use <a href="${C.links.owner}" rel="noopener">jayantgoswami.com</a>.</p></div></section>`,
    pricing: () => `<section class="pink band grow"><div class="wrap two top"><div class="stack big"><h1>One price. No fees per call.</h1><p><span class="price">${money(PRICE, true)}</span> a month for one parent</p><p class="lead">The first errand is free, and you don’t need a card to try it. You pay the store, the driver or the repair person their normal price.</p><button type="button" class="btn" data-go="setup">Set Rosie up</button></div><div class="card stack fill"><h2>What you get</h2>${included()}</div></div></section>`
  };

  /* Speech uses the browser's own voices. If there are none, or sound is off, the words still appear in time. */
  const synth = window.speechSynthesis;
  const hush = () => { try { synth?.cancel(); } catch { /* no voices here */ } };
  const wait = t => new Promise(r => setTimeout(r, t));
  const speak = (text, me) => new Promise(done => {
    const read = Math.max(C.timing.minLineMs, text.length * clamp(C.timing.charMs, 5, 200, 48));
    if (!S.sound || !synth) return setTimeout(done, read);
    let over = false; const from = Date.now();
    /* Some browsers report speech as finished, or failed, at once. Then give people time to read the line instead. */
    const end = () => { if (over) return; over = true; const spent = Date.now() - from; setTimeout(done, spent < read * .4 ? read - spent : 250); };
    try {
      const u = new SpeechSynthesisUtterance(text), all = synth.getVoices(), role = me === "r" ? "r" : who().look;
      const v = C.voices[role].map(n => all.find(x => x.name.startsWith(n))).find(Boolean);
      if (v) u.voice = v;
      u.lang = v?.lang || "en-US"; u.pitch = v ? 1 : { r: 1.15, w: .85, m: .6 }[role]; u.rate = me === "r" ? 1 : .92;
      u.onend = u.onerror = end; synth.speak(u);
    } catch { end(); }
    setTimeout(end, read * 2.2);
  });
  const me = () => S.by === 'me' ? 'You' : S.name;
  const line = l => `<li class="${l.who}"><b>${l.who === 'r' ? 'Rosie' : esc(l.as || S.name)}</b>${esc(l.as ? l.say : fill(l.say))}</li>`;
  const note = l => (l.note || []).map(n => `<li>${esc(n)}</li>`).join('');
  const playCall = async (kind, box, notes, lines, finish) => {
    const id = ++run; hush(); box.innerHTML = '';
    for (const l of lines) {
      if (id !== run) return;
      box.insertAdjacentHTML('beforeend', line(l)); if (notes) notes.insertAdjacentHTML('beforeend', note(l));
      if (notes) box.lastElementChild.scrollIntoView({ block: 'nearest' });
      await speak(fill(l.say), l.who);
    }
    if (id === run) finish?.();
  };
  const startCall = kind => {
    const box = $('#talk'), notes = $('#notes'), lines = C.calls[kind], first = kind === 'errand' && !S.called;
    const finish = () => { if ($('#after').innerHTML) return; $('#skipcall').hidden = true; if (first) { S.called = true; S.handed = false; newErrand(C.requests, 'phone'); } track(kind === 'scam' ? 'scam_heard' : 'call_heard');
      $('#after').innerHTML = kind === 'scam' ? `<div class="stack"><div class="notif"><p class="small">On your phone, straight away</p><div>${ava}<p><b>Rosie</b>${esc(`${S.name} was told to buy $500 in gift cards. I said no. It sounds like a scam. A call from you would help.`)}</p></div></div><button type="button" class="btn" data-go="week">Back to the week</button></div>` : S.via === 'phone' ? buzz() : '<button type="button" class="btn" data-go="talk">Talk to Rosie</button>';
      $('#told').textContent = $('.notif div p')?.textContent.replace(/^Rosie/, 'Rosie’s text: ') || '';
      $('#after').scrollIntoView({ block: 'nearest' }); };
    const end = () => { run++; hush(); box.innerHTML = lines.map(line).join(''); notes.innerHTML = lines.map(note).join(''); finish(); };
    $('#skipcall').onclick = () => { end(); $('#after button').focus(); };
    $('#sound').onclick = soundToggle;
    if (kind === 'errand' && S.called) return end(); /* Back shows the finished call. It never rings, or orders, again. */
    playCall(kind, box, notes, lines, finish);
  };
  /* Getting words from a voice: the host page's dictation if it has one, else the browser's own speech recognition. */
  let host = null, live = null; try { window.claude?.use?.('dictation').then(d => { host = d; d?.onPartial(({ text }) => live?.part(text)); d?.onFinal(({ text }) => live?.add(text)); d?.onState(({ state }) => { if (state === 'idle') live?.end(); }); }).catch(() => {}); } catch { /* not hosted there */ }
  /* One tap opens a conversation: the person talks, a short silence ends their turn, Rosie answers, then listens again.
     Rosie never listens while she is speaking, and drops anything that is only her own voice coming back. */
  const converse = ({ heard, turn, idle, fail }) => {
    const ms = (k, d) => clamp(C.voice[k], 40, 60000, d), SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    let phase = 'hear', words = '', now = '', kept = '', resumed = false, rec = null, timer = 0, longest = 0, over = false, lost = false, last = '';
    const said = () => (words + ' ' + now).trim(), plainWords = t => t.toLowerCase().replace(/[^a-z0-9 ]/g, '').split(/\s+/).filter(Boolean);
    const isEcho = t => { const w = plainWords(t), r = new Set(plainWords(last)); return w.length > 3 && w.filter(x => r.has(x)).length / w.length > .8; };
    const drop = () => { const r = rec; rec = null; if (r) { r.onresult = r.onerror = r.onend = null; try { r.abort ? r.abort() : r.stop(); } catch { /* already stopped */ } } };
    const close = why => { if (over) return; over = true; clearTimeout(timer); clearTimeout(longest); live = null; drop(); if (host) try { host.stop(); } catch { /* already stopped */ } if (why === 'none' || why === 'blocked') fail(why); else if (why) idle(); };
    const end = () => { if (over || phase !== 'hear') return; const t = said(); clearTimeout(timer); clearTimeout(longest); words = now = ''; if (!t) return close('quiet'); if (isEcho(t)) return hear(); phase = 'think'; drop(); turn(t); };
    const arm = () => { clearTimeout(timer); const t = said(); timer = setTimeout(end, !t ? ms('waitMs', 9000) : V.unfinished(t) ? Math.max(ms('pauseMs', 1700), ms('midMs', 4000)) : ms('pauseMs', 1700)); };
    const got = () => { if (!over && phase === 'hear') { heard(said()); arm(); } };
    const start = () => {
      if (host) return true;
      if (!SR) { close('none'); return false; }
      try {
        const r = rec = new SR(); r.lang = C.voice.lang; r.interimResults = true; r.continuous = true;
        r.onresult = e => { let a = '', b = ''; for (const x of e.results) x.isFinal ? a += x[0].transcript + ' ' : b += x[0].transcript; words = `${kept} ${a}`.trim(); now = b.trim(); got(); };
        r.onerror = e => { if (!['no-speech', 'aborted'].includes(e.error)) close('blocked'); }; /* Browsers stop listening on their own. Mid-sentence, start again once and keep the words. */
        r.onend = () => { if (rec === r && phase === 'hear' && !resumed && V.unfinished(said())) { resumed = true; kept = said(); words = kept; now = ''; return void start(); } end(); }; r.start(); return true;
      } catch { close('blocked'); return false; }
    };
    const hear = () => { if (over) return; if (lost) return close('quiet'); phase = 'hear'; words = now = kept = ''; resumed = false; if (!start()) return; heard(''); arm(); clearTimeout(longest); longest = setTimeout(end, ms('listenMs', 30000)); };
    live = { part: t => { if (phase === 'hear') { now = t; got(); } }, add: t => { if (phase === 'hear') { words = (words + ' ' + t).trim(); now = ''; got(); } }, end: () => { lost = true; end(); },
      tap: () => { if (phase !== 'hear') { hush(); return hear(); } if (said()) end(); else close('quiet'); }, drop: () => close(), again: line => { last = line; if (phase !== 'hear') hear(); }, busy: () => { phase = 'talk'; clearTimeout(timer); clearTimeout(longest); drop(); } };
    try { if (host) Promise.resolve(host.start()).catch(() => close('blocked')); } catch { return close('blocked'); }
    hear();
  };
  const startTalk = () => {
    const here = run;
    if (!S.v || (S.sent && S.handed)) { S.v = V.fresh(); S.talk = []; S.alert = S.danger = S.handed = false; S.placed = []; }
    const micb = $('#mic'), heard = $('#heard'), box = $('#talk'), field = $('#say'), form = $('#sayform'); let step = 0, now = {};
    const label = on => { micb.setAttribute('aria-pressed', on === 'hear'); $('#miclabel').textContent = { hear: 'Listening', talk: 'Rosie’s talking' }[on] || 'Tap and talk'; };
    const paint = () => { const n = V.list(S.v), open = n.length && !S.v.ask;
      $('#notes').innerHTML = [...S.placed.map(x => `${x}, ordered`), ...n].map(x => `<li>${esc(x)}</li>`).join('') || '<li class="none">Nothing yet</li>'; box.innerHTML = S.talk.slice(-10).map(line).join('');
      $('#after').innerHTML = `${S.handed ? buzz() : open ? `<div class="row">${S.v.check ? '<button type="button" class="btn" data-say="Yes, that’s right">Yes, that’s right</button><button type="button" class="ghost" data-say="No, not quite">Change something</button>' : '<button type="button" class="btn" data-say="That’s everything">That’s everything</button>'}<button type="button" class="link" id="clear">Clear it</button></div>` : ''}${now.danger ? `<div class="card alert"><h2>${S.by === 'me' ? 'Call 911 first' : 'You’d get a text straight away'}</h2><p>${S.by === 'me' ? 'Rosie can’t get emergency help. She only runs errands.' : `It says ${esc(S.name)} may be in danger and asks you to call ${who().them} now.`}</p></div>` : ''}${now.refused && !S.handed ? `<div class="card alert"><h2>${S.by === 'me' ? 'Refused for everyone' : 'You’d get a text straight away'}</h2><p>${S.by === 'me' ? 'Rosie never buys gift cards, sends money or shares card details, whoever asks.' : `It says what ${esc(S.name)} asked for and suggests you call ${who().them}.`}</p></div>` : ''}`;
      $$('#after [data-say]').forEach(b => b.onclick = () => take(b.dataset.say)); if ($('#clear')) $('#clear').onclick = () => { live?.drop(); hush(); S.v = V.fresh(); S.alert = S.danger = false; S.placed = []; now = {}; label(); heard.textContent = 'All cleared. What do you need?'; paint(); micb.focus(); }; };
    const take = async text => { const id = ++step, said = text.trim().slice(0, C.voice.maxChars), r = V.hear(said, S.v), typed = form.contains(document.activeElement), pressed = $('#after').contains(document.activeElement); S.v = r.v; now = r; if (S.handed) { S.handed = false; S.open = !S.sent; S.placed = []; }
      if (r.confirmed && locked() && !pending()) { S.v.check = true; return go('keep'); } /* the free errand is used: the list waits while they decide */
      if (r.refused || r.danger) { S.alert ||= !!r.refused; S.danger ||= !!r.danger; track(r.danger ? 'emergency_heard' : 'request_refused'); }
      if (said) S.talk.push({ who: 'c', as: me(), say: said }); S.talk.push({ who: 'r', say: r.say }); field.value = ''; heard.textContent = r.say; live?.busy(); hush();
      const req = V.requests(S.v); if (r.confirmed && Object.keys(req).length) { const all = V.list(S.v); newErrand(req, 'app'); S.v = V.without(S.v, S.auto); const left = V.list(S.v); S.placed = all.filter(x => !left.includes(x)); S.handed = true; track('request_app'); live?.drop(); }
      paint(); label(live ? 'talk' : ''); $('#told').textContent = S.handed ? `Rosie’s text: ${preview()}` : '';
      /* Keep people where they were: in the box they type in, or on the next button. */
      if (pressed) (text === 'No, not quite' ? field : $('#after .btn') || field).focus({ preventScroll: true });
      for (const x of S.handed ? [$('#after')] : typed ? [heard, form] : pressed ? [document.activeElement] : [box.lastElementChild]) x?.scrollIntoView({ block: 'nearest' });
      if (r.danger) live?.drop();
      if (live && !S.sound) return live.again(r.say);
      await speak(r.say, 'r'); if (here !== run) return; if (id === step && live) live.again(r.say); else if (id === step) label(); };
    if (S.handed && S.req && !S.sent) heard.textContent = 'Rosie has sent the costs. Say something new to change the list.';
    paint();
    micb.onclick = () => { if (live) return live.tap(); step++; hush(); label('hear');
      converse({ heard: t => { label('hear'); heard.textContent = t || 'Listening…'; }, turn: take, idle: () => { label(); heard.textContent = 'I’m here when you’re ready. Tap and talk.'; }, fail: () => { label(); heard.textContent = 'The microphone isn’t available here. Type it below, or tap an example.'; track('mic_unavailable'); field.focus(); } }); };
    $('#sayform').onsubmit = e => { e.preventDefault(); if (field.value.trim()) take(field.value); else heard.textContent = 'Type what you need first, such as “milk and bread”.'; if (here === run) field.focus({ preventScroll: true }); };
    $$('.tries button').forEach(b => b.onclick = () => take(b.textContent));
    $$('[name=by]').forEach(r => r.onchange = () => { S.by = r.value; $('h1').textContent = S.by === 'me' ? `What does ${S.name} need?` : `What do you need, ${S.name}?`; paint(); });
    $('#sound').onclick = soundToggle;
  };
  /* Approval is a text conversation. Only a plain yes, sent after the total has been shown, spends anything. */
  const startThread = () => {
    S.unseen = [];
    const id = run, box = $('#thread'), quick = $('#quick'), field = $('#text'), form = $('#reply');
    const down = () => { const m = $('#msgs'); m.scrollTop = m.scrollHeight; };
    const freeze = m => { if (m.card && !m.rows) { const q = reqs()[m.card], on = q.items.filter(i => !S.off.includes(i.id)); Object.assign(m, { title: q.title, sum: cost(m.card), rows: [...on.map(i => [i.label, i.cost]), ...(q.fee ? [[q.fee.label, q.fee.cost]] : [])] }); } return m; };
    const tools = () => {
      const busy = S.shown < S.thread.length; form.hidden = S.sent; $('#msgs').setAttribute('aria-busy', busy);
      if (busy) return quick.innerHTML = '';
      if (S.sent) { quick.innerHTML = `<button type="button" class="btn" data-go="done">${keys().some(yes) ? `See how ${how()} is doing` : 'See what Rosie did'}</button>`; return; }
      const left = S.pend.filter(k => cost(k)), extra = left.length > 1 ? `Skip ${SHORT[left.at(-1)]}` : (i => i.length > 1 ? `No ${i.at(-1).label.toLowerCase().replace(/ ×.*| \(.*|^usual /g, '').replace(/^(ride (?:there|home)).*/, '$1')}` : '')(left.length ? reqs()[left[0]].items.filter(i => !S.off.includes(i.id)) : []);
      quick.innerHTML = [due() ? `Yes, ${money(due())} is fine` : '', extra, 'Not this time'].filter(Boolean).map((t, i) => `<button type="button" class="${i || !due() ? 'ghost' : 'btn'}" data-text="${esc(['yes', extra, 'Not this time'][due() ? i : i + 1 + !extra])}">${esc(t)}</button>`).join('');
      $$('[data-text]', quick).forEach(b => b.onclick = () => { answer(b.dataset.text, b.textContent); });
    };
    const flow = async () => { tools(); while (S.shown < S.thread.length) {
      const m = freeze(S.thread[S.shown]); if (!m.me) { box.insertAdjacentHTML('beforeend', '<li class="r dots" aria-hidden="true"><i></i><i></i><i></i></li>'); down(); await wait(clamp(C.timing.textMs, 10, 5000, 1100)); if (id !== run) return; $('.dots', box)?.remove(); }
      box.insertAdjacentHTML('beforeend', bubble(m)); S.shown++; down(); } tools(); down(); };
    const answer = (text, shownAs) => {
      if (S.sent || S.shown < S.thread.length || !text.trim()) return; /* nobody can approve a total they haven't seen */
      const group = ks => ks.map(k => ({ id: k, items: reqs()[k].items })), r = V.reply(text, group(S.pend), S.off), T = S.thread, rest = S.auto; field.value = '';
      T.push({ me: true, say: (shownAs || text).trim().slice(0, C.voice.maxChars) }); if (quick.contains(document.activeElement)) $('#msgs').focus({ preventScroll: true });
      const pick = ids => { const g = S.pend.filter(k => reqs()[k].items.every(i => ids.includes(i.label))), one = S.pend.filter(k => !g.includes(k)).flatMap(k => reqs()[k].items.filter(i => ids.includes(i.label)).map(i => i.label)); return V.say([...one, ...g.map(k => SHORT[k])]); };
      const total = () => due() ? `The total is ${money(due())}. Is it OK to go ahead?` : `That leaves nothing to buy. Shall I tell ${S.name} not this time?`;
      if (r.act === 'yes' && due()) { track('approved'); const paid = due(); send(); T.push({ say: `Thank you. ${money(paid)} approved. I’m on it.` }, ...summary()); }
      else if (r.act === 'no' || r.act === 'yes') { S.no = [...S.pend]; track('refused'); send(); T.push({ say: `OK, I won’t order ${rest.length ? names(S.pend) : 'anything'}. I’ll tell ${S.name} you’ll be in touch.` }); }
      else if (r.act === 'change') { S.off = r.off; track('reply_changed'); T.push({ say: `${r.out.length ? `I’ve taken off ${pick(r.out)}. ` : ''}${r.back.length ? `${V.say(r.back).replace(/^./, c => c.toUpperCase())} ${r.back.length > 1 ? 'are' : 'is'} back on. ` : ''}${total()}` }); }
      else if (r.act === 'danger') T.push({ say: `If someone may be in danger, call 911 now. I can’t get emergency help. I haven’t ordered anything from this text.` });
      else if (rest.length && ['change', 'same', 'amount'].includes(V.reply(text, group(rest)).act)) T.push({ say: `I’ve already ordered ${names(rest)}, because that was inside your ${money(S.limit, true)} a day, so I can’t change it here. ${total()}` });
      else if (r.act === 'when') T.push({ say: `${S.pend.filter(k => cost(k)).map(k => reqs()[k].title).join('. ')}. ${total()}` });
      else if (r.act === 'info') T.push({ say: `${V.say(S.pend.filter(k => cost(k)).map(k => `${SHORT[k]} ${money(cost(k))}`)).replace(/^./, c => c.toUpperCase())}. ${total()}` });
      else if (r.act === 'same') T.push({ say: `That’s how it is now. ${total()}` });
      else if (r.act === 'amount') T.push({ say: `I can take things off here, but I can’t change how many, so nothing has changed. For that, talk to me in the app. ${total()}` });
      else if (r.act === 'extra') T.push({ say: `I can take things off here. To add something, talk to me in the app. ${total()}` });
      else if (r.act === 'refused') { track('request_refused'); T.push({ say: `I never buy gift cards, send money or share card details. ${total()}` }); }
      else T.push({ say: `I didn’t follow that, so I haven’t ordered anything. Say “yes”, “not this time”, or what to take off. ${total()}` });
      flow().then(() => { if (id === run) ($('[data-go]', quick) || field).focus({ preventScroll: true }); });
    };
    box.innerHTML = S.thread.slice(0, S.shown).map(bubble).join(''); form.onsubmit = e => { e.preventDefault(); answer(field.value); };
    down(); flow();
  };
  const soundToggle = e => { S.sound = !S.sound; if (!S.sound) hush(); e.target.setAttribute('aria-pressed', S.sound); e.target.textContent = `Sound ${S.sound ? 'on' : 'off'}`; };

  const after = {
    home: () => { S.lost = false; $('#hear').onclick = () => { track('sample_heard'); const mini = $('#mini'); playCall('errand', mini, null, C.calls.errand.slice(0, 3), () => { mini.insertAdjacentHTML('beforeend', '<li class="end">That’s how a call starts. Set Rosie up to hear the rest.</li>'); mini.lastElementChild.scrollIntoView({ block: 'nearest' }); }); mini.scrollIntoView({ block: 'nearest' }); }; },
    setup: () => { $('#setup').onsubmit = e => { e.preventDefault(); const v = $('#name').value.normalize('NFC').replace(/[\p{Cc}\p{Cf}]/gu, '').trim(), er = $('#e-name'); er.textContent = v ? '' : 'Add a first name so Rosie can say hello.'; $('#name').setAttribute('aria-invalid', !v); if (!v) return $('#name').focus(); S = { ...fresh(), rel: S.rel, limit: S.limit, sound: S.sound, paid: S.paid, used: S.used, spent: S.spent, name: v.slice(0, C.limits.nameChars) }; track('setup_done'); go('card'); };
      $$('[name=rel]').forEach(r => r.onchange = () => { const old = who(); S.rel = r.value; if ([old.name, ''].includes($('#name').value.trim())) $('#name').value = who().name; }); },
    call: () => startCall('errand'), scam: () => startCall('scam'), talk: startTalk,
    ask: startThread,
    done: () => { const id = ++run, li = $$('#steps li'); (async () => { for (const l of li) { if (id !== run) return; l.classList.add('on'); await wait(clamp(C.timing.stepMs, 50, 4000, 900)); } if (id === run) track('errand_done'); })(); },
    keep: () => { track('paywall_seen'); $('#pay').onclick = () => { S.paid = true; track('plan_chosen'); go('week'); }; },
    week: () => { if ($('#stop')) $('#stop').onclick = () => { S.paid = false; track('plan_stopped'); go('home'); }; }
  };
  const go = r => { if (location.hash === '#' + r) render(); else location.hash = r; };
  /* Which screen may open now. Nothing says "ordered" before a yes, and a list being changed can't be approved. */
  const allowed = r => (r === 'talk' && locked() && !pending()) || (r === 'call' && locked() && !S.called) ? 'keep' : (r === 'done' && !S.sent) || (r === 'ask' && !S.req) ? 'home' : r === 'ask' && S.open ? 'talk' : r;
  const render = first => {
    const r = location.hash.slice(1) || 'home', name = allowed(Object.hasOwn(views, r) ? r : 'home');
    if (name !== r && Object.hasOwn(views, r)) history.replaceState(null, '', '#' + name); /* replace, so Back still works */
    run++; hush(); live?.drop(); main.innerHTML = views[name](); after[name]?.(); track('screen_' + name);
    const lim = $('#limit'); if (lim) lim.oninput = () => { S.limit = +lim.value; $('#limitout').textContent = limitText(); lim.setAttribute('aria-valuetext', limitText()); if ($('#log')) { $('#log').innerHTML = weekLog(); $('#weeksum').innerHTML = `<b>${weekSum()}</b>`; } };
    if (first !== true) { const h = $('h1'); h.tabIndex = -1; h.focus({ preventScroll: true }); scrollTo(0, 0); if (name === 'ask') $('.handset').scrollIntoView({ block: 'nearest' }); }
  };
  document.addEventListener('click', e => { const b = e.target.closest('[data-go]'); if (b) go(b.dataset.go); });
  $('#skip').onclick = e => { e.preventDefault(); main.focus(); };
  $('#restart').onclick = () => { S = fresh(); go('home'); };
  addEventListener('hashchange', render); addEventListener('pagehide', hush);
  /* A reload forgets everything. Say so, instead of showing someone else's name or an approval nobody asked for. */
  const again = performance.getEntriesByType?.('navigation')[0]?.type === 'reload', from = location.hash.slice(1);
  if (['ask', 'done', 'keep'].includes(from) || (again && ['card', 'call', 'scam', 'week'].includes(from))) { S.lost = again; history.replaceState(null, '', '#home'); }
  render(true);
}
