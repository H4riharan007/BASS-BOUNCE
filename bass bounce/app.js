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
    sync: {
      kick:  [1,0,0,1, 0,0,1,0, 0,1,0,0, 1,0,0,0],
      snare: [0,0,1,0, 0,1,0,0, 1,0,0,0, 0,1,0,1],
      hat:   [1,0,1,1, 0,1,1,0, 1,0,1,1, 0,1,1,0],
      bass:  [55,0,0,65.4, 0,0,73.4,0, 0,55,0,0, 82.4,0,61.7,0],
    },
    double: {
      kick:  [1,1,0,0, 1,1,0,0, 1,0,1,1, 0,0,1,1],
      snare: [0,0,0,0, 1,0,0,0, 0,0,0,0, 1,0,1,0],
      hat:   [1,1,1,1, 1,1,1,1, 1,1,1,1, 1,1,1,1],
      bass:  [55,55,0,0, 49,49,0,0, 65.4,0,65.4,0, 73.4,0,0,0],
    },
    pause: {
      kick:  [1,0,0,0, 0,0,0,0, 0,0,0,0, 1,0,1,0],
      snare: [0,0,0,0, 0,0,0,0, 0,0,0,0, 1,1,0,0],
      hat:   [0,0,1,0, 0,0,0,0, 0,0,0,0, 1,0,1,1],
      bass:  [41.2,0,0,0, 0,0,0,0, 0,0,0,0, 82.4,0,65.4,0],
    },
  };

  // ---------- DOM Elements ----------
  const canvas = document.getElementById('playground');
  const ctx = canvas.getContext('2d');
  const beatDot = document.getElementById('beatDot');
  const clockReadout = document.getElementById('clockReadout');
  const syncStreakEl = document.getElementById('syncStreak');
  const judgeBadgeEl = document.getElementById('judgeBadge');
  const rhythmScoreEl = document.getElementById('rhythmScore');
  const accuracyPctEl = document.getElementById('accuracyPct');
  const beatPipEls = Array.from(document.querySelectorAll('#beatPips .pip'));
  const tapTempoBtn = document.getElementById('tapTempoBtn');
  const bpmSlider = document.getElementById('bpmSlider');
  const bpmValue = document.getElementById('bpmValue');
  const audioToggle = document.getElementById('audioToggle');
  const audioIcon = document.getElementById('audioIcon');
  const audioLabel = document.getElementById('audioLabel');
  const obstaclesBtn = document.getElementById('obstaclesBtn');
  const blastBtn = document.getElementById('blastBtn');
  const bassBoostBtn = document.getElementById('bassBoostBtn');

  // ---------- State ----------
  let width = 1;
  let height = 1;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);
  let worldKey = 'finale';
  let themeKey = 'acid';
  let patternKey = 'break';
  let costumeKey = 'dj';
  let bpm = 142;
  let bassBoost = false;
  let obstaclesEnabled = true;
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
  let syncStreak = 0;
  let rhythmScore = 0;
  let judgeStats = { perfect: 0, good: 0, miss: 0 };

  function evaluateRhythmTiming() {
    const p = beatClock.beatPhase;
    const dist = Math.min(p, 1 - p); // 0 = dead on beat, 0.5 = exact off-beat
    let grade = 'miss';
    let color = THEMES[themeKey].a;
    let mul = 0.84;
    let label = 'MISS';

    if (dist <= 0.13) {
      grade = 'perfect';
      color = THEMES[themeKey].c;
      mul = 1.22;
      label = 'PERFECT!';
      judgeStats.perfect++;
      rhythmScore += 150 + syncStreak * 15;
      syncStreak += 2;
    } else if (dist <= 0.28) {
      grade = 'good';
      color = THEMES[themeKey].b;
      mul = 1.0;
      label = 'GOOD!';
      judgeStats.good++;
      rhythmScore += 60 + syncStreak * 5;
      syncStreak += 1;
    } else {
      judgeStats.miss++;
      syncStreak = 0;
    }

    const total = judgeStats.perfect + judgeStats.good + judgeStats.miss;
    const weighted = judgeStats.perfect * 1.0 + judgeStats.good * 0.65;
    const pct = total > 0 ? Math.round((weighted / total) * 100) : 100;

    if (syncStreakEl) {
      syncStreakEl.textContent = `×${syncStreak}`;
      syncStreakEl.style.color = syncStreak >= 4 ? THEMES[themeKey].c : THEMES[themeKey].b;
    }
    if (judgeBadgeEl) {
      judgeBadgeEl.textContent = grade.toUpperCase();
      judgeBadgeEl.style.color = color;
    }
    if (rhythmScoreEl) rhythmScoreEl.textContent = String(rhythmScore);
    if (accuracyPctEl) accuracyPctEl.textContent = `${pct}%`;

    return { grade, color, mul, label, dist };
  }

  // Chargeable Bass Pulse state
  const charge = {
    active: false,
    level: 0,       // 0..1
    maxTime: 1.15,  // seconds to reach full charge
    osc: null,
    gain: null,
  };

  function getMusicalBeats() {
    return (beatClock.bar - 1) * beatClock.beatsPerBar + beatClock.beat + beatClock.beatPhase;
  }

  function isOnBeat(windowSize = 0.22) {
    return beatClock.beatPhase <= windowSize || beatClock.beatPhase >= 1 - windowSize;
  }

  function isZoneHot(st) {
    const b = beatClock.beat + 1; // 1..4
    const p = beatClock.beatPhase;
    if (st.zoneType === 'odd') return b === 1 || b === 3;
    if (st.zoneType === 'even') return b === 2 || b === 4;
    if (st.zoneType === 'offbeat') return Math.abs(p - 0.5) < 0.24;
    if (st.zoneType === 'bar') return b === 1 && (p < 0.45 || p > 0.8);
    return p < 0.26 || p > 0.74;
  }

  function updateSyncStreak(hit) {
    if (hit) {
      syncStreak++;
    } else {
      syncStreak = 0;
    }
    if (syncStreakEl) {
      syncStreakEl.textContent = `×${syncStreak}`;
      syncStreakEl.style.color = syncStreak >= 4 ? THEMES[themeKey].c : THEMES[themeKey].b;
    }
  }

  // Visual objects
  let stages = [];
  let speakers = [];
  let eqBars = [];
  let particles = [];
  let shockwaves = [];
  let reactionPops = [];
  let miniBots = [];
  let barriers = [];
  let membranes = [];
  let hazardZones = [];
  let stationaryBlocks = [];
  let objectives = [];
  let objectiveStep = 0; // 0 = OBJ 1, 1 = OBJ 2, 2 = CLEAR!
  let floatingGlyphs = [];
  let ambientMotes = [];

  // Expressive Bass Bounce character
  const hero = {
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    radius: 21,
    grounded: false,
    squashX: 1,
    squashY: 1,
    sxVel: 0,
    syVel: 0,
    tilt: 0,
    armWave: 0,
    stepPhase: 0,
    grooveSide: 1,
    mood: 'groove', // groove | jump | fall | land | hype | dizzy
    moodTimer: 0,
    coyoteTimer: 0,
    jumpBuffer: 0,
    eyeBlink: 0,
    blinkTimer: 2.2,
    scarf: [],
    trail: [],
    stageIndex: 1,
    facing: 1,
    lastLandTime: 0,
    spinAngle: 0,
    spinVel: 0,
    canTrick: true,
    didTrick: false,
  };

  function spawnReaction(text, x, y, color) {
    reactionPops.push({
      text,
      x,
      y,
      vy: -68,
      age: 0,
      life: 0.78,
      color,
      scale: 0.5,
    });
  }

  function applySquash(tx, ty, kickX = 0, kickY = 0) {
    hero.squashX = tx;
    hero.squashY = ty;
    hero.sxVel = kickX;
    hero.syVel = kickY;
  }

  const keys = { left: false, right: false, jump: false, down: false };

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

  // Per-world sonic identities (contrasting bass waveforms, filters & kick punch)
  const WORLD_AUDIO = {
    bedroom: { bassWave: 'triangle', filterPeak: 420, kickStart: 112, kickEnd: 44, q: 2.5 },
    rooftop: { bassWave: 'sawtooth', filterPeak: 780, kickStart: 155, kickEnd: 38, q: 4.5 },
    sub:     { bassWave: 'square',   filterPeak: 560, kickStart: 175, kickEnd: 32, q: 6.0 },
    echo:    { bassWave: 'sine',     filterPeak: 920, kickStart: 135, kickEnd: 42, q: 5.0 },
    finale:  { bassWave: 'sawtooth', filterPeak: 1150, kickStart: 190, kickEnd: 30, q: 6.5 },
    sandbox: { bassWave: 'sawtooth', filterPeak: 660, kickStart: 145, kickEnd: 38, q: 4.5 },
  };

  function getWorldAudio() {
    return WORLD_AUDIO[worldKey] || WORLD_AUDIO.sandbox;
  }

  function playKick(strength = 1) {
    if (!audioPlaying || !audioCtx) return;
    const t = audioCtx.currentTime;
    const wa = getWorldAudio();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'sine';
    const peak = bassBoost ? wa.kickStart + 25 : wa.kickStart;
    osc.frequency.setValueAtTime(peak, t);
    osc.frequency.exponentialRampToValueAtTime(wa.kickEnd, t + 0.14);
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
    const wa = getWorldAudio();
    const osc = audioCtx.createOscillator();
    const sub = audioCtx.createOscillator();
    const filter = audioCtx.createBiquadFilter();
    const gain = audioCtx.createGain();

    osc.type = wa.bassWave;
    osc.frequency.setValueAtTime(freq, t);
    sub.type = 'sine';
    sub.frequency.setValueAtTime(freq, t);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(bassBoost ? wa.filterPeak * 1.35 : wa.filterPeak, t);
    filter.frequency.exponentialRampToValueAtTime(140, t + 0.22);
    filter.Q.value = wa.q;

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
        zoneType: 'odd',
        zoneLabel: '1·3',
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
        zoneType: 'beat',
        zoneLabel: 'BEAT',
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
        zoneType: 'even',
        zoneLabel: '2·4',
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
        zoneType: 'offbeat',
        zoneLabel: 'AND',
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
        zoneType: 'offbeat',
        zoneLabel: 'AND',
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
        zoneType: 'bar',
        zoneLabel: 'DROP',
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

    // Spawn nearby mini groove bots so shockwaves launch multiple characters
    miniBots = [
      { id: 'bot-0', stageIdx: 0, x: stages[0].x, y: stages[0].y - 40, vx: 0, vy: 0, r: 12, accent: 'b', squashX: 1, squashY: 1, stunned: 0 },
      { id: 'bot-1', stageIdx: 2, x: stages[2].x, y: stages[2].y - 40, vx: 0, vy: 0, r: 12, accent: 'c', squashX: 1, squashY: 1, stunned: 0 },
      { id: 'bot-2', stageIdx: 5, x: stages[5].x, y: stages[5].y - 36, vx: 0, vy: 0, r: 11, accent: 'a', squashX: 1, squashY: 1, stunned: 0 },
    ];

    // Soundwave Obstacles (Phase 09)
    // 1. Vibrating Speaker Membranes (acoustic trampolines)
    membranes = [
      { x: cx - 195 * scale, y: cy + 12 * scale, w: 62 * scale, h: 12 * scale, bounce: 0 },
      { x: cx + 195 * scale, y: cy + 12 * scale, w: 62 * scale, h: 12 * scale, bounce: 0 },
    ];
    // 2. Travelling Sound Barriers
    barriers = [
      { x: cx - 260 * scale, y: cy + 28 * scale, h: 64 * scale, dir: 1, speed: 135 * scale, hitCd: 0 },
    ];
    // Stationary Obstacles & Objectives per World
    if (worldKey === 'finale') {
      stationaryBlocks = [];
      objectives = [
        { id: 0, stageIdx: 0, x: stages[0].x, y: stages[0].baseY - 44 * scale, r: 15, label: '⚡', done: false },
        { id: 1, stageIdx: 2, x: stages[2].x, y: stages[2].baseY - 44 * scale, r: 15, label: '⚡', done: false },
        { id: 2, stageIdx: 3, x: stages[3].x, y: stages[3].baseY - 44 * scale, r: 15, label: '⚡', done: false },
        { id: 3, stageIdx: 4, x: stages[4].x, y: stages[4].baseY - 44 * scale, r: 15, label: '⚡', done: false },
        { id: 4, stageIdx: 5, x: stages[5].x, y: stages[5].baseY - 46 * scale, r: 17, label: '⚡', done: false },
      ];
      objectiveStep = 0;
      stages[3].collapsing = true;
      stages[4].collapsing = true;
      stages[5].collapsing = true;
      stages[0].sway = 1;
      stages[2].sway = -1;
      barriers = [
        { x: cx - 260 * scale, y: cy + 28 * scale, h: 72 * scale, dir: 1, speed: 190 * scale, hitCd: 0 },
      ];
    } else if (worldKey === 'echo') {
      stationaryBlocks = [];
      objectives = [
        { id: 0, stageIdx: 0, x: stages[0].x, y: stages[0].baseY - 44 * scale, r: 16, label: '◎', done: false },
        { id: 1, stageIdx: 2, x: stages[2].x, y: stages[2].baseY - 44 * scale, r: 16, label: '◎', done: false },
        { id: 2, stageIdx: 3, x: stages[3].x, y: stages[3].baseY - 44 * scale, r: 16, label: '◎', done: false },
        { id: 3, stageIdx: 4, x: stages[4].x, y: stages[4].baseY - 44 * scale, r: 16, label: '◎', done: false },
      ];
      objectiveStep = 0;
      stages[0].sway = 1;
      stages[2].sway = -1;
      barriers = [
        { x: cx - 220 * scale, y: cy + 28 * scale, h: 66 * scale, dir: 1, speed: 155 * scale, hitCd: 0 },
      ];
    } else if (worldKey === 'bedroom') {
      stationaryBlocks = [
        { x: cx - 125 * scale, y: stages[1].baseY - stages[1].h * 0.5 - 15 * scale, w: 30 * scale, h: 30 * scale, label: 'LP' },
        { x: cx + 125 * scale, y: stages[1].baseY - stages[1].h * 0.5 - 15 * scale, w: 30 * scale, h: 30 * scale, label: 'LP' },
      ];
      objectives = [
        { id: 0, stageIdx: 3, x: stages[3].x, y: stages[3].baseY - 46 * scale, r: 18, label: '1', done: false },
        { id: 1, stageIdx: 4, x: stages[4].x, y: stages[4].baseY - 46 * scale, r: 18, label: '2', done: false },
      ];
      objectiveStep = 0;
    } else if (worldKey === 'rooftop') {
      stationaryBlocks = [];
      // Simultaneous collectible stars across illuminated rooftops
      objectives = [
        { id: 0, stageIdx: 0, x: stages[0].x, y: stages[0].baseY - 44 * scale, r: 16, label: '★', done: false },
        { id: 1, stageIdx: 2, x: stages[2].x, y: stages[2].baseY - 44 * scale, r: 16, label: '★', done: false },
        { id: 2, stageIdx: 5, x: stages[5].x, y: stages[5].baseY - 44 * scale, r: 18, label: '★', done: false },
      ];
      objectiveStep = 0;
      // Moving barrier patrolling the main rooftop deck
      barriers = [
        { x: cx - 240 * scale, y: cy + 28 * scale, h: 64 * scale, dir: 1, speed: 150 * scale, hitCd: 0 },
      ];
    } else if (worldKey === 'sub') {
      stationaryBlocks = [];
      // Chained bouncing diamond targets across the subterranean arena
      objectives = [
        { id: 0, stageIdx: 0, x: stages[0].x, y: stages[0].baseY - 44 * scale, r: 15, label: '◆', done: false },
        { id: 1, stageIdx: 3, x: stages[3].x, y: stages[3].baseY - 44 * scale, r: 15, label: '◆', done: false },
        { id: 2, stageIdx: 5, x: stages[5].x, y: stages[5].baseY - 46 * scale, r: 17, label: '◆', done: false },
        { id: 3, stageIdx: 4, x: stages[4].x, y: stages[4].baseY - 44 * scale, r: 15, label: '◆', done: false },
      ];
      objectiveStep = 0;
      barriers = [
        { x: cx - 260 * scale, y: cy + 28 * scale, h: 68 * scale, dir: 1, speed: 175 * scale, hitCd: 0 },
      ];
      // Mark upper decks as collapsing platforms in Level 3
      stages[3].collapsing = true;
      stages[4].collapsing = true;
      stages[3].collapseTimer = 0;
      stages[4].collapseTimer = 0;
    } else {
      stationaryBlocks = [];
      objectives = [];
      objectiveStep = 0;
      barriers = [
        { x: cx - 260 * scale, y: cy + 28 * scale, h: 64 * scale, dir: 1, speed: 135 * scale, hitCd: 0 },
      ];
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
  function spawnShockwave(x, y, color, maxR = 190, lineW = 3, opts = {}) {
    shockwaves.push({
      x,
      y,
      r: 16,
      maxR,
      alpha: opts.alpha ?? 0.9,
      color,
      lineW,
      isPhysical: Boolean(opts.isPhysical),
      intensity: opts.intensity ?? 1.0,
      force: opts.force ?? 520,
      hitIds: new Set(),
    });
  }

  function applyWaveImpulse(sw, body, id, isHero = false) {
    if (!sw.isPhysical || sw.hitIds.has(id)) return;
    const dx = body.x - sw.x;
    const dy = body.y - sw.y;
    const dist = Math.hypot(dx, dy);
    const band = Math.max(26, sw.maxR * 0.14);

    if (Math.abs(dist - sw.r) <= band && dist <= sw.maxR) {
      sw.hitIds.add(id);
      const proximity = Math.max(0.18, 1 - dist / sw.maxR);
      const boostMul = bassBoost ? 1.28 : 1.0;
      const impulse = sw.force * sw.intensity * proximity * boostMul;

      const nx = dist > 4 ? dx / dist : (Math.random() - 0.5) * 0.6;
      const ny = dist > 4 ? dy / dist : -1;

      body.vx += nx * impulse * 0.85;
      body.vy = Math.min(body.vy + ny * impulse * 0.72 - impulse * 0.45, -180 * proximity);

      if (isHero) {
        hero.grounded = false;
        applySquash(0.72, 1.38, -2.0, 3.0);
        hero.mood = impulse > 360 ? 'hype' : 'jump';
        hero.moodTimer = 0.48;
        screenShake = Math.max(screenShake, Math.min(12, impulse * 0.018));
        if (impulse > 260) {
          spawnReaction(impulse > 460 ? 'LAUNCH!' : 'BOOM!', body.x, body.y - 36, sw.color);
        }
      } else {
        body.squashX = 0.74;
        body.squashY = 1.34;
        body.stunned = 0.35;
      }
      spawnParticles(body.x, body.y, sw.color, isHero ? 10 : 6, 170);
    }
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

      // Expressive groove bounce on hero if grounded
      if (hero.grounded) {
        hero.grooveSide *= -1;
        hero.vy = bassBoost ? -295 : -205;
        hero.grounded = false;
        applySquash(0.78, 1.32, -1.8, 2.4);
        hero.mood = bassBoost ? 'hype' : 'groove';
        hero.moodTimer = 0.28;
        if (bassBoost && Math.random() < 0.45) {
          spawnReaction(Math.random() < 0.5 ? 'BUMP!' : '★', hero.x, hero.y - 34, theme.c);
        }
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

  // ---------- Precise Internal Beat Clock ----------
  class BeatClock {
    constructor(initialBpm = 124, beatsPerBar = 4, subdivision = 4) {
      this.bpm = initialBpm;
      this.beatsPerBar = beatsPerBar;
      this.subdivision = subdivision; // 1 = 1/4, 2 = 1/8, 3 = 1/8T, 4 = 1/16
      this.step = 0;                  // Current subdivision index inside the bar
      this.beat = 0;                  // Current beat index inside the bar (0..3)
      this.bar = 1;                   // 1-indexed bar number
      this.totalSteps = 0;
      this.beatPhase = 0;             // 0..1 progress inside quarter-note beat
      this.subPhase = 0;              // 0..1 progress inside current subdivision
      this.lastTickSec = performance.now() / 1000;
      this.accumSec = 0;
      this.listeners = { subdivision: [], beat: [], bar: [], phrase4: [] };
    }

    on(event, fn) {
      if (this.listeners[event]) this.listeners[event].push(fn);
    }

    emit(event, payload) {
      const list = this.listeners[event];
      if (!list) return;
      for (let i = 0; i < list.length; i++) list[i](payload);
    }

    getBeatDurationSec() {
      return 60 / this.bpm;
    }

    getSubDurationSec() {
      return this.getBeatDurationSec() / this.subdivision;
    }

    setBpm(nextBpm) {
      this.bpm = Math.max(90, Math.min(160, Math.round(nextBpm)));
    }

    setSubdivision(sub) {
      this.subdivision = sub;
      this.step = this.beat * this.subdivision;
      this.accumSec = 0;
    }

    tick(nowSec) {
      const dt = Math.max(0, Math.min(0.1, nowSec - this.lastTickSec));
      this.lastTickSec = nowSec;
      this.accumSec += dt;

      const subDur = this.getSubDurationSec();
      let safety = 0;
      while (this.accumSec >= subDur && safety < 4) {
        this.accumSec -= subDur;
        safety++;

        const stepsPerBar = this.beatsPerBar * this.subdivision;
        const isBeatStart = this.step % this.subdivision === 0;
        const isBarStart = this.step === 0;
        const isPhrase4Start = isBarStart && (this.bar - 1) % 4 === 0 && this.totalSteps > 0;

        const payload = {
          bar: this.bar,
          beat: this.beat + 1,
          step: this.step,
          stepsPerBar,
          subdivision: this.subdivision,
          bpm: this.bpm,
          // Map current subdivision to 16-step groove index
          grooveStep: Math.floor((this.step / stepsPerBar) * 16) % 16,
        };

        this.emit('subdivision', payload);
        if (isBeatStart) this.emit('beat', payload);
        if (isBarStart) this.emit('bar', payload);
        if (isPhrase4Start) this.emit('phrase4', payload);

        this.totalSteps++;
        this.step = (this.step + 1) % stepsPerBar;
        this.beat = Math.floor(this.step / this.subdivision);
        if (this.step === 0) this.bar++;
      }

      this.subPhase = Math.max(0, Math.min(1, this.accumSec / subDur));
      const beatAccum = (this.step % this.subdivision) * subDur + this.accumSec;
      this.beatPhase = Math.max(0, Math.min(1, beatAccum / this.getBeatDurationSec()));
    }
  }

  const beatClock = new BeatClock(bpm, 4, 4);

  // Sync HUD clock readout & LED pips on every beat
  beatClock.on('beat', ({ bar, beat }) => {
    const barStr = String(bar).padStart(2, '0');
    clockReadout.textContent = `${barStr}:${beat}`;
    beatPipEls.forEach((pip, idx) => {
      pip.classList.toggle('active', idx === beat - 1);
      pip.classList.toggle('downbeat', idx === 0);
    });
  });

  // Synchronized musical interval events
  beatClock.on('bar', ({ bar }) => {
    // Sweep spotlight & flash crown stage every bar
    if (stages[5]) {
      stages[5].pulse = 1;
      stages[5].ripple = 2;
      stages[5].rippleAge = 0;
    }
    if (bar > 1) {
      spawnShockwave(width * 0.5, height * 0.52, THEMES[themeKey].b, Math.min(width, height) * 0.42, 2);
    }
  });

  beatClock.on('phrase4', () => {
    // Alternating bass patterns in Level 2: Neon Block Party
    if (worldKey === 'rooftop') {
      patternKey = patternKey === 'four' ? 'break' : 'four';
      document.querySelectorAll('[data-pattern]').forEach((b) => {
        b.classList.toggle('active', b.dataset.pattern === patternKey);
      });
    } else if (worldKey === 'finale') {
      // Irregular tempo & enormous Bassquake shockwaves
      const tempos = [134, 146, 156];
      bpm = tempos[(tempos.indexOf(bpm) + 1) % tempos.length];
      bpmSlider.value = String(bpm);
      bpmValue.textContent = String(bpm);
      beatClock.setBpm(bpm);
      const pats = ['break', 'four', 'dub'];
      patternKey = pats[(pats.indexOf(patternKey) + 1) % pats.length];
      document.querySelectorAll('[data-pattern]').forEach((b) => {
        b.classList.toggle('active', b.dataset.pattern === patternKey);
      });
      spawnShockwave(width * 0.5, height * 0.52, THEMES[themeKey].a, Math.min(width, height) * 0.72, 6, {
        isPhysical: true,
        intensity: 1.4,
        force: 580,
        alpha: 0.95,
      });
      spawnReaction('BASSQUAKE!', width * 0.5, height * 0.3, THEMES[themeKey].c);
    }
    // Every 4-bar musical phrase: celebratory drop burst
    const t = THEMES[themeKey];
    spawnParticles(hero.x, hero.y - 10, t.c, 22, 260);
    spawnReaction('DROP!', hero.x, hero.y - 44, t.c);
    screenShake = Math.max(screenShake, 9);
  });

  beatClock.on('subdivision', ({ grooveStep, step, subdivision }) => {
    // Always trigger on the 16-step groove grid when running at 1/16,
    // or on every active subdivision for coarser/triplet feels.
    if (subdivision === 4 || step % 1 === 0) {
      stepIndex = grooveStep;
      triggerBeatStep();
    }
  });

  // ---------- Update ----------
  function update(dt) {
    if (gameState === 'paused') return;
    totalTime += dt;
    const theme = THEMES[themeKey];

    // Advance precise beat clock (anchored to Web Audio time when playing)
    const nowSec = audioPlaying && audioCtx ? audioCtx.currentTime : performance.now() / 1000;
    if (Math.abs(nowSec - beatClock.lastTickSec) > 0.5) {
      beatClock.lastTickSec = nowSec;
    }
    beatClock.tick(nowSec);
    beatPulsePhase = beatClock.beatPhase;

    // Decay energies
    kickEnergy = Math.max(0, kickEnergy - dt * 3.8);
    snareEnergy = Math.max(0, snareEnergy - dt * 4.5);
    hatEnergy = Math.max(0, hatEnergy - dt * 7.0);
    bassEnergy = Math.max(0, bassEnergy - dt * 3.1);
    screenShake = Math.max(0, screenShake - dt * 22);

    // Update floating stages (locked strictly to musical beat phase)
    const beatAngle = getMusicalBeats() * Math.PI;
    stages.forEach((st) => {
      if (st.sway) {
        st.x += Math.sin(beatAngle * 0.4 + st.phase) * st.sway * 18 * dt;
      }
      if (st.collapseTimer > 0) {
        st.collapseTimer -= dt;
        if (st.collapseTimer <= 0) {
          st.collapsed = true;
          st.respawnTimer = 2.4;
          spawnParticles(st.x, st.y, THEMES[themeKey].a, 14, 180);
        }
      }
      if (st.collapsed) {
        st.respawnTimer -= dt;
        if (st.respawnTimer <= 0) {
          st.collapsed = false;
          st.pulse = 0.9;
        }
      }
      const bob = Math.sin(beatAngle * 0.5 + st.phase) * 8;
      const recoil = st.pulse * 6;
      st.y = st.baseY + bob + recoil;
      st.pulse = Math.max(0, st.pulse - dt * 3.5);
      st.rippleAge += dt * (beatClock.bpm / 16);
    });

    // Update oversized speakers (hover in lockstep with BPM)
    speakers.forEach((sp) => {
      sp.y = sp.baseY + Math.sin(beatAngle * 0.5 + sp.phase) * 9;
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

    // Advance chargeable bass pulse while holding B / Blast button
    if (charge.active) {
      charge.level = Math.min(1, charge.level + dt / charge.maxTime);
      hero.mood = 'hype';
      hero.moodTimer = 0.15;
      // Anticipation squash while charging
      hero.squashX = 1 + charge.level * 0.24 + Math.sin(totalTime * 42) * 0.04;
      hero.squashY = 1 - charge.level * 0.22 - Math.sin(totalTime * 42) * 0.04;
      if (charge.osc && charge.gain && audioCtx) {
        const freq = 90 + charge.level * 420;
        charge.osc.frequency.setTargetAtTime(freq, audioCtx.currentTime, 0.03);
        charge.gain.gain.setTargetAtTime(0.08 + charge.level * 0.14, audioCtx.currentTime, 0.03);
      }
      if (Math.random() < 0.45 + charge.level * 0.4) {
        const ang = Math.random() * Math.PI * 2;
        const dist = 34 + (1 - charge.level) * 26;
        particles.push({
          x: hero.x + Math.cos(ang) * dist,
          y: hero.y + Math.sin(ang) * dist,
          vx: -Math.cos(ang) * 140,
          vy: -Math.sin(ang) * 140,
          life: 0.22,
          age: 0,
          size: 2.5 + charge.level * 2,
          color: charge.level >= 0.82 ? theme.c : theme.b,
        });
      }
    }

    // Update shockwaves & apply physical impulses
    for (let i = shockwaves.length - 1; i >= 0; i--) {
      const sw = shockwaves[i];
      sw.r += (sw.maxR - sw.r) * Math.min(1, dt * 6.5) + dt * 68;
      sw.alpha -= dt * (sw.isPhysical ? 1.45 : 1.8);
      if (sw.isPhysical) {
        applyWaveImpulse(sw, hero, 'hero', true);
        for (let j = 0; j < miniBots.length; j++) {
          applyWaveImpulse(sw, miniBots[j], miniBots[j].id, false);
        }
      }
      if (sw.alpha <= 0 || sw.r >= sw.maxR) shockwaves.splice(i, 1);
    }

    // Check Level 1: Bedroom Beats stationary blocks & sequential launch objectives
    if (worldKey === 'bedroom') {
      stationaryBlocks.forEach((blk) => {
        if (Math.abs(hero.x - blk.x) < blk.w * 0.5 + hero.radius && Math.abs(hero.y - blk.y) < blk.h * 0.5 + hero.radius) {
          if (hero.vy > 0 && hero.y < blk.y) {
            hero.y = blk.y - blk.h * 0.5 - hero.radius;
            hero.vy = -420;
            hero.grounded = false;
            applySquash(0.76, 1.32, -1.8, 2.5);
            spawnParticles(blk.x, blk.y - blk.h * 0.5, theme.c, 8, 130);
            playStageChime(1.2);
          } else {
            hero.vx = (hero.x < blk.x ? -1 : 1) * 180;
          }
        }
      });

      const activeObj = objectives[objectiveStep];
      if (activeObj && !activeObj.done) {
        const dist = Math.hypot(hero.x - activeObj.x, hero.y - activeObj.y);
        if (dist <= hero.radius + activeObj.r + 8) {
          activeObj.done = true;
          objectiveStep++;
          rhythmScore += 500;
          if (rhythmScoreEl) rhythmScoreEl.textContent = String(rhythmScore);
          spawnShockwave(activeObj.x, activeObj.y, theme.c, 180, 4, { isPhysical: false });
          spawnParticles(activeObj.x, activeObj.y, theme.c, 24, 240);
          playStageChime(objectiveStep >= 2 ? 2.2 : 1.75);
          spawnReaction(objectiveStep >= 2 ? 'LEVEL CLEAR! ★' : 'OBJ 1 CLEAR!', activeObj.x, activeObj.y - 36, theme.c);
        }
      }
    } else if (worldKey === 'rooftop' || worldKey === 'sub' || worldKey === 'echo' || worldKey === 'finale') {
      objectives.forEach((obj) => {
        if (obj.done) return;
        if (Math.hypot(hero.x - obj.x, hero.y - obj.y) <= hero.radius + obj.r + 8) {
          obj.done = true;
          objectiveStep++;
          rhythmScore += 400;
          if (rhythmScoreEl) rhythmScoreEl.textContent = String(rhythmScore);
          spawnShockwave(obj.x, obj.y, theme.c, 160, 3.5);
          spawnParticles(obj.x, obj.y, theme.c, 20, 220);
          const cleared = objectiveStep >= objectives.length;
          if (cleared) {
            rhythmScore += 1000;
            if (rhythmScoreEl) rhythmScoreEl.textContent = String(rhythmScore);
          }
          playStageChime(cleared ? 2.5 : 1.75);
          spawnReaction(
            cleared
              ? worldKey === 'finale'
                ? 'FINALE CLEAR! ★'
                : worldKey === 'echo'
                ? 'ECHO CLEAR! ★'
                : worldKey === 'sub'
                ? 'SUB CLEAR! ★'
                : 'ROOFTOP CLEAR! ★'
              : 'TARGET +400!',
            obj.x,
            obj.y - 36,
            theme.c
          );
        }
      });
    }

    // Update Soundwave Obstacles (Phase 09)
    if (obstaclesEnabled && worldKey !== 'bedroom') {
      const bNum = beatClock.beat + 1;
      const cx = width * 0.5;
      const halfSpan = Math.min(width * 0.42, 420);

      // Travelling sound barriers
      barriers.forEach((bar) => {
        bar.hitCd = Math.max(0, bar.hitCd - dt);
        bar.x += bar.dir * bar.speed * (bpm / 124) * dt;
        if (bar.x > cx + halfSpan) {
          bar.x = cx + halfSpan;
          bar.dir = -1;
        } else if (bar.x < cx - halfSpan) {
          bar.x = cx - halfSpan;
          bar.dir = 1;
        }
        // Playful knockback if hero hits barrier
        if (bar.hitCd <= 0 && Math.abs(hero.x - bar.x) < hero.radius + 7 && Math.abs(hero.y - bar.y) < bar.h * 0.5 + hero.radius * 0.6) {
          bar.hitCd = 0.5;
          hero.vx = bar.dir * 340;
          hero.vy = -290;
          hero.grounded = false;
          hero.mood = 'dizzy';
          hero.moodTimer = 0.42;
          applySquash(1.36, 0.68, 2.2, -3.0);
          updateSyncStreak(false);
          spawnParticles(hero.x, hero.y, theme.a, 10, 180);
          spawnReaction('ZAP!', hero.x, hero.y - 36, theme.a);
        }
      });

      // Vibrating speaker membranes (trampolines)
      membranes.forEach((m) => {
        m.bounce = Math.max(0, m.bounce - dt * 5);
        if (hero.vy >= 0 && Math.abs(hero.x - m.x) < m.w * 0.5 + hero.radius * 0.4 && Math.abs(hero.y + hero.radius - m.y) < 16) {
          m.bounce = 1;
          hero.vy = -650;
          hero.grounded = false;
          applySquash(0.68, 1.48, -2.5, 4.0);
          hero.mood = 'hype';
          hero.moodTimer = 0.45;
          spawnShockwave(m.x, m.y, theme.c, 95, 2.5);
          spawnParticles(m.x, m.y, theme.c, 12, 180);
          spawnReaction('BOING!', m.x, m.y - 26, theme.c);
          playStageChime(1.6);
        }
      });

      // Hazardous frequency zones (knock back when active on target beat)
      hazardZones.forEach((hz) => {
        const active = bNum === hz.activeBeat && beatClock.beatPhase < 0.72;
        if (active && Math.abs(hero.x - hz.x) < hz.w * 0.5 + hero.radius * 0.5 && Math.abs(hero.y - hz.y) < hz.h + hero.radius) {
          hero.vy = -340;
          hero.vx += (hero.x < hz.x ? -1 : 1) * 260;
          hero.grounded = false;
          hero.mood = 'dizzy';
          hero.moodTimer = 0.4;
          updateSyncStreak(false);
          spawnParticles(hero.x, hero.y, '#ff2e55', 10, 170);
          spawnReaction('FREQ HIT!', hero.x, hero.y - 36, '#ff2e55');
        }
      });
    }

    // Update nearby mini groove bots
    for (let i = 0; i < miniBots.length; i++) {
      const b = miniBots[i];
      b.vy += 880 * dt;
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.vx *= Math.pow(0.32, dt);
      b.squashX += (1 - b.squashX) * Math.min(1, dt * 10);
      b.squashY += (1 - b.squashY) * Math.min(1, dt * 10);
      b.stunned = Math.max(0, b.stunned - dt);

      if (b.x < -20) b.x = width + 20;
      if (b.x > width + 20) b.x = -20;

      // Land on stages
      if (b.vy >= 0) {
        for (let s = 0; s < stages.length; s++) {
          const st = stages[s];
          const topY = st.y - st.h * 0.5;
          if (Math.abs(b.x - st.x) <= st.w * 0.5 - 4 && b.y + b.r >= topY && b.y + b.r <= topY + 20) {
            b.y = topY - b.r;
            if (b.vy > 180) {
              b.squashX = 1.28;
              b.squashY = 0.72;
            }
            // Idle groove hop on kick
            b.vy = kickEnergy > 0.75 ? -160 : 0;
            break;
          }
        }
      }
      // Respawn on home stage if knocked offscreen
      if (b.y > height + 80) {
        const home = stages[b.stageIdx] || stages[1];
        b.x = home.x;
        b.y = home.y - 46;
        b.vx = 0;
        b.vy = 0;
      }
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

    // Update Hero (First-Beat Character) — Expressive aerial & trajectory physics
    const moveAccel = hero.grounded ? 1500 : 1150;
    if (keys.left) {
      hero.vx -= moveAccel * dt;
      hero.facing = -1;
    }
    if (keys.right) {
      hero.vx += moveAccel * dt;
      hero.facing = 1;
    }
    hero.vx *= hero.grounded ? Math.pow(0.08, dt) : Math.pow(0.36, dt);
    hero.vx = Math.max(-460, Math.min(460, hero.vx));

    const prevY = hero.y;
    // Variable gravity: softer near apex for hang-time, heavier when releasing jump early, fast-fall on Down/S
    let gravity = 980;
    if (!hero.grounded) {
      if (keys.down) {
        gravity = 1950;
        hero.vy = Math.max(hero.vy, 360);
      } else if (Math.abs(hero.vy) < 110) {
        gravity = 760; // Apex hang-time for crisp aerial correction
      } else if (hero.vy < 0 && !keys.jump) {
        gravity = 1520; // Short-hop cut when releasing jump early
      } else if (hero.vy > 0) {
        gravity = 1120; // Snappy descent
      }
    }
    hero.vy += gravity * dt;
    hero.x += hero.vx * dt;
    hero.y += hero.vy * dt;

    // Wrap horizontally
    if (hero.x < -30) hero.x = width + 30;
    if (hero.x > width + 30) hero.x = -30;

    // Stage collisions (one-way floating platforms, respecting collapsing decks)
    hero.grounded = false;
    if (hero.vy >= 0) {
      for (let i = 0; i < stages.length; i++) {
        const st = stages[i];
        if (st.collapsed) continue;
        const halfW = st.w * 0.5 - 6;
        const topY = st.y - st.h * 0.5;
        if (hero.x >= st.x - halfW && hero.x <= st.x + halfW) {
          if (prevY + hero.radius <= topY + 14 && hero.y + hero.radius >= topY) {
            if (st.collapsing && !st.collapseTimer) {
              st.collapseTimer = 0.55; // Brief shake before collapsing
            }
            hero.y = topY - hero.radius;
            const impact = hero.vy;
            hero.vy = 0;
            hero.grounded = true;
            hero.coyoteTimer = 0.14;
            hero.canTrick = true;
            hero.spinAngle = 0;
            hero.spinVel = 0;
            if (hero.didTrick) {
              hero.didTrick = false;
              rhythmScore += 100;
              if (rhythmScoreEl) rhythmScoreEl.textContent = String(rhythmScore);
              spawnReaction(syncStreak >= 4 ? 'SHOWSTOPPER!' : 'STYLE POSE!', hero.x, hero.y - 46, theme.c);
              spawnShockwave(hero.x, topY, theme.c, 110, 2.5);
            }
            hero.stageIndex = i;
            if (impact > 180) {
              const hard = impact > 460;
              applySquash(hard ? 1.48 : 1.32, hard ? 0.56 : 0.72, 2.2, -3.2);
              hero.mood = hard ? 'dizzy' : 'land';
              hero.moodTimer = hard ? 0.45 : 0.24;
              hero.lastLandTime = performance.now();
              st.pulse = Math.min(1, st.pulse + (hard ? 1 : 0.75));
              st.ripple = Math.max(0, Math.min(st.tiles - 1, Math.floor(((hero.x - (st.x - st.w * 0.5)) / st.w) * st.tiles)));
              st.rippleAge = 0;
              spawnParticles(hero.x, topY, theme[st.accent], hard ? 14 : 8, hard ? 210 : 150);
              if (hard) {
                spawnShockwave(hero.x, topY, theme[st.accent], 95, 2.5);
                spawnReaction(Math.random() < 0.5 ? 'WHOA!' : 'THUMP!', hero.x, hero.y - 36, theme[st.accent]);
              }
              // Musical Landing Zone timed bounce reward!
              if (isZoneHot(st) && st.zoneType !== 'beat') {
                const isBarZone = st.zoneType === 'bar';
                const bonus = isBarZone ? 3 : 1;
                syncStreak += bonus;
                if (syncStreakEl) {
                  syncStreakEl.textContent = `×${syncStreak}`;
                  syncStreakEl.style.color = theme.c;
                }
                hero.vy = isBarZone ? -670 : -520;
                hero.grounded = false;
                applySquash(0.68, 1.48, -2.5, 3.8);
                hero.mood = 'hype';
                hero.moodTimer = 0.5;
                spawnShockwave(hero.x, topY, theme.c, isBarZone ? 160 : 115, 3.5);
                spawnReaction(
                  isBarZone ? 'BAR DROP +3!' : st.zoneType === 'offbeat' ? 'OFF-BEAT!' : 'ZONE HIT!',
                  hero.x,
                  hero.y - 44,
                  theme.c
                );
                playStageChime(st.pitch * 1.25);
              }
              playStageChime(st.pitch);
            }
            break;
          }
        }
      }
    }

    // Coyote time & jump buffer
    if (hero.grounded) {
      hero.coyoteTimer = 0.14;
    } else {
      hero.coyoteTimer = Math.max(0, hero.coyoteTimer - dt);
    }
    if (keys.jump) {
      hero.jumpBuffer = 0.14;
    } else {
      hero.jumpBuffer = Math.max(0, hero.jumpBuffer - dt);
    }

    // Rescue hero if fallen below screen
    if (hero.y > height + 90) {
      const main = stages[1];
      hero.x = main.x;
      hero.y = main.y - main.h * 0.5 - 90;
      hero.vx = 0;
      hero.vy = 0;
      hero.mood = 'dizzy';
      hero.moodTimer = 0.5;
      spawnShockwave(hero.x, hero.y, theme.b, 120, 2);
      spawnReaction('OOPS!', hero.x, hero.y - 36, theme.a);
    }

    // Jump trigger (with rhythm accuracy judgment + super-bounce timing window)
    if (hero.jumpBuffer > 0 && hero.coyoteTimer > 0) {
      const superBounce = performance.now() - hero.lastLandTime < 190;
      const timing = evaluateRhythmTiming();
      const baseLift = superBounce ? -560 : -505;
      hero.vy = baseLift * timing.mul;
      hero.grounded = false;
      hero.coyoteTimer = 0;
      hero.jumpBuffer = 0;
      applySquash(timing.grade === 'perfect' ? 0.66 : 0.75, timing.grade === 'perfect' ? 1.48 : 1.32, -2.4, 3.6);
      hero.mood = timing.grade === 'miss' ? 'jump' : 'hype';
      hero.moodTimer = 0.44;
      spawnParticles(hero.x, hero.y + hero.radius, timing.color, timing.grade === 'perfect' ? 16 : 9, 200);
      if (superBounce) {
        spawnShockwave(hero.x, hero.y + hero.radius, theme.c, 115, 3);
        spawnReaction('SUPER!', hero.x, hero.y - 40, theme.c);
      } else {
        spawnReaction(timing.label, hero.x, hero.y - 40, timing.color);
      }
      playKick(timing.grade === 'perfect' ? 1.05 : timing.grade === 'good' ? 0.8 : 0.5);
    }

    // Mid-air mood
    if (hero.moodTimer > 0) {
      hero.moodTimer -= dt;
    } else if (!hero.grounded) {
      hero.mood = hero.vy < -60 ? 'jump' : 'fall';
    } else {
      hero.mood = Math.abs(hero.vx) > 60 ? 'groove' : 'groove';
    }

    // Spring-damper squash & stretch (organic wobble!)
    const stiffness = 210;
    const damping = 13;
    hero.sxVel += ((1 - hero.squashX) * stiffness - hero.sxVel * damping) * dt;
    hero.syVel += ((1 - hero.squashY) * stiffness - hero.syVel * damping) * dt;
    hero.squashX = Math.max(0.55, Math.min(1.6, hero.squashX + hero.sxVel * dt));
    hero.squashY = Math.max(0.5, Math.min(1.6, hero.squashY + hero.syVel * dt));

    // Tilt / lean into motion & groove
    const targetTilt = hero.grounded
      ? (hero.vx / 420) * 0.24 + Math.sin(totalTime * 6.5) * 0.06 * hero.grooveSide
      : (hero.vx / 420) * 0.34;
    hero.tilt += (targetTilt - hero.tilt) * Math.min(1, dt * 12);

    // Spin animation decay
    if (hero.spinVel > 0.1) {
      hero.spinAngle += hero.spinVel * dt;
      hero.spinVel *= Math.pow(0.18, dt);
    } else {
      hero.spinAngle = 0;
      hero.spinVel = 0;
    }

    // Running foot phase & arm wave
    hero.stepPhase += (Math.abs(hero.vx) * 0.045 + (hero.grounded ? 0.5 : 1.5)) * dt * 6;
    hero.armWave = Math.sin(totalTime * 8.5 + (kickEnergy * 1.6)) * 0.45 + (hero.grounded ? 0 : -0.75);

    // Blinking
    hero.blinkTimer -= dt;
    if (hero.blinkTimer <= 0) {
      hero.eyeBlink = 0.13;
      hero.blinkTimer = 1.8 + Math.random() * 2.8;
    }
    if (hero.eyeBlink > 0) hero.eyeBlink -= dt;

    // Scarf / accessory trail
    hero.scarf.unshift({ x: hero.x - hero.facing * 8, y: hero.y + 8 });
    if (hero.scarf.length > 7) hero.scarf.pop();
    for (let i = 1; i < hero.scarf.length; i++) {
      hero.scarf[i].x += (hero.scarf[i - 1].x - hero.scarf[i].x - hero.facing * 4) * Math.min(1, dt * 18);
      hero.scarf[i].y += (hero.scarf[i - 1].y - hero.scarf[i].y + 1.8) * Math.min(1, dt * 18);
    }

    // Update reaction pops
    for (let i = reactionPops.length - 1; i >= 0; i--) {
      const rp = reactionPops[i];
      rp.age += dt;
      rp.y += rp.vy * dt;
      rp.vy *= Math.pow(0.25, dt);
      rp.scale += (1 - rp.scale) * Math.min(1, dt * 14);
      if (rp.age >= rp.life) reactionPops.splice(i, 1);
    }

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

    // Horizontal perspective lines moving strictly per beat
    const lines = 9;
    const scroll = beatClock.beatPhase;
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

    // Outer dashed spinning vinyl ring (1 full rotation every 8 beats)
    const musicalBeats = getMusicalBeats();
    ctx.save();
    ctx.rotate((musicalBeats / 8) * Math.PI * 2);
    ctx.strokeStyle = hexToRgba(theme.b, 0.2 + kickEnergy * 0.22);
    ctx.lineWidth = 2;
    ctx.setLineDash([18, 22, 6, 22]);
    ctx.beginPath();
    ctx.arc(0, 0, baseR + kickEnergy * 16, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // Inner counter-rotating ring (1 full rotation every 4 beats / 1 bar)
    ctx.save();
    ctx.rotate(-(musicalBeats / 4) * Math.PI * 2);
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
    if (st.collapsed) return;
    const hw = st.w * 0.5;
    const hh = st.h * 0.5;
    const accentColor = theme[st.accent];
    const hot = isZoneHot(st);

    ctx.save();
    ctx.translate(st.x, st.y);

    // Under-stage glowing hover ring (flares when musical zone is HOT)
    const hoverGlow = ctx.createRadialGradient(0, hh + 6, 6, 0, hh + 12, hw * 0.92);
    hoverGlow.addColorStop(0, hexToRgba(accentColor, (hot ? 0.58 : 0.25) + st.pulse * 0.35));
    hoverGlow.addColorStop(1, 'transparent');
    ctx.fillStyle = hoverGlow;
    ctx.beginPath();
    ctx.ellipse(0, hh + 10, hw * 0.85, hot ? 20 : 14, 0, 0, Math.PI * 2);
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
    ctx.fillStyle = hot ? hexToRgba(accentColor, 0.28) : theme.stageTop;
    ctx.fill();
    ctx.lineWidth = hot ? 3 : 2;
    ctx.strokeStyle = hot ? '#ffffff' : accentColor;
    ctx.shadowColor = accentColor;
    ctx.shadowBlur = (hot ? 22 : 10) + st.pulse * 18;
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
      const ambient = (hot ? 0.45 : 0.16) + 0.15 * Math.sin(totalTime * 4 + i * 0.6 + st.phase);
      const glow = Math.min(1, ambient + st.pulse * 0.45 + waveHit * 0.85);

      ctx.fillStyle = hexToRgba(accentColor, glow);
      roundRect(ctx, tx, tileY, tileW, tileH, 3);
      ctx.fill();
    }

    // Musical zone interval badge
    if (st.zoneLabel) {
      ctx.font = '800 9px "Segoe UI", system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = hot ? '#ffffff' : hexToRgba(accentColor, 0.72);
      ctx.fillText(st.zoneLabel, 0, hh + 9);
    }

    ctx.restore();
  }

  function drawHero(theme) {
    // Diegetic Beat-Sync Ring (contracts toward hero as next beat approaches)
    const ringR = hero.radius + 8 + (1 - beatClock.beatPhase) * 18;
    const onBeatNow = isOnBeat(0.2);
    ctx.save();
    ctx.beginPath();
    ctx.arc(hero.x, hero.y, ringR, 0, Math.PI * 2);
    ctx.strokeStyle = hexToRgba(onBeatNow ? theme.c : theme.b, onBeatNow ? 0.65 : 0.22);
    ctx.lineWidth = onBeatNow ? 2.5 : 1.5;
    ctx.stroke();
    ctx.restore();

    // Charge Arc Gauge around hero while charging
    if (charge.active && charge.level > 0.01) {
      const gaugeR = hero.radius + 14;
      const sweet = charge.level >= 0.82;
      ctx.save();
      ctx.beginPath();
      ctx.arc(hero.x, hero.y, gaugeR, -Math.PI * 0.5, -Math.PI * 0.5 + charge.level * Math.PI * 2);
      ctx.strokeStyle = sweet ? theme.c : theme.a;
      ctx.lineWidth = sweet ? 5 : 3.5;
      ctx.lineCap = 'round';
      ctx.shadowColor = sweet ? theme.c : theme.a;
      ctx.shadowBlur = sweet ? 18 : 10;
      ctx.stroke();
      ctx.restore();
    }

    // Landing reticle projected onto the floating stage directly below hero
    if (!hero.grounded) {
      let bestStage = null;
      let bestDist = Infinity;
      for (let i = 0; i < stages.length; i++) {
        const st = stages[i];
        const topY = st.y - st.h * 0.5;
        if (topY > hero.y && Math.abs(hero.x - st.x) <= st.w * 0.5 - 4) {
          const d = topY - hero.y;
          if (d < bestDist) {
            bestDist = d;
            bestStage = topY;
          }
        }
      }
      if (bestStage !== null) {
        const scale = Math.max(0.35, 1 - bestDist / 420);
        ctx.save();
        ctx.fillStyle = hexToRgba(theme.b, 0.38 * scale);
        ctx.beginPath();
        ctx.ellipse(hero.x, bestStage + 1, hero.radius * (0.95 * scale + 0.25), 4.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    // Dotted trajectory preview arc while charging a pulse
    if (charge.active && charge.level > 0.05) {
      const aimX = keys.left ? -1 : keys.right ? 1 : hero.facing;
      const vx0 = aimX * (180 + charge.level * 260) + hero.vx * 0.35;
      const vy0 = -(380 + charge.level * 280);
      ctx.save();
      for (let i = 1; i <= 10; i++) {
        const t = i * 0.065;
        const px = hero.x + vx0 * t;
        const py = hero.y + vy0 * t + 0.5 * 980 * t * t;
        const a = (1 - i / 11) * 0.72;
        ctx.fillStyle = hexToRgba(charge.level >= 0.82 ? theme.c : theme.b, a);
        ctx.beginPath();
        ctx.arc(px, py, 3.2 - i * 0.18, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // Motion trail
    for (let i = hero.trail.length - 1; i >= 0; i--) {
      const pt = hero.trail[i];
      const frac = 1 - i / hero.trail.length;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, hero.radius * frac * 0.78, 0, Math.PI * 2);
      ctx.fillStyle = hexToRgba(costumeKey === 'disco' ? theme.c : theme.b, frac * 0.2);
      ctx.fill();
    }

    // Flowing neon scarf / streamer (for DJ & Raver)
    if (hero.scarf.length > 1 && (costumeKey === 'dj' || costumeKey === 'raver')) {
      ctx.save();
      ctx.strokeStyle = costumeKey === 'dj' ? theme.a : theme.c;
      ctx.lineWidth = 7;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.shadowColor = ctx.strokeStyle;
      ctx.shadowBlur = 10;
      ctx.beginPath();
      hero.scarf.forEach((pt, idx) => {
        if (idx === 0) ctx.moveTo(pt.x, pt.y);
        else ctx.lineTo(pt.x, pt.y);
      });
      ctx.stroke();
      ctx.restore();
    }

    ctx.save();
    ctx.translate(hero.x, hero.y);
    ctx.rotate(hero.tilt + hero.spinAngle);
    ctx.scale(hero.squashX, hero.squashY);

    const r = hero.radius;
    const isMoving = Math.abs(hero.vx) > 45;

    // --- Bouncy Sneakers / Feet ---
    const shoeColor = costumeKey === 'disco' ? '#ffd166' : costumeKey === 'raver' ? theme.b : theme.a;
    const footLiftL = hero.grounded ? (isMoving ? Math.max(0, Math.sin(hero.stepPhase)) * 5 : 0) : 5;
    const footLiftR = hero.grounded ? (isMoving ? Math.max(0, -Math.sin(hero.stepPhase)) * 5 : 0) : 2;
    ctx.fillStyle = shoeColor;
    ctx.strokeStyle = '#090512';
    ctx.lineWidth = 2;
    // Left shoe
    roundRect(ctx, -13, r - 6 - footLiftL, 11, 8, 4);
    ctx.fill();
    ctx.stroke();
    // Right shoe
    roundRect(ctx, 2, r - 6 - footLiftR, 11, 8, 4);
    ctx.fill();
    ctx.stroke();

    // --- Waving Arms / Mittens ---
    const armAngleL = -0.6 + hero.armWave;
    const armAngleR = 0.6 - hero.armWave;
    const drawArm = (side, angle) => {
      ctx.save();
      ctx.translate(side * (r - 2), 2);
      ctx.rotate(angle);
      ctx.strokeStyle = '#130924';
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(side * 9, 4);
      ctx.stroke();
      ctx.fillStyle = theme.c;
      ctx.beginPath();
      ctx.arc(side * 10, 4, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };
    drawArm(-1, armAngleL);
    drawArm(1, armAngleR);

    // --- Disco Afro Halo (behind body) ---
    if (costumeKey === 'disco') {
      ctx.save();
      ctx.fillStyle = '#2d124d';
      ctx.shadowColor = theme.c;
      ctx.shadowBlur = 14 + kickEnergy * 10;
      for (let i = 0; i < 9; i++) {
        const a = Math.PI * 0.92 + (i / 8) * Math.PI * 1.16;
        const bx = Math.cos(a) * (r + 5);
        const by = Math.sin(a) * (r + 5) - 4;
        ctx.beginPath();
        ctx.arc(bx, by, 10, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // --- Outer glow aura & Body ---
    ctx.shadowColor = costumeKey === 'boombox' ? theme.c : theme.b;
    ctx.shadowBlur = 18 + kickEnergy * 16;

    const orbGrad = ctx.createRadialGradient(-6, -7, 3, 0, 0, r);
    orbGrad.addColorStop(0, '#ffffff');
    if (costumeKey === 'dj') {
      orbGrad.addColorStop(0.38, theme.b);
      orbGrad.addColorStop(1, theme.a);
    } else if (costumeKey === 'raver') {
      orbGrad.addColorStop(0.38, theme.c);
      orbGrad.addColorStop(1, theme.d);
    } else if (costumeKey === 'boombox') {
      orbGrad.addColorStop(0.38, '#ffb703');
      orbGrad.addColorStop(1, '#fb5607');
    } else {
      orbGrad.addColorStop(0.38, '#ffe066');
      orbGrad.addColorStop(1, theme.a);
    }
    ctx.fillStyle = orbGrad;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;

    // Subtle body rim
    ctx.lineWidth = 2;
    ctx.strokeStyle = 'rgba(255,255,255,0.4)';
    ctx.stroke();

    // --- Costume Headgear ---
    if (costumeKey === 'dj') {
      // Oversized studio headphones
      ctx.strokeStyle = '#120824';
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.arc(0, -1, r * 0.98, Math.PI * 1.06, Math.PI * 1.94);
      ctx.stroke();
      ctx.fillStyle = theme.c;
      roundRect(ctx, -r - 5, -7, 8, 15, 4);
      ctx.fill();
      roundRect(ctx, r - 3, -7, 8, 15, 4);
      ctx.fill();
      // Tilted snapback cap
      ctx.fillStyle = '#180c30';
      ctx.beginPath();
      ctx.arc(0, -7, r * 0.78, Math.PI, 0);
      ctx.fill();
      ctx.fillStyle = theme.a;
      ctx.fillRect(hero.facing > 0 ? -4 : -r * 0.95, -9, r * 1.0, 4.5);
    } else if (costumeKey === 'raver') {
      // Twin neon antenna pigtails
      const sway = Math.sin(totalTime * 10) * 5 - hero.vx * 0.025;
      [-1, 1].forEach((side) => {
        ctx.strokeStyle = theme.c;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(side * 9, -r + 3);
        ctx.quadraticCurveTo(side * 16 + sway, -r - 12, side * 19 + sway, -r - 18);
        ctx.stroke();
        ctx.fillStyle = theme.a;
        ctx.beginPath();
        ctx.arc(side * 19 + sway, -r - 18, 4, 0, Math.PI * 2);
        ctx.fill();
      });
    } else if (costumeKey === 'boombox') {
      // Retro cassette headband
      roundRect(ctx, -r * 0.85, -r + 1, r * 1.7, 9, 4);
      ctx.fillStyle = '#161124';
      ctx.fill();
      ctx.strokeStyle = theme.c;
      ctx.lineWidth = 1.5;
      ctx.stroke();
      // Spinning reels
      const spin = totalTime * 7;
      [-7, 7].forEach((rx) => {
        ctx.fillStyle = '#ffd166';
        ctx.beginPath();
        ctx.arc(rx, -r + 5.5, 2.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#161124';
        ctx.beginPath();
        ctx.moveTo(rx + Math.cos(spin) * 2.5, -r + 5.5 + Math.sin(spin) * 2.5);
        ctx.lineTo(rx - Math.cos(spin) * 2.5, -r + 5.5 - Math.sin(spin) * 2.5);
        ctx.stroke();
      });
    }

    // --- Expressive Face ---
    const fx = hero.facing * 3.5;
    if (costumeKey === 'raver') {
      // Glowing LED visor shades
      roundRect(ctx, fx - 14, -7, 28, 10, 4);
      ctx.fillStyle = '#090512';
      ctx.fill();
      ctx.strokeStyle = theme.b;
      ctx.lineWidth = 1.5;
      ctx.stroke();
      // Mini EQ bars inside visor
      for (let i = 0; i < 5; i++) {
        const bh = 2 + Math.abs(Math.sin(totalTime * 12 + i * 1.2)) * (5 + kickEnergy * 2);
        ctx.fillStyle = i % 2 === 0 ? theme.c : theme.a;
        ctx.fillRect(fx - 10 + i * 4.5, 2 - bh, 3, bh);
      }
    } else if (costumeKey === 'disco') {
      // Star shades
      ctx.fillStyle = theme.c;
      ctx.font = '900 13px "Segoe UI", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('★', fx - 6.5, -1);
      ctx.fillText('★', fx + 6.5, -1);
    } else if (hero.eyeBlink > 0) {
      // Blinking happy arcs
      ctx.strokeStyle = '#090512';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(fx - 8, -1);
      ctx.lineTo(fx - 2, -1);
      ctx.moveTo(fx + 2, -1);
      ctx.lineTo(fx + 8, -1);
      ctx.stroke();
    } else if (hero.mood === 'hype') {
      // Sparkle star eyes
      ctx.fillStyle = '#090512';
      ctx.font = '900 12px "Segoe UI", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('✦', fx - 6, -2);
      ctx.fillText('✦', fx + 6, -2);
    } else if (hero.mood === 'dizzy') {
      // Squiggly / X eyes on hard landing
      ctx.strokeStyle = '#090512';
      ctx.lineWidth = 2.2;
      [-5.5, 5.5].forEach((ex) => {
        ctx.beginPath();
        ctx.moveTo(fx + ex - 3, -4);
        ctx.lineTo(fx + ex + 3, 2);
        ctx.moveTo(fx + ex + 3, -4);
        ctx.lineTo(fx + ex - 3, 2);
        ctx.stroke();
      });
    } else {
      // Normal expressive glossy eyes
      const eyeH = hero.mood === 'jump' || hero.mood === 'fall' ? 5.2 : 4.2;
      ctx.fillStyle = '#090512';
      ctx.beginPath();
      ctx.ellipse(fx - 5.5, -2, 3.2, eyeH, 0, 0, Math.PI * 2);
      ctx.ellipse(fx + 5.5, -2, 3.2, eyeH, 0, 0, Math.PI * 2);
      ctx.fill();
      // Eye shines
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(fx - 6.5, -3.5, 1.3, 0, Math.PI * 2);
      ctx.arc(fx + 4.5, -3.5, 1.3, 0, Math.PI * 2);
      ctx.fill();
    }

    // Mouth based on mood
    ctx.strokeStyle = '#090512';
    ctx.fillStyle = '#090512';
    ctx.lineWidth = 2;
    if (hero.mood === 'hype' || hero.mood === 'jump') {
      ctx.beginPath();
      ctx.arc(fx, 6, 4.5, 0, Math.PI);
      ctx.fill();
    } else if (hero.mood === 'fall') {
      ctx.beginPath();
      ctx.ellipse(fx, 7, 3, 4.2, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (hero.mood === 'dizzy') {
      ctx.beginPath();
      ctx.moveTo(fx - 5, 7);
      ctx.quadraticCurveTo(fx - 2, 4, fx, 7);
      ctx.quadraticCurveTo(fx + 2, 10, fx + 5, 7);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.arc(fx, 5, 4, 0.15 * Math.PI, 0.85 * Math.PI);
      ctx.stroke();
    }

    // Boombox bowtie
    if (costumeKey === 'boombox') {
      ctx.fillStyle = theme.a;
      ctx.beginPath();
      ctx.moveTo(0, r - 6);
      ctx.lineTo(-7, r - 10);
      ctx.lineTo(-7, r - 2);
      ctx.closePath();
      ctx.moveTo(0, r - 6);
      ctx.lineTo(7, r - 10);
      ctx.lineTo(7, r - 2);
      ctx.closePath();
      ctx.fill();
    }

    ctx.restore();
  }

  function drawReactionPops() {
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    reactionPops.forEach((rp) => {
      const a = 1 - rp.age / rp.life;
      ctx.save();
      ctx.translate(rp.x, rp.y);
      ctx.scale(rp.scale, rp.scale);
      ctx.font = '900 15px "Segoe UI", system-ui, sans-serif';
      ctx.fillStyle = hexToRgba(rp.color, a);
      ctx.shadowColor = rp.color;
      ctx.shadowBlur = 10;
      ctx.fillText(rp.text, 0, 0);
      ctx.restore();
    });
    ctx.restore();
  }

  function drawShockwaves() {
    ctx.save();
    shockwaves.forEach((sw) => {
      const a = Math.max(0, sw.alpha);
      ctx.beginPath();
      ctx.arc(sw.x, sw.y, sw.r, 0, Math.PI * 2);
      ctx.strokeStyle = hexToRgba(sw.color, a);
      ctx.lineWidth = sw.isPhysical ? sw.lineW + 1.5 : sw.lineW;
      if (sw.isPhysical) {
        ctx.shadowColor = sw.color;
        ctx.shadowBlur = 16;
      }
      ctx.stroke();

      // Secondary inner echo ring for physical bass shockwaves
      if (sw.isPhysical && sw.r > 28) {
        ctx.shadowBlur = 0;
        ctx.beginPath();
        ctx.arc(sw.x, sw.y, sw.r - 12, 0, Math.PI * 2);
        ctx.strokeStyle = hexToRgba('#ffffff', a * 0.45);
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }
    });
    ctx.restore();
  }

  function drawBedroomObjectives(theme) {
    if (worldKey !== 'bedroom' && worldKey !== 'rooftop' && worldKey !== 'sub' && worldKey !== 'echo' && worldKey !== 'finale') return;
    // Stationary vinyl-crate blocks
    stationaryBlocks.forEach((blk) => {
      ctx.save();
      ctx.translate(blk.x, blk.y);
      roundRect(ctx, -blk.w * 0.5, -blk.h * 0.5, blk.w, blk.h, 6);
      ctx.fillStyle = '#24143a';
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = theme.b;
      ctx.stroke();
      ctx.font = '800 9px "Segoe UI", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = theme.c;
      ctx.fillText(blk.label, 0, 1);
      ctx.restore();
    });

    // Sequential Launch Objective beacons (Bedroom) or Simultaneous Stars (Rooftop)
    objectives.forEach((obj, idx) => {
      if (obj.done) return;
      const isCurrent = worldKey === 'rooftop' || worldKey === 'sub' || worldKey === 'echo' || worldKey === 'finale' || idx === objectiveStep;
      const pulse = Math.sin(totalTime * 6) * 4;
      ctx.save();
      ctx.translate(obj.x, obj.y + Math.sin(totalTime * 3 + idx) * 5);
      if (isCurrent) {
        ctx.beginPath();
        ctx.arc(0, 0, obj.r + 8 + pulse, 0, Math.PI * 2);
        ctx.strokeStyle = hexToRgba(theme.c, 0.75);
        ctx.lineWidth = 2.5;
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.arc(0, 0, obj.r, 0, Math.PI * 2);
      ctx.fillStyle = isCurrent ? theme.c : 'rgba(255,255,255,0.18)';
      ctx.shadowColor = isCurrent ? theme.c : 'transparent';
      ctx.shadowBlur = isCurrent ? 18 : 0;
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.font = '900 13px "Segoe UI", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = isCurrent ? '#090512' : '#ffffff';
      ctx.fillText(obj.label, 0, 1);
      ctx.restore();
    });

    // Subtle clear badge when both objectives are hit
    if (objectiveStep >= objectives.length && objectives.length > 0) {
      ctx.save();
      ctx.font = '900 14px "Segoe UI", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = theme.c;
      ctx.shadowColor = theme.c;
      ctx.shadowBlur = 14;
      ctx.fillText('★ BEDROOM BEATS CLEAR! CLICK WORLD TO REPLAY ★', width * 0.5, 92);
      ctx.restore();
    }
  }

  function drawObstacles(theme) {
    if (!obstaclesEnabled || worldKey === 'bedroom') return;
    const bNum = beatClock.beat + 1;

    // 1. Vibrating Speaker Membranes
    membranes.forEach((m) => {
      const vib = Math.sin(totalTime * 42) * (2.5 + kickEnergy * 3.5 + m.bounce * 8);
      ctx.save();
      ctx.translate(m.x, m.y);
      ctx.strokeStyle = theme.c;
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      ctx.shadowColor = theme.c;
      ctx.shadowBlur = 12 + m.bounce * 16;
      ctx.beginPath();
      ctx.moveTo(-m.w * 0.5, 0);
      ctx.quadraticCurveTo(0, vib, m.w * 0.5, 0);
      ctx.stroke();
      // Anchor caps
      ctx.shadowBlur = 0;
      ctx.fillStyle = '#180c30';
      ctx.beginPath();
      ctx.arc(-m.w * 0.5, 0, 5, 0, Math.PI * 2);
      ctx.arc(m.w * 0.5, 0, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });

    // 2. Hazardous Frequency Zones
    hazardZones.forEach((hz) => {
      const active = bNum === hz.activeBeat && beatClock.beatPhase < 0.72;
      const telegraph = bNum === hz.activeBeat - 1 || (hz.activeBeat === 1 && bNum === 4);
      ctx.save();
      ctx.translate(hz.x, hz.y);
      if (active) {
        ctx.fillStyle = 'rgba(255, 46, 85, 0.35)';
        ctx.strokeStyle = '#ff2e55';
        ctx.lineWidth = 2.5;
        ctx.shadowColor = '#ff2e55';
        ctx.shadowBlur = 18;
        roundRect(ctx, -hz.w * 0.5, -hz.h * 0.5, hz.w, hz.h, 6);
        ctx.fill();
        ctx.stroke();
      } else {
        ctx.setLineDash([6, 6]);
        ctx.strokeStyle = telegraph ? 'rgba(255, 183, 3, 0.7)' : 'rgba(255, 46, 85, 0.25)';
        ctx.lineWidth = 1.5;
        roundRect(ctx, -hz.w * 0.5, -hz.h * 0.5, hz.w, hz.h, 6);
        ctx.stroke();
      }
      ctx.restore();
    });

    // 3. Travelling Sound Barriers
    barriers.forEach((bar) => {
      ctx.save();
      ctx.translate(bar.x, bar.y);
      ctx.strokeStyle = theme.a;
      ctx.lineWidth = 3;
      ctx.shadowColor = theme.a;
      ctx.shadowBlur = 14 + kickEnergy * 8;
      ctx.beginPath();
      const segs = 10;
      for (let i = 0; i <= segs; i++) {
        const y = -bar.h * 0.5 + (i / segs) * bar.h;
        const x = Math.sin(totalTime * 18 + i * 1.1) * 5;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      // Emitter caps
      ctx.shadowBlur = 0;
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(0, -bar.h * 0.5, 4, 0, Math.PI * 2);
      ctx.arc(0, bar.h * 0.5, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });
  }

  function drawMiniBots(theme) {
    miniBots.forEach((b) => {
      const c = theme[b.accent];
      ctx.save();
      ctx.translate(b.x, b.y);
      ctx.scale(b.squashX, b.squashY);
      ctx.shadowColor = c;
      ctx.shadowBlur = 10;
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.arc(0, 0, b.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
      // Cute eyes
      ctx.fillStyle = '#090512';
      ctx.beginPath();
      ctx.arc(-3.5, -1, 1.8, 0, Math.PI * 2);
      ctx.arc(3.5, -1, 1.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });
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

  function drawCrowd(theme) {
    const count = Math.max(18, Math.floor(width / 46));
    const hype = Math.min(1, syncStreak / 6 + (bassBoost ? 0.35 : 0) + kickEnergy * 0.45);
    const baseY = height - 4;

    ctx.save();
    for (let i = 0; i < count; i++) {
      const px = ((i + 0.5) / count) * width;
      const seed = i * 1.73;
      const jump = Math.abs(Math.sin(getMusicalBeats() * Math.PI + seed)) * (6 + hype * 22);
      const y = baseY - jump;

      // Head & shoulders silhouette
      ctx.fillStyle = 'rgba(10, 5, 22, 0.88)';
      ctx.beginPath();
      ctx.arc(px, y - 28, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(px, y - 2, 20, 22, 0, Math.PI, 0);
      ctx.fill();

      // Hands / neon glowsticks raised when hyped!
      if (hype > 0.25 || i % 3 === 0) {
        const wave = Math.sin(totalTime * 9 + seed) * (8 + hype * 10);
        ctx.strokeStyle = i % 2 === 0 ? hexToRgba(theme.a, 0.35 + hype * 0.55) : hexToRgba(theme.b, 0.35 + hype * 0.55);
        ctx.lineWidth = 3;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(px + 12, y - 16);
        ctx.lineTo(px + 16 + wave * 0.5, y - 42 - hype * 14);
        ctx.stroke();
      }
    }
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
    drawBedroomObjectives(theme);
    drawObstacles(theme);
    drawMiniBots(theme);
    drawHero(theme);
    drawParticles();
    drawCrowd(theme);
    drawReactionPops();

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

  function startCharge() {
    if (charge.active) return;
    charge.active = true;
    charge.level = 0.05;
    if (audioPlaying && audioCtx) {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(95, audioCtx.currentTime);
      gain.gain.setValueAtTime(0.05, audioCtx.currentTime);
      const lp = audioCtx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 900;
      osc.connect(lp);
      lp.connect(gain);
      gain.connect(boostFilter);
      osc.start();
      charge.osc = osc;
      charge.gain = gain;
    }
  }

  function releaseCharge() {
    if (!charge.active) return;
    const lvl = charge.level;
    charge.active = false;
    charge.level = 0;

    if (charge.osc) {
      try {
        charge.osc.stop();
        charge.osc.disconnect();
      } catch (_) {}
      charge.osc = null;
      charge.gain = null;
    }

    const theme = THEMES[themeKey];
    const timing = evaluateRhythmTiming();
    const overdrive = lvl >= 0.82 && timing.grade === 'perfect';

    const radius = Math.min(width, height) * (0.28 + lvl * 0.52) * timing.mul;
    const force = (340 + lvl * 540) * timing.mul;
    const intensity = (0.72 + lvl * 1.1) * timing.mul + (overdrive ? 0.35 : 0);
    const color = overdrive ? theme.c : timing.color;

    // Delayed reflected echo pulse in Level 4: Echo Chamber
    if (worldKey === 'finale') {
      stationaryBlocks = [];
      objectives = [
        { id: 0, stageIdx: 0, x: stages[0].x, y: stages[0].baseY - 44 * scale, r: 15, label: '⚡', done: false },
        { id: 1, stageIdx: 2, x: stages[2].x, y: stages[2].baseY - 44 * scale, r: 15, label: '⚡', done: false },
        { id: 2, stageIdx: 3, x: stages[3].x, y: stages[3].baseY - 44 * scale, r: 15, label: '⚡', done: false },
        { id: 3, stageIdx: 4, x: stages[4].x, y: stages[4].baseY - 44 * scale, r: 15, label: '⚡', done: false },
        { id: 4, stageIdx: 5, x: stages[5].x, y: stages[5].baseY - 46 * scale, r: 17, label: '⚡', done: false },
      ];
      objectiveStep = 0;
      stages[3].collapsing = true;
      stages[4].collapsing = true;
      stages[5].collapsing = true;
      stages[0].sway = 1;
      stages[2].sway = -1;
      barriers = [
        { x: cx - 260 * scale, y: cy + 28 * scale, h: 72 * scale, dir: 1, speed: 190 * scale, hitCd: 0 },
      ];
    } else if (worldKey === 'echo') {
      const mirrorX = width - hero.x;
      const mirrorY = hero.y;
      setTimeout(() => {
        spawnShockwave(mirrorX, mirrorY, theme.b, radius * 0.82, 3, {
          isPhysical: true,
          intensity: intensity * 0.85,
          force: force * 0.78,
          alpha: 0.85,
        });
        spawnParticles(mirrorX, mirrorY, theme.b, 12, 160);
      }, 420);
    }

    spawnShockwave(hero.x, hero.y, color, radius, 3 + lvl * 4, {
      isPhysical: true,
      intensity,
      force,
      alpha: 0.96,
    });
    spawnParticles(hero.x, hero.y, color, Math.round(12 + lvl * 24), 190 + lvl * 180);
    screenShake = Math.max(screenShake, (4 + lvl * 12) * timing.mul);
    applySquash(0.68, 1.44, -2.5, 3.8);

    const label = overdrive ? 'OVERDRIVE!' : timing.label;
    spawnReaction(label, hero.x, hero.y - 44, color);
    playKick(0.85 + lvl * 0.75);
  }

  window.addEventListener('keydown', (e) => {
    if (e.code === 'ArrowLeft' || e.code === 'KeyA') keys.left = true;
    if (e.code === 'ArrowRight' || e.code === 'KeyD') keys.right = true;
    if (e.code === 'ArrowDown' || e.code === 'KeyS') keys.down = true;
    if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') {
      e.preventDefault();
      // Mid-air rhythmic spin trick!
      if (!hero.grounded && hero.canTrick && !e.repeat) {
        hero.canTrick = false;
        hero.didTrick = true;
        hero.spinVel = Math.PI * 6;
        hero.vy = Math.min(hero.vy, -190);
        hero.mood = 'hype';
        hero.moodTimer = 0.45;
        rhythmScore += 50;
        if (rhythmScoreEl) rhythmScoreEl.textContent = String(rhythmScore);
        spawnParticles(hero.x, hero.y, THEMES[themeKey].c, 12, 170);
        spawnReaction('SPIN!', hero.x, hero.y - 38, THEMES[themeKey].b);
        playStageChime(2.1);
      }
      keys.jump = true;
    }
    if (e.code === 'KeyB' && !e.repeat) {
      startCharge();
    }
  });

  window.addEventListener('keyup', (e) => {
    if (e.code === 'ArrowLeft' || e.code === 'KeyA') keys.left = false;
    if (e.code === 'ArrowRight' || e.code === 'KeyD') keys.right = false;
    if (e.code === 'ArrowDown' || e.code === 'KeyS') keys.down = false;
    if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') keys.jump = false;
    if (e.code === 'KeyB') {
      releaseCharge();
    }
  });

  if (blastBtn) {
    blastBtn.addEventListener('pointerdown', startCharge);
    blastBtn.addEventListener('pointerup', releaseCharge);
    blastBtn.addEventListener('pointerleave', releaseCharge);
  }

  if (obstaclesBtn) {
    obstaclesBtn.addEventListener('click', () => {
      obstaclesEnabled = !obstaclesEnabled;
      obstaclesBtn.classList.toggle('active', obstaclesEnabled);
    });
  }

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
        spawnShockwave(sp.x, sp.y, theme.a, 340, 4.5, { isPhysical: true, intensity: 1.25, force: 600 });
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
        spawnShockwave(px, py, theme[st.accent], 260, 3.5, { isPhysical: true, intensity: 1.0, force: 480 });
        spawnParticles(px, py, theme[st.accent], 14, 190);
        playStageChime(st.pitch);
        return;
      }
    }

    // Anywhere else: drop a physical bass shockwave bomb
    spawnShockwave(px, py, theme.b, 280, 3.5, { isPhysical: true, intensity: 1.1, force: 520 });
    spawnParticles(px, py, theme.a, 12, 170);
    playKick(0.85);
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
    beatClock.setBpm(bpm);
  });

  // Tap Tempo (average of last 4 taps)
  let tapTimes = [];
  tapTempoBtn.addEventListener('click', () => {
    const now = performance.now();
    if (tapTimes.length > 0 && now - tapTimes[tapTimes.length - 1] > 2000) {
      tapTimes = [];
    }
    tapTimes.push(now);
    if (tapTimes.length > 5) tapTimes.shift();
    if (tapTimes.length >= 2) {
      let sum = 0;
      for (let i = 1; i < tapTimes.length; i++) {
        sum += tapTimes[i] - tapTimes[i - 1];
      }
      const avgMs = sum / (tapTimes.length - 1);
      const nextBpm = Math.max(90, Math.min(160, Math.round(60000 / avgMs)));
      bpm = nextBpm;
      bpmSlider.value = String(nextBpm);
      bpmValue.textContent = String(nextBpm);
      beatClock.setBpm(nextBpm);
    }
    playHat(1.1);
  });

  // Subdivision selector (1/4, 1/8, 1/16, 1/8T)
  document.querySelectorAll('[data-subdiv]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-subdiv]').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      beatClock.setSubdivision(Number(btn.dataset.subdiv));
    });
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

  document.querySelectorAll('[data-world]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-world]').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      worldKey = btn.dataset.world;
      if (worldKey === 'bedroom') {
        bpm = 108;
        patternKey = 'four';
      } else if (worldKey === 'finale') {
        bpm = 142;
        patternKey = 'break';
        themeKey = 'acid';
        applyThemeVars();
      } else if (worldKey === 'echo') {
        bpm = 126;
        patternKey = 'dub';
        themeKey = 'subzero';
        applyThemeVars();
      } else if (worldKey === 'rooftop' || worldKey === 'sub') {
        if (worldKey === 'rooftop') {
          bpm = 122;
          patternKey = 'four';
        } else {
          bpm = 132;
          patternKey = 'dub';
        }
      } else {
        bpm = 124;
      }
      bpmSlider.value = String(bpm);
      bpmValue.textContent = String(bpm);
      beatClock.setBpm(bpm);
      buildWorld();
    });
  });

  document.querySelectorAll('[data-costume]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-costume]').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      costumeKey = btn.dataset.costume;
      applySquash(1.3, 0.72, 2.0, -2.5);
      hero.mood = 'hype';
      hero.moodTimer = 0.55;
      spawnParticles(hero.x, hero.y, THEMES[themeKey].c, 16, 180);
      spawnReaction(btn.textContent.trim() + '!', hero.x, hero.y - 40, THEMES[themeKey].c);
    });
  });

  bassBoostBtn.addEventListener('click', () => {
    bassBoost = !bassBoost;
    bassBoostBtn.classList.toggle('active', bassBoost);
    if (boostFilter && audioCtx) {
      boostFilter.gain.setTargetAtTime(bassBoost ? 9 : 0, audioCtx.currentTime, 0.06);
    }
  });

  // ---------- Musical Challenge Editor ----------
  const editorToggleBtn = document.getElementById('editorToggleBtn');
  const editorPanel = document.getElementById('editorPanel');
  const editorCloseBtn = document.getElementById('editorCloseBtn');
  const kickGrid = document.getElementById('kickGrid');
  const snareGrid = document.getElementById('snareGrid');
  const addTargetBtn = document.getElementById('addTargetBtn');
  const clearTargetsBtn = document.getElementById('clearTargetsBtn');

  function renderEditorGrids() {
    if (!kickGrid || !snareGrid) return;
    const pat = PATTERNS[patternKey];
    kickGrid.innerHTML = '';
    snareGrid.innerHTML = '';
    for (let i = 0; i < 16; i++) {
      const kb = document.createElement('button');
      kb.type = 'button';
      kb.className = 'chip' + (pat.kick[i] ? ' active' : '');
      kb.style.padding = '5px 0';
      kb.textContent = String(i + 1);
      kb.addEventListener('click', () => {
        pat.kick[i] = pat.kick[i] ? 0 : 1;
        renderEditorGrids();
      });
      kickGrid.appendChild(kb);

      const sb = document.createElement('button');
      sb.type = 'button';
      sb.className = 'chip' + (pat.snare[i] ? ' active' : '');
      sb.style.padding = '5px 0';
      sb.textContent = String(i + 1);
      sb.addEventListener('click', () => {
        pat.snare[i] = pat.snare[i] ? 0 : 1;
        renderEditorGrids();
      });
      snareGrid.appendChild(sb);
    }
  }

  if (editorToggleBtn && editorPanel) {
    editorToggleBtn.addEventListener('click', () => {
      const open = editorPanel.style.display === 'none';
      editorPanel.style.display = open ? 'block' : 'none';
      editorToggleBtn.classList.toggle('active', open);
      if (open) renderEditorGrids();
    });
  }
  if (editorCloseBtn && editorPanel) {
    editorCloseBtn.addEventListener('click', () => {
      editorPanel.style.display = 'none';
      if (editorToggleBtn) editorToggleBtn.classList.remove('active');
    });
  }
  if (addTargetBtn) {
    addTargetBtn.addEventListener('click', () => {
      const st = stages[Math.floor(Math.random() * stages.length)];
      objectives.push({
        id: Date.now(),
        stageIdx: 0,
        x: st.x + (Math.random() - 0.5) * 60,
        y: st.baseY - 46,
        r: 15,
        label: '★',
        done: false,
      });
      spawnReaction('TARGET ADDED!', hero.x, hero.y - 40, THEMES[themeKey].c);
    });
  }
  if (clearTargetsBtn) {
    clearTargetsBtn.addEventListener('click', () => {
      objectives = [];
      objectiveStep = 0;
    });
  }

  // ---------- Performance Ranking System (Phase 21) ----------
  const rankBtn = document.getElementById('rankBtn');
  const rankPanel = document.getElementById('rankPanel');
  const rankGradeEl = document.getElementById('rankGrade');
  const rankBreakdownEl = document.getElementById('rankBreakdown');
  const rankCloseBtn = document.getElementById('rankCloseBtn');

  const WORLD_FINALES = {
    bedroom: { title: 'BEDROOM BEATS CLEAR', reward: 'Golden Headphones' },
    rooftop: { title: 'NEON BLOCK PARTY CLEAR', reward: 'Neon Visor Shades' },
    sub:     { title: 'SUBWOOFER UNDERGROUND CLEAR', reward: 'Boombox Bowtie' },
    echo:    { title: 'ECHO CHAMBER CLEAR', reward: 'Echo Aura' },
    finale:  { title: 'BASSQUAKE FINALE CLEAR', reward: 'Disco King Crown' },
    sandbox: { title: 'PLAYGROUND SESSION', reward: 'Freestyle Jammer' },
  };

  function openRankCard() {
    if (!rankPanel || !rankGradeEl || !rankBreakdownEl) return;
    const total = judgeStats.perfect + judgeStats.good + judgeStats.miss;
    const weighted = judgeStats.perfect * 1.0 + judgeStats.good * 0.65;
    const acc = total > 0 ? Math.round((weighted / total) * 100) : 100;
    const composite = acc * 0.5 + Math.min(30, syncStreak * 3) + Math.min(20, Math.floor(rhythmScore / 150));

    let grade = 'C';
    if (composite >= 92) grade = 'S+';
    else if (composite >= 82) grade = 'S';
    else if (composite >= 68) grade = 'A';
    else if (composite >= 52) grade = 'B';

    const fin = WORLD_FINALES[worldKey] || WORLD_FINALES.sandbox;
    rankGradeEl.textContent = grade;
    rankGradeEl.style.color = grade.startsWith('S') ? THEMES[themeKey].c : grade === 'A' ? THEMES[themeKey].b : THEMES[themeKey].a;
    rankBreakdownEl.innerHTML =
      `<div style="color:${THEMES[themeKey].b}; font-weight:800; margin-bottom:4px;">${fin.title}</div>` +
      `Precision: <strong>${acc}%</strong><br>` +
      `Perfect / Good / Miss: <strong>${judgeStats.perfect} / ${judgeStats.good} / ${judgeStats.miss}</strong><br>` +
      `Sync Streak: <strong>×${syncStreak}</strong><br>` +
      `Total Score: <strong>${rhythmScore}</strong><br>` +
      `<div style="margin-top:6px; color:${THEMES[themeKey].c};">★ Reward: <strong>${fin.reward}</strong></div>`;
    rankPanel.style.display = 'block';
    spawnShockwave(width * 0.5, height * 0.5, THEMES[themeKey].c, 260, 4);
    playStageChime(2.2);
  }

  if (rankBtn) rankBtn.addEventListener('click', openRankCard);
  if (rankCloseBtn && rankPanel) {
    rankCloseBtn.addEventListener('click', () => {
      rankPanel.style.display = 'none';
    });
  }

  let gameState = 'playing'; // 'playing' | 'paused' | 'victory'
  const pauseBtn = document.getElementById('pauseBtn');
  const restartBtn = document.getElementById('restartBtn');

  function togglePause() {
    gameState = gameState === 'paused' ? 'playing' : 'paused';
    if (pauseBtn) {
      pauseBtn.textContent = gameState === 'paused' ? '▶ RESUME' : '⏸ PAUSE';
      pauseBtn.classList.toggle('active', gameState === 'paused');
    }
  }

  function restartStage() {
    rhythmScore = 0;
    syncStreak = 0;
    judgeStats = { perfect: 0, good: 0, miss: 0 };
    if (rhythmScoreEl) rhythmScoreEl.textContent = '0';
    if (syncStreakEl) syncStreakEl.textContent = '×0';
    if (accuracyPctEl) accuracyPctEl.textContent = '100%';
    if (judgeBadgeEl) judgeBadgeEl.textContent = '—';
    if (rankPanel) rankPanel.style.display = 'none';
    gameState = 'playing';
    if (pauseBtn) {
      pauseBtn.textContent = '⏸ PAUSE';
      pauseBtn.classList.remove('active');
    }
    buildWorld();
    const main = stages[1];
    hero.x = main.x;
    hero.y = main.y - main.h * 0.5 - hero.radius;
    hero.vx = 0;
    hero.vy = 0;
    spawnReaction('RESTART!', hero.x, hero.y - 38, THEMES[themeKey].b);
  }

  if (pauseBtn) pauseBtn.addEventListener('click', togglePause);
  if (restartBtn) restartBtn.addEventListener('click', restartStage);

  window.addEventListener('keydown', (e) => {
    if (e.code === 'KeyP' || e.code === 'Escape') togglePause();
    if (e.code === 'KeyR' && !e.repeat) restartStage();
  });

  // Boot
  applyThemeVars();
  resize();
  requestAnimationFrame(loop);
})();
