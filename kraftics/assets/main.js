/* =========================================================
   KRAFTICS — shared interactions
   ========================================================= */
(function () {
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---- Nav scroll state ---- */
  var nav = document.querySelector('.nav');
  function onScroll() {
    if (!nav) return;
    nav.classList.toggle('scrolled', window.scrollY > 30);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---- Mobile menu ---- */
  var burger = document.querySelector('.nav__burger');
  var menu = document.querySelector('.mobile-menu');
  if (burger && menu) {
    burger.addEventListener('click', function () {
      var open = menu.classList.toggle('open');
      document.body.style.overflow = open ? 'hidden' : '';
      burger.setAttribute('aria-expanded', open);
    });
    menu.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () {
        menu.classList.remove('open');
        document.body.style.overflow = '';
      });
    });
  }

  /* ---- Scroll reveal ---- */
  var revealEls = document.querySelectorAll('[data-reveal]');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('in'); });
  }

  /* ---- Magnetic buttons ---- */
  if (!reduce && window.matchMedia('(pointer:fine)').matches) {
    document.querySelectorAll('[data-magnetic]').forEach(function (btn) {
      var strength = 0.32;
      btn.addEventListener('mousemove', function (e) {
        var r = btn.getBoundingClientRect();
        var x = e.clientX - r.left - r.width / 2;
        var y = e.clientY - r.top - r.height / 2;
        btn.style.transform = 'translate(' + x * strength + 'px,' + y * strength + 'px)';
      });
      btn.addEventListener('mouseleave', function () { btn.style.transform = ''; });
    });
  }

  /* ---- Parallax floaty stickers ---- */
  var floats = document.querySelectorAll('.floaty[data-speed]');
  if (floats.length && !reduce) {
    var ticking = false;
    function move() {
      var y = window.scrollY;
      floats.forEach(function (f) {
        var s = parseFloat(f.getAttribute('data-speed')) || 0.1;
        var rot = parseFloat(f.getAttribute('data-rot')) || 0;
        f.style.transform = 'translate3d(0,' + (-y * s) + 'px,0) rotate(' + rot + 'deg)';
      });
      ticking = false;
    }
    window.addEventListener('scroll', function () {
      if (!ticking) { window.requestAnimationFrame(move); ticking = true; }
    }, { passive: true });
    move();
  }

  /* ---- Custom cursor ---- */
  if (!reduce && window.matchMedia('(pointer:fine)').matches) {
    var dot = document.createElement('div');
    dot.className = 'cursor-dot';
    document.body.appendChild(dot);
    var cx = 0, cy = 0, tx = 0, ty = 0;
    document.addEventListener('mousemove', function (e) { tx = e.clientX; ty = e.clientY; });
    (function raf() {
      cx += (tx - cx) * 0.22; cy += (ty - cy) * 0.22;
      dot.style.transform = 'translate(' + cx + 'px,' + cy + 'px) translate(-50%,-50%)';
      requestAnimationFrame(raf);
    })();
    document.querySelectorAll('a,button,.folder,.metric,.faq__q,[data-magnetic]').forEach(function (el) {
      el.addEventListener('mouseenter', function () { dot.classList.add('grow'); });
      el.addEventListener('mouseleave', function () { dot.classList.remove('grow'); });
    });
  }

  /* ---- FAQ accordion ---- */
  document.querySelectorAll('.faq__q').forEach(function (q) {
    q.addEventListener('click', function () {
      var item = q.closest('.faq__item');
      var ans = item.querySelector('.faq__a');
      var open = item.classList.toggle('open');
      q.setAttribute('aria-expanded', open);
      ans.style.maxHeight = open ? ans.scrollHeight + 'px' : 0;
    });
  });

  /* ---- Intake form ---- */
  var form = document.querySelector('#intake-form');
  if (form) {
    var status = form.querySelector('.form-status');
    var success = document.querySelector('#form-success');
    var submitBtn = form.querySelector('[type="submit"]');

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      status.textContent = '';
      status.className = 'form-status';

      var data = {};
      new FormData(form).forEach(function (v, k) { data[k] = (v || '').toString().trim(); });

      // ---- Validation ----
      if (!data.name) return fail('Please add your name.');
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(data.email || '')) return fail('Please add a valid email.');
      if (!data.message) return fail('Tell us a little about the project.');

      data.source = window.location.pathname.replace('/', '') || 'index.html';
      data.submittedAt = new Date().toISOString();

      submitBtn.disabled = true;
      var label = submitBtn.querySelector('.label');
      var original = label ? label.textContent : submitBtn.textContent;
      if (label) label.textContent = 'Sending…'; else submitBtn.textContent = 'Sending…';

      fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      })
        .then(function (r) {
          if (!r.ok) throw new Error('bad status ' + r.status);
          return r.json().catch(function () { return {}; });
        })
        .then(function () {
          form.style.display = 'none';
          if (success) success.classList.add('show');
        })
        .catch(function () {
          fail('Something went wrong sending that. Email us at hello@kraftics.com and we\'ll jump on it.');
        })
        .finally(function () {
          submitBtn.disabled = false;
          if (label) label.textContent = original; else submitBtn.textContent = original;
        });

      function fail(msg) {
        status.textContent = msg;
        status.className = 'form-status err';
        submitBtn.disabled = false;
        if (label) label.textContent = original;
      }
    });
  }

  /* ---- Year ---- */
  document.querySelectorAll('[data-year]').forEach(function (el) {
    el.textContent = new Date().getFullYear();
  });
})();
