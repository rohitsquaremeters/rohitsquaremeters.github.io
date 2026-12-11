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

// Enquiry forms: validation, then POST as JSON to the form service in data-endpoint (set at build time with NA_FORM_ENDPOINT).
(function () {
  document.querySelectorAll('[data-demo-form]').forEach(function (form) {
    function setErr(id, msg) {
      var e = document.getElementById(id + '-e'); if (!e) return;
      e.textContent = msg || ''; e.hidden = !msg;
      var c = document.getElementById(id); if (c) c.setAttribute('aria-invalid', msg ? 'true' : 'false');
    }
    function validate(scope) {
      var first = null;
      scope.querySelectorAll('input[required]:not([type=checkbox]):not([type=radio]),textarea[required],select[required]').forEach(function (f) {
        var label = (form.querySelector('label[for="' + f.id + '"]') || {}).textContent || 'This field';
        label = label.replace(/\(.*?\)/g, '').trim();
        var msg = '';
        if (!f.value.trim()) msg = 'Please fill in "' + label + '".';
        else if (f.type === 'email' && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(f.value)) msg = 'That email address doesn\'t look right. Please check it.';
        else if (f.type === 'tel' && f.value.replace(/\D/g, '').length < 8) msg = 'Please enter a phone number we can call.';
        else if (f.type === 'number' && f.min && f.value !== '' && +f.value < +f.min) msg = 'We support adults (18 and over). Please check the age.';
        setErr(f.id, msg); if (msg && !first) first = f;
      });
      scope.querySelectorAll('input[type=checkbox][required]').forEach(function (c) {
        var msg = c.checked ? '' : 'Please tick this box so we know it\'s OK to contact you.';
        setErr(c.id, msg); if (msg && !first) first = c;
      });
      scope.querySelectorAll('fieldset[data-need-one]').forEach(function (fs) {
        var any = fs.querySelector('input:checked'); var e = fs.querySelector('.err');
        if (e) { e.textContent = any ? '' : 'Please choose at least one.'; e.hidden = !!any; }
        if (!any && !first) first = fs.querySelector('input');
      });
      return first;
    }
    // Step form: shown one group at a time when the form has several steps (all groups stay visible without JavaScript)
    var steps = form.querySelectorAll('.step'), cur = 0, go = null;
    if (steps.length > 1) {
      form.classList.add('stepped');
      var nav = document.createElement('div'); nav.className = 'step-nav';
      var prog = document.createElement('ol'); prog.className = 'step-prog'; prog.setAttribute('aria-label', 'Form progress');
      steps.forEach(function (s, i) {
        var li = document.createElement('li'); li.innerHTML = '<span class="n">' + (i + 1) + '</span><span class="t">' + s.getAttribute('data-title') + '</span>'; prog.appendChild(li);
        s.setAttribute('role', 'group'); s.setAttribute('aria-label', 'Step ' + (i + 1) + ' of ' + steps.length + ': ' + s.getAttribute('data-title'));
      });
      var back = document.createElement('button'); back.type = 'button'; back.className = 'btn btn-ghost'; back.textContent = 'Back';
      var next = document.createElement('button'); next.type = 'button'; next.className = 'btn btn-primary arrow'; next.textContent = 'Next';
      var submit = form.querySelector('button[type=submit]');
      var live = document.createElement('p'); live.className = 'sr-only'; live.setAttribute('aria-live', 'polite');
      nav.appendChild(back); nav.appendChild(next); nav.appendChild(submit);
      form.insertBefore(prog, form.firstChild); form.insertBefore(live, prog.nextSibling);
      form.insertBefore(nav, form.querySelector('.success'));
      go = function (n, focus) {
        cur = n;
        steps.forEach(function (s, i) { s.hidden = i !== n; });
        prog.querySelectorAll('li').forEach(function (li, i) { li.className = i < n ? 'done' : (i === n ? 'now' : ''); if (i === n) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current'); });
        back.hidden = n === 0; next.hidden = n === steps.length - 1; submit.hidden = n !== steps.length - 1;
        live.textContent = 'Step ' + (n + 1) + ' of ' + steps.length + ': ' + steps[n].getAttribute('data-title');
        if (focus) { var f = steps[n].querySelector('input,textarea,select'); if (f) f.focus({ preventScroll: true }); form.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
      };
      back.addEventListener('click', function () { go(cur - 1, true); });
      next.addEventListener('click', function () { var bad = validate(steps[cur]); if (bad) { bad.focus(); return; } go(cur + 1, true); });
      go(0, false);
    }
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var first = null;
      if (go) {
        for (var i = 0; i < steps.length && !first; i++) { var b = validate(steps[i]); if (b) { first = b; go(i, false); } }
      } else first = validate(form);
      if (first) { first.focus(); return; }
      var btn = form.querySelector('button[type=submit]'), label = btn.textContent, endpoint = form.getAttribute('data-endpoint') || '';
      var ok = form.querySelector('.success'), bad = form.querySelector('.send-err');
      if (!bad) { bad = document.createElement('p'); bad.className = 'err send-err'; bad.setAttribute('role', 'alert'); bad.tabIndex = -1; btn.parentNode.insertBefore(bad, btn.nextSibling); }
      bad.hidden = true;
      function sent() { form.setAttribute('data-sent', '1'); ok.hidden = false; ok.focus(); }
      function fail(msg) { btn.disabled = false; btn.textContent = label; bad.textContent = msg; bad.hidden = false; bad.focus(); }
      // No inbox connected yet (preview): say so honestly instead of pretending the enquiry was sent.
      if (!endpoint) { fail('This preview is not connected to an inbox yet, so nothing was sent. Once the site is live, this form will deliver your enquiry to the New Aura team.'); return; }
      btn.disabled = true; btn.textContent = 'Sending…';
      var data = {}, fd = new FormData(form);
      fd.forEach(function (v, k) { data[k] = data[k] ? data[k] + ', ' + v : v; });
      data._subject = 'New Aura website enquiry: ' + (document.title.split('|')[0] || '').trim();
      fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' }, body: JSON.stringify(data) })
        .then(function (r) { if (r.ok) sent(); else fail('Sorry, something went wrong and your enquiry was not sent. Please try again in a moment.'); })
        .catch(function () { fail('Sorry, we could not reach the server, so your enquiry was not sent. Please check your connection and try again.'); });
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
        el.classList.add('done'); el.title = 'Link copied'; setTimeout(function () { el.classList.remove('done'); el.title = 'Copy link'; }, 1800);
      }, function () { el.title = 'Press Ctrl+C'; });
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

// Blog index: filter posts by category (all posts show without JavaScript)
(function () {
  var list = document.querySelector('[data-posts]'), cats = document.querySelector('[data-cats]');
  if (!list || !cats) return;
  var posts = list.querySelectorAll('.bp');
  var live = document.createElement('p'); live.className = 'sr-only'; live.setAttribute('aria-live', 'polite'); list.parentNode.insertBefore(live, list);
  cats.addEventListener('click', function (e) {
    var b = e.target.closest('.cat-btn'); if (!b) return;
    var k = b.getAttribute('data-cat'), n = 0;
    cats.querySelectorAll('.cat-btn').forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
    posts.forEach(function (p) {
      var show = !k || p.getAttribute('data-cat') === k; p.hidden = !show; if (show) n++;
      p.classList.remove('reveal'); p.classList.add('in'); p.style.opacity = '1'; p.style.transform = 'none';
    });
    if (window.ScrollTrigger) ScrollTrigger.refresh();
    live.textContent = n + (n === 1 ? ' post' : ' posts') + ' shown';
  });
})();

// Heading animate: split headings into words and letters, replay a letter rise when they scroll into view
(function () {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
  var heads = [].slice.call(document.querySelectorAll('main h1, .sec-head h2, .sil-head h2, .why-copy h2, .fcta h2'));
  if (!heads.length) return;
  heads.forEach(function (h) {
    if (h.closest('.mm-in')) return;
    var label = h.textContent.replace(/\s+/g, ' ').trim(), n = 0;
    (function walk(node) {
      [].slice.call(node.childNodes).forEach(function (c) {
        if (c.nodeType === 3) {
          var frag = document.createDocumentFragment();
          c.textContent.split(/(\s+)/).forEach(function (part) {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
            var w = document.createElement('span'); w.className = 'ha-w'; w.setAttribute('aria-hidden', 'true');
            part.split('').forEach(function (ch) {
              var l = document.createElement('span'); l.className = 'ha-l'; l.textContent = ch;
              l.style.setProperty('--i', Math.min(n++, 36)); w.appendChild(l);
            });
            frag.appendChild(w);
          });
          c.parentNode.replaceChild(frag, c);
        } else if (c.nodeType === 1 && c.tagName !== 'BR') walk(c);
      });
    })(h);
    h.setAttribute('aria-label', label); h.classList.add('ha');
  });
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { e.target.classList.toggle('animate', e.isIntersecting); });
  }, { threshold: 0.2, rootMargin: '0px 0px -8% 0px' });
  document.querySelectorAll('.ha').forEach(function (h) { io.observe(h); });
})();

// Timeline: the centre rail fills as you scroll and each step's dot lights when the rail reaches it
(function () {
  var tls = [].slice.call(document.querySelectorAll('.timeline'));
  if (!tls.length) return;
  function upd() {
    tls.forEach(function (tl) {
      var r = tl.getBoundingClientRect(), p = Math.max(0, Math.min(r.height, innerHeight * 0.6 - r.top));
      tl.style.setProperty('--p', p + 'px');
      [].forEach.call(tl.children, function (li) { li.classList.toggle('on', li.offsetTop + 40 <= p); });
    });
  }
  window.addEventListener('scroll', upd, { passive: true }); window.addEventListener('resize', upd); upd();
})();


// Loading screen (home: every visit; other pages: first visit of the session, and only if the page is still loading after 350ms).
// The logo butterfly draws itself, fills with colour as the percentage climbs, and at 100% we fly through its wing into the page.
// Stays at least ~2.6s once visible and always leaves by 6s. Add ?loader to any page to preview it.
(function () {
  var pl = document.getElementById('preloader');
  if (!pl) return;
  var root = document.documentElement;
  if (!root.classList.contains('pre')) { pl.remove(); return; }
  var forced = /[?&#]loader/.test(location.href), home = root.hasAttribute('data-home');
  var t0 = performance.now(), shownAt = 0, gone = false, timers = [], raf = 0, ready = false, pct = 0;
  var NS = 'http://www.w3.org/2000/svg', rnd = function (a, b) { return a + Math.random() * (b - a); }, P = function (n) { return Math.round(n); };
  var W = innerWidth, H = innerHeight;
  var svg = document.getElementById('pl-svg'), hero = document.getElementById('pl-hero'), hole = document.getElementById('pl-hole');
  svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);

  // --- the hero butterfly, built from the logo's own paths ---
  var S = Math.min(W * .78, H * .5, 400), cx = W / 2, cy = H * (W < 640 ? .38 : .42), sc = S / 470;
  var X0 = cx - S / 2 + 10 * sc, Y0 = cy - S / 2 + 73.6 * sc;
  pl.style.setProperty('--my', P(cy + S / 2 + 26) + 'px');
  var glow = document.getElementById('pl-glowc'); glow.setAttribute('cx', cx); glow.setAttribute('cy', cy); glow.setAttribute('r', S * 1.1);
  function mk(tag, attrs, parent) { var e = document.createElementNS(NS, tag); for (var k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; }
  var heroIn = mk('g', { transform: 'translate(' + X0 + ' ' + Y0 + ') scale(' + sc + ')' }, hero);
  var holeIn = mk('g', { transform: 'translate(' + X0 + ' ' + Y0 + ') scale(' + sc + ')', fill: '#000' }, hole);
  var wingSets = [['#pl-wl path', '#35aa9a', 'l'], ['#pl-wr path', '#f3a55b', 'r']], pd = 0, zoomWing = null;
  wingSets.forEach(function (w) {
    var outer = mk('g', { transform: 'translate(226.8 0)' }, heroIn), fl = mk('g', { 'class': 'pl-fl pl-fl-' + w[2] }, outer), inner = mk('g', { transform: 'translate(-226.8 0)' }, fl);
    [].forEach.call(document.querySelectorAll(w[0]), function (p) {
      var d = p.getAttribute('d'), tmp = mk('path', { d: d });
      var len = Math.ceil(p.getTotalLength ? p.getTotalLength() : 3000);
      var path = mk('path', { 'class': 'pl-p', d: d, fill: w[1], stroke: w[2] === 'l' ? '#bff0e8' : '#ffdcb5' }, inner);
      path.style.setProperty('--len', len); path.style.setProperty('--pd', (pd += .22).toFixed(2) + 's');
      mk('path', { d: d }, holeIn);
      if (!zoomWing || (w[2] === 'l' && p.getBBox().width > zoomWing.w)) { var bb = p.getBBox(); zoomWing = { x: bb.x + bb.width / 2, y: bb.y + bb.height / 2, w: bb.width, h: bb.height }; }
    });
  });
  [].forEach.call(document.querySelectorAll('#pl-bd path'), function (p) { mk('path', { 'class': 'pl-b', d: p.getAttribute('d'), fill: '#fff' }, heroIn); mk('path', { d: p.getAttribute('d') }, holeIn); });
  var hd = document.querySelector('#pl-bd circle');
  if (hd) { var at = { cx: hd.getAttribute('cx'), cy: hd.getAttribute('cy'), r: hd.getAttribute('r') }; mk('circle', { 'class': 'pl-b', cx: at.cx, cy: at.cy, r: at.r, fill: '#fff' }, heroIn); mk('circle', at, holeIn); }
  var wingPaths = [].slice.call(hero.querySelectorAll('.pl-p'));
  // fly-through target: the middle of the biggest left wing, so the whole screen ends up inside it
  var ox = X0 + zoomWing.x * sc, oy = Y0 + zoomWing.y * sc, inner = Math.min(zoomWing.w, zoomWing.h) / 2 * .72 * sc;
  var K = Math.ceil(Math.sqrt(W * W + H * H) / inner * 1.1);
  [hero, hole].forEach(function (g) { g.style.transformOrigin = P(ox) + 'px ' + P(oy) + 'px'; g.style.setProperty('--K', K); });

  // --- a few small butterflies drifting across the dark background ---
  var amb = document.getElementById('pl-amb'), M = Math.min(W, H), NB = W < 640 ? 9 : 16, tints = [['#35aa9a', '#f3a55b'], ['#f3a55b', '#35aa9a'], ['#35aa9a', '#35aa9a'], ['#f3a55b', '#f3a55b']];
  for (var n = 0; n < NB; n++) {
    var dep = Math.pow(Math.random(), 1.4), size = (W < 640 ? 22 : 30) + dep * (W < 640 ? 40 : 56);
    var sx = rnd(-.2, .3) * W, sy = rnd(.7, 1.25) * H, ex = rnd(.75, 1.2) * W, ey = rnd(-.25, .3) * H;
    var dx = ex - sx, dy = ey - sy, len = Math.sqrt(dx * dx + dy * dy), ux = dx / len, uy = dy / len, nx = -uy, ny = ux;
    var o1 = rnd(-1, 1) * M * .3, o2 = rnd(-1, 1) * M * .4, o3 = rnd(-1, 1) * M * .3, mx = (sx + ex) / 2 + nx * o2, my2 = (sy + ey) / 2 + ny * o2;
    var pth = 'M' + P(sx) + ' ' + P(sy) + ' C' + P(sx + ux * len * .22 + nx * o1) + ' ' + P(sy + uy * len * .22 + ny * o1) + ' ' + P(mx - ux * len * .16) + ' ' + P(my2 - uy * len * .16) + ' ' + P(mx) + ' ' + P(my2) + ' S' + P(ex - ux * len * .2 + nx * o3) + ' ' + P(ey - uy * len * .2 + ny * o3) + ' ' + P(ex) + ' ' + P(ey);
    var tint = tints[n % 4], dur = 15 - dep * 6 + rnd(-1.5, 1.5), fp = .6 - dep * .2 + rnd(-.05, .05);
    var bf = document.createElement('div'); bf.className = 'bf';
    bf.style.cssText = '--w:' + P(size) + 'px;--o:' + (.45 + dep * .5).toFixed(2) + ';--p:path("' + pth + '");--t:' + dur.toFixed(1) + 's;--d:-' + rnd(0, dur).toFixed(1) + 's;--fp:' + fp.toFixed(2) + 's;--wa:' + tint[0] + ';--wb:' + tint[1];
    bf.innerHTML = '<div class="bf-x"><div class="bf-o"><svg class="bf-s" viewBox="-10 -73.6 470 470" aria-hidden="true">'
      + '<g transform="translate(226.8 0)"><g class="fl fl-l" style="--fd:-' + rnd(0, fp).toFixed(2) + 's"><use href="#pl-wl"/></g></g>'
      + '<g transform="translate(226.8 0)"><g class="fl fl-r" style="--fd:-' + rnd(0, fp).toFixed(2) + 's"><use href="#pl-wr"/></g></g>'
      + '<use href="#pl-bd"/></svg></div></div>';
    amb.appendChild(bf);
  }

  // --- lifecycle ---
  function later(fn, ms) { timers.push(setTimeout(fn, ms)); }
  var num = document.getElementById('pl-num'), fill = document.getElementById('pl-fill');
  function paint(v) { num.textContent = Math.round(v); fill.style.width = v + '%'; var f = Math.max(0, Math.min(1, (v - 16) / 80)).toFixed(3); svg.style.setProperty('--pf', f); wingPaths.forEach(function (p) { p.style.setProperty('--pf', f); }); }
  var show = function () { if (shownAt || gone) return; shownAt = performance.now(); pl.classList.add('show'); raf = requestAnimationFrame(tick); };
  function cleanup() {
    gone = true; timers.forEach(clearTimeout); cancelAnimationFrame(raf);
    try { if (!forced) sessionStorage.setItem('na-pre', '1'); } catch (e) {}
    root.classList.remove('pre'); pl.remove();
  }
  function exit() {
    pl.classList.add('leave'); pl.setAttribute('aria-busy', 'false');
    later(function () { pl.classList.add('done'); later(cleanup, 700); }, 1450);
  }
  // The number climbs toward 90% while the page loads, runs to 100% once it is ready (never before ~2.6s on screen).
  function tick(now) {
    if (gone) return;
    var mine = now - shownAt, target = ready && mine > 2600 ? 100 : Math.min(90, mine / 2800 * 90);
    pct += (target - pct) * (target === 100 ? 0.2 : 0.1);
    if (target === 100 && pct > 99.4) { paint(100); svg.style.setProperty('--pf', 1); wingPaths.forEach(function (p) { p.style.setProperty('--pf', 1); }); later(exit, 450); return; }
    paint(pct); raf = requestAnimationFrame(tick);
  }
  function leave() {
    if (gone) return;
    if (!shownAt) { if (home || forced) show(); else { cleanup(); return; } }
    ready = true;
  }
  later(show, (forced || home) ? 0 : 350);
  var loaded = new Promise(function (res) { if (document.readyState === 'complete') res(); else window.addEventListener('load', res, { once: true }); });
  var fonts = (document.fonts && document.fonts.ready) ? document.fonts.ready.catch(function () {}) : Promise.resolve();
  Promise.all([loaded, fonts]).then(function () { if (forced) later(leave, 3600); else leave(); });
  later(leave, forced ? 8000 : 6000);
})();

// Dropdowns: close after choosing a link, and when clicking anywhere outside the menu
(function () {
  function closeAll() {
    document.querySelectorAll('.has-dd.open').forEach(function (d) { d.classList.remove('open'); var b = d.querySelector('.dd'); if (b) b.setAttribute('aria-expanded', 'false'); });
    var h = document.querySelector('.header'), mb = document.querySelector('.menu-btn');
    if (h && h.classList.contains('open')) { h.classList.remove('open'); if (mb) { mb.setAttribute('aria-expanded', 'false'); mb.textContent = 'Menu'; } }
  }
  document.addEventListener('click', function (e) {
    if (e.target.closest('.dd-panel a')) { closeAll(); if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); return; }
    if (!e.target.closest('.has-dd')) document.querySelectorAll('.has-dd.open').forEach(function (d) { d.classList.remove('open'); var b = d.querySelector('.dd'); if (b) b.setAttribute('aria-expanded', 'false'); });
  });
})();
