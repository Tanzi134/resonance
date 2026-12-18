/* Resonance Designs — vanilla JS */
(function () {
  'use strict';
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var yr = $('#yr'); if (yr) yr.textContent = new Date().getFullYear();

  /* header: compact, hide on scroll down, progress */
  var hd = $('#hd'), prog = $('#prog'), toTop = $('#toTop'), last = 0, tick = false;
  function onScroll() {
    var y = window.scrollY || 0, max = document.documentElement.scrollHeight - window.innerHeight;
    hd.classList.toggle('is-compact', y > 30);
    hd.classList.toggle('is-hidden', y > last + 4 && y > 300 && !document.body.classList.contains('lock'));
    if (y < last - 4 || y < 300) hd.classList.remove('is-hidden');
    last = y;
    if (prog) prog.style.width = (max > 0 ? y / max * 100 : 0) + '%';
    toTop.classList.toggle('is-visible', y > 700);
    tick = false;
  }
  window.addEventListener('scroll', function () { if (!tick) { tick = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();
  toTop.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }); });

  /* drawer */
  var bg = $('#burger'), dr = $('#drawer'), vl = $('#veil');
  var setD = function (o) {
    dr.classList.toggle('is-open', o); vl.classList.toggle('is-open', o); dr.setAttribute('aria-hidden', o ? 'false' : 'true');
    bg.setAttribute('aria-expanded', o ? 'true' : 'false'); bg.setAttribute('aria-label', o ? 'Close menu' : 'Open menu'); document.body.classList.toggle('lock', o);
  };
  bg.addEventListener('click', function () { setD(!dr.classList.contains('is-open')); });
  vl.addEventListener('click', function () { setD(false); });
  $('#drawerX').addEventListener('click', function () { setD(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setD(false); });
  window.addEventListener('resize', function () { if (innerWidth > 1000) setD(false); });

  /* split heading */
  $$('[data-split]').forEach(function (h) {
    if (reduce) return; var t = h.textContent; h.setAttribute('aria-label', t); h.textContent = '';
    t.split(' ').forEach(function (w, wi) {
      var ws = document.createElement('span'); ws.setAttribute('aria-hidden', 'true'); ws.style.cssText = 'display:inline-block;white-space:nowrap;margin-right:.28em';
      w.split('').forEach(function (ch, i) { var c = document.createElement('span'); c.textContent = ch; c.style.cssText = 'display:inline-block;opacity:0;transform:translateY(.6em);transition:opacity .6s ease,transform .7s cubic-bezier(.2,.7,.2,1);transition-delay:' + (wi * 90 + i * 28 + 120) + 'ms'; ws.appendChild(c); });
      h.appendChild(ws);
    });
    requestAnimationFrame(function () { requestAnimationFrame(function () { $$('span span', h).forEach(function (c) { c.style.opacity = 1; c.style.transform = 'none'; }); }); });
  });

  /* reveal */
  var rev = $$('[data-reveal]');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-visible'); io.unobserve(e.target); } }); }, { threshold: .06, rootMargin: '0px 0px -30px 0px' });
    rev.forEach(function (el) { io.observe(el); });
  } else rev.forEach(function (el) { el.classList.add('is-visible'); });

  /* hero spotlight + parallax collage */
  var hero = $('#hero');
  if (hero && !reduce) {
    var cs = $$('.hc', hero), sp = $('.hero__spot', hero);
    hero.addEventListener('mousemove', function (e) {
      var r = hero.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      sp.style.setProperty('--mx', (x * 100) + '%'); sp.style.setProperty('--my', (y * 100) + '%');
      cs.forEach(function (c) { var d = +c.getAttribute('data-depth'); c.style.transform = 'translate(' + ((x - .5) * d * 3) + 'px,' + ((y - .5) * d * 3) + 'px)'; });
    });
  }

  /* about tabs */
  $$('[data-tabs]').forEach(function (w) {
    var tabs = $$('.tabs__l button', w), ps = $$('.tabs__p article', w);
    tabs.forEach(function (t, i) { t.addEventListener('click', function () { tabs.forEach(function (x, k) { x.classList.toggle('is-on', k === i); x.setAttribute('aria-selected', k === i ? 'true' : 'false'); }); ps.forEach(function (p, k) { p.hidden = k !== i; }); }); });
  });

  /* services accordion */
  $$('[data-acc] .acc__i').forEach(function (it, _, all) {
    $('.acc__h', it).addEventListener('click', function () {
      var open = !it.classList.contains('is-open');
      all.forEach(function (x) { x.classList.remove('is-open'); $('.acc__h', x).setAttribute('aria-expanded', 'false'); });
      if (open) { it.classList.add('is-open'); $('.acc__h', it).setAttribute('aria-expanded', 'true'); }
    });
  });

  /* portfolio tabs + campaign chips + hash */
  var pf = $('[data-pf]');
  if (pf) {
    var tabs = $$('.pf__tabs button', pf), panels = $$('.pf__p', pf);
    var openTab = function (k) {
      var ok = false; tabs.forEach(function (t) { var on = t.getAttribute('data-t') === k; if (on) ok = true; t.classList.toggle('is-on', on); t.setAttribute('aria-selected', on ? 'true' : 'false'); });
      if (!ok) return; panels.forEach(function (p) { p.hidden = p.getAttribute('data-p') !== k; });
    };
    tabs.forEach(function (t) { t.addEventListener('click', function () { var k = t.getAttribute('data-t'); openTab(k); history.replaceState(null, '', '#' + k); }); });
    var chips = $$('.pf__chips button', pf), items = $$('#campGrid .it');
    chips.forEach(function (c) { c.addEventListener('click', function () { var s = c.getAttribute('data-s'); chips.forEach(function (x) { x.classList.toggle('is-on', x === c); }); items.forEach(function (i) { i.hidden = s !== 'all' && i.getAttribute('data-sub') !== s; }); }); });
    var hh = function () { var k = location.hash.replace('#', ''); if (k) openTab(k); };
    hh(); window.addEventListener('hashchange', hh);
  }

  /* lightbox */
  var lb = $('#lb'), img = $('#lbImg'), capEl = $('#lbCap'), grp = [], gi = 0;
  var rd = function () { var a = grp[gi]; img.src = a.getAttribute('href'); img.alt = a.getAttribute('data-cap') || ''; capEl.textContent = a.getAttribute('data-cap') || ''; $('.lb__n--p', lb).style.display = $('.lb__n--n', lb).style.display = grp.length < 2 ? 'none' : ''; };
  var step = function (d) { gi = (gi + d + grp.length) % grp.length; rd(); };
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[data-zoom]');
    if (a) { e.preventDefault(); var scope = a.closest('.pf__p') || a.closest('section') || document; grp = $$('a[data-zoom]', scope).filter(function (x) { return !x.hidden && !x.closest('[hidden]'); }); gi = Math.max(0, grp.indexOf(a)); rd(); if (lb.showModal) lb.showModal(); return; }
    if (e.target === lb || e.target.closest('[data-close]')) lb.close();
    if (e.target.closest('[data-prev]')) step(-1);
    if (e.target.closest('[data-next]')) step(1);
  });
  document.addEventListener('keydown', function (e) { if (!lb.open) return; if (e.key === 'ArrowLeft') step(-1); if (e.key === 'ArrowRight') step(1); });
  var sx = 0; lb.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener('touchend', function (e) { var d = e.changedTouches[0].clientX - sx; if (Math.abs(d) > 50) step(d < 0 ? 1 : -1); }, { passive: true });

  /* contact form → mailto */
  var f = $('#cform');
  if (f) f.addEventListener('submit', function (e) {
    e.preventDefault(); var ok = true;
    $$('.field', f).forEach(function (w) {
      var i = $('input,textarea', w), bad = i.hasAttribute('required') && !i.value.trim();
      if (!bad && i.type === 'email' && i.value && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(i.value)) bad = true;
      w.classList.toggle('has-error', bad); if (bad) ok = false;
    });
    if (!ok) return;
    var v = function (k) { return f.elements[k].value.trim(); };
    window.location.href = 'mailto:design.resonance@gmail.com?subject=' + encodeURIComponent('Enquiry from ' + v('name')) + '&body=' + encodeURIComponent('Name: ' + v('name') + '\nE-mail: ' + v('email') + '\nPhone: ' + v('phone') + '\n\n' + v('msg'));
    $('.form__st', f).textContent = 'Opening your e-mail app…';
  });
})();
