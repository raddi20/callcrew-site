(function () {
  var d = document, w = window;
  var reduce = w.matchMedia && w.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var saveData = navigator.connection && navigator.connection.saveData;

  // Deterministic bar heights for waveforms (no Math.random so frames are stable).
  function bars(el, n) {
    var html = '';
    for (var i = 0; i < n; i++) {
      var h = 0.25 + 0.75 * Math.abs(Math.sin(i * 1.7) * Math.cos(i * 0.45));
      html += '<i style="--h:' + h.toFixed(2) + ';--d:' + ((i * 0.137) % 0.9).toFixed(2) + '"></i>';
    }
    el.innerHTML = html;
  }
  var wave = d.getElementById('wave');
  if (wave) bars(wave, w.innerWidth < 520 ? 30 : 40);
  d.querySelectorAll('[data-bars]').forEach(function (el) { bars(el, +el.getAttribute('data-bars')); });

  // Nav hairline once scrolled.
  var nav = d.getElementById('nav'), ticking = false;
  w.addEventListener('scroll', function () {
    if (ticking) return; ticking = true;
    requestAnimationFrame(function () { nav.classList.toggle('scrolled', w.scrollY > 8); ticking = false; });
  }, { passive: true });

  // Scroll reveals.
  var items = d.querySelectorAll('[data-reveal], .cue');
  if ('IntersectionObserver' in w && !reduce) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add('in'); });
  }

  // Hero call demo.
  var c = d.getElementById('console');
  if (!c || reduce || saveData) return;
  var lines = c.querySelectorAll('.tx li'), ticket = c.querySelector('.ticket'), sms = c.querySelector('.sms');
  var state = c.querySelector('[data-state]'), timer = c.querySelector('[data-timer]'), sub = c.querySelector('[data-sub]');
  var btn = d.getElementById('pause'), label = btn.querySelector('[data-pl]');
  var WS = 170; // ms per word, live-caption pace
  lines.forEach(function (li) {
    var p = li.querySelector('p'), words = p.textContent.split(' ');
    p.innerHTML = words.map(function (t, i) { return '<span class="w" style="--wi:' + i + '">' + t + '</span>'; }).join(' ');
    li._dur = words.length * WS + 350;
    if (li.classList.contains('meta')) { p.style.setProperty('--ws', '60ms'); li._dur = words.length * 60 + 900; }
  });

  // Build the timeline: [delay before step, fn]
  var steps = [];
  function add(after, fn) { steps.push([after, fn]); }
  var secs = 0, clock = null;
  function tick() { secs++; timer.textContent = '00:' + (secs < 10 ? '0' : '') + secs; }
  function startClock() { stopClock(); clock = setInterval(tick, 1000); }
  function stopClock() { if (clock) clearInterval(clock); clock = null; }
  function say(li) {
    li.classList.add('on');
    if (li.classList.contains('ai')) c.setAttribute('data-talk', 'ai');
    else if (li.classList.contains('caller')) c.setAttribute('data-talk', 'caller');
    else c.removeAttribute('data-talk');
  }
  function reset() {
    c.classList.remove('fade');
    lines.forEach(function (li) { li.classList.remove('on'); });
    ticket.classList.remove('on'); sms.classList.remove('on');
    c.removeAttribute('data-talk'); c.setAttribute('data-phase', 'ring');
    state.textContent = 'Incoming call'; sub.textContent = 'After hours · your business line';
    secs = 0; timer.textContent = '00:00';
  }
  add(0, reset);
  add(1900, function () { c.setAttribute('data-phase', 'live'); state.textContent = 'Live call'; sub.textContent = 'Connected'; startClock(); });
  add(500, function () { say(lines[0]); });
  add(lines[0]._dur, function () { c.removeAttribute('data-talk'); });
  add(450, function () { say(lines[1]); });
  add(lines[1]._dur, function () { c.removeAttribute('data-talk'); });
  add(450, function () { say(lines[2]); });
  add(lines[2]._dur, function () { c.removeAttribute('data-talk'); });
  add(450, function () { say(lines[3]); });
  add(lines[3]._dur, function () { ticket.classList.add('on'); });
  add(900, function () { say(lines[4]); });
  add(lines[4]._dur, function () { c.removeAttribute('data-talk'); });
  add(600, function () { stopClock(); c.setAttribute('data-phase', 'done'); state.textContent = 'Call ended · summary sent'; sub.textContent = 'Owner texted'; });
  add(500, function () { sms.classList.add('on'); });
  add(5200, function () { c.classList.add('fade'); });
  add(800, function () { });

  var i = 0, t = null, due = 0, left = 0, paused = false, visible = true, started = false;
  function run() {
    var s = steps[i];
    s[1]();
    i = (i + 1) % steps.length;
    schedule(steps[i][0]);
  }
  function schedule(ms) { due = Date.now() + ms; t = setTimeout(run, ms); }
  function halt() {
    if (t) { clearTimeout(t); t = null; left = Math.max(0, due - Date.now()); }
    stopClock(); c.classList.add('paused');
  }
  function go() {
    if (paused || !visible || t) return;
    c.classList.remove('paused');
    if (c.getAttribute('data-phase') === 'live') startClock();
    schedule(left);
  }
  c.classList.add('anim');
  reset();
  btn.hidden = false;
  btn.addEventListener('click', function () {
    paused = !paused;
    btn.setAttribute('aria-pressed', paused ? 'true' : 'false');
    label.textContent = paused ? 'Play' : 'Pause';
    if (paused) halt(); else go();
  });
  i = 1; left = steps[1][0];
  if ('IntersectionObserver' in w) {
    new IntersectionObserver(function (es) {
      visible = es[0].isIntersecting;
      if (visible) go(); else halt();
    }).observe(c);
  } else { go(); }
  d.addEventListener('visibilitychange', function () {
    if (d.hidden) halt(); else { visible = true; go(); }
  });
})();
