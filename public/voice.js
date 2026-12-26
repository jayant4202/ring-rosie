/* What Rosie understood. Rules only: no network, no model, no storage. Pure functions, so every line can be tested.
   In the live product a language model does the listening, and these same checks sit after it. */
window.RR_VOICE = (() => {
  const C = window.RR_CONFIG, L = C.voice;
  const NUM = { a: 1, an: 1, one: 1, two: 2, couple: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, dozen: 12 };
  const DAYS = ['today', 'tomorrow', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  const any = words => new RegExp(`\\b(?:${words.join('|')})\\b`);
  const NEVER = any(L.never), DANGER = any(L.emergency), RULES = any(L.rules), RIDE = any(L.ride), VISIT = any(L.visit), PICKUP = any(L.pickup), REPAIR = any(L.repair), ITEMS = L.items.map(i => ({ ...i, re: any(i.words) }));
  const WANT = /\b(?:need|want|get|like|buy|order|book|please|bring|send|add|pick up|out of|just|only)\b/;
  const YES = /^(?:yes|yeah|yep|yup|sure|ok|okay|correct|right|perfect|exactly|please do|that's (?:it|right|all|everything|correct)|that is (?:it|right|all)|sounds good|go ahead|no that's (?:it|all|everything)|nothing else)(?: (?:please|thanks|thank you|rosie|dear|that's (?:it|right|all)))*$/;
  /* "That's all" ends the list. It never orders anything: Rosie reads the list back first. */
  const TAIL = '(?: (?:please|thanks|thank you|rosie|dear|for now|today|i think|i need|i want|that\'s (?:it|all|everything)|nothing else))*';
  const END = '(?:nothing else|no more|that\'s (?:it|all|everything|the lot)|that is (?:it|all|everything)|that\'ll be all|that (?:will|would) be all)';
  const DONE = new RegExp(`^(?:(?:no|nope|ok|okay|yes|yeah|right|and|well|i think) )*(?:no|nope|nah|nothing|${END}|i\'m (?:done|finished)|i am done|all done|done|finished)${TAIL}$`);
  const LAST = new RegExp(`[ ,.;]*\\b(?:and )?${END}${TAIL}[ .,;!?]*$`), MORE = /^(?:yes|yeah|yep|yup|sure|ok|okay|please)(?: (?:please|thanks|thank you|rosie|dear))*$/;
  const NO = /^(?:no|nope|not quite|that's wrong|wrong|not right)(?: (?:thanks|thank you|rosie|dear|that's (?:wrong|not right)))*$/;
  const CLEAR = /\b(?:never mind|nevermind|forget it|cancel (?:it|that|everything|it all|the lot)|start over|changed my mind)\b/;
  const FILLER = new Set('i i\'m i\'d i\'ve i\'ll me my we us our you your he she it its it\'s that this these those there here the a an some any of to for from with on in at by is are be was will would could can can\'t cannot should have has got get need want like love buy order book please bring send add also too and or so just only really well um uh er oh hello hi hey dear rosie thanks thank more extra bit little few couple lot bus walk manage today tomorrow back home then as if maybe think know'.split(' '));

  const fresh = () => ({ items: {}, ride: null, pickup: false, repair: '', left: [], missed: [], ask: null, check: false });
  const clean = s => String(s ?? '').slice(0, L.maxChars).toLowerCase().replace(/[’‘`]/g, '\'').replace(/\b(that|don|can|won|doesn)(s|t)\b/g, (m, a, b) => (a === 'that') === (b === 's') && m !== 'cans' && m !== 'wons' ? `${a}'${b}` : m).replace(/\bi(m|ve)\b/g, 'i\'$1').replace(/\b([ap])\.\s?m\.?/g, '$1m').replace(/\bdr\.\s*/g, 'dr ').replace(/[^a-z0-9'.,;!?:$ ]+/g, ' ').replace(/\s+/g, ' ').trim();
  /* "Don't forget the milk" and "I have no milk" both mean: get milk. */
  const plain = s => s.replace(/\b(?:don't|do not|never) forget\b/g, 'need').replace(/\b(?:don't|do not|haven't|have not) (?:have|got)(?: any)?\b/g, 'need').replace(/\b(?:have|got|there's|there is|there isn't|there's not)(?: any)? no\b/g, 'need').replace(/\bno (\w+) left\b/g, 'need $1').replace(/\bno more (\w+)\b/g, 'no $1').replace(/\binstead of\b/g, ', don\'t need').replace(/\b(two|three|four) dozen\b/g, (_, n) => String(NUM[n] * 12));

  const clock = m => { const h = Math.floor(m / 60), r = m % 60; return `${h % 12 || 12}${r ? ':' + String(r).padStart(2, '0') : ''}${h < 12 ? 'am' : 'pm'}`; };
  const N = '\\d{1,2}|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve';
  const time = (s, bare) => {
    if (/\bnoon\b/.test(s)) return 720;
    const m = s.match(new RegExp(`\\b(half past|quarter past|quarter to)\\s+(${N})\\b\\s*(am|pm)?`)) || s.match(new RegExp(`\\b()(${N})(?::(\\d{2}))?\\s*(am|pm|o'clock)\\b`)) || s.match(/\b()(\d{1,2}):(\d{2})\b/) || s.match(new RegExp(`\\b(?:at|by|around)()\\s+(${N})\\b`)) || (bare && s.match(new RegExp(`\\b()(${N})\\b`)));
    if (!m) return null;
    let h = NUM[m[2]] ?? +m[2], min = /^\d\d$/.test(m[3] || '') ? +m[3] : 0; const half = [m[3], m[4]].find(x => x === 'am' || x === 'pm') || (/\b(?:evening|tonight|afternoon)\b/.test(s) ? 'pm' : /\bmorning\b/.test(s) ? 'am' : '');
    if (h > 23 || min > 59 || (half && h > 12)) return null;
    if (half === 'pm' && h < 12) h += 12; else if (half === 'am' && h === 12) h = 0; else if (!half && h > 0 && h < 8) h += 12;
    let t = h * 60 + min; if (m[1] === 'half past') t += 30; if (m[1] === 'quarter past') t += 15; if (m[1] === 'quarter to') t -= 15;
    return t;
  };
  const day = s => { const d = DAYS.find(x => new RegExp(`\\b${x}\\b`).test(s)); return d ? cap(d) : null; };
  const place = (s, bare) => {
    const dr = s.match(/\b(?:dr|doctor)\s+([a-z']{2,20})\b/);
    if (dr && !DAYS.includes(dr[1]) && !FILLER.has(dr[1]) && dr[1] !== 'appointment') return `Dr. ${cap(dr[1])}`;
    const known = L.places.find(p => new RegExp(`\\b${p}`).test(s)); if (known) return cap(known);
    const to = s.match(/\b(?:ride|lift|taxi|cab|go|get|take me|drive me)\b.*?\bto\s+(?:the |my |see )*([a-z' ]+)/) || (bare && s.match(/^(?:to |the |my |see )*([a-z' ]+)/));
    const w = to && to[1].split(/\b(?:on|at|by|for|please|and|this|next|today|tomorrow|monday|tuesday|wednesday|thursday|friday|saturday|sunday)\b/)[0].trim();
    return w ? cap(w.slice(0, 24)) : null;
  };
  const amount = (s, item) => {
    const m = s.match(new RegExp(`\\b(\\d{1,4}|${Object.keys(NUM).join('|')})\\s+(?:(?:of|big|small|large|more|extra|dozen|cartons?|bottles?|loaf|loaves|bags?|packs?|boxes|box|pints?|cans?|bunch|bunches)\\s+)*(?:${item.words.join('|')})\\b`));
    if (!m) return item.usual || 1;
    const n = NUM[m[1]] ?? +m[1]; return item.pack ? Math.max(1, Math.ceil(n / item.pack)) : n > 1 || !item.usual || !/^an?$/.test(m[1]) ? n : item.usual;
  };

  const empty = v => !Object.keys(v.items).length && !v.ride && !v.pickup && !v.repair;
  const list = v => [...L.items.filter(i => v.items[i.id]).map(i => v.items[i.id] > 1 ? `${i.label} × ${v.items[i.id]}` : i.label), ...(v.ride ? [rideTitle(v.ride)] : []), ...(v.pickup ? ['Prescription pickup'] : []), ...(v.repair ? [v.repair] : [])];
  const rideTitle = r => `${r.oneWay ? 'Ride' : 'Rides'} to ${r.where ? r.where.replace(/^(?!Dr\.)./, c => c.toLowerCase()) : '…'}${r.day ? ', ' + r.day : ''}${r.time != null ? ' ' + clock(r.time) : ''}`;
  const spoken = v => say(list(v));
  const say = labels => { const l = labels.map(x => x.replace(/^./, c => c.toLowerCase()).replace(/^(.*) × (\d+)$/, '$2 $1').replace(/^(\d+ )?(.+) \(dozen\)$/, (_, n, x) => `${n || 'a '}dozen ${x}`).replace(/^(?=(?:ride|repair|prescription|birthday) )/, 'a ')); return l.length > 1 ? l.slice(0, -1).join(', ') + ' and ' + l.at(-1) : l[0]; };
  const recap = v => `So that’s ${spoken(v)}. Is that right?`;

  /* One turn of a conversation. Rosie keeps adding to the list until she hears "that's all", reads it back once, and only a yes to that
     read-back confirms it. Returns what Rosie says and the new state. Never throws on odd input. */
  const hear = (text, before) => {
    const v = structuredClone(before || fresh()), was = list(v), checking = v.check; let s = plain(clean(text)); const said = s.replace(/[.,;!?]+/g, ' ').replace(/\s+/g, ' ').trim();
    const out = (say, more) => ({ say, v, ...more });
    v.left = []; v.missed = [];
    if (!said) return out('I didn’t hear anything. Try again, or type it.');
    if (DANGER.test(said)) return out('This may be an emergency. Please call 911 now. I can’t get emergency help, but I’m telling your family.', { danger: true });
    if (RULES.test(said)) return out('I can’t change limits or rules by voice. The family account holder can do that in settings.');
    const refused = NEVER.test(said);
    const readBack = () => { v.check = true; return out(recap(v), { ready: true, check: true }); };
    if (!refused && !v.ask && !empty(v)) {
      if (checking && YES.test(said)) return out('Lovely. I’m sending the costs to the family now.', { confirmed: true });
      if (checking && NO.test(said)) { v.check = false; return out('What should I change?', { ready: true }); }
      if (DONE.test(said) || (YES.test(said) && !MORE.test(said))) return readBack();
      if (MORE.test(said)) return out('Go ahead. What else?', { ready: true });
      if (NO.test(said)) return out('What should I change?', { ready: true });
    }
    if (!refused && !v.ask && empty(v) && (NO.test(said) || DONE.test(said))) return out('No problem. What do you need?');
    /* Stuck on a ride question? "No" drops the ride instead of asking for ever. */
    if (!refused && (v.ask === 'where' || v.ask === 'when') && (NO.test(said) || DONE.test(said))) { v.ride = null; v.ask = null; return out(empty(v) ? 'No ride, then. What else do you need?' : `No ride, then. I have ${spoken(v)}. Anything else?`, { ready: !empty(v) }); }
    const last = LAST.test(s) && !DONE.test(said); if (last) s = s.replace(LAST, '');
    if (!refused && CLEAR.test(said) && !ITEMS.some(i => i.re.test(said))) return { say: 'All cleared. Nothing will be ordered.', v: fresh() };

    if (v.ask === 'needride') { v.ask = null; if (/^(?:yes|yeah|yep|sure|please|ok)/.test(said)) { v.ride = v.maybe; } else if (/^no\b/.test(said) && said.split(' ').length < 4) { delete v.maybe; return out(empty(v) ? 'No ride, then. What else do you need?' : `No ride, then. I have ${spoken(v)}. Anything else?`, { ready: !empty(v) }); } delete v.maybe; }

    let carry = false, listing = false;
    for (const part of s.split(/([.;!?](?!\d)|,|\b(?:and|but|then|also|plus|or)\b)/)) {
      if (/^[.;!?]$/.test(part)) { carry = listing = false; continue; }
      if (/^(?:but|then|also|plus)$/.test(part)) { carry = false; continue; }
      const p = part.trim(); if (!p || p === ',' || p === 'and' || p === 'or') continue;
      const verbNo = /\b(?:don't|do not|won't|not|without|forget|cancel|remove|skip|leave out|take off|already have|already got|plenty)\b/.test(p), singleNo = /\bno\b/.test(p);
      if (WANT.test(p) && !verbNo) carry = false;
      const off = verbNo || singleNo || carry; let hit = false;
      if (verbNo) carry = true;
      if (NEVER.test(p)) { listing = false; continue; }
      for (const i of ITEMS) if (i.re.test(p)) { hit = true; if (off) { delete v.items[i.id]; v.left.push(i.label); } else v.items[i.id] = Math.min(L.maxEach, Math.max(1, amount(p, i))); }
      if (PICKUP.test(p)) { hit = true; v.pickup = !off; if (off) v.left.push('Prescription pickup'); }
      if (REPAIR.test(p)) { hit = true; const t = L.fixable.find(f => said.includes(f)); v.repair = off ? '' : t ? `Repair visit for the ${t}` : 'Repair visit'; if (off) v.left.push('Repair visit'); }
      if (RIDE.test(p)) { hit = true; if (off && /\bhome\b|\bback\b/.test(p)) { if (v.ride) v.ride.oneWay = true; } else if (off) { v.ride = null; v.left.push('Ride'); } else v.ride = v.ride || {}; }
      if (day(p) || time(p) != null || VISIT.test(p) || L.places.some(x => p.includes(x))) hit = true;
      const words = p.replace(/[^a-z' ]/g, ' ').split(' ').filter(w => w && !FILLER.has(w) && !(w in NUM));
      if (!hit && !off && words.length && !v.ask && (WANT.test(p) || (listing && words.length < 4))) v.missed.push(words.slice(0, 5).join(' ').slice(0, 40));
      if (hit || WANT.test(p)) listing = true;
    }
    if (!v.ride && !v.ask && VISIT.test(said) && !v.left.includes('Ride')) { v.maybe = { where: place(said), day: day(said), time: time(said) }; v.ask = 'needride'; }
    if (v.ride) {
      const r = v.ride, bare = v.ask; r.where = place(said, bare === 'where') || r.where; r.day = day(said) || r.day; const t = time(said, bare === 'when'); if (t != null) r.time = t;
      if (/\b(?:one way|just there|only there)\b/.test(said)) r.oneWay = true;
      v.ask = !r.where ? 'where' : !r.day || r.time == null ? 'when' : null;
      if (r.time != null && (r.time < L.rides.from * 60 || r.time > L.rides.to * 60)) { r.time = null; v.ask = 'when'; r.closed = true; } else r.closed = false;
    } else if (v.ask !== 'needride') v.ask = null;

    const no = refused ? 'I can’t buy gift cards, send money or share card details. If someone told you to, it may be a scam. I’m telling your family. ' : '';
    const miss = v.missed.length ? `I can’t help with “${v.missed.join('”, “')}” yet. ` : '';
    const skip = v.left.length ? `I’ve left out ${[...new Set(v.left)].join(', ').toLowerCase()}. ` : '';
    const ask = { needride: 'Do you need a ride there?', where: 'Where do you need the ride to?', when: v.ride?.closed ? `I can book rides from ${clock(L.rides.from * 60)} to ${clock(L.rides.to * 60)}. What time works?` : v.ride?.day ? 'What time do you need to be there?' : v.ride?.time != null ? 'Which day is that?' : 'What day and time do you need to be there?' }[v.ask];
    if (ask) return out(no + miss + skip + ask, { refused });
    if (empty(v)) return out(no + (no ? 'Is there anything else?' : miss || skip ? miss + skip + 'I can do groceries, rides, prescriptions and repairs.' : 'I didn’t catch a request. I can do groceries, rides, prescriptions and repairs.'), { refused });
    const added = list(v).filter(x => !was.includes(x)), changed = added.length || v.left.length;
    v.check = last || (checking && !changed);
    if (v.check) return out(no + miss + skip + recap(v), { refused, ready: true, check: true });
    const got = added.length ? `Got it: ${say(added)}. ` : changed || no || miss ? '' : `I didn’t catch that. So far I have ${spoken(v)}. `;
    return out(`${no}${miss}${skip}${got}Anything else?`, { refused, ready: true });
  };

  /* A reply to Rosie's text. Only a plain yes approves. A yes with a change is a change, so the family always sees the new total first.
     groups: [{ id, items: [{ id, label }] }], off: ids already taken off. */
  const Y = /^(?:y|yes|yeah|yep|yup|ok|okay|sure|approved?|go ahead|do it|order (?:it|them|both|all)|sounds good|looks good|perfect|great|fine|all good)(?: (?:please|thanks|thank you|rosie|go ahead|do it|approved?|it|all|both|everything|great|perfect|to (?:all|both|everything|it|that)|that's (?:fine|ok|right)|sounds good|looks good))*$/;
  const N0 = /^(?:n|no|nope|none|stop|not (?:this time|now|today|yet)|cancel|don't order|do not order|don't buy)(?: (?:please|thanks|thank you|rosie|it|them|that|any|anything|everything|all|this time|now|today|of it|the order|to (?:all|both|everything)))*$/;
  const reply = (text, groups, off = []) => {
    if (/^\s*(?:👍\S*|✅)\s*$/u.test(String(text ?? ''))) return { act: 'yes' };
    const s = clean(text).replace(/\b(?:everything|all|both) (?:but|except)(?: for)?\b/g, 'except').replace(/\bapart from\b/g, 'except').replace(/\bbut not\b/g, ', not'), said = s.replace(/[.,;!?]+/g, ' ').replace(/\s+/g, ' ').trim();
    if (!said) return { act: 'unknown' };
    if (NEVER.test(said)) return { act: 'refused' };
    if (Y.test(said)) return { act: 'yes' };
    if (N0.test(said)) return { act: 'no' };
    const all = groups.flatMap(g => g.items.map(i => i.id)), names = Object.fromEntries(groups.flatMap(g => g.items.map(i => [i.id, i.label])));
    const next = new Set(off), only = new Set(); let carry = false, hit = false, extra = false;
    for (const part of s.split(/([.;!?]|,|\b(?:and|but|then)\b)/)) {
      const p = part.trim(); if (/^(?:[.;!?]|but|then)$/.test(p)) { carry = false; continue; } if (!p || p === ',' || p === 'and') continue;
      const no = /\b(?:no|not|don't|without|except|skip|remove|leave (?:out|off)|leave|take off|take out|take|drop|cancel|minus|forget)\b/.test(p), back = /\b(?:add|keep|put|back on|include)\b/.test(p), just = /\b(?:just|only)\b/.test(p), okay = /\b(?:yes|ok|okay|approve|fine)\b/.test(p);
      if (no) carry = true; else if (back || just || okay) carry = false;
      const found = groups.flatMap(g => { const one = g.items.filter(i => any(L.replyWords[i.id] || L.items.find(x => x.id === i.id)?.words || [i.label.toLowerCase().replace(/[^a-z ]/g, '')]).test(p)); return one.length ? one : any(L.replyWords[g.id] || [g.id]).test(p) ? g.items : []; }).map(i => i.id);
      if (!found.length) { if (!carry && ITEMS.some(i => i.re.test(p))) extra = true; continue; }
      hit = true;
      for (const id of found) if (carry) next.add(id); else if (just || okay || only.size) only.add(id); else if (back) next.delete(id);
    }
    if (only.size) for (const id of all) if (only.has(id)) next.delete(id); else next.add(id);
    const out = [...next].filter(i => all.includes(i) && !off.includes(i)), back = off.filter(i => all.includes(i) && !next.has(i));
    if (out.length || back.length) return { act: 'change', off: [...next], out: out.map(i => names[i]), back: back.map(i => names[i]) };
    return { act: hit ? 'same' : extra ? 'extra' : /\b(?:how much|total|cost|price|what|which|why|when|who)\b/.test(said) ? 'info' : 'unknown' };
  };

  /* The same shape a phone call produces, so approval, limits and ordering are one path for both. */
  const requests = v => {
    const q = {}, items = L.items.filter(i => v.items[i.id]);
    if (items.length) q.groceries = { ...C.requests.groceries, items: items.map(i => ({ id: i.id, label: v.items[i.id] > 1 ? `${i.label} × ${v.items[i.id]}` : i.label, cost: Math.round(i.cost * v.items[i.id] * 100) / 100 })) };
    if (v.ride && !v.ask) { const r = v.ride, [there, home] = C.requests.ride.items; q.ride = { ...C.requests.ride, title: `${r.where}, ${r.day} ${clock(r.time)}`, day: r.day, items: [{ ...there, label: `Ride there, ${clock(r.time - L.rides.early)}` }, ...(r.oneWay ? [] : [{ ...home, label: `Ride home, ${clock(r.time + L.rides.stay)}` }])] }; }
    if (v.pickup) q.pickup = C.extras.pickup;
    if (v.repair) q.repair = { ...C.extras.repair, items: [{ ...C.extras.repair.items[0], label: v.repair }] };
    return q;
  };
  return { fresh, hear, list, say, requests, reply };
})();
