/* Services pages: entrance, scroll reveals, floating image index, shared-image page transitions. */
(function () {
  var d = document, root = d.documentElement;
  var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  root.classList.add('sx-js');
  if (still) { root.classList.add('sx-still'); }
  // arriving through a page transition: let the shared picture glide in, don't wipe it
  window.addEventListener('pagereveal', function (e) { if (e.viewTransition) root.classList.add('sx-vt'); });
  requestAnimationFrame(function () { requestAnimationFrame(function () { root.classList.add('sx-ready'); }); });

  // reveal on scroll
  var items = [].slice.call(d.querySelectorAll('.sd-up, .sd-wipe, .sx__row'));
  if (still || !('IntersectionObserver' in window)) items.forEach(function (el) { el.classList.add('is-on'); });
  else {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-on'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    items.forEach(function (el, i) { el.style.setProperty('--s', (i % 6)); io.observe(el); });
  }

  // hovering a service fills the whole list with its photo (fine pointers only)
  var list = d.querySelector('.sx__list'), menu = d.querySelector('.sx__menu'), bg = d.querySelector('.sx__bg');
  if (list && menu && bg && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    var figs = {}; [].forEach.call(bg.querySelectorAll('.sx__fig'), function (f) { figs[f.dataset.svc] = f; });
    var show = function (a) {
      Object.keys(figs).forEach(function (k) { figs[k].classList.toggle('is-active', k === a.dataset.svc); });
      [].forEach.call(list.children, function (li) { li.classList.toggle('is-cur', li === a.parentNode); });
      menu.dataset.tone = (figs[a.dataset.svc] && figs[a.dataset.svc].dataset.tone) || 'dark';
      menu.classList.add('is-lit');
    };
    var hide = function () { menu.classList.remove('is-lit'); [].forEach.call(list.children, function (li) { li.classList.remove('is-cur'); }); };
    [].forEach.call(list.querySelectorAll('.sx__a'), function (a) {
      a.addEventListener('mouseenter', function () { show(a); });
      a.addEventListener('focus', function () { show(a); });
      a.addEventListener('blur', hide);
    });
    menu.addEventListener('mouseleave', hide);
  }

  // shared-image transition: the picture you clicked becomes the next page's main image
  d.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[data-svc]');
    if (!a || still) return;
    var img = null, menu = d.querySelector('.sx__menu');
    if (menu && menu.classList.contains('is-lit')) img = menu.querySelector('.sx__fig.is-active img');
    if (!img || !img.offsetWidth) img = a.querySelector('img');
    if (img && img.offsetWidth) img.style.viewTransitionName = 'svc-hero';
  });
  window.addEventListener('pageshow', function () { [].forEach.call(d.querySelectorAll('.sx img, .sd__more img'), function (i) { i.style.viewTransitionName = ''; }); });
})();
