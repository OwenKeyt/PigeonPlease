/* =============================================================================
   Pigeon, Please!  —  js/sketch.js
   Small drawing helpers (shapes, text, chalk, glow, shadow) and the Art slot
   loader. Everything here is drawn PLAIN: flat fills, straight strokes, no
   texture. All pictures come from the artist's PNGs in assets/.
   Exposes globals: Sketch, U, Art (Assets is an alias of Art)
   ============================================================================= */
(function (global) {
  'use strict';

  const PLAIN = true;

  const PAL = {
    ink: '#2e211b', cream: '#f7ecd4', paper: '#fbf3df', terracotta: '#c85a48',
    sun: '#f6d57f', brass: '#d6a648', red: '#c0392b', green: '#4f8a3c', pink: '#f4b6bf',
    chalk: '#f5f2e8', chalkYellow: '#ffe58a', chalkPink: '#ffb3bd', chalkBlue: '#b4dcff'
  };
  const OUTLINE = 'rgba(46,33,27,0.75)';
  const FONT_BODY = '"Patrick Hand", "Comic Sans MS", "Chalkboard SE", cursive';
  const FONT_DISP = '"Chewy", "Comic Sans MS", "Chalkboard SE", cursive';

  /* ------------------------------------------------------------------ U -- */
  const U = {
    clamp: (v, a, b) => (v < a ? a : v > b ? b : v),
    lerp: (a, b, t) => a + (b - a) * t,
    rand: (a, b) => a + Math.random() * (b - a),
    randi: (a, b) => Math.floor(a + Math.random() * (b - a + 1)),
    pick: (arr) => arr[Math.floor(Math.random() * arr.length)],
    dist: (x1, y1, x2, y2) => Math.hypot(x2 - x1, y2 - y1),
    seg: (p, a, b) => U.clamp((p - a) / (b - a), 0, 1),
    inRect: (x, y, r) => x >= r.x && y >= r.y && x <= r.x + r.w && y <= r.y + r.h,
    inCircle: (x, y, cx, cy, r) => (x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r,
    easeOutCubic: (t) => 1 - Math.pow(1 - t, 3),
    easeInCubic: (t) => t * t * t,
    easeInOut: (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2),
    easeOutBack: (t) => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); },
    approach: (cur, target, rate, dt) => cur + (target - cur) * (1 - Math.exp(-rate * dt)),
    distToSeg(px, py, x1, y1, x2, y2) {
      const dx = x2 - x1, dy = y2 - y1, l2 = dx * dx + dy * dy;
      let t = l2 ? ((px - x1) * dx + (py - y1) * dy) / l2 : 0;
      t = U.clamp(t, 0, 1);
      return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
    }
  };

  /* -------------------------------------------------------------- Sketch -- */
  function font(size, kind) { return Math.round(size * 100) / 100 + 'px ' + (kind === 'disp' ? FONT_DISP : FONT_BODY); }

  function rrectPath(ctx, x, y, w, h, r) {
    r = Math.max(0, Math.min(r, w / 2, h / 2));
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.arc(x + w - r, y + r, r, -Math.PI / 2, 0);
    ctx.lineTo(x + w, y + h - r);
    ctx.arc(x + w - r, y + h - r, r, 0, Math.PI / 2);
    ctx.lineTo(x + r, y + h);
    ctx.arc(x + r, y + h - r, r, Math.PI / 2, Math.PI);
    ctx.lineTo(x, y + r);
    ctx.arc(x + r, y + r, r, Math.PI, Math.PI * 1.5);
    ctx.closePath();
  }

  function stroke(ctx, lw, color) {
    ctx.lineWidth = Math.max(1, (lw || 2) * 0.6);
    ctx.strokeStyle = color || OUTLINE;
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    ctx.stroke();
  }

  const Sketch = {
    PLAIN, PAL, OUTLINE, FONT_BODY, FONT_DISP, font,

    rrect(ctx, x, y, w, h, r, fill, line, lw) {
      rrectPath(ctx, x, y, w, h, r);
      if (fill) { ctx.fillStyle = fill; ctx.fill(); }
      if (line) stroke(ctx, lw, line === true ? OUTLINE : line);
    },
    rrectPath,
    rect(ctx, x, y, w, h, fill, line, lw) {
      ctx.beginPath(); ctx.rect(x, y, w, h);
      if (fill) { ctx.fillStyle = fill; ctx.fill(); }
      if (line) stroke(ctx, lw, line === true ? OUTLINE : line);
    },
    circle(ctx, x, y, r, fill, line, lw) {
      ctx.beginPath(); ctx.arc(x, y, Math.max(0, r), 0, Math.PI * 2);
      if (fill) { ctx.fillStyle = fill; ctx.fill(); }
      if (line) stroke(ctx, lw, line === true ? OUTLINE : line);
    },
    ellipse(ctx, x, y, rx, ry, fill, line, lw, rot) {
      ctx.beginPath(); ctx.ellipse(x, y, Math.max(0, rx), Math.max(0, ry), rot || 0, 0, Math.PI * 2);
      if (fill) { ctx.fillStyle = fill; ctx.fill(); }
      if (line) stroke(ctx, lw, line === true ? OUTLINE : line);
    },
    poly(ctx, pts, fill, line, lw, open) {
      ctx.beginPath();
      pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])));
      if (!open) ctx.closePath();
      if (fill) { ctx.fillStyle = fill; ctx.fill(); }
      if (line) stroke(ctx, lw, line === true ? OUTLINE : line);
    },
    line(ctx, x1, y1, x2, y2, color, w, dash) {
      ctx.save();
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
      ctx.strokeStyle = color || PAL.ink; ctx.lineWidth = w || 2; ctx.lineCap = 'round';
      if (dash) ctx.setLineDash(dash);
      ctx.stroke(); ctx.restore();
    },

    /* --- text --- */
    text(ctx, s, x, y, o) {
      o = o || {};
      let size = o.size || 20;
      const kind = o.font || 'body';
      ctx.font = font(size, kind);
      if (o.maxW) {
        let w = ctx.measureText(s).width;
        while (w > o.maxW && size > 6) { size -= 0.5; ctx.font = font(size, kind); w = ctx.measureText(s).width; }
      }
      ctx.textAlign = o.align || 'left';
      ctx.textBaseline = o.base || 'alphabetic';
      const prevA = ctx.globalAlpha;
      if (o.alpha != null) ctx.globalAlpha = prevA * o.alpha;
      ctx.fillStyle = o.color || PAL.ink;
      ctx.fillText(s, x, y);
      ctx.globalAlpha = prevA;
      return size;
    },
    measure(ctx, s, size, kind) { ctx.font = font(size, kind); return ctx.measureText(s).width; },
    fitSize(ctx, s, size, kind, maxW) {
      ctx.font = font(size, kind);
      while (ctx.measureText(s).width > maxW && size > 6) { size -= 0.5; ctx.font = font(size, kind); }
      return size;
    },
    wrap(ctx, s, maxW, size, kind) {
      ctx.font = font(size, kind);
      const words = String(s).split(' ');
      const lines = []; let cur = '';
      for (const w of words) {
        const t = cur ? cur + ' ' + w : w;
        if (ctx.measureText(t).width > maxW && cur) { lines.push(cur); cur = w; } else cur = t;
      }
      if (cur) lines.push(cur);
      return lines;
    },

    /* --- chalk: one clean stroke, revealed by progress p (0..1) --- */
    chalkLine(ctx, x1, y1, x2, y2, p, color, w, dash) {
      if (p <= 0) return;
      p = Math.min(1, p);
      ctx.save();
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x1 + (x2 - x1) * p, y1 + (y2 - y1) * p);
      ctx.strokeStyle = color || PAL.chalk; ctx.lineWidth = w || 3; ctx.lineCap = 'round';
      if (dash) ctx.setLineDash(dash);
      ctx.stroke(); ctx.restore();
    },
    chalkPoly(ctx, pts, p, color, w, closed, dash) {
      if (p <= 0 || pts.length < 2) return;
      const P = closed ? pts.concat([pts[0]]) : pts;
      let total = 0; const lens = [];
      for (let i = 1; i < P.length; i++) { const l = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); lens.push(l); total += l; }
      let left = total * Math.min(1, p);
      ctx.save();
      ctx.beginPath(); ctx.moveTo(P[0][0], P[0][1]);
      for (let i = 1; i < P.length && left > 0; i++) {
        const l = lens[i - 1], k = Math.min(1, left / l);
        ctx.lineTo(P[i - 1][0] + (P[i][0] - P[i - 1][0]) * k, P[i - 1][1] + (P[i][1] - P[i - 1][1]) * k);
        left -= l;
      }
      ctx.strokeStyle = color || PAL.chalk; ctx.lineWidth = w || 3; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      if (dash) ctx.setLineDash(dash);
      ctx.stroke(); ctx.restore();
    },
    chalkRect(ctx, x, y, w, h, p, color, lw) {
      Sketch.chalkPoly(ctx, [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], p, color, lw, true);
    },
    chalkCircle(ctx, x, y, r, p, color, lw) {
      if (p <= 0) return;
      ctx.save(); ctx.beginPath();
      ctx.arc(x, y, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.min(1, p));
      ctx.strokeStyle = color || PAL.chalk; ctx.lineWidth = lw || 3; ctx.lineCap = 'round';
      ctx.stroke(); ctx.restore();
    },
    chalkArrow(ctx, x1, y1, x2, y2, p, color, lw) {
      if (p <= 0) return;
      Sketch.chalkLine(ctx, x1, y1, x2, y2, p, color, lw);
      if (p >= 1) {
        const a = Math.atan2(y2 - y1, x2 - x1), L = 12;
        Sketch.chalkLine(ctx, x2, y2, x2 - L * Math.cos(a - 0.45), y2 - L * Math.sin(a - 0.45), 1, color, lw);
        Sketch.chalkLine(ctx, x2, y2, x2 - L * Math.cos(a + 0.45), y2 - L * Math.sin(a + 0.45), 1, color, lw);
      }
    },
    chalkText(ctx, s, x, y, p, o) {
      if (p <= 0) return;
      o = Object.assign({ size: 22, color: PAL.chalk }, o || {});
      const n = Math.ceil(s.length * Math.min(1, p));
      if (o.align === 'center' && p < 1) {
        // keep centred text anchored where the finished line will sit
        const full = Sketch.fitSize(ctx, s, o.size, o.font, o.maxW || 1e9);
        const w = Sketch.measure(ctx, s, full, o.font);
        Sketch.text(ctx, s.slice(0, n), x - w / 2, y, Object.assign({}, o, { size: full, align: 'left', maxW: 0 }));
        return;
      }
      Sketch.text(ctx, s.slice(0, n), x, y, o);
    },

    /* --- light --- */
    glow(ctx, x, y, r, rgb, a) {
      if (a <= 0) return;
      const g = ctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, 'rgba(' + rgb + ',' + a + ')');
      g.addColorStop(1, 'rgba(' + rgb + ',0)');
      ctx.fillStyle = g;
      ctx.fillRect(x - r, y - r, r * 2, r * 2);
    },
    shadow(ctx, x, y, rx, ry, a) {
      ctx.save();
      ctx.translate(x, y); ctx.scale(1, ry / rx);
      const g = ctx.createRadialGradient(0, 0, 0, 0, 0, rx);
      g.addColorStop(0, 'rgba(30,18,10,' + (a == null ? 0.35 : a) + ')');
      g.addColorStop(1, 'rgba(30,18,10,0)');
      ctx.fillStyle = g;
      ctx.fillRect(-rx, -rx, rx * 2, rx * 2);
      ctx.restore();
    },

    /* --- small flat marks --- */
    warnTri(ctx, x, y, s, color) {
      Sketch.poly(ctx, [[x, y - s], [x + s * 0.95, y + s * 0.7], [x - s * 0.95, y + s * 0.7]], color || '#e2b43a');
      Sketch.text(ctx, '!', x, y + s * 0.55, { size: s * 1.2, font: 'disp', align: 'center', color: PAL.ink });
    },
    tick(ctx, x, y, s, color, lw) {
      Sketch.poly(ctx, [[x - s * 0.5, y], [x - s * 0.1, y + s * 0.45], [x + s * 0.6, y - s * 0.5]], null, color || PAL.red, (lw || 4) / 0.6, true);
    }
  };

  /* ----------------------------------------------------------------- Art -- */
  const Art = {
    slots: {}, order: [], ok: {}, img: {}, version: 0,
    base: 'assets/',
    force: false,        // templates page: always use the stand-ins
    guides: false,       // G: record every drawn slot this frame
    recs: [], staticRecs: [],

    register(key, o) {
      const s = Object.assign({ w: 100, h: 100, group: 'misc', required: false, anchor: null, note: '', guide: null, ph: null }, o || {});
      s.key = key;
      if (!this.slots[key]) this.order.push(key);
      this.slots[key] = s;
      return s;
    },
    load(base) {
      if (base) this.base = base;
      for (const key of this.order) {
        if (this.img[key]) continue;
        const im = new Image();
        this.img[key] = im;
        im.onload = () => { this.ok[key] = true; this.version++; };
        im.onerror = () => { /* missing drawing: the stand-in is used */ };
        im.src = this.base + key + '.png';
      }
    },
    has(key) { return !this.force && !!this.ok[key]; },
    get(key) { return this.has(key) ? this.img[key] : null; },
    draw(ctx, key, x, y, w, h, arg) {
      const s = this.slots[key];
      if (!s) return;
      if (w == null) w = s.w;
      if (h == null) h = s.h;
      if (this.has(key)) ctx.drawImage(this.img[key], x, y, w, h);
      else if (s.ph) {
        ctx.save(); ctx.translate(x, y); ctx.scale(w / s.w, h / s.h);
        s.ph(ctx, arg);
        ctx.restore();
      }
      this.record(ctx, key, x, y, w, h);
    },
    record(ctx, key, x, y, w, h) {
      if (!this.guides) return;
      this.recs.push({ key, m: ctx.getTransform(), x, y, w, h });
    },
    recordStatic(key, x, y, w, h) {
      this.staticRecs = this.staticRecs.filter((r) => r.key !== key);
      this.staticRecs.push({ key, m: null, x, y, w, h });
    },
    requiredCount() { return this.order.filter((k) => this.slots[k].required).length; },
    requiredDone() { return this.order.filter((k) => this.slots[k].required && this.ok[k]).length; },
    // anchor in slot pixels (the table gives anchors in PNG pixels = 2x)
    anchor(key) { const a = this.slots[key] && this.slots[key].anchor; return a ? { x: a[0] / 2, y: a[1] / 2 } : { x: 0, y: 0 }; }
  };

  global.PIGEON_PLAIN = PLAIN;
  global.Sketch = Sketch;
  global.U = U;
  global.Art = Art;
  global.Assets = Art;
})(window);
