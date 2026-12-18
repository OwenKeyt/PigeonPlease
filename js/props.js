/* =============================================================================
   Pigeon, Please!  —  js/props.js
   The four props (Cubbies, Mailbag, Roof, Wires), their puzzles and chalk
   proofs, and the Pigeon. Every prop draws in its own 560 x 420 space.
   Interface: update, draw, down/move/up/hover, solved, scatter, applyTruth,
   chalk(ctx, p), washAlpha, dispatchPoints, startBuild/buildClick/buildStatus.
   Exposes globals: Pigeon, Props
   ============================================================================= */
(function (global) {
  'use strict';
  const PAL = Sketch.PAL;
  const SQRT2 = Math.SQRT2;

  /* =============================================================== Pigeon == */
  class Pigeon {
    constructor(x, y, o) {
      o = o || {};
      this.x = x; this.y = y;
      this.s = o.s || 0.6; this.sT = this.s;
      this.flip = o.flip ? -1 : 1;
      this.chonky = !!o.chonky;
      this.t = Math.random() * 10;
      this.hop = null; this.squash = 0;
      this.coo = 0; this.cooT = U.rand(3, 10);
      this.dragging = false; this.alpha = 1;
    }
    hopTo(x, y, dur, h, cb, delay) {
      this.hop = { x0: this.x, y0: this.y, x1: x, y1: y, t: -(delay || 0), d: dur || 0.32, h: h == null ? 26 : h, cb };
    }
    get flying() { return !!this.hop && this.hop.t > 0 && this.hop.h >= 30; }
    update(dt) {
      this.t += dt;
      this.s = U.approach(this.s, this.sT, 10, dt);
      if (this.hop) {
        const H = this.hop;
        if (H.t < 0) { H.t += dt; H.x0 = this.x; H.y0 = this.y; }
        else {
          H.t += dt;
          const k = Math.min(1, H.t / H.d);
          const e = U.easeInOut(k);
          this.x = U.lerp(H.x0, H.x1, e);
          this.y = U.lerp(H.y0, H.y1, e) - Math.sin(Math.PI * k) * H.h;
          if (k >= 1) { this.hop = null; this.squash = 1; if (H.cb) H.cb(); }
        }
      }
      this.squash = Math.max(0, this.squash - dt * 5.5);
      if (!this.hop && !this.dragging) {
        this.cooT -= dt;
        if (this.cooT <= 0) { this.coo = 1; this.cooT = U.rand(5, 12); }
      }
      this.coo = Math.max(0, this.coo - dt * 0.8);
    }
    draw(ctx) {
      if (this.alpha <= 0) return;
      ctx.save(); ctx.globalAlpha *= this.alpha;
      Pigeon.paint(ctx, this.x, this.y, { s: this.s * (this.chonky ? 1.22 : 1), flip: this.flip, t: this.t, squash: this.squash, flying: this.flying || this.dragging });
      if (this.coo > 0 && !this.hop) {
        Sketch.text(ctx, 'coo', this.x + 14 * this.flip, this.y - 78 * this.s - 4 - (1 - this.coo) * 8, { size: 15, align: 'center', color: PAL.ink, alpha: Math.min(1, this.coo * 2) });
      }
      ctx.restore();
    }
  }

  // Every pigeon in the game: pigeon_idle (or pigeon_fly when flying), feet on (x, y).
  Pigeon.paint = function (ctx, x, y, o) {
    o = o || {};
    const flip = o.flip || 1, t = o.t || 0;
    let sx = (o.s || 1), sy = (o.s || 1), rot = 0, by = 0, key = 'pigeon_idle';
    if (o.flying) {
      if (Art.has('pigeon_fly')) { key = 'pigeon_fly'; by = Math.sin(t * 18) * 3; }
      else { rot = -0.22 + Math.sin(t * 18) * 0.06; by = Math.sin(t * 18) * 4; }
    } else {
      sy *= 1 + Math.sin(t * 2.6) * 0.02;
    }
    if (o.squash > 0) { sx *= 1 + 0.15 * o.squash; sy *= 1 - 0.2 * o.squash; }
    ctx.save();
    ctx.translate(x, y + by);
    ctx.rotate(rot * flip);
    ctx.scale(sx * flip, sy);
    Art.draw(ctx, key, -42, -74);
    ctx.restore();
  };

  /* ============================================================ items == */
  const SCARF = {
    R: { name: 'RED', col: '#cf4a43' }, B: { name: 'BLUE', col: '#4a7cc0' },
    G: { name: 'GREEN', col: '#5f9a4e' }, Y: { name: 'YELLOW', col: '#e2b43a' }
  };
  const tintCache = {};
  // One white/light-grey scarf drawing, tinted per colour (multiply, then restore alpha).
  function tintedScarf(key) {
    const stamp = Art.version + ':' + (Art.force ? 1 : 0);
    const c = tintCache[key];
    if (c && c.stamp === stamp) return c.cv;
    // the drawing (or its stand-in) rendered once at 2x, used as colour source and as alpha mask
    const mask = document.createElement('canvas'); mask.width = 172; mask.height = 60;
    const mg = mask.getContext('2d');
    if (Art.has('item_scarf')) mg.drawImage(Art.get('item_scarf'), 0, 0, 172, 60);
    else { mg.scale(2, 2); Art.slots.item_scarf.ph(mg); }
    const cv = document.createElement('canvas'); cv.width = 172; cv.height = 60;
    const g = cv.getContext('2d');
    g.drawImage(mask, 0, 0);
    g.globalCompositeOperation = 'multiply';
    g.fillStyle = SCARF[key].col; g.fillRect(0, 0, 172, 60);
    g.globalCompositeOperation = 'destination-in';
    g.drawImage(mask, 0, 0);
    g.globalCompositeOperation = 'source-over';
    tintCache[key] = { stamp, cv };
    return cv;
  }
  function drawScarf(ctx, key, x, y, rot, alpha) {
    ctx.save();
    ctx.translate(x, y); ctx.rotate(rot || 0);
    if (alpha != null) ctx.globalAlpha *= alpha;
    ctx.drawImage(tintedScarf(key), -43, -15, 86, 30);
    Art.record(ctx, 'item_scarf', -43, -15, 86, 30);
    ctx.restore();
  }
  function drawTag(ctx, v, x, y, o) {
    o = o || {};
    ctx.save();
    if (o.alpha != null) ctx.globalAlpha *= o.alpha;
    if (o.ghost) {
      ctx.setLineDash([5, 4]);
      Sketch.rrect(ctx, x - 32, y - 17, 64, 34, 6, null, 'rgba(46,33,27,0.45)', 3);
      ctx.setLineDash([]);
      Sketch.text(ctx, String(v), x + 5, y + 8, { size: 22, font: 'disp', align: 'center', color: 'rgba(46,33,27,0.4)' });
    } else {
      Sketch.rrect(ctx, x - 32, y - 17, 64, 34, 6, '#e6c98f');
      Sketch.circle(ctx, x - 22, y, 4, '#b8955a');
      Sketch.text(ctx, String(v), x + 5, y + 8, { size: 22, font: 'disp', align: 'center', color: PAL.ink });
    }
    ctx.restore();
  }

  /* ========================================================= PropBase == */
  class PropBase {
    constructor(L, c) {
      this.L = L; this.c = c || {}; this.t = 0;
      this.onEvent = null; this.dispatched = false; this.truth = false; this.building = false;
      this.press = null;
    }
    emit(e, x, y) { if (this.onEvent) this.onEvent(e, { x: x == null ? 280 : x, y: y == null ? 210 : y }); }
    update(dt) { this.t += dt; }
    down() {} move() {} up() {}
    hover() { return null; }
    solved() { return false; }
    scatter() {}
    applyTruth() {}
    chalk() {}
    washAlpha() { return 0.45; }
    dispatchPoints() { return []; }
    launch() { const p = this.dispatchPoints(); this.dispatched = true; return p; }
    startBuild() {}
    buildClick() {}
    buildStatus() { return { ok: false, text: '', how: '' }; }
    hitBird(birds, x, y, pad) {
      for (let i = birds.length - 1; i >= 0; i--) {
        const b = birds[i], s = b.s * (b.chonky ? 1.22 : 1);
        if (x >= b.x - 40 * s - (pad || 0) && x <= b.x + 40 * s + (pad || 0) && y >= b.y - 74 * s - (pad || 0) && y <= b.y + 6) return b;
      }
      return null;
    }
  }

  /* ========================================================== Cubbies == */
  class Cubbies extends PropBase {
    constructor(L, c) {
      super(L, c);
      this.kind = 'cubbies';
      this.n = c.birds; this.k = c.cubbies; this.cap = c.cap;
      this.possible = cubbyCheck(c).ok;
      this.boxes = [];
      for (let i = 0; i < this.k; i++) this.boxes.push({ x: 14 + 20 + 169.3 * i, y: 4 + 32, w: 153, h: 176 });
      this.seatS = Math.min(0.75, (153 / this.cap - 4) / 84);
      this.perchS = 0.7;
      this.bars = this.n > 6.5 ? [312, 398] : [352];
      const per = Math.ceil(this.n / this.bars.length);
      this.birds = [];
      for (let i = 0; i < this.n; i++) {
        const bar = Math.floor(i / per), j = i % per, cnt = Math.min(per, this.n - bar * per);
        const sp = Math.min(84, 500 / cnt);
        const x = 280 + (j - (cnt - 1) / 2) * sp, y = this.bars[bar];
        const b = new Pigeon(x, y, { s: this.perchS });
        b.perch = { x, y }; b.cub = -1; b.slot = -1;
        this.birds.push(b);
      }
      this.flash = this.boxes.map(() => 0);
      this.leftOut = [];
    }
    occ(i, except) { return this.birds.filter((b) => b.cub === i && b !== except).length; }
    freeSlot(i) { for (let s = 0; s < this.cap; s++) if (!this.birds.some((b) => b.cub === i && b.slot === s)) return s; return -1; }
    seatPos(i, s) { const B = this.boxes[i]; return { x: B.x + B.w * (s + 0.5) / this.cap, y: B.y + B.h - 12 }; }
    firstWithRoom() { for (let i = 0; i < this.k; i++) if (this.occ(i) < this.cap) return i; return -1; }
    boxAt(x, y) { return this.boxes.findIndex((B) => U.inRect(x, y, { x: B.x - 6, y: B.y - 30, w: B.w + 12, h: B.h + 36 })); }
    seat(b, i, delay) {
      b.cub = -1; b.slot = -1;
      const s = this.freeSlot(i); if (s < 0) return;
      b.cub = i; b.slot = s; b.sT = this.seatS;
      const p = this.seatPos(i, s);
      b.hopTo(p.x, p.y, 0.36, 46, () => this.emit('drop', p.x, p.y), delay);
    }
    unseat(b, delay) {
      b.cub = -1; b.slot = -1; b.sT = this.perchS;
      b.hopTo(b.perch.x, b.perch.y, 0.36, 40, () => this.emit('drop', b.perch.x, b.perch.y), delay);
    }
    bonkInto(b, i) {
      const B = this.boxes[i];
      const back = b.cub >= 0 ? this.seatPos(b.cub, b.slot) : b.perch;
      b.hopTo(B.x + B.w / 2, B.y + B.h - 20, 0.26, 40, () => {
        this.emit('bonk', B.x + B.w / 2, B.y + B.h / 2);
        this.flash[i] = 1;
        b.hopTo(back.x, back.y, 0.34, 30);
      });
    }
    clickBird(b) {
      if (b.cub >= 0) { this.unseat(b); return; }
      const i = this.firstWithRoom();
      if (i >= 0) this.seat(b, i); else this.bonkInto(b, 0);
    }
    clickCubby(i) {
      const waiting = this.birds.filter((b) => b.cub < 0);
      if (!waiting.length) return;
      const room = this.cap - this.occ(i);
      if (room <= 0) { this.bonkInto(waiting[0], i); return; }
      waiting.slice(0, room).forEach((b, j) => this.seat(b, i, j * 0.08));
    }
    down(x, y) {
      if (this.truth || this.dispatched) return;
      const b = this.hitBird(this.birds, x, y);
      if (b) { this.press = { b, x0: x, y0: y, dragging: false, ox: b.x - x, oy: b.y - y }; return; }
      const i = this.boxAt(x, y);
      if (i >= 0) this.clickCubby(i);
    }
    move(x, y) {
      const P = this.press; if (!P) return;
      if (!P.dragging && U.dist(x, y, P.x0, P.y0) > 6) { P.dragging = true; P.b.dragging = true; P.b.hop = null; }
      if (P.dragging) { P.b.x = x + P.ox; P.b.y = y + P.oy; }
    }
    up(x, y) {
      const P = this.press; if (!P) return;
      this.press = null;
      const b = P.b;
      if (!P.dragging) { this.clickBird(b); return; }
      b.dragging = false;
      const i = this.boxAt(x, y);
      if (i >= 0) {
        if (b.cub === i) { const p = this.seatPos(b.cub, b.slot); b.hopTo(p.x, p.y, 0.2, 10); }
        else if (this.occ(i, b) < this.cap) this.seat(b, i);
        else this.bonkInto(b, i);
      } else if (b.cub >= 0) this.unseat(b);
      else b.hopTo(b.perch.x, b.perch.y, 0.3, 24);
    }
    hover(x, y) {
      if (this.truth || this.dispatched) return null;
      if (this.press && this.press.dragging) return 'grabbing';
      if (this.hitBird(this.birds, x, y)) return 'grab';
      if (this.boxAt(x, y) >= 0) return 'pointer';
      return null;
    }
    solved() { return this.birds.every((b) => b.cub >= 0); }
    scatter() {
      this.birds.forEach((b, j) => { if (b.cub >= 0) { this.unseat(b, j * 0.05); } });
      this.emit('flap', 280, 120);
    }
    applyTruth() {
      this.truth = true; this.press = null;
      this.birds.forEach((b) => { b.cub = -1; b.slot = -1; b.dragging = false; });
      let idx = 0;
      for (let i = 0; i < this.k; i++) for (let s = 0; s < this.cap; s++) {
        if (idx >= this.n) break;
        const b = this.birds[idx++]; b.cub = i; b.slot = s; b.sT = this.seatS;
        const p = this.seatPos(i, s); b.hopTo(p.x, p.y, 0.34, 40, null, idx * 0.03);
      }
      this.leftOut = this.birds.slice(idx);
      this.leftOut.forEach((b) => { b.sT = this.perchS; b.hopTo(b.perch.x, b.perch.y, 0.3, 20); });
    }
    dispatchPoints() { return this.birds.filter((b) => b.cub >= 0).map((b) => ({ x: b.x, y: b.y, s: b.s, flip: b.flip })); }
    update(dt) {
      super.update(dt);
      this.birds.forEach((b) => b.update(dt));
      this.flash = this.flash.map((f) => Math.max(0, f - dt * 2.5));
    }
    draw(ctx) {
      Art.draw(ctx, 'prop_cubbies', 14, 4);
      this.boxes.forEach((B, i) => {
        const nr = Math.min(30, B.w / this.cap / 2 - 5);
        for (let s = 0; s < this.cap; s++) Sketch.ellipse(ctx, B.x + B.w * (s + 0.5) / this.cap, B.y + B.h - 10, nr, 7, '#8a6a48');
        if (this.flash[i] > 0) Sketch.rect(ctx, B.x, B.y, B.w, B.h, 'rgba(192,57,43,' + (0.35 * this.flash[i]) + ')');
        const u = this.occ(i), full = u >= this.cap;
        Sketch.rrect(ctx, B.x + B.w / 2 - 38, 10, 76, 22, 6, full ? PAL.pink : PAL.cream);
        Sketch.text(ctx, String.fromCharCode(65 + i) + ' ' + u + '/' + this.cap, B.x + B.w / 2, 27, { size: 17, align: 'center', color: full ? PAL.red : PAL.ink, font: 'disp' });
      });
      this.bars.forEach((y) => Sketch.rect(ctx, 20, y, 520, 8, '#7a5236'));
      let drag = null;
      for (const b of this.birds) {
        if (this.dispatched && b.cub >= 0) continue;
        if (b.dragging) { drag = b; continue; }
        b.draw(ctx);
      }
      if (drag) drag.draw(ctx);
    }
    chalk(ctx, p) {
      const k = this.k, cap = this.cap, n = this.n, S = k * cap;
      this.boxes.forEach((B, i) => {
        Sketch.chalkRect(ctx, B.x - 5, B.y - 5, B.w + 10, B.h + 10, U.seg(p, 0.04 + i * 0.1, 0.16 + i * 0.1), PAL.chalk, 3);
        Sketch.chalkText(ctx, cap + ' seats', B.x + B.w / 2, B.y + 34, U.seg(p, 0.1 + i * 0.1, 0.2 + i * 0.1), { size: 24, align: 'center' });
      });
      if (this.possible) {
        Sketch.chalkText(ctx, k + ' cubbies × ' + cap + ' seats = ' + S + ' seats', 280, 296, U.seg(p, 0.42, 0.62), { size: 28, align: 'center', maxW: 520 });
        Sketch.chalkText(ctx, S + ' ≥ ' + n + ' birds ⇒ it FITS! ✓', 280, 340, U.seg(p, 0.64, 0.84), { size: 30, align: 'center', color: PAL.chalkYellow, maxW: 520 });
      } else {
        this.leftOut.forEach((b, j) => {
          const q = U.seg(p, 0.4 + j * 0.05, 0.55 + j * 0.05);
          Sketch.chalkCircle(ctx, b.x, b.y - 30 * b.s, 46 * b.s, q, PAL.chalkPink, 3);
          Sketch.chalkText(ctx, '?', b.x + 34, b.y - 54, q, { size: 30, color: PAL.chalkPink, font: 'disp' });
        });
        Sketch.chalkText(ctx, k + ' × ' + cap + ' = ' + S + ' seats < ' + n + ' birds', 280, 268, U.seg(p, 0.45, 0.65), { size: 26, align: 'center', maxW: 520 });
        Sketch.chalkText(ctx, 'some cubby gets ⌈' + n + '/' + k + '⌉ = ' + Math.ceil(n / k) + ' > ' + cap + ' ✗', 280, 304, U.seg(p, 0.66, 0.86), { size: 26, align: 'center', color: PAL.chalkPink, maxW: 520 });
      }
    }
    washAlpha() { return 0.45; }
  }

  /* ========================================================== Mailbag == */
  class Mailbag extends PropBase {
    constructor(L, c) {
      super(L, c);
      this.kind = 'mailbag';
      this.mode = c.mode;
      this.draws = c.draws.slice();
      this.d = this.draws.length;
      this.tray = { x: 258, y: 26, w: 292, h: 388 };
      if (this.mode === 'scarves') {
        this.colors = c.colors || ['R', 'B', 'G'];
        this.need = c.need;
        this.T = this.colors.length * (this.need - 1) + 1;
        this.possible = this.d >= this.T;
        this.piles = {}; this.colors.forEach((k) => (this.piles[k] = []));
      } else {
        this.p = c.pairs || 5; this.S = 2 * this.p + 1;
        this.possible = this.d >= this.p + 1;
        this.rows = []; for (let i = 0; i < this.p; i++) this.rows.push({ a: null, b: null, ia: null, ib: null });
      }
      this.di = 0; this.cur = null; this.started = false; this.next = 0;
      this.won = false; this.lost = false; this.winKey = null;
      this.msg = ''; this.msgT = 0; this.banner = ''; this.bannerT = 0; this.shake = 0;
      this.pool = null; this.sel = new Set();
    }
    /* layout */
    colW() { return this.tray.w / this.colors.length; }
    pileXY(ci, j) { return { x: this.tray.x + this.colW() * (ci + 0.5), y: this.tray.y + this.tray.h - 26 - j * 34 }; }
    rowH() { return this.tray.h / this.p; }
    rowXY(r, side) { return { x: this.tray.x + (side ? 160 : 70), y: this.tray.y + this.rowH() * (r + 0.5) }; }
    colAt(x, y) { if (!U.inRect(x, y, this.tray)) return -1; return Math.min(this.colors.length - 1, Math.floor((x - this.tray.x) / this.colW())); }
    rowAt(x, y) { if (!U.inRect(x, y, this.tray)) return -1; return Math.min(this.p - 1, Math.floor((y - this.tray.y) / this.rowH())); }
    say(m) { this.msg = m; this.msgT = 3.2; }

    startDrawing() { this.started = true; this.next = 0; }
    update(dt) {
      super.update(dt);
      this.shake = Math.max(0, this.shake - dt);
      this.msgT = Math.max(0, this.msgT - dt);
      this.bannerT += dt;
      if (this.started && !this.won && !this.lost && !this.cur && !this.building && !this.truth && this.di < this.d) {
        this.next -= dt;
        if (this.next <= 0) {
          this.cur = { v: this.draws[this.di], x: 128, y: 150, t: 0, state: 'fly' };
          this.di++; this.shake = 0.55;
          this.emit('rummage', 128, 150);
        }
      }
      const C = this.cur;
      if (C) {
        C.t += dt;
        if (C.state === 'fly') {
          const k = Math.min(1, C.t / 0.4);
          C.x = U.lerp(128, 206, U.easeOutCubic(k)); C.y = U.lerp(150, 40, k) - Math.sin(Math.PI * k) * 30;
          if (k >= 1) { C.state = 'hover'; C.t = 0; }
        } else { C.x = 206; C.y = 40 + Math.sin(C.t * 3) * 4; }
      }
      const moveItem = (it) => { if (!it) return; it.x = U.approach(it.x, it.tx, 12, dt); it.y = U.approach(it.y, it.ty, 12, dt); };
      if (this.mode === 'scarves') this.colors.forEach((k) => this.piles[k].forEach(moveItem));
      else this.rows.forEach((r) => { moveItem(r.ia); moveItem(r.ib); });
    }
    afterFile(x, y) {
      this.emit('drop', x, y);
      if (this.won) return;
      if (this.di >= this.d) { this.lost = true; this.emit('lose', 400, 200); }
      else this.next = 1.05;
    }
    down(x, y) {
      if (this.truth || this.dispatched || this.building) return;
      const C = this.cur;
      if (!C || C.state !== 'hover' || this.won || this.lost) return;
      if (this.mode === 'scarves') {
        const ci = this.colAt(x, y); if (ci < 0) return;
        const key = this.colors[ci];
        if (key !== C.v) {
          const nm = SCARF[C.v].name;
          this.say('That one is ' + nm + '! It goes in the ' + nm + ' pile.');
          this.emit('bonk', x, y); return;
        }
        const pile = this.piles[key];
        const p = this.pileXY(ci, pile.length);
        pile.push({ v: key, x: C.x, y: C.y, tx: p.x, ty: p.y, rot: U.rand(-0.05, 0.05) });
        this.cur = null;
        if (pile.length >= this.need) { this.won = true; this.winKey = key; this.banner = this.need + ' OF A KIND!'; this.bannerT = 0; this.emit('win', p.x, p.y); }
        this.afterFile(p.x, p.y);
      } else {
        const r = this.rowAt(x, y); if (r < 0) return;
        const R = this.rows[r], v = C.v, partner = this.S - v;
        if (R.a == null) {
          const pr = this.rows.findIndex((o) => o.a === partner && o.b == null);
          if (pr >= 0) { this.say('Its partner ' + partner + ' is already filed… put it in that row.'); this.emit('bonk', x, y); return; }
          const p = this.rowXY(r, 0);
          R.a = v; R.ia = { v, x: C.x, y: C.y, tx: p.x, ty: p.y };
          this.cur = null; this.afterFile(p.x, p.y);
        } else if (R.b == null) {
          if (R.a + v !== this.S) {
            this.say(R.a + ' + ' + v + ' = ' + (R.a + v) + ', not ' + this.S + '. Each row holds one PAIR that adds to ' + this.S + '.');
            this.emit('bonk', x, y); return;
          }
          const p = this.rowXY(r, 1);
          R.b = v; R.ib = { v, x: C.x, y: C.y, tx: p.x, ty: p.y };
          this.cur = null; this.won = true; this.winKey = r;
          this.banner = R.a + ' + ' + v + ' = ' + this.S + '!'; this.bannerT = 0;
          this.emit('win', p.x, p.y);
          this.afterFile(p.x, p.y);
        } else this.emit('bonk', x, y);
      }
    }
    hover(x, y) {
      if (this.truth || this.dispatched) return null;
      if (this.building) return this.poolAt(x, y) ? 'pointer' : null;
      if (this.cur && this.cur.state === 'hover' && U.inRect(x, y, this.tray)) return 'pointer';
      return null;
    }
    solved() { return this.won; }

    /* --- build a dodge (DENY) --- */
    startBuild() {
      this.building = true; this.sel = new Set(); this.pool = [];
      if (this.mode === 'scarves') {
        this.colors.forEach((k, ci) => { for (let j = 0; j <= this.need; j++) { const p = this.pileXY(ci, j); this.pool.push({ id: k + j, v: k, x: p.x, y: p.y }); } });
      } else {
        for (let r = 0; r < this.p; r++) {
          const a = r + 1, b = this.S - a, pa = this.rowXY(r, 0), pb = this.rowXY(r, 1);
          this.pool.push({ id: 't' + a, v: a, x: pa.x, y: pa.y }, { id: 't' + b, v: b, x: pb.x, y: pb.y });
        }
      }
    }
    poolAt(x, y) {
      if (!this.pool) return null;
      const hw = this.mode === 'scarves' ? 43 : 32, hh = this.mode === 'scarves' ? 15 : 17;
      for (let i = this.pool.length - 1; i >= 0; i--) { const it = this.pool[i]; if (Math.abs(x - it.x) <= hw && Math.abs(y - it.y) <= hh) return it; }
      return null;
    }
    buildClick(x, y) {
      if (!this.building) return;
      const it = this.poolAt(x, y); if (!it) return;
      if (this.sel.has(it.id)) { this.sel.delete(it.id); this.emit('tick', it.x, it.y); return; }
      if (this.sel.size >= this.d) { this.emit('bonk', it.x, it.y); return; }
      this.sel.add(it.id); this.emit('tick', it.x, it.y);
    }
    buildStatus() {
      const d = this.d, picked = this.pool ? this.pool.filter((it) => this.sel.has(it.id)) : [];
      if (this.mode === 'scarves') {
        const base = 'Pick ' + d + ' scarves with no ' + this.need + ' alike (' + picked.length + '/' + d + ')';
        for (const k of this.colors) {
          const n = picked.filter((it) => it.v === k).length;
          if (n >= this.need) return { ok: false, text: n + ' ' + SCARF[k].name + ' scarves are a match: that doesn’t dodge', how: 'Click scarves in the sorting tray to pull them out. Click again to put one back.' };
        }
        if (picked.length < d) return { ok: false, text: base, how: 'Click scarves in the sorting tray to pull them out. Click again to put one back.' };
        return { ok: true, text: base + ': the guarantee fails ✓', how: 'Click scarves in the sorting tray to pull them out. Click again to put one back.' };
      }
      const how = 'Click tags in the sorting tray to pull them out. Click again to put one back.';
      const vs = picked.map((it) => it.v);
      for (let i = 0; i < vs.length; i++) for (let j = i + 1; j < vs.length; j++) if (vs[i] + vs[j] === this.S) {
        const a = Math.min(vs[i], vs[j]), b = Math.max(vs[i], vs[j]);
        return { ok: false, text: a + ' + ' + b + ' = ' + this.S + ': that pair doesn’t dodge', how };
      }
      const base = 'Pick ' + d + ' tags with no two summing to ' + this.S + ' (' + picked.length + '/' + d + ')';
      if (picked.length < d) return { ok: false, text: base, how };
      return { ok: true, text: base + ': the guarantee fails ✓', how };
    }

    applyTruth() {
      this.truth = true; this.building = false; this.cur = null; this.started = false;
      this.msgT = 0; this.bannerT = 99;
      if (this.mode === 'scarves') {
        this.colors.forEach((k, ci) => {
          this.piles[k] = [];
          for (let j = 0; j < this.need - 1; j++) { const p = this.pileXY(ci, j); this.piles[k].push({ v: k, x: p.x, y: p.y, tx: p.x, ty: p.y, rot: 0 }); }
        });
      } else {
        this.rows.forEach((R, r) => {
          const a = r + 1, b = this.S - a, pa = this.rowXY(r, 0), pb = this.rowXY(r, 1);
          R.a = a; R.b = b; R.ia = { v: a, x: pa.x, y: pa.y, tx: pa.x, ty: pa.y }; R.ib = { v: b, x: pb.x, y: pb.y, tx: pb.x, ty: pb.y };
        });
      }
    }
    dispatchPoints() {
      if (!this.won) return [];
      if (this.mode === 'scarves') return this.piles[this.winKey].map((it) => ({ x: it.x, y: it.y + 10, s: 0.6, flip: 1 }));
      const R = this.rows[this.winKey];
      return [R.ia, R.ib].map((it) => ({ x: it.x, y: it.y + 12, s: 0.6, flip: 1 }));
    }

    draw(ctx) {
      const sx = Math.sin(this.t * 42) * 5 * Math.min(1, this.shake * 2);
      Art.draw(ctx, 'prop_mailbag', 23 + sx, 120);
      const T = this.tray;
      Sketch.rrect(ctx, T.x, T.y, T.w, T.h, 10, '#c9a575');
      if (this.mode === 'scarves') {
        const cw = this.colW();
        this.colors.forEach((k, ci) => {
          Sketch.rrect(ctx, T.x + ci * cw + 5, T.y + 5, cw - 10, T.h - 10, 7, ci % 2 ? '#d9bc8e' : '#dec497');
          const n = this.building ? this.pool.filter((it) => it.v === k && this.sel.has(it.id)).length : this.piles[k].length;
          Sketch.text(ctx, SCARF[k].name + ' ' + n, T.x + cw * (ci + 0.5), T.y + 28, { size: 19, font: 'disp', align: 'center', color: SCARF[k].col, maxW: cw - 14 });
        });
        if (this.building) this.pool.forEach((it) => {
          const on = this.sel.has(it.id);
          if (on) Sketch.rrect(ctx, it.x - 47, it.y - 19, 94, 38, 8, 'rgba(214,166,72,0.85)');
          drawScarf(ctx, it.v, it.x, it.y - (on ? 3 : 0), 0, on ? 1 : 0.5);
        });
        else this.colors.forEach((k) => this.piles[k].forEach((it) => drawScarf(ctx, k, it.x, it.y, it.rot + Math.sin(this.t * 2 + it.ty) * 0.05)));
      } else {
        const rh = this.rowH();
        this.rows.forEach((R, r) => {
          const y0 = T.y + r * rh;
          Sketch.rrect(ctx, T.x + 5, y0 + 4, T.w - 10, rh - 8, 7, r % 2 ? '#d9bc8e' : '#dec497');
          if (this.building) return;
          if (R.a == null) Sketch.text(ctx, 'empty pigeonhole', T.x + T.w / 2, y0 + rh / 2 + 6, { size: 17, align: 'center', color: 'rgba(46,33,27,0.4)' });
          else {
            drawTag(ctx, R.a, R.ia.x, R.ia.y);
            if (R.b == null) drawTag(ctx, this.S - R.a, this.rowXY(r, 1).x, this.rowXY(r, 1).y, { ghost: true });
            else drawTag(ctx, R.b, R.ib.x, R.ib.y);
          }
        });
        if (this.building) this.pool.forEach((it) => {
          const on = this.sel.has(it.id);
          if (on) Sketch.rrect(ctx, it.x - 36, it.y - 21, 72, 42, 8, 'rgba(214,166,72,0.85)');
          drawTag(ctx, it.v, it.x, it.y - (on ? 3 : 0), { alpha: on ? 1 : 0.5 });
        });
      }
      if (this.started && !this.truth && !this.building) {
        Sketch.text(ctx, 'FILE EACH DRAW INTO ITS PIGEONHOLE', T.x + T.w / 2, 18, { size: 16, font: 'disp', align: 'center', color: PAL.cream, maxW: T.w });
      }
      const C = this.cur;
      if (C) {
        if (this.mode === 'scarves') drawScarf(ctx, C.v, C.x, C.y, Math.sin(C.t * 5) * 0.05);
        else drawTag(ctx, C.v, C.x, C.y);
      }
      if (this.won && this.bannerT < 99 && !this.truth) {
        const k = Math.min(1, this.bannerT / 0.25);
        ctx.save(); ctx.translate(T.x + T.w / 2, 200); ctx.scale(U.easeOutBack(k), U.easeOutBack(k));
        Sketch.rrect(ctx, -136, -30, 272, 60, 12, PAL.brass);
        Sketch.text(ctx, this.banner, 0, 11, { size: 32, font: 'disp', align: 'center', color: '#fff6e4', maxW: 250 });
        ctx.restore();
      }
      if (this.msgT > 0 && !this.truth) {
        ctx.save(); ctx.globalAlpha *= Math.min(1, this.msgT * 2);
        const lines = Sketch.wrap(ctx, this.msg, 220, 17, 'body');
        const h = 18 + lines.length * 21;
        Sketch.rrect(ctx, 10, 408 - h, 240, h, 10, 'rgba(36,30,26,0.9)');
        lines.forEach((l, i) => Sketch.text(ctx, l, 130, 408 - h + 24 + i * 21, { size: 17, align: 'center', color: PAL.cream }));
        ctx.restore();
      }
    }
    chalk(ctx, p) {
      const Y = PAL.chalkYellow, PK = PAL.chalkPink;
      if (this.mode === 'scarves') {
        const c = this.colors.length, m = this.need, T = this.T, d = this.d;
        this.colors.forEach((k, ci) => {
          const top = this.pileXY(ci, m - 2), bot = this.pileXY(ci, 0);
          const q = U.seg(p, 0.04 + ci * 0.08, 0.14 + ci * 0.08);
          Sketch.chalkRect(ctx, bot.x - 47, top.y - 20, 94, bot.y - top.y + 40, q, PAL.chalk, 3);
          Sketch.chalkText(ctx, String(m - 1), bot.x, top.y - 28, q, { size: 26, align: 'center' });
        });
        Sketch.chalkArrow(ctx, 128, 150, 128, 84, U.seg(p, 0.3, 0.4), Y, 3);
        Sketch.chalkText(ctx, '#' + T + '?', 128, 72, U.seg(p, 0.38, 0.46), { size: 30, align: 'center', color: Y, font: 'disp' });
        const L = [
          ['Worst luck:', PAL.chalk],
          [(m - 1) + ' of each × ' + c + ' colors', PAL.chalk],
          ['= ' + c * (m - 1) + ', still no match', PAL.chalk],
          this.possible ? ['Draw #' + T + ' MUST make ' + m + ' alike ✓', Y] : ['Only ' + d + ' draws: it can dodge! ✗', PK]
        ];
        L.forEach((l, i) => Sketch.chalkText(ctx, l[0], 130, 236 + i * 34, U.seg(p, 0.48 + i * 0.1, 0.58 + i * 0.1), { size: 22, align: 'center', color: l[1], maxW: 244 }));
      } else {
        const S = this.S, P = this.p, d = this.d;
        this.rows.forEach((R, r) => {
          const a = this.rowXY(r, 0), b = this.rowXY(r, 1), q = U.seg(p, 0.04 + r * 0.06, 0.12 + r * 0.06);
          Sketch.chalkPoly(ctx, [[b.x + 38, a.y - 20], [b.x + 46, a.y - 20], [b.x + 46, a.y + 20], [b.x + 38, a.y + 20]], q, PAL.chalk, 3);
          Sketch.chalkText(ctx, '=' + S, b.x + 54, a.y + 8, q, { size: 22 });
          Sketch.chalkCircle(ctx, a.x, a.y, 38, U.seg(p, 0.3 + r * 0.04, 0.38 + r * 0.04), Y, 3);
        });
        const L = this.possible
          ? [[P + ' pairs make ' + S + ':', PAL.chalk], ['they are the ' + P + ' PIGEONHOLES.', PAL.chalk], [d + ' tags = ' + d + ' pigeons ⇒', PAL.chalk], ['some pair gets BOTH ⇒ ' + S + ' ✓', Y]]
          : [['Take ONE from each:', PAL.chalk], ['1 … ' + P + ' (' + d + ' tags)', PAL.chalk], ['No sum of ' + S + '! ✗', PK]];
        L.forEach((l, i) => Sketch.chalkText(ctx, l[0], 130, 200 + i * 36, U.seg(p, 0.55 + i * 0.1, 0.65 + i * 0.1), { size: 22, align: 'center', color: l[1], maxW: 244 }));
      }
    }
    washAlpha() { return 0.5; }
  }

  /* ============================================================= Roof == */
  const SEPS = { '1-4': [0, 1], '4-7': [2, 3], '3-4': [0, 2], '4-5': [1, 3] };
  class Roof extends PropBase {
    constructor(L, c) {
      super(L, c);
      this.kind = 'roof';
      this.n = c.birds; this.side = c.side || 2;
      this.possible = this.n <= 4;
      this.sq = { x: 46, y: 36, s: 304 }; this.ppm = 304 / this.side;
      this.corners = [[46, 36], [350, 36], [46, 340], [350, 340]];
      this.centre = [198, 188];
      this.col = { x: 428, y: 22, w: 86, h: 384 };
      this.birds = [];
      for (let i = 0; i < this.n; i++) {
        const y = this.col.y + this.col.h * (i + 0.5) / this.n + 20;
        const b = new Pigeon(471, y, { s: 0.5, flip: true });
        b.home = { x: 471, y }; b.on = false;
        this.birds.push(b);
      }
      this.dots = [];
      for (let r = 0; r < 3; r++) for (let cc = 0; cc < 3; cc++) this.dots.push([46 + 152 * cc, 36 + 152 * r]);
      this.walls = []; this.sel = -1;
    }
    m(a, b) { return U.dist(a.x, a.y, b.x, b.y) / this.ppm; }
    onRoof() { return this.birds.filter((b) => b.on); }
    pairs() {
      const on = this.onRoof(), out = [];
      for (let i = 0; i < on.length; i++) for (let j = i + 1; j < on.length; j++) out.push({ a: on[i], b: on[j], d: this.m(on[i], on[j]) });
      return out;
    }
    tooClose(d) { return d <= SQRT2 + 1e-9; }
    inSquare(x, y, pad) { const S = this.sq; return x >= S.x - pad && x <= S.x + S.s + pad && y >= S.y - pad && y <= S.y + S.s + pad; }
    spotFree(pt, except) { return !this.birds.some((b) => b !== except && b.on && U.dist(b.x, b.y, pt[0], pt[1]) < 4); }
    place(b, x, y) {
      b.on = true;
      b.hopTo(x, y, 0.34, 34, () => this.emit('drop', x, y));
    }
    sendHome(b) { b.on = false; b.hopTo(b.home.x, b.home.y, 0.34, 30, () => this.emit('drop', b.home.x, b.home.y)); }
    clickBird(b) {
      if (b.on) { this.sendHome(b); return; }
      const spot = this.corners.concat([this.centre]).find((c) => this.spotFree(c, b));
      if (spot) this.place(b, spot[0], spot[1]); else this.emit('bonk', b.x, b.y - 20);
    }
    down(x, y) {
      if (this.truth || this.dispatched || this.building) return;
      const b = this.hitBird(this.birds, x, y, 4);
      if (b) this.press = { b, x0: x, y0: y, dragging: false, ox: b.x - x, oy: b.y - y };
    }
    move(x, y) {
      const P = this.press; if (!P) return;
      if (!P.dragging && U.dist(x, y, P.x0, P.y0) > 6) { P.dragging = true; P.b.dragging = true; P.b.hop = null; }
      if (P.dragging) { P.b.x = x + P.ox; P.b.y = y + P.oy; }
    }
    up(x, y) {
      const P = this.press; if (!P) return;
      this.press = null;
      const b = P.b;
      if (!P.dragging) { this.clickBird(b); return; }
      b.dragging = false;
      const fx = b.x, fy = b.y;
      if (this.inSquare(fx, fy, 14)) {
        const S = this.sq;
        let tx = U.clamp(fx, S.x, S.x + S.s), ty = U.clamp(fy, S.y, S.y + S.s);
        for (const c of this.corners) if (U.dist(fx, fy, c[0], c[1]) <= 26) { tx = c[0]; ty = c[1]; }
        b.on = true; b.hopTo(tx, ty, 0.14, 6, () => this.emit('drop', tx, ty));
      } else this.sendHome(b);
    }
    hover(x, y) {
      if (this.truth || this.dispatched) return null;
      if (this.building) return (this.dotAt(x, y) >= 0 || this.wallAt(x, y) >= 0) ? 'pointer' : null;
      if (this.press && this.press.dragging) return 'grabbing';
      if (this.hitBird(this.birds, x, y, 4)) return 'grab';
      return null;
    }
    solved() {
      if (!this.birds.every((b) => b.on && !b.hop)) return false;
      return this.pairs().every((P) => !this.tooClose(P.d));
    }
    scatter() { this.birds.forEach((b, i) => { if (b.on) { b.on = false; b.hopTo(b.home.x, b.home.y, 0.4, 50, null, i * 0.05); } }); this.emit('flap', 198, 188); }

    /* --- build rooms (DENY) --- */
    startBuild() { this.building = true; this.walls = []; this.sel = -1; }
    dotAt(x, y) { return this.dots.findIndex((d) => U.dist(x, y, d[0], d[1]) <= 18); }
    wallAt(x, y) {
      for (let i = this.walls.length - 1; i >= 0; i--) {
        const w = this.walls[i], A = this.dots[w.a], B = this.dots[w.b];
        if (U.distToSeg(x, y, A[0], A[1], B[0], B[1]) <= 9) return i;
      }
      return -1;
    }
    buildClick(x, y) {
      if (!this.building) return;
      const di = this.dotAt(x, y);
      if (di >= 0) {
        if (this.sel < 0) { this.sel = di; this.emit('tick', this.dots[di][0], this.dots[di][1]); return; }
        if (this.sel === di) { this.sel = -1; return; }
        const a = this.sel, b = di; this.sel = -1;
        const ra = Math.floor(a / 3), ca = a % 3, rb = Math.floor(b / 3), cb = b % 3;
        if (ra !== rb && ca !== cb) { this.emit('bonk', this.dots[b][0], this.dots[b][1]); return; }
        const segs = [];
        if (ra === rb) for (let c = Math.min(ca, cb); c < Math.max(ca, cb); c++) segs.push((ra * 3 + c) + '-' + (ra * 3 + c + 1));
        else for (let r = Math.min(ra, rb); r < Math.max(ra, rb); r++) segs.push((r * 3 + ca) + '-' + ((r + 1) * 3 + ca));
        this.walls.push({ a, b, segs });
        this.emit('chalk', (this.dots[a][0] + this.dots[b][0]) / 2, (this.dots[a][1] + this.dots[b][1]) / 2);
        return;
      }
      const wi = this.wallAt(x, y);
      if (wi >= 0) { const w = this.walls.splice(wi, 1)[0]; this.emit('erase', (this.dots[w.a][0] + this.dots[w.b][0]) / 2, (this.dots[w.a][1] + this.dots[w.b][1]) / 2); return; }
      this.sel = -1;
    }
    rooms() {
      const present = new Set(); this.walls.forEach((w) => w.segs.forEach((s) => present.add(s)));
      const par = [0, 1, 2, 3], f = (i) => (par[i] === i ? i : (par[i] = f(par[i])));
      for (const k in SEPS) if (!present.has(k)) { const [a, b] = SEPS[k]; par[f(a)] = f(b); }
      const groups = {}; for (let i = 0; i < 4; i++) (groups[f(i)] = groups[f(i)] || []).push(i);
      return Object.values(groups);
    }
    buildStatus() {
      const how = 'Click two chalk dots to draw a wall. Click a wall to erase it.';
      if (!this.walls.length) return { ok: false, text: 'Click two chalk dots to draw a wall.', how };
      const R = this.rooms(), big = Math.max.apply(null, R.map((g) => g.length));
      if (R.length < 4) return { ok: false, text: big >= 3 ? 'Rooms too big: 2 × 2 m is 2.83 m across' : 'Rooms too big: 2 × 1 m is 2.24 m across', how };
      if (this.n > 4) return { ok: true, text: '4 rooms, ' + this.n + ' birds ⇒ two share a room ✓', how };
      return { ok: false, text: '4 rooms, ' + this.n + ' birds: nobody has to share a room', how };
    }

    applyTruth() {
      this.truth = true; this.building = false; this.sel = -1; this.press = null;
      this.birds.forEach((b) => { b.dragging = false; b.on = false; });
      if (this.possible) {
        this.walls = [];
        const order = [this.corners[0], this.corners[1], this.corners[3], this.corners[2]];
        this.birds.forEach((b, i) => { b.on = true; b.hopTo(order[i][0], order[i][1], 0.36, 34, null, i * 0.05); });
      } else {
        this.walls = [{ a: 1, b: 7, segs: ['1-4', '4-7'] }, { a: 3, b: 5, segs: ['3-4', '4-5'] }];
        const spots = this.corners.concat([this.centre]);
        this.birds.forEach((b, i) => { const s = spots[i % spots.length]; b.on = true; b.hopTo(s[0], s[1], 0.36, 34, null, i * 0.05); });
      }
    }
    dispatchPoints() { return this.onRoof().map((b) => ({ x: b.x, y: b.y, s: b.s, flip: b.flip })); }
    update(dt) { super.update(dt); this.birds.forEach((b) => b.update(dt)); }

    draw(ctx) {
      const S = this.sq;
      Sketch.rrect(ctx, 0, 0, 560, 420, 10, '#3b6ea5');
      for (let i = 1; i < 4; i++) {
        Sketch.line(ctx, S.x + 76 * i, S.y, S.x + 76 * i, S.y + S.s, 'rgba(255,255,255,0.13)', 1.5);
        Sketch.line(ctx, S.x, S.y + 76 * i, S.x + S.s, S.y + 76 * i, 'rgba(255,255,255,0.13)', 1.5);
      }
      Sketch.rect(ctx, S.x, S.y, S.s, S.s, null, 'rgba(255,255,255,0.85)', 5);
      Sketch.text(ctx, '← 2 m →', S.x + S.s / 2, 26, { size: 18, align: 'center', color: 'rgba(255,255,255,0.85)' });
      ctx.save(); ctx.translate(26, S.y + S.s / 2); ctx.rotate(-Math.PI / 2);
      Sketch.text(ctx, '← 2 m →', 0, 6, { size: 18, align: 'center', color: 'rgba(255,255,255,0.85)' });
      ctx.restore();
      if (!this.truth) Sketch.text(ctx, 'ROOF PLAN · limit > √2 m', S.x + S.s / 2, 378, { size: 19, font: 'disp', align: 'center', color: 'rgba(255,255,255,0.9)' });
      Sketch.rrect(ctx, this.col.x, this.col.y, this.col.w, this.col.h, 8, '#2d5687');
      this.birds.forEach((b) => Sketch.rect(ctx, b.home.x - 20, b.home.y, 40, 5, '#7a5236'));

      if (this.building || this.walls.length) {
        this.walls.forEach((w) => { const A = this.dots[w.a], B = this.dots[w.b]; Sketch.line(ctx, A[0], A[1], B[0], B[1], PAL.chalk, 5); });
      }
      if (this.building) {
        this.dots.forEach((d, i) => {
          Sketch.circle(ctx, d[0], d[1], 7, PAL.chalk);
          if (i === this.sel) Sketch.circle(ctx, d[0], d[1], 13, null, PAL.chalkYellow, 5);
        });
        if (this.rooms().length === 4) this.roomLabels(ctx, 1);
      }

      if (!this.truth && !this.dispatched) {
        const P = this.pairs();
        const bad = P.filter((q) => this.tooClose(q.d));
        if (bad.length) {
          bad.forEach((q) => {
            Sketch.line(ctx, q.a.x, q.a.y - 10, q.b.x, q.b.y - 10, '#ff7b6e', 4);
            const my = (q.a.y + q.b.y) / 2;
            Sketch.text(ctx, q.d.toFixed(2) + ' m', (q.a.x + q.b.x) / 2 + 8, my < 80 ? my + 22 : my - 16, { size: 18, color: '#ffd0cb', font: 'disp' });
          });
          const flagged = new Set(); bad.forEach((q) => { flagged.add(q.a); flagged.add(q.b); });
          flagged.forEach((b) => Sketch.warnTri(ctx, b.x + 16, b.y - 50, 10, '#ffcf4a'));
        } else if (P.length) {
          const q = P.reduce((m, o) => (o.d < m.d ? o : m));
          Sketch.line(ctx, q.a.x, q.a.y - 10, q.b.x, q.b.y - 10, PAL.chalk, 2.5, [8, 7]);
          const my = (q.a.y + q.b.y) / 2;
          Sketch.text(ctx, 'closest ' + q.d.toFixed(2) + ' m', (q.a.x + q.b.x) / 2 + 8, my < 80 ? my + 22 : my - 16, { size: 18, color: PAL.chalk });
        }
      }
      let drag = null;
      for (const b of this.birds) {
        if (this.dispatched && b.on) continue;
        if (b.dragging) { drag = b; continue; }
        b.draw(ctx);
      }
      if (drag) drag.draw(ctx);
    }
    roomLabels(ctx, p) {
      const L = ['①', '②', '③', '④'], C = [[122, 112], [274, 112], [122, 264], [274, 264]];
      C.forEach((c, i) => Sketch.chalkText(ctx, L[i], c[0], c[1] + 12, U.seg(p, i * 0.25, i * 0.25 + 0.25), { size: 34, align: 'center', color: PAL.chalkYellow }));
    }
    chalk(ctx, p) {
      const Y = PAL.chalkYellow;
      if (!this.possible) {
        Sketch.chalkLine(ctx, 198, 36, 198, 340, U.seg(p, 0.02, 0.14), PAL.chalk, 5);
        Sketch.chalkLine(ctx, 46, 188, 350, 188, U.seg(p, 0.14, 0.26), PAL.chalk, 5);
        this.roomLabels(ctx, U.seg(p, 0.26, 0.4));
        Sketch.chalkLine(ctx, 46, 36, 198, 188, U.seg(p, 0.42, 0.54), PAL.chalkPink, 4);
        Sketch.chalkText(ctx, '√2', 140, 100, U.seg(p, 0.52, 0.56), { size: 26, color: PAL.chalkPink, font: 'disp' });
        Sketch.chalkText(ctx, '1 m', 122, 62, U.seg(p, 0.54, 0.58), { size: 20, align: 'center' });
        Sketch.chalkText(ctx, '4 rooms, ' + this.n + ' birds ⇒ two share a room', 198, 378, U.seg(p, 0.6, 0.78), { size: 22, align: 'center', maxW: 390 });
        Sketch.chalkText(ctx, 'same room ⇒ ≤ √2 m apart ✗', 198, 408, U.seg(p, 0.8, 0.95), { size: 22, align: 'center', color: PAL.chalkPink, maxW: 390 });
      } else {
        const on = this.onRoof(); const P = [];
        for (let i = 0; i < on.length; i++) for (let j = i + 1; j < on.length; j++) P.push([on[i], on[j]]);
        P.forEach((q, i) => {
          const a = q[0], b = q[1], k = U.seg(p, 0.05 + i * 0.07, 0.12 + i * 0.07);
          Sketch.chalkLine(ctx, a.x, a.y - 10, b.x, b.y - 10, k, Y, 3);
          const d = this.m(a, b), diag = d > 2.5;
          Sketch.chalkText(ctx, d.toFixed(2) + ' m', (a.x + b.x) / 2 + (diag ? (i % 2 ? -64 : 14) : 6), (a.y + b.y) / 2 - (diag ? (i % 2 ? 30 : -30) : 16), k, { size: 18, color: Y });
        });
        Sketch.chalkText(ctx, 'use the corners: sides 2 m, diagonal 2.83 m', 198, 378, U.seg(p, 0.6, 0.78), { size: 21, align: 'center', maxW: 390 });
        Sketch.chalkText(ctx, 'every pair > √2 m ✓', 198, 408, U.seg(p, 0.8, 0.95), { size: 22, align: 'center', color: Y, maxW: 390 });
      }
    }
    washAlpha() { return 0.4; }
  }

  /* ============================================================ Wires == */
  const WIRE_COL = ['rgba(46,33,27,0.3)', '#3f72c4', '#c0392b'];
  class Wires extends PropBase {
    constructor(L, c) {
      super(L, c);
      this.kind = 'wires';
      this.n = c.birds; this.mode = c.mode || 'ramsey';
      this.possible = this.mode === 'ramsey' ? this.n <= 5 : this.n <= 1;
      this.cx = 214; this.cy = 178; this.R = 132;
      this.pts = [];
      for (let i = 0; i < this.n; i++) { const a = -Math.PI / 2 + Math.PI * 2 * i / this.n; this.pts.push([this.cx + this.R * Math.cos(a), this.cy + this.R * Math.sin(a)]); }
      this.birds = this.pts.map((p) => new Pigeon(p[0], p[1] + 20, { s: 0.55, flip: p[0] > this.cx + 1 }));
      this.edges = [];
      for (let i = 0; i < this.n; i++) for (let j = i + 1; j < this.n; j++) this.edges.push({ i, j, s: 0 });
      this.hoverEdge = -1; this.labels = null;
    }
    edge(i, j) { if (i > j) { const t = i; i = j; j = t; } return this.edges.find((e) => e.i === i && e.j === j); }
    birdAt(x, y) { return this.pts.findIndex((p) => U.dist(x, y, p[0], p[1]) <= 26); }
    edgeAt(x, y) {
      let best = -1, bd = 10;
      this.edges.forEach((e, k) => {
        const A = this.pts[e.i], B = this.pts[e.j];
        if (U.dist(x, y, A[0], A[1]) < 24 || U.dist(x, y, B[0], B[1]) < 24) return;
        const d = U.distToSeg(x, y, A[0], A[1], B[0], B[1]);
        if (d < bd) { bd = d; best = k; }
      });
      return best;
    }
    counts() {
      const c = this.pts.map(() => ({ b: 0, r: 0 }));
      this.edges.forEach((e) => { if (e.s === 1) { c[e.i].b++; c[e.j].b++; } else if (e.s === 2) { c[e.i].r++; c[e.j].r++; } });
      return c;
    }
    mono() {
      const out = [];
      for (let a = 0; a < this.n; a++) for (let b = a + 1; b < this.n; b++) for (let c = b + 1; c < this.n; c++) {
        const s = this.edge(a, b).s;
        if (s && this.edge(a, c).s === s && this.edge(b, c).s === s) out.push([a, b, c, s]);
      }
      return out;
    }
    wired() { return this.edges.filter((e) => e.s).length; }
    down(x, y) {
      if (this.truth || this.dispatched) return;
      const bi = this.birdAt(x, y);
      if (bi >= 0) { const b = this.birds[bi]; if (!b.hop) b.hopTo(b.x, b.y, 0.3, 16); b.coo = 1; this.emit('coo', b.x, b.y - 30); return; }
      const k = this.edgeAt(x, y);
      if (k < 0) return;
      const before = this.mono().length;
      const e = this.edges[k];
      e.s = this.mode === 'ramsey' ? (e.s + 1) % 3 : (e.s ? 0 : 1);
      const A = this.pts[e.i], B = this.pts[e.j];
      if (this.mode === 'ramsey' && this.mono().length > before) this.emit('zap', (A[0] + B[0]) / 2, (A[1] + B[1]) / 2);
      else this.emit('tick', (A[0] + B[0]) / 2, (A[1] + B[1]) / 2);
    }
    hover(x, y) {
      this.hoverEdge = -1;
      if (this.truth || this.dispatched) return null;
      if (this.birdAt(x, y) >= 0) return 'pointer';
      this.hoverEdge = this.edgeAt(x, y);
      return this.hoverEdge >= 0 ? 'pointer' : null;
    }
    solved() {
      if (this.mode === 'ramsey') return this.edges.every((e) => e.s) && this.mono().length === 0;
      const c = this.counts().map((o) => o.b);
      return new Set(c).size === c.length;
    }
    scatter() { this.birds.forEach((b, i) => b.hopTo(b.x, b.y, 0.4, 22, null, i * 0.05)); this.emit('flap', this.cx, this.cy); }
    applyTruth() {
      this.truth = true; this.hoverEdge = -1;
      this.edges.forEach((e) => (e.s = 0));
      if (this.mode === 'ramsey' && this.possible) {
        this.edges.forEach((e) => { e.s = (e.j - e.i === 1 || e.j - e.i === this.n - 1) ? 1 : 2; });
      } else if (this.mode === 'ramsey') {
        [1, 2, 3].forEach((j) => (this.edge(0, j).s = 1));
        for (let j = 4; j < this.n; j++) this.edge(0, j).s = 2;
      } else {
        for (let j = 1; j < this.n; j++) this.edge(0, j).s = 1;
        this.labels = [this.n - 1, 0].concat(Array.from({ length: this.n - 2 }, (_, i) => i + 1));
      }
    }
    dispatchPoints() { return this.birds.map((b) => ({ x: b.x, y: b.y, s: b.s, flip: b.flip })); }
    update(dt) { super.update(dt); this.birds.forEach((b) => b.update(dt)); }
    draw(ctx) {
      Sketch.rrect(ctx, 0, 0, 560, 420, 10, '#d9c29b');
      // legend strip
      const LX = 392;
      Sketch.rrect(ctx, LX, 14, 154, 392, 8, '#7a5638');
      if (!this.truth) {
        const tx = LX + 14, cr = PAL.cream;
        Sketch.text(ctx, 'click a wire:', tx, 44, { size: 20, font: 'disp', color: cr });
        const rows = this.mode === 'ramsey' ? [[0, 'none'], [1, 'Blue (Friends)'], [2, 'Red (Rivals)']] : [[0, 'none'], [1, 'Friends']];
        rows.forEach((r, i) => {
          const y = 76 + i * 30;
          if (r[0] === 0) Sketch.line(ctx, tx, y - 6, tx + 30, y - 6, 'rgba(247,236,212,0.6)', 2, [4, 4]);
          else Sketch.line(ctx, tx, y - 6, tx + 30, y - 6, WIRE_COL[r[0]], 5);
          Sketch.text(ctx, r[1], tx + 38, y, { size: 17, color: cr, maxW: 96 });
        });
        Sketch.text(ctx, this.wired() + ' / ' + this.edges.length + ' wired', LX + 77, 200, { size: 22, font: 'disp', align: 'center', color: cr });
        Sketch.text(ctx, 'GOAL', LX + 77, 248, { size: 18, font: 'disp', align: 'center', color: PAL.sun });
        const goal = this.mode === 'ramsey' ? 'every wire colored, no one-color triangle' : 'every bird a different friend count';
        Sketch.wrap(ctx, goal, 130, 17, 'body').forEach((l, i) => Sketch.text(ctx, l, LX + 77, 274 + i * 21, { size: 17, align: 'center', color: cr }));
      }
      // wires
      const mono = (this.truth || this.dispatched) ? [] : this.mono();
      const hot = new Set();
      mono.forEach((m) => { hot.add(m[0] + '-' + m[1]); hot.add(m[0] + '-' + m[2]); hot.add(m[1] + '-' + m[2]); });
      const flash = 0.5 + 0.5 * Math.sin(this.t * 10);
      this.edges.forEach((e, k) => {
        const A = this.pts[e.i], B = this.pts[e.j];
        if (k === this.hoverEdge) Sketch.line(ctx, A[0], A[1], B[0], B[1], 'rgba(214,166,72,0.7)', 10);
        if (hot.has(e.i + '-' + e.j)) Sketch.line(ctx, A[0], A[1], B[0], B[1], 'rgba(255,229,138,' + (0.85 * flash) + ')', 11);
        if (e.s) Sketch.line(ctx, A[0], A[1], B[0], B[1], WIRE_COL[e.s], 4.5);
        else Sketch.line(ctx, A[0], A[1], B[0], B[1], WIRE_COL[0], 2, [5, 5]);
      });
      // birds
      this.birds.forEach((b) => { if (!this.dispatched) b.draw(ctx); });
      // badges
      if (!this.dispatched && !(this.truth && this.mode === 'degree')) {
        const c = this.counts();
        const deg = c.map((o) => o.b);
        this.pts.forEach((p, i) => {
          const ux = (p[0] - this.cx) / this.R, uy = (p[1] - this.cy) / this.R;
          const bx = p[0] + ux * 46, by = p[1] + uy * 46 + (uy < -0.5 ? -6 : 0);
          if (this.mode === 'ramsey') {
            Sketch.rrect(ctx, bx - 22, by - 10, 21, 20, 5, WIRE_COL[1]);
            Sketch.rrect(ctx, bx + 1, by - 10, 21, 20, 5, WIRE_COL[2]);
            Sketch.text(ctx, String(c[i].b), bx - 11.5, by + 6, { size: 16, font: 'disp', align: 'center', color: '#fff6e4' });
            Sketch.text(ctx, String(c[i].r), bx + 11.5, by + 6, { size: 16, font: 'disp', align: 'center', color: '#fff6e4' });
          } else {
            const clash = deg.filter((d) => d === deg[i]).length > 1;
            Sketch.circle(ctx, bx, by, 13, clash ? PAL.red : PAL.paper);
            Sketch.text(ctx, String(deg[i]), bx, by + 6, { size: 18, font: 'disp', align: 'center', color: clash ? '#fff6e4' : PAL.ink });
          }
        });
      }
      mono.forEach((m) => {
        const P = [this.pts[m[0]], this.pts[m[1]], this.pts[m[2]]];
        const gx = (P[0][0] + P[1][0] + P[2][0]) / 3, gy = (P[0][1] + P[1][1] + P[2][1]) / 3;
        ctx.save(); ctx.globalAlpha *= 0.4 + 0.6 * flash;
        Sketch.warnTri(ctx, gx, gy, 15, '#ffcf4a');
        ctx.restore();
      });
    }
    chalk(ctx, p) {
      const Y = PAL.chalkYellow, PK = PAL.chalkPink, B = PAL.chalkBlue;
      const strip = (lines, a0) => {
        let y = 52;
        lines.forEach((l, i) => {
          const ws = Sketch.wrap(ctx, l[0], 136, 19, 'body');
          ws.forEach((w, j) => Sketch.chalkText(ctx, w, 469, y + j * 23, U.seg(p, a0 + i * 0.1, a0 + i * 0.1 + 0.1), { size: 19, align: 'center', color: l[1] || PAL.chalk }));
          y += ws.length * 23 + 12;
        });
      };
      const P = this.pts;
      if (this.mode === 'ramsey' && this.possible) {
        const ring = P.map((q) => [q[0], q[1]]);
        Sketch.chalkPoly(ctx, ring, U.seg(p, 0.02, 0.3), B, 3, true);
        const star = []; for (let i = 0; i < this.n; i++) star.push(P[(i * 2) % this.n]);
        Sketch.chalkPoly(ctx, star, U.seg(p, 0.3, 0.58), PK, 3, true);
        strip([['Pentagon = Blue', B], ['Star = Red', PK], ['Every triangle uses both colors', PAL.chalk], ['no one-color triangle ✓', Y]], 0.55);
      } else if (this.mode === 'ramsey') {
        P.forEach((q, i) => Sketch.chalkText(ctx, String(i), q[0] + (q[0] >= this.cx ? 28 : -42), q[1] - 22, U.seg(p, 0.02, 0.1), { size: 26, color: i <= 3 ? Y : PAL.chalk, font: 'disp' }));
        Sketch.chalkCircle(ctx, P[0][0], P[0][1], 34, U.seg(p, 0.02, 0.14), Y, 3);
        for (let j = 1; j < this.n; j++) Sketch.chalkLine(ctx, P[0][0], P[0][1], P[j][0], P[j][1], U.seg(p, 0.12 + j * 0.04, 0.2 + j * 0.04), j <= 3 ? B : PK, 3);
        Sketch.chalkPoly(ctx, [P[1], P[2], P[3]], U.seg(p, 0.42, 0.62), Y, 3, true, [9, 7]);
        strip([['Bird 0 has ' + (this.n - 1) + ' wires, 2 colors', PAL.chalk], ['⇒ 3 share a color (Blue)', B], ['Any Blue wire among 1, 2, 3 ⇒ Blue triangle', PAL.chalk], ['All Red ⇒ Red triangle ✗', PK]], 0.5);
      } else {
        const lab = this.labels || [];
        lab.forEach((v, i) => Sketch.chalkText(ctx, String(v), P[i][0] + (P[i][0] >= this.cx ? 30 : -44), P[i][1] - 26, U.seg(p, 0.03 + i * 0.06, 0.09 + i * 0.06), { size: 30, color: i < 2 ? Y : PAL.chalk, font: 'disp' }));
        Sketch.chalkLine(ctx, P[0][0], P[0][1], P[1][0], P[1][1], U.seg(p, 0.38, 0.5), PK, 5);
        const mx = (P[0][0] + P[1][0]) / 2, my = (P[0][1] + P[1][1]) / 2;
        Sketch.chalkText(ctx, '✗', mx + 6, my + 10, U.seg(p, 0.5, 0.54), { size: 34, color: PK, font: 'disp' });
        strip([['Counts must be 0, 1, 2, 3, 4', PAL.chalk], ['The ‘4’ befriends everyone…', Y], ['…including the ‘0’ ✗', PK]], 0.55);
      }
    }
    washAlpha() { return 0.5; }
  }

  /* ============================================================ Props == */
  const Props = {
    Cubbies, Mailbag, Roof, Wires, SCARF, drawScarf, drawTag,
    make(L) {
      const c = L.setup;
      if (L.prop === 'cubbies') return new Cubbies(L, c);
      if (L.prop === 'mailbag') return new Mailbag(L, c);
      if (L.prop === 'roof') return new Roof(L, c);
      return new Wires(L, c);
    }
  };

  global.Pigeon = Pigeon;
  global.Props = Props;
})(window);
