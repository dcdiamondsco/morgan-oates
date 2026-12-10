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

  // floating preview image that follows the cursor over the index (fine pointers only)
  var list = d.querySelector('.sx__list'), float = d.querySelector('.sx__float');
  if (list && float && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    var figs = {}; [].forEach.call(float.querySelectorAll('.sx__fig'), function (f) { figs[f.dataset.svc] = f; });
    var x = 0, y = 0, tx = 0, ty = 0, raf = 0, on = false;
    var tick = function () {
      x += (tx - x) * (still ? 1 : 0.14); y += (ty - y) * (still ? 1 : 0.14);
      float.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0)';
      raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.3 ? requestAnimationFrame(tick) : 0;
    };
    var move = function (cx, cy) { tx = cx + 28; ty = cy - float.offsetHeight / 2; if (!on) { x = tx; y = ty; } if (!raf) raf = requestAnimationFrame(tick); };
    var show = function (id) {
      Object.keys(figs).forEach(function (k) { figs[k].classList.toggle('is-active', k === id); });
      list.classList.add('is-hovering'); float.classList.add('is-on'); on = true;
    };
    var hide = function () { list.classList.remove('is-hovering'); float.classList.remove('is-on'); on = false; };
    [].forEach.call(list.querySelectorAll('.sx__a'), function (a) {
      a.addEventListener('mouseenter', function (e) { move(e.clientX, e.clientY); show(a.dataset.svc); a.parentNode.classList.add('is-cur'); });
      a.addEventListener('mouseleave', function () { a.parentNode.classList.remove('is-cur'); });
      a.addEventListener('focus', function () { var r = a.getBoundingClientRect(); move(r.left + r.width * 0.62, r.top + r.height / 2); show(a.dataset.svc); a.parentNode.classList.add('is-cur'); });
      a.addEventListener('blur', function () { a.parentNode.classList.remove('is-cur'); hide(); });
    });
    list.addEventListener('mousemove', function (e) { move(e.clientX, e.clientY); });
    list.addEventListener('mouseleave', hide);
    window.addEventListener('scroll', function () { if (on && !list.matches(':hover')) hide(); }, { passive: true });
  }

  // shared-image transition: the picture you clicked becomes the next page's main image
  d.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[data-svc]');
    if (!a || still) return;
    var img = null;
    if (float && float.classList.contains('is-on')) img = float.querySelector('.sx__fig.is-active img');
    if (!img || !img.offsetWidth) img = a.querySelector('img');
    if (img && img.offsetWidth) img.style.viewTransitionName = 'svc-hero';
  });
  window.addEventListener('pageshow', function () { [].forEach.call(d.querySelectorAll('.sx img, .sd__more img'), function (i) { i.style.viewTransitionName = ''; }); });
})();
