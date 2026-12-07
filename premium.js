
(() => {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, c=document) => c.querySelector(s);
  const $$ = (s, c=document) => Array.from(c.querySelectorAll(s));

  // mark loaded
  document.documentElement.classList.add('premium-ready');

  // Scroll progress
  const bar = $('#scrollProgressBar');
  const onScroll = () => {
    const h = document.documentElement;
    const max = h.scrollHeight - h.clientHeight;
    const p = max > 0 ? (h.scrollTop / max) * 100 : 0;
    if (bar) bar.style.width = p + '%';
    const nav = $('#nav');
    if (nav) nav.classList.toggle('is-scrolled', h.scrollTop > 20);
  };
  window.addEventListener('scroll', onScroll, {passive:true}); onScroll();

  // Reveal
  const revealEls = $$('[data-reveal], .reveal, .section-head, .project, .skill-card, .game-panel, .video-card, .social-card, .bento__card, .stat, .pulsefeed__metric, .about__panel');
  revealEls.forEach(el => { if(!el.classList.contains('is-in')) el.classList.add('reveal'); });
  if (!reduce && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('is-in','is-visible'); io.unobserve(e.target); } });
    }, {threshold: 0.12, rootMargin: '0px 0px -8% 0px'});
    revealEls.forEach(el => io.observe(el));
  } else {
    revealEls.forEach(el => el.classList.add('is-in','is-visible'));
  }

  // Hero pointer glow / tilt
  const hero = $('.hero');
  const visual = $('.hero__visual');
  if (hero && visual && !reduce) {
    hero.addEventListener('pointermove', (e) => {
      const r = visual.getBoundingClientRect();
      const x = ((e.clientX - r.left) / r.width) * 100;
      const y = ((e.clientY - r.top) / r.height) * 100;
      visual.style.setProperty('--mx', x + '%');
      visual.style.setProperty('--my', y + '%');
      const rx = ((y - 50) / 18) * -1;
      const ry = ((x - 50) / 18);
      visual.style.transform = `perspective(1200px) rotateX(${rx}deg) rotateY(${ry}deg)`;
    });
    hero.addEventListener('pointerleave', () => { visual.style.transform = ''; });
  }

  // Magnetic buttons
  if (!reduce) {
    $$('.magnetic, .btn, .nav__pill, .project__link').forEach(el => {
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        const x = e.clientX - (r.left + r.width/2);
        const y = e.clientY - (r.top + r.height/2);
        el.style.transform = `translate(${x*0.12}px, ${y*0.12}px)`;
      });
      el.addEventListener('pointerleave', () => { el.style.transform = ''; });
    });
  }

  // Card tilt
  if (!reduce) {
    $$('.project, .skill-card, .bento__card, .game-panel, .video-card, .social-card').forEach(card => {
      card.addEventListener('pointermove', (e) => {
        const r = card.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width;
        const py = (e.clientY - r.top) / r.height;
        const rx = (0.5 - py) * 6;
        const ry = (px - 0.5) * 6;
        card.style.transform = `perspective(1000px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-6px)`;
      });
      card.addEventListener('pointerleave', () => { card.style.transform = ''; });
    });
  }

  // Counters
  const counters = $$('[data-count], .stat__num');
  const animateCount = (el) => {
    const raw = (el.dataset.count || el.textContent || '').trim();
    const m = raw.match(/([\d.]+)/);
    if (!m) return;
    const target = parseFloat(m[1]);
    const suffix = raw.replace(m[1], '').trim();
    const prefix = raw.startsWith(m[1]) ? '' : raw.split(m[1])[0];
    const dur = reduce ? 0 : 1400;
    const start = performance.now();
    const from = 0;
    const tick = (now) => {
      const t = dur === 0 ? 1 : Math.min(1, (now - start) / dur);
      const ease = 1 - Math.pow(1 - t, 3);
      const val = from + (target - from) * ease;
      const pretty = Number.isInteger(target) ? Math.round(val) : val.toFixed(1);
      el.textContent = `${prefix}${pretty}${suffix}`.replace(/\s+/g,' ').trim();
      if (t < 1) requestAnimationFrame(tick);
      else el.textContent = raw;
    };
    requestAnimationFrame(tick);
  };
  if ('IntersectionObserver' in window) {
    const cio = new IntersectionObserver((entries) => {
      entries.forEach(e => { if(e.isIntersecting){ animateCount(e.target); cio.unobserve(e.target); } });
    }, {threshold:.4});
    counters.forEach(c => cio.observe(c));
  }

  // Smooth anchor offset for fixed nav
  $$('#navLinks a[href^="#"]').forEach(a => {
    a.addEventListener('click', (e) => {
      const id = a.getAttribute('href');
      const target = id ? $(id) : null;
      if (!target) return;
      e.preventDefault();
      const top = target.getBoundingClientRect().top + window.scrollY - 90;
      window.scrollTo({top, behavior: reduce ? 'auto' : 'smooth'});
      history.pushState(null, '', id);
    });
  });

  // Active nav link
  const sections = $$('section[id], header[id]');
  const links = $$('#navLinks a[href^="#"]');
  const setActive = () => {
    let current = 'home';
    sections.forEach(sec => { const r = sec.getBoundingClientRect(); if (r.top <= 140 && r.bottom > 140) current = sec.id; });
    links.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + current));
  };
  window.addEventListener('scroll', setActive, {passive:true}); setActive();

  // Quick tools dock (real, local-only)
  const dock = document.createElement('div');
  dock.className = 'quick-tools';
  dock.innerHTML = `
    <button type="button" class="qt" data-qt="top" aria-label="Back to top" title="Back to top">?</button>
    <button type="button" class="qt" data-qt="theme" aria-label="Toggle theme" title="Toggle theme">?</button>
    <button type="button" class="qt" data-qt="copy" aria-label="Copy email" title="Copy email">?</button>
    <a class="qt" href="https://github.com/priyanshkk" target="_blank" rel="noopener" aria-label="GitHub" title="GitHub">GH</a>`;
  document.body.appendChild(dock);
  dock.addEventListener('click', async (e) => {
    const btn = e.target.closest('[data-qt]');
    if (!btn) return;
    const action = btn.dataset.qt;
    if (action === 'top') window.scrollTo({top:0, behavior: reduce ? 'auto' : 'smooth'});
    if (action === 'theme') { $('#themeToggle')?.click(); }
    if (action === 'copy') {
      const email = 'priyanshukumarpk3645736@gmail.com';
      try { await navigator.clipboard.writeText(email); btn.textContent='?'; setTimeout(()=>btn.textContent='?',1200); }
      catch { window.location.href = 'mailto:' + email; }
    }
  });

  // Ambient hero grain text safe (no-op if missing)
  // Add subtle stagger delays
  $$('.section-head, .about__panel, .skill-card, .project, .video-card, .social-card, .game-panel').forEach((el, i) => {
    if (!el.style.transitionDelay) el.style.transitionDelay = ((i % 6) * 60) + 'ms';
  });

  // Make project media feel alive
  $$('.project__media').forEach((m, i) => {
    m.style.background = `radial-gradient(500px 220px at 20% 20%, rgba(182,255,92,.22), transparent 60%), radial-gradient(320px 220px at 80% 30%, rgba(120,170,255,.18), transparent 60%), linear-gradient(135deg, rgba(255,255,255,.08), rgba(255,255,255,.02))`;
  });

  console.info('Premium UI layer active');
})();
