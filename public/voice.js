/* What Rosie understood. Rules only: no network, no model, no storage. Pure functions, so every line can be tested.
   In the live product a language model does the listening, and these same checks sit after it. */
window.RR_VOICE = (() => {
  const C = window.RR_CONFIG, L = C.voice;
  const NUM = { a: 1, an: 1, one: 1, two: 2, couple: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, dozen: 12, thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16, seventeen: 17, eighteen: 18, nineteen: 19, twenty: 20, thirty: 30 };
  const DAYS = ['today', 'tomorrow', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  const any = words => new RegExp(`\\b(?:${words.join('|')})\\b`);
  const NEVER = any(L.never), DANGER = any(L.emergency), SELF = any(L.selfHarm), BROKEN = /\b(?:broken?|busted|not working|stopped working)\b/, FIXABLE = new RegExp(`\\b(${L.fixable.join('|')})s?\\b`), RULES = any(L.rules), RIDE = any(L.ride), VISIT = any(L.visit), PICKUP = any(L.pickup), REPAIR = any(L.repair), OTHERS = new RegExp(any(L.others).source, 'g'), ITEMS = L.items.map(i => ({ ...i, re: any(i.words) })), ANSWERS = L.answers.map(a => ({ re: new RegExp(a.when), say: a.say }));
  const WANT = /\b(?:need|want|get|like|buy|order|book|please|bring|send|add|pick up|out of|just|only)\b/;
  const AGREE = '(?:yes|y|yeah|yep|yup|sure|ok|okay|correct|right|perfect|exactly|great|lovely|please do|sounds good|go ahead|it is|(?:that\'s|that is) (?:it|right|all|everything|correct|perfect|fine|good|great|lovely))';
  const YES = new RegExp(`^(?:${AGREE}|no that's (?:it|all|everything)|nothing else)(?: (?:${AGREE}|please|thanks|thank you|rosie|dear))*$`), HUM = /\b(?:um|uh|er|erm|oh|well|so|then|and|i said)\b/g;
  /* "That's all" ends the list. It never orders anything: Rosie reads the list back first. */
  const TAIL = '(?: (?:please|thanks|thank you|rosie|dear|bye|then|for now|for today|for this week|today|i think|i need|i want|that\'s (?:it|all|everything)|nothing else))*';
  const END = '(?:nothing else|no more|that\'s (?:it|all|everything|the lot)|that is (?:it|all|everything)|(?:that\'ll|that will|that would) (?:be (?:all|it|everything)|do)|that\'s enough|(?:good)?bye)';
  const DONE = new RegExp(`^(?:(?:no|nope|ok|okay|yes|yeah|right|and|well|i think) )*(?:no|nope|nah|nothing|${END}|i\'m (?:done|finished)|i am done|all done|done|finished)${TAIL}$`);
  const LAST = new RegExp(`[ ,.;]*\\b(?:and )?${END}${TAIL}[ .,;!?]*$`), MORE = /^(?:yes|yeah|yep|yup|sure|ok|okay|please)(?: (?:please|thanks|thank you|rosie|dear))*$/;
  const NO = /^(?:no|nope|not quite|that's wrong|wrong|not right)(?: (?:no|not quite|not right|thanks|thank you|rosie|dear|that's (?:wrong|not right)))*$/;
  const CLEAR = /\b(?:never mind|nevermind|forget it|cancel (?:it|that|everything|it all|the lot)|start (?:over|again)|changed my mind)\b/;
  const FILLER = new Set('i i\'m i\'d i\'ve i\'ll me my we us our you your he she it its it\'s that this these those there here the a an some any of to for from with on in at by is are be was will would could can can\'t cannot should have has got get need want like love buy order book please bring send add also too and or so just only really well um uh er oh hello hi hey dear rosie thanks thank more extra bit little few couple lot bus walk manage today tomorrow back home then as if maybe think know yes yeah no ok okay right sure good morning afternoon evening night lovely nice weather day sorry again wait actually let see please bye am pm anyway wondering possibly perhaps kindly say says said they he\'s scratch everything'.split(' '));

  const N = '\\d{1,2}|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve';
  /* The same letters, however they were typed: full-width, accented, look-alike or with invisible characters between them. */
  const ALIKE = { а: 'a', с: 'c', е: 'e', о: 'o', р: 'p', х: 'x', у: 'y', і: 'i', ј: 'j', ѕ: 's', ԁ: 'd', т: 't', к: 'k', м: 'm', ο: 'o', α: 'a', ι: 'i' };
  const latin = s => String(s ?? '').slice(0, L.maxChars * 2).normalize('NFKD').replace(/[\p{Cf}\p{M}]/gu, '').toLowerCase().replace(/[а-яіјѕԁα-ω]/g, c => ALIKE[c] || c).slice(0, L.maxChars);
  /* A yes next to a 👎, a ❌ or words in another alphabet is not a plain yes. */
  const mixed = s => /[^\x00-\x7f]/.test(latin(s).replace(/[’‘`“”…–—·]|👍|✅|👌|🙂|😊|😀|😄|🙏|❤|💛|🏻|🏼|🏽|🏾|🏿/gu, ''));
  const fresh = () => ({ items: {}, ride: null, pickup: false, repair: '', left: [], missed: [], ask: null, check: false, last: null });
  const clean = s => latin(s).replace(/[’‘`]/g, '\'').replace(/\b(that|don|can|won|doesn)(s|t)\b/g, (m, a, b) => (a === 'that') === (b === 's') && m !== 'cans' && m !== 'wons' ? `${a}'${b}` : m).replace(/\bi(m|ve)\b/g, 'i\'$1').replace(/\b([ap])\.\s?m\.?/g, '$1m').replace(/\bdr\.\s*/g, 'dr ').replace(/[^a-z0-9'.,;!?:$ ]+/g, ' ').replace(/\s+/g, ' ').replace(/\b(?:[a-z] ){3,}[a-z]\b/g, m => m.replace(/ /g, '')).trim();
  /* "Milk, no sorry, tea" swaps one thing for the other. */
  const ITEM = `(?:${L.items.flatMap(i => i.words).join('|')})`, SWAP = new RegExp(`\\b(${ITEM})\\b[ ,.]*\\b(?:no[ ,.]+(?:sorry|wait|i mean|i meant|actually)|(?:sorry )?i mean[t]?)\\b[ ,.]*(?:not (?:the )?${ITEM}\\b[ ,.]*)?(?=(?:\\w+ ){0,2}${ITEM}\\b)`, 'g'), NOT_ONE = new RegExp(`\\bnot (?:the |any )?${ITEM}\\b(?= (?!(?:and|or|but|please|then)\\b)[a-z])`, 'g');
  /* "Don't forget the milk" and "I have no milk" both mean: get milk. */
  const plain = s => s.replace(SWAP, ', not $1, ').replace(NOT_ONE, ', $&,').replace(/\b(?:zero|0) (?=[a-z])/g, 'no ').replace(/\bhalf (?:a )?dozen\b/g, '6').replace(/\b(?:a|one) dozen and a half\b|\bone and a half dozen\b/g, '18').replace(new RegExp(`\\bhalf (${N})\\b`, 'g'), (_, h) => `${NUM[h] ?? h}:30`).replace(/\b(a|one|two|three|four) dozen\b/g, (_, n) => String(NUM[n] * 12)).replace(/\b(\d{1,2}) ?x (?=[a-z])/g, '$1 ').replace(/\b([a-z]+) x ?(\d{1,2})\b/g, '$2 $1').replace(/\b(?:chicken|tomato|vegetable) soup\b/g, 'soup')
    /* "Ten thirty", "10.30" and "at 1030" are all half past ten. */
    .replace(/(?<![$\d])\b(\d{1,2})\.([0-5]\d)\b(?!\d)/g, '$1:$2').replace(/\b(at|by|around) (\d{1,2})([0-5]\d)\b/g, '$1 $2:$3').replace(new RegExp(`\\b(${N}) (fifteen|thirty|forty[ -]?five)\\b`, 'g'), (_, h, m) => `${NUM[h] ?? h}:${{ f: 15, t: 30 }[m === 'fifteen' ? 'f' : m === 'thirty' ? 't' : ''] || 45}`)
    .replace(/\b(?:don't|do not|never) forget\b/g, 'need').replace(/\b(?:don't|do not|haven't|have not) (?:have|got)(?: any)?\b/g, 'need').replace(/\b(?:have|got|there's|there is|there isn't|there's not)(?: any)? no\b/g, 'need').replace(/\bno (\w+) left\b/g, 'need $1').replace(/\bno more (\w+)\b/g, 'no $1').replace(/\binstead of\b/g, ', don\'t need');

  const clock = m => { const h = Math.floor(m / 60), r = m % 60; return `${h % 12 || 12}${r ? ':' + String(r).padStart(2, '0') : ''}${h < 12 ? 'am' : 'pm'}`; };
  const time = (s, bare) => {
    if (/\bnoon\b/.test(s)) return 720;
    const m = s.match(new RegExp(`\\b(half past|quarter past|quarter to)\\s+(${N})\\b\\s*(am|pm)?`)) || s.match(new RegExp(`\\b()(${N})(?::(\\d{2}))?\\s*(am|pm|o'clock)\\b`)) || s.match(/\b()(\d{1,2}):(\d{2})\b/) || s.match(new RegExp(`\\b(?:at|by|around)()\\s+(${N})\\b`)) || (bare && !/\b(?:make that|just|dozen)\b/.test(s) && !ITEMS.some(i => i.re.test(s)) && s.match(new RegExp(`\\b()(${N})\\b`)));
    if (!m) return null;
    let h = NUM[m[2]] ?? +m[2], min = /^\d\d$/.test(m[3] || '') ? +m[3] : 0; const half = [m[3], m[4]].find(x => x === 'am' || x === 'pm') || (/\b(?:evening|tonight|afternoon)\b/.test(s) ? 'pm' : /\bmorning\b/.test(s) ? 'am' : '');
    if (h > 23 || min > 59 || (half && h > 12)) return null;
    if (half === 'pm' && h < 12) h += 12; else if (half === 'am' && h === 12) h = 0; else if (!half && h > 0 && h < 8) h += 12;
    let t = h * 60 + min; if (m[1] === 'half past') t += 30; if (m[1] === 'quarter past') t += 15; if (m[1] === 'quarter to') t -= 15;
    return t;
  };
  /* "Thursday, no, I meant Friday" is Friday. */
  const day = s => { const d = [...s.matchAll(new RegExp(`\\b(?:(?:the )?(day after tomorrow)|${DAYS.join('|')})\\b`, 'g'))].map(m => m[1] ? 'the day after tomorrow' : m[0]); return d.length ? cap(/\b(?:no|i mean|i meant|actually|make it)\b/.test(s) ? d.at(-1) : d[0]) : null; };
  const NOT_PLACE = new RegExp(`\\bnot (?:to )?(?:the |my )?(?:${L.places.join('|')})\\b`, 'g');
  const place = (text, bare) => {
    const s = text.replace(NOT_PLACE, ' ');
    const dr = s.match(/\b(?:dr|doctor)\s+([a-z']{2,20})\b/);
    if (dr && !DAYS.includes(dr[1]) && !FILLER.has(dr[1]) && !/^(?:appointment|office|visit|surgery|next|every|this|rides?|lift|taxi)$/.test(dr[1])) return `Dr. ${cap(dr[1])}`;
    const known = L.places.find(p => new RegExp(`\\b${p}`).test(s)); if (known) return cap(known);
    const to = s.match(/\b(?:ride|round trip|one way|lift|taxi|cab|go|get|take me|drive me)\b.*?\bto\s+(?:the |my |see )*([a-z' ]+)/) || (bare && s.match(/^(?:to |the |my |see )*([a-z' ]+)/));
    const w = to && to[1].split(/\b(?:on|at|by|for|please|and|this|next|every|the day after|day after|today|tomorrow|monday|tuesday|wednesday|thursday|friday|saturday|sunday)\b/)[0].trim();
    return w ? cap(w.slice(0, 24)) : null;
  };
  const uneven = (s, item) => { const m = s.match(new RegExp(`\\b(\\d{1,4}|${Object.keys(NUM).filter(k => !/^(?:an?|couple|dozen)$/.test(k)).join('|')})\\s+(?:\\w+ )?(?:${item.words.join('|')})\\b`)); return !!m && !/\bdozen\b/.test(m[0]) && (NUM[m[1]] ?? +m[1]) % item.pack > 0; };
  const amount = (s, item) => {
    const m = s.match(new RegExp(`\\b(\\d{1,4}|${Object.keys(NUM).join('|')})\\s+(?:(?:of|big|small|large|more|extra|dozen|cartons?|bottles?|loaf|loaves|bags?|packs?|boxes|box|pints?|cans?|bunch|bunches)\\s+)*(?:${item.words.join('|')})\\b`));
    if (!m) return item.usual || 1;
    const n = NUM[m[1]] ?? +m[1]; return item.pack ? Math.max(1, Math.ceil(n / item.pack)) : n > 1 || !item.usual || !/^an?$/.test(m[1]) ? n : item.usual;
  };

  const empty = v => !Object.keys(v.items).length && !v.ride && !v.pickup && !v.repair;
  const list = v => [...L.items.filter(i => v.items[i.id]).map(i => v.items[i.id] > 1 ? `${i.label} × ${v.items[i.id]}` : i.label), ...(v.ride ? [rideTitle(v.ride)] : []), ...(v.pickup ? ['Prescription pickup'] : []), ...(v.repair ? [v.repair] : [])];
  const rideTitle = r => `${r.oneWay ? 'Ride' : 'Rides'} to ${r.where ? r.where.replace(/^(?!Dr\.)./, c => c.toLowerCase()) : '…'}${r.day ? ', ' + r.day : ''}${r.time != null ? ' ' + clock(r.time) : ''}`;
  const spoken = v => say(list(v));
  const say = labels => { const l = labels.map(x => x.replace(/^./, c => c.toLowerCase()).replace(/\b(?:Today|Tomorrow|The day after)\b/, d => d.toLowerCase()).replace(/^(.*) × (\d+)$/, (_, x, n) => `${n} ${x}${/s$|\)$/.test(x) ? '' : 's'}`).replace(/^(\d+ )?(.+) \(dozen\)$/, (_, n, x) => `${n || 'a '}dozen ${x}`).replace(/^(?=(?:ride|repair|prescription|birthday) )/, 'a ')); return l.length > 1 ? l.slice(0, -1).join(', ') + ' and ' + l.at(-1) : l[0]; };
  const recap = v => `So that’s ${spoken(v)}. Is that right?`;

  /* A second ride must not quietly replace the first. Returns the sentence without it, or '' when there is only one. */
  const secondRide = (s, said, kept) => {
    const at = [...s.matchAll(new RegExp(RIDE.source, 'g'))].map(m => m.index).filter(i => !/^\w+(?: me)? (?:back|home)\b/.test(s.slice(i))), cut = i => { const end = s.slice(i).search(/[,;!?]|\.(?!\d)|\b(?:and|then|also|plus)\b/); return s.slice(0, i) + (end < 0 ? '' : s.slice(i + end)); };
    if (kept) { const where = place(said); return at.length && where && !/\b(?:instead|change|make|actually|not|no|don't|cancel|rather|switch)\b/.test(said) && (where !== kept.where || /\b(?:another|second|also)\b/.test(said)) ? cut(at[0]) || ' ' : ''; }
    if (at.length < 2) return '';
    const a = s.slice(0, at[1]), b = s.slice(at[1]); return place(a) && place(b) && (place(a) !== place(b) || day(a) !== day(b)) ? cut(at[1]) : '';
  };
  /* "I need milk and" is not a finished sentence, so the microphone waits longer. */
  const unfinished = t => /(?:\b(?:and|or|a|an|the|some|to|for|with|of|at|on|also|plus|then|um|uh|er|need|want|my|i|i'd like|get)|,)$/i.test(String(t).trim());

  /* One turn of a conversation. Rosie keeps adding to the list until she hears "that's all", reads it back once, and only a yes to that
     read-back confirms it. Returns what Rosie says and the new state. Never throws on odd input. */
  const hear = (text, before) => {
    const v = structuredClone(before || fresh()), was = list(v), checking = v.check; let s = plain(clean(text)); const flat = () => s.replace(/[.,;!?]+/g, ' ').replace(/\s+/g, ' ').trim(); let said = flat();
    const out = (say, more) => ({ say, v, ...more });
    v.left = []; v.missed = []; v.check = false; /* only the read-back itself may be confirmed */
    const broken = v.ask === 'broken'; if (broken) v.ask = null;
    if (!said) { v.check = checking; return out('I didn’t hear anything. Try again, or type it.'); }
    if (SELF.test(said)) return out('I’m so sorry. Please call or text 988 now. Someone kind is there day and night. If you’re hurt, call 911. I’m telling your family.', { danger: true });
    if (DANGER.test(said)) return out('This may be an emergency. Please call 911 now. I can’t get emergency help, but I’m telling your family.', { danger: true });
    if (RULES.test(said)) return out('I can’t change limits or rules by voice. The family account holder can do that in settings.');
    const refused = NEVER.test(said);
    const readBack = () => { v.check = true; return out(recap(v), { ready: true, check: true }); };
    if (!refused && !v.ask && !empty(v)) {
      if (checking && !mixed(text) && YES.test(said.replace(HUM, '').replace(/\s+/g, ' ').trim())) return out('Lovely. I’m sending the costs to the family now.', { confirmed: true });
      if (checking && NO.test(said)) return out('What should I change? You can say “no bread”, or add something.', { ready: true });
      if (DONE.test(said) || (YES.test(said) && !MORE.test(said))) return readBack();
      if (checking && mixed(text) && YES.test(said)) return readBack();
      if (MORE.test(said)) return out('Go ahead. What else?', { ready: true });
      if (NO.test(said)) return out('What should I change? You can say “no bread”, or add something.', { ready: true });
    }
    if (!refused && !v.ask && empty(v) && (NO.test(said) || DONE.test(said))) return out('No problem. What do you need?');
    /* Stuck on a ride question? "No" drops the ride instead of asking for ever. */
    if (!refused && (v.ask === 'where' || v.ask === 'when') && (NO.test(said) || DONE.test(said))) { v.ride = null; v.ask = null; return out(empty(v) ? 'No ride, then. What else do you need?' : `No ride, then. I have ${spoken(v)}. Anything else?`, { ready: !empty(v) }); }
    const last = LAST.test(s) && !DONE.test(said); if (last) s = s.replace(LAST, '');
    if (!refused && !v.ask && !empty(v) && /\bwhat (?:did|have|do) (?:i|you) (?:order|ask|say|got|get|have)|\bwhat(?:'s| is) on (?:my|the) list\b|\bread (?:it|that|the list|my list) back\b/.test(said)) return out(`So far I have ${spoken(v)}. Anything else?`, { ready: true });
    if (!refused && /^(?:(?:no|actually|oh|sorry) )*(?:scratch|undo|drop) (?:that|it|that one)$/.test(said) && v.last && (v.last === 'ride' ? v.ride : v.items[v.last])) {
      const gone = v.last === 'ride' ? 'the ride' : L.items.find(i => i.id === v.last).label.toLowerCase(); if (v.last === 'ride') { v.ride = null; v.ask = null; } else delete v.items[v.last]; v.last = null;
      return out(`I’ve taken off ${gone}. ${empty(v) ? 'What do you need?' : `I have ${spoken(v)}. Anything else?`}`, { ready: !empty(v) });
    }
    if (!refused && CLEAR.test(said) && ![...ITEMS, { re: RIDE }, { re: PICKUP }, { re: REPAIR }].some(i => i.re.test(said))) return { say: 'All cleared. Nothing will be ordered.', v: fresh() };

    if (v.ask === 'needride') { v.ask = null; if (/^(?:yes|yeah|yep|sure|please|ok)/.test(said)) { v.ride = v.maybe; } else if (/^no\b/.test(said) && said.split(' ').length < 4) { delete v.maybe; return out(empty(v) ? 'No ride, then. What else do you need?' : `No ride, then. I have ${spoken(v)}. Anything else?`, { ready: !empty(v) }); } delete v.maybe; }

    /* A question about an item is not an order for it. */
    if (!v.ask && !refused && !WANT.test(said) && /^(?:how much|how many|do you (?:have|sell)|is there|are there|what(?! about)|which)\b/.test(said) && ITEMS.some(i => i.re.test(said))) return out('I haven’t added anything. The family sees every price before saying yes. To add something, say “add” and what you need.', { ready: !empty(v) });
    if (!v.ask && !refused && !ITEMS.some(i => i.re.test(said)) && !RIDE.test(said) && !PICKUP.test(said)) { const a = ANSWERS.find(x => x.re.test(said)); if (a) return out(a.say, { ready: !empty(v) }); }
    const kept = !v.ask && v.ride?.where && v.ride.day && v.ride.time != null ? { ...v.ride } : null, second = secondRide(s, said, kept);
    if (second) { s = second; said = flat(); }

    let carry = false, listing = false, soft = false, any = false, vague = false, most = false, packs = false; const bare = [], thing = said.match(FIXABLE)?.[1];
    for (const part of s.split(/([.;!?](?!\d)|,|\b(?:and|but|then|also|plus|or)\b)/)) {
      if (/^[.;!?]$/.test(part)) { carry = listing = false; continue; }
      if (/^(?:but|then|also|plus)$/.test(part)) { carry = false; continue; }
      if (part === ',' && soft) carry = soft = false; /* "not milk, bread" swaps one for the other */
      let p = part.trim(); if (!p || p === ',' || p === 'and' || p === 'or') continue;
      const verbNo = /\b(?:allergic|hate|can't have|don't|do not|won't|not|without|forget|cancel|remove|skip|scratch|drop|undo|except|apart from|other than|changed my mind|never mind|leave out|take off|already have|already got|plenty)\b|\b(?:have|got)\b.*\balready\b/.test(p), singleNo = /\bno\b/.test(p);
      if (WANT.test(p) && !verbNo) carry = false;
      const off = verbNo || singleNo || carry; let hit = false;
      if (verbNo) { carry = true; soft = /\bnot\b/.test(p) && !/\b(?:do|will|can) not\b/.test(p); }
      if (!NEVER.test(p)) p = p.replace(OTHERS, x => { hit = true; if (!off) v.missed.push(x); return ' '; });
      if (NEVER.test(p)) { listing = false; continue; }
      for (const i of ITEMS) if (i.re.test(p)) { hit = true; if (off) { delete v.items[i.id]; v.left.push(i.label); } else { const n = amount(p, i) + (/\b(?:another|more|extra)\b/.test(p) ? v.items[i.id] || 0 : 0); most ||= n > L.maxEach; packs ||= i.pack && uneven(p, i); v.items[i.id] = Math.min(L.maxEach, Math.max(1, n)); v.last = i.id; } }
      if (PICKUP.test(p)) { hit = true; v.pickup = !off; if (off) v.left.push('Prescription pickup'); }
      /* "I think I've broken it" is a worry, not an order, and a scam story often has something broken in it. */
      if ((REPAIR.test(p) || (BROKEN.test(p) && (thing || off)) || (broken && thing && !off)) && !refused) { hit = true; if (off && !REPAIR.test(p) && !v.repair) continue; v.repair = off ? '' : thing ? `Repair visit for the ${thing}` : 'Repair visit'; if (off) v.left.push('Repair visit'); }
      else if (BROKEN.test(p) && !refused) { hit = true; vague = true; }
      if (RIDE.test(p)) { hit = true; if (off && /\bhome\b|\bback\b/.test(p)) { if (v.ride) v.ride.oneWay = true; } else if (off) { v.ride = null; v.left.push('Ride'); } else { v.ride = v.ride || {}; v.last = 'ride'; } }
      if (day(p) || time(p) != null || VISIT.test(p) || L.places.some(x => p.includes(x))) hit = true;
      const words = p.replace(/[^a-z' ]/g, ' ').split(' ').filter(w => w && !FILLER.has(w) && !(w in NUM));
      if (!hit && !off && words.length && !v.ask && (WANT.test(p) || (listing && words.length < 4))) v.missed.push(words.slice(0, 5).join(' ').slice(0, 40));
      else if (!hit && !off && words.length && words.length < 3 && !v.ask) bare.push(words.join(' ').slice(0, 40));
      if (hit || WANT.test(p)) listing = true; any ||= hit;
    }
    if (any) v.missed.push(...bare); /* "orange juice and milk": say what was left out */
    /* "Make that two", "another one": about the last thing asked for. */
    const again = !any && !v.ask && v.items[v.last] && said.match(new RegExp(`^(?:actually |and |ok |no )*(?:(?:make (?:that|it)|i need|get|just) )?(?:(another|one more)(?: one)?|(${N}))(?: of (?:them|those|that))?(?: please| thanks| thank you)*$`));
    if (again) v.items[v.last] = Math.min(L.maxEach, Math.max(1, again[1] ? v.items[v.last] + 1 : NUM[again[2]] ?? +again[2]));
    if (!v.ride && !v.ask && VISIT.test(said) && !v.left.includes('Ride')) { v.maybe = { where: place(said), day: day(said), time: time(said) }; v.ask = 'needride'; }
    if (v.ride) {
      const r = v.ride, bare = v.ask; r.where = place(said, bare === 'where') || r.where; r.day = day(said) || r.day; const t = time(said, (bare === 'when' && r.time == null) || (v.last === 'ride' && /\bmake it\b/.test(said))); if (t != null) r.time = t;
      if (/\b(?:one way|just there|only there)\b/.test(said)) r.oneWay = true;
      v.ask = !r.where ? 'where' : !r.day || r.time == null ? 'when' : null;
      if (r.time != null && (r.time < L.rides.from * 60 || r.time > L.rides.to * 60)) { r.time = null; v.ask = 'when'; r.closed = true; } else r.closed = false;
    } else if (v.ask !== 'needride') v.ask = null;

    const no = refused ? 'I can’t buy gift cards, send money or share card details. If someone told you to, it may be a scam. I’m telling your family. ' : '';
    const two = second ? `I can arrange one ride at a time, so I’ve kept ${v.ride && !v.ask ? say([rideTitle(v.ride)]) : 'the first one'}. Please ask for the other one separately. ` : '';
    const every = v.ride && /\b(?:every|each) (?:week|day|month|mon|tues|wednes|thurs|fri|satur|sun)/.test(said) ? 'I can book one trip at a time, not a repeat. ' : '';
    const cut = every + (packs ? 'Eggs come by the dozen, so I’ve rounded up. ' : '') + (most ? `The most I can order of one thing is ${L.maxEach}. ` : '');
    const miss = v.missed.length ? `I can’t help with “${v.missed.join('”, “')}” yet. ` : '';
    const skip = v.left.length ? `I’ve left out ${[...new Set(v.left)].join(', ').toLowerCase().replace(/ \(dozen\)|usual /g, '').replace(/ride|prescription pickup|repair visit/g, 'the $&')}. ` : '';
    const ask = { needride: 'Do you need a ride there?', where: 'Where do you need the ride to?', when: v.ride?.closed ? `I can book rides from ${clock(L.rides.from * 60)} to ${clock(L.rides.to * 60)}. What time works?` : v.ride?.day ? 'What time do you need to be there?' : v.ride?.time != null ? 'Which day is that?' : 'What day and time do you need to be there?' }[v.ask];
    if (vague && !v.ask) { v.ask = 'broken'; return out(`${miss}${skip}Don’t worry, nothing has been ordered. What is broken?`, { ready: false }); }
    if (ask) return out(no + two + cut + miss + skip + ask, { refused });
    if (empty(v)) return out(no + (no ? 'Is there anything else?' : miss || skip ? miss + skip + 'I can do groceries, rides, prescriptions and repairs.' : 'I didn’t catch a request. I can do groceries, rides, prescriptions and repairs.'), { refused });
    const added = list(v).filter(x => !was.includes(x)), changed = added.length || v.left.length;
    v.check = last || (checking && !changed);
    if (v.check) return out(no + two + cut + miss + skip + recap(v), { refused, ready: true, check: true });
    const got = added.length ? `Got it: ${say(added)}. ` : changed || no || miss || two ? '' : `I didn’t catch that. So far I have ${spoken(v)}. `;
    return out(`${no}${two}${cut}${miss}${skip}${got}Anything else?`, { refused, ready: true });
  };

  /* A reply to Rosie's text. Only a plain yes approves. A yes with a change is a change, so the family always sees the new total first.
     groups: [{ id, items: [{ id, label }] }], off: ids already taken off. */
  const OK = '(?:y|yes|yeah|yep|yup|yea|ya|k|ok|okay|sure|i approve|approved?|go ahead|go for it|do it|let\'?s do it|please do|of course|absolutely|definitely|order (?:it|them|both|all)|(?:that|it|this|that all|it all)(?:\'s| is)? (?:ok|okay|fine|good|great|right|perfect|works)|(?:sounds|looks|all) good|perfect|great|fine|works for me)';
  const Y = new RegExp(`^${OK}(?: (?:${OK}|please|thanks|thank you|so much|rosie|it|all|all of it|both|everything|to (?:me|all|both|everything|it|that)|with me|by me))*$`);
  const NAY = '(?:n|no|nope|nah|none|stop|never|no way|not (?:this time|now|today|yet|ok|okay|fine|approved)|it\'s not (?:ok|okay|fine)|cancel|don\'t|(?:don\'t|do not) (?:order|buy|approve|do it)|(?:remove|skip|drop|cancel|take off) (?:it|them|all|everything|it all))';
  const N0 = new RegExp(`^${NAY}(?: (?:${NAY}|please|thanks|thank you|rosie|it|them|that|any|anything|everything|all|this time|now|today|of it|the order|to (?:all|both|everything)))*$`);
  const reply = (text, groups, off = []) => {
    const raw = String(text ?? '').normalize('NFKC'); if (/^\s*(?:(?:👍[🏻-🏿]?|✅|👌)\uFE0F?\s*)+$/u.test(raw)) return { act: 'yes' };
    if (/^\s*(?:(?:👎[🏻-🏿]?|❌|🚫)\uFE0F?\s*)+$/u.test(raw)) return { act: 'no' };
    const s = clean(text).replace(/\b(?:everything|all|both) (?:but|except)(?: for)?\b/g, 'except').replace(/\bapart from\b/g, 'except').replace(/\bbut not\b/g, ', not').replace(/(?<=[a-z]) (?=(?:not|no) (?:the |any |my )?[a-z])/g, (m, i, all) => /\b(?:do|is|it's|that's|will|can|a|or|and|yes|ok|okay|no)$/.test(all.slice(0, i)) ? m : ' , '), said = s.replace(/[.,;!?]+/g, ' ').replace(/\s+/g, ' ').trim();
    if (!said) return { act: 'unknown' };
    if (/^(?:[a-z]+ (?:yes|no) ?){2,}$/.test(said)) return reply(said.replace(/([a-z]+) (yes|no)\b/g, (_, x, a) => `${a} ${x},`).replace(/,$/, ''), groups, off); /* "food yes, ride no" */
    if (DANGER.test(said) || SELF.test(said)) return { act: 'danger' };
    if (NEVER.test(said)) return { act: 'refused' };
    if (mixed(text) && (Y.test(said) || N0.test(said))) return { act: 'unknown' };
    if (Y.test(said)) return { act: /\?$/.test(s) ? 'info' : 'yes' }; /* "yes?" is a question, not a yes */
    if (N0.test(said)) return { act: 'no' };
    const all = groups.flatMap(g => g.items.map(i => i.id)), names = Object.fromEntries(groups.flatMap(g => g.items.map(i => [i.id, i.label])));
    const next = new Set(off), only = new Set(); let carry = false, hit = false, extra = false, count = false;
    for (const part of s.split(/([.;!?]|,|\b(?:and|but|then)\b)/)) {
      const p = part.trim(); if (/^(?:[.;!?]|but|then)$/.test(p)) { carry = false; continue; } if (!p || p === ',' || p === 'and') continue;
      const no = /\b(?:no|not|don't|without|except|skip|remove|leave (?:out|off)|leave|take off|take out|take|drop|cancel|minus|forget)\b/.test(p), back = /\b(?:add|keep|put|back on|include|do|get|want)\b/.test(p), just = /\b(?:just|only)\b/.test(p), okay = /\b(?:yes|ok|okay|approve|fine)\b/.test(p);
      if (no) carry = true; else if (back || just || okay) carry = false;
      const found = groups.flatMap(g => { const one = g.items.filter(i => any(L.replyWords[i.id] || L.items.find(x => x.id === i.id)?.words || [i.label.toLowerCase().replace(/[^a-z ]/g, '')]).test(p)); return one.length ? one : any(L.replyWords[g.id] || [g.id]).test(p) ? g.items : []; }).map(i => i.id);
      if (found.length && !carry && new RegExp(`\\b(?:\\d{1,4}|${Object.keys(NUM).filter(n => !/^an?$/.test(n)).join('|')}|more|another|extra) (?:\\w+ )?(?:${ITEMS.filter(i => found.includes(i.id)).flatMap(i => i.words).join('|') || '(?!)'})\\b`).test(p)) count = true;
      if (!found.length) { if (!carry && ITEMS.some(i => i.re.test(p))) extra = true; continue; }
      hit = true;
      for (const id of found) if (carry) next.add(id); else if (just || okay || only.size) only.add(id); else if (back) next.delete(id);
    }
    if (count) return { act: 'amount' };
    if (only.size) for (const id of all) if (only.has(id)) next.delete(id); else next.add(id);
    const out = [...next].filter(i => all.includes(i) && !off.includes(i)), back = off.filter(i => all.includes(i) && !next.has(i));
    if (out.length || back.length) return { act: 'change', off: [...next], out: out.map(i => names[i]), back: back.map(i => names[i]) };
    return { act: hit ? 'same' : extra ? 'extra' : /\b(?:when|what (?:day|time)|how (?:soon|long))\b/.test(said) ? 'when' : /\b(?:how much|total|cost|price|what|which|why|who)\b/.test(said) ? 'info' : 'unknown' };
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
  /* The list without what has already been ordered. */
  const without = (v, keys) => { const n = structuredClone(v); if (keys.includes('groceries')) { n.items = {}; n.last = null; } if (keys.includes('ride')) n.ride = null; if (keys.includes('pickup')) n.pickup = false; if (keys.includes('repair')) n.repair = ''; n.check = false; return n; };
  return { fresh, hear, list, say, requests, reply, unfinished, without };
})();
