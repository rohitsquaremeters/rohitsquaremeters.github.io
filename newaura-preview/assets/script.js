// Progressive enhancement only: the page works without this file.
(function () {
  document.documentElement.classList.add('js');
  var header = document.querySelector('.header');
  var menuBtn = document.querySelector('.menu-btn');
  if (menuBtn) {
    menuBtn.addEventListener('click', function () {
      var open = header.classList.toggle('open');
      menuBtn.setAttribute('aria-expanded', String(open));
      menuBtn.textContent = open ? 'Close' : 'Menu';
    });
  }
  var dds = document.querySelectorAll('.has-dd');
  function closeAll(except) {
    dds.forEach(function (d) {
      if (d !== except) { d.classList.remove('open'); d.querySelector('.dd').setAttribute('aria-expanded', 'false'); }
    });
  }
  dds.forEach(function (d) {
    var b = d.querySelector('.dd');
    b.addEventListener('click', function () {
      var open = d.classList.toggle('open');
      b.setAttribute('aria-expanded', String(open));
      closeAll(d);
    });
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      var openDd = document.querySelector('.has-dd.open');
      if (openDd) { openDd.querySelector('.dd').focus(); closeAll(); }
      else if (header.classList.contains('open')) { header.classList.remove('open'); menuBtn.setAttribute('aria-expanded', 'false'); menuBtn.textContent = 'Menu'; menuBtn.focus(); }
    }
  });
  document.addEventListener('click', function (e) { if (!e.target.closest('.has-dd')) closeAll(); });
  dds.forEach(function (d) {
    d.addEventListener('focusout', function (e) { if (e.relatedTarget && !d.contains(e.relatedTarget)) closeAll(); });
  });

  var items = document.querySelectorAll('.reveal');
  if (!window.gsap && 'IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px' });
    items.forEach(function (i) { io.observe(i); });
  } else if (!window.gsap || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    items.forEach(function (i) { i.classList.add('in'); });
  }
})();

// Demo forms: validation and success state only. Nothing is sent or stored.
(function () {
  document.querySelectorAll('[data-demo-form]').forEach(function (form) {
    function setErr(id, msg) {
      var e = document.getElementById(id + '-e'); if (!e) return;
      e.textContent = msg || ''; e.hidden = !msg;
      var c = document.getElementById(id); if (c) c.setAttribute('aria-invalid', msg ? 'true' : 'false');
    }
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var first = null;
      form.querySelectorAll('input[required]:not([type=checkbox]):not([type=radio]),textarea[required],select[required]').forEach(function (f) {
        var label = (form.querySelector('label[for="' + f.id + '"]') || {}).textContent || 'This field';
        label = label.replace(/\(.*?\)/g, '').trim();
        var msg = '';
        if (!f.value.trim()) msg = 'Please fill in "' + label + '".';
        else if (f.type === 'email' && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(f.value)) msg = 'That email address doesn\'t look right. Please check it.';
        else if (f.type === 'tel' && f.value.replace(/\D/g, '').length < 8) msg = 'Please enter a phone number we can call.';
        else if (f.type === 'number' && f.min && +f.value < +f.min) msg = 'We support adults (18 and over). Please check the age.';
        setErr(f.id, msg); if (msg && !first) first = f;
      });
      form.querySelectorAll('input[type=checkbox][required]').forEach(function (c) {
        var msg = c.checked ? '' : 'Please tick this box so we know it\'s OK to contact you.';
        setErr(c.id, msg); if (msg && !first) first = c;
      });
      form.querySelectorAll('fieldset[data-need-one]').forEach(function (fs) {
        var any = fs.querySelector('input:checked'); var e = fs.querySelector('.err');
        if (e) { e.textContent = any ? '' : 'Please choose at least one.'; e.hidden = !!any; }
        if (!any && !first) first = fs.querySelector('input');
      });
      if (first) { first.focus(); return; }
      var btn = form.querySelector('button[type=submit]'); btn.disabled = true; btn.textContent = 'Sending…';
      setTimeout(function () {
        form.setAttribute('data-sent', '1');
        var ok = form.querySelector('.success'); ok.hidden = false; ok.focus();
      }, 700);
    });
  });
})();

// Motion: Lenis smooth scroll + GSAP/ScrollTrigger. Skipped entirely for reduced-motion users.
(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce || !window.gsap || !window.ScrollTrigger || !window.Lenis) return;
  var root = document.documentElement;
  root.classList.add('gsap');
  gsap.registerPlugin(ScrollTrigger);

  var lenis = new Lenis({ lerp: 0.1, wheelMultiplier: 1, smoothWheel: true });
  window.__lenis = lenis;
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
  gsap.ticker.lagSmoothing(0);

  // In-page anchors glide, offset for the sticky header
  document.querySelectorAll('a[href*="#"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var u = new URL(a.href, location.href);
      if (u.pathname !== location.pathname || !u.hash || u.hash === '#') return;
      var el = document.querySelector(u.hash);
      if (!el) return;
      e.preventDefault();
      lenis.scrollTo(el, { offset: -100, duration: 1.1 });
      history.pushState(null, '', u.hash);
    });
  });

  // Hold the page still while the mobile menu is open
  var header = document.querySelector('.header');
  if (header && window.MutationObserver) {
    new MutationObserver(function () { header.classList.contains('open') ? lenis.stop() : lenis.start(); })
      .observe(header, { attributes: true, attributeFilter: ['class'] });
  }

  // Hero: staggered entrance, slow photo drift on scroll
  var hf = document.querySelector('.hero-frame');
  if (hf) {
    var kids = hf.querySelectorAll('h1, .lead, .cta-row');
    gsap.from(kids, { y: 36, opacity: 0, duration: 0.9, ease: 'power3.out', stagger: 0.12, delay: 0.1 });
    gsap.fromTo(hf, { backgroundPositionY: '35%' }, {
      backgroundPositionY: '70%', ease: 'none',
      scrollTrigger: { trigger: hf, start: 'top top', end: 'bottom top', scrub: true }
    });
  }

  // Page headers on inner pages
  var ph = document.querySelectorAll('.phero h1, .phero .lead, .phero .crumbs');
  if (ph.length) gsap.from(ph, { y: 24, opacity: 0, duration: 0.8, ease: 'power3.out', stagger: 0.1 });

  // Scroll reveals, batched so neighbours stagger
  ScrollTrigger.batch('.reveal', {
    start: 'top 88%', once: true,
    onEnter: function (batch) {
      gsap.to(batch, { opacity: 1, y: 0, duration: 0.8, ease: 'power3.out', stagger: 0.1, overwrite: true,
        onStart: function () { batch.forEach(function (b) { b.classList.add('in'); }); },
        clearProps: 'opacity,transform' });
    }
  });

  // Photos ease in with a slight unmask
  gsap.utils.toArray('.photo img').forEach(function (img) {
    gsap.fromTo(img, { scale: 1.12 }, { scale: 1, ease: 'none',
      scrollTrigger: { trigger: img, start: 'top bottom', end: 'bottom 40%', scrub: true } });
  });

  // Mega menu: panel and columns animate in on open
  document.querySelectorAll('.has-dd').forEach(function (d) {
    var b = d.querySelector('.dd'), panel = d.querySelector('.dd-panel');
    new MutationObserver(function () {
      if (!d.classList.contains('open') || window.innerWidth <= 1320) return;
      gsap.fromTo(panel, { opacity: 0, y: -10 }, { opacity: 1, y: 0, duration: 0.25, ease: 'power2.out' });
      gsap.from(panel.querySelectorAll('.mm-lead, .mm-link, .mm-img'), { opacity: 0, y: 10, duration: 0.35, stagger: 0.04, ease: 'power2.out', delay: 0.04 });
    }).observe(d, { attributes: true, attributeFilter: ['class'] });
  });

  window.addEventListener('load', function () { ScrollTrigger.refresh(); });
})();

// Mega menu opens on hover for mouse users (click and keyboard keep working)
(function () {
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  var timer;
  document.querySelectorAll('.has-dd').forEach(function (d) {
    var b = d.querySelector('.dd');
    function open() {
      if (window.innerWidth <= 1320) return;
      clearTimeout(timer);
      document.querySelectorAll('.has-dd.open').forEach(function (o) {
        if (o !== d) { o.classList.remove('open'); o.querySelector('.dd').setAttribute('aria-expanded', 'false'); }
      });
      d.classList.add('open'); b.setAttribute('aria-expanded', 'true');
    }
    function close() {
      clearTimeout(timer);
      timer = setTimeout(function () { d.classList.remove('open'); b.setAttribute('aria-expanded', 'false'); }, 180);
    }
    d.addEventListener('mouseenter', function () { timer = setTimeout(open, 60); });
    d.addEventListener('mouseleave', close);
    // a click on an already hover-opened panel button must not toggle it shut
    b.addEventListener('click', function (e) {
      if (window.innerWidth > 1320 && d.dataset.hov === '1') { e.stopImmediatePropagation(); }
    }, true);
    d.addEventListener('mouseenter', function () { d.dataset.hov = '1'; });
    d.addEventListener('mouseleave', function () { d.dataset.hov = '0'; });
  });
})();

// Blog post: reading progress, active contents link, share buttons
(function () {
  var bar = document.querySelector('.progress span');
  var main = document.querySelector('.post-main');
  if (!bar || !main) return;
  function prog() {
    var r = main.getBoundingClientRect(), total = r.height - window.innerHeight * 0.6;
    bar.style.width = Math.max(0, Math.min(1, -r.top / total)) * 100 + '%';
  }
  window.addEventListener('scroll', prog, { passive: true }); prog();

  var links = [].slice.call(document.querySelectorAll('.toc a'));
  if (links.length && 'IntersectionObserver' in window) {
    var map = {}; links.forEach(function (a) { map[a.getAttribute('href').slice(1)] = a; });
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) { links.forEach(function (a) { a.classList.remove('on'); }); map[e.target.id].classList.add('on'); }
      });
    }, { rootMargin: '-110px 0px -70% 0px' });
    Object.keys(map).forEach(function (id) { var h = document.getElementById(id); if (h) io.observe(h); });
  }
  var det = document.querySelector('.toc');
  if (det && window.innerWidth <= 1100) det.removeAttribute('open');

  var url = encodeURIComponent(location.href), t = encodeURIComponent(document.title);
  var targets = {
    linkedin: 'https://www.linkedin.com/sharing/share-offsite/?url=' + url,
    whatsapp: 'https://wa.me/?text=' + t + '%20' + url,
    x: 'https://twitter.com/intent/tweet?text=' + t + '&url=' + url
  };
  document.querySelectorAll('[data-share]').forEach(function (el) {
    var k = el.getAttribute('data-share');
    if (targets[k]) { el.href = targets[k]; el.target = '_blank'; }
    else el.addEventListener('click', function () {
      (navigator.clipboard ? navigator.clipboard.writeText(location.href) : Promise.reject()).then(function () {
        el.textContent = 'Link copied'; setTimeout(function () { el.textContent = 'Copy link'; }, 1800);
      }, function () { el.textContent = 'Press Ctrl+C'; });
    });
  });
})();

// Header: plain bar that gains a shadow once scrolled. Floating tools: dark-mode toggle and a scroll-progress button.
(function () {
  var header = document.querySelector('.header');
  var top = document.querySelector('.fab-top');
  var bar = top && top.querySelector('.bar'), pct = top && top.querySelector('.pct');
  function onScroll() {
    var de = document.documentElement, y = window.scrollY || de.scrollTop;
    if (header) header.classList.toggle('scrolled', y > 40);
    if (top) {
      var max = de.scrollHeight - innerHeight, p = max > 0 ? Math.min(100, Math.round(y / max * 100)) : 0;
      bar.style.strokeDashoffset = 100 - p; pct.textContent = p + '%';
      top.setAttribute('aria-label', 'Back to top, ' + p + '% scrolled');
    }
  }
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();
  if (top) top.addEventListener('click', function () {
    if (window.__lenis) window.__lenis.scrollTo(0, { duration: 1.2 }); else window.scrollTo({ top: 0, behavior: 'smooth' });
  });
  var tg = document.querySelector('.fab-theme');
  if (tg) {
    var root = document.documentElement;
    var sync = function () { var d = root.dataset.theme === 'dark'; tg.setAttribute('aria-pressed', d); tg.setAttribute('aria-label', d ? 'Switch to light mode' : 'Switch to dark mode'); };
    sync();
    tg.addEventListener('click', function () {
      var next = root.dataset.theme === 'dark' ? 'light' : 'dark';
      root.dataset.theme = next; try { localStorage.setItem('na-theme', next); } catch (e) {}
      sync();
    });
  }
})();
