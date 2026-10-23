(function () {
    'use strict';

    var EVENT = {
        title: 'Priestly Ordination of Rev. Dcn. Michael Adeyemi',
        start: '2026-12-12T10:00:00+01:00',
        end: '2026-12-12T13:00:00+01:00',
        place: 'Holy Cross Cathedral, 14 Cathedral Road, City Name',
        about: 'You are invited to the priestly ordination of Rev. Dcn. Michael Adeyemi.'
    };

    var $ = function (sel, root) { return (root || document).querySelector(sel); };
    var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };
    var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    /* mobile menu */
    var menuBtn = $('#menu-btn');
    var menu = $('#menu');
    if (menuBtn && menu) {
        var setMenu = function (open) {
            menu.classList.toggle('hidden', !open);
            menu.classList.toggle('flex', open);
            menuBtn.setAttribute('aria-expanded', String(open));
            document.body.style.overflow = open ? 'hidden' : '';
        };
        menuBtn.addEventListener('click', function () { setMenu(menu.classList.contains('hidden')); });
        $$('a', menu).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
    }

    /* scroll reveals, with a fallback so nothing can stay hidden */
    var reveals = $$('.rv, .roll-line');
    var showAll = function () { reveals.forEach(function (el) { el.classList.add('in'); }); };
    if ('IntersectionObserver' in window && !reduceMotion) {
        var io = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (!entry.isIntersecting) return;
                entry.target.classList.add('in');
                io.unobserve(entry.target);
            });
        }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
        reveals.forEach(function (el) { io.observe(el); });
        setTimeout(showAll, 4500);
    } else {
        showAll();
    }

    /* words light up as the letter scrolls past */
    var wordBlocks = $$('[data-words]');
    wordBlocks.forEach(function (block) {
        var words = block.textContent.trim().split(/\s+/);
        block.setAttribute('aria-label', words.join(' '));
        block.innerHTML = words.map(function (w) {
            return '<span class="w" aria-hidden="true">' + w + '</span>';
        }).join(' ');
    });
    var updateWords = function () {
        wordBlocks.forEach(function (block) {
            var spans = $$('.w', block);
            var rect = block.getBoundingClientRect();
            var vh = window.innerHeight;
            var progress = (vh * 0.85 - rect.top) / (rect.height + vh * 0.35);
            progress = Math.max(0, Math.min(1, progress));
            var lit = Math.round(progress * spans.length);
            spans.forEach(function (s, i) { s.classList.toggle('on', i < lit || reduceMotion); });
        });
    };

    /* hero name drifts sideways, the rose turns, and a hairline tracks progress */
    var shifters = $$('[data-shift]');
    var rotators = $$('[data-rotate]');
    var bar = $('#progress');
    var updateMotion = function () {
        var y = window.scrollY;
        if (!reduceMotion) {
            shifters.forEach(function (el) {
                el.style.setProperty('--sx', Math.min(y, 900) * (parseFloat(el.getAttribute('data-shift')) || 0.1));
            });
            rotators.forEach(function (el) {
                el.style.transform = 'rotate(' + (y * (parseFloat(el.getAttribute('data-rotate')) || 0.05)) + 'deg)';
            });
        }
        if (bar) {
            var max = document.documentElement.scrollHeight - window.innerHeight;
            bar.style.transform = 'scaleX(' + (max > 0 ? Math.min(1, y / max) : 0) + ')';
        }
    };

    var ticking = false;
    window.addEventListener('scroll', function () {
        if (ticking) return;
        ticking = true;
        window.requestAnimationFrame(function () {
            updateWords();
            updateMotion();
            ticking = false;
        });
    }, { passive: true });
    window.addEventListener('resize', updateWords);
    updateWords();
    updateMotion();

    /* countdown with rolling digits */
    var cd = $('#countdown');
    if (cd) {
        var target = new Date(cd.getAttribute('data-target')).getTime();
        var cells = $$('[data-cd]', cd).map(function (cell) {
            var len = parseInt(cell.getAttribute('data-len'), 10) || 2;
            var cols = [];
            cell.textContent = '';
            for (var i = 0; i < len; i++) {
                var dg = document.createElement('span');
                dg.className = 'dg';
                var inner = document.createElement('span');
                inner.className = 'dg-in still';
                for (var n = 0; n < 10; n++) {
                    var d = document.createElement('span');
                    d.textContent = n;
                    inner.appendChild(d);
                }
                dg.appendChild(inner);
                cell.appendChild(dg);
                cols.push(inner);
            }
            return { key: cell.getAttribute('data-cd'), len: len, cols: cols };
        });
        var first = true;
        var tick = function () {
            var diff = target - Date.now();
            if (isNaN(diff) || diff <= 0) {
                cd.innerHTML = '<p class="display py-10 text-5xl italic text-rubric md:text-7xl">Today. Amen.</p>';
                return;
            }
            var values = {
                d: Math.floor(diff / 86400000),
                h: Math.floor((diff % 86400000) / 3600000),
                m: Math.floor((diff % 3600000) / 60000),
                s: Math.floor((diff % 60000) / 1000)
            };
            cells.forEach(function (cell) {
                var str = String(values[cell.key]);
                while (str.length < cell.len) str = '0' + str;
                cell.cols.forEach(function (col, i) { col.style.setProperty('--n', str.charAt(i)); });
            });
            if (first) {
                first = false;
                setTimeout(function () {
                    cells.forEach(function (cell) { cell.cols.forEach(function (col) { col.classList.remove('still'); }); });
                }, 60);
            }
        };
        tick();
        setInterval(tick, 1000);
    }

    /* add to calendar */
    var stamp = function (iso) {
        var d = new Date(iso);
        var p = function (n) { return String(n).padStart(2, '0'); };
        return d.getUTCFullYear() + p(d.getUTCMonth() + 1) + p(d.getUTCDate()) + 'T' + p(d.getUTCHours()) + p(d.getUTCMinutes()) + p(d.getUTCSeconds()) + 'Z';
    };
    $$('[data-ics]').forEach(function (btn) {
        btn.addEventListener('click', function () {
            var lines = [
                'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Ordination Invitation//EN', 'BEGIN:VEVENT',
                'UID:ordination-' + stamp(EVENT.start) + '@invitation',
                'DTSTAMP:' + stamp(new Date().toISOString()),
                'DTSTART:' + stamp(EVENT.start),
                'DTEND:' + stamp(EVENT.end),
                'SUMMARY:' + EVENT.title,
                'LOCATION:' + EVENT.place.replace(/,/g, '\\,'),
                'DESCRIPTION:' + EVENT.about,
                'END:VEVENT', 'END:VCALENDAR'
            ];
            var blob = new Blob([lines.join('\r\n')], { type: 'text/calendar;charset=utf-8' });
            var url = URL.createObjectURL(blob);
            var a = document.createElement('a');
            a.href = url;
            a.download = 'ordination.ics';
            document.body.appendChild(a);
            a.click();
            a.remove();
            setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
        });
    });

    /* copy buttons */
    var legacyCopy = function (text) {
        var field = document.createElement('textarea');
        field.value = text;
        field.setAttribute('readonly', '');
        field.style.position = 'fixed';
        field.style.opacity = '0';
        document.body.appendChild(field);
        field.select();
        var ok = document.execCommand('copy');
        document.body.removeChild(field);
        if (!ok) throw new Error('copy rejected');
    };
    $$('[data-copy]').forEach(function (btn) {
        var label = $('[data-label]', btn);
        var original = label ? label.textContent : '';
        btn.addEventListener('click', function () {
            var text = btn.getAttribute('data-copy');
            var done = function (msg) {
                if (label) label.textContent = msg;
                setTimeout(function () { if (label) label.textContent = original; }, 2200);
            };
            var fallback = function () {
                try { legacyCopy(text); done('Copied'); } catch (e) { done('Select and copy'); }
            };
            if (navigator.clipboard && window.isSecureContext) {
                navigator.clipboard.writeText(text).then(function () { done('Copied'); }, fallback);
            } else {
                fallback();
            }
        });
    });

    /* gallery: lightbox and local photo picker */
    var grid = $('#gallery-grid');
    var lightbox = $('#lightbox');
    if (grid && lightbox) {
        var lbImg = $('img', lightbox);
        var lbCap = $('#lb-caption');
        var current = 0;
        var items = function () { return $$('[data-lightbox]', grid); };
        var show = function (i) {
            var list = items();
            if (!list.length) return;
            current = (i + list.length) % list.length;
            var btn = list[current];
            lbImg.src = btn.getAttribute('data-src');
            lbImg.alt = btn.getAttribute('data-caption') || 'Photo';
            lbCap.textContent = btn.getAttribute('data-caption') || '';
        };
        var open = function (i) {
            show(i);
            lightbox.classList.add('open');
            document.body.style.overflow = 'hidden';
        };
        var close = function () {
            lightbox.classList.remove('open');
            document.body.style.overflow = '';
        };
        grid.addEventListener('click', function (e) {
            var btn = e.target.closest('[data-lightbox]');
            if (btn) open(items().indexOf(btn));
        });
        $('#lb-close').addEventListener('click', close);
        $('#lb-prev').addEventListener('click', function () { show(current - 1); });
        $('#lb-next').addEventListener('click', function () { show(current + 1); });
        lightbox.addEventListener('click', function (e) { if (e.target === lightbox) close(); });
        document.addEventListener('keydown', function (e) {
            if (!lightbox.classList.contains('open')) return;
            if (e.key === 'Escape') close();
            if (e.key === 'ArrowRight') show(current + 1);
            if (e.key === 'ArrowLeft') show(current - 1);
        });

        var picker = $('#picker');
        var drop = $('#dropzone');
        var errorBox = $('#picker-error');
        var MAX_MB = 25;
        var addFiles = function (fileList) {
            errorBox.classList.add('hidden');
            var skipped = [];
            Array.prototype.slice.call(fileList || []).forEach(function (file) {
                if (file.type.indexOf('image/') !== 0) { skipped.push(file.name + ' is not a photo'); return; }
                if (file.size > MAX_MB * 1024 * 1024) { skipped.push(file.name + ' is larger than ' + MAX_MB + ' MB'); return; }
                var url = URL.createObjectURL(file);
                var name = file.name.replace(/\.[^.]+$/, '');
                var wrap = document.createElement('div');
                wrap.className = 'mb-4 break-inside-avoid';
                wrap.innerHTML = '<button type="button" class="media-btn" data-lightbox data-src="' + url + '" data-caption="' + name.replace(/"/g, '') + '"><img alt="" src="' + url + '"><span class="cap"></span></button>';
                $('.cap', wrap).textContent = name;
                grid.insertBefore(wrap, grid.firstChild);
            });
            if (skipped.length) {
                errorBox.textContent = 'Some files were skipped: ' + skipped.join(', ') + '.';
                errorBox.classList.remove('hidden');
            }
        };
        picker.addEventListener('change', function () { addFiles(picker.files); picker.value = ''; });
        ['dragenter', 'dragover'].forEach(function (ev) {
            drop.addEventListener(ev, function (e) { e.preventDefault(); drop.classList.add('bg-paper-2'); });
        });
        ['dragleave', 'drop'].forEach(function (ev) {
            drop.addEventListener(ev, function (e) { e.preventDefault(); drop.classList.remove('bg-paper-2'); });
        });
        drop.addEventListener('drop', function (e) { addFiles(e.dataTransfer && e.dataTransfer.files); });
    }

    /* horizontal road scroller */
    var road = $('#road');
    if (road) {
        var step = function () { var c = road.firstElementChild; return c ? c.getBoundingClientRect().width + 24 : 360; };
        var prev = $('#road-prev');
        var next = $('#road-next');
        if (prev) prev.addEventListener('click', function () { road.scrollBy({ left: -step(), behavior: 'smooth' }); });
        if (next) next.addEventListener('click', function () { road.scrollBy({ left: step(), behavior: 'smooth' }); });
    }
})();
