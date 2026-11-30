(function () {
  'use strict';
  var doc = document;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var lite = reduce || (navigator.hardwareConcurrency || 8) <= 4;
  if (lite) doc.documentElement.classList.add('lite');

  /* footer year */
  var yr = doc.getElementById('yr');
  if (yr) yr.textContent = new Date().getFullYear();

  /* Windows download links: one source of truth is js/config.js */
  if (typeof DROPBOX_URL === 'string') {
    var url = DROPBOX_URL.trim();
    if (/dropbox\.com/i.test(url)) {
      if (/([?&])dl=\d/.test(url)) url = url.replace(/([?&])dl=\d/, '$1dl=1');
      else url += (url.indexOf('?') > -1 ? '&' : '?') + 'dl=1';
    }
    doc.querySelectorAll('[data-dl]').forEach(function (a) { a.setAttribute('href', url); });
  }

  /* header: shadow after scrolling, mobile menu */
  var header = doc.querySelector('.site-header');
  var bar = doc.getElementById('progress'), tick = false;
  var onScroll = function () {
    if (tick) return; tick = true;
    requestAnimationFrame(function () {
      tick = false;
      var y = window.scrollY, max = doc.documentElement.scrollHeight - window.innerHeight;
      header.classList.toggle('scrolled', y > 8);
      bar.style.setProperty('--p', max > 0 ? Math.min(1, y / max).toFixed(3) : 0);
    });
  };
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  var burger = doc.getElementById('menu-btn');
  var nav = doc.getElementById('site-nav');
  function setMenu(open) {
    nav.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', open);
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }
  burger.addEventListener('click', function () { setMenu(!nav.classList.contains('open')); });
  nav.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
  doc.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });

  /* pause decorative animations while off-screen */
  if ('IntersectionObserver' in window) {
    var pauser = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { en.target.classList.toggle('paused', !en.isIntersecting); });
    });
    var h = doc.querySelector('.hero'), m = doc.querySelector('.marquee');
    var dc = doc.querySelector('.card.hl');
    [h, m, dc].forEach(function (el) { if (el) pauser.observe(el); });
  }

  /* sticky download bar (phones): after hero buttons leave the screen, hidden at footer */
  var cta = doc.querySelector('.hero .cta-row'), foot = doc.querySelector('footer');
  if ('IntersectionObserver' in window && cta && foot) {
    var pastCta = false, atFoot = false;
    var upd = function () { doc.documentElement.classList.toggle('sb', pastCta && !atFoot); };
    new IntersectionObserver(function (e) {
      var en = e[e.length - 1];
      pastCta = !en.isIntersecting && en.boundingClientRect.top < 0; upd();
    }).observe(cta);
    new IntersectionObserver(function (e) { atFoot = e[e.length - 1].isIntersecting; upd(); }).observe(foot);
  }

  /* scroll reveal */
  var items = doc.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add('in'); });
  }

  /* rotating word in the hero (only real features) */
  var word = doc.getElementById('rotator');
  if (word && !reduce) {
    var words = ['barcode scanning', 'offline billing', 'receipt printing', 'stock & recipes', 'profit & loss', 'staff PINs'];
    var i = 0;
    setInterval(function () {
      word.classList.add('out');
      setTimeout(function () {
        i = (i + 1) % words.length;
        word.textContent = words[i];
        word.classList.remove('out');
      }, 260);
    }, 2400);
  }

  /* cursor spotlight on feature cards: mouse devices only, skipped in light mode */
  var bento = doc.querySelector('.bento');
  if (bento && !lite && window.matchMedia('(hover:hover) and (pointer:fine)').matches) {
    var raf = 0;
    bento.addEventListener('pointermove', function (e) {
      var c = e.target.closest('.fc'); if (!c || raf) return;
      raf = requestAnimationFrame(function () {
        raf = 0; var r = c.getBoundingClientRect();
        c.style.setProperty('--mx', (e.clientX - r.left) + 'px');
        c.style.setProperty('--my', (e.clientY - r.top) + 'px');
        c.classList.add('spot');
      });
    });
    bento.addEventListener('pointerout', function (e) { var c = e.target.closest('.fc'); if (c) c.classList.remove('spot'); });
  }

  /* showcase tabs */
  var tabs = Array.prototype.slice.call(doc.querySelectorAll('[role="tab"]'));
  function select(tab, focus) {
    tabs.forEach(function (t) {
      var on = t === tab;
      t.setAttribute('aria-selected', on);
      t.tabIndex = on ? 0 : -1;
      doc.getElementById(t.getAttribute('aria-controls')).hidden = !on;
    });
    if (focus) tab.focus();
  }
  tabs.forEach(function (t, idx) {
    t.addEventListener('click', function () { select(t); });
    t.addEventListener('keydown', function (e) {
      var n = null;
      if (e.key === 'ArrowRight') n = tabs[(idx + 1) % tabs.length];
      else if (e.key === 'ArrowLeft') n = tabs[(idx - 1 + tabs.length) % tabs.length];
      else if (e.key === 'Home') n = tabs[0];
      else if (e.key === 'End') n = tabs[tabs.length - 1];
      if (n) { e.preventDefault(); select(n, true); }
    });
  });
})();
