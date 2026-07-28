/**
 * باغ تورنگ — پس‌زمینه آسمان شب (حالت تاریک) — سراسری
 * ستاره‌ها + راه شیری + شهاب هر ۱۰ ثانیه
 */
(function () {
  "use strict";

  /* جلوگیری از بارگذاری دوباره */
  if (window.ToorangNightSky && window.ToorangNightSky.__booted) {
    window.ToorangNightSky.sync();
    return;
  }

  var wrap = null;
  var canvas = null;
  var ctx = null;
  var w = 0;
  var h = 0;
  var dpr = 1;
  var stars = [];
  var milky = [];
  var meteors = [];
  var raf = 0;
  var meteorTimeout = 0;
  var meteorInterval = 0;
  var running = false;
  var reducedMotion = false;

  function prefersReducedMotion() {
    return window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }

  function ensureDOM() {
    wrap = document.getElementById("nightSky");
    if (wrap) {
      canvas = wrap.querySelector("canvas") || canvas;
      if (canvas) ctx = canvas.getContext("2d", { alpha: false });
      return;
    }
    if (!document.body) return;

    wrap = document.createElement("div");
    wrap.id = "nightSky";
    wrap.className = "night-sky";
    wrap.setAttribute("aria-hidden", "true");
    canvas = document.createElement("canvas");
    canvas.id = "nightSkyCanvas";
    canvas.className = "night-sky__canvas";
    wrap.appendChild(canvas);
    document.body.insertBefore(wrap, document.body.firstChild);
    ctx = canvas.getContext("2d", { alpha: false });
  }

  function resize() {
    if (!canvas || !ctx) return;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = Math.max(window.innerWidth || 1, 1);
    h = Math.max(window.innerHeight || 1, 1);
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    canvas.style.width = w + "px";
    canvas.style.height = h + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    buildField();
  }

  function buildField() {
    var area = w * h;
    var starCount = Math.min(480, Math.max(200, Math.floor(area / 5000)));
    stars = [];
    var i;
    for (i = 0; i < starCount; i++) {
      stars.push({
        x: Math.random() * w,
        y: Math.random() * h,
        r: Math.random() < 0.85 ? 0.4 + Math.random() * 0.9 : 1.1 + Math.random() * 1.2,
        a: 0.28 + Math.random() * 0.62,
        tw: Math.random() * Math.PI * 2,
        ts: 0.004 + Math.random() * 0.012,
      });
    }

    milky = [];
    var bandCount = Math.min(1000, Math.max(450, Math.floor(area / 2600)));
    var cx = w * 0.55;
    var cy = h * 0.42;
    var angle = -0.55;
    var cos = Math.cos(angle);
    var sin = Math.sin(angle);
    for (i = 0; i < bandCount; i++) {
      var along = (Math.random() - 0.5) * Math.max(w, h) * 1.35;
      var across = (Math.random() - 0.5) * Math.min(w, h) * 0.22;
      across *= 0.35 + Math.random() * 0.9;
      var x = cx + along * cos - across * sin;
      var y = cy + along * sin + across * cos;
      if (x < -40 || y < -40 || x > w + 40 || y > h + 40) continue;
      milky.push({
        x: x,
        y: y,
        r: 0.3 + Math.random() * 1.4,
        a: 0.035 + Math.random() * 0.1,
      });
    }
  }

  function drawBackground() {
    var g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, "#05060f");
    g.addColorStop(0.35, "#070b18");
    g.addColorStop(0.7, "#0a0c16");
    g.addColorStop(1, "#050508");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    var mx = w * 0.55;
    var my = h * 0.42;
    var rg = ctx.createRadialGradient(mx, my, 0, mx, my, Math.max(w, h) * 0.55);
    rg.addColorStop(0, "rgba(70, 78, 120, 0.14)");
    rg.addColorStop(0.35, "rgba(50, 55, 90, 0.08)");
    rg.addColorStop(0.7, "rgba(30, 35, 60, 0.03)");
    rg.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = rg;
    ctx.fillRect(0, 0, w, h);

    ctx.save();
    ctx.translate(mx, my);
    ctx.rotate(-0.55);
    var band = ctx.createLinearGradient(0, -h * 0.15, 0, h * 0.15);
    band.addColorStop(0, "rgba(0,0,0,0)");
    band.addColorStop(0.35, "rgba(90, 95, 140, 0.06)");
    band.addColorStop(0.5, "rgba(120, 115, 150, 0.09)");
    band.addColorStop(0.65, "rgba(90, 95, 140, 0.06)");
    band.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = band;
    ctx.fillRect(-Math.max(w, h), -h * 0.18, Math.max(w, h) * 2, h * 0.36);
    ctx.restore();
  }

  function drawStars(t) {
    var i;
    var s;
    for (i = 0; i < milky.length; i++) {
      s = milky[i];
      ctx.beginPath();
      ctx.fillStyle = "rgba(200, 205, 230," + s.a + ")";
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }

    for (i = 0; i < stars.length; i++) {
      s = stars[i];
      var twinkle = reducedMotion ? 1 : 0.72 + 0.28 * Math.sin(t * s.ts + s.tw);
      var alpha = s.a * twinkle;
      ctx.beginPath();
      ctx.fillStyle = "rgba(230, 235, 255," + alpha + ")";
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
      if (s.r > 1.2) {
        ctx.beginPath();
        ctx.fillStyle = "rgba(255, 255, 255," + alpha * 0.25 + ")";
        ctx.arc(s.x, s.y, s.r * 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  function spawnMeteor() {
    if (!running || reducedMotion || w < 1) return;
    var side = Math.floor(Math.random() * 3);
    var x;
    var y;
    var angle;
    if (side === 0) {
      x = Math.random() * w * 0.9;
      y = -20;
      angle = 0.35 + Math.random() * 0.55;
    } else if (side === 1) {
      x = -30;
      y = Math.random() * h * 0.45;
      angle = 0.25 + Math.random() * 0.45;
    } else {
      x = w * 0.2 + Math.random() * w * 0.7;
      y = Math.random() * h * 0.25;
      angle = 0.4 + Math.random() * 0.5;
    }
    meteors.push({
      x: x,
      y: y,
      vx: Math.cos(angle) * (7 + Math.random() * 5),
      vy: Math.sin(angle) * (7 + Math.random() * 5),
      len: 55 + Math.random() * 90,
      life: 1,
      decay: 0.014 + Math.random() * 0.01,
      width: 1 + Math.random() * 1.2,
    });
  }

  function drawMeteors() {
    var i;
    for (i = meteors.length - 1; i >= 0; i--) {
      var m = meteors[i];
      m.x += m.vx;
      m.y += m.vy;
      m.life -= m.decay;

      if (m.life <= 0 || m.x > w + 80 || m.y > h + 80) {
        meteors.splice(i, 1);
        continue;
      }

      var tx = m.x - m.vx * (m.len / 10);
      var ty = m.y - m.vy * (m.len / 10);
      var grad = ctx.createLinearGradient(tx, ty, m.x, m.y);
      grad.addColorStop(0, "rgba(255,255,255,0)");
      grad.addColorStop(0.4, "rgba(210, 220, 255," + 0.15 * m.life + ")");
      grad.addColorStop(1, "rgba(255, 255, 255," + 0.55 * m.life + ")");

      ctx.strokeStyle = grad;
      ctx.lineWidth = m.width;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(tx, ty);
      ctx.lineTo(m.x, m.y);
      ctx.stroke();

      ctx.beginPath();
      ctx.fillStyle = "rgba(255,255,255," + 0.45 * m.life + ")";
      ctx.arc(m.x, m.y, m.width * 1.1, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function frame(t) {
    if (!running || !ctx) return;
    drawBackground();
    drawStars(t * 0.001);
    drawMeteors();
    raf = requestAnimationFrame(frame);
  }

  function startMeteorInterval() {
    stopMeteorInterval();
    meteorTimeout = window.setTimeout(function () {
      spawnMeteor();
      meteorInterval = window.setInterval(spawnMeteor, 10000);
    }, 2000 + Math.random() * 3000);
  }

  function stopMeteorInterval() {
    if (meteorTimeout) {
      clearTimeout(meteorTimeout);
      meteorTimeout = 0;
    }
    if (meteorInterval) {
      clearInterval(meteorInterval);
      meteorInterval = 0;
    }
  }

  function start() {
    reducedMotion = prefersReducedMotion();
    ensureDOM();
    if (!wrap || !ctx) return;

    wrap.classList.add("is-active");
    document.documentElement.classList.add("has-night-sky");
    document.body.classList.add("has-night-sky");

    if (running) {
      resize();
      return;
    }

    resize();
    running = true;
    meteors = [];

    if (!reducedMotion) {
      raf = requestAnimationFrame(frame);
      startMeteorInterval();
    } else {
      drawBackground();
      drawStars(0);
    }
  }

  function stop() {
    running = false;
    stopMeteorInterval();
    if (raf) {
      cancelAnimationFrame(raf);
      raf = 0;
    }
    meteors = [];
    if (wrap) wrap.classList.remove("is-active");
    document.documentElement.classList.remove("has-night-sky");
    if (document.body) document.body.classList.remove("has-night-sky");
  }

  function sync() {
    var dark = document.documentElement.getAttribute("data-theme") === "dark";
    if (dark) start();
    else stop();
  }

  window.addEventListener("resize", function () {
    if (running) resize();
  });

  if (window.matchMedia) {
    var mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    var onMotion = function () {
      if (document.documentElement.getAttribute("data-theme") === "dark") {
        stop();
        start();
      }
    };
    if (mq.addEventListener) mq.addEventListener("change", onMotion);
    else if (mq.addListener) mq.addListener(onMotion);
  }

  var obs = new MutationObserver(sync);
  obs.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

  window.ToorangNightSky = {
    start: start,
    stop: stop,
    sync: sync,
    spawnMeteor: spawnMeteor,
    __booted: true,
  };

  function boot() {
    ensureDOM();
    sync();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
