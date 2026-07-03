/* ================================================
   F-Azaa — script.js
   Pink Lily Garden | Premium Aesthetic Experience
   ================================================ */

'use strict';

// ── Global State ────────────────────────────────
const state = {
  musicStarted: false,
  isPlaying: false,
  volume: parseFloat(localStorage.getItem('fazaa_volume') || '0.7'),
  logoClickCount: 0,
  logoClickTimer: null,
  currentGalleryIndex: 0,
  quoteIndex: 0,
  quoteTimer: null,
  flowerStage: 0,
  finalExperienceDone: false,
  loopEnabled: false,
};

// ── DOM Refs ─────────────────────────────────────
const $  = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

// ── Utility: Format time mm:ss ───────────────────
function formatTime(secs) {
  if (!isFinite(secs)) return '0:00';
  const m = Math.floor(secs / 60);
  const s = Math.floor(secs % 60);
  return `${m}:${s.toString().padStart(2, '0')}`;
}

// ── Utility: Clamp ───────────────────────────────
function clamp(v, min, max) { return Math.min(Math.max(v, min), max); }

// ─────────────────────────────────────────────────
// 1. LOADING SCREEN
// ─────────────────────────────────────────────────
function initLoader() {
  const screen  = $('#loading-screen');
  const bar     = $('#loader-bar');
  const percent = $('#loader-percent');
  const petals  = $('#loader-petals');

  // Add a few decorative petals in loader
  for (let i = 0; i < 8; i++) {
    const p = createPetalElement();
    p.style.left  = Math.random() * 100 + '%';
    p.style.animationDuration = (2 + Math.random() * 3) + 's';
    p.style.animationDelay   = (Math.random() * 2) + 's';
    p.style.width  = (16 + Math.random() * 20) + 'px';
    petals && petals.appendChild(p);
  }

  let progress = 0;
  const step = () => {
    // Simulate loading with variable speed
    const increment = Math.random() * 4 + 1;
    progress = Math.min(progress + increment, 100);
    bar.style.width    = progress + '%';
    percent.textContent = Math.round(progress) + '%';

    if (progress < 100) {
      requestAnimationFrame(() => setTimeout(step, 30 + Math.random() * 40));
    } else {
      // Done — fade out after a short pause
      setTimeout(() => {
        screen.classList.add('fade-out');
        // Remove from DOM after transition
        screen.addEventListener('transitionend', () => screen.remove(), { once: true });
      }, 500);
    }
  };

  // Start after a brief moment so fonts load
  setTimeout(step, 300);
}

// ─────────────────────────────────────────────────
// 2. NAVBAR
// ─────────────────────────────────────────────────
function initNavbar() {
  const nav    = $('#navbar');
  const burger = $('#nav-hamburger');
  const links  = $('#nav-links');

  // Scroll glass effect
  const onScroll = () => {
    nav.classList.toggle('scrolled', window.scrollY > 60);
  };
  window.addEventListener('scroll', onScroll, { passive: true });

  // Active link highlight
  const sections = $$('[data-section]', nav).map(a => ({
    el: a,
    target: document.getElementById(a.dataset.section),
  }));

  const activateLink = () => {
    const mid = window.scrollY + window.innerHeight / 2;
    sections.forEach(({ el, target }) => {
      if (!target) return;
      const { top, bottom } = target.getBoundingClientRect();
      const absTop    = top + window.scrollY;
      const absBottom = bottom + window.scrollY;
      el.classList.toggle('active', mid >= absTop && mid < absBottom);
    });
  };
  window.addEventListener('scroll', activateLink, { passive: true });

  // Hamburger toggle (mobile)
  burger.addEventListener('click', () => {
    const open = links.classList.toggle('open');
    burger.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', open);
  });

  // Close on link click
  $$('.nav-link', links).forEach(link => {
    link.addEventListener('click', () => {
      links.classList.remove('open');
      burger.classList.remove('open');
      burger.setAttribute('aria-expanded', 'false');
    });
  });
}

// ─────────────────────────────────────────────────
// 3. MOUSE GLOW (desktop)
// ─────────────────────────────────────────────────
function initMouseGlow() {
  if (window.matchMedia('(pointer: coarse)').matches) {
    document.getElementById('mouse-glow').style.display = 'none';
    return;
  }
  const glow = $('#mouse-glow');
  let mx = -999, my = -999, cx = -999, cy = -999;
  let raf;

  document.addEventListener('mousemove', e => { mx = e.clientX; my = e.clientY; }, { passive: true });

  const animateGlow = () => {
    cx += (mx - cx) * 0.12;
    cy += (my - cy) * 0.12;
    glow.style.left = cx + 'px';
    glow.style.top  = cy + 'px';
    raf = requestAnimationFrame(animateGlow);
  };
  raf = requestAnimationFrame(animateGlow);
}

// ─────────────────────────────────────────────────
// 4. TOUCH RIPPLE (mobile)
// ─────────────────────────────────────────────────
function initTouchRipple() {
  document.addEventListener('touchstart', e => {
    const t = e.touches[0];
    const ripple = document.createElement('div');
    ripple.className = 'touch-ripple';
    const size = 40;
    ripple.style.cssText = `
      width:${size}px;height:${size}px;
      left:${t.clientX - size/2}px;
      top:${t.clientY - size/2}px;
    `;
    document.body.appendChild(ripple);
    ripple.addEventListener('animationend', () => ripple.remove());
  }, { passive: true });
}

// ─────────────────────────────────────────────────
// 5. FALLING PETALS (background)
// ─────────────────────────────────────────────────
function createPetalElement() {
  const petal = document.createElement('div');
  petal.className = 'falling-petal';
  const size = 14 + Math.random() * 22;
  const blur = Math.random() > 0.5 ? `blur(${Math.random() * 2}px)` : 'none';

  // Use SVG inline for petals
  const colors = ['#F8BBD9','#FFD6E8','#FCE4EC','#F48FB1','#FFB7D5'];
  const c1 = colors[Math.floor(Math.random() * colors.length)];
  const c2 = colors[Math.floor(Math.random() * colors.length)];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 80"><defs><linearGradient id="pg" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="${c1}"/><stop offset="100%" stop-color="${c2}"/></linearGradient></defs><ellipse cx="30" cy="40" rx="22" ry="35" fill="url(#pg)" transform="rotate(-15 30 40)"/></svg>`;
  petal.innerHTML = svg;
  petal.style.cssText = `
    width:${size}px;
    filter:${blur};
    left:${Math.random() * 100}%;
    animation-duration:${8 + Math.random() * 12}s;
    animation-delay:${Math.random() * 10}s;
    opacity:${0.5 + Math.random() * 0.5};
  `;
  return petal;
}

function initFallingPetals() {
  const container = $('#bg-petals');
  const count = window.innerWidth < 768 ? 15 : 30;
  for (let i = 0; i < count; i++) {
    container.appendChild(createPetalElement());
  }
}

// ─────────────────────────────────────────────────
// 6. HERO SPARKLES
// ─────────────────────────────────────────────────
function initHeroSparkles() {
  const container = $('#hero-sparkles');
  const count = 18;

  for (let i = 0; i < count; i++) {
    const s = document.createElement('div');
    s.className = 'sparkle';
    const size = 4 + Math.random() * 8;
    const shapes = ['✦', '✧', '✸', '·', '*'];
    s.textContent = shapes[Math.floor(Math.random() * shapes.length)];
    s.style.cssText = `
      left:${Math.random() * 100}%;
      top:${Math.random() * 100}%;
      font-size:${size}px;
      color: hsl(${330 + Math.random()*30}, 80%, 70%);
      animation-duration:${2 + Math.random() * 3}s;
      animation-delay:${Math.random() * 3}s;
    `;
    container.appendChild(s);
  }
}

// ─────────────────────────────────────────────────
// 7. REVEAL ON SCROLL (Intersection Observer)
// ─────────────────────────────────────────────────
function initRevealOnScroll() {
  const elements = $$('.reveal-up, .reveal-left, .reveal-right, .reveal-zoom');
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  elements.forEach(el => observer.observe(el));
}

// ─────────────────────────────────────────────────
// 8. EXPLORE BUTTON (hero CTA)
// ─────────────────────────────────────────────────
function initExploreButton() {
  const btn = $('#btn-explore');
  btn.addEventListener('click', (e) => {
    // Ripple effect
    const r = btn.querySelector('.btn-ripple');
    if (r) {
      r.style.animation = 'none';
      r.offsetHeight; // reflow
      r.style.animation = '';
    }
    // Smooth scroll to flower section
    document.getElementById('flower')?.scrollIntoView({ behavior: 'smooth' });
    // Start music on first interaction
    if (!state.musicStarted) startMusic();
  });
}

// ─────────────────────────────────────────────────
// 9. SPECIAL FLOWER SECTION (7-stage animation)
// ─────────────────────────────────────────────────
const STAGES = [
  { id: null,          label: 'An empty glass bucket...',          delay: 0    },
  { id: 'stage-soil',  label: 'Rich soil fills the bucket...',     delay: 600  },
  { id: 'stage-sprout',label: 'A tiny sprout emerges...',          delay: 1400 },
  { id: 'stage-leaves',label: 'Leaves begin to unfold...',         delay: 2400 },
  { id: 'stage-tall',  label: 'The stem reaches for the sky...',   delay: 3600 },
  { id: 'stage-bud',   label: 'A bud forms — almost there...',     delay: 4800 },
  { id: 'stage-bloom', label: '✿ Full bloom — Pink Lily!',         delay: 6200 },
];

function showStage(index) {
  const label = $('#flower-stage-label');
  const dots  = $$('.stage-dot');

  STAGES.forEach((stage, i) => {
    if (!stage.id) return;
    const el = document.getElementById(stage.id);
    if (!el) return;
    el.style.opacity = i <= index ? '1' : '0';
  });

  if (label) label.textContent = STAGES[index]?.label || '';

  dots.forEach((dot, i) => dot.classList.toggle('active', i === index));
  state.flowerStage = index;

  if (index === 6) triggerBloomEffect();
}

function triggerBloomEffect() {
  const canvas = $('#flower-canvas');
  const sparkleContainer = $('#bloom-sparkles');
  if (!sparkleContainer) return;

  // Spawn sparkles
  for (let i = 0; i < 24; i++) {
    const spark = document.createElement('div');
    spark.className = 'bloom-spark';
    const angle = (i / 24) * 2 * Math.PI;
    const dist  = 40 + Math.random() * 80;
    const tx    = Math.cos(angle) * dist + 'px';
    const ty    = Math.sin(angle) * dist + 'px';
    spark.style.cssText = `
      left:50%; top:45%;
      width:${4 + Math.random() * 6}px;
      height:${4 + Math.random() * 6}px;
      --tx:${tx}; --ty:${ty};
      animation-delay:${Math.random() * 0.4}s;
      background:${Math.random() > 0.5 ? '#FFF9C4' : '#FFD6E8'};
    `;
    sparkleContainer.appendChild(spark);
    spark.addEventListener('animationend', () => spark.remove());
  }

  // Spawn falling petals burst
  for (let i = 0; i < 20; i++) {
    const p = createPetalElement();
    p.style.left = (30 + Math.random() * 40) + '%';
    p.style.animationDuration = (3 + Math.random() * 4) + 's';
    p.style.animationDelay   = (Math.random() * 1.5) + 's';
    p.style.width  = (18 + Math.random() * 20) + 'px';
    document.getElementById('bg-petals')?.appendChild(p);
    setTimeout(() => p.remove(), 8000);
  }
}

function initFlowerGrowth() {
  const section = document.getElementById('flower');
  if (!section) return;

  let started = false;

  const observer = new IntersectionObserver((entries) => {
    if (entries[0].isIntersecting && !started) {
      started = true;
      observer.disconnect();
      // Run through stages
      STAGES.forEach((_, i) => {
        setTimeout(() => showStage(i), STAGES[i].delay);
      });
    }
  }, { threshold: 0.3 });

  observer.observe(section);
}

// ─────────────────────────────────────────────────
// 10. GALLERY LIGHTBOX
// ─────────────────────────────────────────────────
function initGallery() {
  const cards   = $$('.gallery-card');
  const lightbox = $('#lightbox');
  const lbImg   = $('#lb-img');
  const lbCap   = $('#lb-caption');
  const lbBg    = $('#lightbox-bg');
  const lbClose = $('#lb-close');
  const lbPrev  = $('#lb-prev');
  const lbNext  = $('#lb-next');

  const imgs = cards.map(card => ({
    src:     card.querySelector('.gallery-img')?.src || '',
    caption: card.querySelector('.gallery-caption-text')?.textContent || '',
  }));

  function openLightbox(index) {
    state.currentGalleryIndex = clamp(index, 0, imgs.length - 1);
    const img = imgs[state.currentGalleryIndex];
    lbImg.src = img.src;
    lbImg.alt = img.caption;
    lbCap.textContent = img.caption;
    lightbox.classList.add('open');
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function closeLightbox() {
    lightbox.classList.remove('open');
    lightbox.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    setTimeout(() => { lbImg.src = ''; }, 300);
  }

  function nextPhoto() {
    openLightbox((state.currentGalleryIndex + 1) % imgs.length);
  }
  function prevPhoto() {
    openLightbox((state.currentGalleryIndex - 1 + imgs.length) % imgs.length);
  }

  cards.forEach((card, i) => {
    card.addEventListener('click', () => openLightbox(i));
    card.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openLightbox(i); }
    });
  });

  lbClose.addEventListener('click', closeLightbox);
  lbBg.addEventListener('click', closeLightbox);
  lbPrev.addEventListener('click', prevPhoto);
  lbNext.addEventListener('click', nextPhoto);

  // Keyboard navigation
  document.addEventListener('keydown', e => {
    if (!lightbox.classList.contains('open')) return;
    if (e.key === 'Escape')    closeLightbox();
    if (e.key === 'ArrowRight') nextPhoto();
    if (e.key === 'ArrowLeft')  prevPhoto();
  });

  // Swipe support for mobile
  let touchStartX = 0;
  lightbox.addEventListener('touchstart', e => { touchStartX = e.touches[0].clientX; }, { passive: true });
  lightbox.addEventListener('touchend', e => {
    const dx = e.changedTouches[0].clientX - touchStartX;
    if (Math.abs(dx) > 50) dx > 0 ? prevPhoto() : nextPhoto();
  });
}

// ─────────────────────────────────────────────────
// 11. QUOTE CAROUSEL
// ─────────────────────────────────────────────────
function initQuoteCarousel() {
  const slides = $$('.quote-slide');
  const dots   = $$('.qdot');
  const INTERVAL = 5000;

  function goTo(i) {
    slides.forEach((s, idx) => s.classList.toggle('active', idx === i));
    dots.forEach((d, idx)   => d.classList.toggle('active', idx === i));
    state.quoteIndex = i;
  }

  // Dot clicks
  dots.forEach((dot, i) => dot.addEventListener('click', () => {
    clearInterval(state.quoteTimer);
    goTo(i);
    state.quoteTimer = setInterval(() => goTo((state.quoteIndex + 1) % slides.length), INTERVAL);
  }));

  // Auto-advance
  state.quoteTimer = setInterval(() => goTo((state.quoteIndex + 1) % slides.length), INTERVAL);
}

// ─────────────────────────────────────────────────
// 12. TYPEWRITER (message section)
// ─────────────────────────────────────────────────
const MESSAGE_TEXT = `Thank you for visiting.\n\nI hope today becomes one of your happiest days.\n\nEvery smile you give makes the world a little more beautiful.\n\nKeep blooming, keep smiling. 🌸`;

function typeMessage(el, cursor, onDone) {
  el.textContent = '';
  cursor.style.display = 'inline';
  let i = 0;
  const chars = MESSAGE_TEXT.split('');

  function type() {
    if (i < chars.length) {
      const ch = chars[i];
      if (ch === '\n') {
        el.innerHTML += '<br/>';
      } else {
        el.innerHTML += ch;
      }
      i++;
      setTimeout(type, ch === '\n' ? 300 : 42 + Math.random() * 30);
    } else {
      cursor.style.display = 'none';
      onDone?.();
    }
  }
  type();
}

function initMessage() {
  const section = document.getElementById('message');
  const textEl  = $('#message-text');
  const cursor  = $('#message-cursor');
  const replayBtn = $('#btn-replay');
  if (!section || !textEl) return;

  let typed = false;

  const observer = new IntersectionObserver((entries) => {
    if (entries[0].isIntersecting && !typed) {
      typed = true;
      typeMessage(textEl, cursor);
    }
  }, { threshold: 0.3 });
  observer.observe(section);

  replayBtn.addEventListener('click', () => {
    typeMessage(textEl, cursor);
  });
}

// ─────────────────────────────────────────────────
// 13. ANIMATED COUNTER
// ─────────────────────────────────────────────────
function animateCounter(el, target, duration = 1800) {
  let start = null;
  const step = (ts) => {
    if (!start) start = ts;
    const prog = Math.min((ts - start) / duration, 1);
    const ease = 1 - Math.pow(1 - prog, 3); // ease-out cubic
    el.textContent = Math.round(ease * target);
    if (prog < 1) requestAnimationFrame(step);
    else el.textContent = target;
  };
  requestAnimationFrame(step);
}

function initCounters() {
  const section = document.getElementById('counter');
  const photoEl = $('#cnt-photos');
  const smileEl = $('#cnt-smile');
  if (!section) return;

  let done = false;
  const observer = new IntersectionObserver((entries) => {
    if (entries[0].isIntersecting && !done) {
      done = true;
      animateCounter(photoEl, 5, 1200);
      animateCounter(smileEl, 100, 2000);
      // Visitors counter — infinity symbol effect
      const visEl = $('#cnt-visitors');
      const infinityEl = visEl?.nextElementSibling;
      if (visEl) {
        visEl.style.display = 'none';
        if (infinityEl) infinityEl.style.display = 'block';
      }
    }
  }, { threshold: 0.3 });
  observer.observe(section);
}

// ─────────────────────────────────────────────────
// 14. MUSIC PLAYER
// ─────────────────────────────────────────────────
function initMusicPlayer() {
  const audio       = $('#audio-player');
  const btnPlay     = $('#btn-play-pause');
  const playIcon    = $('#play-icon');
  const vinyl       = $('#vinyl-record');
  const vinylArm    = $('#vinyl-arm');
  const eq          = $('#equalizer');
  const progressBar = $('#player-progress');
  const fill        = $('#progress-fill');
  const thumb       = $('#progress-thumb');
  const currTime    = $('#current-time');
  const totalTime   = $('#total-time');
  const volSlider   = $('#vol-slider');
  const volIcon     = $('#vol-icon');
  const miniPlay    = $('#mini-play');
  const miniVinyl   = $('#mini-vinyl');
  const miniEq      = $('#mini-eq');
  const loopBtn     = $('#btn-loop');

  if (!audio) return;

  // Load saved state
  audio.volume = state.volume;
  if (volSlider) volSlider.value = state.volume;

  const savedPos = parseFloat(localStorage.getItem('fazaa_position') || '0');
  if (savedPos > 0 && savedPos < audio.duration) {
    audio.currentTime = savedPos;
  }

  // Helpers
  function setPlayState(playing) {
    state.isPlaying = playing;
    playIcon.textContent  = playing ? '❚❚' : '▶';
    if (miniPlay) miniPlay.textContent = playing ? '❚❚' : '▶';
    vinyl?.classList.toggle('playing', playing);
    vinylArm?.classList.toggle('playing', playing);
    eq?.classList.toggle('playing', playing);
    miniVinyl?.classList.toggle('playing', playing);
    miniEq?.classList.toggle('playing', playing);
    localStorage.setItem('fazaa_playing', playing ? '1' : '0');
  }

  function updateProgress() {
    if (!audio.duration) return;
    const pct = (audio.currentTime / audio.duration) * 100;
    if (fill) fill.style.width = pct + '%';
    if (thumb) thumb.style.left = pct + '%';
    if (currTime) currTime.textContent = formatTime(audio.currentTime);
    localStorage.setItem('fazaa_position', audio.currentTime);
  }

  function seekTo(e) {
    if (!audio.duration) return;
    const rect = progressBar.getBoundingClientRect();
    const pct  = clamp((e.clientX - rect.left) / rect.width, 0, 1);
    audio.currentTime = pct * audio.duration;
    updateProgress();
  }

  // Audio events
  audio.addEventListener('timeupdate', updateProgress);
  audio.addEventListener('loadedmetadata', () => {
    if (totalTime) totalTime.textContent = formatTime(audio.duration);
    // Restore saved position
    if (savedPos > 0) audio.currentTime = savedPos;
  });
  audio.addEventListener('ended', () => {
    if (state.loopEnabled) {
      audio.currentTime = 0;
      audio.play().catch(() => {});
    } else {
      setPlayState(false);
      audio.currentTime = 0;
    }
  });
  audio.addEventListener('error', () => {
    console.info('[F-Azaa] Music file not found — add assets/music/masa-ini.mp3');
  });

  // Play/Pause button
  function togglePlay() {
    if (audio.paused) {
      audio.play().then(() => setPlayState(true)).catch(err => {
        console.info('[F-Azaa] Autoplay blocked:', err.message);
      });
    } else {
      audio.pause();
      setPlayState(false);
    }
  }

  btnPlay.addEventListener('click', () => {
    state.musicStarted = true;
    togglePlay();
  });

  if (miniPlay) miniPlay.addEventListener('click', () => {
    state.musicStarted = true;
    togglePlay();
  });

  // Progress bar drag
  if (progressBar) {
    progressBar.addEventListener('click', seekTo);
    let dragging = false;
    progressBar.addEventListener('mousedown', () => { dragging = true; thumb.style.opacity = '1'; thumb.style.transform = 'translateY(-50%) scale(1)'; });
    document.addEventListener('mousemove', e => { if (dragging) seekTo(e); });
    document.addEventListener('mouseup',   () => { dragging = false; });
  }

  // Volume
  function setVolume(v) {
    state.volume = clamp(v, 0, 1);
    audio.volume = state.volume;
    if (volSlider) volSlider.value = state.volume;
    volIcon.textContent = state.volume === 0 ? '🔇' : state.volume < 0.5 ? '🔉' : '🔊';
    localStorage.setItem('fazaa_volume', state.volume);
  }

  volSlider?.addEventListener('input', () => setVolume(parseFloat(volSlider.value)));
  volIcon?.addEventListener('click', () => setVolume(audio.muted ? state.volume : 0));

  setVolume(state.volume);

  // Loop toggle
  loopBtn?.addEventListener('click', () => {
    state.loopEnabled = !state.loopEnabled;
    loopBtn.classList.toggle('active', state.loopEnabled);
    loopBtn.style.color = state.loopEnabled ? 'var(--pink-dark)' : '';
  });
}

// External function to start music (called by Explore button)
function startMusic() {
  const audio = $('#audio-player');
  if (!audio || state.musicStarted) return;
  state.musicStarted = true;
  audio.volume = state.volume;
  audio.play().then(() => {
    const btnPlay  = $('#btn-play-pause');
    const playIcon = $('#play-icon');
    const vinyl    = $('#vinyl-record');
    const vinylArm = $('#vinyl-arm');
    const eq       = $('#equalizer');
    const miniPlay = $('#mini-play');
    const miniVinyl= $('#mini-vinyl');
    const miniEq   = $('#mini-eq');

    state.isPlaying = true;
    if (playIcon)  playIcon.textContent  = '❚❚';
    if (miniPlay)  miniPlay.textContent  = '❚❚';
    vinyl?.classList.add('playing');
    vinylArm?.classList.add('playing');
    eq?.classList.add('playing');
    miniVinyl?.classList.add('playing');
    miniEq?.classList.add('playing');
    localStorage.setItem('fazaa_playing', '1');
  }).catch(() => {});
}

// ─────────────────────────────────────────────────
// 15. FLOATING MINI PLAYER
// ─────────────────────────────────────────────────
function initMiniPlayer() {
  const mini        = $('#mini-player');
  const musicSection = document.getElementById('music');
  if (!mini || !musicSection) return;

  const observer = new IntersectionObserver((entries) => {
    // Show mini player when music section is NOT in view
    mini.classList.toggle('visible', !entries[0].isIntersecting);
  }, { threshold: 0.4 });

  observer.observe(musicSection);
}

// ─────────────────────────────────────────────────
// 16. EASTER EGG (7× click on logo)
// ─────────────────────────────────────────────────
function initEasterEgg() {
  const logos   = [document.getElementById('nav-logo'), document.getElementById('hero-title'), document.getElementById('footer-logo')];
  const modal   = $('#easter-modal');
  const overlay = $('#easter-overlay');
  const closeBtn= $('#easter-close');

  function openEaster() {
    modal.classList.add('open');
    overlay.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    spawnConfetti();
    // Extra petal burst
    for (let i = 0; i < 40; i++) {
      setTimeout(() => {
        const p = createPetalElement();
        p.style.left = Math.random() * 100 + '%';
        p.style.top  = '-80px';
        p.style.animationDuration = '4s';
        p.style.animationDelay   = '0s';
        document.getElementById('bg-petals')?.appendChild(p);
        setTimeout(() => p.remove(), 5000);
      }, Math.random() * 1000);
    }
  }

  function closeEaster() {
    modal.classList.remove('open');
    overlay.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    stopConfetti();
  }

  logos.forEach(logo => {
    if (!logo) return;
    logo.addEventListener('click', () => {
      state.logoClickCount++;
      clearTimeout(state.logoClickTimer);
      state.logoClickTimer = setTimeout(() => { state.logoClickCount = 0; }, 3000);
      if (state.logoClickCount >= 7) {
        state.logoClickCount = 0;
        openEaster();
      }
    });
  });

  closeBtn?.addEventListener('click', closeEaster);
  overlay?.addEventListener('click', closeEaster);
}

// ─────────────────────────────────────────────────
// 17. CONFETTI (canvas-based)
// ─────────────────────────────────────────────────
let confettiRAF = null;
const confettiPieces = [];

function spawnConfetti() {
  const canvas  = $('#confetti-canvas');
  const ctx     = canvas.getContext('2d');
  canvas.width  = window.innerWidth;
  canvas.height = window.innerHeight;

  const colors = ['#F8BBD9','#FFD6E8','#FCE4EC','#F06292','#FFB7D5','#F48FB1','#FFF8FC','#F6C1D0'];

  for (let i = 0; i < 160; i++) {
    confettiPieces.push({
      x:  Math.random() * canvas.width,
      y:  -Math.random() * canvas.height,
      w:  6 + Math.random() * 8,
      h:  3 + Math.random() * 5,
      color: colors[Math.floor(Math.random() * colors.length)],
      rot: Math.random() * Math.PI * 2,
      vx: (Math.random() - 0.5) * 3,
      vy: 2 + Math.random() * 3,
      vr: (Math.random() - 0.5) * 0.2,
      opacity: 1,
    });
  }

  function drawConfetti() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    let allGone = true;
    confettiPieces.forEach((p, i) => {
      p.x  += p.vx;
      p.y  += p.vy;
      p.rot+= p.vr;
      if (p.y > canvas.height * 0.9) p.opacity -= 0.03;
      if (p.opacity > 0) allGone = false;

      ctx.save();
      ctx.globalAlpha = Math.max(0, p.opacity);
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.w/2, -p.h/2, p.w, p.h);
      ctx.restore();
    });
    if (!allGone) {
      confettiRAF = requestAnimationFrame(drawConfetti);
    } else {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      confettiPieces.length = 0;
    }
  }

  if (confettiRAF) cancelAnimationFrame(confettiRAF);
  confettiRAF = requestAnimationFrame(drawConfetti);
}

function stopConfetti() {
  if (confettiRAF) cancelAnimationFrame(confettiRAF);
  confettiPieces.length = 0;
  const canvas = $('#confetti-canvas');
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, canvas.width, canvas.height);
}

// ─────────────────────────────────────────────────
// 18. FINAL EXPERIENCE (bottom of page)
// ─────────────────────────────────────────────────
function initFinalExperience() {
  const footer  = document.getElementById('footer');
  const final   = document.getElementById('final-experience');
  const petals  = document.getElementById('final-petals');
  if (!footer || !final) return;

  let triggered = false;

  const observer = new IntersectionObserver((entries) => {
    if (entries[0].isIntersecting && !triggered) {
      triggered = true;
      final.setAttribute('aria-hidden', 'false');
      final.classList.add('active');

      // Spawn petal shower inside final container
      for (let i = 0; i < 50; i++) {
        setTimeout(() => {
          const p = createPetalElement();
          p.style.left = Math.random() * 100 + '%';
          p.style.animationDuration = (3 + Math.random() * 3) + 's';
          p.style.animationDelay   = '0s';
          p.style.width = (16 + Math.random() * 24) + 'px';
          petals.appendChild(p);
          setTimeout(() => p.remove(), 8000);
        }, i * 80);
      }

      // Hide after 5s
      setTimeout(() => {
        final.classList.remove('active');
        final.setAttribute('aria-hidden', 'true');
        // Allow re-trigger after scroll back
        setTimeout(() => { triggered = false; observer.observe(footer); }, 2000);
      }, 5500);
    }
  }, { threshold: 0.5 });

  observer.observe(footer);
}

// ─────────────────────────────────────────────────
// 19. PARALLAX (subtle)
// ─────────────────────────────────────────────────
function initParallax() {
  const orbs = $$('.hero-orb');
  const blobs = $$('.aurora-blob');

  window.addEventListener('scroll', () => {
    const y = window.scrollY;
    orbs.forEach((orb, i) => {
      const speed = 0.05 + i * 0.02;
      orb.style.transform = `translateY(${y * speed}px)`;
    });
    blobs.forEach((blob, i) => {
      const speed = 0.03 + i * 0.01;
      blob.style.transform = `translateY(${y * speed}px)`;
    });
  }, { passive: true });
}

// ─────────────────────────────────────────────────
// 20. SMOOTH SCROLL for anchor links
// ─────────────────────────────────────────────────
function initSmoothScroll() {
  $$('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      const id = a.getAttribute('href').slice(1);
      const target = document.getElementById(id);
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });
}

// ─────────────────────────────────────────────────
// 21. RESIZE HANDLER
// ─────────────────────────────────────────────────
function initResize() {
  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      // Resize confetti canvas
      const canvas = $('#confetti-canvas');
      if (canvas) {
        canvas.width  = window.innerWidth;
        canvas.height = window.innerHeight;
      }
    }, 200);
  });
}

// ─────────────────────────────────────────────────
// 22. SAVE STATE on visibility change
// ─────────────────────────────────────────────────
function initStatePersistence() {
  document.addEventListener('visibilitychange', () => {
    const audio = $('#audio-player');
    if (!audio) return;
    localStorage.setItem('fazaa_position', audio.currentTime);
    localStorage.setItem('fazaa_volume',   state.volume);
  });
}

// ─────────────────────────────────────────────────
// 23. COUNTER: show ∞ for visitors
// ─────────────────────────────────────────────────
function fixVisitorCounter() {
  const infiniteEl = document.querySelector('.counter-infinite');
  if (infiniteEl) {
    infiniteEl.style.display = 'none'; // hidden by default
    // Will be revealed by initCounters
  }
  const pctEl = document.querySelector('.counter-pct');
  if (pctEl) pctEl.style.position = 'static';
}

// ─────────────────────────────────────────────────
// BOOT — initialize everything
// ─────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  initLoader();
  initNavbar();
  initMouseGlow();
  initTouchRipple();
  initFallingPetals();
  initHeroSparkles();
  initRevealOnScroll();
  initExploreButton();
  initFlowerGrowth();
  initGallery();
  initQuoteCarousel();
  initMessage();
  fixVisitorCounter();
  initCounters();
  initMusicPlayer();
  initMiniPlayer();
  initEasterEgg();
  initFinalExperience();
  initParallax();
  initSmoothScroll();
  initResize();
  initStatePersistence();

  // Trigger reveal for elements already in viewport on load
  setTimeout(() => {
    $$('.reveal-up, .reveal-left, .reveal-right, .reveal-zoom').forEach(el => {
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.9) el.classList.add('visible');
    });
  }, 200);
});

// Resize confetti canvas on load
window.addEventListener('load', () => {
  const canvas = $('#confetti-canvas');
  if (canvas) {
    canvas.width  = window.innerWidth;
    canvas.height = window.innerHeight;
  }
});
