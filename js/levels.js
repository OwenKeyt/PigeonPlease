/* =============================================================================
   Pigeon, Please!  —  js/levels.js
   Campaign data: 4 days, 12 customers (6 ACCEPT, 6 DENY), dialogue, Violation
   Ticket choices and citation explanations.
   Exposes globals: CATS, DAYS, LEVELS, BASE_TIP
   ============================================================================= */

/* ---------------------------------------------------------------------------
   HOW TO WRITE A NEW CUSTOMER
   Copy any entry in LEVELS, give it a new id, then:
   - key:     'cust_<name>'  -> the customer's portrait is assets/cust_<name>.png
              (two customers can share a key, and so share a drawing)
   - answer:  'accept' if the order can be done, 'deny' if it is impossible
   - prop:    'cubbies' | 'mailbag' | 'roof' | 'wires'  (+ the matching setup below)
       cubbies: { birds, cubbies, cap }                 -> possible iff birds <= cubbies*cap
       mailbag: { mode:'scarves', colors:['R','B','G'], need, draws:[...] }
                { mode:'tags', pairs:5, draws:[1,2,3,...] }
                draws = the Unlucky Apprentice's worst-luck order; on ACCEPT the player files
                each draw into its pigeonhole, so list the dodging draws first
       roof:    { birds, side }                         -> possible iff birds <= 4
       wires:   { birds, mode:'ramsey' | 'degree' }
   - ticket:  3 violation categories (CATS keys) + 3 proof reasons; cat/reason = index of the
              correct one for DENY orders, -1 for ACCEPT orders
   - why:     one sentence shown on a citation when the player gets it wrong
   Then add its index to a day's `customers` list in DAYS.
   --------------------------------------------------------------------------- */

// Violation categories shown on the ticket (3 per customer, 1 correct for DENY orders)
const CATS = {
  overstuffed: { name: 'Overstuffed Cubby',  sub: 'more birds than seats' },
  feud:        { name: 'Feather Feud',       sub: 'feuders forced to share' },
  guarantee:   { name: 'Wishful Guarantee',  sub: 'worst luck dodges it' },
  crowded:     { name: 'Crowded Rooftop',    sub: 'two birds forced close' },
  clash:       { name: 'Friend-Count Clash', sub: 'counts can’t all differ' },
  ramsey:      { name: 'Ramsey Rumble',      sub: 'a 1-color triangle is forced' },
  postage:     { name: 'Unpaid Postage',     sub: 'no stamp on the parcel' },
  shifty:      { name: 'Shifty Pigeon',      sub: 'bird looks suspicious' },
  weather:     { name: 'Bad Flying Weather', sub: 'the clouds look grumpy' }
};

const DAYS = [
  {
    title: 'Wooden Cubbies', topic: 'Basic & Generalized Pigeonhole Principle', customers: [0, 1, 2],
    lines: [
      'N birds in k cubbies ⇒ some cubby gets at least ⌈N/k⌉ birds.',
      'If ⌈N/k⌉ beats the cubby limit, the order is IMPOSSIBLE.',
      'ACCEPT ⇒ seat every pigeon yourself, then ring the bell.',
      'DENY ⇒ fill out a Violation Ticket with the right proof.'
    ]
  },
  {
    title: 'Mystery Mailbag', topic: 'Worst-Case Guarantees & Complement Pairing', customers: [3, 4, 5],
    lines: [
      'A GUARANTEE must survive the worst possible luck.',
      'ACCEPT ⇒ the Unlucky Apprentice dodges; you file each draw into its pigeonhole.',
      'DENY ⇒ prove it: pull a counterexample out of the bag yourself.',
      'Group things into pigeonholes: colors, or pairs that “match”.'
    ]
  },
  {
    title: 'Rooftop Blueprint', topic: 'Geometric Pigeonhole Principle', customers: [6, 7, 8],
    lines: [
      'Birds must sit strictly MORE than √2 ≈ 1.41 m apart.',
      'ACCEPT ⇒ place every pigeon on the blueprint.',
      'DENY ⇒ draw room walls: two birds in one room are too close.',
      'The chalk string shows the closest pair. Red means too close!'
    ]
  },
  {
    title: 'Telegraph Wire', topic: 'Degree Sequences & Ramsey R(3,3) = 6', customers: [9, 10, 11],
    lines: [
      'Click a wire to cycle it: none → Blue (Friends) → Red (Rivals).',
      'A bird’s wires are pigeons; the two colors are the pigeonholes.',
      'Friend counts: n birds can only have 0 … n−1 friends.',
      'Last shift. Make the Postmaster General proud.'
    ]
  }
];

const LEVELS = [
  /* ======================= DAY 1 — WOODEN CUBBIES ======================= */
  {
    id: 1, key: 'cust_bea', name: 'Grandma Bea', voice: 560,
    answer: 'accept', prop: 'cubbies', setup: { birds: 6, cubbies: 3, cap: 2 },
    slip: ['6 pigeons', '3 cubbies', 'MAX 2 per cubby'], note: 'Handle with love!',
    summary: '6 pigeons → 3 cubbies, max 2 each',
    intro: ['Hello, dearie! Six of my best pigeons need sending to the grandkids.',
            'Three cubbies, mind — no more than two birds in each. They squabble.'],
    onAccept: 'Oh, wonderful! You’re a treasure.',
    happy: 'Bless you! Have a butterscotch… and a tip.',
    protest: 'Deny?! Well then, prove it, young one!',
    defeated: 'Oh my. Well, you know best, dearie.',
    smug: 'Two, two and two, dearie. It all fits!',
    ticket: {
      cats: ['overstuffed', 'postage', 'shifty'], cat: -1,
      reasons: ['6 birds ÷ 3 cubbies = 2 each — that breaks the limit',
                'One cubby must hold ⌈6/3⌉ + 1 = 3 birds',
                'Even numbers of pigeons always start fights'], reason: -1
    },
    why: '3 cubbies × 2 seats = 6 seats — exactly enough for 6 birds. It fit!'
  },
  {
    id: 2, key: 'cust_pompous', name: 'Lord Pompous', voice: 300,
    answer: 'deny', prop: 'cubbies', setup: { birds: 7, cubbies: 3, cap: 2 },
    slip: ['7 pigeons', '3 cubbies', 'MAX 2 per cubby'], note: 'URGENT. Obviously.',
    summary: '7 pigeons → 3 cubbies, max 2 each',
    intro: ['I am LORD POMPOUS. Seven pigeons. Three cubbies.',
            'Two per cubby, maximum. My birds require personal space.'],
    onAccept: 'Naturally. Make it snappy, clerk.',
    happy: 'Hmph. Adequate.',
    protest: 'IMPOSSIBLE?! Prove it, you insolent clerk!',
    defeated: '…Harrumph. Mathematics is so terribly common.',
    smug: 'Ha! Can’t fit them, can you? Refund me at once!',
    smug2: 'Your reasoning is as shabby as your apron, clerk.',
    ticket: {
      cats: ['postage', 'overstuffed', 'crowded'], cat: 1,
      reasons: ['7 is prime, so it can’t be split evenly',
                '3 cubbies × 2 seats = 6 < 7, so some cubby gets ⌈7/3⌉ = 3',
                'Lordly pigeons are simply too large for cubbies'], reason: 1
    },
    why: '3 cubbies × 2 seats = 6 seats, but 7 birds. Some cubby must hold ⌈7/3⌉ = 3.'
  },
  {
    id: 3, key: 'cust_poet', name: 'Dramatic Poet', voice: 470,
    answer: 'deny', prop: 'cubbies', setup: { birds: 10, cubbies: 3, cap: 3, letters: true },
    slip: ['10 love-letter birds', '3 cubbies', 'MAX 3 per cubby'], note: 'Sealed with a sigh.',
    summary: '10 letter-birds → 3 cubbies, max 3 each',
    intro: ['Ten love letters, ten birds… one for each beat of my heart!',
            'Three cubbies. No more than three per cubby — love needs room to breathe.'],
    onAccept: 'Ah! A clerk with a soul!',
    happy: 'Fly, my darlings!',
    protest: 'You would crush ten hearts?! Prove it!',
    defeated: 'Alas! Cruel arithmetic… I shall write a sonnet about this.',
    smug: 'You cannot cage ten hearts in nine seats! Tragedy!',
    smug2: 'Wrong reason?! My heart breaks a second time.',
    ticket: {
      cats: ['overstuffed', 'weather', 'guarantee'], cat: 0,
      reasons: ['Ten letters is far too much love for one office',
                '10 ÷ 3 leaves a remainder, and remainders are illegal',
                '3 × 3 = 9 seats < 10, so some cubby needs ⌈10/3⌉ = 4'], reason: 2
    },
    why: '3 cubbies × 3 seats = 9 seats for 10 birds. Some cubby must hold ⌈10/3⌉ = 4.'
  },

  /* ======================= DAY 2 — MYSTERY MAILBAG ====================== */
  {
    id: 4, key: 'cust_tailor', name: 'Nervous Tailor', voice: 620,
    answer: 'accept', prop: 'mailbag', setup: { mode: 'scarves', draws: ['R', 'B', 'G', 'R', 'B', 'G', 'B'], need: 3 },
    slip: ['Scarves: red, blue, green', '7 blind draws', 'GUARANTEE: 3 of one color'], note: 'Please hurry. Please.',
    summary: '7 blind scarves from 3 colors ⇒ 3 alike?',
    intro: ['H-hi. My bag has red, blue and green scarves. All mixed up. Sorry.',
            'If your apprentice grabs 7 blind, I’m GUARANTEED 3 of one color… right?'],
    onAccept: 'Oh thank goodness. Okay. Go, go, go!',
    happy: 'Three matching scarves! I could cry. Here — a tip!',
    protest: 'N-no?! But I counted! Can you… prove it?',
    defeated: 'Oh. Oh no. I’ll… buy a bigger bag.',
    smug: 'B-but it WAS guaranteed! See?!',
    ticket: {
      cats: ['guarantee', 'overstuffed', 'ramsey'], cat: -1,
      reasons: ['The apprentice could draw 7 with only 2 of each color',
                'You need 3 × 3 = 9 draws to be sure of a triple',
                'Luck can’t be guaranteed — a color might never show'], reason: -1
    },
    why: 'Worst luck is 2 of each color = 6 scarves. The 7th must make a triple: 3(3−1)+1 = 7.'
  },
  {
    id: 5, key: 'cust_gambler', name: 'Shady Gambler', voice: 260,
    answer: 'deny', prop: 'mailbag', setup: { mode: 'tags', draws: [1, 2, 3, 4, 5] },
    slip: ['Zip tags 1–10, all different', '5 blind draws', 'GUARANTEE: two sum to 11'], note: 'No refunds. Heh.',
    summary: '5 blind tags from 1–10 ⇒ two sum to 11?',
    intro: ['Psst. Bag of zip tags, numbered 1 through 10. All different.',
            'Pull 5 blind and I bet two of ’em add to 11. Guaranteed. Stamp it.'],
    onAccept: 'Heh. Pleasure doin’ business.',
    happy: 'Well whaddya know.',
    protest: 'Whoa, whoa. Easy. Prove it, pal.',
    defeated: '…Fine. Nobody likes a smart clerk.',
    smug: 'Heh. Guess the house don’t always win, huh?',
    smug2: 'Right answer, wrong math. That’s a strike, pal.',
    ticket: {
      cats: ['ramsey', 'guarantee', 'overstuffed'], cat: 1,
      reasons: ['5 tags out of 10 forces a pair: ⌈10/5⌉ = 2',
                '11 is odd, so no two tags can ever sum to 11',
                'Draw 1, 2, 3, 4, 5 — no two of them sum to 11'], reason: 2
    },
    why: 'The apprentice can draw 1, 2, 3, 4, 5 — one from each pair — and no two sum to 11.'
  },
  {
    id: 6, key: 'cust_auditor', name: 'Royal Auditor', voice: 400,
    answer: 'accept', prop: 'mailbag', setup: { mode: 'tags', draws: [1, 2, 3, 4, 5, 8] },
    slip: ['Zip tags 1–10, all different', '6 blind draws', 'GUARANTEE: two sum to 11'], note: 'By Royal Decree.',
    summary: '6 blind tags from 1–10 ⇒ two sum to 11?',
    intro: ['By royal decree: from tags 1 through 10, draw SIX at random.',
            'The Crown requires a GUARANTEE that two of them sum to 11.'],
    onAccept: 'The Crown approves of your confidence.',
    happy: 'The Crown is satisfied. A royal tip!',
    protest: 'You question the Crown? Then prove it!',
    defeated: 'The Crown… shall recount.',
    smug: 'The Crown’s guarantee was flawless. Strike!',
    ticket: {
      cats: ['guarantee', 'crowded', 'postage'], cat: -1,
      reasons: ['1, 2, 3, 4, 5 and 6 still dodge a sum of 11',
                'You’d need all 10 tags to be sure of a sum of 11',
                'Only 4 pairs make 11, so 6 tags can dodge them'], reason: -1
    },
    why: 'Pairs {1,10}…{5,6} are 5 pigeonholes. 6 tags ⇒ some pair is complete ⇒ sum 11.'
  },

  /* ====================== DAY 3 — ROOFTOP BLUEPRINT ===================== */
  {
    id: 7, key: 'cust_baker', name: 'Rooftop Baker', voice: 500,
    answer: 'accept', prop: 'roof', setup: { birds: 3 },
    slip: ['3 pigeons', '2 m × 2 m roof', 'Each pair MORE than √2 m apart'], note: 'Crumbs provided.',
    summary: '3 pigeons on a 2 m × 2 m roof, > √2 m apart',
    intro: ['Morning! I need 3 pigeons on my 2-by-2 meter roof.',
            'Keep ’em MORE than √2 meters apart — they steal each other’s crumbs!'],
    onAccept: 'Lovely! Fresh crumbs for everyone.',
    happy: 'Perfect spacing! Here, take a tip and a croissant.',
    protest: 'Too much to ask? Prove it, then!',
    defeated: 'Ah well. More croissants for me.',
    smug: 'Three corners, easy as pie!',
    ticket: {
      cats: ['crowded', 'weather', 'overstuffed'], cat: -1,
      reasons: ['Any 3 points in a 2 m square are within √2 m',
                'Cut the roof in 4 squares: 3 birds must share one',
                'The diagonal is only 2.83 m — too short for 3 birds'], reason: -1
    },
    why: 'Three corners of the roof are 2 m or 2.83 m apart — comfortably beyond √2.'
  },
  {
    id: 8, key: 'cust_architect', name: 'Fussy Architect', voice: 440,
    answer: 'accept', prop: 'roof', setup: { birds: 4 },
    slip: ['4 pigeons', '2 m × 2 m roof', 'Each pair MORE than √2 m apart'], note: 'Symmetry is non-negotiable.',
    summary: '4 pigeons on a 2 m × 2 m roof, > √2 m apart',
    intro: ['Four pigeons. My 2 m × 2 m roof. Symmetry, please.',
            'Every pair strictly farther apart than √2 meters. Not a millimeter less.'],
    onAccept: 'Good. Measure twice.',
    happy: 'Immaculate. Truly. A tip.',
    protest: 'Impossible? Show me your working.',
    defeated: 'Hm. I’ll redraw the plans.',
    smug: 'Four corners. Basic geometry, clerk.',
    ticket: {
      cats: ['crowded', 'clash', 'shifty'], cat: -1,
      reasons: ['4 birds, 4 quarter-squares → two must share a quarter',
                'Neighboring corners are only √2 m apart',
                'A 2 m roof only has room for 3 birds'], reason: -1
    },
    why: 'Four corners: sides 2 m, diagonals 2.83 m — every pair beyond √2.'
  },
  {
    id: 9, key: 'cust_mobboss', name: 'Pigeon Mob Boss', voice: 220,
    answer: 'deny', prop: 'roof', setup: { birds: 5 },
    slip: ['5 pigeons (associates)', '2 m × 2 m roof', 'Each pair MORE than √2 m apart'], note: 'Nobody saw nothin’.',
    summary: '5 pigeons on a 2 m × 2 m roof, > √2 m apart',
    intro: ['Coo. Listen here. Me and four of my associates. Five birds.',
            'Same 2-meter roof. Nobody within √2 of nobody. Capisce?'],
    onAccept: 'Smart clerk. Real smart.',
    happy: 'Nice doin’ business.',
    protest: 'You sayin’ no to ME? Prove it.',
    defeated: '…Coo. Respect. You got sharp eyes, kid.',
    smug: 'Can’t do it, huh? That’s gonna cost ya.',
    smug2: 'Right idea, wrong paperwork. The boys’ll remember that.',
    ticket: {
      cats: ['shifty', 'crowded', 'clash'], cat: 1,
      reasons: ['5 birds on a 4 m² roof breaks the fire code',
                'The center spot is within √2 m of every corner',
                'Cut into four 1 m squares: 5 birds ⇒ 2 share one, ≤ √2 apart'], reason: 2
    },
    why: 'Cut the roof into four 1×1 squares. 5 birds ⇒ two share a square ⇒ ≤ √2 m apart.'
  },

  /* ======================= DAY 4 — TELEGRAPH WIRE ======================= */
  {
    id: 10, key: 'cust_gossip', name: 'Gossip Columnist', voice: 640,
    answer: 'accept', prop: 'wires', setup: { birds: 5, mode: 'ramsey' },
    slip: ['5 pigeons, every pair wired', 'Blue = Friends, Red = Rivals', 'NO all-Blue / all-Red triangle'], note: 'Drama, but balanced.',
    summary: '5 birds, Red/Blue wires, no 1-color triangle',
    intro: ['Darling! Five pigeons, and every pair is either Friends or Rivals.',
            'Wire them so NO three are all Friends or all Rivals. Drama, but balanced!'],
    onAccept: 'Ooh, a clerk who loves a scandal!',
    happy: 'Not a single clique! This is going in my column.',
    protest: 'Can’t be done? Prove it, sweetie.',
    defeated: 'How… unscandalous.',
    smug: 'Pentagon and a star, darling. Everyone knows that!',
    ticket: {
      cats: ['ramsey', 'clash', 'guarantee'], cat: -1,
      reasons: ['Any 5 birds with 2 wire colors force a one-color triangle',
                'Each bird has 4 wires, so 2 match → triangle',
                'An odd number of birds can’t be split into 2 colors'], reason: -1
    },
    why: 'Wire the pentagon Blue and the star Red — no one-color triangle anywhere.'
  },
  {
    id: 11, key: 'cust_socialite', name: 'Eccentric Socialite', voice: 700,
    answer: 'deny', prop: 'wires', setup: { birds: 5, mode: 'degree' },
    slip: ['5 pigeons', 'Blue wires = friendships', 'Every bird: a DIFFERENT friend count'], note: 'Rank them, darling.',
    summary: '5 birds, all with different friend counts',
    intro: ['Five of my birds. Blue wires for friendships, nothing else.',
            'Every bird must have a DIFFERENT number of friends. Ranked, darling!'],
    onAccept: 'Marvelous! Begin the rankings!',
    happy: 'A perfect pecking order!',
    protest: 'Unthinkable! Prove it, clerk.',
    defeated: 'How dreadfully… logical.',
    smug: 'Couldn’t rank them, could you? How common.',
    smug2: 'Correct, but for the wrong reasons. How gauche.',
    ticket: {
      cats: ['ramsey', 'postage', 'clash'], cat: 2,
      reasons: ['Counts must be 0–4; the ‘4’ befriends the ‘0’ — contradiction',
                'Friend counts must sum to an even number, and 0+1+2+3+4 = 10',
                'With 5 birds, nobody can have more than 3 friends'], reason: 0
    },
    why: 'Counts must be exactly 0,1,2,3,4 — but ‘4’ befriends everyone, including ‘0’.'
  },
  {
    id: 12, key: 'cust_postmaster', name: 'Postmaster General', voice: 240,
    answer: 'deny', prop: 'wires', setup: { birds: 6, mode: 'ramsey' },
    slip: ['6 pigeons, every pair wired', 'Red or Blue', 'NO one-color triangle'], note: 'Final inspection.',
    summary: '6 birds, Red/Blue wires, no 1-color triangle',
    intro: ['Clerk. Final inspection. Six pigeons. Wire every pair Red or Blue.',
            'No all-Red and no all-Blue triangles. Show me you know your job.'],
    onAccept: 'Bold. Let’s see it.',
    happy: 'Impossible. Truly.',
    protest: 'Hmph. Then prove it.',
    defeated: 'R(3,3) = 6. Well done. You’ve earned your stripes.',
    smug: 'Six birds, two colors — a triangle is ALWAYS forced.',
    smug2: 'Right call. Wrong proof. Sloppy, clerk.',
    ticket: {
      cats: ['clash', 'guarantee', 'ramsey'], cat: 2,
      reasons: ['15 wires can’t split evenly into 2 colors',
                'One bird’s 5 wires: 3 share a color, and they close a triangle',
                'Six birds are simply too many for one ring'], reason: 1
    },
    why: 'Any bird has 5 wires ⇒ 3 share a color ⇒ any wire among those 3 makes a one-color triangle.'
  }
];

// coins dropped in the tip jar for a correct call (just a score: there's no shop)
const BASE_TIP = { accept: 5, deny: 6 };

/* ---------------------------------------------------------------------------
   Derived fields for every order: ticket mode (choice or build-your-proof) and the
   hint (unused).
   --------------------------------------------------------------------------- */
function cubbyCheck(c) {
  const k = c.cubbies, cap = c.cap, h = c.chonky || 0, f = c.feud || 0, n = c.birds;
  const seats = k * cap, need = n + 2 * h + f;
  let spots = 0; for (let i = 0; i < k; i++) spots += Math.floor((cap - (i < f ? 1 : 0)) / 2);
  const res = { seats, need, spots, k, cap, h, f, n, total: n + h + f,
                feudBad: f > k, seatsBad: need > seats, chonkyBad: h > spots };
  if (f > k) return Object.assign(res, { ok: false, fail: 'feud' });
  if (need > seats) return Object.assign(res, { ok: false, fail: 'seats' });
  if (h > spots) return Object.assign(res, { ok: false, fail: 'chonky' });
  return Object.assign(res, { ok: true, fail: null });
}

function finalizeLevel(L) {
  if (L._final) return L;
  const c = L.setup;
  L.ticketMode = (L.prop === 'mailbag' || L.prop === 'roof') ? 'build' : 'choice'; // build = prove it on the prop
  L.traits = !!(c.chonky || c.feud);
  if (L.prop === 'cubbies') L.hint = c.cubbies + ' cubbies × ' + c.cap + ' = ' + (c.cubbies * c.cap) + ' seats';
  else if (L.prop === 'mailbag') {
    if (c.mode === 'scarves') { const k = (c.colors || ['R', 'B', 'G']).length; L.hint = 'worst luck: ' + (c.need - 1) + ' of each color = ' + k * (c.need - 1); }
    else { const p = c.pairs || 5; L.hint = p + ' pairs add up to ' + (2 * p + 1); }
  } else if (L.prop === 'roof') L.hint = 'cut it into 4 squares, ' + ((c.side || 2) / 2) + ' m × ' + ((c.side || 2) / 2) + ' m';
  else if (c.mode === 'ramsey') L.hint = 'each bird has ' + (c.birds - 1) + ' wires, 2 colors';
  else L.hint = 'friend counts can only be 0 to ' + (c.birds - 1);
  L._final = true;
  return L;
}

LEVELS.forEach(finalizeLevel);
