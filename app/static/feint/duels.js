// The clips on /feint. Loops play while they are on screen; in the fight picker, choosing a unit plays its attack from
// the start and says what was in the pod once the clip ends. With reduced motion nothing plays until it is chosen.
(function () {
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.documentElement.classList.add('js');
  function play(v) { var p = v.play(); if (p) p.catch(function () { v.controls = true; }); }

  var stage = document.querySelector('.stage video');
  var fights = [].slice.call(document.querySelectorAll('.fight'));
  var seen = false, touched = false, timer;

  function show(fight) {
    clearTimeout(timer);
    fights.forEach(function (f) {
      f.classList.toggle('is-on', f === fight);
      f.classList.remove('is-over');
      f.querySelector('a').setAttribute('aria-current', f === fight);
    });
    var a = fight.querySelector('a');
    stage.poster = a.dataset.poster;
    stage.src = a.href;
    play(stage);
  }
  fights.forEach(function (f) {
    f.querySelector('a').addEventListener('click', function (e) { e.preventDefault(); touched = true; show(f); });
  });
  stage.removeAttribute('controls');
  stage.addEventListener('ended', function () {
    var on = fights.findIndex(function (f) { return f.classList.contains('is-on'); });
    fights[on].classList.add('is-over');
    // Until someone picks, the fights run on by themselves.
    if (!touched) timer = setTimeout(function () { if (seen) show(fights[(on + 1) % fights.length]); }, 3200);
  });
  fights[0].classList.add('is-on');
  if (still) fights[0].classList.add('is-over');

  var watch = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      var v = e.target;
      if (v === stage) seen = e.isIntersecting;
      if (!e.isIntersecting) v.pause();
      else if (v !== stage) play(v);
      else if (!v.ended) play(v);
      else if (!touched) show(fights[(fights.findIndex(function (f) { return f.classList.contains('is-on'); }) + 1) % fights.length]);
    });
  }, { threshold: 0.25 });
  document.querySelectorAll('.is-home video').forEach(function (v) {
    if (still) { v.removeAttribute('autoplay'); v.pause(); if (v !== stage) v.controls = !v.closest('.hero'); }
    else watch.observe(v);
  });
})();
