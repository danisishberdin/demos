(function () {
  'use strict';

  /* ---------- настройки ---------- */
  /* ================== CONFIG: все параметры эффекта ================== */
  var CONFIG = {
    /* искры */
    sparkCount: 32,          // сколько искр в одном ударе (24–30)
    spreadAngle: 30,         // половина угла веера, градусы от вертикали
    speedMin: 120,            // начальная скорость, px/с
    speedMax: 300,
    drag: 1,               // сопротивление воздуха (1/с)
    sparkLifeMin: 0.4,       // время жизни искры, с
    sparkLifeMax: 1.1,
    gravity: 900,            // px/s²

    /* пол и пятна */
    floorMin: 220,            // глубина пола ниже клика, px
    floorMax: 280,
    scorchChance: 0.45,      // вероятность оставить пятно
    scorchRadiusMin: 3,      // радиус пятна, px
    scorchRadiusMax: 9,
    scorchMinDistance: 5,   // минимум между центрами пятен, px
    maxScorchesPerHit: 7,    // не больше пятен на один удар

    /* дым */
    smokeSize: 4,            // базовый размер спрайта дыма, px

    /* техническое */
    groundGap: 6,
    maxSparks: 520,
    maxScorches: 70,
    maxSmokes: 46,
    bounce: 0.34
  };
  /* ================================================================== */



  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- сеяный рандом (воспроизводимость) ---------- */
  function mulberry32(a) {
    return function () {
      a |= 0; a = a + 0x6D2B79F5 | 0;
      var t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  var rng = mulberry32(20261216);

  /* ---------- canvas ---------- */
  var canvas = document.getElementById('fx');
  var ctx = canvas.getContext('2d');
  var W = 0, H = 0, DPR = 1;

  function resize() {
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth;
    H = window.innerHeight;
    canvas.width = Math.round(W * DPR);
    canvas.height = Math.round(H * DPR);
    canvas.style.width = W + 'px';
    canvas.style.height = H + 'px';
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  }
  resize();
  window.addEventListener('resize', resize, { passive: true });

  function groundY() { return H - CONFIG.groundGap; }

  /* ---------- состояние ---------- */
  var sparks = [];
  var scorches = [];
  var smokes = [];
  var flashes = [];

  /* ---------- текстура дыма ---------- */
  var smokeTex = (function () {
    var S = 128, c = document.createElement('canvas');
    c.width = c.height = S;
    var g = c.getContext('2d');
    var r = g.createRadialGradient(S / 2, S / 2, 4, S / 2, S / 2, S / 2);
    r.addColorStop(0, 'rgba(190,196,204,.55)');
    r.addColorStop(0.45, 'rgba(150,158,168,.28)');
    r.addColorStop(1, 'rgba(120,128,138,0)');
    g.fillStyle = r;
    g.fillRect(0, 0, S, S);
    return c;
  })();

  /* ---------- цвета искры ---------- */
  function heatColor(heat) {
    // heat 1 → белый, 0.55 → оранжевый, 0 → тёмно-красный
    var r, g, b;
    if (heat > 0.55) {
      var k = (heat - 0.55) / 0.45;
      r = 255;
      g = Math.round(140 + 115 * k);
      b = Math.round(20 + 215 * k);
    } else {
      var k2 = heat / 0.55;
      r = Math.round(150 + 105 * k2);
      g = Math.round(30 + 110 * k2);
      b = Math.round(8 + 12 * k2);
    }
    return [r, g, b];
  }

  /* ---------- удар ---------- */
  function addFlash(x, y) {
    flashes.push({ x: x, y: y, age: 0, life: 0.22, size: 19 + rng() * 16 });
  }

  function addSparks(x, y) {
    var n = reduce ? Math.round(CONFIG.sparkCount * 0.4) : CONFIG.sparkCount;
    /* пол для этого удара: ниже клика, но не ниже окна */
    var gy = Math.min(H - CONFIG.groundGap, y + CONFIG.floorMin + rng() * (CONFIG.floorMax - CONFIG.floorMin));
    var quota = { used: 0, max: CONFIG.maxScorchesPerHit };
    for (var i = 0; i < n; i++) {
      if (sparks.length >= CONFIG.maxSparks) sparks.shift();
      // веер вниз: угол 20°…160° от вертикали (ось Y вниз)
      /* веер ±30° от вертикали вниз */
      var a = Math.PI / 2 + (rng() - 0.5) * 2 * CONFIG.spreadAngle * Math.PI / 180;
      var sp = CONFIG.speedMin + rng() * (CONFIG.speedMax - CONFIG.speedMin);
      sparks.push({
        x: x + (rng() - 0.5) * 6,
        y: y + (rng() - 0.5) * 6,
        px: x, py: y,
        vx: Math.cos(a) * sp * 0.55,
        vy: Math.sin(a) * sp + 30,
        life: CONFIG.sparkLifeMin + rng() * (CONFIG.sparkLifeMax - CONFIG.sparkLifeMin),
        maxLife: 0,
        size: 1 + rng() * 1.8,
        hit: false,
        gy: gy + (rng() - 0.5) * 50,
        q: quota
      });
      var s = sparks[sparks.length - 1];
      s.maxLife = s.life;
    }
  }

  function addSmoke(x, y, atGround) {
    var n = atGround ? (rng() < 0.5 ? 1 : 2) : 2;
    for (var i = 0; i < n; i++) {
      if (smokes.length >= CONFIG.maxSmokes) smokes.shift();
      smokes.push({
        x: x + (rng() - 0.5) * 26,
        y: y - rng() * 10,
        vx: (rng() - 0.5) * 22,
        vy: -16 - rng() * 26,
        r: CONFIG.smokeSize * (0.75 + rng() * 0.6),
        grow: CONFIG.smokeSize * 1.6,
        age: 0,
        life: 1.1 + rng() * 1.4,
        a: atGround ? 0.3 : 0.18
      });
    }
  }

  function addScorch(x, y) {
    if (scorches.length >= CONFIG.maxScorches) scorches.shift();
    var r = CONFIG.scorchRadiusMin +
      rng() * (CONFIG.scorchRadiusMax - CONFIG.scorchRadiusMin);
    var pts = [];
    for (var i = 0; i < 14; i++) pts.push(0.78 + rng() * 0.4);
    scorches.push({
      x: x, y: y, r: r, pts: pts,
      age: 0, life: 1 + rng() * 2,
      seed: rng() * 10
    });
  }

  /* ставим пятно только если рядом нет активных (≥21 px) */
  function placeScorch(x, y) {
    var d0 = CONFIG.scorchMinDistance;
    var tries = [0, d0, -d0, d0 * 2, -d0 * 2];
    for (var t = 0; t < tries.length; t++) {
      var cx = x + tries[t];
      var free = true;
      for (var i = 0; i < scorches.length; i++) {
        var s = scorches[i];
        var dx = cx - s.x, dy = y - s.y;
        if (Math.sqrt(dx * dx + dy * dy) < CONFIG.scorchMinDistance) { free = false; break; }
      }
      if (free) { addScorch(cx, y); return true; }
    }
    return false;
  }

  function impact(x, y) {
    addFlash(x, y);
    addSparks(x, y);
    addSmoke(x, y, false);
  }

  /* ---------- шаг симуляции ---------- */
  function update(dt) {
    var gY = groundY();

    /* искры */
    for (var i = sparks.length - 1; i >= 0; i--) {
      var s = sparks[i];
      s.px = s.x; s.py = s.y;

      s.vy += CONFIG.gravity * dt;
      var d = 1 - CONFIG.drag * dt;
      s.vx *= d; s.vy *= d;
      s.x += s.vx * dt;
      s.y += s.vy * dt;

      if (s.y >= s.gy) {
        s.y = s.gy;
        if (!s.hit) {
          s.hit = true;
          if (s.q && s.q.used < s.q.max && rng() < CONFIG.scorchChance) {
            var px2 = s.x + (rng() - 0.5) * 52;
            var ok = placeScorch(px2, s.gy - 2);
            if (ok) {
              s.q.used++;
              addSmoke(px2, s.gy - 2, true);
            }
          }
        }
        s.vy = -Math.abs(s.vy) * CONFIG.bounce;
        s.vx *= 0.62;
        s.life *= 0.82;
      }

      s.life -= dt;
      if (s.life <= 0 || s.x < -80 || s.x > W + 80) sparks.splice(i, 1);
    }

    /* вспышки */
    for (var f = flashes.length - 1; f >= 0; f--) {
      flashes[f].age += dt;
      if (flashes[f].age >= flashes[f].life) flashes.splice(f, 1);
    }

    /* подпалины */
    for (var c = scorches.length - 1; c >= 0; c--) {
      scorches[c].age += dt;
      if (scorches[c].age >= scorches[c].life) scorches.splice(c, 1);
    }

    /* дым */
    for (var m = smokes.length - 1; m >= 0; m--) {
      var sm = smokes[m];
      sm.age += dt;
      sm.x += sm.vx * dt;
      sm.y += sm.vy * dt;
      sm.vx *= 1 - 1.2 * dt;
      sm.r += sm.grow * dt;
      if (sm.age >= sm.life) smokes.splice(m, 1);
    }
  }

  /* ---------- отрисовка ---------- */
  function drawScorches() {
    for (var i = 0; i < scorches.length; i++) {
      var s = scorches[i];
      var k = s.age / s.life;
      var fade = k < 0.72 ? 1 : (1 - k) / 0.28;
      if (fade <= 0) continue;

      /* неровное тёмное тело */
      ctx.globalCompositeOperation = 'source-over';
      ctx.beginPath();
      var n = s.pts.length;
      for (var p = 0; p < n; p++) {
        var a = (p / n) * Math.PI * 2;
        var rr = s.r * s.pts[p] * (1 + 0.06 * Math.sin(k * 3 + p));
        var x = s.x + Math.cos(a) * rr;
        var y = s.y + Math.sin(a) * rr * 0.55;
        if (p === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.fillStyle = 'rgba(132,113,96,' + (0.4 * fade).toFixed(3) + ')';
      ctx.fill();

      /* тёмное обугленное ядро внутри пепла */
      ctx.beginPath();
      for (var p2 = 0; p2 < n; p2++) {
        var a2 = (p2 / n) * Math.PI * 2;
        var rr2 = s.r * 0.58 * s.pts[p2];
        var x2 = s.x + Math.cos(a2) * rr2;
        var y2 = s.y + Math.sin(a2) * rr2 * 0.55;
        if (p2 === 0) ctx.moveTo(x2, y2); else ctx.lineTo(x2, y2);
      }
      ctx.closePath();
      ctx.fillStyle = 'rgba(16,11,8,' + (0.55 * fade).toFixed(3) + ')';
      ctx.fill();

      /* тлеющий центр: сначала ярко, потом гаснет */
      var ember = Math.max(0, 1 - k * 0.7);
      var pulse = 0.75 + 0.25 * Math.sin(s.age * 15 + s.seed);
      if (ember > 0.02) {
        ctx.globalCompositeOperation = 'lighter';
        var g = ctx.createRadialGradient(
          s.x, s.y - s.r * 0.1, 1, s.x, s.y - s.r * 0.1, s.r * 0.95);
        g.addColorStop(0, 'rgba(255,235,190,' + (0.55 * ember * pulse * fade) + ')');
        g.addColorStop(0.35, 'rgba(255,140,40,' + (0.4 * ember * fade) + ')');
        g.addColorStop(1, 'rgba(120,20,0,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.ellipse(s.x, s.y - s.r * 0.1, s.r * 0.95, s.r * 0.6, 0, 0, 6.2832);
        ctx.fill();

        /* чёткое раскалённое ядро — читается как уголёк */
        ctx.fillStyle = 'rgba(255,150,50,' +
          (1.0 * ember * pulse * fade).toFixed(3) + ')';
        ctx.beginPath();
        ctx.arc(s.x, s.y - s.r * 0.15, Math.max(1.4, s.r * 0.42), 0, 6.2832);
        ctx.fill();
      }

      /* тонкая обугленная кромка */
      ctx.globalCompositeOperation = 'source-over';
      ctx.strokeStyle = 'rgba(150,126,104,' + (0.22 * fade) + ')';
      ctx.lineWidth = 1;
      ctx.stroke();
    }
    ctx.globalCompositeOperation = 'source-over';
  }

  function drawSmokes() {
    for (var i = 0; i < smokes.length; i++) {
      var s = smokes[i];
      var k = s.age / s.life;
      var a = s.a * (1 - k) * (k < 0.15 ? k / 0.15 : 1);
      if (a <= 0.004) continue;
      ctx.globalAlpha = a;
      ctx.drawImage(smokeTex, s.x - s.r, s.y - s.r, s.r * 2, s.r * 2);
    }
    ctx.globalAlpha = 1;
  }

  function drawSparks() {
    ctx.globalCompositeOperation = 'lighter';
    ctx.lineCap = 'round';

    for (var i = 0; i < sparks.length; i++) {
      var s = sparks[i];
      var heat = Math.max(0, s.life / s.maxLife);
      var col = heatColor(heat);
      var alpha = Math.min(1, heat * 1.4);

      /* след-чёрточка по направлению движения */
      ctx.strokeStyle = 'rgba(' + col[0] + ',' + col[1] + ',' + col[2] + ',' + alpha + ')';
      ctx.lineWidth = s.size * (0.7 + heat * 1.1);
      ctx.beginPath();
      ctx.moveTo(s.px, s.py);
      ctx.lineTo(s.x, s.y);
      ctx.stroke();

      /* ядро */
      if (heat > 0.25) {
        ctx.fillStyle = 'rgba(' + col[0] + ',' + col[1] + ',' + col[2] + ',' +
          (alpha * 0.9) + ')';
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size * 0.9 * heat, 0, 6.2832);
        ctx.fill();
      }
    }

    /* вспышки удара */
    for (var f = 0; f < flashes.length; f++) {
      var fl = flashes[f];
      var t = fl.age / fl.life;
      var rad = fl.size * (0.4 + t * 2.4);
      var a2 = (1 - t) * 0.95;
      var g = ctx.createRadialGradient(fl.x, fl.y, 0, fl.x, fl.y, rad);
      g.addColorStop(0, 'rgba(255,255,245,' + a2 + ')');
      g.addColorStop(0.25, 'rgba(255,210,120,' + (a2 * 0.8) + ')');
      g.addColorStop(0.6, 'rgba(255,120,20,' + (a2 * 0.35) + ')');
      g.addColorStop(1, 'rgba(120,30,0,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(fl.x, fl.y, rad, 0, 6.2832);
      ctx.fill();
    }

    ctx.globalCompositeOperation = 'source-over';
  }

  function render() {
    ctx.clearRect(0, 0, W, H);
    drawSmokes();       // дым под искрами
    drawScorches();
    drawSparks();
  }

  /* ---------- цикл ---------- */
  var lastT = 0;
  function frame(ts) {
    var dt = Math.min((ts - lastT) / 1000 || 0.016, 1 / 30);
    lastT = ts;
    update(dt);
    render();
    requestAnimationFrame(frame);
  }

  /* ---------- клики ---------- */
  window.addEventListener('pointerdown', function (e) {
    impact(e.clientX, e.clientY);
  }, { passive: true });

  /* ---------- отладочный harness: ?t=0.35 ---------- */
  var params = new URLSearchParams(location.search);
  var freeze = params.get('t');
  if (false && freeze !== null) {
    var end = parseFloat(freeze) || 0;
    rng = mulberry32(20261216);
    // синтетический удар по центру верхней трети
    impact(Math.round(W * 0.5), Math.round(H * 0.34));
    var step = 1 / 60;
    for (var s2 = 0; s2 < end; s2 += step) update(step);
    render();
    window.__ready = true;
  } else {
    lastT = performance.now();
    requestAnimationFrame(frame);
  }

  /* ---------- метрики для автопроверки ---------- */
  window.__fxMetrics = function () {
    var c = canvas;
    var g2 = c.getContext('2d');
    var data = g2.getImageData(0, 0, c.width, c.height).data;
    var minX = 1e9, maxX = -1e9, minY = 1e9, maxY = -1e9, warm = 0;

    for (var i = 0; i < data.length; i += 4) {
      var r = data[i], g = data[i + 1], b = data[i + 2], a = data[i + 3];
      if (a < 12) continue;
      if (r > 120 && r > b + 40 && r >= g) {
        warm++;
        var p = i / 4;
        var x = p % c.width;
        var y = (p / c.width) | 0;
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }

    var bw = warm ? (maxX - minX) / DPR : 0;
    var bh = warm ? (maxY - minY) / DPR : 0;
    var area = Math.max(1, bw * bh);

    var list = [];
    for (var s = 0; s < scorches.length; s++) {
      list.push({
        x: Math.round(scorches[s].x),
        y: Math.round(scorches[s].y),
        r: Math.round(scorches[s].r * 10) / 10
      });
    }
    var minD = 9999;
    for (var i2 = 0; i2 < list.length; i2++) {
      for (var j2 = i2 + 1; j2 < list.length; j2++) {
        var dx = list[i2].x - list[j2].x, dy = list[i2].y - list[j2].y;
        var d = Math.sqrt(dx * dx + dy * dy);
        if (d < minD) minD = d;
      }
    }

    /* геометрия искр: разлёт и плотность */
    var sMinX = 1e9, sMaxX = -1e9, sMinY = 1e9, sMaxY = -1e9;
    for (var q = 0; q < sparks.length; q++) {
      var sq = sparks[q];
      if (sq.x < sMinX) sMinX = sq.x;
      if (sq.x > sMaxX) sMaxX = sq.x;
      if (sq.y < sMinY) sMinY = sq.y;
      if (sq.y > sMaxY) sMaxY = sq.y;
    }
    var sumD = 0, cntD = 0;
    for (var a1 = 0; a1 < sparks.length && a1 < 40; a1++) {
      var best = 1e9;
      for (var b1 = 0; b1 < sparks.length; b1++) {
        if (a1 === b1) continue;
        var dx1 = sparks[a1].x - sparks[b1].x;
        var dy1 = sparks[a1].y - sparks[b1].y;
        var d1 = Math.sqrt(dx1 * dx1 + dy1 * dy1);
        if (d1 < best) best = d1;
      }
      if (best < 1e8) { sumD += best; cntD++; }
    }

    return {
      sparks: sparks.length,
      sparkW: sparks.length ? Math.round(sMaxX - sMinX) : 0,
      sparkH: sparks.length ? Math.round(sMaxY - sMinY) : 0,
      avgNearest: cntD ? Math.round(sumD / cntD * 10) / 10 : null,
      warm: warm,
      bboxW: Math.round(bw),
      bboxH: Math.round(bh),
      fill: +(warm / area).toFixed(4),
      scorches: list.length,
      scorchList: list,
      minDist: minD === 9999 ? null : Math.round(minD),
      smokes: smokes.length,
      cfg: {
        sparksPerHit: CONFIG.sparkCount,
        drag: CONFIG.drag
      }
    };
  };

  /* ---------- API ---------- */
  window.SparkFX = {
    hit: function (x, y) { impact(x, y); },
    clear: function () { sparks.length = 0; scorches.length = 0; smokes.length = 0; flashes.length = 0; }
  };
})();
