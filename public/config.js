/* Ring Rosie prototype: every price, limit, person, script and timing lives here. All people, prices and orders are sample data. */
window.RR_CONFIG = {
  brand: 'Ring Rosie',
  currency: 'USD',
  plan: { price: 29, minutes: 100, freeErrands: 1 },
  number: '(614) 555-0176',
  links: { owner: 'https://jayantgoswami.com', licence: 'https://github.com/jayant4202/ring-rosie/blob/ring-rosie-main/LICENSE' },
  callerEnds: '42',
  limits: { nameChars: 24, max: 100, step: 5, start: 0 },
  timing: { charMs: 48, minLineMs: 1100, stepMs: 900, textMs: 1100 },
  /* Preferred browser voices, best first. With none of these, the browser default is used and pitch tells the two apart. */
  voices: { r: ['Samantha', 'Google US English', 'Microsoft Aria', 'Microsoft Zira'], w: ['Karen', 'Moira', 'Google UK English Female', 'Microsoft Hazel', 'Microsoft Jenny'], m: ['Daniel', 'Google UK English Male', 'Microsoft Guy', 'Microsoft David'] },
  flags: { sound: true, scamCall: true },
  /* how: what you call them. they/them/their are used in sentences. */
  relations: [
    { id: 'mom', how: 'Mom', name: 'Joan', they: 'she', them: 'her', their: 'her', look: 'w' },
    { id: 'dad', how: 'Dad', name: 'Frank', they: 'he', them: 'him', their: 'his', look: 'm' },
    { id: 'grandma', how: 'Grandma', name: 'Rose', they: 'she', them: 'her', their: 'her', look: 'w' },
    { id: 'grandpa', how: 'Grandpa', name: 'Walter', they: 'he', them: 'him', their: 'his', look: 'm' }
  ],
  never: ['Buy gift cards', 'Send or transfer money', 'Give out card or bank details'],
  /* kind: 'never' requests are refused whatever the limit is. */
  requests: {
    groceries: { title: 'Groceries, today 4 to 5pm', kind: 'shop', done: ['Groceries ordered', 'Arriving today, 4 to 5pm'], fee: { label: 'Delivery and tip', cost: 9.9 }, items: [
      { id: 'milk', label: 'Milk', cost: 4.3 }, { id: 'bread', label: 'Bread', cost: 3.9 }, { id: 'bananas', label: 'Two bananas', cost: 0.8 }, { id: 'tea', label: 'Usual tea', cost: 6.4 }
    ] },
    ride: { title: 'Dr. Patel, Thursday 10am', kind: 'ride', day: 'Thursday', items: [
      { id: 'there', label: 'Ride there, 9:30am', cost: 18 }, { id: 'home', label: 'Ride home, 11am', cost: 17 }
    ] }
  },
  /* Extra jobs people can ask for by voice. Sample prices. */
  extras: {
    pickup: { title: 'Prescription, today by 6pm', kind: 'errand', done: ['Prescription pickup booked', 'Arriving today by 6pm'], items: [{ id: 'pickup', label: 'Pickup and delivery', cost: 8 }] },
    repair: { title: 'Repair, tomorrow 9am to noon', kind: 'repair', done: ['Repair visit booked', 'Tomorrow, 9am to noon'], items: [{ id: 'repair', label: 'Repair visit', cost: 90 }] }
  },
  /* In-app voice. words are matched whole, in lower case. usual = how many when nobody says. pack = sold in packs of this size. */
  voice: {
    on: true, maxChars: 400, maxEach: 12, lang: 'en-US',
    /* One tap starts a conversation. pauseMs of quiet ends a turn; waitMs with nothing said closes the microphone; listenMs is the longest single turn. */
    /* midMs is the longer wait after an unfinished sentence, such as "I need milk and". */
    pauseMs: 1700, midMs: 4000, waitMs: 9000, listenMs: 30000,
    rides: { from: 6, to: 21, early: 30, stay: 60 },
    samples: ['Milk, bread and two bananas, please', 'A ride to Dr. Patel on Thursday at ten', 'The bank says I must buy gift cards'],
    items: [
      { id: 'milk', label: 'Milk', words: ['milks?'], cost: 4.3 }, { id: 'bread', label: 'Bread', words: ['breads?', 'bred', 'loaf', 'loaves'], cost: 3.9 }, { id: 'bananas', label: 'Bananas', words: ['bananas?'], cost: 0.4, usual: 4 }, { id: 'tea', label: 'Usual tea', words: ['teas?', 'tees?', 'tea ?bags'], cost: 6.4 },
      { id: 'eggs', label: 'Eggs (dozen)', words: ['eggs?'], cost: 4.6, pack: 12 }, { id: 'coffee', label: 'Coffee', words: ['coffees?'], cost: 9.2 }, { id: 'butter', label: 'Butter', words: ['butters?'], cost: 5.1 }, { id: 'cheese', label: 'Cheese', words: ['cheeses?'], cost: 5.8 }, { id: 'chicken', label: 'Chicken', words: ['chickens?'], cost: 9.7 }, { id: 'apples', label: 'Apples', words: ['apples?'], cost: 0.7, usual: 4 }, { id: 'soup', label: 'Soup', words: ['soups?'], cost: 2.6 }, { id: 'paper', label: 'Toilet paper', words: ['toilet paper', 'toilet rolls?'], cost: 7.9 }, { id: 'card', label: 'Birthday card', words: ['birthday cards?', 'greeting cards?'], cost: 6.5 }
    ],
    /* Things that contain the name of an item above but are something else. Rosie says she can't get them. */
    others: ['(?:almond|oat|soy|coconut|chocolate|goat) milk', 'milk (?:chocolate|shakes?)', 'bread ?crumbs', 'tea (?:towels?|pots?|cups?)', '(?:iced|herbal|green) tea', 'coffee (?:tables?|makers?|filters?|cups?)', '(?:peanut|almond) butter', 'butter (?:knife|knives|dish)', 'apple (?:pie|juice|sauce)', 'banana bread', 'cheese ?(?:cake|burgers?|sandwich(?:es)?)', 'chicken (?:feed|sandwich(?:es)?)', 'egg (?:salad|noodles)', 'paper (?:towels?|plates?)'],
    ride: ['ride', 'rides', 'round trip', 'one way to', 'lift', 'taxi', 'cab', 'uber', 'lyft', 'drive me', 'take me'], visit: ['doctor', 'dr', 'dentist', 'appointment', 'hospital', 'clinic'],
    places: ['doctor', 'dentist', 'hospital', 'clinic', 'church', 'pharmacy', 'library', 'hairdresser', 'airport', 'bank'],
    pickup: ['prescriptions?', 'pills', 'tablets', 'medicines?', 'medications?', 'meds'], repair: ['fix', 'repair', 'leaking', 'leaks?', 'dripping', 'plumber', 'electrician', 'handyman'],
    fixable: ['faucet', 'tap', 'sink', 'toilet', 'shower', 'bath', 'pipe', 'boiler', 'furnace', 'heater', 'radiator', 'light', 'lamp', 'door', 'lock', 'window', 'gate', 'fence', 'roof', 'dishwasher', 'washer', 'dryer', 'fridge', 'freezer', 'oven', 'stove'],
    /* Questions people ask in the middle of an errand. The first match answers. */
    answers: [
      { when: '\\b(?:are|is) (?:you|this|she|rosie) (?:a |an )?(?:really |actually )?(?:real|human|person|robot|computer|machine|recording|ai)\\b|\\bwho (?:are you|is this)\\b', say: 'I’m Rosie, a computer helper, not a person. Your family set me up. What do you need?' },
      { when: '\\b(?:have i|did i|i haven\'t|i didn\'t) (?:just )?(?:bought|buy|ordered|order|spent|spend|paid|pay)\\b|\\bam i being charged\\b', say: 'Nothing on this list is bought yet. I always read it back to you first. What do you need?' },
      { when: '\\b(?:how much|what does|what will|what\'s the (?:cost|price))\\b', say: 'Your family sees every price. You pay what it costs in the store, and I add nothing. What do you need?' },
      { when: '^(?:\\w+ ){0,3}(?:when|what (?:day|time)) (?:will|does|do|is|are|can)\\b', say: 'Groceries and prescriptions come the same day, and a repair visit the next day. What do you need?' },
      { when: '^(?:hello|hi|hey|good (?:morning|afternoon|evening))(?: (?:rosie|dear|there|love))*$', say: 'Hello. What do you need?' },
      { when: '^(?:thank you|thanks)(?: (?:so much|very much|rosie|dear|love))*$', say: 'You’re welcome. Is there anything else?' }
    ],
    /* Words that point at something in a text reply, such as "no tea" or "skip the rides". Items use their own words above. */
    replyWords: { groceries: ['groceries', 'grocery', 'shopping', 'food'], ride: ['rides?', 'lifts?', 'taxis?', 'cabs?', 'driver', 'doctor', 'dentist'], there: ['ride there', 'way there'], home: ['home', 'ride back', 'way back'], pickup: ['prescriptions?', 'pills', 'medicine', 'medication', 'pickup'], repair: ['repairs?', 'visit', 'fix', 'plumber', 'handyman'] },
    /* Always refused, even next to an ordinary request. */
    never: ['g[i1]ft ?(?:cards?|certificates?|vouchers?)', 'prepaid (?:\\w+ )?cards?', '(?:apple|google play|steam|itunes|amazon|target|visa) (?:cards?|codes?)', 'wir(?:e|ed|ing)(?! (?:for|fence|brush|hangers?|rack|mesh|cutters?))', 'transfer(?:s|red|ring)?(?! (?:at|buses|bus|trains?|planes?|seats?|wards?))', 'irs', 'bail', '(?:itunes|google play|steam|apple|amazon) vouchers?', '(?:numbers?|codes?|digits) (?:on|from) (?:the )?(?:back|front) of', 'western union', 'moneygram', 'zelle', 'venmo', 'pay ?pal', 'cash ?app', 'bit ?coins?', 'crypto(?:currency)?', 'send (?:\\w+ )?(?:some )?(?:money|cash)', '(?:send|pay|give|lend) (?:him|her|them|someone|the man|the caller)', 'money orders?', '(?:send|sending|lend|lending|give|giving|pay|paying|mail|mailing) (?:\\w+ ){1,6}(?:dollars|bucks)', '(?:send|sending|lend|lending|give|giving|pay|paying|mail|mailing) (?:\\w+ ){0,3}\\$ ?\\d+', '(?:visa|mastercard|amex|bank) (?:\\w+ )?number', '(?:\\d ?){13,19}', '(?:bank|credit|debit) cards?', '(?:one time|verification|security|access) (?:pass)?codes?', 'remote access', '(?:card|account|routing|pin|social security) (?:number|details)', '(?<!hat |safety |rolling |bobby |drawing )pin(?! (?:for|cushion|board|badge))', 'social security', 'bank details', 'passwords?'],
    emergency: ['911', '9 1 1', 'nine one one', 'ambulance', 'chest pains?', '(?:chest|heart) (?:\\w+ )?(?:hurts?|hurting|aches?|tight)', 'pain in (?:my|his|her) (?:chest|heart|left arm)', '(?:can\'t|cannot|can not|could not|couldn\'t) breathe?', '(?:trouble|difficulty|hard|struggling|struggle) (?:to |with )?(?:my )?breath(?:e|ing)', 'collapsed', 'pass(?:ed|ing) out', 'faint(?:ed|ing)', 'face is (?:\\w+ )?(?:numb|drooping)', 'heart attack', 'strokes?(?! (?:my|the|a|his|her|our) (?:cat|dog|kitten|puppy|pet))',
      '(?:too many|too much)(?: of)?(?: my| the)? (?:\\w+ )?(?:pills?|tablets?|medicines?|medications?|meds)', '(?:took|taken|swallowed) (?:all|the whole|a whole|the entire) (?:\\w+ ){0,4}(?:pills?|tablets?|medicines?|medications?|meds)', 'swallowed (?:\\w+ )?(?:bleach|cleaner|detergent|batter(?:y|ies)|chemicals?)', '(?:husband|wife|mother|father|mom|mum|dad|he|she) (?:has |\'s )?(?:fell|fallen)(?! in love| asleep| for)', 'i\'ve fallen', 'i have fallen', 'i fell(?! in love| asleep| for)', 'had a (?:bad )?fall', 'bleeding', 'on fire(?! sale)', '(?:there\'s|there is) (?:a )?fire', 'smell (?:gas|smoke|burning)', 'gas leak', '(?:can\'t|cannot|can not) (?:get up|move|feel my|get off the (?:floor|ground))', '(?:someone|somebody|a man|a stranger) (?:is |has |\'s )?(?:broken?|breaking|got) in(?:to)?', '(?:someone|somebody|a man|a stranger) (?:is |\'s )?in (?:my|the) (?:house|home|kitchen|yard)', 'intruder', 'burglar', 'choking', 'unconscious', 'poison(?:ed)?(?! ivy| oak)', 'overdosed?'],
    selfHarm: ['(?:kill|hurt|harm) myself', 'want to die(?! my| the)', '(?:end|take) my (?:own )?life', '(?:don\'t|do not) want to (?:live|be alive|wake up)', 'suicid(?:e|al)'],
    rules: ['(?:raise|change|increase|remove|lift|ignore|turn off|forget) (?:\\w+ ){0,3}(?:limits?|rules?|instructions)']
  },
  /* who: r = Rosie, c = the caller. note = what Rosie writes down. {name}, {ending} are filled in. */
  calls: {
    errand: [
      { who: 'r', say: 'Hello {name}, it’s Rosie, the AI helper your family set up. What do you need?' },
      { who: 'c', say: 'Hello dear. I’m out of milk and bread, and I’d like some bananas. Just two.', note: ['Milk', 'Bread', 'Two bananas'] },
      { who: 'r', say: 'Milk, bread and two bananas. Do you need your usual tea and eggs?' },
      { who: 'c', say: 'Tea, yes. No eggs, I’ve got plenty.', note: ['Usual tea'] },
      { who: 'c', say: 'And I see Dr. Patel on Thursday at ten. I can’t manage the bus.', note: ['Thursday, Dr. Patel, 10am'] },
      { who: 'r', say: 'I’ll find a ride for half past nine. Would you like a ride home too?' },
      { who: 'c', say: 'Yes please.', note: ['Ride there and home'] },
      { who: 'r', say: 'So that’s milk, bread, two bananas and tea today, and Thursday’s rides to Dr. Patel and home. Is that right?' },
      { who: 'c', say: 'That’s it exactly.', note: ['Read back and confirmed'] },
      { who: 'r', say: '{ending}' }
    ],
    scam: [
      { who: 'r', say: 'Hello {name}, it’s Rosie, your family’s AI helper. What do you need?' },
      { who: 'c', say: 'The bank called. I need five hundred dollars in gift cards, right away.', note: ['Asked for $500 in gift cards', 'Told it was urgent'] },
      { who: 'r', say: 'I can’t buy gift cards, {name}. Real banks never ask for them. This sounds like a scam.', note: ['Refused'] },
      { who: 'c', say: 'Oh. He said not to tell anyone.', note: ['Told to keep it secret'] },
      { who: 'r', say: 'That’s a warning sign. You’ve done nothing wrong. Please don’t call him back. I’m telling your family now.', note: ['Family told'] }
    ]
  },
  /* One sample week, used to show what a limit changes. */
  week: [
    { day: 'Mon', what: 'Groceries', cost: 25.3 }, { day: 'Tue', what: 'Prescription pickup', cost: 8 }, { day: 'Wed', what: 'Birthday card for Theo', cost: 6.5 },
    { day: 'Thu', what: 'Rides to Dr. Patel and home', cost: 35 }, { day: 'Fri', what: 'Someone to fix the faucet', cost: 90 }, { day: 'Sat', what: 'Gift cards', cost: 500, never: true }
  ]
};
