/* ==========================================================================
   audio.js — Procedural Web Audio API Sound Effects & Arcade BGM
   ========================================================================== */
(function (global) {
  'use strict';

  let ctx = null;
  let masterGain = null;
  let musicGain = null;
  let sfxGain = null;
  let unlocked = false;
  let musicEnabled = true;
  let sfxEnabled = true;
  let volume = 0.75;
  let bgmTimer = null;
  let bgmStep = 0;

  // Playful mischievous minor-arcade melody (MIDI note numbers, 0 = rest)
  const BGM_MELODY = [
    64, 0, 67, 0, 71, 69, 67, 0,
    62, 0, 66, 0, 69, 67, 64, 0,
    60, 0, 64, 0, 67, 71, 69, 67,
    66, 0, 69, 66, 63, 0, 59, 0
  ];
  const BGM_BASS = [
    40, 0, 40, 43, 47, 0, 45, 0,
    38, 0, 38, 42, 45, 0, 43, 0,
    36, 0, 36, 40, 43, 0, 45, 0,
    39, 0, 39, 43, 47, 0, 47, 0
  ];

  function midiToFreq(m) {
    return 440 * Math.pow(2, (m - 69) / 12);
  }

  function ensureContext() {
    if (ctx) return true;
    const AudioCtx = global.AudioContext || global.webkitAudioContext;
    if (!AudioCtx) return false;
    try {
      ctx = new AudioCtx();
      masterGain = ctx.createGain();
      musicGain = ctx.createGain();
      sfxGain = ctx.createGain();

      masterGain.gain.value = volume;
      musicGain.gain.value = musicEnabled ? 0.22 : 0;
      sfxGain.gain.value = sfxEnabled ? 0.65 : 0;

      musicGain.connect(masterGain);
      sfxGain.connect(masterGain);
      masterGain.connect(ctx.destination);
      return true;
    } catch (err) {
      return false;
    }
  }

  function unlock() {
    if (!ensureContext()) return;
    if (ctx.state === 'suspended') {
      ctx.resume().catch(function () {});
    }
    unlocked = true;
    if (musicEnabled && !bgmTimer) {
      startMusicLoop();
    }
  }

  function configure(settings) {
    if (!settings) return;
    musicEnabled = settings.music !== false;
    sfxEnabled = settings.sfx !== false;
    volume = typeof settings.volume === 'number' ? Math.max(0, Math.min(1, settings.volume)) : 0.75;
    if (ctx && masterGain && musicGain && sfxGain) {
      const now = ctx.currentTime;
      masterGain.gain.setTargetAtTime(volume, now, 0.02);
      musicGain.gain.setTargetAtTime(musicEnabled ? 0.22 : 0, now, 0.03);
      sfxGain.gain.setTargetAtTime(sfxEnabled ? 0.65 : 0, now, 0.02);
    }
    if (unlocked) {
      if (musicEnabled && !bgmTimer) startMusicLoop();
      if (!musicEnabled && bgmTimer) stopMusicLoop();
    }
  }

  function playTone(type, freqStart, freqEnd, duration, gainVal, target, delay) {
    if (!ctx || !target) return;
    const t0 = ctx.currentTime + (delay || 0);
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, t0);
    if (freqEnd !== freqStart) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), t0 + duration);
    }
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(gainVal, t0 + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
    osc.connect(g);
    g.connect(target);
    osc.start(t0);
    osc.stop(t0 + duration + 0.02);
  }

  function startMusicLoop() {
    if (bgmTimer) return;
    bgmTimer = global.setInterval(function () {
      if (!ctx || ctx.state !== 'running' || !musicEnabled || document.hidden) return;
      const m = BGM_MELODY[bgmStep % BGM_MELODY.length];
      const b = BGM_BASS[bgmStep % BGM_BASS.length];
      if (m > 0) {
        playTone('triangle', midiToFreq(m), midiToFreq(m), 0.14, 0.22, musicGain, 0);
      }
      if (b > 0) {
        playTone('square', midiToFreq(b), midiToFreq(b) * 0.98, 0.18, 0.09, musicGain, 0);
      }
      bgmStep++;
    }, 175);
  }

  function stopMusicLoop() {
    if (bgmTimer) {
      global.clearInterval(bgmTimer);
      bgmTimer = null;
    }
  }

  function pauseMusic() {
    if (ctx && ctx.state === 'running') {
      ctx.suspend().catch(function () {});
    }
  }

  function resumeMusic() {
    if (ctx && unlocked && ctx.state === 'suspended') {
      ctx.resume().catch(function () {});
    }
  }

  const SFX = {
    jump: function () {
      if (!sfxEnabled || !unlocked || !ctx) return;
      playTone('square', 240, 560, 0.13, 0.18, sfxGain);
      playTone('triangle', 320, 680, 0.10, 0.12, sfxGain, 0.01);
    },
    doubleJump: function () {
      if (!sfxEnabled || !unlocked || !ctx) return;
      playTone('square', 360, 780, 0.11, 0.16, sfxGain);
      playTone('sine', 520, 1040, 0.12, 0.14, sfxGain, 0.03);
    },
    land: function () {
      if (!sfxEnabled || !unlocked || !ctx) return;
      playTone('triangle', 140, 65, 0.07, 0.22, sfxGain);
    },
    death: function () {
      if (!sfxEnabled || !unlocked || !ctx) return;
      playTone('sawtooth', 320, 75, 0.28, 0.24, sfxGain);
      playTone('square', 210, 58, 0.32, 0.16, sfxGain, 0.06);
    },
    checkpoint: function () {
      if (!sfxEnabled || !unlocked || !ctx) return;
      playTone('triangle', 523, 523, 0.10, 0.20, sfxGain, 0);
      playTone('triangle', 659, 659, 0.10, 0.20, sfxGain, 0.07);
      playTone('triangle', 784, 784, 0.18, 0.22, sfxGain, 0.14);
    },
    coin: function () {
      if (!sfxEnabled || !unlocked || !ctx) return;
      playTone('sine', 880, 880, 0.07, 0.22, sfxGain, 0);
      playTone('sine', 1320, 1320, 0.13, 0.22, sfxGain, 0.06);
    },
    trap: function () {
      if (!sfxEnabled || !unlocked || !ctx) return;
      playTone('sawtooth', 190, 95, 0.12, 0.18, sfxGain, 0);
      playTone('square', 140, 70, 0.10, 0.12, sfxGain, 0.04);
    },
    gravityFlip: function () {
      if (!sfxEnabled || !unlocked || !ctx) return;
      playTone('sine', 260, 720, 0.18, 0.18, sfxGain, 0);
      playTone('triangle', 620, 220, 0.18, 0.14, sfxGain, 0.05);
    },
    teleport: function () {
      if (!sfxEnabled || !unlocked || !ctx) return;
      playTone('sine', 300, 1180, 0.12, 0.20, sfxGain, 0);
      playTone('sine', 1100, 420, 0.14, 0.16, sfxGain, 0.09);
    },
    click: function () {
      if (!sfxEnabled || !unlocked || !ctx) return;
      playTone('triangle', 540, 720, 0.05, 0.16, sfxGain, 0);
    },
    complete: function () {
      if (!sfxEnabled || !unlocked || !ctx) return;
      const notes = [523, 659, 784, 1046];
      notes.forEach(function (freq, i) {
        playTone('triangle', freq, freq * 1.02, 0.16, 0.22, sfxGain, i * 0.08);
        playTone('sine', freq * 0.5, freq * 0.5, 0.16, 0.10, sfxGain, i * 0.08);
      });
    },
    achievement: function () {
      if (!sfxEnabled || !unlocked || !ctx) return;
      const notes = [659, 784, 988, 1318];
      notes.forEach(function (freq, i) {
        playTone('sine', freq, freq, 0.14, 0.20, sfxGain, i * 0.07);
      });
    }
  };

  global.GameAudio = {
    unlock: unlock,
    configure: configure,
    play: function (name) {
      if (SFX[name]) SFX[name]();
    },
    pauseMusic: pauseMusic,
    resumeMusic: resumeMusic
  };
})(window);
