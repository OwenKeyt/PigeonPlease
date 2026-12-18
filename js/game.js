/* =============================================================================
   Pigeon, Please!  —  js/game.js
   Loop, room, customers, stamps, ticket, citations, boards, ledger, tutorials,
   lighting, and the list of art slots.
   Exposes: window.__pigeon (debug hook for automated tests)
   window.PIGEON_NO_BOOT = true before the scripts load registers everything
   but does not start the game (used by tools/templates.html).
   ============================================================================= */
(function (global) {
  'use strict';

  const PAL = Sketch.PAL;
  const W = 1280, H = 720;
  const LIGHT = { title: 1.35, play: 1.0 };
  const SAVE_KEY = 'pigeonPlease.save.v1';
  const TUT_ORDER = ['job', 'cubbies', 'ticket', 'mailbag', 'buildbag', 'roof', 'buildroof', 'wires', 'friends'];
  const BTN = { def: '#7a4a2e', sec: '#5a3620', refund: '#9c3a30', ok: '#4f8a3c', off: '#a89a8a' };
  const PIN_ROT = [-0.14, 0.08, -0.05];
  const SQ = '#8e8984';

  /* ======================================================== ART SLOTS == */
  function archPath(ctx) {
    ctx.moveTo(400, 342); ctx.lineTo(400, 165);
    ctx.ellipse(640, 165, 240, 125, 0, Math.PI, Math.PI * 2);
    ctx.lineTo(880, 342); ctx.closePath();
  }
  function dashRect(ctx, x, y, w, h) { ctx.save(); ctx.setLineDash([8, 6]); Sketch.rect(ctx, x, y, w, h, null, '#ff00ff', 3); ctx.restore(); }
  function dashLine(ctx, x1, y1, x2, y2) { Sketch.line(ctx, x1, y1, x2, y2, '#ff00ff', 1.5, [8, 6]); }
  function pigeonStandIn(ctx) {
    ctx.fillStyle = SQ;
    ctx.beginPath(); ctx.ellipse(40, 47, 30, 20, -0.08, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(64, 26, 13, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.moveTo(16, 42); ctx.lineTo(0, 34); ctx.lineTo(4, 56); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(75, 23); ctx.lineTo(84, 28); ctx.lineTo(75, 31); ctx.closePath(); ctx.fill();
    ctx.fillRect(36, 62, 3, 12); ctx.fillRect(46, 62, 3, 12);
  }
  function stampStandIn(label) {
    return function (ctx) {
      ctx.fillStyle = '#8d8781';
      ctx.beginPath(); ctx.arc(52, 22, 18, 0, Math.PI * 2); ctx.fill();
      ctx.fillRect(43, 34, 18, 48);
      Sketch.rrect(ctx, 8, 80, 88, 40, 8, '#8d8781');
      Sketch.text(ctx, label, 52, 107, { size: 18, font: 'disp', align: 'center', color: '#cfcac4' });
    };
  }
  function custStandIn(ctx, name) {
    ctx.fillStyle = '#a29c96';
    Sketch.rrect(ctx, 22, 236, 216, 124, 60, '#a29c96');
    Sketch.circle(ctx, 130, 166, 66, '#a29c96');
    Sketch.text(ctx, name || 'Customer', 130, 292, { size: 24, font: 'disp', align: 'center', color: '#ece7e1', maxW: 196 });
  }
  function custGuide(ctx) { dashLine(ctx, 0, 308, 260, 308); Sketch.text(ctx, 'hidden below this line (sill)', 130, 322, { size: 10, align: 'center', color: '#ff00ff' }); }
  const CUST_KEYS = ['cust_bea', 'cust_pompous', 'cust_poet', 'cust_tailor', 'cust_gambler', 'cust_auditor', 'cust_baker', 'cust_architect', 'cust_mobboss', 'cust_gossip', 'cust_socialite', 'cust_postmaster'];

  function registerSlots() {
    const R = (k, o) => Art.register(k, o);
    /* ---------- required ---------- */
    R('layer_room_wall', {
      w: 1280, h: 390, group: 'room', required: true,
      note: 'The wall. Top-left (0, 0). The window opening MUST be transparent: arch from x 400 to 880, sill at y 342, straight sides up to y 165, then a half-ellipse (centre 640,165; radii 240 x 125) peaking at y 40.',
      ph(ctx) { ctx.beginPath(); ctx.rect(0, 0, 1280, 390); archPath(ctx); ctx.fillStyle = '#a39d96'; ctx.fill('evenodd'); },
      guide(ctx) { ctx.save(); ctx.setLineDash([8, 6]); ctx.beginPath(); archPath(ctx); ctx.strokeStyle = '#ff00ff'; ctx.lineWidth = 2; ctx.stroke(); ctx.restore(); dashLine(ctx, 360, 342, 920, 342); }
    });
    R('layer_counter', {
      w: 1280, h: 362, group: 'room', required: true,
      note: 'The counter. Top-left (0, 358). Its front edge is at stage y 366 (8 px down the slot).',
      ph(ctx) { Sketch.rect(ctx, 0, 0, 1280, 362, '#7b746e'); },
      guide(ctx) { dashLine(ctx, 0, 8, 1280, 8); }
    });
    R('wall_corkboard', {
      w: 185, h: 178, group: 'room', required: true,
      note: 'Corkboard at (165, 130). Include a STRIKES label. Strike pins land at (205 + 53i, 238), i = 0, 1, 2.',
      ph(ctx) { Sketch.rrect(ctx, 0, 0, 185, 178, 8, '#a08f80'); Sketch.text(ctx, 'STRIKES', 92, 36, { size: 24, font: 'disp', align: 'center', color: '#6e6259' }); },
      guide(ctx) { for (let i = 0; i < 3; i++) { ctx.save(); ctx.translate(40 + 53 * i, 108); ctx.rotate(PIN_ROT[i]); dashRect(ctx, -27, -17.5, 54, 35); ctx.restore(); } }
    });
    R('stamp_accept', {
      w: 104, h: 122, group: 'desk', required: true, anchor: [104, 240],
      note: 'ACCEPT stamp standing upright. Anchor (104, 240) = the rubber face, placed at (500, 654).',
      ph: stampStandIn('ACCEPT'), guide(ctx) { dashLine(ctx, 8, 120, 96, 120); }
    });
    R('stamp_denied', {
      w: 104, h: 122, group: 'desk', required: true, anchor: [104, 240],
      note: 'DENIED stamp. Anchor (104, 240) = the rubber face, placed at (632, 654).',
      ph: stampStandIn('DENIED'), guide(ctx) { dashLine(ctx, 8, 120, 96, 120); }
    });
    R('prop_bell', {
      w: 128, h: 116, group: 'desk', required: true,
      note: 'Service bell. Top-left (1116, 388); bell centre (1180, 450). Dips when rung, wobbles and glows when ready.',
      ph(ctx) {
        ctx.fillStyle = '#938d87';
        ctx.beginPath(); ctx.ellipse(64, 76, 48, 52, 0, Math.PI, Math.PI * 2); ctx.fill();
        Sketch.rrect(ctx, 8, 74, 112, 22, 6, '#938d87');
        Sketch.circle(ctx, 64, 20, 9, '#938d87');
      },
      guide(ctx) { dashLine(ctx, 54, 62, 74, 62); dashLine(ctx, 64, 52, 64, 72); }
    });
    R('prop_tipjar', {
      w: 116, h: 130, group: 'desk', required: true,
      note: 'Tip jar. Top-left (1097, 590); jar centre (1155, 656). See-through glass: coins stack behind it. The coin count is written at (1155, 678).',
      ph(ctx) { Sketch.rrect(ctx, 10, 12, 96, 114, 18, 'rgba(185,180,174,0.45)'); },
      guide(ctx) { dashRect(ctx, 28, 70, 60, 26); }
    });
    R('pigeon_idle', {
      w: 84, h: 78, group: 'pigeon', required: true, anchor: [84, 148],
      note: 'Every pigeon in the game, facing RIGHT. Anchor (84, 148) = its feet. The code flips, squashes, tilts and scales it (0.18 to 1.5).',
      ph: pigeonStandIn
    });
    R('prop_cubbies', {
      w: 532, h: 228, group: 'prop', required: true,
      note: 'Day 1 shelf. Prop space top-left (14, 4). Three openings, each 153 x 176 at x = 20 + 169.3i, y 32 (the code draws nests and A/B/C labels on top).',
      ph(ctx) {
        ctx.beginPath(); Sketch.rrectPath(ctx, 0, 0, 532, 228, 6);
        for (let i = 0; i < 3; i++) ctx.rect(20 + 169.3 * i, 32, 153, 176);
        ctx.fillStyle = '#8a6a4c'; ctx.fill('evenodd');
      },
      guide(ctx) { for (let i = 0; i < 3; i++) dashRect(ctx, 20 + 169.3 * i, 32, 153, 176); }
    });
    R('prop_mailbag', {
      w: 210, h: 260, group: 'prop', required: true, anchor: [210, 60],
      note: 'Day 2 mailbag. Prop space top-left (23, 120); anchor (210, 60) = the bag mouth, at (128, 150). Shakes sideways while items are drawn.',
      ph(ctx) { Sketch.rrect(ctx, 18, 40, 174, 216, 46, '#938a7f'); Sketch.rrect(ctx, 66, 18, 78, 40, 12, '#938a7f'); }
    });
    R('item_scarf', {
      w: 86, h: 30, group: 'prop', required: true,
      note: 'One scarf in WHITE or light grey. Drawn centred, rocked a little, and tinted red / blue / green / yellow by the code.',
      ph(ctx) {
        Sketch.rrect(ctx, 4, 6, 72, 18, 9, '#e7e4df');
        ctx.fillStyle = '#e7e4df'; ctx.beginPath(); ctx.moveTo(56, 18); ctx.lineTo(70, 29); ctx.lineTo(80, 28); ctx.lineTo(68, 16); ctx.closePath(); ctx.fill();
      }
    });
    CUST_KEYS.forEach((k) => R(k, {
      w: 260, h: 360, group: 'customer', required: true, anchor: [260, 660],
      note: 'Customer portrait, head and shoulders facing the player, calm. Anchor (260, 660) = the window sill, placed at (customer x, 350). Everything below y 616 in the PNG is hidden behind the sill.',
      ph: custStandIn, guide: custGuide
    }));
    /* ---------- optional ---------- */
    R('pigeon_fly', {
      w: 84, h: 78, group: 'pigeon', anchor: [84, 148],
      note: 'Optional flying pigeon, facing right, same anchor as pigeon_idle. Without it, flying pigeons are pigeon_idle tilted.',
      ph: pigeonStandIn
    });
    R('paper_slip', {
      w: 320, h: 280, group: 'paper',
      note: 'Optional order slip, drawn centred on the slip. The game writes text from x 48 (slot) and puts the ink stamp in the box at slot y 220 to 266.',
      ph(ctx) {
        Sketch.rrect(ctx, 0, 0, 320, 280, 12, PAL.paper);
        Sketch.text(ctx, 'ORDER SLIP', 48, 42, { size: 30, font: 'disp', color: PAL.terracotta });
        ctx.save(); ctx.setLineDash([6, 5]); Sketch.rrect(ctx, 40, 216, 240, 54, 8, null, 'rgba(46,33,27,0.35)', 3); ctx.restore();
      },
      guide(ctx) { dashRect(ctx, 48, 28, 262, 192); dashRect(ctx, 40, 220, 240, 46); }
    });
    R('paper_ticket', {
      w: 520, h: 400, group: 'paper',
      note: 'Optional Violation Ticket, top-left (250, 300) or (16, 300) in build mode. Choices are drawn in (22, 112, 348 x 106) and (22, 246, 478 x 140); the HAND BACK button is a circle at (444, 168), r 46.',
      ph(ctx) {
        Sketch.rrect(ctx, 0, 0, 520, 400, 12, PAL.paper);
        Sketch.text(ctx, 'VIOLATION TICKET', 260, 48, { size: 32, font: 'disp', align: 'center', color: PAL.red });
        Sketch.text(ctx, '1 · VIOLATION', 22, 108, { size: 15, font: 'disp', color: PAL.terracotta });
        Sketch.text(ctx, '2 · PROOF', 22, 242, { size: 15, font: 'disp', color: PAL.terracotta });
      },
      guide(ctx) { dashRect(ctx, 22, 112, 348, 106); dashRect(ctx, 22, 246, 478, 140); ctx.save(); ctx.setLineDash([8, 6]); Sketch.circle(ctx, 444, 168, 46, null, '#ff00ff', 3); ctx.restore(); dashRect(ctx, 22, 62, 476, 30); }
    });
    R('paper_citation', {
      w: 410, h: 264, group: 'paper',
      note: 'Optional Postmaster Citation, centred at (330, 300) when read. Also used tiny (54 x 35) as the strike pins.',
      ph(ctx) {
        Sketch.rrect(ctx, 0, 0, 410, 264, 12, PAL.pink);
        Sketch.text(ctx, 'POSTMASTER CITATION', 205, 40, { size: 28, font: 'disp', align: 'center', color: '#8f2a22' });
      },
      guide(ctx) { dashRect(ctx, 20, 52, 370, 176); }
    });
    R('title_sign', {
      w: 460, h: 250, group: 'ui', anchor: [460, 0],
      note: 'Optional hanging title sign. Anchor (460, 0) = top middle, hung from (640, 40) behind the wall (inside the window). Without it the title is plain lettering.',
      ph(ctx) { Sketch.text(ctx, 'Pigeon, Please!', 230, 150, { size: 64, font: 'disp', align: 'center', color: '#8d8781', maxW: 430 }); }
    });
    R('wall_ledger', {
      w: 112, h: 112, group: 'ui',
      note: 'Optional hanging ledger icon, top-left (1104, 30). Sways, wiggles on hover, opens the menu. Without it there is a plain "Ledger (L)" button.',
      ph(ctx) { Sketch.rrect(ctx, 10, 10, 92, 92, 12, '#8d8781'); Sketch.text(ctx, 'Ledger', 56, 62, { size: 20, font: 'disp', align: 'center', color: '#e8e4df' }); },
      guide(ctx) { dashRect(ctx, 0, 8, 112, 104); }
    });
    R('ui_ledger', {
      w: 920, h: 560, group: 'ui',
      note: 'Optional open ledger (the menu), top-left (180, 92). The game writes the day list on the left page and settings on the right.',
      ph(ctx) {
        Sketch.rrect(ctx, 0, 0, 920, 560, 16, PAL.cream);
        Sketch.text(ctx, 'Ledger', 230, 62, { size: 38, font: 'disp', align: 'center', color: PAL.ink });
        Sketch.text(ctx, 'Settings', 690, 62, { size: 38, font: 'disp', align: 'center', color: PAL.ink });
      },
      guide(ctx) { dashRect(ctx, 40, 80, 400, 450); dashRect(ctx, 490, 80, 390, 450); dashLine(ctx, 460, 20, 460, 540); }
    });
    R('item_coin', {
      w: 24, h: 24, group: 'desk',
      note: 'Optional coin: flying tips and the coins in the jar. Without it, a plain gold disc.',
      ph(ctx) { Sketch.circle(ctx, 12, 12, 10.5, '#e8b93c'); }
    });
    const btnPh = (label, w, h, size) => function (ctx) {
      Sketch.rrect(ctx, 0, 0, w, h, 12, '#8d8781');
      Sketch.text(ctx, label, w / 2, h / 2 + size * 0.34, { size, font: 'disp', align: 'center', color: '#e8e4df', maxW: w - 20 });
    };
    R('ui_btn_start', {
      w: 300, h: 84, group: 'ui',
      note: 'Optional START button on the title screen, top-left (490, 404). Letter "START" into the drawing. Hover lifts it 3 px. Without it, a plain flat button.',
      ph: btnPh('START', 300, 84, 44)
    });
    R('ui_btn_continue', {
      w: 300, h: 84, group: 'ui',
      note: 'Optional CONTINUE button, same spot as START (490, 404); shown instead of START once any day is completed. Without it, a plain flat button.',
      ph: btnPh('CONTINUE', 300, 84, 44)
    });
    R('ui_btn_pickday', {
      w: 250, h: 64, group: 'ui',
      note: 'Optional PICK A DAY button on the title screen, top-left (515, 500). Letter "PICK A DAY" into the drawing. Without it, a plain flat button.',
      ph: btnPh('PICK A DAY', 250, 64, 30)
    });
    R('sky_cloud', {
      w: 120, h: 66, group: 'room', anchor: [120, 84],
      note: 'Optional cloud. Five drift in the window, drawn at (-60, -42) from each cloud centre, scale 0.6 to 1.2.',
      ph(ctx) {
        const c = 'rgba(255,252,244,0.92)';
        [[0, 0, 50, 20], [-24, -12, 22, 18], [12, -18, 26, 22], [34, -4, 20, 15]].forEach((e) => Sketch.ellipse(ctx, 60 + e[0], 42 + e[1], e[2], e[3], c));
      }
    });
  }
  registerSlots();

  /* ============================================================ STATE == */
  let canvas = null, ctx = null, RS = 1;
  let layers = { ver: -1, rs: 0, fonts: 0, sky: null, wall: null, counter: null };
  let fontsVer = 0, vignette = null, errCount = 0;

  function defaultSave() { return { completed: [false, false, false, false], day: 0, seen: {}, coins: 0 }; }
  function loadSave() {
    try {
      const s = JSON.parse(global.localStorage.getItem(SAVE_KEY));
      if (!s || !Array.isArray(s.completed) || s.completed.length !== 4) return defaultSave();
      return {
        completed: s.completed.map((b) => !!b),
        day: Number.isInteger(s.day) && s.day >= 0 && s.day < 4 ? s.day : 0,
        seen: s.seen && typeof s.seen === 'object' ? s.seen : {},
        coins: Number.isFinite(s.coins) && s.coins >= 0 ? Math.floor(s.coins) : 0
      };
    } catch (e) { return defaultSave(); }
  }
  function saveGame() { try { global.localStorage.setItem(SAVE_KEY, JSON.stringify(G.save)); } catch (e) { /* storage may be blocked */ } }

  const G = {
    scene: 'title', t: 0, time: 0,
    day: 0, custIdx: 0, strikes: 0, tipsToday: 0, correctToday: 0,
    phase: 'idle', phaseT: 0, level: null, decision: null, result: null, lostHandled: false,
    cust: null, speech: null, slip: null, held: null,
    prop: null, pxf: { x: 708, y: 400, s: 0.66 }, pTarget: 'small', locked: true, lockA: 1,
    refundT: -1, bellRing: 0, bellDip: 0, ticket: null, proof: null, proofFade: 1, citation: null,
    board: null, ledger: null, tut: null, tutQueue: [],
    flyers: [], coinsFly: [], parts: [], texts: [], pops: [], shake: 0,
    hits: [], hitsNext: [], mouse: { x: -999, y: -999 }, active: null, hoverId: null,
    guides: false, timers: [], save: loadSave(), coinsShown: 0,
    clouds: [], dust: [], sill: null, ledgerWiggle: 0, cursor: 'default'
  };
  G.coinsShown = G.save.coins;
  G.day = G.save.day;

  function after(s, fn) { G.timers.push({ t: s, fn }); }
  function setPhase(p) { G.phase = p; G.phaseT = 0; }

  /* ============================================================ LAYOUT == */
  const PXF = { small: { x: 708, y: 400, s: 0.66 }, big: { x: 428, y: 150, s: 1.1 }, mid: { x: 566, y: 168, s: 0.88 } };
  function propToScreen(x, y) { const X = G.pxf; return { x: X.x + x * X.s, y: X.y + y * X.s }; }
  function screenToProp(x, y) { const X = G.pxf; return { x: (x - X.x) / X.s, y: (y - X.y) / X.s }; }

  const SLIP_FROM = { x: 585, y: 322, r: 0.4, s: 0.28 }, SLIP_REST = { x: 205, y: 546, r: -0.05, s: 1 }, SLIP_ZOOM = { x: 262, y: 500, r: -0.015, s: 1.17 };
  function slipXf() {
    const S = G.slip; if (!S) return null;
    const rest = {
      x: U.lerp(SLIP_REST.x, SLIP_ZOOM.x, S.zoom), y: U.lerp(SLIP_REST.y, SLIP_ZOOM.y, S.zoom),
      r: U.lerp(SLIP_REST.r, SLIP_ZOOM.r, S.zoom), s: U.lerp(SLIP_REST.s, SLIP_ZOOM.s, S.zoom)
    };
    let k = 1;
    if (S.state === 'arrive') k = U.easeOutCubic(Math.min(1, S.t / 0.7));
    else if (S.state === 'leave') k = 1 - U.easeInOut(Math.min(1, S.t / 0.55));
    if (k >= 1) return rest;
    return {
      x: U.lerp(SLIP_FROM.x, rest.x, k), y: U.lerp(SLIP_FROM.y, rest.y, k) - Math.sin(Math.PI * k) * 50,
      r: U.lerp(SLIP_FROM.r, rest.r, k), s: U.lerp(SLIP_FROM.s, rest.s, k)
    };
  }
  function slipLocal(x, y) {
    const X = slipXf(); if (!X) return null;
    const dx = x - X.x, dy = y - X.y, c = Math.cos(X.r), s = Math.sin(X.r);
    return { x: (dx * c + dy * s) / X.s, y: (-dx * s + dy * c) / X.s };
  }
  function slipReady() { return G.phase === 'inspect' && G.slip && G.slip.state === 'rest'; }

  /* ========================================================== EFFECTS == */
  function spawn(type, x, y, n, o) {
    o = o || {};
    for (let i = 0; i < n; i++) {
      const a = U.rand(0, Math.PI * 2), p = { type, x, y, t: 0, rot: U.rand(0, 6.28), vr: U.rand(-6, 6), g: 0, drag: 0 };
      if (type === 'dust') { const sp = U.rand(40, 170); p.vx = Math.cos(a) * sp; p.vy = Math.sin(a) * sp * 0.4 - 20; p.life = U.rand(0.5, 0.9); p.r = U.rand(5, 11); p.drag = 2.5; }
      else if (type === 'feather') { p.vx = U.rand(-70, 70); p.vy = U.rand(-130, -30); p.g = 70; p.life = U.rand(1.2, 2); p.r = U.rand(7, 10); p.drag = 1.5; p.vr = U.rand(-3, 3); }
      else if (type === 'spark') { const sp = U.rand(120, 280); p.vx = Math.cos(a) * sp; p.vy = Math.sin(a) * sp; p.life = U.rand(0.25, 0.45); p.r = U.rand(5, 9); p.drag = 3; }
      else if (type === 'twinkle') { p.vx = U.rand(-50, 50); p.vy = U.rand(-70, -10); p.life = U.rand(0.5, 0.9); p.r = U.rand(4, 8); }
      else if (type === 'puff') { p.vx = U.rand(-30, 30); p.vy = U.rand(-40, -10); p.life = U.rand(0.6, 1); p.r = U.rand(8, 16); }
      else if (type === 'heart') { p.vx = U.rand(-30, 30); p.vy = U.rand(-80, -40); p.life = 1.4; p.r = U.rand(7, 10); }
      else if (type === 'ink') { const sp = U.rand(80, 260); p.vx = Math.cos(a) * sp; p.vy = -U.rand(60, 220); p.g = 700; p.life = U.rand(0.4, 0.7); p.r = U.rand(2.5, 5); p.col = o.col || PAL.red; }
      else if (type === 'confetti') { p.vx = U.rand(-260, 260); p.vy = U.rand(-420, -120); p.g = 520; p.life = U.rand(1.6, 2.6); p.w = U.rand(6, 11); p.h = U.rand(3, 6); p.drag = 1.2; p.col = U.pick(['#c85a48', '#f6d57f', '#3aa39a', '#f4b6bf', '#4a7cc0']); }
      G.parts.push(p);
    }
  }
  function updateParts(dt) {
    for (const p of G.parts) {
      p.t += dt; p.vy += p.g * dt;
      if (p.drag) { const d = Math.exp(-p.drag * dt); p.vx *= d; p.vy *= p.g ? 1 : d; }
      p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
    }
    G.parts = G.parts.filter((p) => p.t < p.life);
  }
  function drawParts() {
    for (const p of G.parts) {
      const a = 1 - p.t / p.life, k = p.t / p.life;
      ctx.save(); ctx.globalAlpha = Math.max(0, a); ctx.translate(p.x, p.y);
      switch (p.type) {
        case 'dust': Sketch.circle(ctx, 0, 0, p.r * (1 + k), 'rgba(190,170,150,0.7)'); break;
        case 'puff': Sketch.circle(ctx, 0, 0, p.r * (1 + k), 'rgba(255,255,255,0.8)'); break;
        case 'feather': ctx.rotate(p.rot); Sketch.ellipse(ctx, 0, 0, p.r, p.r * 0.38, '#ece8e2'); Sketch.line(ctx, -p.r, 0, p.r, 0, '#a59f98', 1.2); break;
        case 'spark': ctx.rotate(Math.atan2(p.vy, p.vx)); Sketch.line(ctx, -p.r, 0, p.r, 0, '#e2493a', 3); break;
        case 'twinkle': ctx.rotate(p.rot * 0.3); Sketch.poly(ctx, [[0, -p.r], [p.r * 0.3, 0], [0, p.r], [-p.r * 0.3, 0]], '#ffd76a'); Sketch.poly(ctx, [[-p.r, 0], [0, p.r * 0.3], [p.r, 0], [0, -p.r * 0.3]], '#ffd76a'); break;
        case 'heart': { const r = p.r; Sketch.circle(ctx, -r * 0.45, 0, r * 0.55, '#e46a7f'); Sketch.circle(ctx, r * 0.45, 0, r * 0.55, '#e46a7f'); Sketch.poly(ctx, [[-r, r * 0.15], [r, r * 0.15], [0, r * 1.2]], '#e46a7f'); break; }
        case 'ink': Sketch.circle(ctx, 0, 0, p.r, p.col); break;
        case 'confetti': ctx.rotate(p.rot); Sketch.rect(ctx, -p.w / 2, -p.h / 2, p.w, p.h, p.col); break;
      }
      ctx.restore();
    }
  }
  function pop(text) { G.pops.push({ text, t: 0 }); }
  function floatText(text) { G.texts.push({ text, t: 0 }); }
  function tip(n, label) {
    G.save.coins += n; G.tipsToday += n; saveGame();
    floatText(label);
    const sx = G.cust ? G.cust.x : 640;
    for (let i = 0; i < n; i++) G.coinsFly.push({ t: -i * 0.12, x0: sx + U.rand(-30, 30), y0: 230, cx: U.rand(800, 980), cy: U.rand(80, 200), spin: U.rand(0, 6) });
  }
  function drawCoin(x, y, spin, scale) {
    const sx = Math.max(0.12, Math.abs(Math.cos(spin || 0))) * (scale || 1), sy = scale || 1;
    ctx.save(); ctx.translate(x, y); ctx.scale(sx, sy);
    if (Art.has('item_coin')) Art.draw(ctx, 'item_coin', -12, -12);
    else { Sketch.circle(ctx, 0, 0, 10.5, '#e8b93c'); Art.record(ctx, 'item_coin', -12, -12, 24, 24); }
    ctx.restore();
  }

  /* ========================================================== CUSTOMER == */
  function say(lines, mood) {
    G.speech = { lines: lines.slice(), i: 0, shown: 0, hold: 0, blips: 0 };
    if (mood) setMood(mood);
  }
  function setMood(m) { if (!G.cust) return; G.cust.mood = m; G.cust.moodT = 0; }
  function speechText() { const S = G.speech; return S ? S.lines[S.i] : ''; }
  function speechTyping() { const S = G.speech; return S && S.shown < speechText().length; }
  function skipSpeech() {
    const S = G.speech; if (!S) return false;
    if (S.shown < speechText().length) { S.shown = speechText().length; return true; }
    if (S.i < S.lines.length - 1) { S.i++; S.shown = 0; S.hold = 0; S.blips = 0; return true; }
    return false;
  }
  function updateSpeech(dt) {
    const S = G.speech; if (!S) return;
    const txt = speechText();
    if (S.shown < txt.length) {
      S.shown = Math.min(txt.length, S.shown + 52 * dt);
      const b = Math.floor(S.shown / 4);
      if (b > S.blips) { S.blips = b; if (G.level) Sfx.blip(G.level.voice); }
    } else {
      S.hold += dt;
      if (S.i < S.lines.length - 1 && S.hold >= 2.4) { S.i++; S.shown = 0; S.hold = 0; S.blips = 0; }
    }
  }
  function updateCustomer(dt) {
    const c = G.cust; if (!c) return;
    c.t += dt; c.moodT += dt;
    c.jump = Math.max(0, c.jump - dt / 0.35);
    const timed = { happy: 2.4, angry: 2.2 };
    if (timed[c.mood] && c.moodT > timed[c.mood]) c.mood = 'calm';
    c.sinkK = U.approach(c.sinkK, c.mood === 'sad' ? 1 : 0, 6, dt);
    c.smugK = U.approach(c.smugK, c.mood === 'smug' ? 1 : 0, 6, dt);
    c.slinkK = U.approach(c.slinkK, c.slink ? 1 : 0, 6, dt);
  }
  function drawCustomer() {
    const c = G.cust; if (!c) return;
    const t = c.t;
    let x = c.x, y = 350, rot = 0;
    const walking = G.phase === 'walkin' || G.phase === 'leave';
    if (walking) { y -= Math.abs(Math.sin(t * 9)) * 5; rot += Math.sin(t * 9) * 0.035; }
    if (c.mood === 'happy') y -= Math.abs(Math.sin(7 * t)) * 7;
    if (c.mood === 'angry') x += Math.sin(46 * t) * 2.2;
    y += 12 * c.sinkK; rot += 0.035 * c.sinkK;
    rot += -0.06 * c.smugK; y += Math.sin(t * 3) * 2 * c.smugK;
    y -= 16 * Math.sin(Math.PI * c.jump);
    if (speechTyping()) y += Math.sin(t * 30) * 1.6;
    y += 14 * c.slinkK;
    const sy = 1 + 0.012 * Math.sin(t * 2.2);
    ctx.save();
    ctx.translate(x, y); ctx.rotate(rot); ctx.scale(1, sy);
    Art.draw(ctx, c.L.key, -130, -330, 260, 360, c.L.name);
    ctx.restore();
    if (G.scene === 'play' && !walking) {
      hit({ id: 'cust', x: c.x - 110, y: 40, w: 220, h: 300, cursor: 'pointer', down() {
        if (skipSpeech()) return;
        if (G.phase === 'inspect') say(G.level.intro);
      } });
    }
  }
  function drawBubble() {
    const c = G.cust, S = G.speech; if (!c || !S) return;
    if (G.phase === 'walkin') return;
    const bx = c.x + 106, by = 46, bw = 284;
    const txt = speechText();
    const lines = Sketch.wrap(ctx, txt, bw - 32, 19, 'body');
    const h = Math.max(66, 34 + 25 * lines.length);
    ctx.fillStyle = PAL.paper;
    Sketch.rrect(ctx, bx, by, bw, h, 18, PAL.paper);
    Sketch.poly(ctx, [[bx + 18, by + h - 22], [bx - 26, by + h + 22], [bx + 52, by + h - 2]], PAL.paper);
    let left = Math.floor(S.shown);
    lines.forEach((l, i) => {
      const part = l.slice(0, Math.max(0, left)); left -= l.length + 1;
      Sketch.text(ctx, part, bx + 16, by + 38 + i * 25, { size: 19, color: PAL.ink });
    });
    const tw = Sketch.measure(ctx, c.L.name, 17, 'disp') + 24;
    Sketch.rrect(ctx, bx + 16, by - 20, tw, 28, 8, PAL.terracotta);
    Sketch.text(ctx, c.L.name, bx + 16 + tw / 2, by + 1, { size: 17, font: 'disp', align: 'center', color: PAL.cream });
    if (S.i < S.lines.length - 1 && !speechTyping() && Math.sin(G.time * 8) > 0) Sketch.text(ctx, '▸', bx + bw - 20, by + h - 10, { size: 20, color: PAL.terracotta });
    hit({ id: 'bubble', x: bx, y: by - 20, w: bw, h: h + 20, cursor: 'pointer', down() { skipSpeech(); } });
  }

  /* ============================================================== FLOW == */
  function resetDesk() {
    G.cust = null; G.speech = null; G.slip = null; G.held = null; G.prop = null; G.level = null;
    G.ticket = null; G.proof = null; G.citation = null; G.refundT = -1; G.result = null;
    G.pxf = Object.assign({}, PXF.small); G.pTarget = 'small'; G.locked = true; G.lockA = 1;
    G.flyers = []; G.coinsFly = []; G.timers = []; G.coinsShown = G.save.coins;
    setPhase('idle');
  }
  function startDay(d) {
    d = U.clamp(d | 0, 0, 3);
    resetDesk();
    G.scene = 'play'; G.day = d; G.strikes = 0; G.tipsToday = 0; G.correctToday = 0; G.custIdx = 0;
    G.save.day = d; saveGame();
    G.ledger = null;
    openBoard('intro');
  }
  function goTitle() { resetDesk(); G.scene = 'title'; G.board = null; G.ledger = null; }
  function nextCustomer() {
    if (G.custIdx >= 3) { dayComplete(); return; }
    const L = LEVELS[DAYS[G.day].customers[G.custIdx]];
    G.level = L;
    G.cust = { L, x: -180, mood: 'calm', moodT: 0, t: 0, jump: 0, sinkK: 0, smugK: 0, slinkK: 0, slink: false };
    G.speech = null; G.slip = null; G.ticket = null; G.proof = null; G.citation = null; G.result = null;
    G.prop = Props.make(L); G.prop.onEvent = propEvent;
    G.pxf = Object.assign({}, PXF.small); G.pTarget = 'small'; G.locked = true; G.lockA = 1;
    G.refundT = -1; G.lostHandled = false; G.decision = null; G.proofFade = 1;
    setPhase('walkin');
    Sfx.play('jingle');
  }
  function arrive() {
    const L = G.level;
    setPhase('inspect');
    say(L.intro, 'calm');
    G.slip = { state: 'arrive', t: 0, zoom: 0, zoomT: 0, marks: [], landed: false };
    Sfx.play('whoosh');
    const q = ['job', L.prop === 'wires' ? 'wires' : L.prop];
    if (L.prop === 'wires' && L.setup.mode !== 'ramsey') q.push('friends');
    queueTuts(q);
  }
  function pickStamp(which) {
    if (G.phase !== 'inspect') { Sfx.play('clunk'); return; }
    if (G.held && G.held.slam) return;
    if (G.held && G.held.which === which) { putDown(); return; }
    G.held = { which, slam: null };
    Sfx.play('tap');
  }
  function putDown() { if (G.held && !G.held.slam) { G.held = null; Sfx.play('clunk'); } }
  function slam(x, y) {
    if (!G.held || G.held.slam || !slipReady()) return;
    G.held.slam = { t: 0, x, y, hit: false, from: y - 24 };
    G.decision = G.held.which === 'accept' ? 'accept' : 'deny';
    setPhase('stamped');
  }
  function impact() {
    const S = G.held.slam;
    S.hit = true;
    G.shake = Math.max(G.shake, 9);
    Sfx.play('stamp');
    const acc = G.held.which === 'accept';
    spawn('dust', S.x, S.y, 16);
    spawn('ink', S.x, S.y, 12, { col: acc ? PAL.green : PAL.red });
    const lp = slipLocal(S.x, S.y) || { x: 0, y: 103 };
    G.slip.marks.push({ text: acc ? 'ACCEPTED' : 'DENIED', col: acc ? PAL.green : PAL.red, x: U.clamp(lp.x, -80, 80), y: U.clamp(lp.y, 88, 118), rot: U.rand(-0.22, 0.22) });
    if (G.cust) G.cust.jump = 1;
  }
  function decide() {
    const L = G.level;
    if (G.slip) G.slip.zoomT = 0;
    if (G.decision === 'accept') {
      G.locked = false;
      say([L.onAccept], 'happy');
      G.pTarget = 'big';
      if (L.prop === 'mailbag') { setPhase('drawing'); after(0.9, () => { if (G.prop && G.phase === 'drawing') G.prop.startDrawing(); }); }
      else { setPhase('work'); G.refundT = 0; }
    } else {
      say([L.protest], 'angry');
      G.ticket = { mode: L.ticketMode, cat: -1, reason: -1, t: 0, state: 'in', shakeT: 0, x: L.ticketMode === 'build' ? 16 : 250 };
      setPhase('ticket');
      Sfx.play('slide');
      if (L.ticketMode === 'build') { G.locked = false; G.pTarget = 'mid'; G.prop.startBuild(); }
      queueTuts([L.ticketMode === 'choice' ? 'ticket' : (L.prop === 'mailbag' ? 'buildbag' : 'buildroof')]);
    }
  }
  function bellReady() {
    if (!G.prop) return false;
    if (G.phase === 'work') return G.prop.solved();
    if (G.phase === 'drawing') return G.prop.won;
    return false;
  }
  function ringBell() {
    G.bellDip = 1;
    if (!bellReady()) { Sfx.play('clunk'); return; }
    dispatch();
  }
  function dispatch() {
    const L = G.level;
    setPhase('dispatch');
    G.refundT = -1;
    Sfx.play('ding'); G.bellRing = 1;
    spawn('twinkle', 1180, 420, 4);
    const pts = G.prop.launch();
    pts.forEach((p, i) => {
      const s = propToScreen(p.x, p.y);
      G.flyers.push({ x0: s.x, y0: s.y, x: s.x, y: s.y, s0: p.s * G.pxf.s, flip: p.flip || 1, x1: U.rand(540, 740), y1: U.rand(70, 160), d: U.rand(1.5, 2), t: -i * 0.06, ph: Math.random() * 6 });
      spawn('feather', s.x, s.y - 20, 3);
    });
    after(0.05, () => { Sfx.play('flap'); Sfx.play('whoosh'); });
    say([L.happy], 'happy');
    tip(BASE_TIP.accept, 'Tip +' + BASE_TIP.accept);
    pop('DELIVERED!');
    G.correctToday++;
    after(2.6, () => leave(false));
  }
  function refund() {
    const L = G.level;
    setPhase('refund'); G.refundT = -1;
    G.prop.scatter(); G.shake = Math.max(G.shake, 4);
    Sfx.play('tear');
    after(1, () => truth({ correct: false, title: L.answer === 'deny' ? 'Accepted an impossible order' : 'Refunded a perfectly doable order', why: L.why }));
  }
  function ticketReady() { const T = G.ticket; return T && T.cat >= 0 && (T.mode === 'build' || T.reason >= 0); }
  function handBack() {
    const T = G.ticket, L = G.level;
    if (!T || T.state !== 'rest') return;
    if (!ticketReady()) { T.shakeT = 0.4; Sfx.play('bonk'); return; }
    let res;
    if (L.answer === 'accept') res = { correct: false, title: 'Denied a valid order', why: L.why };
    else if (T.mode === 'choice') {
      const okC = T.cat === L.ticket.cat, okR = T.reason === L.ticket.reason;
      res = okC && okR ? { correct: true } : { correct: false, wrongProof: true, title: 'Right call, wrong proof', why: !okR ? 'Correct proof: ' + L.ticket.reasons[L.ticket.reason] : L.why };
    } else {
      const st = G.prop.buildStatus();
      res = T.cat === L.ticket.cat && st.ok ? { correct: true } : { correct: false, wrongProof: true, title: 'Right call, wrong proof', why: L.why };
    }
    T.state = 'out'; T.t = 0;
    Sfx.play('paper');
    setPhase('handback');
    after(0.5, () => { G.ticket = null; truth(res); });
  }
  function truth(res) {
    const L = G.level;
    G.result = res;
    setPhase('proof');
    G.prop.applyTruth(); G.prop.building = false;
    G.pTarget = 'big'; G.locked = false; G.refundT = -1;
    G.proof = { t: 0, chalkT: 0 }; G.proofFade = 1;
    if (res.correct) say([L.defeated], 'sad');
    else say([res.wrongProof && L.smug2 ? L.smug2 : L.smug], 'smug');
  }
  function proofClick() {
    if (!G.proof) return;
    if (G.proof.t < 4.6) { G.proof.t = 4.6; return; }
    const L = G.level, res = G.result;
    setPhase('after');
    if (res.correct) {
      tip(BASE_TIP.deny, 'Sharp-Eyed Clerk Tip! +' + BASE_TIP.deny);
      spawn('confetti', 640, 300, 24);
      pop('SHARP EYES!'); Sfx.play('win');
      G.correctToday++;
      after(1.6, () => leave(true));
    } else {
      pop('OOPS!'); Sfx.play('sad');
      G.citation = { title: res.title, why: res.why, name: L.name, n: G.strikes + 1, t: 0, state: 'drop', pt: 0 };
      Sfx.play('paper');
    }
  }
  function citationClick() {
    const C = G.citation; if (!C) return;
    if (C.state === 'drop') { C.state = 'read'; C.t = Math.max(C.t, 0.9); Sfx.play('paper'); return; }
    if (C.state === 'read') { C.state = 'pin'; C.pt = 0; Sfx.play('whoosh'); }
  }
  function pinned() {
    G.strikes++;
    G.shake = Math.max(G.shake, 3);
    Sfx.play('pin');
    G.citation = null;
    if (G.strikes >= 3) { setPhase('demoted'); openBoard('demoted'); }
    else after(0.5, () => leave(false));
  }
  function leave(slink) {
    if (!G.cust) return;
    setPhase('leave');
    G.cust.slink = !!slink; G.cust.mood = slink ? 'sad' : G.cust.mood;
    if (G.slip) { G.slip.state = 'leave'; G.slip.t = 0; }
    G.pTarget = 'small';
  }
  function dayComplete() {
    G.save.completed[G.day] = true;
    G.save.day = Math.min(3, G.day + 1);
    saveGame();
    setPhase('done');
    G.prop = null;
    openBoard(G.day === 3 ? 'victory' : 'shift');
  }
  function openBoard(kind) { G.board = { kind, t: 0, conf: kind === 'victory' ? 6 : 0 }; Sfx.play(kind === 'demoted' ? 'sad' : kind === 'intro' ? 'slide' : 'chime'); }

  function propEvent(e, d) {
    const s = propToScreen(d.x, d.y);
    switch (e) {
      case 'bonk': spawn('spark', s.x, s.y, 9); G.shake = Math.max(G.shake, 3); Sfx.play('bonk'); break;
      case 'coo': Sfx.play('coo'); break;
      case 'flap': Sfx.play('flap'); spawn('feather', s.x, s.y, 4); break;
      case 'drop': Sfx.play('tap'); spawn('dust', s.x, s.y, 3); break;
      case 'zap': Sfx.play('zap'); spawn('spark', s.x, s.y, 5); break;
      case 'win': Sfx.play('win'); spawn('twinkle', s.x, s.y, 8); break;
      case 'lose': Sfx.play('sad'); break;
      case 'rummage': Sfx.play('rustle'); break;
      case 'tick': Sfx.play('tick'); break;
      case 'chalk': Sfx.play('chalk'); break;
      case 'erase': Sfx.play('chalk'); spawn('puff', s.x, s.y, 3); break;
    }
  }

  /* ========================================================= TUTORIALS == */
  const TUTS = {
    job: { title: 'Welcome to the Pigeon Post!', steps: ['Read the ORDER SLIP. Ask yourself: can this actually be done?', 'Click a stamp to pick it up, then click the slip to SLAM it.', 'ACCEPT: do the job yourself, then ring the bell.', 'DENY: fill out a Violation Ticket proving it’s impossible.'], idea: 'Never accept an impossible order. Never deny a possible one.' },
    cubbies: { title: 'Wooden Cubbies', steps: ['Each cubby has a seat limit. Click a pigeon to seat it in the first cubby with room.', 'Click a cubby to fill it up. Drag a pigeon to put it exactly where you want.', 'Every pigeon seated? Ring the bell to send them!'], idea: 'N birds in k cubbies ⇒ some cubby gets at least ⌈N/k⌉. If that beats the limit, DENY.' },
    ticket: { title: 'Denying an Order', steps: ['Tick the VIOLATION that fits the order.', 'Tick the PROOF: the real mathematical reason, not a silly one.', 'Press the red HAND BACK button.'], idea: 'A correct denial needs the right reason. Sloppy paperwork earns a citation.' },
    mailbag: { title: 'The Mystery Mailbag', steps: ['Guarantee orders: “draw X blind and you’re SURE to get Y.”', 'ACCEPT and the Unlucky Apprentice draws, dodging the goal on purpose.', 'YOU file each draw into its pigeonhole: scarves by color, tags into the row with their partner.', 'If even the worst possible luck completes a pigeonhole, it really is guaranteed.'], idea: 'Worst case: fill every pigeonhole to one short of the goal. The next draw must complete one.' },
    buildbag: { title: 'Breaking a Guarantee', steps: ['To deny a guarantee, show a COUNTEREXAMPLE.', 'Click items in the sorting tray to pull a set that DODGES the goal.', 'The ticket tells you live whether your dodge works.'], idea: 'One counterexample is all it takes to break a “guarantee”.' },
    roof: { title: 'Rooftop Blueprint', steps: ['Drag pigeons onto the blueprint, or click them. Corners snap.', 'The dashed chalk string shows the closest pair.', 'Red means too close. Every pair must be MORE than the limit apart.'], idea: 'Corners are the farthest points of a square. You only get four of them.' },
    buildroof: { title: 'Proving a Roof Is Too Crowded', steps: ['Click two chalk dots to draw a wall. Click a wall to erase it.', 'Make rooms so small that two birds in one room are too close.', 'More birds than rooms? Two must share a room. Proof done!'], idea: 'The rooms are the pigeonholes.' },
    wires: { title: 'Telegraph Wires', steps: ['Click a wire to cycle it: none → Blue (Friends) → Red (Rivals).', 'Badges count each bird’s Blue and Red wires.', 'Three birds joined by one color flash a warning triangle.'], idea: 'One bird’s wires are pigeons, the 2 colors are holes: 5 wires ⇒ 3 match.' },
    friends: { title: 'Friend-Count Orders', steps: ['Blue wires are friendships. Each badge shows a bird’s friend count.', 'Every wire adds 1 to TWO badges at once.', 'So all the counts together always add up to an EVEN number.'], idea: 'Counts 0 to n−1 can’t all appear: the top bird befriends the bird with 0.' }
  };

  // live demos: the real prop (or slip / ticket) driven by a script and a ghost pointer
  const birdPt = (b) => [b.x, b.y - 30 * b.s];
  const edgePt = (o, i, j) => { const A = o.pts[i], B = o.pts[j]; return [A[0] + (B[0] - A[0]) * 0.42, A[1] + (B[1] - A[1]) * 0.42]; };
  const poolPt = (o, id) => { const it = o.pool.find((q) => q.id === id); return [it.x, it.y]; };
  const colPt = (o, v) => { const i = o.colors.indexOf(v); return [o.tray.x + o.colW() * (i + 0.5), o.tray.y + o.tray.h - 70]; };
  const quiet = (p) => { p.onEvent = null; return p; };

  class DemoJob {
    constructor() { this.held = null; this.slamT = 0; this.marks = []; this.ptr = [280, 380]; this.t = 0; this.homes = { accept: [380, 392], denied: [480, 392] }; }
    update(dt) { this.t += dt; if (this.slamT > 0) { this.slamT -= dt; if (this.slamT <= 0) this.held = null; } }
    down(x, y) {
      for (const k of ['accept', 'denied']) { const h = this.homes[k]; if (Math.abs(x - h[0]) < 44 && y > h[1] - 100 && y < h[1] + 4) { this.held = k; return; } }
      if (this.held && Math.abs(x - 170) < 125 && Math.abs(y - 190) < 110) {
        const acc = this.held === 'accept';
        this.marks = [{ text: acc ? 'ACCEPTED' : 'DENIED', col: acc ? PAL.green : PAL.red, x: 0, y: 103, rot: -0.12 }];
        this.slamT = 0.4;
      }
    }
    move() {} up() {}
    draw(c) {
      c.save(); c.translate(170, 190); c.rotate(-0.04); c.scale(0.78, 0.78); drawSlipBody(c, LEVELS[0], this.marks); c.restore();
      for (const k of ['accept', 'denied']) {
        const h = this.homes[k];
        if (this.held === k) {
          const sq = this.slamT > 0 ? Math.min(1, this.slamT / 0.2) : 0;
          drawStampAt(c, k, this.ptr[0], this.ptr[1] - (this.slamT > 0 ? 0 : 30), 0.9 * (1 + 0.18 * sq), 0.9 * (1 - 0.22 * sq));
        } else drawStampAt(c, k, h[0], h[1], 0.8, 0.8);
      }
    }
  }
  class DemoTicket {
    constructor() { this.T = { mode: 'choice', cat: -1, reason: -1, glow: 0 }; this.t = 0; }
    update(dt) { this.t += dt; this.T.glow = Math.max(0, this.T.glow - dt); }
    down(x, y) {
      x -= 20; y -= 10;
      const Ly = ticketLayout();
      Ly.vio.forEach((r, i) => { if (U.inRect(x, y, r)) this.T.cat = i; });
      Ly.pro.forEach((r, i) => { if (U.inRect(x, y, r)) this.T.reason = i; });
      if (U.inCircle(x, y, 444, 168, 46)) this.T.glow = 1.2;
    }
    move() {} up() {}
    draw(c) { c.save(); c.translate(20, 10); drawTicketBody(c, this.T, LEVELS[1], null, null); c.restore(); }
  }
  const DEMOS = {
    job: { make: () => new DemoJob(), steps: [{ p: (o) => [o.homes.accept[0], o.homes.accept[1] - 50] }, { p: () => [170, 200] }, { wait: 1.6 }] },
    cubbies: {
      make: () => quiet(new Props.Cubbies(null, { birds: 5, cubbies: 3, cap: 2 })),
      steps: [{ p: (o) => birdPt(o.birds[0]) }, { p: (o) => birdPt(o.birds[1]) }, { p: (o) => [o.boxes[2].x + 76, o.boxes[2].y + 90] }, { p: (o) => birdPt(o.birds[4]), drag: (o) => [o.boxes[1].x + 76, o.boxes[1].y + 140] }, { wait: 1.6 }]
    },
    ticket: { make: () => new DemoTicket(), steps: [{ p: () => [120, 10 + 112 + 35.3 * 1.5] }, { p: () => [200, 10 + 246 + 46.7 * 1.5] }, { p: () => [464, 178] }, { wait: 1.4 }] },
    mailbag: {
      make: () => { const m = quiet(new Props.Mailbag(null, { mode: 'scarves', draws: ['R', 'B', 'R'], need: 2 })); m.startDrawing(); return m; },
      steps: [0, 1, 2].reduce((a) => a.concat([{ until: (o) => o.cur && o.cur.state === 'hover' }, { p: (o) => colPt(o, o.cur ? o.cur.v : 'R') }]), []).concat([{ wait: 1.8 }])
    },
    buildbag: {
      make: () => { const m = quiet(new Props.Mailbag(null, { mode: 'tags', pairs: 3, draws: [1, 2, 3] })); m.startBuild(); return m; },
      steps: [{ p: (o) => poolPt(o, 't1') }, { p: (o) => poolPt(o, 't2') }, { p: (o) => poolPt(o, 't6') }, { wait: 0.8 }, { p: (o) => poolPt(o, 't6') }, { p: (o) => poolPt(o, 't3') }, { wait: 1.8 }]
    },
    roof: {
      make: () => quiet(new Props.Roof(null, { birds: 4 })),
      steps: [{ p: (o) => birdPt(o.birds[0]), drag: () => [58, 30] }, { p: (o) => birdPt(o.birds[1]) }, { p: (o) => birdPt(o.birds[2]) }, { p: (o) => birdPt(o.birds[3]) }, { wait: 1.8 }]
    },
    buildroof: {
      make: () => { const r = quiet(new Props.Roof(null, { birds: 5 })); r.startBuild(); return r; },
      steps: [{ p: (o) => o.dots[1] }, { p: (o) => o.dots[7] }, { p: (o) => o.dots[3] }, { p: (o) => o.dots[5] }, { wait: 2 }]
    },
    wires: {
      make: () => quiet(new Props.Wires(null, { birds: 5, mode: 'ramsey' })),
      steps: [{ p: (o) => edgePt(o, 0, 1) }, { p: (o) => edgePt(o, 1, 2) }, { p: (o) => edgePt(o, 0, 2) }, { wait: 0.9 }, { p: (o) => edgePt(o, 0, 2) }, { wait: 1.6 }]
    },
    friends: {
      make: () => quiet(new Props.Wires(null, { birds: 4, mode: 'degree' })),
      steps: [{ p: (o) => edgePt(o, 0, 1) }, { p: (o) => edgePt(o, 0, 2) }, { p: (o) => edgePt(o, 0, 3) }, { p: (o) => edgePt(o, 1, 2) }, { wait: 1.8 }]
    }
  };
  function demoDown(o, x, y) { if (o.building) o.buildClick(x, y); else o.down(x, y); }
  function makeRunner(id) { const R = { def: DEMOS[id], obj: DEMOS[id].make(), i: 0, st: 'move', t: 0, gx: 280, gy: 400, fx: 280, fy: 400, tx: 280, ty: 400, press: 0 }; startStep(R); return R; }
  function startStep(R) {
    const s = R.def.steps[R.i]; R.t = 0;
    if (!s) { R.st = 'end'; return; }
    if (s.wait != null) { R.st = 'wait'; return; }
    if (s.until) { R.st = 'until'; return; }
    const p = s.p(R.obj); R.fx = R.gx; R.fy = R.gy; R.tx = p[0]; R.ty = p[1]; R.st = 'move';
  }
  function stepRunner(R, dt) {
    R.obj.update(dt); R.obj.ptr = [R.gx, R.gy];
    R.t += dt; R.press = Math.max(0, R.press - dt * 4);
    const s = R.def.steps[R.i];
    if (R.st === 'move') {
      const k = Math.min(1, R.t / 0.6), e = U.easeInOut(k);
      R.gx = U.lerp(R.fx, R.tx, e); R.gy = U.lerp(R.fy, R.ty, e);
      if (k >= 1) {
        demoDown(R.obj, R.gx, R.gy); R.press = 1;
        if (s.drag) { const q = s.drag(R.obj); R.fx = R.gx; R.fy = R.gy; R.tx = q[0]; R.ty = q[1]; R.st = 'drag'; R.t = 0; }
        else { R.obj.up(R.gx, R.gy); R.st = 'pause'; R.t = 0; }
      }
    } else if (R.st === 'drag') {
      const k = Math.min(1, R.t / 0.7), e = U.easeInOut(k);
      R.gx = U.lerp(R.fx, R.tx, e); R.gy = U.lerp(R.fy, R.ty, e);
      R.obj.move(R.gx, R.gy);
      if (k >= 1) { R.obj.up(R.gx, R.gy); R.st = 'pause'; R.t = 0; }
    } else if (R.st === 'pause') { if (R.t >= 0.45) { R.i++; startStep(R); } }
    else if (R.st === 'wait') { if (R.t >= s.wait) { R.i++; startStep(R); } }
    else if (R.st === 'until') { if (s.until(R.obj) || R.t > 6) { R.i++; startStep(R); } }
    else if (R.st === 'end') { if (R.t >= 0.2) { R.obj = R.def.make(); R.i = 0; startStep(R); } }
  }
  function queueTuts(ids, force) {
    ids.forEach((id) => { if ((force || !G.save.seen[id]) && !G.tutQueue.some((q) => q.id === id) && !(G.tut && G.tut.id === id)) G.tutQueue.push({ id, force }); });
    if (!G.tut) showNextTut();
  }
  function showNextTut() {
    const q = G.tutQueue.shift(); if (!q) { G.tut = null; return; }
    G.tut = { id: q.id, t: 0, run: makeRunner(q.id), page: TUT_ORDER.indexOf(q.id) + 1 };
    G.save.seen[q.id] = true; saveGame();
    Sfx.play('paper');
  }
  function closeTut() { if (!G.tut) return; Sfx.play('clack'); G.tut = null; showNextTut(); }
  function openTut(id) { if (!TUTS[id]) return; G.tutQueue = G.tutQueue.filter((q) => q.id !== id); G.tutQueue.unshift({ id, force: true }); G.tut = null; showNextTut(); }

  /* ======================================================= INPUT (HITS) == */
  function hit(o) { G.hitsNext.push(o); return o; }
  function hitTest(o, x, y) {
    if (o.all) return true;
    if (o.test) return o.test(x, y);
    if (o.r != null) return U.inCircle(x, y, o.cx, o.cy, o.r);
    return U.inRect(x, y, o);
  }
  function topHit(list, x, y) { for (let i = list.length - 1; i >= 0; i--) if (hitTest(list[i], x, y)) return list[i]; return null; }
  function toStage(e) { const r = canvas.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width * W, y: (e.clientY - r.top) / r.height * H }; }

  function onDown(e) {
    Sfx.unlock();
    const p = toStage(e); G.mouse = p;
    if (e.button === 2) { if (G.held) putDown(); return; }
    const h = topHit(G.hits, p.x, p.y);
    G.active = h;
    if (h && h.down) h.down(p.x, p.y, e);
    try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
  }
  function onMove(e) {
    const p = toStage(e); G.mouse = p;
    if (G.active && G.active.move) G.active.move(p.x, p.y);
  }
  function onUp(e) {
    const p = toStage(e); G.mouse = p;
    const a = G.active; G.active = null;
    if (a && a.up) a.up(p.x, p.y);
  }
  function onKey(e) {
    Sfx.unlock();
    const k = e.key;
    if (k === 'm' || k === 'M') { Sfx.toggleMute(); }
    else if (k === 'l' || k === 'L') { if (!G.board && !G.tut) { if (G.ledger) G.ledger = null; else openLedger(); } }
    else if (k === 'g' || k === 'G') { G.guides = !G.guides; }
    else if (k === 'Escape') { if (G.ledger) G.ledger = null; else if (G.held) putDown(); }
    else if (k === 'Enter' || k === ' ') { if (G.tut) { closeTut(); e.preventDefault(); } }
  }
  function openLedger() { G.ledger = { t: 0 }; Sfx.play('paper'); }

  /* ============================================================ UPDATE == */
  function update(dt) {
    G.time += dt;
    if (G.ledger) G.ledger.t += dt;
    G.ledgerWiggle = Math.max(0, G.ledgerWiggle - dt * 2);
    if (G.tut) { G.tut.t += dt; stepRunner(G.tut.run, dt); }
    const paused = !!G.ledger || !!G.tut;
    if (!paused) updateWorld(dt);
  }
  function updateWorld(dt) {
    G.t += dt; G.phaseT += dt;
    for (let i = 0; i < G.timers.length; i++) { const tm = G.timers[i]; tm.t -= dt; }
    const due = G.timers.filter((tm) => tm.t <= 0); G.timers = G.timers.filter((tm) => tm.t > 0);
    due.forEach((tm) => tm.fn());

    // clouds and dust
    G.clouds.forEach((c) => { c.x += c.v * dt; if (c.x > 990) { c.x = 290; c.y = U.rand(70, 190); } });
    const sway = 14 * Math.sin(0.25 * G.t);
    G.dust.forEach((d) => {
      d.y -= d.vy * dt; d.x += 6 * Math.sin(0.6 * G.t + d.ph) * dt;
      if (d.y < 50) { d.y = 720; d.x = U.rand(260, 1060); }
    });
    G.sway = sway;

    // title sill pigeon
    const sp = G.sill;
    sp.b.update(dt); sp.next -= dt;
    if (sp.next <= 0) { sp.next = U.rand(3, 6); if (!sp.b.hop) sp.b.hopTo(800, 332, 0.42, 16); }

    updateCustomer(dt);
    updateSpeech(dt);

    // slip
    const S = G.slip;
    if (S) {
      S.t += dt;
      if (S.state === 'arrive' && S.t >= 0.7) { S.state = 'rest'; S.t = 0; G.shake = Math.max(G.shake, 1.5); Sfx.play('paper'); }
      if (S.state === 'leave' && S.t >= 0.55) G.slip = null;
      S.zoom = U.approach(S.zoom, S.zoomT, 10, dt);
    }
    // held stamp slam
    if (G.held && G.held.slam) {
      const sl = G.held.slam; sl.t += dt;
      if (!sl.hit && sl.t >= 0.07) impact();
      if (sl.t >= 0.72) G.held = null;
    }
    // prop
    if (G.prop) {
      G.prop.update(dt);
      const T = PXF[G.pTarget];
      G.pxf.x = U.approach(G.pxf.x, T.x, 6, dt); G.pxf.y = U.approach(G.pxf.y, T.y, 6, dt); G.pxf.s = U.approach(G.pxf.s, T.s, 6, dt);
    }
    G.lockA = G.locked ? 1 : Math.max(0, G.lockA - dt / 0.35);
    if (G.refundT >= 0) G.refundT += dt;
    G.bellRing = Math.max(0, G.bellRing - dt / 1.2);
    G.bellDip = Math.max(0, G.bellDip - dt / 0.25);
    if (G.ticket) { G.ticket.t += dt; G.ticket.shakeT = Math.max(0, G.ticket.shakeT - dt); if (G.ticket.state === 'in' && G.ticket.t >= 0.45) G.ticket.state = 'rest'; }
    if (G.citation) {
      const C = G.citation; C.t += dt;
      if (C.state === 'pin') { C.pt += dt; if (C.pt >= 0.6) pinned(); }
    }
    if (G.board) {
      G.board.t += dt;
      if (G.board.kind === 'victory' && G.board.conf > 0) { G.board.conf -= dt; if (Math.random() < dt * 30) spawn('confetti', U.rand(260, 1020), U.rand(60, 120), 1); }
    }
    // phases
    const c = G.cust;
    switch (G.phase) {
      case 'walkin': c.x += 300 * dt; if (c.x >= 560) { c.x = 560; arrive(); } break;
      case 'stamped': if (G.phaseT >= 0.72) decide(); break;
      case 'drawing':
        if (G.prop.lost && !G.lostHandled) {
          G.lostHandled = true; G.shake = Math.max(G.shake, 4);
          after(1.5, () => truth({ correct: false, title: 'Signed a false guarantee', why: G.level.why }));
        }
        break;
      case 'proof':
        G.proof.t += dt; G.proof.chalkT -= dt;
        if (G.proof.t < 4.6 && G.proof.chalkT <= 0) { G.proof.chalkT = 0.55; Sfx.play('chalk'); }
        break;
      case 'leave':
        G.proofFade = Math.max(0, G.proofFade - dt / 0.4);
        c.x += (c.slink ? 170 : 290) * dt;
        if (c.x > 1030) { G.cust = null; G.custIdx++; nextCustomer(); }
        break;
    }
    // flyers, coins, effects
    G.flyers.forEach((f) => { f.t += dt; f.ph += dt; });
    G.flyers = G.flyers.filter((f) => f.t < f.d);
    G.coinsFly.forEach((cf) => {
      const before = cf.t; cf.t += dt; cf.spin += dt * 12;
      if (before < 0.8 && cf.t >= 0.8) { G.coinsShown++; spawn('twinkle', 1155, 600, 2); Sfx.play('coin'); }
    });
    G.coinsFly = G.coinsFly.filter((cf) => cf.t < 0.8);
    updateParts(dt);
    G.texts.forEach((t) => (t.t += dt)); G.texts = G.texts.filter((t) => t.t < 2);
    G.pops.forEach((p) => (p.t += dt)); G.pops = G.pops.filter((p) => p.t < 1.5);
    G.shake = Math.max(0, G.shake - 32 * dt);
  }

  /* ========================================================== LAYERS == */
  function mkCanvas(w, h) { const c = document.createElement('canvas'); c.width = Math.round(w * RS); c.height = Math.round(h * RS); return c; }
  function buildLayers() {
    const g0 = Art.guides; Art.guides = false;
    // sky
    const sky = mkCanvas(W, 390), s = sky.getContext('2d'); s.scale(RS, RS);
    const gr = s.createLinearGradient(0, 30, 0, 360);
    gr.addColorStop(0, '#9cc7d6'); gr.addColorStop(1, '#f2e2b8');
    s.fillStyle = gr; s.fillRect(0, 0, W, 390);
    Sketch.glow(s, 790, 120, 240, '255,236,180', 0.55);
    // wall (+ corkboard)
    const wall = mkCanvas(W, 390), w = wall.getContext('2d'); w.scale(RS, RS);
    Art.draw(w, 'layer_room_wall', 0, 0); Art.recordStatic('layer_room_wall', 0, 0, 1280, 390);
    Art.draw(w, 'wall_corkboard', 165, 130); Art.recordStatic('wall_corkboard', 165, 130, 185, 178);
    // counter
    const counter = mkCanvas(W, 362), k = counter.getContext('2d'); k.scale(RS, RS);
    Art.draw(k, 'layer_counter', 0, 0); Art.recordStatic('layer_counter', 0, 358, 1280, 362);
    layers = { ver: Art.version, rs: RS, fonts: fontsVer, force: Art.force, sky, wall, counter };
    Art.guides = g0;
  }
  function buildVignette() {
    vignette = document.createElement('canvas'); vignette.width = 640; vignette.height = 360;
    const v = vignette.getContext('2d');
    const g = v.createRadialGradient(320, 170, 110, 320, 180, 420);
    g.addColorStop(0, '#ffffff'); g.addColorStop(0.55, 'rgb(238,226,212)'); g.addColorStop(1, 'rgb(92,60,40)');
    v.fillStyle = g; v.fillRect(0, 0, 640, 360);
  }

  /* ========================================================== DRAWING == */
  function drawButton(id, x, y, w, h, label, color, onClick, o) {
    o = o || {};
    const hov = G.hoverId === id && !o.disabled;
    const dy = hov ? -3 : 0;
    Sketch.rrect(ctx, x, y + dy, w, h, 12, o.disabled ? BTN.off : color);
    if (hov) Sketch.rrect(ctx, x, y + dy, w, h, 12, 'rgba(255,255,255,0.12)');
    Sketch.text(ctx, label, x + w / 2, y + dy + h / 2 + (o.size || 26) * 0.34, { size: o.size || 26, font: 'disp', align: 'center', color: '#fff6e4', maxW: w - 20 });
    hit({ id, x, y, w, h, cursor: o.disabled ? 'default' : 'pointer', down() { if (o.disabled) return; Sfx.play('clack'); onClick(); } });
  }
  // A button the artist can draw: their PNG if it exists (hover lifts it 3 px), else the plain flat button.
  function drawArtButton(key, id, x, y, w, h, label, color, onClick, o) {
    if (!Art.has(key)) { drawButton(id, x, y, w, h, label, color, onClick, o); Art.record(ctx, key, x, y, w, h); return; }
    const hov = G.hoverId === id;
    Art.draw(ctx, key, x, y - (hov ? 3 : 0), w, h);
    hit({ id, x, y, w, h, cursor: 'pointer', down() { Sfx.play('clack'); onClick(); } });
  }
  function drawStampAt(c, which, ax, ay, sx, sy) {
    c.save(); c.translate(ax, ay); c.scale(sx, sy);
    Art.draw(c, which === 'accept' ? 'stamp_accept' : 'stamp_denied', -52, -120);
    c.restore();
  }
  function drawInk(c, m) {
    c.save(); c.translate(m.x, m.y); c.rotate(m.rot); c.globalAlpha *= 0.88;
    const w = Sketch.measure(c, m.text, 30, 'disp') + 28;
    Sketch.rrect(c, -w / 2, -22, w, 44, 8, null, m.col, 6.5);
    Sketch.text(c, m.text, 0, 11, { size: 30, font: 'disp', align: 'center', color: m.col });
    c.restore();
  }
  function drawSlipBody(c, L, marks) {
    Art.draw(c, 'paper_slip', -160, -140);
    Sketch.text(c, 'No. ' + String(L.id).padStart(3, '0'), 140, -104, { size: 18, align: 'right', color: PAL.ink });
    Sketch.text(c, 'From: ' + L.name, -112, -72, { size: 22, color: PAL.ink, maxW: 262 });
    const lines = L.slip.slice(0, 4);
    let size = 22; lines.forEach((s) => { size = Math.min(size, Sketch.fitSize(c, '• ' + s, 22, 'body', 262)); });
    lines.forEach((s, i) => Sketch.text(c, '• ' + s, -112, -38 + i * 30, { size, color: PAL.ink }));
    Sketch.text(c, L.note, -112, -38 + lines.length * 30 + 14, { size: 19, color: PAL.terracotta, maxW: 262 });
    (marks || []).forEach((m) => drawInk(c, m));
  }
  function drawSlip() {
    const X = slipXf(); if (!X) return;
    Sketch.shadow(ctx, X.x + 8, X.y + 18, 170 * X.s, 120 * X.s, 0.28);
    ctx.save(); ctx.translate(X.x, X.y); ctx.rotate(X.r); ctx.scale(X.s, X.s);
    drawSlipBody(ctx, G.level, G.slip.marks);
    ctx.restore();
    if (G.slip.state === 'rest' && G.scene === 'play') {
      hit({ id: 'slip', test: (x, y) => { const l = slipLocal(x, y); return l && Math.abs(l.x) <= 160 && Math.abs(l.y) <= 140; },
        cursor: () => (G.held ? 'none' : 'pointer'),
        down(x, y) {
          if (G.held) { if (slipReady()) slam(x, y); return; }
          G.slip.zoomT = G.slip.zoomT ? 0 : 1; Sfx.play('paper');
        } });
    }
  }
  function drawStamps(title) {
    const ready = !title && slipReady() && !G.held;
    for (const which of ['accept', 'denied']) {
      const home = which === 'accept' ? [500, 654] : [632, 654];
      if (G.held && G.held.which === which) continue;
      const hov = !title && G.hoverId === 'stamp_' + which;
      Sketch.shadow(ctx, home[0], home[1] - 2, 58, 14, 0.38);
      if (ready) Sketch.glow(ctx, home[0], home[1] - 60, 70, '246,213,127', 0.38 + 0.2 * Math.sin(G.time * 5));
      drawStampAt(ctx, which, home[0], home[1] - (hov ? 8 : 0), 1, 1);
      if (!title) hit({ id: 'stamp_' + which, x: home[0] - 52, y: home[1] - 122, w: 104, h: 122, cursor: 'pointer', down() { pickStamp(which); } });
    }
  }
  function drawHeldStamp() {
    const Hd = G.held; if (!Hd) return;
    const m = G.mouse;
    let ax, ay, sx = 1.14, sy = 1.14;
    if (Hd.slam) {
      const S = Hd.slam, t = S.t, home = Hd.which === 'accept' ? [500, 654] : [632, 654];
      if (t < 0.07) { ax = S.x; ay = U.lerp(S.from, S.y, t / 0.07); }
      else if (t < 0.2) { const k = (t - 0.07) / 0.13; ax = S.x; ay = S.y; sx = 1.14 * U.lerp(1.18, 1, k); sy = 1.14 * U.lerp(0.78, 1, k); }
      else if (t < 0.35) { const k = (t - 0.2) / 0.15; ax = S.x; ay = S.y - 50 * U.easeOutCubic(k); }
      else { const k = U.easeInOut(Math.min(1, (t - 0.35) / 0.37)); ax = U.lerp(S.x, home[0], k); ay = U.lerp(S.y - 50, home[1], k); sx = sy = U.lerp(1.14, 1, k); }
    } else {
      const overSlip = G.hoverId === 'slip';
      ax = m.x; ay = m.y - (overSlip ? 24 : 40);
    }
    Sketch.shadow(ctx, ax, Hd.slam ? ay : m.y, 60, 16, 0.3);
    drawStampAt(ctx, Hd.which, ax, ay, sx, sy);
  }
  function drawProp() {
    const P = G.prop; if (!P) return;
    const X = G.pxf, zoom = U.clamp((X.s - 0.66) / (1.1 - 0.66), 0, 1);
    if (zoom > 0.01) Sketch.rrect(ctx, X.x - 12, X.y - 12, 560 * X.s + 24, 420 * X.s + 24, 16, 'rgba(34,52,42,' + (0.55 * zoom) + ')');
    ctx.save(); ctx.translate(X.x, X.y); ctx.scale(X.s, X.s);
    P.draw(ctx);
    const showProof = G.proof && (G.phase === 'proof' || G.phase === 'after' || G.phase === 'leave');
    if (showProof && G.proofFade > 0) {
      ctx.save(); ctx.globalAlpha *= G.proofFade;
      Sketch.rrect(ctx, 0, 0, 560, 420, 10, 'rgba(16,24,20,' + (P.washAlpha() * Math.min(1, G.proof.t * 2)) + ')');
      P.chalk(ctx, Math.min(1, G.proof.t / 4.6));
      ctx.restore();
    }
    if (G.lockA > 0) {
      ctx.save(); ctx.globalAlpha *= G.lockA;
      Sketch.rrect(ctx, 0, 0, 560, 420, 10, 'rgba(0,0,0,0.38)');
      Sketch.rrect(ctx, 150, 160, 260, 100, 14, PAL.cream);
      Sketch.text(ctx, 'LOCKED', 280, 206, { size: 38, font: 'disp', align: 'center', color: PAL.ink });
      Sketch.text(ctx, 'stamp ACCEPT to open', 280, 240, { size: 22, align: 'center', color: PAL.ink });
      ctx.restore();
    }
    ctx.restore();
    const live = !P.dispatched && ((G.phase === 'work' || G.phase === 'drawing') || (G.phase === 'ticket' && P.building));
    if (live) {
      hit({ id: 'prop', x: X.x, y: X.y, w: 560 * X.s, h: 420 * X.s,
        cursor: () => { const p = screenToProp(G.mouse.x, G.mouse.y); return P.hover(p.x, p.y) || 'default'; },
        down(x, y) { const p = screenToProp(x, y); if (P.building) P.buildClick(p.x, p.y); else P.down(p.x, p.y); },
        move(x, y) { const p = screenToProp(x, y); P.move(p.x, p.y); },
        up(x, y) { const p = screenToProp(x, y); P.up(p.x, p.y); } });
    }
    if (G.phase === 'proof') {
      const cx = X.x + 280 * X.s, cy = X.y + 420 * X.s + 24;
      const txt = G.proof.t < 4.6 ? 'chalking the proof… (click to skip)' : 'click to continue ▸';
      const w = Sketch.measure(ctx, txt, 20, 'body') + 32;
      Sketch.rrect(ctx, cx - w / 2, cy - 18, w, 36, 10, '#33403f');
      Sketch.text(ctx, txt, cx, cy + 7, { size: 20, align: 'center', color: PAL.chalkYellow });
    }
  }
  function drawBell(play) {
    const ready = play && bellReady();
    const dip = 3 * Math.sin(Math.PI * Math.min(1, G.bellDip));
    const wob = ready ? Math.sin(G.time * 7) * 0.07 : 0;
    Sketch.shadow(ctx, 1180, 500, 70, 12, 0.35);
    if (ready) Sketch.glow(ctx, 1180, 450, 100, '246,213,127', 0.5 + 0.15 * Math.sin(G.time * 5));
    ctx.save(); ctx.translate(1180, 504); ctx.rotate(wob); ctx.translate(-64, -116 + dip);
    Art.draw(ctx, 'prop_bell', 0, 0);
    ctx.restore();
    if (G.bellRing > 0) {
      for (let i = 0; i < 3; i++) {
        const r = 40 + i * 18 + (1 - G.bellRing) * 30;
        ctx.save(); ctx.globalAlpha = G.bellRing * (1 - i * 0.25);
        ctx.beginPath(); ctx.arc(1180, 440, r, -Math.PI * 0.85, -Math.PI * 0.15);
        ctx.strokeStyle = PAL.sun; ctx.lineWidth = 3; ctx.stroke(); ctx.restore();
      }
    }
    if (ready) {
      Sketch.rrect(ctx, 1132, 358, 96, 28, 9, '#33403f');
      Sketch.text(ctx, 'ring me!', 1180, 378, { size: 19, font: 'disp', align: 'center', color: PAL.chalkYellow });
    }
    if (play) hit({ id: 'bell', cx: 1180, cy: 460, r: 62, cursor: 'pointer', down() { if (G.phase === 'work' || G.phase === 'drawing') ringBell(); else { G.bellDip = 1; Sfx.play('ding'); } } });
  }
  function drawRefund() {
    if (G.phase !== 'work' || G.refundT < 2.4) return;
    const k = U.easeOutCubic(Math.min(1, (G.refundT - 2.4) / 0.4));
    const x = 1110 + 230 * (1 - k);
    Sketch.text(ctx, 'can’t finish it?', x + 70, 514, { size: 17, align: 'center', color: PAL.cream });
    drawButton('refund', x, 520, 140, 46, 'REFUND', BTN.refund, refund);
  }
  function drawJar() {
    const n = Math.min(G.coinsShown, 44);
    for (let i = 0; i < n; i++) {
      const row = Math.floor(i / 4), col = i % 4;
      drawCoin(1155 - 33 + col * 22 + (row % 2 ? 11 : 0), 704 - row * 9, 0.5 + i * 0.7, 0.95);
    }
    Sketch.shadow(ctx, 1155, 716, 66, 10, 0.3);
    Art.draw(ctx, 'prop_tipjar', 1097, 590);
    Sketch.text(ctx, String(G.coinsShown), 1155, 678, { size: 24, font: 'disp', align: 'center', color: PAL.ink });
  }
  function ticketLayout() {
    const vio = [], pro = [];
    for (let i = 0; i < 3; i++) vio.push({ x: 22, y: 112 + i * 106 / 3, w: 348, h: 106 / 3 });
    for (let i = 0; i < 3; i++) pro.push({ x: 22, y: 246 + i * 140 / 3, w: 478, h: 140 / 3 });
    return { vio, pro };
  }
  function drawTicketBody(c, T, L, hov, status) {
    Art.draw(c, 'paper_ticket', 0, 0);
    Sketch.text(c, 'Re: ' + L.name + ' — ' + L.summary, 22, 86, { size: 19, color: PAL.ink, maxW: 476 });
    const Ly = ticketLayout();
    L.ticket.cats.forEach((ck, i) => {
      const r = Ly.vio[i], sel = T.cat === i, h = hov === 'v' + i;
      if (sel || h) Sketch.rrect(c, r.x, r.y + 2, r.w, r.h - 4, 6, sel ? 'rgba(214,166,72,0.45)' : 'rgba(214,166,72,0.22)');
      Sketch.rrect(c, r.x + 6, r.y + 8, 20, 20, 4, PAL.paper, true, 2.5);
      if (sel) Sketch.tick(c, r.x + 16, r.y + 18, 18, PAL.red, 3.5);
      const nm = CATS[ck].name;
      Sketch.text(c, nm, r.x + 34, r.y + 25, { size: 19, color: PAL.ink });
      const nw = Sketch.measure(c, nm, 19, 'body');
      Sketch.text(c, CATS[ck].sub, r.x + 42 + nw, r.y + 25, { size: 15, color: '#8a7b6c', maxW: r.w - nw - 48 });
    });
    if (T.mode === 'choice') {
      L.ticket.reasons.forEach((rs, i) => {
        const r = Ly.pro[i], sel = T.reason === i, h = hov === 'p' + i;
        if (sel || h) Sketch.rrect(c, r.x, r.y + 2, r.w, r.h - 4, 6, sel ? 'rgba(214,166,72,0.45)' : 'rgba(214,166,72,0.22)');
        Sketch.rrect(c, r.x + 6, r.y + 13, 20, 20, 4, PAL.paper, true, 2.5);
        if (sel) Sketch.tick(c, r.x + 16, r.y + 23, 18, PAL.red, 3.5);
        let lines = Sketch.wrap(c, rs, 432, 16, 'body');
        let size = 16;
        if (lines.length > 2) { size = 14; lines = Sketch.wrap(c, rs, 432, 14, 'body').slice(0, 2); }
        lines.forEach((l, j) => Sketch.text(c, l, r.x + 34, r.y + (lines.length === 1 ? 28 : 20 + j * 18), { size, color: PAL.ink }));
      });
    } else {
      c.save(); c.setLineDash([7, 5]); Sketch.rrect(c, 22, 246, 478, 140, 10, 'rgba(255,255,255,0.35)', 'rgba(46,33,27,0.5)', 3); c.restore();
      Sketch.text(c, 'Build your proof on the ' + (L.prop === 'roof' ? 'blueprint' : 'sorting tray') + ' →', 40, 280, { size: 22, font: 'disp', color: PAL.terracotta, maxW: 444 });
      const st = status || { ok: false, text: '', how: '' };
      Sketch.wrap(c, st.how, 444, 16, 'body').slice(0, 2).forEach((l, j) => Sketch.text(c, l, 40, 306 + j * 19, { size: 16, color: '#6d5f52' }));
      Sketch.wrap(c, st.text, 444, 18, 'body').slice(0, 2).forEach((l, j) => Sketch.text(c, l, 40, 354 + j * 21, { size: 18, color: st.ok ? PAL.green : PAL.red, font: 'body' }));
    }
    const ready = T.cat >= 0 && (T.mode === 'build' || T.reason >= 0);
    const sx = T.shakeT ? Math.sin(G.time * 70) * 6 * Math.min(1, T.shakeT * 3) : 0;
    if (ready || T.glow > 0) Sketch.glow(c, 444 + sx, 168, 80, '246,213,127', 0.55 + 0.15 * Math.sin(G.time * 6));
    Sketch.circle(c, 444 + sx, 168, 46, ready ? '#b3312b' : '#c9b8a6');
    Sketch.text(c, 'HAND', 444 + sx, 164, { size: 21, font: 'disp', align: 'center', color: '#fff6e4' });
    Sketch.text(c, 'BACK', 444 + sx, 186, { size: 21, font: 'disp', align: 'center', color: '#fff6e4' });
    if (!ready) Sketch.text(c, 'tick one of each', 444, 232, { size: 15, align: 'center', color: '#8a7b6c' });
  }
  function drawTicket() {
    const T = G.ticket; if (!T) return;
    const L = G.level;
    let y = 300, s = 1, a = 1;
    if (T.state === 'in') y = U.lerp(740, 300, U.easeOutBack(Math.min(1, T.t / 0.45)));
    if (T.state === 'out') { const k = Math.min(1, T.t / 0.5); s = 1 - 0.4 * k; a = 1 - k; }
    const hv = G.hoverId && G.hoverId.indexOf('tk_') === 0 ? G.hoverId.slice(3) : null;
    ctx.save(); ctx.globalAlpha = a;
    ctx.translate(T.x + 260, y + 200); ctx.scale(s, s); ctx.translate(-260, -200);
    drawTicketBody(ctx, T, L, hv, T.mode === 'build' ? G.prop.buildStatus() : null);
    ctx.restore();
    if (T.state !== 'rest') return;
    const Ly = ticketLayout();
    Ly.vio.forEach((r, i) => hit({ id: 'tk_v' + i, x: T.x + r.x, y: y + r.y, w: r.w, h: r.h, cursor: 'pointer', down() { T.cat = T.cat === i ? -1 : i; Sfx.play('tick'); } }));
    if (T.mode === 'choice') Ly.pro.forEach((r, i) => hit({ id: 'tk_p' + i, x: T.x + r.x, y: y + r.y, w: r.w, h: r.h, cursor: 'pointer', down() { T.reason = T.reason === i ? -1 : i; Sfx.play('tick'); } }));
    hit({ id: 'tk_hb', cx: T.x + 444, cy: y + 168, r: 46, cursor: 'pointer', down() { handBack(); } });
  }
  function drawCitationCard(c, C) {
    Art.draw(c, 'paper_citation', -205, -132);
    Sketch.text(c, C.title, 0, -56, { size: 28, font: 'disp', align: 'center', color: PAL.red, maxW: 370 });
    Sketch.wrap(c, C.why, 350, 18, 'body').slice(0, 4).forEach((l, i) => Sketch.text(c, l, 0, -22 + i * 23, { size: 18, align: 'center', color: PAL.ink }));
    Sketch.text(c, 'Customer: ' + C.name, -180, 96, { size: 17, color: PAL.ink, maxW: 200 });
    Sketch.text(c, 'STRIKE ' + C.n + ' OF 3', 180, 98, { size: 22, font: 'disp', align: 'right', color: PAL.red });
  }
  function drawCitation() {
    const C = G.citation; if (!C) return;
    let x = 330, y = 300, s = 1, r = -0.03;
    if (C.state === 'drop' || C.state === 'read') { const k = Math.min(1, C.t / 0.9); y = U.lerp(-180, 300, U.easeOutBack(k)); r = C.state === 'read' ? 0 : -0.03; }
    if (C.state === 'pin') {
      const k = U.easeInOut(Math.min(1, C.pt / 0.6)), i = Math.min(2, G.strikes);
      x = U.lerp(330, 205 + 53 * i, k); y = U.lerp(300, 238, k); s = U.lerp(1, 0.13, k); r = U.lerp(0, PIN_ROT[i], k);
    }
    Sketch.shadow(ctx, x + 10, y + 24, 230 * s, 150 * s, 0.3);
    ctx.save(); ctx.translate(x, y); ctx.rotate(r); ctx.scale(s, s);
    drawCitationCard(ctx, C);
    ctx.restore();
    if (C.state !== 'pin') {
      const txt = C.state === 'drop' ? 'click to read' : 'click again to pin it ▸';
      const w = Sketch.measure(ctx, txt, 19, 'body') + 30;
      Sketch.rrect(ctx, 330 - w / 2, 446, w, 34, 10, '#33403f');
      Sketch.text(ctx, txt, 330, 469, { size: 19, align: 'center', color: PAL.chalkYellow });
      hit({ id: 'citation', all: true, cursor: 'pointer', down() { citationClick(); } });
    }
  }
  function drawPins() {
    for (let i = 0; i < Math.min(3, G.strikes); i++) {
      ctx.save(); ctx.translate(205 + 53 * i, 238); ctx.rotate(PIN_ROT[i]);
      if (Art.has('paper_citation')) Art.draw(ctx, 'paper_citation', -27, -17.5, 54, 35);
      else {
        Sketch.rrect(ctx, -27, -17.5, 54, 35, 4, PAL.pink);
        Sketch.text(ctx, '✗', 0, 9, { size: 24, font: 'disp', align: 'center', color: PAL.red });
        Art.record(ctx, 'paper_citation', -27, -17.5, 54, 35);
      }
      ctx.restore();
    }
  }
  function drawHUD(play) {
    const hasLedger = Art.has('wall_ledger');
    if (play) {
      const x = hasLedger ? 940 : 1086;
      Sketch.rrect(ctx, x, 22, 170, 34, 10, 'rgba(47,63,55,0.9)');
      Sketch.text(ctx, 'DAY ' + (G.day + 1) + ' of 4 · ' + Math.min(3, G.custIdx + 1) + '/3', x + 85, 46, { size: 20, font: 'disp', align: 'center', color: PAL.cream, maxW: 156 });
    }
    if (hasLedger) {
      const hov = G.hoverId === 'ledgerbtn';
      if (hov && G.ledgerWiggle <= 0) G.ledgerWiggle = 1;
      const rot = Math.sin(G.time * 1.3) * 0.03 + Math.sin(G.time * 22) * 0.07 * G.ledgerWiggle;
      ctx.save(); ctx.translate(1160, 30); ctx.rotate(rot); Art.draw(ctx, 'wall_ledger', -56, 0); ctx.restore();
      hit({ id: 'ledgerbtn', x: 1104, y: 38, w: 112, h: 104, cursor: 'pointer', down() { if (!G.board) { Sfx.play('clack'); openLedger(); } } });
    } else {
      drawButton('ledgerbtn', 1086, 64, 170, 34, 'Ledger (L)', BTN.sec, () => { if (!G.board) openLedger(); }, { size: 20 });
    }
  }
  function drawTitleFront() {
    if (!Art.has('title_sign')) {
      ctx.save();
      ctx.font = Sketch.font(86, 'disp'); ctx.textAlign = 'center'; ctx.lineJoin = 'round';
      ctx.lineWidth = 10; ctx.strokeStyle = 'rgba(46,33,27,0.75)'; ctx.strokeText('Pigeon, Please!', 640, 196);
      ctx.fillStyle = PAL.cream; ctx.fillText('Pigeon, Please!', 640, 196);
      ctx.font = Sketch.font(26, 'body'); ctx.lineWidth = 6; ctx.strokeText('a Pigeonhole Principle post office', 640, 240);
      ctx.fillStyle = PAL.sun; ctx.fillText('a Pigeonhole Principle post office', 640, 240);
      ctx.restore();
    }
    const b = G.sill.b;
    b.draw(ctx);
    hit({ id: 'sillpigeon', x: 750, y: 240, w: 100, h: 100, cursor: 'pointer', down() { b.coo = 1; if (!b.hop) b.hopTo(800, 332, 0.4, 24); Sfx.play('coo'); Sfx.play('flap'); spawn('feather', 800, 300, 3); } });
  }
  function drawTitleDesk() {
    drawStamps(true);
    drawBell(false);
    drawJar();
    const any = G.save.completed.some(Boolean);
    const start = () => { const d = G.save.completed.findIndex((c) => !c); startDay(d < 0 ? 0 : d); };
    drawArtButton(any ? 'ui_btn_continue' : 'ui_btn_start', 'start', 490, 404, 300, 84, any ? 'CONTINUE' : 'START', BTN.def, start, { size: 44 });
    drawArtButton('ui_btn_pickday', 'pickday', 515, 500, 250, 64, 'PICK A DAY', BTN.sec, () => openLedger(), { size: 30 });
    Sketch.text(ctx, 'Click a stamp, slam the slip, prove it in chalk. · M mutes · G art guides', 22, 706, { size: 17, color: PAL.cream });
  }
  function drawFlyers() {
    for (const f of G.flyers) {
      if (f.t < 0) continue;
      const k = Math.min(1, f.t / f.d), e = U.easeInOut(k);
      const x = U.lerp(f.x0, f.x1, e), y = U.lerp(f.y0, f.y1, e) - Math.sin(Math.PI * k) * 60;
      const s = U.lerp(f.s0, 0.18, e);
      ctx.save(); ctx.globalAlpha = k > 0.8 ? (1 - k) / 0.2 : 1;
      Pigeon.paint(ctx, x, y, { s, flip: f.flip, t: f.ph, flying: true });
      ctx.restore();
    }
  }
  function drawCoinsFly() {
    for (const cf of G.coinsFly) {
      if (cf.t < 0) continue;
      const k = Math.min(1, cf.t / 0.8), a = 1 - k;
      const x = a * a * cf.x0 + 2 * a * k * cf.cx + k * k * 1155, y = a * a * cf.y0 + 2 * a * k * cf.cy + k * k * 600;
      drawCoin(x, y, cf.spin, 1);
    }
  }
  function drawTextsPops() {
    for (const t of G.texts) {
      const k = t.t / 2;
      ctx.save(); ctx.globalAlpha = k > 0.6 ? (1 - k) / 0.4 : 1;
      ctx.font = Sketch.font(30, 'disp'); ctx.textAlign = 'center'; ctx.lineJoin = 'round';
      ctx.lineWidth = 6; ctx.strokeStyle = 'rgba(46,33,27,0.75)'; ctx.strokeText(t.text, 640, 110 - 30 * k);
      ctx.fillStyle = PAL.sun; ctx.fillText(t.text, 640, 110 - 30 * k);
      ctx.restore();
    }
    for (const p of G.pops) {
      const sc = p.t < 0.18 ? U.lerp(1.8, 1, U.easeOutCubic(p.t / 0.18)) : 1;
      const a = p.t < 1 ? 1 : Math.max(0, 1 - (p.t - 1) / 0.5);
      ctx.save(); ctx.globalAlpha = a; ctx.translate(640, 238); ctx.rotate(-0.08); ctx.scale(sc, sc);
      ctx.font = Sketch.font(70, 'disp'); ctx.textAlign = 'center'; ctx.lineJoin = 'round';
      ctx.lineWidth = 10; ctx.strokeStyle = 'rgba(46,33,27,0.75)'; ctx.strokeText(p.text, 0, 24);
      ctx.fillStyle = p.text === 'OOPS!' ? PAL.pink : PAL.sun; ctx.fillText(p.text, 0, 24);
      ctx.restore();
    }
  }

  /* ---- boards ---- */
  function boardPigeons(n, y) {
    for (let i = 0; i < n; i++) {
      const x = 640 + (i - (n - 1) / 2) * 110, hop = Math.abs(Math.sin(G.time * 5 + i * 0.9)) * 14;
      Pigeon.paint(ctx, x, y - hop, { s: 1, flip: i % 2 ? -1 : 1, t: G.time + i, squash: hop < 2 ? 0.6 : 0 });
    }
  }
  function drawBoard() {
    const B = G.board; if (!B) return;
    const k = Math.min(1, B.t / 0.75);
    Sketch.rect(ctx, 0, 0, W, H, 'rgba(0,0,0,' + (0.5 * Math.min(1, B.t / 0.3)) + ')');
    hit({ id: 'boardblock', all: true, cursor: 'default' });
    const off = (1 - U.easeOutBack(k)) * -720;
    ctx.save(); ctx.translate(0, off);
    Sketch.rrect(ctx, 200, 70, 880, 566, 18, '#2f3f37');
    const C = PAL.chalk, Y = PAL.chalkYellow, BL = PAL.chalkBlue;
    const ready = k >= 1;
    const btn = (id, x, label, fn, col) => { if (ready) drawButton(id, x, 556, 220, 60, label, col || BTN.def, fn, { size: 28 }); else Sketch.rrect(ctx, x, 556, 220, 60, 12, col || BTN.def); };
    if (B.kind === 'intro') {
      const D = DAYS[G.day];
      Sketch.text(ctx, 'DAY ' + (G.day + 1) + ' OF 4', 640, 138, { size: 32, font: 'disp', align: 'center', color: Y });
      Sketch.text(ctx, D.title, 640, 204, { size: 58, font: 'disp', align: 'center', color: C, maxW: 800 });
      Sketch.text(ctx, D.topic, 640, 246, { size: 25, align: 'center', color: BL, maxW: 800 });
      D.lines.forEach((l, i) => Sketch.text(ctx, '•  ' + l, 270, 320 + i * 50, { size: 24, color: C, maxW: 760 }));
      btn('clockin', 530, 'CLOCK IN ▸', () => { G.board = null; nextCustomer(); });
    } else if (B.kind === 'shift') {
      Sketch.text(ctx, 'SHIFT COMPLETE', 640, 160, { size: 58, font: 'disp', align: 'center', color: Y });
      Sketch.text(ctx, 'Customers served 3 · correct calls ' + G.correctToday + ' · citations ' + G.strikes + '/3', 640, 226, { size: 26, align: 'center', color: C, maxW: 800 });
      Sketch.text(ctx, 'Tips today +' + G.tipsToday + ' · tip jar total ' + G.save.coins, 640, 266, { size: 26, align: 'center', color: C, maxW: 800 });
      boardPigeons(G.correctToday, 420);
      Sketch.text(ctx, G.correctToday === 3 && G.strikes === 0 ? 'Every order handled perfectly!' : 'Tomorrow’s a new shift.', 640, 496, { size: 30, font: 'disp', align: 'center', color: BL });
      btn('nextday', 530, 'NEXT DAY ▸', () => startDay(G.day + 1));
    } else if (B.kind === 'victory') {
      Sketch.text(ctx, 'POSTMASTER OF THE MONTH!', 640, 330, { size: 64, font: 'disp', align: 'center', color: Y, maxW: 820 });
      btn('again', 410, 'PLAY AGAIN', () => startDay(0));
      btn('title', 650, 'TITLE', goTitle, BTN.sec);
    } else if (B.kind === 'demoted') {
      Sketch.text(ctx, 'DEMOTED to Feather Sweeper', 640, 170, { size: 54, font: 'disp', align: 'center', color: PAL.chalkPink, maxW: 820 });
      const sw = Math.sin(G.time * 4);
      const px = 620 + sw * 30;
      Pigeon.paint(ctx, px, 450, { s: 1.4, flip: 1, t: G.time });
      Sketch.line(ctx, px + 40, 340, px + 100 + sw * 10, 470, C, 5);
      for (let i = -3; i <= 3; i++) Sketch.line(ctx, px + 100 + sw * 10, 470, px + 100 + sw * 10 + i * 9 + 18, 500, C, 3);
      spawn('dust', px + 120 + sw * 10, 498, Math.random() < 0.15 ? 1 : 0);
      btn('retry', 410, 'RETRY DAY', () => startDay(G.day));
      btn('title', 650, 'TITLE', goTitle, BTN.sec);
    }
    ctx.restore();
  }

  /* ---- ledger ---- */
  function drawLedger() {
    const Lg = G.ledger; if (!Lg) return;
    const k = Math.min(1, Lg.t / 0.25), s = U.lerp(0.7, 1, U.easeOutCubic(k));
    Sketch.rect(ctx, 0, 0, W, H, 'rgba(0,0,0,' + (0.35 * k) + ')');
    hit({ id: 'ledgerout', all: true, cursor: 'default', down() { G.ledger = null; Sfx.play('paper'); } });
    ctx.save(); ctx.globalAlpha = k;
    ctx.translate(640, 372); ctx.scale(s, s); ctx.translate(-640, -372);
    Art.draw(ctx, 'ui_ledger', 180, 92);
    hit({ id: 'ledgerpanel', x: 180, y: 92, w: 920, h: 560, cursor: 'default' });
    const ink = PAL.ink, grey = '#7d6e60';
    DAYS.forEach((D, i) => {
      const y = 92 + 130 + i * 86, id = 'lday' + i, hov = G.hoverId === id;
      if (hov) Sketch.rrect(ctx, 214, y - 40, 412, 74, 10, 'rgba(214,166,72,0.25)');
      Sketch.text(ctx, 'Day ' + (i + 1) + ' — ' + D.title, 230, y, { size: 27, font: 'disp', color: ink, maxW: 320 });
      Sketch.text(ctx, D.topic, 230, y + 24, { size: 17, color: grey, maxW: 330 });
      if (G.save.completed[i]) Sketch.text(ctx, '✓', 604, y + 4, { size: 34, font: 'disp', align: 'right', color: PAL.green });
      if (G.scene === 'play' && i === G.day) { Sketch.rrect(ctx, 526, y - 26, 58, 24, 7, PAL.terracotta); Sketch.text(ctx, 'today', 555, y - 9, { size: 16, align: 'center', color: PAL.cream }); }
      hit({ id, x: 214, y: y - 40, w: 412, h: 74, cursor: 'pointer', down() { Sfx.play('clack'); startDay(i); } });
    });
    Sketch.text(ctx, 'click a day to jump to it', 420, 92 + 510, { size: 18, align: 'center', color: grey });
    const rx = 690;
    const row = (id, y, label, fn) => {
      const hov = G.hoverId === id;
      if (hov) Sketch.rrect(ctx, rx - 16, y - 30, 380, 42, 8, 'rgba(214,166,72,0.25)');
      Sketch.text(ctx, label, rx, y, { size: 24, color: ink });
      hit({ id, x: rx - 16, y: y - 30, w: 380, h: 42, cursor: 'pointer', down() { Sfx.play('clack'); fn(); } });
    };
    const on = !Sfx.isMuted();
    row('lsound', 92 + 130, '      Sound effects', () => Sfx.toggleMute());
    Sketch.rrect(ctx, rx, 92 + 110, 24, 24, 5, PAL.paper, true, 2.5);
    if (on) Sketch.tick(ctx, rx + 12, 92 + 122, 20, PAL.red, 3.5);
    row('ltitle', 92 + 186, '↩  Back to the title', () => goTitle());
    row('lclose', 92 + 238, '✕  Close the ledger', () => { G.ledger = null; });
    row('ltuts', 92 + 290, '↻  Replay the tutorials', () => { G.ledger = null; G.tutQueue = []; G.tut = null; queueTuts(TUT_ORDER, true); });
    Sketch.text(ctx, 'Tip jar: ' + G.save.coins + ' coins', rx, 92 + 352, { size: 24, font: 'disp', color: PAL.terracotta });
    ['Put a stamp down: right-click, or click near the stamps.', 'Keys: M mutes · L opens this ledger · G art guides', 'Click a customer to hear the order again.']
      .forEach((l, i) => Sketch.text(ctx, l, rx, 92 + 408 + i * 30, { size: 18, color: grey, maxW: 370 }));
    ctx.restore();
  }

  /* ---- tutorial card ---- */
  function drawTut() {
    const T = G.tut; if (!T) return;
    const def = TUTS[T.id];
    const k = Math.min(1, T.t / 0.4), s = U.lerp(0.6, 1, U.easeOutBack(k));
    Sketch.rect(ctx, 0, 0, W, H, 'rgba(0,0,0,' + (0.45 * Math.min(1, T.t / 0.2)) + ')');
    hit({ id: 'tutblock', all: true, cursor: 'default' });
    ctx.save(); ctx.globalAlpha = Math.min(1, T.t / 0.15);
    ctx.translate(640, 362); ctx.scale(s, s); ctx.translate(-640, -362);
    Sketch.rrect(ctx, 170, 96, 940, 532, 18, PAL.cream);
    Sketch.rrect(ctx, 170, 96, 940, 50, 18, '#2f3f37');
    Sketch.rect(ctx, 170, 126, 940, 20, '#2f3f37');
    Sketch.text(ctx, 'PIGEON POST TRAINING MANUAL · page ' + T.page + ' of 9', 640, 129, { size: 20, font: 'disp', align: 'center', color: PAL.chalkYellow });
    // live demo
    const R = T.run, ds = 468 / 560;
    Sketch.rrect(ctx, 204, 168, 468, 351, 10, '#2b3a31');
    ctx.save();
    Sketch.rrectPath(ctx, 204, 168, 468, 351, 10); ctx.clip();
    ctx.translate(204, 168); ctx.scale(ds, ds);
    R.obj.draw(ctx);
    if (R.obj.building) {
      const st = R.obj.buildStatus();
      Sketch.rrect(ctx, 10, 380, 540, 34, 8, 'rgba(36,30,26,0.88)');
      Sketch.text(ctx, st.text, 280, 404, { size: 19, align: 'center', color: st.ok ? '#9fe07f' : '#ffb3a8', maxW: 520 });
    }
    Sketch.circle(ctx, R.gx, R.gy, 11 * (1 - 0.3 * R.press), 'rgba(255,255,255,0.92)');
    Sketch.circle(ctx, R.gx, R.gy, 11 * (1 - 0.3 * R.press), null, 'rgba(46,33,27,0.75)', 3);
    ctx.restore();
    Sketch.text(ctx, 'live demo', 438, 540, { size: 16, align: 'center', color: '#8a7b6c' });
    // text column
    const tx = 700, tw = 380;
    Sketch.text(ctx, def.title, tx, 200, { size: 34, font: 'disp', color: PAL.terracotta, maxW: tw });
    let size = 19, blocks;
    const layout = (sz) => def.steps.map((st, i) => Sketch.wrap(ctx, (i + 1) + '. ' + st, tw, sz, 'body'));
    for (;;) { blocks = layout(size); const hgt = blocks.reduce((a, b) => a + b.length * (size + 4) + 8, 0); if (hgt <= 236 || size <= 13) break; size -= 1; }
    let y = 236;
    blocks.forEach((ls) => { ls.forEach((l, j) => Sketch.text(ctx, l, tx + (j ? 18 : 0), y + j * (size + 4), { size, color: PAL.ink })); y += ls.length * (size + 4) + 8; });
    Sketch.rrect(ctx, tx, 480, 236, 130, 12, '#2f3f37');
    Sketch.text(ctx, 'THE BIG IDEA', tx + 14, 504, { size: 17, font: 'disp', color: PAL.chalkYellow });
    let isz = 17, il = Sketch.wrap(ctx, def.idea, 208, isz, 'body');
    while (il.length * (isz + 3) > 92 && isz > 12) { isz -= 1; il = Sketch.wrap(ctx, def.idea, 208, isz, 'body'); }
    il.forEach((l, i) => Sketch.text(ctx, l, tx + 14, 528 + i * (isz + 3), { size: isz, color: PAL.chalk }));
    ctx.restore();
    drawButton('gotit', 950, 556, 140, 52, 'GOT IT!', BTN.ok, closeTut, { size: 28 });
  }

  /* ---- lighting ---- */
  function drawSunbeam(k) {
    const t = G.t, sway = 14 * Math.sin(0.25 * t), shimmer = 1 + 0.12 * Math.sin(0.5 * t);
    const shafts = [
      [430, 860, 1150 + sway, 220 + sway, 0.030 * k * shimmer],
      [480, 800, 1060 + sway, 330 + sway, 0.040 * k * shimmer],
      [560, 700, 900 + sway, 520 + sway, 0.045 * k * (1 + 0.15 * Math.sin(0.9 * t + 1))]
    ];
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (const s of shafts) {
      const a = s[4];
      const g = ctx.createLinearGradient(0, 60, 0, 720);
      g.addColorStop(0, 'rgba(255,224,150,' + a + ')');
      g.addColorStop(0.55, 'rgba(255,214,140,' + (0.55 * a) + ')');
      g.addColorStop(1, 'rgba(255,214,140,0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.moveTo(s[0], 60); ctx.lineTo(s[1], 60); ctx.lineTo(s[2], 720); ctx.lineTo(s[3], 720); ctx.closePath(); ctx.fill();
    }
    // light pool on the counter
    ctx.save(); ctx.translate(690 + sway, 560); ctx.scale(1, 0.28);
    const pg = ctx.createRadialGradient(0, 0, 20, 0, 0, 470);
    pg.addColorStop(0, 'rgba(255,214,140,' + (0.16 * k) + ')'); pg.addColorStop(1, 'rgba(255,214,140,0)');
    ctx.fillStyle = pg; ctx.fillRect(-470, -470, 940, 940);
    ctx.restore();
    // dust
    for (const d of G.dust) {
      const inBeam = Math.max(0, 1 - Math.abs(d.x - (640 + 0.06 * (d.y - 60) + sway)) / (220 + 0.35 * d.y));
      const b = (0.10 + 0.5 * inBeam) * (0.55 + 0.45 * Math.sin(d.ph + 1.5 * t)) * k;
      if (b < 0.02) continue;
      ctx.fillStyle = 'rgba(255,242,205,' + Math.min(1, b) + ')';
      ctx.beginPath(); ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }
  function drawBloom(k) {
    const a = 0.10 * k * (1 + 0.06 * Math.sin(0.7 * G.t));
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createRadialGradient(640, 200, 140, 640, 200, 480);
    g.addColorStop(0, 'rgba(255,226,160,' + a + ')'); g.addColorStop(1, 'rgba(255,226,160,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, 460);
    ctx.restore();
  }
  function drawGrade(title) {
    ctx.save();
    ctx.globalCompositeOperation = 'soft-light';
    ctx.fillStyle = 'rgba(255,190,120,0.22)'; ctx.fillRect(0, 0, W, H);
    ctx.globalCompositeOperation = 'multiply';
    ctx.globalAlpha = title ? 0.8 : 0.6;
    ctx.drawImage(vignette, 0, 0, W, H);
    ctx.restore();
  }
  function drawClouds() {
    for (const c of G.clouds) {
      ctx.save(); ctx.translate(c.x, c.y); ctx.scale(c.s, c.s);
      Art.draw(ctx, 'sky_cloud', -60, -42);
      ctx.restore();
    }
  }

  /* ---- art guides (G) ---- */
  function drawGuides() {
    const recs = Art.staticRecs.concat(Art.recs);
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
    const base = new DOMMatrix([RS, 0, 0, RS, 0, 0]);
    for (const r of recs) {
      const m = r.m || base;
      const P = [[r.x, r.y], [r.x + r.w, r.y], [r.x + r.w, r.y + r.h], [r.x, r.y + r.h]].map((p) => { const q = m.transformPoint(new DOMPoint(p[0], p[1])); return [q.x, q.y]; });
      const col = Art.ok[r.key] ? '#35d06a' : '#ff9a2e';
      ctx.setLineDash([7, 5]); ctx.lineWidth = 2; ctx.strokeStyle = col;
      ctx.beginPath(); P.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.closePath(); ctx.stroke();
      ctx.setLineDash([]);
      const lx = Math.min(P[0][0], P[3][0]), ly = Math.min(P[0][1], P[1][1]);
      ctx.font = Math.round(11 * RS) + 'px monospace';
      const tw = ctx.measureText(r.key).width + 6 * RS;
      ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(lx, ly, tw, 14 * RS);
      ctx.fillStyle = col; ctx.textAlign = 'left'; ctx.textBaseline = 'top'; ctx.fillText(r.key, lx + 3 * RS, ly + 1.5 * RS);
    }
    ctx.restore();
    const txt = 'ART GUIDES (G) · ' + Art.requiredDone() + ' / ' + Art.requiredCount() + ' required drawings done';
    const w = Sketch.measure(ctx, txt, 20, 'disp') + 40;
    Sketch.rrect(ctx, 640 - w / 2, 8, w, 34, 10, 'rgba(20,20,20,0.82)');
    Sketch.text(ctx, txt, 640, 32, { size: 20, font: 'disp', align: 'center', color: '#ffe58a' });
  }

  /* ============================================================== DRAW == */
  function draw() {
    const play = G.scene === 'play';
    if (layers.ver !== Art.version || layers.rs !== RS || layers.fonts !== fontsVer || layers.force !== Art.force) buildLayers();
    ctx.setTransform(RS, 0, 0, RS, 0, 0);
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    ctx.clearRect(0, 0, W, H);
    Art.guides = G.guides; Art.recs = [];
    G.hitsNext = [];
    const k = play ? LIGHT.play : LIGHT.title;
    const sx = G.shake > 0 ? U.rand(-G.shake, G.shake) : 0, sy = G.shake > 0 ? U.rand(-G.shake, G.shake) : 0;

    ctx.save(); ctx.translate(sx, sy);
    ctx.drawImage(layers.sky, 0, 0, W, 390);
    drawClouds();
    if (play) drawCustomer();
    if (!play && Art.has('title_sign')) {
      ctx.save(); ctx.translate(640, 40); ctx.rotate(Math.sin(G.t * 0.9) * 0.035);
      Art.draw(ctx, 'title_sign', -230, 0); ctx.restore();
    }
    ctx.drawImage(layers.wall, 0, 0, W, 390);
    drawBloom(k);
    if (play) drawPins();
    drawHUD(play);
    if (!play) drawTitleFront();
    if (play) drawBubble();
    ctx.drawImage(layers.counter, 0, 358, W, 362);
    drawSunbeam(k);
    if (play) {
      drawSlip();
      drawStamps(false);
      drawProp();
      drawBell(true);
      drawRefund();
      drawJar();
      drawTicket();
      if (G.held) hit({ id: 'putdown', x: 432, y: 560, w: 268, h: 150, cursor: 'none', down() { putDown(); } });
      // re-add stamp hits above the put-down zone so a click on the other stamp swaps
      if (G.held) for (const which of ['accept', 'denied']) {
        const home = which === 'accept' ? [500, 654] : [632, 654];
        if (G.held.which !== which) hit({ id: 'stamp_' + which, x: home[0] - 52, y: home[1] - 122, w: 104, h: 122, cursor: 'none', down() { pickStamp(which); } });
      }
      if (G.phase === 'proof') hit({ id: 'proof', all: true, cursor: 'pointer', down() { proofClick(); } });
    } else drawTitleDesk();
    drawFlyers();
    drawCoinsFly();
    drawParts();
    drawTextsPops();
    if (play) drawCitation();
    if (play) drawHeldStamp();
    ctx.restore();

    drawBoard();
    drawLedger();
    drawGrade(!play);
    drawTut();
    if (G.guides) drawGuides();

    // hover + cursor for the next frame
    G.hits = G.hitsNext;
    const h = G.active || topHit(G.hits, G.mouse.x, G.mouse.y);
    G.hoverId = h ? h.id : null;
    let cur = 'default';
    if (h && h.cursor) cur = typeof h.cursor === 'function' ? h.cursor() : h.cursor;
    if (G.held && !G.ledger && !G.tut && !G.board) cur = 'none';
    if (cur !== G.cursor) { G.cursor = cur; canvas.style.cursor = cur; }
  }

  /* ============================================================== BOOT == */
  function fit() {
    const r = canvas.getBoundingClientRect();
    const dpw = r.width * (global.devicePixelRatio || 1);
    const rs = U.clamp(Math.round(dpw / W * 4) / 4, 1, 1.5);
    if (rs !== RS || canvas.width !== Math.round(W * rs)) {
      RS = rs; canvas.width = Math.round(W * RS); canvas.height = Math.round(H * RS);
    }
  }
  let last = 0;
  function frame(now) {
    global.requestAnimationFrame(frame);
    let dt = last ? (now - last) / 1000 : 0; last = now;
    dt = Math.min(0.05, Math.max(0, dt));
    try { fit(); update(dt); draw(); }
    catch (e) { if (errCount++ < 3) console.error(e); }
  }
  function initAmbient() {
    G.clouds = [];
    for (let i = 0; i < 5; i++) G.clouds.push({ x: U.rand(320, 960), y: U.rand(70, 190), s: U.rand(0.6, 1.2), v: U.rand(6, 16) });
    G.dust = [];
    for (let i = 0; i < 70; i++) G.dust.push({ x: U.rand(260, 1060), y: U.rand(60, 720), r: U.rand(0.8, 2.6), vy: U.rand(2, 6), ph: U.rand(0, 6.28) });
    G.sill = { b: new Pigeon(800, 332, { s: 1.1, flip: true }), next: U.rand(3, 6) };
  }
  function boot() {
    canvas = document.getElementById('stage');
    ctx = canvas.getContext('2d');
    Art.load('assets/');
    initAmbient();
    buildVignette();
    fit();
    canvas.addEventListener('pointerdown', onDown);
    canvas.addEventListener('pointermove', onMove);
    canvas.addEventListener('pointerup', onUp);
    canvas.addEventListener('pointercancel', onUp);
    canvas.addEventListener('contextmenu', (e) => e.preventDefault());
    global.addEventListener('keydown', onKey);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { fontsVer++; });
    if (document.fonts && document.fonts.addEventListener) document.fonts.addEventListener('loadingdone', () => { fontsVer++; });
    global.requestAnimationFrame(frame);
  }

  global.__pigeon = { G, startDay, LEVELS, DAYS, propToScreen, slipXf, nextCustomer, openTut, pop, Art };
  global.PigeonGame = { drawSlipBody, drawTicketBody, TUTS, TUT_ORDER };
  if (!global.PIGEON_NO_BOOT) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
  }
})(window);
