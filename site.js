/* birdzz — shared site script */
(function () {
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Sticky nav state + mobile menu */
  var nav = document.querySelector('.nav');
  if (nav) {
    var onScroll = function () { nav.classList.toggle('is-scrolled', window.scrollY > 10); };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    var menuBtn = nav.querySelector('.menu-btn');
    if (menuBtn) {
      menuBtn.addEventListener('click', function () {
        var open = nav.classList.toggle('open');
        menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      });
      nav.querySelectorAll('.nav-links a').forEach(function (a) {
        a.addEventListener('click', function () { nav.classList.remove('open'); menuBtn.setAttribute('aria-expanded', 'false'); });
      });
    }
  }

  /* Reveal on scroll */
  var els = document.querySelectorAll('.reveal');
  if (!('IntersectionObserver' in window) || reduce) {
    els.forEach(function (e) { e.classList.add('in'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px' });
    els.forEach(function (e) { io.observe(e); });
  }

  /* Hero wings drift toward each other as you scroll */
  var wings = document.querySelectorAll('.hero-wing');
  if (wings.length && !reduce) {
    var tick = false;
    var update = function () {
      var p = Math.min(1, Math.max(0, window.scrollY / (window.innerHeight * 0.7)));
      wings.forEach(function (w) { w.style.setProperty('--p', p.toFixed(3)); });
      tick = false;
    };
    window.addEventListener('scroll', function () { if (!tick) { tick = true; requestAnimationFrame(update); } }, { passive: true });
    update();
  }

  /* Copy email buttons */
  document.querySelectorAll('.copy').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var text = btn.getAttribute('data-copy');
      var label = btn.textContent;
      var done = function () { btn.textContent = 'Copied!'; setTimeout(function () { btn.textContent = label; }, 1600); };
      var fallback = function () {
        var t = document.createElement('textarea');
        t.value = text; t.setAttribute('readonly', ''); t.style.position = 'fixed'; t.style.opacity = '0';
        document.body.appendChild(t); t.select();
        try { document.execCommand('copy'); done(); } catch (e) {}
        document.body.removeChild(t);
      };
      if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).then(done, fallback);
      else fallback();
    });
  });

  /* Legal TOC highlight */
  var tocLinks = document.querySelectorAll('.toc a');
  if (tocLinks.length && 'IntersectionObserver' in window) {
    var map = {};
    tocLinks.forEach(function (a) { map[a.getAttribute('href').slice(1)] = a; });
    var tio = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          tocLinks.forEach(function (a) { a.classList.remove('is-active'); });
          var a = map[en.target.id]; if (a) a.classList.add('is-active');
        }
      });
    }, { rootMargin: '-20% 0px -70% 0px' });
    Object.keys(map).forEach(function (id) { var h = document.getElementById(id); if (h) tio.observe(h); });
  }

  /* ---------- This or That demo ---------- */
  var game = document.getElementById('game');
  if (game) {
    var Q = [
      ['Forehead kisses', 'neck kisses'], ['Sunrise walk', 'midnight drive'], ['Breakfast in bed', 'dinner out'],
      ['Love letter', 'voice note'], ['Beach trip', 'cabin weekend'], ['Movie night', 'game night'],
      ['Slow dance', 'road trip'], ['Spoon', 'be spooned'], ['Matching hoodies', 'matching rings'],
      ['Cook together', 'order in'], ['Morning texts', 'goodnight calls'], ['Surprise date', 'planned date']
    ];
    var COLORS = ['#A9B6F7', '#FF9CC8', '#FFD978', '#A6E6CC', '#FFB59A'];
    var cap = function (s) { return s.charAt(0).toUpperCase() + s.slice(1); };
    var card = game.querySelector('.qcard');
    var qEl = game.querySelector('.qcard-q');
    var noEl = game.querySelector('[data-no]');
    var btns = game.querySelectorAll('.choice');
    var result = game.querySelector('.play-result');
    var idx = 0;

    var render = function () {
      var q = Q[idx];
      qEl.textContent = cap(q[0]) + ' or ' + q[1] + '?';
      noEl.textContent = 'NO. ' + String(idx + 1).padStart(2, '0');
      card.style.setProperty('--c', COLORS[idx % COLORS.length]);
      btns[0].textContent = cap(q[0]); btns[1].textContent = cap(q[1]);
      btns.forEach(function (b) { b.disabled = false; b.classList.remove('is-you', 'is-partner'); b.removeAttribute('aria-pressed'); });
      result.innerHTML = '';
    };

    var burst = function (from) {
      if (reduce) return;
      var r = from.getBoundingClientRect(), g = game.getBoundingClientRect();
      for (var i = 0; i < 12; i++) {
        var s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        s.setAttribute('class', 'burst'); s.setAttribute('viewBox', '0 0 24 24');
        s.innerHTML = '<path fill="currentColor" d="M12 21s-7.5-4.6-9.5-9.2C1 8.4 3.3 5 6.8 5c2 0 3.6 1.1 5.2 3 1.6-1.9 3.2-3 5.2-3 3.5 0 5.8 3.4 4.3 6.8C19.5 16.4 12 21 12 21z"/>';
        s.style.left = (r.left - g.left + r.width / 2 - 11) + 'px';
        s.style.top = (r.top - g.top + r.height / 2 - 11) + 'px';
        var a = Math.random() * Math.PI * 2, d = 60 + Math.random() * 90;
        s.style.setProperty('--dx', Math.cos(a) * d + 'px');
        s.style.setProperty('--dy', Math.sin(a) * d - 40 + 'px');
        s.style.setProperty('--rot', (Math.random() * 80 - 40) + 'deg');
        if (i % 3 === 0) s.style.color = '#FFD978';
        game.appendChild(s);
        setTimeout(function (n) { return function () { n.remove(); }; }(s), 1200);
      }
    };

    btns.forEach(function (b, i) {
      b.addEventListener('click', function () {
        var q = Q[idx];
        btns.forEach(function (x) { x.disabled = true; });
        b.classList.add('is-you'); b.setAttribute('aria-pressed', 'true');
        result.innerHTML = 'You picked <b>' + cap(q[i]) + '</b>. Waiting for your lovebird…';
        setTimeout(function () {
          var p = Math.random() < 0.6 ? i : 1 - i;
          btns[p].classList.add('is-partner');
          if (p === i) {
            result.innerHTML = 'They picked <b>' + cap(q[p]) + '</b> too.<br><span class="match">It’s a match!</span>';
            burst(b);
          } else {
            result.innerHTML = 'They picked <b>' + cap(q[p]) + '</b>.<br><span class="match">Something to talk about tonight.</span>';
          }
        }, reduce ? 0 : 900);
      });
    });

    game.querySelector('[data-shuffle]').addEventListener('click', function () {
      var next = idx; while (next === idx) next = Math.floor(Math.random() * Q.length);
      idx = next;
      if (reduce) { render(); return; }
      card.classList.add('is-shuffling');
      setTimeout(function () { render(); card.classList.remove('is-shuffling'); }, 280);
    });
    render();
  }

  /* ---------- Doodle board ---------- */
  var doodle = document.getElementById('doodle');
  if (doodle) {
    var board = doodle.querySelector('.doodle-board');
    var canvas = board.querySelector('canvas');
    var ctx = canvas.getContext('2d');
    var color = '#FFF4EA';
    var drawing = false, last = null, strokes = [];
    var sent = doodle.querySelector('.doodle-sent');

    var size = function () {
      var r = board.getBoundingClientRect(), dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(r.width * dpr); canvas.height = Math.round(r.height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      redraw();
    };
    var line = function (a, b, c, w) {
      ctx.strokeStyle = c; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
    };
    var redraw = function () {
      var r = board.getBoundingClientRect();
      ctx.clearRect(0, 0, r.width, r.height);
      strokes.forEach(function (s) {
        for (var i = 1; i < s.pts.length; i++) line(scale(s.pts[i - 1], r), scale(s.pts[i], r), s.c, s.w * r.width);
        if (s.pts.length === 1) line(scale(s.pts[0], r), scale(s.pts[0], r), s.c, s.w * r.width);
      });
    };
    var scale = function (p, r) { return { x: p.x * r.width, y: p.y * r.height }; };
    var pos = function (e) {
      var r = board.getBoundingClientRect();
      return { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height };
    };

    board.addEventListener('pointerdown', function (e) {
      drawing = true; board.setPointerCapture(e.pointerId);
      last = pos(e);
      strokes.push({ c: color, w: 0.014, pts: [last] });
      doodle.classList.add('is-drawn');
      sent.textContent = '';
      redraw();
    });
    board.addEventListener('pointermove', function (e) {
      if (!drawing) return;
      var p = pos(e), r = board.getBoundingClientRect();
      strokes[strokes.length - 1].pts.push(p);
      line(scale(last, r), scale(p, r), color, 0.014 * r.width);
      last = p;
    });
    var stop = function () { drawing = false; };
    board.addEventListener('pointerup', stop);
    board.addEventListener('pointercancel', stop);

    doodle.querySelectorAll('.swatch').forEach(function (s) {
      s.addEventListener('click', function () {
        color = s.getAttribute('data-color');
        doodle.querySelectorAll('.swatch').forEach(function (x) { x.setAttribute('aria-pressed', 'false'); });
        s.setAttribute('aria-pressed', 'true');
      });
    });
    doodle.querySelector('[data-undo]').addEventListener('click', function () {
      strokes.pop(); redraw();
      if (!strokes.length) doodle.classList.remove('is-drawn');
    });
    doodle.querySelector('[data-clear]').addEventListener('click', function () {
      strokes = []; redraw(); doodle.classList.remove('is-drawn'); sent.textContent = '';
    });
    doodle.querySelector('[data-save]').addEventListener('click', function () {
      sent.textContent = strokes.length
        ? 'Saved! In the app, this would already be on your lovebird’s board and widget.'
        : 'Draw something first. A heart always works.';
    });

    window.addEventListener('resize', size);
    size();
  }
})();
