/* Synthera — scroll-driven canvas reel + reveal animations */
(function () {
  'use strict';

  // ---------- 1. SCROLL-DRIVEN CANVAS REEL ----------
  const FRAME_COUNT = 72;
  const framePath = (i) => `frames/f${String(i + 1).padStart(3, '0')}.webp`;

  const canvas = document.getElementById('reel-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  // Pre-create image objects
  const images = new Array(FRAME_COUNT);
  let loadedCount = 0;
  let firstFrameReady = false;

  function setCanvasSize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function drawFrame(img) {
    if (!img || !img.complete || img.naturalWidth === 0) return;
    const cw = canvas.clientWidth;
    const ch = canvas.clientHeight;
    // object-fit: cover
    const iw = img.naturalWidth;
    const ih = img.naturalHeight;
    const scale = Math.max(cw / iw, ch / ih);
    const dw = iw * scale;
    const dh = ih * scale;
    const dx = (cw - dw) / 2;
    const dy = (ch - dh) / 2;
    ctx.clearRect(0, 0, cw, ch);
    ctx.drawImage(img, dx, dy, dw, dh);
  }

  function preload() {
    // Prioritize: load first frame immediately, then the rest progressively
    for (let i = 0; i < FRAME_COUNT; i++) {
      const img = new Image();
      img.decoding = 'async';
      img.loading = i < 8 ? 'eager' : 'lazy';
      img.src = framePath(i);
      img.onload = () => {
        loadedCount++;
        if (i === 0 && !firstFrameReady) {
          firstFrameReady = true;
          drawFrame(img);
        }
      };
      images[i] = img;
    }
  }

  // Stage text indices: 0..0.33 → 1, 0.33..0.66 → 2, 0.66..1 → 3
  const stages = document.querySelectorAll('.stage-text');
  function setStage(progress) {
    let idx = 0;
    if (progress < 0.33) idx = 0;
    else if (progress < 0.66) idx = 1;
    else idx = 2;
    stages.forEach((s, i) => s.classList.toggle('active', i === idx));
  }

  const stageSection = document.getElementById('reel');
  let rafScheduled = false;
  let lastFrameIndex = -1;

  function onScroll() {
    if (rafScheduled) return;
    rafScheduled = true;
    requestAnimationFrame(() => {
      rafScheduled = false;
      const rect = stageSection.getBoundingClientRect();
      const total = stageSection.offsetHeight - window.innerHeight;
      if (total <= 0) return;
      // progress: 0 when top of section hits top of viewport; 1 at the end
      const scrolled = Math.min(Math.max(-rect.top, 0), total);
      const progress = scrolled / total;

      const frameIndex = Math.min(
        FRAME_COUNT - 1,
        Math.max(0, Math.floor(progress * (FRAME_COUNT - 1)))
      );

      if (frameIndex !== lastFrameIndex) {
        const img = images[frameIndex];
        if (img && img.complete && img.naturalWidth > 0) {
          drawFrame(img);
          lastFrameIndex = frameIndex;
        } else if (lastFrameIndex >= 0) {
          // keep previous frame; nothing to draw
        }
      }
      setStage(progress);
    });
  }

  setCanvasSize();
  preload();
  setStage(0);

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', () => {
    setCanvasSize();
    const img = images[Math.max(0, lastFrameIndex)];
    if (img) drawFrame(img);
  });

  // Trigger initial draw once first frame loads
  const initialCheck = setInterval(() => {
    if (firstFrameReady) {
      onScroll();
      clearInterval(initialCheck);
    }
  }, 50);

  // ---------- 2. REVEAL ON SCROLL ----------
  const revealEls = document.querySelectorAll('.card, .process li, .testimonial, .faq-list details, .section-head, .big-quote, .philosophy-sub');
  revealEls.forEach((el) => el.classList.add('reveal'));
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          io.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15, rootMargin: '0px 0px -10% 0px' }
  );
  revealEls.forEach((el) => io.observe(el));

  // ---------- 3. NAV BG ON SCROLL ----------
  const nav = document.querySelector('.nav');
  window.addEventListener('scroll', () => {
    nav.style.background = window.scrollY > 40 ? 'rgba(5,5,5,0.85)' : 'rgba(5,5,5,0.55)';
  }, { passive: true });
})();

