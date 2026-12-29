/* Offline Web Audio synthesizer for Quran Games — zero external files, zero musical instruments.
 * Produces crisp UI ticks, soft bell-like chimes, gentle try-again boops, and celebratory star bursts.
 */
(function (global) {
  'use strict';

  const STORAGE_KEY = 'q3d_games_muted_v1';
  let audioCtx = null;
  let muted = false;

  try {
    muted = localStorage.getItem(STORAGE_KEY) === '1';
  } catch (_) {
    muted = false;
  }

  function ensureContext() {
    if (muted) return null;
    if (!audioCtx) {
      const AC = global.AudioContext || global.webkitAudioContext;
      if (!AC) return null;
      try {
        audioCtx = new AC();
      } catch (_) {
        return null;
      }
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function playTone({ freq, endFreq = null, type = 'sine', start = 0, duration = 0.14, gain = 0.12 }) {
    const ctx = ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime + start;
    const osc = ctx.createOscillator();
    const env = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration);
    }
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(gain, now + 0.012);
    env.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(env);
    env.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  const SFX = {
    isMuted() {
      return muted;
    },
    setMuted(next) {
      muted = Boolean(next);
      try {
        localStorage.setItem(STORAGE_KEY, muted ? '1' : '0');
      } catch (_) {}
      return muted;
    },
    toggleMute() {
      return this.setMuted(!muted);
    },
    unlock() {
      ensureContext();
    },
    click() {
      // Soft crisp wooden/glass tap
      playTone({ freq: 620, endFreq: 420, type: 'sine', duration: 0.055, gain: 0.08 });
    },
    flip() {
      // Quick airy card-flip tick
      playTone({ freq: 340, endFreq: 780, type: 'triangle', duration: 0.075, gain: 0.07 });
      playTone({ freq: 920, endFreq: 560, type: 'sine', start: 0.03, duration: 0.045, gain: 0.04 });
    },
    hint() {
      // Gentle discovery ping
      playTone({ freq: 587.33, type: 'sine', duration: 0.14, gain: 0.09 });
      playTone({ freq: 880, type: 'sine', start: 0.06, duration: 0.18, gain: 0.06 });
    },
    buzz() {
      // Crisp alert double-ping
      playTone({ freq: 740, type: 'triangle', duration: 0.09, gain: 0.11 });
      playTone({ freq: 988, type: 'triangle', start: 0.08, duration: 0.12, gain: 0.11 });
    },
    correct() {
      // Bright soft ascending chime (2 notes, pure sine)
      playTone({ freq: 523.25, type: 'sine', start: 0, duration: 0.18, gain: 0.11 });
      playTone({ freq: 659.25, type: 'sine', start: 0.08, duration: 0.22, gain: 0.11 });
      playTone({ freq: 783.99, type: 'sine', start: 0.16, duration: 0.30, gain: 0.09 });
    },
    wrong() {
      // Gentle encouraging "try again" boop
      playTone({ freq: 290, endFreq: 215, type: 'sine', start: 0, duration: 0.16, gain: 0.10 });
      playTone({ freq: 230, endFreq: 185, type: 'sine', start: 0.11, duration: 0.20, gain: 0.08 });
    },
    levelUp() {
      // Crisp ascending chime sequence
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((f, idx) => {
        playTone({ freq: f, type: 'sine', start: idx * 0.075, duration: 0.28, gain: 0.1 });
      });
    },
    win() {
      // Celebratory pure chime burst (no musical instruments)
      const chime = [523.25, 659.25, 783.99, 1046.5, 1318.5, 1046.5];
      chime.forEach((f, idx) => {
        const delay = idx === 5 ? 0.44 : idx * 0.08;
        const dur = idx >= 4 ? 0.55 : 0.32;
        playTone({ freq: f, type: 'sine', start: delay, duration: dur, gain: 0.11 });
      });
      playTone({ freq: 1567.98, type: 'sine', start: 0.52, duration: 0.65, gain: 0.07 });
    }
  };

  global.QuranGameSFX = SFX;
})(window);
