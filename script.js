(() => {
  'use strict';

  const WISHES_STORAGE_KEY = 'yahia_birthday_wishes_v1';

  /* =========================================================
     1. Canvas FX Engine (Ambient Bokeh, Fireworks, Confetti)
     ========================================================= */
  const canvas = document.getElementById('fx-canvas');
  const ctx = canvas.getContext('2d');

  let viewWidth = window.innerWidth;
  let viewHeight = window.innerHeight;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);

  const bokehParticles = [];
  const rockets = [];
  const sparks = [];
  const confettiPieces = [];

  const GOLD_PALETTE = [
    '#FFF4D2',
    '#F6D379',
    '#D4A038',
    '#FFE082',
    '#93C5FD',
    '#FFFFFF'
  ];

  function resizeCanvas() {
    viewWidth = window.innerWidth;
    viewHeight = window.innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(viewWidth * dpr);
    canvas.height = Math.floor(viewHeight * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function initBokeh() {
    bokehParticles.length = 0;
    const count = Math.min(48, Math.max(22, Math.floor(viewWidth / 32)));
    for (let i = 0; i < count; i += 1) {
      bokehParticles.push({
        x: Math.random() * viewWidth,
        y: Math.random() * viewHeight,
        r: 1 + Math.random() * 2.2,
        vx: (Math.random() - 0.5) * 0.22,
        vy: -0.15 - Math.random() * 0.35,
        alpha: 0.15 + Math.random() * 0.45
      });
    }
  }

  function createExplosion(x, y) {
    const count = 56;
    for (let i = 0; i < count; i += 1) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.18;
      const speed = 1.8 + Math.random() * 4.8;
      sparks.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 1,
        decay: 0.012 + Math.random() * 0.015,
        size: 1.6 + Math.random() * 2.2,
        color: GOLD_PALETTE[Math.floor(Math.random() * GOLD_PALETTE.length)]
      });
    }
  }

  function launchFirework(targetX, targetY) {
    const x = typeof targetX === 'number' ? targetX : viewWidth * (0.15 + Math.random() * 0.7);
    const y = typeof targetY === 'number' ? targetY : viewHeight * (0.16 + Math.random() * 0.34);
    rockets.push({
      x: x + (Math.random() - 0.5) * 60,
      y: viewHeight + 12,
      targetX: x,
      targetY: y,
      speed: 9 + Math.random() * 3.5,
      trail: []
    });
  }

  function launchCelebrationSalvo(count = 5) {
    for (let i = 0; i < count; i += 1) {
      window.setTimeout(() => {
        launchFirework();
      }, i * 210);
    }
  }

  function launchConfettiBurst(originX = viewWidth / 2, originY = viewHeight * 0.45) {
    for (let i = 0; i < 42; i += 1) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 2.5 + Math.random() * 5.5;
      confettiPieces.push({
        x: originX,
        y: originY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 2.2,
        w: 6 + Math.random() * 5,
        h: 4 + Math.random() * 4,
        rot: Math.random() * Math.PI,
        vRot: (Math.random() - 0.5) * 0.22,
        life: 1,
        color: GOLD_PALETTE[Math.floor(Math.random() * GOLD_PALETTE.length)]
      });
    }
  }

  function animateCanvas() {
    ctx.clearRect(0, 0, viewWidth, viewHeight);

    // Ambient gold bokeh
    for (let i = 0; i < bokehParticles.length; i += 1) {
      const p = bokehParticles[i];
      p.x += p.vx;
      p.y += p.vy;
      if (p.y < -10) p.y = viewHeight + 10;
      if (p.x < -10) p.x = viewWidth + 10;
      if (p.x > viewWidth + 10) p.x = -10;

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(246, 211, 121, ${p.alpha})`;
      ctx.fill();
    }

    // Rockets
    for (let i = rockets.length - 1; i >= 0; i -= 1) {
      const r = rockets[i];
      const dx = r.targetX - r.x;
      const dy = r.targetY - r.y;
      const dist = Math.hypot(dx, dy);

      r.trail.push({ x: r.x, y: r.y });
      if (r.trail.length > 7) r.trail.shift();

      if (dist < r.speed + 4) {
        createExplosion(r.targetX, r.targetY);
        rockets.splice(i, 1);
        continue;
      }

      r.x += (dx / dist) * r.speed;
      r.y += (dy / dist) * r.speed;

      for (let t = 0; t < r.trail.length; t += 1) {
        const pt = r.trail[t];
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, 1.8, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 244, 210, ${(t + 1) / r.trail.length * 0.7})`;
        ctx.fill();
      }
    }

    // Sparks
    for (let i = sparks.length - 1; i >= 0; i -= 1) {
      const s = sparks[i];
      s.vx *= 0.975;
      s.vy = s.vy * 0.975 + 0.055;
      s.x += s.vx;
      s.y += s.vy;
      s.life -= s.decay;

      if (s.life <= 0) {
        sparks.splice(i, 1);
        continue;
      }

      ctx.globalAlpha = s.life;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
      ctx.fillStyle = s.color;
      ctx.fill();
    }

    // Confetti
    for (let i = confettiPieces.length - 1; i >= 0; i -= 1) {
      const c = confettiPieces[i];
      c.vx *= 0.985;
      c.vy += 0.11;
      c.x += c.vx;
      c.y += c.vy;
      c.rot += c.vRot;
      c.life -= 0.011;

      if (c.life <= 0) {
        confettiPieces.splice(i, 1);
        continue;
      }

      ctx.save();
      ctx.globalAlpha = c.life;
      ctx.translate(c.x, c.y);
      ctx.rotate(c.rot);
      ctx.fillStyle = c.color;
      ctx.fillRect(-c.w / 2, -c.h / 2, c.w, c.h);
      ctx.restore();
    }

    ctx.globalAlpha = 1;
    window.requestAnimationFrame(animateCanvas);
  }

  resizeCanvas();
  initBokeh();
  animateCanvas();
  window.addEventListener('resize', () => {
    resizeCanvas();
    initBokeh();
  });

  /* =========================================================
     2. Web Audio Synthesizer (Zero External Files)
     ========================================================= */
  let audioCtx = null;
  let soundEnabled = false;
  const soundToggleBtn = document.getElementById('sound-toggle-btn');
  const soundLabel = soundToggleBtn.querySelector('.sound-label');

  function ensureAudioContext() {
    if (!audioCtx) {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (AudioContextClass) {
        audioCtx = new AudioContextClass();
      }
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume();
    }
  }

  function playNote(freq, startTime, duration = 0.35, gainLevel = 0.08) {
    if (!audioCtx) return;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, startTime);

    gain.gain.setValueAtTime(0.001, startTime);
    gain.gain.exponentialRampToValueAtTime(gainLevel, startTime + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(startTime);
    osc.stop(startTime + duration + 0.04);
  }

  function playBirthdayChime() {
    if (!soundEnabled) return;
    ensureAudioContext();
    if (!audioCtx) return;

    const now = audioCtx.currentTime + 0.04;
    // Gentle Happy Birthday opening phrase in C major
    const melody = [
      [261.63, 0.0, 0.25],
      [261.63, 0.26, 0.22],
      [293.66, 0.5, 0.42],
      [261.63, 0.96, 0.42],
      [349.23, 1.42, 0.42],
      [329.63, 1.88, 0.72]
    ];
    melody.forEach(([freq, offset, dur]) => {
      playNote(freq, now + offset, dur, 0.08);
    });
  }

  function setSoundState(enabled) {
    soundEnabled = enabled;
    soundToggleBtn.setAttribute('aria-pressed', String(enabled));
    soundLabel.textContent = enabled ? 'Sound On' : 'Muted';
    if (enabled) {
      playBirthdayChime();
    }
  }

  soundToggleBtn.addEventListener('click', () => {
    setSoundState(!soundEnabled);
  });

  /* =========================================================
     3. Entrance Curtain & Quick Fireworks Buttons
     ========================================================= */
  const entranceOverlay = document.getElementById('entrance-overlay');
  const openCelebrationBtn = document.getElementById('open-celebration-btn');

  openCelebrationBtn.addEventListener('click', () => {
    entranceOverlay.classList.add('is-hidden');
    document.body.classList.remove('locked-scroll');
    launchCelebrationSalvo(6);
    launchConfettiBurst(viewWidth / 2, viewHeight * 0.42);
  });

  [
    document.getElementById('nav-fireworks-btn'),
    document.getElementById('hero-fireworks-btn'),
    document.getElementById('footer-fireworks-btn')
  ].forEach((btn) => {
    if (!btn) return;
    btn.addEventListener('click', () => {
      launchCelebrationSalvo(5);
      launchConfettiBurst(viewWidth / 2, viewHeight * 0.35);
    });
  });

  /* =========================================================
     4. Interactive Birthday Cake
     ========================================================= */
  const candles = Array.from(document.querySelectorAll('.candle'));
  const blowAllBtn = document.getElementById('blow-all-btn');
  const relightBtn = document.getElementById('relight-btn');
  const wishBanner = document.getElementById('wish-banner');
  let celebrationTriggeredForRound = false;

  function checkAllCandlesBlown() {
    const allBlown = candles.every((c) => c.classList.contains('blown'));
    if (allBlown && !celebrationTriggeredForRound) {
      celebrationTriggeredForRound = true;
      wishBanner.hidden = false;
      const rect = wishBanner.getBoundingClientRect();
      launchCelebrationSalvo(6);
      launchConfettiBurst(rect.left + rect.width / 2, Math.max(140, rect.top));
      playBirthdayChime();
    }
  }

  function extinguishCandle(candleEl) {
    if (candleEl.classList.contains('blown')) return;
    candleEl.classList.add('blown');
    const num = candleEl.getAttribute('data-candle');
    candleEl.setAttribute('aria-label', `Candle ${num}, blown out.`);
    checkAllCandlesBlown();
  }

  candles.forEach((candle) => {
    candle.addEventListener('click', () => extinguishCandle(candle));
  });

  blowAllBtn.addEventListener('click', () => {
    candles.forEach((candle, idx) => {
      window.setTimeout(() => extinguishCandle(candle), idx * 90);
    });
  });

  relightBtn.addEventListener('click', () => {
    celebrationTriggeredForRound = false;
    wishBanner.hidden = true;
    candles.forEach((candle) => {
      candle.classList.remove('blown');
      const num = candle.getAttribute('data-candle');
      candle.setAttribute('aria-label', `Candle ${num}, lit. Click to blow out.`);
    });
  });

  /* =========================================================
     5. 3D Pointer Tilt on Tribute Cards
     ========================================================= */
  const tiltCards = document.querySelectorAll('.tilt-card');
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (!prefersReducedMotion) {
    tiltCards.forEach((card) => {
      card.addEventListener('pointermove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        card.style.transform = `perspective(750px) rotateX(${(-y * 7).toFixed(2)}deg) rotateY(${(x * 7).toFixed(2)}deg) translateY(-4px)`;
      });

      card.addEventListener('pointerleave', () => {
        card.style.transform = '';
      });
    });
  }

  /* =========================================================
     6. Wax-Sealed Envelope Letter
     ========================================================= */
  const envelope = document.getElementById('envelope');
  const waxSealBtn = document.getElementById('wax-seal-btn');
  const toggleLetterBtn = document.getElementById('toggle-letter-btn');
  const letterPaper = document.getElementById('letter-paper');

  function setEnvelopeOpen(open) {
    envelope.classList.toggle('is-open', open);
    waxSealBtn.setAttribute('aria-expanded', String(open));
    letterPaper.setAttribute('aria-hidden', String(!open));
    toggleLetterBtn.textContent = open ? 'Fold Letter' : 'Unseal Letter';
    if (open) {
      const rect = envelope.getBoundingClientRect();
      launchConfettiBurst(rect.left + rect.width / 2, rect.top + 80);
    }
  }

  waxSealBtn.addEventListener('click', () => setEnvelopeOpen(true));
  toggleLetterBtn.addEventListener('click', () => {
    setEnvelopeOpen(!envelope.classList.contains('is-open'));
  });

  /* =========================================================
     7. Wishes Wall ("Sign the Blueprint")
     ========================================================= */
  const wishForm = document.getElementById('wish-form');
  const wishNameInput = document.getElementById('wish-name');
  const wishMessageInput = document.getElementById('wish-message');
  const wishError = document.getElementById('wish-error');
  const wishesGrid = document.getElementById('wishes-grid');

  const DEFAULT_WISHES = [
    {
      name: 'Design & Engineering Circle',
      message: 'Happy Birthday, Eng. Yahia! May every structure you lead stand tall and every dream you sketch come to life.',
      date: '2026'
    },
    {
      name: 'Your Family',
      message: 'Wishing you endless health, joy, and proud milestones. You inspire us every single day!',
      date: '2026'
    },
    {
      name: 'Close Friends',
      message: 'To another year of brilliance, laughter, and unforgettable victories. Cheers to Engineer Yahia!',
      date: '2026'
    }
  ];

  function loadStoredWishes() {
    try {
      const raw = window.localStorage.getItem(WISHES_STORAGE_KEY);
      if (!raw) return [...DEFAULT_WISHES];
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed) || parsed.length === 0) return [...DEFAULT_WISHES];
      return parsed;
    } catch {
      return [...DEFAULT_WISHES];
    }
  }

  function saveWishes(wishes) {
    try {
      window.localStorage.setItem(WISHES_STORAGE_KEY, JSON.stringify(wishes));
    } catch {
      // Ignore storage quota errors gracefully
    }
  }

  function createWishCardElement(wish) {
    const card = document.createElement('article');
    card.className = 'wish-card glass-card';

    const quote = document.createElement('p');
    quote.className = 'wish-card-quote';
    quote.textContent = `"${wish.message}"`;

    const meta = document.createElement('div');
    meta.className = 'wish-card-meta';

    const author = document.createElement('span');
    author.className = 'wish-author';
    author.textContent = wish.name;

    const time = document.createElement('span');
    time.className = 'wish-time';
    time.textContent = wish.date || '2026';

    meta.append(author, time);
    card.append(quote, meta);
    return card;
  }

  let wishesList = loadStoredWishes();

  function renderWishes() {
    wishesGrid.textContent = '';
    wishesList.forEach((wish) => {
      wishesGrid.appendChild(createWishCardElement(wish));
    });
  }

  renderWishes();

  wishForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = wishNameInput.value.trim();
    const message = wishMessageInput.value.trim();

    if (!name || !message) {
      wishError.textContent = 'Please enter both your name and a birthday wish.';
      wishError.hidden = false;
      return;
    }

    wishError.hidden = true;
    const newWish = {
      name,
      message,
      date: 'Just now'
    };

    wishesList.unshift(newWish);
    saveWishes(wishesList);
    renderWishes();

    wishForm.reset();
    const rect = wishForm.getBoundingClientRect();
    launchConfettiBurst(rect.left + rect.width / 2, rect.top + 40);
  });

  /* =========================================================
     8. Scroll Reveal Observer
     ========================================================= */
  const revealItems = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !prefersReducedMotion) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.14 }
    );
    revealItems.forEach((el) => observer.observe(el));
  } else {
    revealItems.forEach((el) => el.classList.add('visible'));
  }
})();
