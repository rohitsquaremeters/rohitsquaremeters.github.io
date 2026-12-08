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
