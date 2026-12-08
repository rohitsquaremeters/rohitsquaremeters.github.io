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

  var items = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px' });
    items.forEach(function (i) { io.observe(i); });
  } else {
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
