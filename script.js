/* ============================================================
   PRIYANSHU KK — PREMIUM 3D PORTFOLIO
   Interaction layer: preloader, smooth scroll, GSAP motion,
   Three.js hero + toy world, fluid field, glitch, magnetic UI, utilities.
   Every module degrades gracefully if a CDN is unavailable.
   ============================================================ */

(function () {
  'use strict';

  const root = document.documentElement;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const hasGSAP = typeof window.gsap !== 'undefined';
  const hasST = hasGSAP && typeof window.ScrollTrigger !== 'undefined';
  if (hasST) document.documentElement.classList.add('has-st');

  if (hasST) gsap.registerPlugin(ScrollTrigger);
  if (reduced || !hasGSAP) root.classList.add('no-motion');

  const EMAIL = 'priyanshukumarpk3645736@gmail.com';
  let lenis = null;
  let threeModulePromise = null;

  // One CDN request shared by the hero and the playground world.
  function loadThree() {
    if (!threeModulePromise) {
      threeModulePromise = import('https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.js');
    }
    return threeModulePromise;
  }

  /* ----------------------------------------------------------
     01 · PRELOADER (0 → 100 with curtain reveal)
     ---------------------------------------------------------- */
  function runPreloader(done) {
    const pre = document.getElementById('preloader');
    if (!pre || reduced || !hasGSAP) {
      if (pre) pre.remove();
      done();
      return;
    }

    const count = document.getElementById('loadCount');
    const bar = document.getElementById('loadBar');
    const status = document.getElementById('loadStatus');
    const stages = [
      'Booting the experience…',
      'Compiling shaders…',
      'Loading assets…',
      'Waking the interface…',
      'Ready.'
    ];

    const duration = 1250;
    const start = performance.now();

    function frame(now) {
      const t = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - t, 3);
      const value = Math.round(eased * 100);

      if (count) count.textContent = String(value).padStart(3, '0');
      if (bar) bar.style.width = value + '%';
      if (status) status.textContent = stages[Math.min(stages.length - 1, Math.floor((value / 100) * stages.length))];

      if (t < 1) {
        requestAnimationFrame(frame);
      } else {
        pre.dataset.done = '1';
        gsap.to(pre, {
          yPercent: -100,
          duration: 1.05,
          ease: 'expo.inOut',
          onComplete: function () {
            if (pre.parentNode) pre.parentNode.removeChild(pre);
            if (hasST) ScrollTrigger.refresh();
          }
        });
        done();
      }
    }
    requestAnimationFrame(frame);
  }

  function heroIntro() {
    if (!hasGSAP || reduced) {
      root.classList.add('no-motion');
      return;
    }
    const tl = gsap.timeline({ delay: 0.32 });
    tl.to('.hero__title .line > span', {
      yPercent: 0,
      duration: 1.05,
      stagger: 0.09,
      ease: 'expo.out'
    });
    const fades = [].slice.call(document.querySelectorAll('.hero [data-fade]'));
    if (fades.length) {
      tl.fromTo(fades, { y: 26, opacity: 0 }, {
        y: 0,
        opacity: 1,
        duration: 0.85,
        stagger: 0.07,
        ease: 'power3.out'
      }, '-=0.72');
    }
  }

  /* ----------------------------------------------------------
     02 · SMOOTH SCROLL + SCROLLTRIGGER MOTION
     ---------------------------------------------------------- */
  function initSmoothScroll() {
    if (window.Lenis && !reduced) {
      lenis = new Lenis({
        duration: 1.15,
        easing: function (t) { return Math.min(1, 1.001 - Math.pow(2, -10 * t)); },
        smoothWheel: true,
        wheelMultiplier: 1,
        touchMultiplier: 1.5
      });
      if (hasST) lenis.on('scroll', ScrollTrigger.update);
      if (hasGSAP) {
        gsap.ticker.add(function (time) { lenis.raf(time * 1000); });
        gsap.ticker.lagSmoothing(0);
      } else {
        const raf = function (time) { lenis.raf(time); requestAnimationFrame(raf); };
        requestAnimationFrame(raf);
      }
    }

    // Anchor links
    document.querySelectorAll('a[href^="#"]').forEach(function (link) {
      link.addEventListener('click', function (event) {
        const id = link.getAttribute('href').slice(1);
        const target = id && document.getElementById(id);
        if (!target) return;
        event.preventDefault();
        closeMenu();
        if (lenis) {
          lenis.scrollTo(target, { offset: -80, duration: 1.25 });
        } else {
          target.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
        }
      });
    });
  }

  function initScrollEffects() {
    // Progress bar + nav background
    const progress = document.getElementById('progress');
    const nav = document.getElementById('nav');
    let ticking = false;
    function onScroll() {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () {
        const max = document.documentElement.scrollHeight - window.innerHeight;
        const ratio = max > 0 ? window.scrollY / max : 0;
        if (progress) progress.style.width = (ratio * 100).toFixed(2) + '%';
        if (nav) nav.classList.toggle('is-scrolled', window.scrollY > 40);
        ticking = false;
      });
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    // Active nav link
    const links = [].slice.call(document.querySelectorAll('.nav__links a'));
    const sections = links
      .map(function (a) { return document.getElementById(a.getAttribute('href').slice(1)); })
      .filter(Boolean);
    if ('IntersectionObserver' in window && sections.length) {
      const observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          links.forEach(function (a) {
            a.classList.toggle('active', a.getAttribute('href') === '#' + entry.target.id);
          });
        });
      }, { rootMargin: '-38% 0px -56% 0px' });
      sections.forEach(function (section) { observer.observe(section); });
    }

    if (!hasST || reduced) return;

    // Section headings / eyebrow bars
    document.querySelectorAll('[data-reveal]').forEach(function (el) {
      var isHead = el.classList.contains('section-head');
      var isEyebrow = el.classList.contains('eyebrow-bar');
      gsap.fromTo(el,
        { y: isEyebrow ? 14 : 42, opacity: 0, filter: isEyebrow ? 'blur(0px)' : 'blur(7px)' },
        {
          y: 0,
          opacity: 1,
          filter: 'blur(0px)',
          duration: isEyebrow ? 0.75 : 0.95,
          ease: 'power3.out',
          onStart: function () { el.classList.add('is-in'); },
          scrollTrigger: { trigger: el, start: 'top 90%', once: true }
        }
      );
    });

    // Section frame ticks
    document.querySelectorAll('.section').forEach(function (sec) {
      ScrollTrigger.create({
        trigger: sec,
        start: 'top 82%',
        once: true,
        onEnter: function () { sec.classList.add('is-in'); }
      });
    });

    // Generic fade-ins (hero fades are handled by the intro timeline)
    document.querySelectorAll('[data-fade]').forEach(function (el) {
      if (el.closest('.hero')) return;
      gsap.fromTo(el, { y: 24, opacity: 0 }, {
        y: 0,
        opacity: 1,
        duration: 0.85,
        ease: 'power3.out',
        scrollTrigger: { trigger: el, start: 'top 90%', once: true }
      });
    });

    // Contact headline reveal
    gsap.to('.contact__title .line > span', {
      yPercent: 0,
      duration: 1.15,
      stagger: 0.12,
      ease: 'expo.out',
      scrollTrigger: { trigger: '.contact__title', start: 'top 85%', once: true }
    });

    // Stat counters
    document.querySelectorAll('[data-count]').forEach(function (el) {
      const end = parseFloat(el.getAttribute('data-count')) || 0;
      const suffix = el.getAttribute('data-suffix') || '';
      const counter = { value: 0 };
      gsap.to(counter, {
        value: end,
        duration: 1.7,
        ease: 'power2.out',
        snap: { value: 1 },
        onUpdate: function () { el.textContent = Math.round(counter.value) + suffix; },
        scrollTrigger: { trigger: el, start: 'top 90%', once: true }
      });
    });

    // Horizontal project archive on desktop; native scroll-snap on mobile
    const track = document.getElementById('projectTrack');
    if (track) {
      const mm = gsap.matchMedia();
      mm.add('(min-width: 901px)', function () {
        const distance = function () {
          return Math.max(0, track.scrollWidth - window.innerWidth + 40);
        };
        const tween = gsap.to(track, {
          x: function () { return -distance(); },
          ease: 'none',
          scrollTrigger: {
            trigger: '.projects',
            start: 'top top',
            end: function () { return '+=' + distance(); },
            scrub: 1,
            pin: true,
            anticipatePin: 1,
            invalidateOnRefresh: true
          }
        });
        return function () { tween.kill(); gsap.set(track, { clearProps: 'transform' }); };
      });

      // Subtle card-depth parallax inside the horizontal section
      gsap.utils.toArray('.project').forEach(function (card, index) {
        gsap.to(card, {
          y: index % 2 === 0 ? -12 : 12,
          ease: 'none',
          scrollTrigger: {
            trigger: '.projects',
            start: 'top bottom',
            end: 'bottom top',
            scrub: 1
          }
        });
      });
    }

    // Ambient mesh drift
    gsap.to('.ambient__mesh--one', { x: 60, y: 40, duration: 18, repeat: -1, yoyo: true, ease: 'sine.inOut' });
    gsap.to('.ambient__mesh--two', { x: -50, y: -30, duration: 22, repeat: -1, yoyo: true, ease: 'sine.inOut' });
    gsap.to('.ambient__mesh--three', { x: 40, y: -40, duration: 20, repeat: -1, yoyo: true, ease: 'sine.inOut' });
  }

  /* ----------------------------------------------------------
     03 · NAVIGATION MENU
     ---------------------------------------------------------- */
  const navToggle = document.getElementById('navToggle');
  const navLinks = document.getElementById('navLinks');
  function closeMenu() {
    if (!navLinks || !navToggle) return;
    navLinks.classList.remove('is-open');
    navToggle.setAttribute('aria-expanded', 'false');
  }
  if (navToggle && navLinks) {
    navToggle.addEventListener('click', function () {
      const open = !navLinks.classList.contains('is-open');
      navLinks.classList.toggle('is-open', open);
      navToggle.setAttribute('aria-expanded', String(open));
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeMenu();
    });
  }

  /* ----------------------------------------------------------
     04 · MAGNETIC CURSOR + MAGNETIC ELEMENTS
     ---------------------------------------------------------- */
  function initCursor() {
    if (!finePointer || reduced) return;
    const cursor = document.getElementById('cursor');
    const label = document.getElementById('cursorLabel');
    if (!cursor) return;

    let tx = window.innerWidth / 2, ty = window.innerHeight / 2;
    let cx = tx, cy = ty;

    window.addEventListener('pointermove', function (e) {
      tx = e.clientX;
      ty = e.clientY;
      cursor.style.opacity = '1';
    }, { passive: true });
    document.addEventListener('pointerleave', function () { cursor.style.opacity = '0'; });

    (function loop() {
      cx += (tx - cx) * 0.19;
      cy += (ty - cy) * 0.19;
      cursor.style.transform = 'translate3d(' + cx + 'px,' + cy + 'px,0)';
      requestAnimationFrame(loop);
    })();

    document.querySelectorAll('[data-cursor]').forEach(function (el) {
      el.addEventListener('pointerenter', function () {
        if (label) label.textContent = el.getAttribute('data-cursor') || 'VIEW';
        cursor.classList.add('is-active');
      });
      el.addEventListener('pointerleave', function () {
        cursor.classList.remove('is-active');
        if (label) label.textContent = '';
      });
    });

    document.querySelectorAll('.magnetic').forEach(function (el) {
      el.addEventListener('pointermove', function (e) {
        const rect = el.getBoundingClientRect();
        const dx = (e.clientX - rect.left - rect.width / 2) * 0.26;
        const dy = (e.clientY - rect.top - rect.height / 2) * 0.26;
        el.style.transform = 'translate3d(' + dx + 'px,' + dy + 'px,0)';
      });
      el.addEventListener('pointerleave', function () { el.style.transform = ''; });
    });
  }

  /* ----------------------------------------------------------
     05 · 3D CARD TILT
     ---------------------------------------------------------- */
  function initTilt() {
    if (!finePointer || reduced) return;
    document.querySelectorAll('.tilt').forEach(function (el) {
      const isPortrait = el.classList.contains('hero__portrait');
      const base = isPortrait ? 'translateY(-50%) ' : '';
      let frame = 0, rx = 0, ry = 0;
      el.addEventListener('pointermove', function (e) {
        const rect = el.getBoundingClientRect();
        const px = (e.clientX - rect.left) / rect.width - 0.5;
        const py = (e.clientY - rect.top) / rect.height - 0.5;
        rx = -py * 8;
        ry = px * 8;
        if (frame) return;
        frame = requestAnimationFrame(function () {
          el.style.transform = base + 'perspective(900px) rotateX(' + rx + 'deg) rotateY(' + ry + 'deg) translateY(-4px)';
          frame = 0;
        });
      });
      el.addEventListener('pointerleave', function () {
        el.style.transform = isPortrait ? 'translateY(-50%)' : '';
      });
    });
  }

  /* ----------------------------------------------------------
     06 · EXPERTISE HOVER PREVIEW
     ---------------------------------------------------------- */
  function initExpertise() {
    const list = document.getElementById('expList');
    const preview = document.getElementById('expPreview');
    const image = document.getElementById('expPreviewImg');
    if (!list || !preview || !image || !finePointer || reduced) return;

    const container = list.closest('.container');
    const rows = [].slice.call(list.querySelectorAll('.exp-row'));

    rows.forEach(function (row) {
      row.addEventListener('pointerenter', function () {
        const src = row.getAttribute('data-preview');
        if (src && image.getAttribute('src') !== src) image.setAttribute('src', src);
        preview.classList.add('is-visible');
        rows.forEach(function (other) { other.classList.toggle('is-dim', other !== row); });
      });
      row.addEventListener('pointerleave', function () {
        preview.classList.remove('is-visible');
        rows.forEach(function (other) { other.classList.remove('is-dim'); });
      });
      row.addEventListener('pointermove', function (e) {
        if (!container) return;
        const rect = container.getBoundingClientRect();
        const halfW = preview.offsetWidth / 2;
        const halfH = preview.offsetHeight / 2;
        const x = Math.min(Math.max(e.clientX - rect.left, halfW), rect.width - halfW);
        const y = Math.min(Math.max(e.clientY - rect.top, halfH), rect.height - halfH);
        preview.style.left = x + 'px';
        preview.style.top = y + 'px';
      });
    });
  }

  /* ----------------------------------------------------------
     07 · THREE.JS INTERACTIVE HERO
     ---------------------------------------------------------- */
  async function initHero3D() {
    const canvas = document.getElementById('heroCanvas');
    const wrap = document.getElementById('heroVisual');
    if (!canvas || !wrap) return;

    try {
      const THREE = await loadThree();

      const renderer = new THREE.WebGLRenderer({
        canvas: canvas,
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance'
      });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, window.innerWidth < 700 ? 1.35 : 1.8));

      const scene = new THREE.Scene();
      scene.fog = new THREE.FogExp2(0x050505, 0.055);

      const camera = new THREE.PerspectiveCamera(48, 1, 0.1, 80);
      camera.position.set(0, 0.9, 7.2);

      const world = new THREE.Group();
      scene.add(world);

      // Lights: warm key + red moon rim + cool fill
      const ambient = new THREE.AmbientLight(0x8a7a66, 0.45);
      scene.add(ambient);
      const key = new THREE.DirectionalLight(0xffe2a8, 1.1);
      key.position.set(2.5, 3.5, 4);
      scene.add(key);
      const moonLight = new THREE.PointLight(0xff4a3a, 2.4, 30);
      moonLight.position.set(-3.8, 3.2, -6);
      scene.add(moonLight);
      const fill = new THREE.PointLight(0x6fd6ff, 0.55, 20);
      fill.position.set(4, -1, 3);
      scene.add(fill);

      // Red moon
      const moon = new THREE.Mesh(
        new THREE.SphereGeometry(0.92, 32, 32),
        new THREE.MeshStandardMaterial({
          color: 0xff6a54, emissive: 0xff2d1f, emissiveIntensity: 1.35,
          roughness: 0.55, metalness: 0.1
        })
      );
      moon.position.set(-3.6, 3.1, -8.5);
      world.add(moon);
      const moonHalo = new THREE.Mesh(
        new THREE.RingGeometry(1.1, 1.75, 64),
        new THREE.MeshBasicMaterial({ color: 0xff5a42, transparent: true, opacity: 0.12, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false })
      );
      moonHalo.position.copy(moon.position);
      moonHalo.position.z += 0.05;
      world.add(moonHalo);

      // Procedural mountains (no assets)
      function makeMountains(z, color, opacity, hScale, yBase) {
        const geo = new THREE.PlaneGeometry(30, 10, 90, 26);
        const pos = geo.attributes.position;
        for (let i = 0; i < pos.count; i++) {
          const x = pos.getX(i);
          const y = pos.getY(i);
          const ridge =
            Math.abs(Math.sin(x * 0.42) * 1.4) +
            Math.abs(Math.sin(x * 0.18 + 1.2) * 2.2) +
            Math.abs(Math.sin(x * 0.85 + 0.4) * 0.55) +
            Math.sin(x * 1.7) * 0.18;
          const peak = Math.max(0, y + 2.2) * 0.55 * ridge * hScale;
          pos.setZ(i, peak);
        }
        geo.computeVertexNormals();
        const mat = new THREE.MeshStandardMaterial({
          color: color, roughness: 1, metalness: 0, transparent: opacity < 1,
          opacity: opacity, flatShading: true, side: THREE.DoubleSide
        });
        const mesh = new THREE.Mesh(geo, mat);
        mesh.rotation.x = -Math.PI / 2;
        mesh.position.set(0, yBase, z);
        return mesh;
      }
      const mountains = [
        makeMountains(-10, 0x1a1012, 0.95, 1.0, -2.2),
        makeMountains(-6, 0x120c0d, 0.98, 0.75, -2.6),
        makeMountains(-2.5, 0x0a0808, 1, 0.45, -2.9)
      ];
      mountains.forEach((m) => world.add(m));

      // Ground fog plane
      const ground = new THREE.Mesh(
        new THREE.PlaneGeometry(60, 40),
        new THREE.MeshBasicMaterial({ color: 0x0c0908, transparent: true, opacity: 0.55 })
      );
      ground.rotation.x = -Math.PI / 2;
      ground.position.y = -2.9;
      ground.position.z = -4;
      world.add(ground);

      // Relic / artifact (hero focal point)
      const relic = new THREE.Group();
      world.add(relic);

      const shell = new THREE.Mesh(
        new THREE.IcosahedronGeometry(1.28, 1),
        new THREE.MeshBasicMaterial({ color: 0xd4af37, wireframe: true, transparent: true, opacity: 0.34 })
      );
      relic.add(shell);

      const core = new THREE.Mesh(
        new THREE.IcosahedronGeometry(0.82, 0),
        new THREE.MeshStandardMaterial({ color: 0x8b5cf6, emissive: 0x4a2f8a, emissiveIntensity: 0.9, roughness: 0.25, metalness: 0.6, wireframe: true })
      );
      relic.add(core);

      relic.add(new THREE.Mesh(
        new THREE.SphereGeometry(0.72, 32, 32),
        new THREE.MeshBasicMaterial({ color: 0xffb06a, transparent: true, opacity: 0.07, blending: THREE.AdditiveBlending, depthWrite: false })
      ));

      const ringA = new THREE.Mesh(new THREE.TorusGeometry(1.95, 0.009, 8, 160), new THREE.MeshBasicMaterial({ color: 0xd4af37, transparent: true, opacity: 0.38 }));
      ringA.rotation.x = 1.2;
      relic.add(ringA);
      const ringB = new THREE.Mesh(new THREE.TorusGeometry(2.35, 0.007, 8, 160), new THREE.MeshBasicMaterial({ color: 0xff6a54, transparent: true, opacity: 0.22 }));
      ringB.rotation.y = 0.9;
      relic.add(ringB);

      const pedestal = new THREE.Mesh(
        new THREE.CylinderGeometry(0.05, 1.2, 0.18, 32, 1, true),
        new THREE.MeshBasicMaterial({ color: 0xd4af37, transparent: true, opacity: 0.08, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, depthWrite: false })
      );
      pedestal.position.y = -1.55;
      relic.add(pedestal);

      // Floating ember / dust particles
      const count = window.innerWidth < 700 ? 420 : 900;
      const pPos = new Float32Array(count * 3);
      const pSpeed = new Float32Array(count);
      for (let i = 0; i < count; i++) {
        pPos[i * 3] = (Math.random() - 0.5) * 18;
        pPos[i * 3 + 1] = Math.random() * 8 - 3;
        pPos[i * 3 + 2] = (Math.random() - 0.5) * 14 - 2;
        pSpeed[i] = 0.15 + Math.random() * 0.45;
      }
      const pGeo = new THREE.BufferGeometry();
      pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
      const dust = new THREE.Points(pGeo, new THREE.PointsMaterial({
        color: 0xffc88a, size: 0.028, transparent: true, opacity: 0.75,
        blending: THREE.AdditiveBlending, depthWrite: false
      }));
      world.add(dust);

      // Distant stars
      const starCount = window.innerWidth < 700 ? 220 : 520;
      const sPos = new Float32Array(starCount * 3);
      for (let i = 0; i < starCount; i++) {
        sPos[i * 3] = (Math.random() - 0.5) * 30;
        sPos[i * 3 + 1] = Math.random() * 10 + 1;
        sPos[i * 3 + 2] = -10 - Math.random() * 18;
      }
      const sGeo = new THREE.BufferGeometry();
      sGeo.setAttribute('position', new THREE.BufferAttribute(sPos, 3));
      const stars = new THREE.Points(sGeo, new THREE.PointsMaterial({
        color: 0xfff4dd, size: 0.03, transparent: true, opacity: 0.55,
        blending: THREE.AdditiveBlending, depthWrite: false
      }));
      world.add(stars);

      // 3D mood presets (inspired by cinematic template moods; code-only, no copied assets)
      const HERO_PRESETS = {
        forge:  { fog:0x050505, fogD:0.055, amb:[0x8a7a66,0.45], key:[0xffe2a8,1.1], moonL:[0xff4a3a,2.4], fill:[0x6fd6ff,0.55], moon:0xff6a54, moonEm:0xff2d1f, moonEmI:1.35, halo:0xff5a42, haloO:0.12, shell:0xd4af37, shellO:0.34, core:0x8b5cf6, coreEm:0x4a2f8a, coreEmI:0.9, ringA:0xd4af37, ringAO:0.38, ringB:0xff6a54, ringBO:0.22, dust:0xffc88a, dustO:0.75, stars:0xfff4dd, starsO:0.55, ground:0x0c0908, aura:0xffb06a, mts:[0x1a1012,0x120c0d,0x0a0808] },
        violet: { fog:0x05040a, fogD:0.048, amb:[0x7a6a9a,0.42], key:[0xdcc8ff,1.0], moonL:[0x8b5cf6,2.2], fill:[0x3ee8ff,0.72], moon:0xa78bfa, moonEm:0x6d28d9, moonEmI:1.55, halo:0x8b5cf6, haloO:0.14, shell:0x7cf7ff, shellO:0.36, core:0xc084fc, coreEm:0x5b21b6, coreEmI:1.0, ringA:0x7cf7ff, ringAO:0.34, ringB:0x8b5cf6, ringBO:0.24, dust:0xc4b5fd, dustO:0.72, stars:0xe9ddff, starsO:0.7, ground:0x080612, aura:0x8b5cf6, mts:[0x171026,0x100a1a,0x08050d] },
        bronze: { fog:0x080604, fogD:0.062, amb:[0x9a7a5a,0.52], key:[0xffd59a,1.15], moonL:[0xff7a3a,2.5], fill:[0xffc36a,0.35], moon:0xff8a54, moonEm:0xff4a1f, moonEmI:1.2, halo:0xffa45a, haloO:0.13, shell:0xd4a04a, shellO:0.34, core:0xcd7f32, coreEm:0x7a3f12, coreEmI:0.95, ringA:0xe0b068, ringAO:0.36, ringB:0xff8a54, ringBO:0.22, dust:0xffc27a, dustO:0.78, stars:0xffefcf, starsO:0.5, ground:0x120c07, aura:0xffb06a, mts:[0x20140d,0x160e09,0x0c0805] },
        studio: { fog:0x0a0c10, fogD:0.042, amb:[0x9aa3ad,0.55], key:[0xf5f7ff,1.0], moonL:[0xcfd8e3,1.55], fill:[0x7dd3fc,0.5], moon:0xd7dde5, moonEm:0x9aa6b2, moonEmI:0.65, halo:0xd7dde5, haloO:0.1, shell:0xf0e7cf, shellO:0.28, core:0xaeb7c4, coreEm:0x5a6572, coreEmI:0.8, ringA:0xe8dcc2, ringAO:0.3, ringB:0x9fb3c8, ringBO:0.2, dust:0xdbe4ef, dustO:0.55, stars:0xffffff, starsO:0.75, ground:0x0b0d10, aura:0xdce6f2, mts:[0x161a20,0x101318,0x090b0f] }
      };

      function applyHeroPreset(name, save) {
        const p = HERO_PRESETS[name] || HERO_PRESETS.forge;
        scene.fog.color.setHex(p.fog);
        scene.fog.density = p.fogD;
        ambient.color.setHex(p.amb[0]); ambient.intensity = p.amb[1];
        key.color.setHex(p.key[0]); key.intensity = p.key[1];
        moonLight.color.setHex(p.moonL[0]); moonLight.intensity = p.moonL[1];
        fill.color.setHex(p.fill[0]); fill.intensity = p.fill[1];
        moon.material.color.setHex(p.moon); moon.material.emissive.setHex(p.moonEm); moon.material.emissiveIntensity = p.moonEmI;
        moonHalo.material.color.setHex(p.halo); moonHalo.material.opacity = p.haloO;
        shell.material.color.setHex(p.shell); shell.material.opacity = p.shellO;
        core.material.color.setHex(p.core); core.material.emissive.setHex(p.coreEm); core.material.emissiveIntensity = p.coreEmI;
        ringA.material.color.setHex(p.ringA); ringA.material.opacity = p.ringAO;
        ringB.material.color.setHex(p.ringB); ringB.material.opacity = p.ringBO;
        dust.material.color.setHex(p.dust); dust.material.opacity = p.dustO;
        stars.material.color.setHex(p.stars); stars.material.opacity = p.starsO;
        ground.material.color.setHex(p.ground);
        relic.children.forEach((c) => { if (c.geometry && c.geometry.type === 'SphereGeometry' && c.material && c.material.blending === THREE.AdditiveBlending && c !== dust) c.material.color.setHex(p.aura); });
        mountains.forEach((m, i) => { if (p.mts[i]) m.material.color.setHex(p.mts[i]); });
        document.querySelectorAll('[data-hero-preset]').forEach((btn) => {
          const on = btn.getAttribute('data-hero-preset') === name;
          btn.classList.toggle('is-active', on);
          btn.setAttribute('aria-pressed', on ? 'true' : 'false');
        });
        wrap.dataset.heroPreset = name;
        if (save) { try { localStorage.setItem('pk-hero-preset', name); } catch (e) {} }
      }

      let savedPreset = 'forge';
      try { savedPreset = localStorage.getItem('pk-hero-preset') || 'forge'; } catch (e) {}
      if (!HERO_PRESETS[savedPreset]) savedPreset = 'forge';
      applyHeroPreset(savedPreset, false);
      document.querySelectorAll('[data-hero-preset]').forEach((btn) => {
        btn.addEventListener('click', function () { applyHeroPreset(btn.getAttribute('data-hero-preset') || 'forge', true); });
      });

      // Interaction + scroll parallax
      let mx = 0, my = 0, targetScroll = 0, scrollP = 0;
      window.addEventListener('pointermove', function (e) {
        mx = (e.clientX / window.innerWidth - 0.5) * 2;
        my = (e.clientY / window.innerHeight - 0.5) * 2;
      }, { passive: true });
      const chapterEl = document.getElementById('heroChapter');
      const chapterBar = document.getElementById('heroChapterBar');
      const chapters = ['CH.01 THE FORGE', 'CH.02 RED MOON', 'CH.03 EMBER DRIFT', 'CH.04 INTO THE FOG'];
      function measureScroll() {
        const rect = wrap.getBoundingClientRect();
        const total = rect.height + window.innerHeight;
        const passed = window.innerHeight - rect.top;
        targetScroll = Math.min(1, Math.max(0, passed / total));
        if (chapterEl) {
          const idx = Math.min(chapters.length - 1, Math.floor(targetScroll * chapters.length));
          const next = chapters[idx] + '  ·  ' + Math.round(targetScroll * 100) + '%';
          if (chapterEl.textContent !== next) chapterEl.textContent = next;
        }
      }
      window.addEventListener('scroll', measureScroll, { passive: true });
      measureScroll();

      function resize() {
        const w = wrap.clientWidth;
        const h = wrap.clientHeight;
        if (!w || !h) return;
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
      }
      if ('ResizeObserver' in window) new ResizeObserver(resize).observe(wrap);
      else window.addEventListener('resize', resize);
      resize();

      let visible = true;
      if ('IntersectionObserver' in window) {
        const io = new IntersectionObserver(function (entries) {
          visible = entries[0].isIntersecting;
        }, { threshold: 0.01 });
        io.observe(wrap);
      }

      let time = 0;
      function render() {
        requestAnimationFrame(render);
        if (!visible || document.hidden) return;
        time += 0.0032;
        scrollP += (targetScroll - scrollP) * 0.04;

        shell.rotation.y = time * 0.85 + mx * 0.28;
        shell.rotation.x = Math.sin(time * 0.7) * 0.14 - my * 0.16;
        core.rotation.y = -time * 1.25 + mx * 0.35;
        core.rotation.z = time * 0.42;
        ringA.rotation.z = time * 0.28;
        ringB.rotation.y = -time * 0.22;
        pedestal.rotation.y = time * 0.18;

        moon.position.x = -3.6 + Math.sin(time * 0.18) * 0.18 + scrollP * 1.2;
        moon.position.y = 3.1 - scrollP * 1.6 + Math.cos(time * 0.14) * 0.08;
        moonHalo.position.copy(moon.position);
        moonHalo.position.z += 0.05;
        moonHalo.rotation.z = time * 0.05;
        moonLight.position.copy(moon.position);
        moonLight.position.z += 2.2;

        const arr = pGeo.attributes.position.array;
        for (let i = 0; i < count; i++) {
          let y = arr[i * 3 + 1] + 0.0025 * pSpeed[i];
          let x = arr[i * 3] + Math.sin(time * 8 + i) * 0.0008;
          if (y > 5.2) { y = -3.2; arr[i * 3] = (Math.random() - 0.5) * 18; }
          arr[i * 3] = x;
          arr[i * 3 + 1] = y;
        }
        pGeo.attributes.position.needsUpdate = true;
        dust.rotation.y = time * 0.02 + mx * 0.03;
        stars.rotation.z = time * 0.01;

        camera.position.x += (mx * 0.42 - camera.position.x) * 0.035;
        camera.position.y += ((0.9 - my * 0.22 - scrollP * 0.9) - camera.position.y) * 0.035;
        camera.position.z += ((7.2 + scrollP * 1.4) - camera.position.z) * 0.03;
        camera.lookAt(0, -0.2 - scrollP * 0.6, -1.5);

        world.rotation.y += (mx * 0.06 - world.rotation.y) * 0.03;
        world.rotation.x += (my * 0.03 - world.rotation.x) * 0.03;

        renderer.render(scene, camera);
      }

      document.body.classList.add('three-ready');
      if (reduced) { measureScroll(); scrollP = targetScroll; renderer.render(scene, camera); }
      else { render(); }
    } catch (error) {
      // WebGL unavailable or CDN blocked: CSS orb fallback stays visible.
      console.warn('Hero 3D unavailable — using CSS fallback.', error);
    }
  }


  /* ----------------------------------------------------------
     08 · SIGNAL GLITCH (Active Theory-inspired)
     ---------------------------------------------------------- */
  function initGlitch() {
    const title = document.querySelector('.hero__title');
    if (!title || reduced) return;
    const lines = Array.prototype.slice.call(title.querySelectorAll('.line > span'));
    let busy = false;

    function pulse() {
      if (busy) return;
      busy = true;
      lines.forEach(function (line, i) {
        setTimeout(function () {
          line.classList.add('is-glitching');
          setTimeout(function () { line.classList.remove('is-glitching'); }, 320);
        }, i * 85);
      });
      setTimeout(function () { busy = false; }, 620);
    }

    setTimeout(pulse, 520);
    title.addEventListener('pointerenter', pulse);
    let lastScrollPulse = 0;
    window.addEventListener('scroll', function () {
      const now = Date.now();
      if (window.scrollY < 120 && now - lastScrollPulse > 4200) {
        lastScrollPulse = now;
        pulse();
      }
    }, { passive: true });
  }

  /* ----------------------------------------------------------
     09 · TOY WORLD / DRIVE + SMASH ARCHIVE
     Bruno Simon-inspired miniature world, custom-built here.
     ---------------------------------------------------------- */
  async function initToyWorld() {
    const canvas = document.getElementById('worldCanvas');
    const wrap = document.getElementById('worldWrap');
    if (!canvas || !wrap) return;
    const cratesEl = document.getElementById('worldCrates');
    const card = document.getElementById('worldCard');
    const cardTag = document.getElementById('worldCardTag');
    const cardTitle = document.getElementById('worldCardTitle');
    const cardText = document.getElementById('worldCardText');
    const cardLink = document.getElementById('worldCardLink');
    const hint = document.getElementById('worldHint');
    const fallback = document.getElementById('worldFallback');
    const resetBtn = document.getElementById('worldReset');

    try {
      const THREE = await loadThree();

      const renderer = new THREE.WebGLRenderer({
        canvas: canvas, antialias: true, alpha: true, powerPreference: 'high-performance'
      });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, window.innerWidth < 700 ? 1.25 : 1.65));

      const scene = new THREE.Scene();
      scene.fog = new THREE.FogExp2(0x050505, 0.034);
      const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
      camera.position.set(5.4, 5.1, 7.4);

      scene.add(new THREE.AmbientLight(0xffffff, 0.72));
      const keyLight = new THREE.DirectionalLight(0xd4af37, 1.55);
      keyLight.position.set(4, 8, 5);
      scene.add(keyLight);
      const rimLight = new THREE.PointLight(0x3ee8ff, 16, 18);
      rimLight.position.set(-4, 3, -3);
      scene.add(rimLight);

      const ground = new THREE.Mesh(
        new THREE.PlaneGeometry(14, 14),
        new THREE.MeshStandardMaterial({ color: 0x0b0d0b, roughness: 0.88, metalness: 0.12 })
      );
      ground.rotation.x = -Math.PI / 2;
      scene.add(ground);

      const grid = new THREE.GridHelper(14, 28, 0xd4af37, 0x2b2519);
      grid.material.transparent = true;
      grid.material.opacity = 0.19;
      scene.add(grid);

      const border = new THREE.LineSegments(
        new THREE.EdgesGeometry(new THREE.BoxGeometry(14, 0.02, 14)),
        new THREE.LineBasicMaterial({ color: 0x3ee8ff, transparent: true, opacity: 0.34 })
      );
      border.position.y = 0.01;
      scene.add(border);

      // Low-poly skyline gives the archive a miniature-world read.
      const deco = new THREE.Group();
      const decoMat = new THREE.MeshStandardMaterial({
        color: 0x151a15, emissive: 0x0b1a0b, roughness: 0.7, metalness: 0.25
      });
      for (let i = 0; i < 16; i++) {
        const h = 0.25 + Math.random() * 0.9;
        const block = new THREE.Mesh(new THREE.BoxGeometry(0.35 + Math.random() * 0.4, h, 0.35 + Math.random() * 0.4), decoMat);
        const x = (Math.random() - 0.5) * 12;
        const z = (Math.random() - 0.5) * 12;
        if (Math.abs(x) < 1.2 && Math.abs(z) < 1.2) continue;
        block.position.set(x, h / 2, z);
        deco.add(block);
      }
      scene.add(deco);

      const ramps = [];
      function addRamp(x, z, rot) {
        const ramp = new THREE.Mesh(
          new THREE.BoxGeometry(2.8, 0.12, 1.6),
          new THREE.MeshStandardMaterial({
            color: 0x8b5cf6, emissive: 0x2c1463, roughness: 0.42, metalness: 0.3
          })
        );
        ramp.position.set(x, 0.44, z);
        ramp.rotation.set(-0.27, rot, 0, 'YXZ');
        scene.add(ramp);
        ramps.push({ x: x, z: z, rot: rot, halfX: 1.4, halfZ: 0.9 });
      }
      addRamp(2.7, -1.5, 0);
      addRamp(-2.9, -3.1, Math.PI / 2);

      function rampHeightAt(x, z) {
        let height = 0;
        ramps.forEach(function (r) {
          const dx = x - r.x, dz = z - r.z;
          const c = Math.cos(r.rot), s = Math.sin(r.rot);
          const lx = dx * c + dz * s;
          const lz = -dx * s + dz * c;
          if (Math.abs(lx) < r.halfX && Math.abs(lz) < r.halfZ) {
            const t = Math.max(0, Math.min(1, (r.halfZ - lz) / (r.halfZ * 2)));
            height = Math.max(height, t * 0.62);
          }
        });
        return height;
      }

      const car = new THREE.Group();
      const bodyMat = new THREE.MeshStandardMaterial({
        color: 0xd4af37, emissive: 0x3a2f08, roughness: 0.34, metalness: 0.46
      });
      const body = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.34, 1.5), bodyMat);
      body.position.y = 0.3;
      car.add(body);
      const cabin = new THREE.Mesh(
        new THREE.BoxGeometry(0.72, 0.3, 0.68),
        new THREE.MeshStandardMaterial({ color: 0x101410, roughness: 0.22, metalness: 0.62 })
      );
      cabin.position.set(0, 0.57, -0.06);
      car.add(cabin);
      const wheelGeo = new THREE.CylinderGeometry(0.19, 0.19, 0.16, 14);
      const wheelMat = new THREE.MeshStandardMaterial({ color: 0x050505, roughness: 0.92 });
      [[-0.52, -0.48], [0.52, -0.48], [-0.52, 0.48], [0.52, 0.48]].forEach(function (w) {
        const wheel = new THREE.Mesh(wheelGeo, wheelMat);
        wheel.position.set(w[0], 0.19, w[1]);
        wheel.rotation.z = Math.PI / 2;
        car.add(wheel);
      });
      const headlight = new THREE.Mesh(
        new THREE.BoxGeometry(0.66, 0.07, 0.04),
        new THREE.MeshBasicMaterial({ color: 0x3ee8ff })
      );
      headlight.position.set(0, 0.34, -0.77);
      car.add(headlight);
      scene.add(car);

      const crateData = [
        {
          name: 'workflowguard', color: 0xd4af37, pos: [-1.7, -1.2],
          text: 'Offline GitHub Actions linter that catches unpinned actions, broad tokens and pwn-requests before they ship.'
        },
        {
          name: 'envguard', color: 0x3ee8ff, pos: [1.6, -2.6],
          text: 'Dotenv validator with example-drift detection, placeholder checks and source-code key audits.'
        },
        {
          name: 'composeguard', color: 0x8b5cf6, pos: [3.3, 0.9],
          text: 'Docker Compose validator for homelabs and CI — secrets, port conflicts and privileged containers.'
        },
        {
          name: 'gitwhisper', color: 0xd4af37, pos: [-2.7, 2.1],
          text: 'Privacy-first CLI that catches leaked secrets, writes clean commits and generates PR summaries offline.'
        },
        {
          name: 'finpulse-ai', color: 0x3ee8ff, pos: [0.5, 3.1],
          text: 'Self-hosted invoice and expense tracker with an AI receipt scanner and one-command Docker setup.'
        }
      ];

      const crates = crateData.map(function (data, i) {
        const mesh = new THREE.Mesh(
          new THREE.BoxGeometry(0.72, 0.72, 0.72),
          new THREE.MeshStandardMaterial({
            color: data.color, emissive: data.color, emissiveIntensity: 0.14,
            roughness: 0.44, metalness: 0.28
          })
        );
        mesh.position.set(data.pos[0], 0.36, data.pos[1]);
        mesh.rotation.y = i * 0.55;
        mesh.userData = { data: data, alive: true, base: mesh.position.clone(), phase: i * 1.2 };
        scene.add(mesh);
        return mesh;
      });

      const bursts = [];
      function spawnBurst(position, color) {
        if (reduced) return;
        const n = 26;
        const arr = new Float32Array(n * 3);
        const vel = [];
        for (let i = 0; i < n; i++) {
          arr[i * 3] = position.x;
          arr[i * 3 + 1] = position.y;
          arr[i * 3 + 2] = position.z;
          vel.push(new THREE.Vector3(
            (Math.random() - 0.5) * 0.14,
            Math.random() * 0.16 + 0.03,
            (Math.random() - 0.5) * 0.14
          ));
        }
        const geo = new THREE.BufferGeometry();
        geo.setAttribute('position', new THREE.BufferAttribute(arr, 3));
        const points = new THREE.Points(geo, new THREE.PointsMaterial({
          color: color, size: 0.09, transparent: true, opacity: 1,
          blending: THREE.AdditiveBlending, depthWrite: false
        }));
        scene.add(points);
        bursts.push({ points: points, vel: vel, life: 1 });
      }

      let smashed = 0;
      function unlock(mesh) {
        mesh.userData.alive = false;
        scene.remove(mesh);
        spawnBurst(mesh.position, mesh.userData.data.color);
        smashed += 1;
        if (cratesEl) cratesEl.textContent = String(smashed).padStart(2, '0') + ' / 05 CRATES';
        const data = mesh.userData.data;
        if (cardTag) cardTag.textContent = 'PROJECT UNLOCKED · ' + String(smashed).padStart(2, '0');
        if (cardTitle) cardTitle.textContent = data.name;
        if (cardText) cardText.textContent = data.text;
        if (cardLink) cardLink.href = 'https://github.com/priyanshkk/' + data.name;
        if (card) {
          card.hidden = false;
          if (hasGSAP && !reduced) {
            gsap.fromTo(card, { autoAlpha: 0, y: 18 }, { autoAlpha: 1, y: 0, duration: 0.45, ease: 'power3.out' });
          }
        }
        if (hint) hint.classList.add('is-hidden');
      }

      const keys = Object.create(null);
      const drivingCodes = {
        ArrowUp: 'forward', KeyW: 'forward', ArrowDown: 'back', KeyS: 'back',
        ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right', Space: 'jump'
      };
      let heading = 0;
      let speed = 0;
      let vy = 0;
      let visible = false;
      let dirty = true;

      function jump() {
        const groundY = rampHeightAt(car.position.x, car.position.z);
        if (Math.abs(car.position.y - groundY) < 0.09) {
          vy = 0.15;
          dirty = true;
        }
      }

      window.addEventListener('keydown', function (e) {
        if (!visible || !(e.code in drivingCodes)) return;
        const tag = document.activeElement && document.activeElement.tagName;
        if (tag === 'INPUT' || tag === 'TEXTAREA') return;
        e.preventDefault();
        const action = drivingCodes[e.code];
        keys[action] = true;
        dirty = true;
        if (action === 'jump') jump();
      }, { passive: false });

      window.addEventListener('keyup', function (e) {
        const action = drivingCodes[e.code];
        if (action) { keys[action] = false; dirty = true; }
      });

      window.addEventListener('blur', function () {
        Object.keys(keys).forEach(function (k) { keys[k] = false; });
        dirty = true;
      });

      wrap.querySelectorAll('[data-drive]').forEach(function (button) {
        const action = button.getAttribute('data-drive');
        const start = function (e) {
          e.preventDefault();
          keys[action] = true;
          dirty = true;
          if (action === 'jump') jump();
        };
        const stop = function () { keys[action] = false; dirty = true; };
        button.addEventListener('pointerdown', start);
        button.addEventListener('pointerup', stop);
        button.addEventListener('pointercancel', stop);
        button.addEventListener('pointerleave', stop);
      });

      function resetWorld() {
        car.position.set(0, 0, 5);
        heading = 0;
        speed = 0;
        vy = 0;
        smashed = 0;
        dirty = true;
        if (cratesEl) cratesEl.textContent = '00 / 05 CRATES';
        if (card) card.hidden = true;
        if (hint) hint.classList.remove('is-hidden');
        crates.forEach(function (mesh) {
          mesh.userData.alive = true;
          mesh.position.copy(mesh.userData.base);
          scene.add(mesh);
        });
        bursts.forEach(function (burst) {
          scene.remove(burst.points);
          burst.points.geometry.dispose();
          burst.points.material.dispose();
        });
        bursts.length = 0;
      }
      if (resetBtn) resetBtn.addEventListener('click', resetWorld);
      resetWorld();

      function updateCar() {
        if (keys.forward) speed += 0.018;
        else if (keys.back) speed -= 0.014;
        speed *= 0.945;
        speed = Math.max(-0.11, Math.min(0.16, speed));
        const steer = speed >= 0 ? 1 : -1;
        if (keys.left) heading += 0.046 * steer;
        if (keys.right) heading -= 0.046 * steer;

        const dx = Math.sin(heading);
        const dz = -Math.cos(heading);
        car.position.x = Math.max(-6.4, Math.min(6.4, car.position.x + dx * speed));
        car.position.z = Math.max(-6.4, Math.min(6.4, car.position.z + dz * speed));

        const targetY = rampHeightAt(car.position.x, car.position.z);
        vy -= 0.009;
        if (car.position.y + vy <= targetY) {
          car.position.y = targetY;
          vy = 0;
        } else {
          car.position.y += vy;
        }

        const aheadY = rampHeightAt(car.position.x + dx * 0.35, car.position.z + dz * 0.35);
        const pitch = Math.max(-0.22, Math.min(0.22, (aheadY - targetY) * 0.5));
        car.rotation.set(pitch, heading, 0, 'YXZ');
      }

      function resize() {
        const w = wrap.clientWidth;
        const h = wrap.clientHeight;
        if (!w || !h) return;
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
      }
      if ('ResizeObserver' in window) new ResizeObserver(resize).observe(wrap);
      else window.addEventListener('resize', resize);
      resize();

      if ('IntersectionObserver' in window) {
        const io = new IntersectionObserver(function (entries) {
          visible = entries[0].isIntersecting;
          if (visible) dirty = true;
        }, { threshold: 0.04 });
        io.observe(wrap);
      } else {
        visible = true;
      }

      let time = 0;
      function render() {
        requestAnimationFrame(render);
        if (!visible || document.hidden) return;
        const moving = keys.forward || keys.back || keys.left || keys.right || vy !== 0 || Math.abs(speed) > 0.001;
        if (reduced && !dirty && !moving) return;
        if (!reduced) time += 0.016;

        updateCar();

        crates.forEach(function (mesh) {
          if (!mesh.userData.alive) return;
          if (!reduced) {
            mesh.rotation.y += 0.0035;
            mesh.position.y = mesh.userData.base.y + Math.sin(time * 2 + mesh.userData.phase) * 0.06;
          }
          const ax = mesh.position.x - car.position.x;
          const az = mesh.position.z - car.position.z;
          if (ax * ax + az * az < 0.82 * 0.82 && car.position.y < 1.1) unlock(mesh);
        });

        for (let i = bursts.length - 1; i >= 0; i--) {
          const burst = bursts[i];
          const arr = burst.points.geometry.attributes.position.array;
          for (let j = 0; j < burst.vel.length; j++) {
            burst.vel[j].y -= 0.006;
            arr[j * 3] += burst.vel[j].x;
            arr[j * 3 + 1] += burst.vel[j].y;
            arr[j * 3 + 2] += burst.vel[j].z;
          }
          burst.points.geometry.attributes.position.needsUpdate = true;
          burst.life -= 0.016;
          burst.points.material.opacity = Math.max(0, burst.life);
          if (burst.life <= 0) {
            scene.remove(burst.points);
            burst.points.geometry.dispose();
            burst.points.material.dispose();
            bursts.splice(i, 1);
          }
        }

        if (!reduced) {
          deco.rotation.y = Math.sin(time * 0.16) * 0.05;
          const target = new THREE.Vector3(
            5.2 + car.position.x * 0.32,
            4.9 + car.position.y * 0.24,
            7.2 + car.position.z * 0.32
          );
          camera.position.lerp(target, 0.045);
        }
        camera.lookAt(car.position.x * 0.48, 0.42 + car.position.y * 0.3, car.position.z * 0.48);
        renderer.render(scene, camera);
        dirty = false;
      }
      render();
    } catch (error) {
      console.warn('Toy world unavailable — showing archive links.', error);
      canvas.style.display = 'none';
      if (hint) hint.hidden = true;
      if (resetBtn) resetBtn.hidden = true;
      if (fallback) fallback.hidden = false;
    }
  }

  /* ----------------------------------------------------------
     10 · FLUID FIELD / MOUSE-REACTIVE SOFT BODIES
     Lusion-inspired, rendered with plain canvas math.
     ---------------------------------------------------------- */
  function initFluid() {
    const canvas = document.getElementById('fluidCanvas');
    const wrap = document.getElementById('fluidWrap');
    if (!canvas || !wrap || !canvas.getContext) return;
    const ctx = canvas.getContext('2d');
    let W = 0, H = 0, visible = true, t = 0;
    const pointer = { x: 0.5, y: 0.5 };
    const blobs = [
      { x: 0.42, y: 0.44, r: 0.3, rgb: '212,175,55', sx: 0.006, sy: 0.004 },
      { x: 0.62, y: 0.52, r: 0.26, rgb: '62,232,255', sx: 0.004, sy: 0.007 },
      { x: 0.52, y: 0.62, r: 0.24, rgb: '139,92,246', sx: 0.007, sy: 0.005 },
      { x: 0.35, y: 0.6, r: 0.2, rgb: '62,232,255', sx: 0.005, sy: 0.006 },
      { x: 0.7, y: 0.38, r: 0.22, rgb: '212,175,55', sx: 0.008, sy: 0.005 }
    ];

    function resize() {
      W = wrap.clientWidth;
      H = wrap.clientHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.max(1, Math.floor(W * dpr));
      canvas.height = Math.max(1, Math.floor(H * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    if ('ResizeObserver' in window) new ResizeObserver(resize).observe(wrap);
    else window.addEventListener('resize', resize);
    resize();

    wrap.addEventListener('pointermove', function (e) {
      const rect = wrap.getBoundingClientRect();
      pointer.x = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
      pointer.y = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
    }, { passive: true });

    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(function (entries) {
        visible = entries[0].isIntersecting;
      }, { threshold: 0.03 });
      io.observe(wrap);
    }

    function draw() {
      requestAnimationFrame(draw);
      if (!visible || document.hidden || !W || !H) return;
      if (!reduced) t += 0.016;
      ctx.clearRect(0, 0, W, H);

      const base = ctx.createLinearGradient(0, 0, W, H);
      base.addColorStop(0, 'rgba(139,92,246,0.10)');
      base.addColorStop(1, 'rgba(5,5,5,0)');
      ctx.fillStyle = base;
      ctx.fillRect(0, 0, W, H);

      ctx.globalCompositeOperation = 'screen';
      blobs.forEach(function (blob, i) {
        const targetX = pointer.x + Math.sin(t * blob.sx * 60 + i) * 0.18;
        const targetY = pointer.y + Math.cos(t * blob.sy * 60 + i * 1.4) * 0.16;
        blob.x += (targetX - blob.x) * (reduced ? 1 : 0.045);
        blob.y += (targetY - blob.y) * (reduced ? 1 : 0.045);
        const x = blob.x * W;
        const y = blob.y * H;
        const radius = blob.r * Math.min(W, H) * (1 + Math.sin(t * 1.4 + i) * 0.08);
        const g = ctx.createRadialGradient(x, y, 0, x, y, radius);
        g.addColorStop(0, 'rgba(' + blob.rgb + ',0.88)');
        g.addColorStop(0.52, 'rgba(' + blob.rgb + ',0.34)');
        g.addColorStop(1, 'rgba(' + blob.rgb + ',0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.globalCompositeOperation = 'source-over';

      if (!reduced) {
        ctx.lineWidth = 1;
        ctx.strokeStyle = 'rgba(255,255,255,0.055)';
        for (let i = 0; i < 4; i++) {
          const radius = (t * 26 + i * 44) % 190;
          ctx.beginPath();
          ctx.arc(pointer.x * W, pointer.y * H, radius, 0, Math.PI * 2);
          ctx.stroke();
        }
      }
    }
    draw();
  }

  /* ----------------------------------------------------------
     11 · CONTACT PARTICLE WAVE (2D canvas, cheap & smooth)
     ---------------------------------------------------------- */
  function initWave() {
    const canvas = document.getElementById('waveCanvas');
    if (!canvas || !canvas.getContext) return;
    const ctx = canvas.getContext('2d');
    const section = canvas.closest('.contact');
    if (!ctx || !section) return;
    if (reduced) {
      initWaveStatic();
      return;
    }

    let W = 0, H = 0;
    function resize() {
      W = section.clientWidth;
      H = section.clientHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.6);
      canvas.width = Math.max(1, Math.floor(W * dpr));
      canvas.height = Math.max(1, Math.floor(H * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    if ('ResizeObserver' in window) new ResizeObserver(resize).observe(section);
    else window.addEventListener('resize', resize);
    resize();

    const cols = 27, rows = 11;
    let mx = -2, my = -2, t = 0, visible = true;

    window.addEventListener('pointermove', function (e) {
      const rect = section.getBoundingClientRect();
      mx = (e.clientX - rect.left) / rect.width;
      my = (e.clientY - rect.top) / rect.height;
    }, { passive: true });

    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(function (entries) {
        visible = entries[0].isIntersecting;
      }, { threshold: 0.02 });
      io.observe(section);
    }

    function line(a, b) {
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.strokeStyle = 'rgba(212,175,55,' + Math.min(0.42, (a.alpha + b.alpha) / 2) + ')';
      ctx.stroke();
    }

    function draw() {
      requestAnimationFrame(draw);
      if (!visible || document.hidden || !W || !H) return;
      t += 0.012;
      ctx.clearRect(0, 0, W, H);
      ctx.lineWidth = 1;

      const grid = [];
      for (let j = 0; j < rows; j++) {
        grid[j] = [];
        for (let i = 0; i < cols; i++) {
          const nx = i / (cols - 1);
          const ny = j / (rows - 1);
          const baseY = H * 0.56 + (ny - 0.5) * H * 0.52;
          const wave = Math.sin(nx * 7 + t) * 17 * Math.cos(ny * 4 - t * 0.7)
            + Math.sin(ny * 9 - t * 1.1) * 9;
          const dx = nx - mx, dy = ny - my;
          const dist = Math.sqrt(dx * dx + dy * dy);
          const push = Math.max(0, 1 - dist * 5) * 38;
          grid[j][i] = {
            x: nx * W,
            y: baseY + wave - push,
            alpha: 0.05 + Math.max(0, 1 - Math.abs(ny - 0.5) * 1.6) * 0.12 + Math.max(0, 1 - dist * 4) * 0.22
          };
        }
      }
      for (let j = 0; j < rows; j++) {
        for (let i = 0; i < cols; i++) {
          const p = grid[j][i];
          if (i < cols - 1) line(p, grid[j][i + 1]);
          if (j < rows - 1) line(p, grid[j + 1][i]);
        }
      }
    }

    draw();
  }

  // Static wave frame for reduced-motion users.
  function initWaveStatic() {
    const canvas = document.getElementById('waveCanvas');
    if (!canvas || !canvas.getContext) return;
    const ctx = canvas.getContext('2d');
    const section = canvas.closest('.contact');
    if (!ctx || !section) return;
    const W = section.clientWidth, H = section.clientHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = Math.floor(W * dpr);
    canvas.height = Math.floor(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    ctx.lineWidth = 1;
    const cols = 27, rows = 11, t = 0.8;
    for (let j = 0; j < rows; j++) {
      ctx.beginPath();
      for (let i = 0; i < cols; i++) {
        const nx = i / (cols - 1), ny = j / (rows - 1);
        const y = H * 0.56 + (ny - 0.5) * H * 0.52
          + Math.sin(nx * 7 + t) * 17 * Math.cos(ny * 4 - t * 0.7);
        if (i === 0) ctx.moveTo(nx * W, y); else ctx.lineTo(nx * W, y);
      }
      ctx.strokeStyle = 'rgba(212,175,55,0.10)';
      ctx.stroke();
    }
  }

  /* ----------------------------------------------------------
     12 · EMAIL COPY + MOTION REEL
     ---------------------------------------------------------- */
  let toastTimer = 0;
  function showToast(message) {
    const toast = document.getElementById('toast');
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.classList.remove('is-visible'); }, 2400);
  }

  async function copyText(text) {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        return true;
      }
      throw new Error('clipboard unavailable');
    } catch (error) {
      const field = document.createElement('textarea');
      field.value = text;
      field.setAttribute('readonly', '');
      field.style.position = 'fixed';
      field.style.top = '-1000px';
      document.body.appendChild(field);
      field.select();
      let ok = false;
      try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
      document.body.removeChild(field);
      return ok;
    }
  }

  function initEmail() {
    const button = document.getElementById('copyEmail');
    if (!button) return;
    button.addEventListener('click', async function () {
      const ok = await copyText(EMAIL);
      showToast(ok ? '✓ Email copied to clipboard' : 'Copy failed — select the address manually');
    });
  }

  function initReel() {
    const reel = document.getElementById('reel');
    if (!reel || !('IntersectionObserver' in window) || reduced) return;
    const io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          const play = reel.play();
          if (play && typeof play.catch === 'function') play.catch(function () {});
        } else {
          reel.pause();
        }
      });
    }, { threshold: 0.35 });
    io.observe(reel);
  }

  /* ----------------------------------------------------------
     13 · INLINE VIDEO + AI PALETTE + LIQUID GLASS
     ---------------------------------------------------------- */
  function initVideoEmbed() {
    const frames = document.querySelectorAll('[data-video]');
    if (!frames.length) return;

    frames.forEach(function (frame) {
      frame.addEventListener('click', function () {
        if (frame.dataset.playing === '1') return;

        // Keep only one YouTube iframe alive at a time — lighter on mobile GPUs.
        frames.forEach(function (other) {
          if (other === frame || other.dataset.playing !== '1') return;
          const old = other.querySelector('iframe');
          if (old) old.parentNode.removeChild(old);
          delete other.dataset.playing;
          other.classList.remove('is-playing');
        });

        const id = frame.dataset.video || '';
        if (!/^[A-Za-z0-9_-]{11}$/.test(id)) return;

        const iframe = document.createElement('iframe');
        const mobileMute = finePointer ? '' : '&mute=1';
        iframe.src = 'https://www.youtube-nocookie.com/embed/' + id + '?autoplay=1&rel=0&modestbranding=1&playsinline=1' + mobileMute;
        iframe.title = frame.dataset.title || 'YouTube video';
        iframe.setAttribute('allow', 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share');
        iframe.setAttribute('allowfullscreen', '');
        iframe.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin');
        frame.appendChild(iframe);
        frame.dataset.playing = '1';
        frame.classList.add('is-playing');
        if (!finePointer) showToast('Playing inline — tap the speaker to unmute');
      });
    });
  }

  function initAIPalette() {
    const palette = document.getElementById('aiPalette');
    const trigger = document.getElementById('aiTrigger');
    const input = document.getElementById('aiInput');
    const results = document.getElementById('aiResults');
    const scrim = palette ? palette.querySelector('[data-ai-close]') : null;
    if (!palette || !trigger || !input || !results) return;

    const phrases = [
      'Type to search Google, GitHub, games or this portfolio…',
      'Try /arcade, workflowguard or Python…',
      'Jump to a game, section or search the web…'
    ];
    const sections = [
      { id: 'home', label: 'Home / Hero' },
      { id: 'about', label: 'About / Bio' },
      { id: 'skills', label: 'Skills / Stack' },
      { id: 'projects', label: 'Projects / Work' },
      { id: 'playground', label: 'Playground / 3D Toys' },
      { id: 'arcade', label: 'Arcade / Puzzle Games' },
      { id: 'expertise', label: 'Expertise / Focus' },
      { id: 'videos', label: 'Videos / Channel' },
      { id: 'social', label: 'Social / Instagram + Facebook' },
      { id: 'contact', label: 'Contact / Hire me' }
    ];
    const repos = [
      { slug: 'workflowguard', label: 'WorkflowGuard — CI lint + security' },
      { slug: 'composeguard', label: 'ComposeGuard — Docker Compose checks' },
      { slug: 'envguard', label: 'EnvGuard — dotenv validator' },
      { slug: 'rag-audit', label: 'RAG Audit — grounded answer checks' },
      { slug: 'privacy-lens', label: 'Privacy Lens — static tracker scanner' },
      { slug: 'status-sentinel', label: 'Status Sentinel — incident diff alerts' },
      { slug: 'carbon-ledger', label: 'Carbon Ledger — cloud CO2e estimates' },
      { slug: 'runlog-lens', label: 'Runlog Lens — CI failure causes + flaky steps' },
      { slug: 'sketchline', label: 'Sketchline — text to offline SVG diagrams' },
      { slug: 'gitwhisper', label: 'GitWhisper — commit message helper' },
      { slug: 'finpulse-ai', label: 'FinPulse AI — finance dashboard' }
    ];
    const games = [
      { id: 'memory', label: 'Memory Matrix — card matching' },
      { id: 'slide', label: 'Daily Slide Grid — 3×3 puzzle' },
      { id: 'type', label: 'Type Sprint — 30-second typing' },
      { id: 'quiz', label: 'Signal Quiz — eight quick questions' },
      { id: 'reflex', label: 'Reflex Grid — eight reaction rounds' }
    ];

    let items = [];
    let active = -1;
    let typeTimer = 0;
    let typeToken = 0;
    let phraseIndex = 0;
    let charIndex = 0;
    let deleting = false;

    function make(icon, title, hint, kind, value) {
      return { icon: icon, title: title, hint: hint, kind: kind, value: value };
    }

    function stopTyping() {
      typeToken += 1;
      clearTimeout(typeTimer);
    }

    function typePlaceholder() {
      if (!palette.classList.contains('is-open') || input.value) return;
      const token = typeToken;
      const phrase = phrases[phraseIndex];

      if (deleting) {
        charIndex -= 1;
        input.placeholder = phrase.slice(0, Math.max(charIndex, 0));
        if (charIndex <= 0) {
          deleting = false;
          phraseIndex = (phraseIndex + 1) % phrases.length;
          charIndex = 0;
        }
      } else {
        charIndex += 1;
        input.placeholder = phrase.slice(0, charIndex);
        if (charIndex >= phrase.length) {
          deleting = true;
          if (token === typeToken) typeTimer = setTimeout(typePlaceholder, 1400);
          return;
        }
      }
      if (token === typeToken) typeTimer = setTimeout(typePlaceholder, deleting ? 24 : 38);
    }

    function startTyping() {
      stopTyping();
      if (reduced) {
        input.placeholder = phrases[0];
        return;
      }
      deleting = false;
      charIndex = 0;
      input.placeholder = '';
      typeTimer = setTimeout(typePlaceholder, 320);
    }

    function buildResults() {
      const raw = input.value.trim();
      const sectionMode = raw.charAt(0) === '/';
      const query = raw.replace(/^\//, '').replace(/^(?:g|github)\s+/i, '').trim();
      const needle = query.toLowerCase();
      const list = [];

      if (!query) {
        list.push(make('G', 'Search Google…', 'WEB', 'google', ''));
        list.push(make('GH', 'Search GitHub / priyanshkk', 'REPOS', 'github', ''));
        ['projects', 'playground', 'arcade', 'videos', 'social', 'contact'].forEach(function (id) {
          const section = sections.filter(function (s) { return s.id === id; })[0];
          if (section) list.push(make('↗', section.label, 'SECTION', 'section', section.id));
        });
        list.push(make('◈', games[0].label, 'GAME', 'game', games[0].id));
        list.push(make('◐', 'Toggle light / dark theme', 'APPEARANCE', 'theme', ''));
        return list;
      }

      const matchingSections = sections.filter(function (s) {
        return !needle || s.label.toLowerCase().indexOf(needle) !== -1 || s.id.indexOf(needle) !== -1;
      });
      const matchingRepos = repos.filter(function (r) {
        return !sectionMode && (r.slug.indexOf(needle) !== -1 || r.label.toLowerCase().indexOf(needle) !== -1);
      });
      const matchingGames = games.filter(function (g) {
        return !sectionMode && (g.id.indexOf(needle) !== -1 || g.label.toLowerCase().indexOf(needle) !== -1);
      });

      if (sectionMode) {
        matchingSections.forEach(function (s) {
          list.push(make('↗', s.label, 'SECTION', 'section', s.id));
        });
      } else {
        list.push(make('G', 'Google: “' + query + '”', 'WEB', 'google', query));
        list.push(make('GH', 'GitHub: “' + query + '”', 'REPOS', 'github', query));
        matchingRepos.forEach(function (r) {
          list.push(make('GH', r.label, 'REPO', 'repo', r.slug));
        });
        matchingGames.forEach(function (g) {
          list.push(make('◈', g.label, 'GAME', 'game', g.id));
        });
        matchingSections.forEach(function (s) {
          list.push(make('↗', s.label, 'SECTION', 'section', s.id));
        });
      }

      if (!sectionMode && /^(t|th|the|them|theme|themes|d|da|dar|dark|l|li|lig|light|appearance|mode)$/.test(needle)) {
        list.push(make('◐', 'Toggle light / dark theme', 'APPEARANCE', 'theme', ''));
      }

      if (!list.length) list.push(make('↗', 'No local match — search Google', 'WEB', 'google', query));
      return list;
    }

    function addNode(parent, tag, className, text) {
      const node = document.createElement(tag);
      if (className) node.className = className;
      if (text !== undefined) node.textContent = text;
      parent.appendChild(node);
      return node;
    }

    function render() {
      items = buildResults();
      active = items.length ? 0 : -1;
      results.textContent = '';

      items.forEach(function (item, index) {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'ai-result' + (index === active ? ' is-active' : '');
        button.setAttribute('role', 'option');
        button.setAttribute('aria-selected', String(index === active));
        addNode(button, 'span', 'ai-result__icon', item.icon);
        addNode(button, 'span', 'ai-result__title', item.title);
        addNode(button, 'span', 'ai-result__hint', item.hint);
        addNode(button, 'span', 'ai-result__arrow', '↗');
        button.addEventListener('pointerenter', function () { setActive(index); });
        button.addEventListener('click', function () { run(item); });
        results.appendChild(button);
      });
    }

    function setActive(index) {
      if (!items.length) return;
      active = (index + items.length) % items.length;
      const nodes = results.querySelectorAll('.ai-result');
      nodes.forEach(function (node, i) {
        const on = i === active;
        node.classList.toggle('is-active', on);
        node.setAttribute('aria-selected', String(on));
      });
      const current = nodes[active];
      if (current && typeof current.scrollIntoView === 'function') current.scrollIntoView({ block: 'nearest' });
    }

    function close(restoreFocus) {
      if (!palette.classList.contains('is-open')) return;
      palette.classList.remove('is-open');
      palette.setAttribute('aria-hidden', 'true');
      stopTyping();
      input.placeholder = phrases[0];
      if (restoreFocus !== false && trigger && document.contains(trigger)) {
        trigger.focus({ preventScroll: true });
      }
    }

    function open() {
      palette.classList.add('is-open');
      palette.setAttribute('aria-hidden', 'false');
      input.value = '';
      active = -1;
      render();
      function focusInput() {
        try { input.focus({ preventScroll: true }); } catch (error) { input.focus(); }
      }
      focusInput();
      setTimeout(focusInput, 40);
      startTyping();
    }

    function run(item) {
      if (!item) return;
      const query = (item.value || '').trim();

      if (item.kind === 'game') {
        close(false);
        window.dispatchEvent(new CustomEvent('arcade:open', { detail: { game: query } }));
        return;
      }

      if (item.kind === 'theme') {
        close(false);
        window.dispatchEvent(new CustomEvent('theme:toggle'));
        return;
      }

      if (item.kind === 'section') {
        const target = document.getElementById(item.value);
        close(false);
        if (!target) return;
        const top = target.getBoundingClientRect().top + window.scrollY - 96;
        if (lenis && typeof lenis.scrollTo === 'function') {
          lenis.scrollTo(target, { offset: -96 });
        } else {
          window.scrollTo({ top: top, behavior: reduced ? 'auto' : 'smooth' });
        }
        if (window.history && history.replaceState) history.replaceState(null, '', '#' + item.value);
        return;
      }

      let url;
      if (item.kind === 'repo') {
        url = 'https://github.com/priyanshkk/' + query;
      } else if (item.kind === 'github') {
        const githubQuery = query ? query + ' user:priyanshkk' : 'user:priyanshkk';
        url = 'https://github.com/search?q=' + encodeURIComponent(githubQuery) + '&type=repositories';
      } else {
        url = 'https://www.google.com/search?q=' + encodeURIComponent(query || 'Priyanshu Kumar priyanshkk');
      }
      close();
      window.open(url, '_blank', 'noopener,noreferrer');
    }

    trigger.addEventListener('click', open);
    window.addEventListener('quickfind:open', function (event) {
      open();
      const query = event && event.detail && event.detail.query;
      if (query) {
        input.value = query;
        input.dispatchEvent(new Event('input', { bubbles: true }));
      }
    });
    if (scrim) scrim.addEventListener('click', function () { close(); });

    input.addEventListener('input', function () {
      stopTyping();
      input.placeholder = 'Search Google, GitHub, games or this portfolio…';
      render();
    });

    document.addEventListener('keydown', function (e) {
      const isOpen = palette.classList.contains('is-open');
      const key = (e.key || '').toLowerCase();

      if ((e.metaKey || e.ctrlKey) && key === 'k') {
        e.preventDefault();
        if (isOpen) close(); else open();
        return;
      }
      if (!isOpen) return;

      if (e.key === 'Escape') {
        e.preventDefault();
        close();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActive(active + 1);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActive(active - 1);
      } else if (e.key === 'Enter') {
        e.preventDefault();
        run(items[active >= 0 ? active : 0]);
      } else if (e.key === 'Tab') {
        const focusables = palette.querySelectorAll('input, button');
        if (!focusables.length) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    });
  }

  function initWebSearch() {
    const form = document.getElementById('webSearchForm');
    const input = document.getElementById('webSearchInput');
    if (!form || !input) return;

    function askWith(query) {
      window.dispatchEvent(new CustomEvent('answer:ask', { detail: { query: query } }));
    }

    form.addEventListener('submit', function (event) {
      event.preventDefault();
      const query = input.value.trim();
      askWith(query);
      if (!query) input.blur();
    });

    document.querySelectorAll('[data-search-chip]').forEach(function (chip) {
      chip.addEventListener('click', function () {
        askWith(chip.getAttribute('data-search-chip') || '');
      });
    });
  }

  function initGlass3D() {
    if (!finePointer || reduced) return;
    document.querySelectorAll('.glass-3d').forEach(function (el) {
      el.addEventListener('pointermove', function (e) {
        const rect = el.getBoundingClientRect();
        const px = (e.clientX - rect.left) / rect.width;
        const py = (e.clientY - rect.top) / rect.height;
        el.style.setProperty('--mx', (px * 100).toFixed(1) + '%');
        el.style.setProperty('--my', (py * 100).toFixed(1) + '%');
        el.style.setProperty('--ry', ((px - 0.5) * 4).toFixed(2) + 'deg');
        el.style.setProperty('--rx', ((0.5 - py) * 4).toFixed(2) + 'deg');
      });
      el.addEventListener('pointerleave', function () {
        el.style.setProperty('--mx', '50%');
        el.style.setProperty('--my', '0%');
        el.style.setProperty('--rx', '0deg');
        el.style.setProperty('--ry', '0deg');
      });
    });
  }

  /* ----------------------------------------------------------
     14 · THEME / KINETIC TYPE / LIVE DETAILS
     ---------------------------------------------------------- */
  function initTheme() {
    const toggle = document.getElementById('themeToggle');
    const meta = document.getElementById('metaThemeColor');

    function current() {
      return root.dataset.theme === 'light' ? 'light' : 'dark';
    }

    function sync() {
      const light = current() === 'light';
      if (toggle) {
        toggle.setAttribute('aria-checked', light ? 'true' : 'false');
        toggle.setAttribute('aria-label', light ? 'Switch to dark mode' : 'Switch to light mode');
      }
      if (meta) meta.setAttribute('content', light ? '#f3f1ea' : '#050505');
    }

    function apply(theme) {
      root.dataset.theme = theme;
      try { localStorage.setItem('pk-theme', theme); } catch (error) { /* storage blocked */ }
      sync();
    }

    function reveal(event, theme) {
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (!document.startViewTransition || reduce) { apply(theme); return; }

      const hasPoint = event && (event.clientX || event.clientY);
      const x = hasPoint ? event.clientX : window.innerWidth - 96;
      const y = hasPoint ? event.clientY : 44;
      const radius = Math.hypot(
        Math.max(x, window.innerWidth - x),
        Math.max(y, window.innerHeight - y)
      );

      const transition = document.startViewTransition(function () { apply(theme); });
      transition.ready.then(function () {
        root.animate(
          {
            clipPath: [
              'circle(0px at ' + x + 'px ' + y + 'px)',
              'circle(' + radius + 'px at ' + x + 'px ' + y + 'px)'
            ]
          },
          {
            duration: 620,
            easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
            pseudoElement: '::view-transition-new(root)'
          }
        );
      }).catch(function () { /* transition interrupted */ });
    }

    function flip(event) {
      reveal(event, current() === 'light' ? 'dark' : 'light');
    }

    if (toggle) toggle.addEventListener('click', flip);

    window.addEventListener('theme:toggle', function () { flip(null); });

    document.addEventListener('keydown', function (event) {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const target = event.target;
      const tag = target && target.tagName ? target.tagName.toLowerCase() : '';
      if (tag === 'input' || tag === 'textarea' || tag === 'select' || (target && target.isContentEditable)) return;
      const palette = document.getElementById('aiPalette');
      if (palette && palette.classList.contains('is-open')) return;
      if (event.key === 't' || event.key === 'T') {
        event.preventDefault();
        flip(event);
      }
    });

    sync();
  }

  function initKinetic() {
    const track = document.getElementById('heroKinetic');
    if (!track) return;
    const items = [].slice.call(track.children);
    if (items.length < 2) return;

    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (still) return;

    let index = 0;
    let timer = 0;
    let visible = true;

    function stepHeight() {
      return items[0].getBoundingClientRect().height || 24;
    }

    function paint() {
      track.style.transform = 'translateY(-' + (index * stepHeight()) + 'px)';
    }

    function step() {
      index = (index + 1) % items.length;
      paint();
      track.classList.add('is-moving');
      window.setTimeout(function () { track.classList.remove('is-moving'); }, 380);
    }

    function start() {
      if (timer || !visible || document.hidden) return;
      timer = window.setInterval(step, 2600);
    }

    function stop() {
      window.clearInterval(timer);
      timer = 0;
    }

    const host = track.parentElement;
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        visible = entries[0].isIntersecting;
        if (visible) start(); else stop();
      }, { threshold: 0.15 }).observe(track);
    }
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) stop(); else start();
    });
    if (host) {
      host.addEventListener('mouseenter', stop);
      host.addEventListener('mouseleave', start);
    }
    if (window.ResizeObserver) {
      new ResizeObserver(paint).observe(items[0]);
    }
    window.addEventListener('resize', paint);
    paint();
    start();
  }

  function initScramble() {
    if (reduced || !finePointer) return;
    const glyphs = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/\\<>*#';
    const nodes = [].slice.call(document.querySelectorAll('.nav__links a, .footer a, [data-scramble]'));

    nodes.forEach(function (node) {
      const original = (node.textContent || '').trim();
      if (!original || original.length > 26) return;
      if (!node.getAttribute('aria-label')) node.setAttribute('aria-label', original);
      node.setAttribute('data-scramble', '');

      let timer = 0;
      let frame = 0;

      function play() {
        window.clearInterval(timer);
        frame = 0;
        const total = 12;
        timer = window.setInterval(function () {
          frame += 1;
          const settled = Math.floor((frame / total) * original.length);
          let next = '';
          for (let i = 0; i < original.length; i += 1) {
            const ch = original.charAt(i);
            next += ch === ' ' || i < settled ? ch : glyphs.charAt(Math.floor(Math.random() * glyphs.length));
          }
          node.textContent = next;
          if (frame >= total) {
            window.clearInterval(timer);
            node.textContent = original;
          }
        }, 26);
      }

      node.addEventListener('mouseenter', play);
      node.addEventListener('focus', play);
    });
  }

  function initScrollRing() {
    const ring = document.getElementById('scrollRing');
    const bar = document.getElementById('scrollRingBar');
    if (!ring) return;
    const circumference = 2 * Math.PI * 19;
    let ticking = false;

    function update() {
      ticking = false;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      ring.classList.toggle('is-visible', window.scrollY > window.innerHeight * 0.7);
      if (bar) bar.style.strokeDashoffset = String(circumference * (1 - ratio));
    }

    window.addEventListener('scroll', function () {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(update);
    }, { passive: true });
    window.addEventListener('resize', update);

    ring.addEventListener('click', function () {
      if (lenis && typeof lenis.scrollTo === 'function') {
        lenis.scrollTo(0);
      } else {
        window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
      }
    });

    update();
  }

  function initClock() {
    const el = document.getElementById('istClock');
    if (!el) return;
    let formatter;
    try {
      formatter = new Intl.DateTimeFormat('en-GB', {
        timeZone: 'Asia/Kolkata',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false
      });
    } catch (error) {
      return;
    }
    function tick() { el.textContent = formatter.format(new Date()); }
    tick();
    window.setInterval(tick, 1000);
  }

  /* ----------------------------------------------------------
     15 · SAFETY + BOOT
     ---------------------------------------------------------- */
  function safetyNet() {
    setTimeout(function () {
      const pre = document.getElementById('preloader');
      if (pre && !pre.dataset.done) {
        root.classList.add('no-motion');
        pre.remove();
        if (hasST) ScrollTrigger.refresh();
      }
    }, 6500);
  }


  /* ----------------------------------------------------------
     PREMIUM HYPER ANIMATIONS (GetLayers-inspired, performance-safe)
     ---------------------------------------------------------- */
  function initCinematicLayer() {
    const progress = document.getElementById('scrollProgressBar') || document.getElementById('scrollProgress');
    const sections = Array.from(document.querySelectorAll('.section, .hero'));
    const marquees = Array.from(document.querySelectorAll('.marquee'));
    let lastY = window.scrollY || 0;
    let v = 0;
    let raf = 0;

    function update() {
      raf = 0;
      const y = window.scrollY || 0;
      const dy = y - lastY;
      lastY = y;
      v += (Math.max(-60, Math.min(60, dy)) - v) * 0.18;
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const p = Math.min(1, Math.max(0, y / max));
      if (progress) { progress.style.width = (p * 100).toFixed(2) + '%'; progress.style.transform = 'scaleX(' + p.toFixed(4) + ')'; }
      const skew = reduced ? 0 : Math.max(-4, Math.min(4, v * -0.06));
      marquees.forEach((m) => { m.style.setProperty('--marquee-skew', skew.toFixed(2) + 'deg'); });
    }
    function onScroll() {
      if (raf) return;
      raf = requestAnimationFrame(update);
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    update();

    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver((entries) => {
        entries.forEach((e) => { if (e.isIntersecting) e.target.classList.add('is-seen'); });
      }, { threshold: 0.12, rootMargin: '0px 0px -10% 0px' });
      sections.forEach((s) => io.observe(s));
    } else {
      sections.forEach((s) => s.classList.add('is-seen'));
    }

    if (!reduced && finePointer) {
      document.querySelectorAll('.vault-card:not(.tilt), .metric-card, .pulsefeed__card, .cap-card, .solar__mini').forEach((el) => {
        let frame = 0, rx = 0, ry = 0;
        el.addEventListener('pointermove', (e) => {
          const r = el.getBoundingClientRect();
          const px = (e.clientX - r.left) / r.width - 0.5;
          const py = (e.clientY - r.top) / r.height - 0.5;
          rx = (-py * 5).toFixed(2); ry = (px * 6).toFixed(2);
          if (frame) return;
          frame = requestAnimationFrame(() => { frame = 0; el.style.transform = 'perspective(900px) rotateX(' + rx + 'deg) rotateY(' + ry + 'deg) translateY(-4px)'; });
        });
        el.addEventListener('pointerleave', () => { if (frame) cancelAnimationFrame(frame); frame = 0; el.style.transform = ''; });
      });
    }

    if (!reduced && finePointer && 'IntersectionObserver' in window) {
      const medias = Array.from(document.querySelectorAll('.project__media'));
      let active = new Set();
      const io2 = new IntersectionObserver((entries) => {
        entries.forEach((e) => { if (e.isIntersecting) active.add(e.target); else active.delete(e.target); });
      }, { rootMargin: '15% 0px' });
      medias.forEach((m) => io2.observe(m));
      function mediaLoop() {
        if (!document.hidden && active.size) {
          active.forEach((m) => {
            const r = m.getBoundingClientRect();
            const c = (r.top + r.height / 2 - window.innerHeight / 2) / window.innerHeight;
            m.style.setProperty('--py', (c * -18).toFixed(1) + 'px');
          });
        }
        requestAnimationFrame(mediaLoop);
      }
      requestAnimationFrame(mediaLoop);
    }
  }
  function boot() {
    initTheme();
    initKinetic();
    initClock();
    initScrollRing();
    safetyNet();
    initVideoEmbed();
    initAIPalette();
    initWebSearch();
    initGlass3D();
    // Normalise the CSS percentage offset into GSAP's yPercent so intro tweens land at 0.
    if (hasGSAP && !reduced) {
      gsap.set('.hero__title .line > span, .contact__title .line > span', { yPercent: 108, y: 0 });
    }
    runPreloader(function () {
      heroIntro();
      initSmoothScroll();
  initCinematicLayer();
      initScrollEffects();
      initCursor();
      initScramble();
      initTilt();
      initExpertise();
      initEmail();
      initReel();
      initGlitch();
      initHero3D();
      initToyWorld();
      initFluid();
      initWave();
    });
    window.addEventListener('load', function () {
      if (hasST) ScrollTrigger.refresh();
    });
  }

  boot();
})();


  /* ------------------------------------------------------------
     TECH PULSE / LIVE INTEL
     ------------------------------------------------------------ */
  (function initTechPulse() {
    var grid = document.getElementById('pulseGrid');
    if (!grid) return;

    var tabs = Array.prototype.slice.call(document.querySelectorAll('[data-pulse-tab]'));
    var statusEl = document.getElementById('pulseStatus');
    var updatedEl = document.getElementById('pulseUpdated');
    var refreshBtn = document.getElementById('pulseRefresh');
    var active = 'top';
    var cache = {};

    var QUERIES = {
      top:    { label: 'TOP TECH',      q: 'technology startup software',                        tags: 'story' },
      ai:     { label: 'AI / ML',       q: 'AI LLM machine learning open source model',          tags: 'story' },
      cyber:  { label: 'CYBERSECURITY', q: 'cybersecurity breach malware ransomware infosec',     tags: 'story' },
      hacking:{ label: 'HACKING / CVE', q: 'vulnerability exploit CVE zero-day hacking',         tags: 'story' },
      oss:    { label: 'OPEN SOURCE',   q: 'open source developer tools programming github',      tags: 'story' }
    };

    function esc(s) {
      return String(s || '').replace(/[&<>"']/g, function (c) {
        return ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' })[c];
      });
    }

    function timeAgo(ts) {
      var sec = Math.max(1, Math.floor((Date.now() / 1000) - ts));
      if (sec < 3600) return Math.floor(sec / 60) + 'm ago';
      if (sec < 86400) return Math.floor(sec / 3600) + 'h ago';
      return Math.floor(sec / 86400) + 'd ago';
    }

    function domain(url) {
      try { return new URL(url).hostname.replace(/^www\./, ''); } catch (e) { return 'news.ycombinator.com'; }
    }

    function skeleton() {
      grid.innerHTML = Array.apply(null, Array(6)).map(function (_, i) {
        return '<article class="pulsefeed__card is-loading" aria-hidden="true">' +
          '<span class="pulsefeed__card-index">0' + (i + 1) + '</span>' +
          '<div class="pulsefeed__card-top"><span class="pulsefeed__tag">loading</span><span class="pulsefeed__time">--</span></div>' +
          '<h3 class="pulsefeed__title">Fetching live signal…</h3>' +
          '<div class="pulsefeed__meta"><span>source</span><span>points</span></div>' +
        '</article>';
      }).join('');
    }

    function updateMetrics(items, label) {
      var countEl = document.getElementById('pulseMetricCount');
      var ptsEl = document.getElementById('pulseMetricPoints');
      var hotEl = document.getElementById('pulseMetricHot');
      var srcEl = document.getElementById('pulseMetricSource');
      if (!items || !items.length) return;
      var totalPts = items.reduce(function (n, it) { return n + (it.points || 0); }, 0);
      var top = items.slice().sort(function (a, b) { return (b.points || 0) - (a.points || 0); })[0];
      if (countEl) countEl.innerHTML = String(items.length) + '<small>LIVE</small>';
      if (ptsEl) ptsEl.innerHTML = String(totalPts) + '<small>PTS</small>';
      if (hotEl) hotEl.textContent = top && top.title ? (top.title.length > 28 ? top.title.slice(0, 28) + '…' : top.title) : '--';
      if (srcEl) srcEl.textContent = label || 'TECH';
    }

    function render(items, label) {
      if (!items || !items.length) {
        grid.innerHTML = '<article class="pulsefeed__card"><h3 class="pulsefeed__title">No live items right now.</h3><p class="pulsefeed__note">Try refresh in a moment.</p></article>';
        return;
      }
      grid.innerHTML = items.slice(0, 6).map(function (it, i) {
        var url = it.url || ('https://news.ycombinator.com/item?id=' + it.objectID);
        var host = domain(url);
        var pts = (it.points || 0) + ' pts';
        var comments = (it.num_comments || 0) + ' comments';
        var hn = 'https://news.ycombinator.com/item?id=' + it.objectID;
        return '<article class="pulsefeed__card is-new">' +
          '<span class="pulsefeed__card-index">0' + (i + 1) + '</span>' +
          '<div class="pulsefeed__card-top"><span class="pulsefeed__tag">' + esc(label) + '</span><span class="pulsefeed__time">' + esc(timeAgo(it.created_at_i || 0)) + '</span></div>' +
          '<h3 class="pulsefeed__title"><a href="' + esc(url) + '" target="_blank" rel="noopener noreferrer" data-cursor="READ">' + esc(it.title || 'Untitled') + '</a></h3>' +
          '<div class="pulsefeed__meta">' +
            '<span>' + esc(host) + '</span>' +
            '<span>' + esc(pts) + '</span>' +
            '<a href="' + esc(hn) + '" target="_blank" rel="noopener noreferrer" data-cursor="OPEN">' + esc(comments) + ' ↗</a>' +
          '</div>' +
        '</article>';
      }).join('');
      updateMetrics(items.slice(0, 6), label);
    }

    function setStatus(text, isError) {
      if (statusEl) {
        statusEl.textContent = text;
        statusEl.style.color = isError ? '#ff8b7a' : '';
      }
    }

    async function load(tab, force) {
      var cfg = QUERIES[tab] || QUERIES.top;
      var now = Date.now();
      if (!force && cache[tab] && (now - cache[tab].at) < 5 * 60 * 1000) {
        render(cache[tab].items, cfg.label);
        if (updatedEl) updatedEl.textContent = 'updated ' + timeAgo(Math.floor(cache[tab].at / 1000));
        setStatus('LIVE', false);
        return;
      }
      skeleton();
      setStatus('UPDATING', false);
      try {
        var endpoint = 'https://hn.algolia.com/api/v1/search_by_date?query=' + encodeURIComponent(cfg.q) +
          '&tags=' + encodeURIComponent(cfg.tags) + '&hitsPerPage=12';
        var res = await fetch(endpoint, { headers: { 'Accept': 'application/json' } });
        if (!res.ok) throw new Error('HTTP ' + res.status);
        var data = await res.json();
        var items = (data.hits || []).filter(function (h) { return h && h.title; });
        cache[tab] = { at: Date.now(), items: items };
        render(items, cfg.label);
        if (updatedEl) updatedEl.textContent = 'updated just now';
        setStatus('LIVE', false);
      } catch (err) {
        render([], cfg.label);
        setStatus('OFFLINE', true);
        if (updatedEl) updatedEl.textContent = 'could not fetch live feed';
      }
    }

    tabs.forEach(function (btn) {
      btn.addEventListener('click', function () {
        active = btn.getAttribute('data-pulse-tab') || 'top';
        tabs.forEach(function (b) {
          var on = b === btn;
          b.classList.toggle('active', on);
          b.setAttribute('aria-selected', on ? 'true' : 'false');
        });
        load(active, false);
      });
    });

    if (refreshBtn) refreshBtn.addEventListener('click', function () { load(active, true); });

    load(active, false);
    setInterval(function () { load(active, false); }, 5 * 60 * 1000);
  })();

  /* ------------------------------------------------------------
     GLOBAL WORLD CLOCKS
     ------------------------------------------------------------ */
  (function initWorldClocks() {
    var nodes = {
      clockUTC: 'UTC',
      clockIST: 'Asia/Kolkata',
      clockPST: 'America/Los_Angeles',
      clockLDN: 'Europe/London',
      clockTKY: 'Asia/Tokyo'
    };
    var entries = Object.keys(nodes).map(function (id) { return { el: document.getElementById(id), tz: nodes[id] }; })
      .filter(function (x) { return x.el; });
    if (!entries.length) return;

    function fmt(tz) {
      try {
        return new Intl.DateTimeFormat('en-GB', {
          timeZone: tz, hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false
        }).format(new Date());
      } catch (e) {
        return '--:--:--';
      }
    }

    function tick() {
      entries.forEach(function (x) { x.el.textContent = fmt(x.tz); });
    }
    tick();
    setInterval(tick, 1000);
  })();


  /* ------------------------------------------------------------
     SCROLL PROGRESS BAR
     ------------------------------------------------------------ */
  (function initScrollProgress() {
    var bar = document.getElementById('scrollProgressBar');
    if (!bar) return;
    var ticking = false;
    function update() {
      ticking = false;
      var doc = document.documentElement;
      var max = (doc.scrollHeight - window.innerHeight) || 1;
      var p = Math.min(1, Math.max(0, window.scrollY / max));
      bar.style.transform = 'scaleX(' + p.toFixed(4) + ')';
    }
    window.addEventListener('scroll', function () {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(update);
    }, { passive: true });
    window.addEventListener('resize', update);
    update();
  })();


  /* ------------------------------------------------------------
     PREMIUM DETAIL LAYER - spotlight tracking + blur reveal
     ------------------------------------------------------------ */
  (function initPremiumDetails() {
    // Pointer spotlight on premium surface cards (v23/v24 clean-frame feel)
    var cards = document.querySelectorAll('.project, .bento__card, .signal-card, .pulsefeed__metric');
    cards.forEach(function (card) {
      card.classList.add('spotlight');
      card.addEventListener('pointermove', function (e) {
        var r = card.getBoundingClientRect();
        card.style.setProperty('--mx', (e.clientX - r.left) + 'px');
        card.style.setProperty('--my', (e.clientY - r.top) + 'px');
      }, { passive: true });
    });

  })();

  /* ------------------------------------------------------------
     CINEMATIC LAYER - liquid mercury field + ambient sound
     ------------------------------------------------------------ */
  (function initMercuryField() {
    var canvas = document.getElementById('mercuryCanvas');
    if (!canvas) return;
    var ctx = canvas.getContext('2d');
    if (!ctx) return;

    var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var w = 0, h = 0, dpr = 1, last = 0, raf = null;
    var pointer = { x: .5, y: .5, tx: .5, ty: .5 };

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      w = canvas.clientWidth || window.innerWidth;
      h = canvas.clientHeight || window.innerHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    var blobs = [
      { x: .22, y: .26, r: .46, c: '212,175,55', a: .16, sx: .00006, sy: .00004, ph: 0 },
      { x: .78, y: .20, r: .38, c: '120,220,255', a: .10, sx: .00005, sy: .00007, ph: 1.7 },
      { x: .62, y: .72, r: .50, c: '150,120,255', a: .09, sx: .00004, sy: .00005, ph: 3.1 },
      { x: .32, y: .82, r: .34, c: '247,233,187', a: .09, sx: .00007, sy: .00004, ph: 4.6 },
      { x: .50, y: .50, r: .60, c: '212,175,55', a: .05, sx: .00003, sy: .00003, ph: 2.2 }
    ];

    function draw(t) {
      pointer.x += (pointer.tx - pointer.x) * .045;
      pointer.y += (pointer.ty - pointer.y) * .045;
      ctx.clearRect(0, 0, w, h);
      ctx.globalCompositeOperation = 'lighter';
      for (var i = 0; i < blobs.length; i++) {
        var b = blobs[i];
        var ox = Math.sin(t * b.sx + b.ph) * .10 + (pointer.x - .5) * .10;
        var oy = Math.cos(t * b.sy + b.ph) * .10 + (pointer.y - .5) * .10;
        var cx = (b.x + ox) * w, cy = (b.y + oy) * h, r = b.r * Math.max(w, h);
        var g = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
        g.addColorStop(0, 'rgba(' + b.c + ',' + b.a + ')');
        g.addColorStop(.55, 'rgba(' + b.c + ',' + (b.a * .42).toFixed(3) + ')');
        g.addColorStop(1, 'rgba(' + b.c + ',0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, 6.2832);
        ctx.fill();
      }
    }

    function loop(t) {
      raf = window.requestAnimationFrame(loop);
      if (t - last < 33) return;
      last = t;
      draw(t);
    }

    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('pointermove', function (e) {
      pointer.tx = e.clientX / Math.max(1, window.innerWidth);
      pointer.ty = e.clientY / Math.max(1, window.innerHeight);
    }, { passive: true });
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) { if (raf) window.cancelAnimationFrame(raf); raf = null; }
      else if (!raf && !reduced) { raf = window.requestAnimationFrame(loop); }
    });

    resize();
    if (reduced) { draw(0); return; }
    raf = window.requestAnimationFrame(loop);
  })();

  (function initAmbientSound() {
    var btn = document.getElementById('soundToggle');
    var label = document.getElementById('soundLabel');
    if (!btn) return;

    var ctx = null, master = null, on = false;

    function build() {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = 0;
      master.connect(ctx.destination);

      var pad = ctx.createGain();
      pad.gain.value = .5;
      var filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 520;
      filter.Q.value = .7;
      pad.connect(filter);
      filter.connect(master);

      [55, 82.41, 110, 164.81].forEach(function (f, i) {
        var osc = ctx.createOscillator();
        osc.type = i % 2 ? 'triangle' : 'sine';
        osc.frequency.value = f;
        var g = ctx.createGain();
        g.gain.value = i ? .05 : .09;
        osc.connect(g);
        g.connect(pad);
        osc.start();
        if (i > 1) {
          var lfo = ctx.createOscillator();
          var lg = ctx.createGain();
          lfo.frequency.value = .06 + i * .017;
          lg.gain.value = f * .004;
          lfo.connect(lg);
          lg.connect(osc.frequency);
          lfo.start();
        }
      });
      return true;
    }

    function blip(freq, dur, vol) {
      if (!ctx || !master || !on) return;
      var o = ctx.createOscillator(), g = ctx.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(freq, ctx.currentTime);
      o.frequency.exponentialRampToValueAtTime(freq * .55, ctx.currentTime + dur);
      g.gain.setValueAtTime(0, ctx.currentTime);
      g.gain.linearRampToValueAtTime(vol, ctx.currentTime + .008);
      g.gain.exponentialRampToValueAtTime(.0001, ctx.currentTime + dur);
      o.connect(g);
      g.connect(master);
      o.start();
      o.stop(ctx.currentTime + dur + .02);
    }

    function set(next) {
      if (next && !ctx && !build()) return;
      on = next;
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
      btn.setAttribute('aria-label', on ? 'Disable ambient sound' : 'Enable ambient sound');
      if (label) label.textContent = on ? 'SOUND ON' : 'SOUND OFF';
      try { localStorage.setItem('pk-sound', on ? 'on' : 'off'); } catch (e) {}
      if (ctx) {
        if (on && ctx.state === 'suspended') ctx.resume();
        master.gain.cancelScheduledValues(ctx.currentTime);
        master.gain.linearRampToValueAtTime(on ? .055 : 0, ctx.currentTime + (on ? 1.2 : .45));
      }
      if (on) blip(880, .18, .04);
    }

    btn.addEventListener('click', function () { set(!on); });

    document.addEventListener('pointerdown', function (e) {
      if (!on) return;
      var target = e.target.closest ? e.target.closest('a,button') : null;
      if (!target || target === btn) return;
      blip(520, .09, .022);
    }, { passive: true });

    try {
      if (localStorage.getItem('pk-sound') === 'on') {
        var once = function () {
          window.removeEventListener('pointerdown', once);
          set(true);
        };
        window.addEventListener('pointerdown', once);
      }
    } catch (e) {}
})();
