/* ============================================================
   ГРАНД-ПАЛАС СПОРТ — main.js (bold / kinetic v2)
   ============================================================ */
(function () {
  'use strict';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isTouch = window.matchMedia('(hover: none)').matches;
  const mqMobile = window.matchMedia('(max-width: 760px)');

  /* ---------- Smooth scroll ---------- */
  let lenis = null;
  if (window.Lenis && !reduce) {
    lenis = new window.Lenis({ lerp: 0.09, wheelMultiplier: 1, smoothWheel: true });
    const raf = t => { lenis.raf(t); requestAnimationFrame(raf); };
    requestAnimationFrame(raf);
  }
  const scrollTo = t => { lenis ? lenis.scrollTo(t, { offset: 0 }) : t.scrollIntoView({ behavior: 'smooth' }); };

  /* ---------- Loader ---------- */
  const loader = document.getElementById('loader');
  const countEl = document.getElementById('loaderCount');
  const barEl = document.getElementById('loaderBar');
  document.body.classList.add('loading');
  const startHero = () => document.querySelectorAll('.hero .line-mask, .hero .line-rise').forEach(el => el.classList.add('in'));
  if (loader && !reduce) {
    const dur = 1300, t0 = performance.now();
    const tick = t => {
      const p = Math.min(1, (t - t0) / dur);
      countEl.textContent = Math.round(p * 100);
      barEl.style.width = (p * 100) + '%';
      if (p < 1) requestAnimationFrame(tick);
      else { loader.classList.add('done'); document.body.classList.remove('loading'); startHero(); setTimeout(() => loader.remove(), 1000); }
    };
    requestAnimationFrame(tick);
  } else { if (loader) loader.remove(); document.body.classList.remove('loading'); startHero(); }

  /* ---------- Hero slideshow ---------- */
  const slides = [...document.querySelectorAll('.hero__slide')];
  if (slides.length > 1 && !reduce) {
    let si = 0;
    setInterval(() => {
      slides[si].classList.remove('is-on');
      si = (si + 1) % slides.length;
      slides[si].classList.add('is-on');
    }, 5200);
  }

  /* ---------- Header + pill ---------- */
  const hdr = document.getElementById('hdr');
  const pill = document.getElementById('pill');
  let lastY = 0;
  const onScrollHdr = () => {
    const y = window.scrollY;
    hdr.classList.toggle('solid', y > window.innerHeight * 0.6);
    hdr.classList.toggle('hide', y > lastY && y > 400);
    if (pill) pill.classList.toggle('show', y > window.innerHeight && !mqMobile.matches);
    lastY = y;
  };
  window.addEventListener('scroll', onScrollHdr, { passive: true });
  onScrollHdr();

  /* ---------- Mobile menu ---------- */
  const burger = document.getElementById('burger');
  const nav = document.getElementById('nav');
  const pillMenu = document.getElementById('pillMenu');
  const closeMenu = () => { burger.classList.remove('open'); nav.classList.remove('open'); burger.setAttribute('aria-expanded', 'false'); document.body.classList.remove('menu-open'); };
  const toggleMenu = () => { const o = nav.classList.toggle('open'); burger.classList.toggle('open', o); burger.setAttribute('aria-expanded', String(o)); document.body.classList.toggle('menu-open', o); };
  burger.addEventListener('click', toggleMenu);
  pillMenu && pillMenu.addEventListener('click', toggleMenu);
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeMenu(); });

  /* ---------- Anchors ---------- */
  document.querySelectorAll('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const id = a.getAttribute('href'); if (id.length < 2) return;
    const t = document.querySelector(id); if (!t) return;
    e.preventDefault(); closeMenu(); scrollTo(t);
  }));

  /* ---------- Reveal ---------- */
  const io = ('IntersectionObserver' in window && !reduce) ? new IntersectionObserver(es => {
    es.forEach(en => { if (en.isIntersecting) {
      const sibs = [...en.target.parentElement.children].filter(c => c.classList.contains('reveal'));
      setTimeout(() => en.target.classList.add('visible'), Math.min(Math.max(0, sibs.indexOf(en.target)), 7) * 65);
      io.unobserve(en.target);
    }});
  }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' }) : null;
  document.querySelectorAll('.reveal').forEach(el => io ? io.observe(el) : el.classList.add('visible'));

  /* ---------- Kinetic words (spaces preserved) ---------- */
  document.querySelectorAll('.reveal-words').forEach(block => {
    const words = block.textContent.trim().split(/\s+/);
    block.textContent = '';
    words.forEach((w, i) => {
      const s = document.createElement('span'); s.className = 'w'; s.textContent = w;
      block.appendChild(s);
      if (i < words.length - 1) block.appendChild(document.createTextNode(' '));
    });
    const spans = [...block.querySelectorAll('.w')];
    if (reduce || !('IntersectionObserver' in window)) { spans.forEach(s => s.classList.add('on')); return; }
    const wio = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { spans.forEach((s, i) => setTimeout(() => s.classList.add('on'), i * 55)); wio.disconnect(); } }), { threshold: 0.3 });
    wio.observe(block);
  });

  /* ---------- Pinned horizontal directions ---------- */
  const pin = document.getElementById('directions');
  const track = document.getElementById('pinTrack');
  let pinData = null;
  const setupPin = () => {
    if (!pin || !track) return;
    if (mqMobile.matches || reduce) { pin.style.height = ''; track.style.transform = ''; pinData = null; return; }
    const overflow = Math.max(0, track.scrollWidth - window.innerWidth);
    pin.style.height = (window.innerHeight + overflow) + 'px';
    pinData = { top: pin.offsetTop, overflow };
  };
  const updatePin = () => {
    if (!pinData) return;
    const p = Math.min(1, Math.max(0, (window.scrollY - pinData.top) / pinData.overflow));
    track.style.transform = `translate3d(${(-p * pinData.overflow).toFixed(1)}px,0,0)`;
  };
  if (pin && track) { setupPin(); (function loop() { updatePin(); requestAnimationFrame(loop); })(); window.addEventListener('resize', setupPin); setTimeout(setupPin, 500); }

  /* ---------- Parallax ---------- */
  const pEls = [...document.querySelectorAll('[data-parallax]')];
  if (pEls.length && !reduce) (function loop() {
    const vh = window.innerHeight;
    pEls.forEach(el => {
      const r = el.getBoundingClientRect();
      if (r.bottom < -100 || r.top > vh + 100) return;
      const sp = parseFloat(el.dataset.parallax) || 0.05;
      el.style.transform = `translate3d(0,${((r.top + r.height / 2 - vh / 2) * -sp).toFixed(1)}px,0)`;
    });
    requestAnimationFrame(loop);
  })();

  /* ---------- Magnetic buttons ---------- */
  if (!isTouch && !reduce) document.querySelectorAll('.magnetic').forEach(btn => {
    btn.addEventListener('pointermove', e => {
      const r = btn.getBoundingClientRect();
      btn.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.25}px,${(e.clientY - r.top - r.height / 2) * 0.35}px)`;
    });
    btn.addEventListener('pointerleave', () => { btn.style.transform = ''; });
  });

  /* ---------- Trainers: figures + click reveal ---------- */
  const stage = document.getElementById('trStage');
  if (stage) {
    const figs = [...stage.querySelectorAll('.fig')];
    const panel = document.getElementById('trPanel');
    const elIdx = document.getElementById('trIdx');
    const elName = document.getElementById('trName');
    const elRole = document.getElementById('trRole');
    const elAch = document.getElementById('trAch');
    const openFig = (fig, i) => {
      figs.forEach(f => f.classList.remove('active'));
      fig.classList.add('active');
      stage.classList.add('has-active');
      elIdx.textContent = String(i + 1).padStart(2, '0');
      elName.textContent = fig.dataset.name;
      elRole.textContent = fig.dataset.role;
      elAch.innerHTML = '';
      (fig.dataset.ach || '').split('|').forEach(a => { const li = document.createElement('li'); li.textContent = a; elAch.appendChild(li); });
      panel.classList.add('on'); panel.setAttribute('aria-hidden', 'false');
      // bring the active figure into the visible (left) zone, out from behind the panel
      const row = document.getElementById('trRow');
      if (row && !mqMobile.matches) requestAnimationFrame(() => row.scrollTo({ left: Math.max(0, fig.offsetLeft - 40), behavior: 'smooth' }));
    };
    const closeFig = () => { figs.forEach(f => f.classList.remove('active')); stage.classList.remove('has-active'); panel.classList.remove('on'); panel.setAttribute('aria-hidden', 'true'); };

    // drag-to-scroll the figures strip (листать вбок)
    const row = document.getElementById('trRow');
    let dragMoved = false;
    if (row) {
      let down = false, sx = 0, sl = 0;
      row.addEventListener('pointerdown', e => { down = true; dragMoved = false; sx = e.clientX; sl = row.scrollLeft; row.classList.add('dragging'); row.setPointerCapture(e.pointerId); });
      row.addEventListener('pointermove', e => { if (!down) return; const dx = e.clientX - sx; if (Math.abs(dx) > 5) dragMoved = true; row.scrollLeft = sl - dx; });
      const end = () => { down = false; row.classList.remove('dragging'); };
      row.addEventListener('pointerup', end);
      row.addEventListener('pointercancel', end);

      // arrow buttons
      const fig0 = row.querySelector('.fig');
      const stepBy = () => {
        const w = fig0 ? fig0.getBoundingClientRect().width : 260;
        const gap = parseFloat(getComputedStyle(row).columnGap) || 40;
        return w + gap;
      };
      document.getElementById('trPrev')?.addEventListener('click', () => row.scrollBy({ left: -stepBy(), behavior: 'smooth' }));
      document.getElementById('trNext')?.addEventListener('click', () => row.scrollBy({ left: stepBy(), behavior: 'smooth' }));
    }

    figs.forEach((f, i) => f.addEventListener('click', () => { if (dragMoved) return; f.classList.contains('active') ? closeFig() : openFig(f, i); }));
    document.getElementById('trClose').addEventListener('click', closeFig);
    document.addEventListener('keydown', e => { if (e.key === 'Escape') closeFig(); });
  }

  /* ---------- Lightbox ---------- */
  const lb = document.getElementById('lightbox');
  const lbImg = lb.querySelector('.lightbox__img');
  const items = [...document.querySelectorAll('.gal__cell')];
  let cur = 0;
  const open = i => { cur = i; lbImg.src = items[i].dataset.full; lbImg.alt = items[i].querySelector('img').alt; lb.classList.add('open'); lb.setAttribute('aria-hidden', 'false'); lenis && lenis.stop(); document.body.style.overflow = 'hidden'; };
  const close = () => { lb.classList.remove('open'); lb.setAttribute('aria-hidden', 'true'); lenis && lenis.start(); document.body.style.overflow = ''; };
  const stp = d => open((cur + d + items.length) % items.length);
  items.forEach((it, i) => it.addEventListener('click', () => open(i)));
  lb.querySelector('.lightbox__close').addEventListener('click', close);
  lb.querySelector('.lightbox__nav--prev').addEventListener('click', () => stp(-1));
  lb.querySelector('.lightbox__nav--next').addEventListener('click', () => stp(1));
  lb.addEventListener('click', e => { if (e.target === lb) close(); });
  document.addEventListener('keydown', e => { if (!lb.classList.contains('open')) return; if (e.key === 'Escape') close(); if (e.key === 'ArrowLeft') stp(-1); if (e.key === 'ArrowRight') stp(1); });

  /* ---------- Map ---------- */
  const mapPh = document.getElementById('mapPlaceholder');
  mapPh && mapPh.addEventListener('click', () => { const f = document.createElement('iframe'); f.src = mapPh.dataset.src; f.title = 'Карта — Всеволожск'; f.loading = 'lazy'; f.setAttribute('allowfullscreen', ''); mapPh.replaceWith(f); });

  document.getElementById('year').textContent = new Date().getFullYear();
})();
