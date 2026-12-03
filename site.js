/* Author's Partnership: interactions. No dependencies. */
(function () {
  'use strict';
  var d = document, root = d.documentElement;
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia && matchMedia('(hover:hover) and (pointer:fine)').matches;
  function $(s, c) { return (c || d).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || d).querySelectorAll(s)); }
  function store(k, v) { try { if (v === undefined) return sessionStorage.getItem(k); if (v === null) sessionStorage.removeItem(k); else sessionStorage.setItem(k, v); } catch (e) {} return null; }
  var PLAY = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4.5v15a1 1 0 0 0 1.5.86l12.5-7.5a1 1 0 0 0 0-1.72L8.5 3.64A1 1 0 0 0 7 4.5z"/></svg>';

  /* ---------- nav ---------- */
  var nav = $('.nav'), menuBtn = $('.menu-btn');
  if (menuBtn && nav) {
    menuBtn.addEventListener('click', function () {
      var o = nav.classList.toggle('open');
      menuBtn.setAttribute('aria-expanded', o ? 'true' : 'false');
    });
  }
  function onScroll() {
    var y = window.pageYOffset || root.scrollTop;
    if (nav) nav.classList.toggle('scrolled', y > 8);
    var bar = $('.progress');
    if (bar) {
      var h = root.scrollHeight - window.innerHeight;
      bar.style.transform = 'scaleX(' + (h > 0 ? Math.min(1, y / h) : 0) + ')';
    }
  }
  var ticking = false;
  window.addEventListener('scroll', function () {
    if (!ticking) { ticking = true; requestAnimationFrame(function () { onScroll(); ticking = false; }); }
  }, { passive: true });
  onScroll();

  /* ---------- page turn ---------- */
  d.addEventListener('click', function (e) {
    var a = e.target.closest ? e.target.closest('a') : null;
    if (!a) return;
    var href = a.getAttribute('href');
    if (!href || a.target === '_blank' || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    if (/^(https?:|mailto:|tel:|#)/i.test(href)) return;
    if (!/\.html?($|[#?])/i.test(href)) return;
    if (reduce) return;
    e.preventDefault();
    store('ap-nav', '1');
    root.classList.add('leaving');
    setTimeout(function () { location.href = a.href; }, 520);
  });
  window.addEventListener('pageshow', function (ev) { if (ev.persisted) root.classList.remove('leaving'); });

  /* ---------- cursor light ---------- */
  if (fine && !reduce) {
    var mx = 0, my = 0, mt = false;
    window.addEventListener('pointermove', function (e) {
      mx = e.clientX; my = e.clientY;
      if (!mt) { mt = true; requestAnimationFrame(function () { root.style.setProperty('--mx', mx + 'px'); root.style.setProperty('--my', my + 'px'); mt = false; }); }
    }, { passive: true });
  }

  /* ---------- drifting sparks ---------- */
  var cv = $('#ink');
  if (cv && cv.getContext && !reduce) {
    var cx = cv.getContext('2d'), W = 0, H = 0, P = [], dpr = Math.min(2, window.devicePixelRatio || 1);
    var size = function () { W = window.innerWidth; H = window.innerHeight; cv.width = W * dpr; cv.height = H * dpr; cx.setTransform(dpr, 0, 0, dpr, 0, 0); };
    size(); window.addEventListener('resize', size);
    var n = W < 700 ? 22 : 42;
    for (var i = 0; i < n; i++) P.push({ x: Math.random() * W, y: Math.random() * H, r: Math.random() * 2 + .6, s: Math.random() * .25 + .08, t: Math.random() * 6.28, g: Math.random() < .35 });
    var run = true;
    d.addEventListener('visibilitychange', function () { run = !d.hidden; if (run) requestAnimationFrame(tick); });
    var tick = function () {
      if (!run) return;
      cx.clearRect(0, 0, W, H);
      for (var k = 0; k < P.length; k++) {
        var p = P[k]; p.y -= p.s; p.t += .015; p.x += Math.sin(p.t) * .18;
        if (p.y < -6) { p.y = H + 6; p.x = Math.random() * W; }
        cx.globalAlpha = .25 + Math.sin(p.t * 2) * .2 + .2;
        cx.fillStyle = p.g ? '#ffd88a' : '#cfe0ff';
        cx.beginPath(); cx.arc(p.x, p.y, p.r, 0, 6.283); cx.fill();
      }
      requestAnimationFrame(tick);
    };
    tick();
  }

  /* ---------- reveal + counters ---------- */
  var els = $$('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (en) {
      en.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('in'); io.unobserve(x.target); } });
    }, { threshold: .12, rootMargin: '0px 0px -4% 0px' });
    els.forEach(function (el) { io.observe(el); });
    var cio = new IntersectionObserver(function (en) {
      en.forEach(function (x) {
        if (!x.isIntersecting) return;
        cio.unobserve(x.target);
        var el = x.target, end = parseInt(el.getAttribute('data-count'), 10), t0 = null;
        if (reduce) return;
        (function step(t) { if (!t0) t0 = t; var k = Math.min(1, (t - t0) / 1300), e = 1 - Math.pow(1 - k, 3); el.textContent = Math.round(end * e); if (k < 1) requestAnimationFrame(step); })(performance.now());
      });
    }, { threshold: .6 });
    $$('[data-count]').forEach(function (el) { cio.observe(el); });
  } else { els.forEach(function (el) { el.classList.add('in'); }); }

  /* ---------- hero: rotating genre word + parallax ---------- */
  var rot = $('.rot');
  if (rot && !reduce) {
    var words = (rot.getAttribute('data-words') || '').split('|'), wi = 0;
    if (words.length > 1) setInterval(function () {
      rot.classList.add('swap');
      setTimeout(function () { wi = (wi + 1) % words.length; rot.textContent = words[wi]; rot.classList.remove('swap'); }, 360);
    }, 2600);
  }
  var stage = $('.stage');
  if (stage && fine && !reduce) {
    var hero = stage.closest('.hero') || stage;
    hero.addEventListener('pointermove', function (e) {
      var r = hero.getBoundingClientRect();
      stage.style.setProperty('--px', (((e.clientX - r.left) / r.width) - .5) * 2);
      stage.style.setProperty('--py', (((e.clientY - r.top) / r.height) - .5) * 2);
    });
    hero.addEventListener('pointerleave', function () { stage.style.setProperty('--px', 0); stage.style.setProperty('--py', 0); });
  }

  /* ---------- tilt + magnetic ---------- */
  if (fine && !reduce) {
    $$('[data-tilt]').forEach(function (el) {
      var t = $('.cover-art', el) || $('.portrait-frame', el) || el;
      el.addEventListener('pointermove', function (e) {
        var r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        t.style.transform = 'perspective(800px) rotateY(' + ((x - .5) * 18).toFixed(2) + 'deg) rotateX(' + ((.5 - y) * 14).toFixed(2) + 'deg) translateZ(8px)';
        t.style.setProperty('--gx', (x * 100) + '%'); t.style.setProperty('--gy', (y * 100) + '%');
      });
      el.addEventListener('pointerleave', function () { t.style.transform = ''; });
    });
    $$('.btn-gold,.btn-ghost').forEach(function (b) {
      b.addEventListener('pointermove', function (e) {
        var r = b.getBoundingClientRect();
        b.style.transform = 'translate(' + ((e.clientX - r.left - r.width / 2) * .12).toFixed(1) + 'px,' + ((e.clientY - r.top - r.height / 2) * .22).toFixed(1) + 'px)';
      });
      b.addEventListener('pointerleave', function () { b.style.transform = ''; });
    });
  }

  /* ---------- overlay helpers ---------- */
  var overlay = null, lastFocus = null, onKey = null;
  function closeOverlay() {
    if (!overlay) return;
    var v = $('video', overlay); if (v) { try { v.pause(); } catch (e) {} v.removeAttribute('src'); v.load(); }
    overlay.remove(); overlay = null; d.body.style.overflow = '';
    d.removeEventListener('keydown', onKey);
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  function openOverlay(html, keyHandler) {
    closeOverlay();
    lastFocus = d.activeElement;
    overlay = d.createElement('div'); overlay.className = 'overlay'; overlay.setAttribute('role', 'dialog'); overlay.setAttribute('aria-modal', 'true');
    overlay.innerHTML = html + '<button class="ov-btn ov-close" aria-label="Close">&times;</button>';
    d.body.appendChild(overlay); d.body.style.overflow = 'hidden';
    overlay.addEventListener('click', function (e) { if (e.target === overlay || e.target.classList.contains('ov-close')) closeOverlay(); });
    onKey = function (e) { if (e.key === 'Escape') closeOverlay(); else if (keyHandler) keyHandler(e); };
    d.addEventListener('keydown', onKey);
    var c = $('.ov-close', overlay); if (c) c.focus();
    return overlay;
  }
  function esc(s) { return String(s || '').replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  /* lightbox */
  var lbItems = [], lbIdx = 0;
  function showLb() {
    var it = lbItems[lbIdx], cover = it.getAttribute('data-group') === 'covers';
    var multi = lbItems.length > 1;
    openOverlay('<div class="ov-box ' + (cover ? 'is-cover' : '') + '"><img src="' + esc(it.getAttribute('data-full')) + '" alt="' + esc(it.getAttribute('data-title')) + '"><div class="ov-cap"><b>' + esc(it.getAttribute('data-title')) + '</b>' + esc(it.getAttribute('data-meta')) + '</div></div>' +
      (multi ? '<button class="ov-btn ov-prev" aria-label="Previous">&#8249;</button><button class="ov-btn ov-next" aria-label="Next">&#8250;</button>' : ''),
      function (e) { if (e.key === 'ArrowRight') go(1); else if (e.key === 'ArrowLeft') go(-1); });
    if (multi) {
      $('.ov-prev', overlay).addEventListener('click', function () { go(-1); });
      $('.ov-next', overlay).addEventListener('click', function () { go(1); });
    }
  }
  function go(dir) { lbIdx = (lbIdx + dir + lbItems.length) % lbItems.length; showLb(); }
  d.addEventListener('click', function (e) {
    var t = e.target.closest ? e.target.closest('[data-lightbox]') : null;
    if (!t) return;
    var g = t.getAttribute('data-group');
    lbItems = $$('[data-lightbox][data-group="' + g + '"]').filter(function (x) { return x.offsetParent !== null; });
    lbIdx = Math.max(0, lbItems.indexOf(t)); showLb();
  });

  /* theatre (trailer pop-up) */
  d.addEventListener('click', function (e) {
    var t = e.target.closest ? e.target.closest('[data-theatre]') : null;
    if (!t) return;
    var src = t.getAttribute('data-src');
    var ov = openOverlay('<div class="ov-box"><video controls playsinline preload="auto" poster="' + esc(t.getAttribute('data-poster')) + '"></video><div class="ov-cap"><b>' + esc(t.getAttribute('data-title')) + '</b>' + esc(t.getAttribute('data-meta')) + '</div></div>');
    var v = $('video', ov);
    v.addEventListener('error', function () {
      var c = $('.ov-cap', ov); c.innerHTML += '<br>This video could not load in your browser. <a href="' + esc(src) + '" target="_blank" rel="noopener" style="color:#ffe0a0">Open the file directly</a>.';
    });
    v.src = src;
    var p = v.play(); if (p && p.catch) p.catch(function () { /* controls are visible, viewer can press play */ });
  });

  /* ---------- deck: playlist player ---------- */
  $$('.deck').forEach(function (deck) {
    var v = $('video', deck), items = $$('.deck-item', deck), big = $('.deck-play', deck), err = $('.deck-err', deck);
    var tt = $('.deck-title', deck), mm = $('.deck-meta', deck), idx = 0, chain = deck.hasAttribute('data-next');
    function start() {
      var p = v.play();
      if (p && p.catch) p.catch(function () { v.controls = true; deck.classList.add('is-started'); });
    }
    function load(i, go) {
      idx = i; var it = items[i];
      items.forEach(function (x, k) { x.classList.toggle('on', k === i); x.setAttribute('aria-current', k === i ? 'true' : 'false'); });
      err.hidden = true; deck.classList.remove('is-started', 'is-playing'); v.controls = false;
      try { v.pause(); } catch (e) {}
      v.poster = it.getAttribute('data-poster'); v.src = it.getAttribute('data-src');
      tt.textContent = it.getAttribute('data-title'); mm.textContent = it.getAttribute('data-meta');
      $('a', err).href = it.getAttribute('data-src');
      if (go) start();
    }
    items.forEach(function (it, i) { it.addEventListener('click', function () { load(i, true); }); });
    big.addEventListener('click', start);
    v.addEventListener('play', function () { deck.classList.add('is-started', 'is-playing'); v.controls = true; });
    v.addEventListener('pause', function () { deck.classList.remove('is-playing'); });
    v.addEventListener('ended', function () { deck.classList.remove('is-playing'); if (chain && idx < items.length - 1) load(idx + 1, true); });
    v.addEventListener('error', function () { if (v.getAttribute('src')) err.hidden = false; });
    if (items.length) load(0, false);
  });

  /* ---------- portfolio filter ---------- */
  var chips = $$('.fchip');
  if (chips.length) {
    var groups = $$('.grp');
    var apply = function (f, push) {
      chips.forEach(function (c) { c.setAttribute('aria-pressed', c.getAttribute('data-filter') === f ? 'true' : 'false'); });
      groups.forEach(function (g) { g.hidden = !(f === 'all' || g.getAttribute('data-g') === f); });
      if (push) { try { history.replaceState(null, '', f === 'all' ? location.pathname : '#' + f); } catch (e) {} }
    };
    chips.forEach(function (c) { c.addEventListener('click', function () { apply(c.getAttribute('data-filter'), true); }); });
    var h = (location.hash || '').replace('#', '');
    if (h && chips.some(function (c) { return c.getAttribute('data-filter') === h; })) apply(h, false);
  }

  /* ---------- copy buttons ---------- */
  $$('[data-copy]').forEach(function (b) {
    b.addEventListener('click', function () {
      var text = b.getAttribute('data-copy'), label = b.textContent;
      var done = function (m) { b.textContent = m; setTimeout(function () { b.textContent = label; }, 1800); };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () { done('Copied'); }, function () { sel(); });
      } else sel();
      function sel() {
        var code = b.parentNode.querySelector('code');
        if (code) { var r = d.createRange(); r.selectNodeContents(code); var s = getSelection(); s.removeAllRanges(); s.addRange(r); }
        done('Press Ctrl+C');
      }
    });
  });

  /* ---------- pricing: value toggle + quote builder ---------- */
  var sw = $('#valueSwitch');
  if (sw) sw.addEventListener('click', function () {
    var on = sw.getAttribute('aria-pressed') !== 'true';
    sw.setAttribute('aria-pressed', on ? 'true' : 'false');
    var pl = $('.plans'); if (pl) pl.classList.toggle('show-break', on);
  });
  var qb = $('#quote');
  if (qb) {
    var PK = [
      { id: 'starter', name: 'Cover Starter', price: 89, has: { ebook: 1, promo: 1 } },
      { id: 'spotlight', name: 'Author Spotlight', price: 240, has: { ebook: 1, wrap: 1, promo: 3, trailer30: 1 } },
      { id: 'launch', name: 'Full Launch Campaign', price: 1200, has: { ebook: 1, wrap: 1, audio: 1, promo: 10, trailer30: 1, trailer60: 1, vertical: 1, song: 1, brand: 1, series: 1 } }
    ];
    var rows = $$('.q-row', qb), tot = $('#qTotal'), tip = $('#qTip'), lines = $('#qLines'), send = $('#qSend');
    var q = {};
    var fmt = function (n) { return '$' + n.toLocaleString('en-US'); };
    var calc = function () {
      var sum = 0, parts = [], plain = [];
      rows.forEach(function (r) {
        var id = r.getAttribute('data-id'), p = +r.getAttribute('data-price'), c = q[id] || 0;
        $('output', r).textContent = c;
        if (c) { sum += c * p; parts.push('<li>' + c + ' &times; ' + esc(r.getAttribute('data-name')) + ' &middot; ' + fmt(c * p) + '</li>'); plain.push(c + ' x ' + r.getAttribute('data-name') + ' (' + fmt(c * p) + ')'); }
      });
      tot.textContent = fmt(sum);
      lines.innerHTML = parts.join('') || '<li>Nothing selected yet.</li>';
      var best = null;
      if (sum) PK.forEach(function (p) {
        var ok = Object.keys(q).every(function (k) { return !q[k] || (p.has[k] && q[k] <= p.has[k]); });
        if (ok && p.price < sum && (!best || p.price < best.price)) best = p;
      });
      tip.innerHTML = best
        ? '<b>' + esc(best.name) + '</b> includes everything you picked for ' + fmt(best.price) + ', which saves you ' + fmt(sum - best.price) + '. It also adds the other pieces in that package.'
        : (sum ? 'Your selection is priced at the rate card. Add or remove items to see whether a package covers it for less.' : 'Pick the pieces you need. If a package covers them for less, it appears here.');
      send.setAttribute('aria-disabled', sum ? 'false' : 'true');
      store('ap-pkg', best ? best.id : null);
      store('ap-quote', sum ? ('Quote builder selection (estimated ' + fmt(sum) + '): ' + plain.join('; ') + (best ? '. Suggested package: ' + best.name + ' (' + fmt(best.price) + ').' : '.')) : null);
    };
    rows.forEach(function (r) {
      var id = r.getAttribute('data-id'), max = +r.getAttribute('data-max') || 10;
      $('[data-d="1"]', r).addEventListener('click', function () { q[id] = Math.min(max, (q[id] || 0) + 1); calc(); });
      $('[data-d="-1"]', r).addEventListener('click', function () { q[id] = Math.max(0, (q[id] || 0) - 1); calc(); });
    });
    calc();
  }
  $$('[data-pkg]').forEach(function (a) { a.addEventListener('click', function () { store('ap-pkg', a.getAttribute('data-pkg')); }); });

  /* ---------- contact form ---------- */
  var form = $('#briefForm');
  if (form) {
    var pkgSel = $('#package', form), msg = $('#message', form), note = $('#formNote');
    var h2 = (location.hash || '').replace('#', ''), sp = store('ap-pkg');
    var want = ['starter', 'spotlight', 'launch'].indexOf(h2) > -1 ? h2 : sp;
    if (want && pkgSel) pkgSel.value = want;
    var sq = store('ap-quote');
    if (sq && msg && !msg.value) msg.value = sq + '\n\nAbout my book: ';
    var showNote = function (cls, title, body, extra) {
      note.className = 'notice ' + cls; note.hidden = false;
      note.innerHTML = '<b>' + title + '</b><p>' + body + '</p>' + (extra || '');
      note.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
    };
    var summary = function () {
      var fd = new FormData(form), out = [];
      ['name', 'email', 'book', 'genre', 'package', 'launch', 'message'].forEach(function (k) { if (fd.get(k)) out.push(k + ': ' + fd.get(k)); });
      var s = fd.getAll('services'); if (s.length) out.push('services: ' + s.join(', '));
      return out.join('\n');
    };
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (form.querySelector('.hp input').value) return;
      if (!form.checkValidity()) { form.reportValidity(); return; }
      var btn = $('button[type=submit]', form), label = btn.textContent;
      btn.disabled = true; btn.textContent = 'Sending…';
      var fd = new FormData(form);
      fetch(form.getAttribute('data-endpoint'), { method: 'POST', body: fd, headers: { Accept: 'application/json' } })
        .then(function (r) {
          if (r.ok) {
            showNote('ok', 'Thank you, ' + esc(fd.get('name')) + '. Your brief is in.', 'A reply will go to ' + esc(fd.get('email')) + '. If you do not see it within a couple of days, check your spam folder or email macaulay489@gmail.com directly.');
            form.reset(); store('ap-quote', null); store('ap-pkg', null);
          } else { return r.json().then(function (j) { throw new Error((j && j.errors && j.errors.map(function (x) { return x.message; }).join(', ')) || 'rejected'); }); }
        })
        .catch(function (err) {
          showNote('', 'The form could not reach the mail service from here.', 'Nothing was lost. Copy your brief and email it to <b>macaulay489@gmail.com</b>, or try again in a moment.' + (err && err.message && err.message !== 'rejected' && err.message !== 'Failed to fetch' ? ' (' + esc(err.message) + ')' : ''), '<button type="button" class="btn btn-gold btn-sm" id="copyBrief">Copy my brief</button>');
          var cb = $('#copyBrief'); if (cb) cb.addEventListener('click', function () {
            var t = summary();
            if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(function () { cb.textContent = 'Copied'; }, function () { cb.textContent = 'Copy failed. Select the message text instead.'; });
          });
        })
        .then(function () { btn.disabled = false; btn.textContent = label; });
    });
  }
})();
