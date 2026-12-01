/**
 * Build Bright University (BBU) - Main Static JavaScript
 * Navbar shadow, toast notifications, scroll reveal, count-up numbers,
 * animated progress bars and copy-to-clipboard buttons.
 */
document.addEventListener('DOMContentLoaded', function () {
    var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // ---- Navbar: soft shadow once the page is scrolled ----
    var nav = document.getElementById('mainNav');
    if (nav) {
        var onScroll = function () { nav.classList.toggle('is-scrolled', window.scrollY > 8); };
        onScroll();
        window.addEventListener('scroll', onScroll, { passive: true });
    }

    // ---- Light / dark theme toggle (remembered in localStorage) ----
    var themeBtn = document.getElementById('themeToggle');
    if (themeBtn) {
        themeBtn.addEventListener('click', function () {
            var next = document.documentElement.getAttribute('data-bs-theme') === 'dark' ? 'light' : 'dark';
            document.documentElement.setAttribute('data-bs-theme', next);
            try { localStorage.setItem('theme', next); } catch (e) {}
        });
    }

    // ---- Toast notifications: auto-dismiss after 5s, or on click of x ----
    document.querySelectorAll('.toast-msg').forEach(function (toast) {
        var dismiss = function () {
            if (toast.classList.contains('is-leaving')) return;
            toast.classList.add('is-leaving');
            setTimeout(function () { toast.remove(); }, 350);
        };
        var close = toast.querySelector('.toast-close');
        if (close) close.addEventListener('click', dismiss);
        setTimeout(dismiss, 5000);
    });

    // ---- Scroll reveal (staggered with data-delay in ms) ----
    var reveals = document.querySelectorAll('.reveal');
    if (reduceMotion || !('IntersectionObserver' in window)) {
        reveals.forEach(function (el) { el.classList.add('is-visible'); });
    } else {
        var revealObserver = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (!entry.isIntersecting) return;
                var el = entry.target;
                el.style.transitionDelay = (el.dataset.delay || 0) + 'ms';
                el.classList.add('is-visible');
                revealObserver.unobserve(el);
            });
        }, { threshold: 0.12 });
        reveals.forEach(function (el) { revealObserver.observe(el); });
    }

    // ---- Count-up numbers: <span data-count="123">0</span> ----
    document.querySelectorAll('[data-count]').forEach(function (el) {
        var target = parseFloat(el.dataset.count) || 0;
        var decimals = parseInt(el.dataset.decimals || '0', 10);
        var format = function (v) { return v.toFixed(decimals); };
        if (reduceMotion) { el.textContent = format(target); return; }
        var duration = 1100, start = null;
        var step = function (ts) {
            if (start === null) start = ts;
            var p = Math.min((ts - start) / duration, 1);
            var eased = 1 - Math.pow(1 - p, 3);
            el.textContent = format(target * eased);
            if (p < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
    });

    // ---- Progress bars: <div data-width="62"> grows to 62% ----
    document.querySelectorAll('[data-width]').forEach(function (bar) {
        var w = bar.dataset.width + '%';
        if (reduceMotion) { bar.style.width = w; return; }
        setTimeout(function () { bar.style.width = w; }, 150);
    });

    // ---- Copy buttons: <button data-copy="text"> ----
    document.querySelectorAll('[data-copy]').forEach(function (btn) {
        btn.addEventListener('click', function () {
            var text = btn.dataset.copy;
            var done = function () {
                var original = btn.innerHTML;
                btn.innerHTML = '<i class="fas fa-check"></i> Copied';
                setTimeout(function () { btn.innerHTML = original; }, 1500);
            };
            if (navigator.clipboard && navigator.clipboard.writeText) {
                navigator.clipboard.writeText(text).then(done);
            } else {
                var tmp = document.createElement('input');
                tmp.value = text;
                document.body.appendChild(tmp);
                tmp.select();
                document.execCommand('copy');
                document.body.removeChild(tmp);
                done();
            }
        });
    });
});
