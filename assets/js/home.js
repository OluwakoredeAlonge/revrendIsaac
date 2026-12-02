(function () {
  'use strict';
  var EVENT = {
    title: 'Priestly Ordination of Rev. Dcn. Michael Adeyemi',
    start: '2026-12-12T10:00:00+01:00',
    end: '2026-12-12T13:00:00+01:00',
    place: 'Holy Cross Cathedral, 14 Cathedral Road, City Name',
    about: 'You are invited to the priestly ordination of Rev. Dcn. Michael Adeyemi.'
  };
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* mobile drawer */
  var burger = $('#burger'), drawer = $('#drawer');
  var setDrawer = function (open) {
    drawer.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', String(open));
    document.body.style.overflow = open ? 'hidden' : '';
  };
  burger.addEventListener('click', function () { setDrawer(!drawer.classList.contains('open')); });
  $$('a', drawer).forEach(function (a) { a.addEventListener('click', function () { setDrawer(false); }); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && drawer.classList.contains('open')) setDrawer(false); });

  /* scroll reveals */
  var rv = $$('.rv');
  var showAll = function () { rv.forEach(function (e) { e.classList.add('in'); }); };
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    rv.forEach(function (e) { io.observe(e); });
    setTimeout(showAll, 6000);
  } else { showAll(); }

  /* the letter lights up word by word */
  var blocks = $$('[data-words]');
  blocks.forEach(function (b) {
    var words = b.textContent.trim().split(/\s+/);
    b.setAttribute('aria-label', words.join(' '));
    b.innerHTML = words.map(function (w) { return '<span class="w" aria-hidden="true">' + w + '</span>'; }).join(' ');
  });
  var head = $('#head'), stick = $('#stick');
  var onScroll = function () {
    var y = window.scrollY, vh = window.innerHeight;
    head.classList.toggle('solid', y > 30);
    var total = document.documentElement.scrollHeight;
    if (stick) stick.classList.toggle('show', y > vh * 0.9 && y < total - vh * 2.1);
    blocks.forEach(function (b) {
      var spans = $$('.w', b), r = b.getBoundingClientRect();
      var p = Math.max(0, Math.min(1, (vh * 0.85 - r.top) / (r.height + vh * 0.35)));
      var lit = Math.round(p * spans.length);
      spans.forEach(function (s, i) { s.classList.toggle('on', i < lit || reduce); });
    });
  };
  var ticking = false;
  window.addEventListener('scroll', function () {
    if (ticking) return; ticking = true;
    requestAnimationFrame(function () { onScroll(); ticking = false; });
  }, { passive: true });
  window.addEventListener('resize', onScroll);
  onScroll();

  /* countdown */
  var cd = $('#countdown');
  if (cd) {
    var target = new Date(cd.getAttribute('data-target')).getTime();
    var cells = $$('[data-cd]', cd);
    var pad = function (n, l) { n = String(n); while (n.length < l) n = '0' + n; return n; };
    var tick = function () {
      var diff = target - Date.now();
      if (isNaN(diff) || diff <= 0) { $('.wrap', cd).innerHTML = '<p class="cd-done">Today. Amen.</p>'; clearInterval(timer); return; }
      var v = { d: Math.floor(diff / 864e5), h: Math.floor(diff % 864e5 / 36e5), m: Math.floor(diff % 36e5 / 6e4), s: Math.floor(diff % 6e4 / 1e3) };
      cells.forEach(function (c) { var k = c.getAttribute('data-cd'); c.textContent = pad(v[k], k === 'd' ? 3 : 2); });
    };
    var timer = setInterval(tick, 1000);
    tick();
  }

  /* add to calendar */
  var stamp = function (iso) {
    var d = new Date(iso), p = function (n) { return String(n).padStart(2, '0'); };
    return d.getUTCFullYear() + p(d.getUTCMonth() + 1) + p(d.getUTCDate()) + 'T' + p(d.getUTCHours()) + p(d.getUTCMinutes()) + p(d.getUTCSeconds()) + 'Z';
  };
  $$('[data-ics]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Ordination Invitation//EN', 'BEGIN:VEVENT',
        'UID:ordination-' + stamp(EVENT.start) + '@invitation', 'DTSTAMP:' + stamp(new Date().toISOString()),
        'DTSTART:' + stamp(EVENT.start), 'DTEND:' + stamp(EVENT.end), 'SUMMARY:' + EVENT.title,
        'LOCATION:' + EVENT.place.replace(/,/g, '\\,'), 'DESCRIPTION:' + EVENT.about, 'END:VEVENT', 'END:VCALENDAR'];
      var url = URL.createObjectURL(new Blob([lines.join('\r\n')], { type: 'text/calendar;charset=utf-8' }));
      var a = document.createElement('a'); a.href = url; a.download = 'ordination.ics';
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
    });
  });

  /* copy buttons */
  $$('[data-copy]').forEach(function (btn) {
    var label = $('[data-label]', btn), original = label ? label.textContent : '';
    btn.addEventListener('click', function () {
      var text = btn.getAttribute('data-copy');
      var done = function (m) { if (label) { label.textContent = m; setTimeout(function () { label.textContent = original; }, 2200); } };
      var fallback = function () {
        try {
          var f = document.createElement('textarea'); f.value = text; f.setAttribute('readonly', '');
          f.style.cssText = 'position:fixed;opacity:0'; document.body.appendChild(f); f.select();
          var ok = document.execCommand('copy'); document.body.removeChild(f);
          done(ok ? 'Copied' : 'Select and copy');
        } catch (e) { done('Select and copy'); }
      };
      if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).then(function () { done('Copied'); }, fallback);
      else fallback();
    });
  });
  /* gallery: lightbox and local photo picker */
  var grid = $('#gallery-grid'), lb = $('#lightbox');
  if (grid && lb) {
    var lbImg = $('img', lb), lbCap = $('#lb-caption'), cur = 0;
    var items = function () { return $$('[data-lightbox]', grid); };
    var show = function (i) {
      var list = items(); if (!list.length) return;
      cur = (i + list.length) % list.length;
      var b = list[cur];
      lbImg.src = b.getAttribute('data-src');
      lbImg.alt = b.getAttribute('data-caption') || 'Photo';
      lbCap.textContent = b.getAttribute('data-caption') || '';
    };
    var openLb = function (i) { show(i); lb.classList.add('open'); document.body.style.overflow = 'hidden'; };
    var closeLb = function () { lb.classList.remove('open'); document.body.style.overflow = ''; };
    grid.addEventListener('click', function (e) { var b = e.target.closest('[data-lightbox]'); if (b) openLb(items().indexOf(b)); });
    $('#lb-close').addEventListener('click', closeLb);
    $('#lb-prev').addEventListener('click', function () { show(cur - 1); });
    $('#lb-next').addEventListener('click', function () { show(cur + 1); });
    lb.addEventListener('click', function (e) { if (e.target === lb) closeLb(); });
    document.addEventListener('keydown', function (e) {
      if (!lb.classList.contains('open')) return;
      if (e.key === 'Escape') closeLb();
      if (e.key === 'ArrowRight') show(cur + 1);
      if (e.key === 'ArrowLeft') show(cur - 1);
    });
    var picker = $('#picker'), drop = $('#dropzone'), errBox = $('#picker-error'), MAX_MB = 25;
    var addFiles = function (list) {
      errBox.hidden = true;
      var skipped = [];
      Array.prototype.slice.call(list || []).forEach(function (file) {
        if (file.type.indexOf('image/') !== 0) { skipped.push(file.name + ' is not a photo'); return; }
        if (file.size > MAX_MB * 1048576) { skipped.push(file.name + ' is larger than ' + MAX_MB + ' MB'); return; }
        var url = URL.createObjectURL(file), name = file.name.replace(/\.[^.]+$/, '');
        var wrap = document.createElement('div');
        var btn = document.createElement('button');
        btn.type = 'button'; btn.className = 'shot';
        btn.setAttribute('data-lightbox', ''); btn.setAttribute('data-src', url); btn.setAttribute('data-caption', name);
        var img = document.createElement('img'); img.alt = name; img.src = url;
        var cap = document.createElement('span'); cap.className = 'cap'; cap.textContent = name;
        btn.appendChild(img); btn.appendChild(cap); wrap.appendChild(btn);
        grid.insertBefore(wrap, grid.firstChild);
      });
      if (skipped.length) { errBox.textContent = 'Some files were skipped: ' + skipped.join(', ') + '.'; errBox.hidden = false; }
    };
    picker.addEventListener('change', function () { addFiles(picker.files); picker.value = ''; });
    ['dragenter', 'dragover'].forEach(function (ev) { drop.addEventListener(ev, function (e) { e.preventDefault(); drop.classList.add('over'); }); });
    ['dragleave', 'drop'].forEach(function (ev) { drop.addEventListener(ev, function (e) { e.preventDefault(); drop.classList.remove('over'); }); });
    drop.addEventListener('drop', function (e) { addFiles(e.dataTransfer && e.dataTransfer.files); });
  }
})();
