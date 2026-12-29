(() => {
  'use strict';

  // ---------- Palettes ----------
  const THEMES = {
    neon: {
      bgTop: '#090514',
      bgMid: '#180a2e',
      bgBot: '#0c071b',
      a: '#ff2e93',      // Electric magenta
      b: '#00f5d4',      // Acid cyan
      c: '#b8ff00',      // Volt lime
      d: '#8338ec',      // Ultraviolet
      grid: 'rgba(131, 56, 236, 0.22)',
      stageTop: '#1e1038',
      stageSide: '#110824',
      cabinet: '#171029',
      cabinetRim: '#3c2566',
      glowText: '#ff2e93',
    },
    acid: {
      bgTop: '#050c09',
      bgMid: '#0c2419',
      bgBot: '#06120c',
      a: '#b8ff00',      // Acid lime
      b: '#00f5d4',      // Cyan
      c: '#ffb703',      // Solar amber
      d: '#2ec4b6',      // Teal
      grid: 'rgba(184, 255, 0, 0.16)',
      stageTop: '#11291d',
      stageSide: '#091710',
      cabinet: '#0f1f17',
      cabinetRim: '#265c40',
      glowText: '#b8ff00',
    },
    subzero: {
      bgTop: '#040814',
      bgMid: '#0b1c3d',
      bgBot: '#060d1f',
      a: '#38bdf8',      // Ice blue
      b: '#a855f7',      // Aurora violet
      c: '#2dd4bf',      // Glacier mint
      d: '#6366f1',      // Indigo
      grid: 'rgba(56, 189, 248, 0.18)',
      stageTop: '#102247',
      stageSide: '#081229',
      cabinet: '#0d1a36',
      cabinetRim: '#2b4f8c',
      glowText: '#38bdf8',
    },
  };

  // ---------- Beat Patterns (16 steps) ----------
  const PATTERNS = {
    four: {
      kick:  [1,0,0,0, 1,0,0,0, 1,0,0,0, 1,0,0,0],
      snare: [0,0,0,0, 1,0,0,0, 0,0,0,0, 1,0,0,0],
      hat:   [0,0,1,0, 0,0,1,0, 0,0,1,0, 0,0,1,1],
      bass:  [55,0,0,55, 0,0,65.4,0, 49,0,0,49, 0,0,61.7,0],
    },
    break: {
      kick:  [1,0,0,0, 0,0,1,0, 0,0,1,0, 0,0,0,0],
      snare: [0,0,0,0, 1,0,0,1, 0,0,0,0, 1,0,0,0],
      hat:   [1,0,1,0, 1,0,1,1, 1,0,1,0, 1,1,1,0],
      bass:  [55,0,0,73.4, 0,0,55,0, 49,0,0,65.4, 0,0,82.4,0],
    },
    dub: {
      kick:  [1,0,0,0, 0,0,0,0, 1,0,0,0, 0,0,1,0],
      snare: [0,0,0,0, 0,0,1,0, 0,0,0,0, 1,0,0,0],
      hat:   [0,0,1,0, 0,1,0,0, 0,0,1,0, 0,1,0,1],
      bass:  [41.2,0,0,0, 41.2,0,49,0, 36.7,0,0,0, 49,0,0,0],
    },
  };

  // ---------- DOM Elements ----------
  const canvas = document.getElementById('playground');
  const ctx = canvas.getContext('2d');
  const beatDot = document.getElementById('beatDot');
  const bpmSlider = document.getElementById('bpmSlider');
  const bpmValue = document.getElementById('bpmValue');
  const audioToggle = document.getElementById('audioToggle');
  const audioIcon = document.getElementById('audioIcon');
  const audioLabel = document.getElementById('audioLabel');
  const bassBoostBtn = document.getElementById('bassBoostBtn');

  // ---------- State ----------
  let width = 1;
  let height = 1;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);
  let themeKey = 'neon';
  let patternKey = 'four';
  let bpm = 124;
  let bassBoost = false;
  let audioPlaying = false;

  // Rhythm & energy state
  let stepIndex = 0;
  let lastStepTime = performance.now();
  let kickEnergy = 0;
  let snareEnergy = 0;
  let hatEnergy = 0;
  let bassEnergy = 0;
  let totalTime = 0;
  let screenShake = 0;
  let beatPulsePhase = 0;

  // Visual objects
  let stages = [];
  let speakers = [];
  let eqBars = [];
  let particles = [];
  let shockwaves = [];
  let floatingGlyphs = [];
  let ambientMotes = [];

  // Foundational Bass Bounce character
  const hero = {
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    radius: 18,
    grounded: false,
    squashX: 1,
    squashY: 1,
    trail: [],
    stageIndex: 1,
    facing: 1,
    eyeBlink: 0,
  };

  const keys = { left: false, right: false, jump: false };

  // ---------- Web Audio Engine ----------
  let audioCtx = null;
  let masterGain = null;
  let boostFilter = null;
  let analyser = null;
  let freqData = null;

  function ensureAudio() {
    if (audioCtx) return;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    audioCtx = new AudioCtx();

    masterGain = audioCtx.createGain();
    masterGain.gain.value = 0.65;

    boostFilter = audioCtx.createBiquadFilter();
    boostFilter.type = 'lowshelf';
    boostFilter.frequency.value = 110;
    boostFilter.gain.value = bassBoost ? 9 : 0;

    analyser = audioCtx.createAnalyser();
    analyser.fftSize = 128;
    analyser.smoothingTimeConstant = 0.78;
    freqData = new Uint8Array(analyser.frequencyBinCount);

    boostFilter.connect(masterGain);
    masterGain.connect(analyser);
    analyser.connect(audioCtx.destination);
  }

  function playKick(strength = 1) {
    if (!audioPlaying || !audioCtx) return;
    const t = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'sine';
    const peak = bassBoost ? 165 : 140;
    osc.frequency.setValueAtTime(peak, t);
    osc.frequency.exponentialRampToValueAtTime(38, t + 0.14);
    gain.gain.setValueAtTime(0.95 * strength, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.32);
    osc.connect(gain);
    gain.connect(boostFilter);
    osc.start(t);
    osc.stop(t + 0.34);
  }

  function playSnare(strength = 1) {
    if (!audioPlaying || !audioCtx) return;
    const t = audioCtx.currentTime;
    // Noise burst
    const bufferSize = Math.floor(audioCtx.sampleRate * 0.14);
    const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
    }
    const noise = audioCtx.createBufferSource();
    noise.buffer = buffer;

    const filter = audioCtx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 1800;
    filter.Q.value = 0.8;

    const gain = audioCtx.createGain();
    gain.gain.setValueAtTime(0.45 * strength, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.14);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(boostFilter);
    noise.start(t);

    // Body tone
    const osc = audioCtx.createOscillator();
    const oGain = audioCtx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(195, t);
    osc.frequency.exponentialRampToValueAtTime(90, t + 0.08);
    oGain.gain.setValueAtTime(0.32 * strength, t);
    oGain.gain.exponentialRampToValueAtTime(0.001, t + 0.1);
    osc.connect(oGain);
    oGain.connect(boostFilter);
    osc.start(t);
    osc.stop(t + 0.11);
  }

  function playHat(strength = 1) {
    if (!audioPlaying || !audioCtx) return;
    const t = audioCtx.currentTime;
    const bufferSize = Math.floor(audioCtx.sampleRate * 0.045);
    const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
    }
    const src = audioCtx.createBufferSource();
    src.buffer = buffer;
    const hp = audioCtx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 7200;
    const gain = audioCtx.createGain();
    gain.gain.setValueAtTime(0.16 * strength, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.045);
    src.connect(hp);
    hp.connect(gain);
    gain.connect(boostFilter);
    src.start(t);
  }

  function playBassNote(freq) {
    if (!audioPlaying || !audioCtx || freq <= 0) return;
    const t = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const sub = audioCtx.createOscillator();
    const filter = audioCtx.createBiquadFilter();
    const gain = audioCtx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(freq, t);
    sub.type = 'sine';
    sub.frequency.setValueAtTime(freq, t);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(bassBoost ? 950 : 620, t);
    filter.frequency.exponentialRampToValueAtTime(140, t + 0.22);
    filter.Q.value = 4.5;

    gain.gain.setValueAtTime(0.32, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.26);

    osc.connect(filter);
    sub.connect(filter);
    filter.connect(gain);
    gain.connect(boostFilter);
    osc.start(t);
    sub.start(t);
    osc.stop(t + 0.28);
    sub.stop(t + 0.28);
  }

  function playStageChime(pitchFactor = 1) {
    if (!audioPlaying || !audioCtx) return;
    const t = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'triangle';
    const base = 220 * pitchFactor;
    osc.frequency.setValueAtTime(base, t);
    osc.frequency.exponentialRampToValueAtTime(base * 1.25, t + 0.08);
    gain.gain.setValueAtTime(0.22, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
    osc.connect(gain);
    gain.connect(boostFilter);
    osc.start(t);
    osc.stop(t + 0.24);
  }

  // ---------- Scene Layout ----------
  function buildWorld() {
    const cx = width * 0.5;
    const cy = height * 0.56;
    const s = Math.min(width / 1280, height / 760);
    const scale = Math.max(0.62, Math.min(1.22, s));

    // Floating stages (center main stage + flanking elevated decks + upper balcony)
    stages = [
      {
        id: 'left-deck',
        x: cx - 340 * scale,
        y: cy + 38 * scale,
        w: 220 * scale,
        h: 34 * scale,
        baseY: cy + 38 * scale,
        phase: 1.4,
        tiles: 6,
        ripple: -1,
        rippleAge: 9,
        pulse: 0,
        pitch: 1.0,
        accent: 'b',
      },
      {
        id: 'main-stage',
        x: cx,
        y: cy + 78 * scale,
        w: 390 * scale,
        h: 44 * scale,
        baseY: cy + 78 * scale,
        phase: 0,
        tiles: 10,
        ripple: -1,
        rippleAge: 9,
        pulse: 0,
        pitch: 0.75,
        accent: 'a',
      },
      {
        id: 'right-deck',
        x: cx + 340 * scale,
        y: cy + 38 * scale,
        w: 220 * scale,
        h: 34 * scale,
        baseY: cy + 38 * scale,
        phase: 2.8,
        tiles: 6,
        ripple: -1,
        rippleAge: 9,
        pulse: 0,
        pitch: 1.25,
        accent: 'c',
      },
      {
        id: 'upper-left',
        x: cx - 220 * scale,
        y: cy - 95 * scale,
        w: 165 * scale,
        h: 26 * scale,
        baseY: cy - 95 * scale,
        phase: 0.7,
        tiles: 5,
        ripple: -1,
        rippleAge: 9,
        pulse: 0,
        pitch: 1.5,
        accent: 'c',
      },
      {
        id: 'upper-right',
        x: cx + 220 * scale,
        y: cy - 95 * scale,
        w: 165 * scale,
        h: 26 * scale,
        baseY: cy - 95 * scale,
        phase: 2.1,
        tiles: 5,
        ripple: -1,
        rippleAge: 9,
        pulse: 0,
        pitch: 1.75,
        accent: 'b',
      },
      {
        id: 'crown-stage',
        x: cx,
        y: cy - 178 * scale,
        w: 180 * scale,
        h: 26 * scale,
        baseY: cy - 178 * scale,
        phase: 3.6,
        tiles: 5,
        ripple: -1,
        rippleAge: 9,
        pulse: 0,
        pitch: 2.0,
        accent: 'a',
      },
    ];

    // Oversized floating speaker towers flanking the playground
    speakers = [
      {
        x: cx - 480 * scale,
        y: cy - 28 * scale,
        baseY: cy - 28 * scale,
        w: 126 * scale,
        h: 248 * scale,
        tilt: 0.08,
        phase: 0.4,
        cones: 2,
        punch: 0,
      },
      {
        x: cx + 480 * scale,
        y: cy - 28 * scale,
        baseY: cy - 28 * scale,
        w: 126 * scale,
        h: 248 * scale,
        tilt: -0.08,
        phase: 1.9,
        cones: 2,
        punch: 0,
      },
      {
        x: cx - 295 * scale,
        y: cy - 185 * scale,
        baseY: cy - 185 * scale,
        w: 76 * scale,
        h: 112 * scale,
        tilt: 0.14,
        phase: 2.5,
        cones: 1,
        punch: 0,
      },
      {
        x: cx + 295 * scale,
        y: cy - 185 * scale,
        baseY: cy - 185 * scale,
        w: 76 * scale,
        h: 112 * scale,
        tilt: -0.14,
        phase: 0.9,
        cones: 1,
        punch: 0,
      },
    ];

    // Background Equalizer Skyline
    const barCount = 34;
    eqBars = [];
    for (let i = 0; i < barCount; i++) {
      eqBars.push({
        value: 0.15 + Math.random() * 0.25,
        peak: 0.3,
      });
    }

    // Floating musical glyphs (notes, diamonds, bars)
    floatingGlyphs = [];
    const symbols = ['♪', '♫', '◆', '△', '○', '✦'];
    for (let i = 0; i < 18; i++) {
      floatingGlyphs.push({
        x: Math.random() * width,
        y: Math.random() * height * 0.82,
        sym: symbols[i % symbols.length],
        size: (12 + Math.random() * 14) * scale,
        speed: 0.35 + Math.random() * 0.55,
        drift: Math.random() * Math.PI * 2,
        alpha: 0.14 + Math.random() * 0.24,
        accent: i % 3 === 0 ? 'a' : i % 3 === 1 ? 'b' : 'c',
      });
    }

    // Ambient dust / embers
    ambientMotes = [];
    for (let i = 0; i < 55; i++) {
      ambientMotes.push({
        x: Math.random() * width,
        y: Math.random() * height,
        r: 1 + Math.random() * 2.2,
        vy: -12 - Math.random() * 22,
        alpha: 0.12 + Math.random() * 0.35,
      });
    }

    // Place hero safely on main stage if first load or out of bounds
    if (hero.x === 0 || hero.x < -50 || hero.x > width + 50 || hero.y > height + 80) {
      const main = stages[1];
      hero.x = main.x;
      hero.y = main.y - main.h * 0.5 - hero.radius;
      hero.vx = 0;
      hero.vy = 0;
    }
  }

  function resize() {
    width = window.innerWidth;
    height = window.innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    buildWorld();
  }

  // ---------- FX Helpers ----------
  function spawnShockwave(x, y, color, maxR = 190, lineW = 3) {
    shockwaves.push({ x, y, r: 16, maxR, alpha: 0.85, color, lineW });
  }

  function spawnParticles(x, y, color, count = 12, speed = 190) {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const spd = (0.35 + Math.random() * 0.75) * speed;
      particles.push({
        x,
        y,
        vx: Math.cos(angle) * spd,
        vy: Math.sin(angle) * spd - 40,
        life: 0.45 + Math.random() * 0.45,
        age: 0,
        size: 2 + Math.random() * 3.5,
        color,
      });
    }
  }

  function triggerBeatStep() {
    const pat = PATTERNS[patternKey];
    const theme = THEMES[themeKey];
    const s = stepIndex % 16;

    if (pat.kick[s]) {
      kickEnergy = 1;
      screenShake = bassBoost ? 7 : 3.5;
      playKick(bassBoost ? 1.15 : 1);

      beatDot.classList.add('hit');
      setTimeout(() => beatDot.classList.remove('hit'), 90);

      // Punch speakers & spawn shockwaves
      speakers.forEach((sp) => {
        sp.punch = 1;
        spawnShockwave(sp.x, sp.y + sp.h * 0.14, theme.a, 140 + (bassBoost ? 55 : 0), 2.5);
      });

      // Subtle bounce on hero if grounded
      if (hero.grounded) {
        hero.vy = bassBoost ? -260 : -190;
        hero.grounded = false;
        hero.squashX = 0.82;
        hero.squashY = 1.24;
      }

      // Main stage pulse
      stages[1].pulse = 1;
      stages[1].ripple = Math.floor(stages[1].tiles / 2);
      stages[1].rippleAge = 0;
    }

    if (pat.snare[s]) {
      snareEnergy = 1;
      playSnare(1);
      stages[0].pulse = 0.9;
      stages[2].pulse = 0.9;
      spawnParticles(stages[0].x, stages[0].y - stages[0].h * 0.5, theme.b, 7, 130);
      spawnParticles(stages[2].x, stages[2].y - stages[2].h * 0.5, theme.c, 7, 130);
    }

    if (pat.hat[s]) {
      hatEnergy = 0.8;
      playHat(s % 4 === 2 ? 1.1 : 0.7);
    }

    if (pat.bass[s] > 0) {
      bassEnergy = 1;
      playBassNote(pat.bass[s]);
    }

    stepIndex = (stepIndex + 1) % 16;
  }

  // ---------- Update ----------
  function update(dt) {
    totalTime += dt;
    const theme = THEMES[themeKey];

    // Step sequencer timing
    const stepMs = (60 / bpm / 4) * 1000;
    const now = performance.now();
    if (now - lastStepTime >= stepMs) {
      lastStepTime += stepMs;
      // Avoid burst if tab was backgrounded
      if (now - lastStepTime > stepMs * 2) lastStepTime = now;
      triggerBeatStep();
    }

    beatPulsePhase = ((now - lastStepTime) / stepMs) % 1;

    // Decay energies
    kickEnergy = Math.max(0, kickEnergy - dt * 3.8);
    snareEnergy = Math.max(0, snareEnergy - dt * 4.5);
    hatEnergy = Math.max(0, hatEnergy - dt * 7.0);
    bassEnergy = Math.max(0, bassEnergy - dt * 3.1);
    screenShake = Math.max(0, screenShake - dt * 22);

    // Update floating stages
    stages.forEach((st) => {
      const bob = Math.sin(totalTime * 1.9 + st.phase) * 7;
      const recoil = st.pulse * 6;
      st.y = st.baseY + bob + recoil;
      st.pulse = Math.max(0, st.pulse - dt * 3.5);
      st.rippleAge += dt * 7.5;
    });

    // Update oversized speakers
    speakers.forEach((sp) => {
      sp.y = sp.baseY + Math.sin(totalTime * 1.4 + sp.phase) * 8;
      sp.punch = Math.max(0, sp.punch - dt * 5.2);
    });

    // Update EQ Skyline
    let liveBins = false;
    if (audioPlaying && analyser && freqData) {
      analyser.getByteFrequencyData(freqData);
      liveBins = true;
    }
    for (let i = 0; i < eqBars.length; i++) {
      let target;
      if (liveBins) {
        const bin = Math.min(freqData.length - 1, Math.floor((i / eqBars.length) * (freqData.length * 0.72)));
        target = freqData[bin] / 255;
      } else {
        const wave = Math.sin(totalTime * 3.2 + i * 0.45) * 0.5 + 0.5;
        target = 0.1 + wave * 0.25 + kickEnergy * 0.52 * (1 - Math.abs(i - eqBars.length / 2) / (eqBars.length / 2));
      }
      if (bassBoost) target = Math.min(1, target * 1.25);
      eqBars[i].value += (target - eqBars[i].value) * Math.min(1, dt * 14);
      eqBars[i].peak = Math.max(eqBars[i].peak - dt * 0.35, eqBars[i].value);
    }

    // Update floating glyphs & ambient motes
    floatingGlyphs.forEach((g) => {
      g.y -= g.speed * 14 * dt;
      g.x += Math.sin(totalTime * 0.9 + g.drift) * 8 * dt;
      if (g.y < -30) {
        g.y = height + 20;
        g.x = Math.random() * width;
      }
    });
    ambientMotes.forEach((m) => {
      m.y += m.vy * dt * (1 + kickEnergy * 1.2);
      if (m.y < -10) {
        m.y = height + 10;
        m.x = Math.random() * width;
      }
    });

    // Update shockwaves
    for (let i = shockwaves.length - 1; i >= 0; i--) {
      const sw = shockwaves[i];
      sw.r += (sw.maxR - sw.r) * Math.min(1, dt * 6.5) + dt * 45;
      sw.alpha -= dt * 1.8;
      if (sw.alpha <= 0 || sw.r >= sw.maxR) shockwaves.splice(i, 1);
    }

    // Update particles
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.age += dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 260 * dt;
      if (p.age >= p.life) particles.splice(i, 1);
    }

    // Update Hero (First-Beat Character)
    const moveAccel = 1400;
    if (keys.left) {
      hero.vx -= moveAccel * dt;
      hero.facing = -1;
    }
    if (keys.right) {
      hero.vx += moveAccel * dt;
      hero.facing = 1;
    }
    hero.vx *= hero.grounded ? Math.pow(0.08, dt) : Math.pow(0.28, dt);
    hero.vx = Math.max(-420, Math.min(420, hero.vx));

    const prevY = hero.y;
    hero.vy += 980 * dt; // Gravity
    hero.x += hero.vx * dt;
    hero.y += hero.vy * dt;

    // Wrap horizontally
    if (hero.x < -30) hero.x = width + 30;
    if (hero.x > width + 30) hero.x = -30;

    // Stage collisions (one-way floating platforms)
    hero.grounded = false;
    if (hero.vy >= 0) {
      for (let i = 0; i < stages.length; i++) {
        const st = stages[i];
        const halfW = st.w * 0.5 - 6;
        const topY = st.y - st.h * 0.5;
        if (hero.x >= st.x - halfW && hero.x <= st.x + halfW) {
          if (prevY + hero.radius <= topY + 14 && hero.y + hero.radius >= topY) {
            hero.y = topY - hero.radius;
            const impact = hero.vy;
            hero.vy = 0;
            hero.grounded = true;
            hero.stageIndex = i;
            if (impact > 180) {
              hero.squashX = 1.28;
              hero.squashY = 0.72;
              st.pulse = Math.min(1, st.pulse + 0.75);
              st.ripple = Math.max(0, Math.min(st.tiles - 1, Math.floor(((hero.x - (st.x - st.w * 0.5)) / st.w) * st.tiles)));
              st.rippleAge = 0;
              spawnParticles(hero.x, topY, theme[st.accent], 8, 150);
              playStageChime(st.pitch);
            }
            break;
          }
        }
      }
    }

    // Rescue hero if fallen below screen
    if (hero.y > height + 90) {
      const main = stages[1];
      hero.x = main.x;
      hero.y = main.y - main.h * 0.5 - 90;
      hero.vx = 0;
      hero.vy = 0;
      spawnShockwave(hero.x, hero.y, theme.b, 120, 2);
    }

    // Jump trigger
    if (keys.jump && hero.grounded) {
      hero.vy = -520;
      hero.grounded = false;
      hero.squashX = 0.76;
      hero.squashY = 1.32;
      spawnParticles(hero.x, hero.y + hero.radius, theme.b, 10, 140);
      playKick(0.65);
    }

    // Recover squash & stretch
    hero.squashX += (1 - hero.squashX) * Math.min(1, dt * 14);
    hero.squashY += (1 - hero.squashY) * Math.min(1, dt * 14);

    // Trail
    hero.trail.unshift({ x: hero.x, y: hero.y });
    if (hero.trail.length > 10) hero.trail.pop();
  }

  // ---------- Rendering ----------
  function drawBackground(theme) {
    const grad = ctx.createLinearGradient(0, 0, 0, height);
    grad.addColorStop(0, theme.bgTop);
    grad.addColorStop(0.56, theme.bgMid);
    grad.addColorStop(1, theme.bgBot);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    // Ambient bass halo behind main stage
    const haloR = Math.max(width, height) * (0.34 + kickEnergy * 0.08);
    const halo = ctx.createRadialGradient(width * 0.5, height * 0.52, 20, width * 0.5, height * 0.52, haloR);
    halo.addColorStop(0, hexToRgba(theme.a, 0.18 + kickEnergy * 0.16));
    halo.addColorStop(0.5, hexToRgba(theme.d, 0.1 + bassEnergy * 0.08));
    halo.addColorStop(1, 'transparent');
    ctx.fillStyle = halo;
    ctx.fillRect(0, 0, width, height);
  }

  function drawLasers(theme) {
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    const sources = [
      { x: width * 0.18, y: -10, color: theme.a },
      { x: width * 0.5, y: -10, color: theme.b },
      { x: width * 0.82, y: -10, color: theme.c },
    ];
    sources.forEach((src, i) => {
      const sway = Math.sin(totalTime * (0.7 + i * 0.22) + i * 1.6) * 0.52;
      const len = height * 1.15;
      const endX = src.x + Math.sin(sway) * len;
      const endY = src.y + Math.cos(sway) * len;
      const spread = 60 + kickEnergy * 55 + (bassBoost ? 35 : 0);

      const g = ctx.createLinearGradient(src.x, src.y, endX, endY);
      g.addColorStop(0, hexToRgba(src.color, 0.24 + kickEnergy * 0.18));
      g.addColorStop(0.75, hexToRgba(src.color, 0.04));
      g.addColorStop(1, 'transparent');

      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(src.x - 10, src.y);
      ctx.lineTo(src.x + 10, src.y);
      ctx.lineTo(endX + spread, endY);
      ctx.lineTo(endX - spread, endY);
      ctx.closePath();
      ctx.fill();
    });
    ctx.restore();
  }

  function drawHorizonGrid(theme) {
    const horizonY = height * 0.72;
    ctx.save();
    ctx.strokeStyle = theme.grid;
    ctx.lineWidth = 1;

    // Horizontal perspective lines moving toward viewer
    const lines = 9;
    const scroll = (totalTime * (bpm / 120) * 0.65) % 1;
    for (let i = 0; i < lines; i++) {
      const p = (i + scroll) / lines;
      const y = horizonY + Math.pow(p, 1.95) * (height - horizonY);
      ctx.globalAlpha = 0.15 + p * 0.55;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }

    // Converging vertical lines
    const cols = 14;
    ctx.globalAlpha = 0.32;
    for (let i = -cols; i <= cols; i++) {
      const xTop = width * 0.5 + i * 28;
      const xBot = width * 0.5 + i * 165;
      ctx.beginPath();
      ctx.moveTo(xTop, horizonY);
      ctx.lineTo(xBot, height);
      ctx.stroke();
    }

    // Glowing horizon edge
    const hGlow = ctx.createLinearGradient(0, horizonY - 2, 0, horizonY + 8);
    hGlow.addColorStop(0, 'transparent');
    hGlow.addColorStop(0.5, hexToRgba(theme.b, 0.35 + kickEnergy * 0.3));
    hGlow.addColorStop(1, 'transparent');
    ctx.fillStyle = hGlow;
    ctx.fillRect(0, horizonY - 2, width, 10);
    ctx.restore();
  }

  function drawEQSkyline(theme) {
    const horizonY = height * 0.72;
    const maxH = height * 0.36;
    const totalW = width * 0.92;
    const startX = (width - totalW) * 0.5;
    const gap = 4;
    const barW = totalW / eqBars.length - gap;

    ctx.save();
    eqBars.forEach((bar, i) => {
      const x = startX + i * (barW + gap);
      const h = Math.max(8, bar.value * maxH);
      const y = horizonY - h;

      const barGrad = ctx.createLinearGradient(0, y, 0, horizonY);
      const cTop = i % 2 === 0 ? theme.a : theme.b;
      barGrad.addColorStop(0, hexToRgba(cTop, 0.42));
      barGrad.addColorStop(1, hexToRgba(theme.d, 0.08));
      ctx.fillStyle = barGrad;
      ctx.fillRect(x, y, barW, h);

      // Peak cap
      const peakY = horizonY - Math.max(10, bar.peak * maxH) - 4;
      ctx.fillStyle = hexToRgba(theme.c, 0.55);
      ctx.fillRect(x, peakY, barW, 2.5);
    });
    ctx.restore();
  }

  function drawRhythmicArches(theme) {
    const cx = width * 0.5;
    const cy = height * 0.52;
    const baseR = Math.min(width, height) * 0.28;

    ctx.save();
    ctx.translate(cx, cy);

    // Outer dashed spinning vinyl ring
    ctx.save();
    ctx.rotate(totalTime * 0.22);
    ctx.strokeStyle = hexToRgba(theme.b, 0.2 + kickEnergy * 0.22);
    ctx.lineWidth = 2;
    ctx.setLineDash([18, 22, 6, 22]);
    ctx.beginPath();
    ctx.arc(0, 0, baseR + kickEnergy * 16, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // Inner counter-rotating ring
    ctx.save();
    ctx.rotate(-totalTime * 0.34);
    ctx.strokeStyle = hexToRgba(theme.a, 0.22 + snareEnergy * 0.25);
    ctx.lineWidth = 1.5;
    ctx.setLineDash([8, 16]);
    ctx.beginPath();
    ctx.arc(0, 0, baseR * 0.72 + bassEnergy * 10, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    ctx.restore();
  }

  function drawSpeaker(sp, theme) {
    ctx.save();
    ctx.translate(sp.x, sp.y);
    ctx.rotate(sp.tilt);
    const scaleBoost = 1 + sp.punch * 0.06;
    ctx.scale(scaleBoost, scaleBoost);

    const hw = sp.w * 0.5;
    const hh = sp.h * 0.5;

    // Floating thruster glow under speaker
    const glow = ctx.createRadialGradient(0, hh + 6, 4, 0, hh + 12, hw * 1.1);
    glow.addColorStop(0, hexToRgba(theme.b, 0.45 + sp.punch * 0.35));
    glow.addColorStop(1, 'transparent');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.ellipse(0, hh + 8, hw * 0.9, 14, 0, 0, Math.PI * 2);
    ctx.fill();

    // Cabinet body
    roundRect(ctx, -hw, -hh, sp.w, sp.h, 14);
    ctx.fillStyle = theme.cabinet;
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = sp.punch > 0.25 ? theme.a : theme.cabinetRim;
    ctx.stroke();

    // Neon side strips
    ctx.fillStyle = hexToRgba(theme.b, 0.65 + sp.punch * 0.35);
    ctx.fillRect(-hw + 5, -hh + 14, 3, sp.h - 28);
    ctx.fillRect(hw - 8, -hh + 14, 3, sp.h - 28);

    // Subwoofer cones
    const coneYs = sp.cones === 2 ? [-sp.h * 0.23, sp.h * 0.23] : [0];
    const baseR = sp.w * 0.34;
    coneYs.forEach((cy, idx) => {
      const punchR = baseR * (1 + sp.punch * 0.14);

      // Outer ring
      ctx.beginPath();
      ctx.arc(0, cy, punchR * 1.08, 0, Math.PI * 2);
      ctx.fillStyle = '#0c0717';
      ctx.fill();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = idx === 0 ? theme.a : theme.c;
      ctx.shadowColor = idx === 0 ? theme.a : theme.c;
      ctx.shadowBlur = 10 + sp.punch * 18;
      ctx.stroke();
      ctx.shadowBlur = 0;

      // Cone surround
      const coneGrad = ctx.createRadialGradient(-4, cy - 4, 2, 0, cy, punchR);
      coneGrad.addColorStop(0, '#2e1d4a');
      coneGrad.addColorStop(0.65, '#130b24');
      coneGrad.addColorStop(1, '#22133d');
      ctx.beginPath();
      ctx.arc(0, cy, punchR * 0.92, 0, Math.PI * 2);
      ctx.fillStyle = coneGrad;
      ctx.fill();

      // Dust cap
      ctx.beginPath();
      ctx.arc(0, cy, punchR * 0.36, 0, Math.PI * 2);
      ctx.fillStyle = '#090512';
      ctx.fill();
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = hexToRgba(theme.b, 0.7 + sp.punch * 0.3);
      ctx.stroke();
    });

    ctx.restore();
  }

  function drawStage(st, theme) {
    const hw = st.w * 0.5;
    const hh = st.h * 0.5;
    const accentColor = theme[st.accent];

    ctx.save();
    ctx.translate(st.x, st.y);

    // Under-stage glowing hover ring
    const hoverGlow = ctx.createRadialGradient(0, hh + 6, 6, 0, hh + 12, hw * 0.92);
    hoverGlow.addColorStop(0, hexToRgba(accentColor, 0.35 + st.pulse * 0.4));
    hoverGlow.addColorStop(1, 'transparent');
    ctx.fillStyle = hoverGlow;
    ctx.beginPath();
    ctx.ellipse(0, hh + 10, hw * 0.85, 16, 0, 0, Math.PI * 2);
    ctx.fill();

    // Stage body (beveled floating slab)
    ctx.beginPath();
    ctx.moveTo(-hw, -hh);
    ctx.lineTo(hw, -hh);
    ctx.lineTo(hw - 16, hh);
    ctx.lineTo(-hw + 16, hh);
    ctx.closePath();
    ctx.fillStyle = theme.stageSide;
    ctx.fill();

    // Glowing top deck
    roundRect(ctx, -hw, -hh - 5, st.w, 12, 6);
    ctx.fillStyle = theme.stageTop;
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = accentColor;
    ctx.shadowColor = accentColor;
    ctx.shadowBlur = 12 + st.pulse * 18;
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Reactive LED equalizer tiles across the front face
    const padX = 20;
    const usableW = st.w - padX * 2;
    const gap = 4;
    const tileW = usableW / st.tiles - gap;
    const tileH = Math.max(8, st.h * 0.42);
    const tileY = -hh + 10;

    for (let i = 0; i < st.tiles; i++) {
      const tx = -hw + padX + i * (tileW + gap);
      const dist = st.ripple >= 0 ? Math.abs(i - st.ripple) : 99;
      const waveHit = Math.max(0, 1 - Math.abs(st.rippleAge - dist) * 0.8);
      const ambient = 0.2 + 0.15 * Math.sin(totalTime * 4 + i * 0.6 + st.phase);
      const glow = Math.min(1, ambient + st.pulse * 0.45 + waveHit * 0.85);

      ctx.fillStyle = hexToRgba(accentColor, glow);
      roundRect(ctx, tx, tileY, tileW, tileH, 3);
      ctx.fill();
    }

    ctx.restore();
  }

  function drawHero(theme) {
    // Motion trail
    for (let i = hero.trail.length - 1; i >= 0; i--) {
      const pt = hero.trail[i];
      const frac = 1 - i / hero.trail.length;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, hero.radius * frac * 0.8, 0, Math.PI * 2);
      ctx.fillStyle = hexToRgba(theme.b, frac * 0.22);
      ctx.fill();
    }

    ctx.save();
    ctx.translate(hero.x, hero.y);
    ctx.scale(hero.squashX, hero.squashY);

    // Outer glow aura
    ctx.shadowColor = theme.b;
    ctx.shadowBlur = 18 + kickEnergy * 16;

    // Orb body
    const orbGrad = ctx.createRadialGradient(-5, -6, 3, 0, 0, hero.radius);
    orbGrad.addColorStop(0, '#ffffff');
    orbGrad.addColorStop(0.35, theme.b);
    orbGrad.addColorStop(1, theme.a);
    ctx.fillStyle = orbGrad;
    ctx.beginPath();
    ctx.arc(0, 0, hero.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;

    // Headphones arc (Bass Bounce identity!)
    ctx.strokeStyle = '#120824';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, -1, hero.radius * 0.96, Math.PI * 1.08, Math.PI * 1.92);
    ctx.stroke();

    // Ear cups
    ctx.fillStyle = theme.c;
    ctx.beginPath();
    ctx.roundRect(-hero.radius - 4, -6, 7, 13, 3);
    ctx.roundRect(hero.radius - 3, -6, 7, 13, 3);
    ctx.fill();

    // Expressive eyes
    const eyeOffsetX = hero.facing * 3;
    ctx.fillStyle = '#090512';
    ctx.beginPath();
    ctx.ellipse(eyeOffsetX - 4.5, -1, 2.8, 3.8, 0, 0, Math.PI * 2);
    ctx.ellipse(eyeOffsetX + 4.5, -1, 2.8, 3.8, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  function drawShockwaves() {
    ctx.save();
    shockwaves.forEach((sw) => {
      ctx.beginPath();
      ctx.arc(sw.x, sw.y, sw.r, 0, Math.PI * 2);
      ctx.strokeStyle = hexToRgba(sw.color, Math.max(0, sw.alpha));
      ctx.lineWidth = sw.lineW;
      ctx.stroke();
    });
    ctx.restore();
  }

  function drawParticles() {
    ctx.save();
    particles.forEach((p) => {
      const a = 1 - p.age / p.life;
      ctx.fillStyle = hexToRgba(p.color, a);
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * a, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.restore();
  }

  function drawGlyphsAndMotes(theme) {
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    floatingGlyphs.forEach((g) => {
      ctx.font = `700 ${g.size}px "Segoe UI", system-ui, sans-serif`;
      ctx.fillStyle = hexToRgba(theme[g.accent], g.alpha + kickEnergy * 0.16);
      ctx.fillText(g.sym, g.x, g.y);
    });
    ambientMotes.forEach((m) => {
      ctx.fillStyle = hexToRgba(theme.b, m.alpha);
      ctx.beginPath();
      ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.restore();
  }

  function render() {
    const theme = THEMES[themeKey];

    ctx.save();
    if (screenShake > 0.2) {
      const sx = (Math.random() - 0.5) * screenShake;
      const sy = (Math.random() - 0.5) * screenShake;
      ctx.translate(sx, sy);
    }

    drawBackground(theme);
    drawLasers(theme);
    drawEQSkyline(theme);
    drawHorizonGrid(theme);
    drawRhythmicArches(theme);
    drawGlyphsAndMotes(theme);
    drawShockwaves();
    speakers.forEach((sp) => drawSpeaker(sp, theme));
    stages.forEach((st) => drawStage(st, theme));
    drawHero(theme);
    drawParticles();

    ctx.restore();
  }

  // ---------- Utils ----------
  function roundRect(c, x, y, w, h, r) {
    c.beginPath();
    c.moveTo(x + r, y);
    c.lineTo(x + w - r, y);
    c.quadraticCurveTo(x + w, y, x + w, y + r);
    c.lineTo(x + w, y + h - r);
    c.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    c.lineTo(x + r, y + h);
    c.quadraticCurveTo(x, y + h, x, y + h - r);
    c.lineTo(x, y + r);
    c.quadraticCurveTo(x, y, x + r, y);
    c.closePath();
  }

  function hexToRgba(hex, alpha) {
    const h = hex.replace('#', '');
    const n = parseInt(h, 16);
    const r = (n >> 16) & 255;
    const g = (n >> 8) & 255;
    const b = n & 255;
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }

  function applyThemeVars() {
    const t = THEMES[themeKey];
    const root = document.documentElement.style;
    root.setProperty('--accent-a', t.a);
    root.setProperty('--accent-b', t.b);
    root.setProperty('--accent-c', t.c);
  }

  // ---------- Main Loop ----------
  let lastTime = performance.now();
  function loop(now) {
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;
    update(dt);
    render();
    requestAnimationFrame(loop);
  }

  // ---------- Input & UI Bindings ----------
  window.addEventListener('resize', resize);

  window.addEventListener('keydown', (e) => {
    if (e.code === 'ArrowLeft' || e.code === 'KeyA') keys.left = true;
    if (e.code === 'ArrowRight' || e.code === 'KeyD') keys.right = true;
    if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') {
      e.preventDefault();
      keys.jump = true;
    }
  });

  window.addEventListener('keyup', (e) => {
    if (e.code === 'ArrowLeft' || e.code === 'KeyA') keys.left = false;
    if (e.code === 'ArrowRight' || e.code === 'KeyD') keys.right = false;
    if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') keys.jump = false;
  });

  canvas.addEventListener('pointerdown', (e) => {
    const rect = canvas.getBoundingClientRect();
    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;
    const theme = THEMES[themeKey];

    // Check speakers first
    for (const sp of speakers) {
      if (Math.abs(px - sp.x) <= sp.w * 0.55 && Math.abs(py - sp.y) <= sp.h * 0.55) {
        sp.punch = 1.25;
        screenShake = 8;
        spawnShockwave(sp.x, sp.y, theme.a, 240, 4);
        spawnParticles(px, py, theme.b, 18, 240);
        playKick(1.2);
        return;
      }
    }

    // Check stages
    for (const st of stages) {
      if (Math.abs(px - st.x) <= st.w * 0.55 && Math.abs(py - st.y) <= st.h * 1.1) {
        st.pulse = 1;
        st.ripple = Math.max(0, Math.min(st.tiles - 1, Math.floor(((px - (st.x - st.w * 0.5)) / st.w) * st.tiles)));
        st.rippleAge = 0;
        spawnShockwave(px, py, theme[st.accent], 180, 3);
        spawnParticles(px, py, theme[st.accent], 14, 190);
        playStageChime(st.pitch);
        // Hop hero toward clicked stage
        hero.vx = Math.max(-360, Math.min(360, (px - hero.x) * 2.2));
        hero.vy = -440;
        hero.grounded = false;
        return;
      }
    }

    // Anywhere else: emit a bass pulse
    spawnShockwave(px, py, theme.b, 150, 2.5);
    spawnParticles(px, py, theme.a, 10, 150);
    playHat(1.1);
  });

  audioToggle.addEventListener('click', async () => {
    ensureAudio();
    if (audioCtx.state === 'suspended') {
      await audioCtx.resume();
    }
    audioPlaying = !audioPlaying;
    audioToggle.classList.toggle('playing', audioPlaying);
    audioIcon.textContent = audioPlaying ? '❚❚' : '▶';
    audioLabel.textContent = audioPlaying ? 'MUTE BEAT' : 'PLAY BEAT';
  });

  bpmSlider.addEventListener('input', (e) => {
    bpm = Number(e.target.value);
    bpmValue.textContent = String(bpm);
  });

  document.querySelectorAll('[data-theme]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-theme]').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      themeKey = btn.dataset.theme;
      applyThemeVars();
      spawnShockwave(width * 0.5, height * 0.52, THEMES[themeKey].a, Math.max(width, height) * 0.55, 4);
    });
  });

  document.querySelectorAll('[data-pattern]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-pattern]').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      patternKey = btn.dataset.pattern;
    });
  });

  bassBoostBtn.addEventListener('click', () => {
    bassBoost = !bassBoost;
    bassBoostBtn.classList.toggle('active', bassBoost);
    if (boostFilter && audioCtx) {
      boostFilter.gain.setTargetAtTime(bassBoost ? 9 : 0, audioCtx.currentTime, 0.06);
    }
  });

  // Boot
  applyThemeVars();
  resize();
  requestAnimationFrame(loop);
})();
