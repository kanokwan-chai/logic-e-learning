'use client';

/**
 * Authentic 8-Bit NES / Super Mario Style Web Audio Synthesizer
 * Zero external audio files needed — instant square/triangle wave chiptune SFX & BGM!
 */

let audioCtx: AudioContext | null = null;
let sfxMuted = false;
let bgmPlaying = false;
let bgmTimer: ReturnType<typeof setInterval> | null = null;
let bgmStep = 0;

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (AudioCtx) {
      audioCtx = new AudioCtx();
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function initMarioAudioSettings() {
  if (typeof window === 'undefined') return;
  sfxMuted = localStorage.getItem('mario_sfx_muted') === 'true';
}

export function isSfxMuted(): boolean {
  return sfxMuted;
}

export function isBgmPlaying(): boolean {
  return bgmPlaying;
}

export function toggleSfxMute(): boolean {
  sfxMuted = !sfxMuted;
  if (typeof window !== 'undefined') {
    localStorage.setItem('mario_sfx_muted', String(sfxMuted));
    window.dispatchEvent(new CustomEvent('mario-audio-change'));
  }
  if (!sfxMuted) {
    playCoinSound();
  }
  return sfxMuted;
}

function playTone(
  freq: number,
  startOffset: number,
  duration: number,
  type: OscillatorType = 'square',
  volume = 0.12
) {
  const ctx = getCtx();
  if (!ctx) return;

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, ctx.currentTime + startOffset);

  gain.gain.setValueAtTime(volume, ctx.currentTime + startOffset);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + startOffset + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(ctx.currentTime + startOffset);
  osc.stop(ctx.currentTime + startOffset + duration);
}

/** 🪙 Classic Mario Coin Sound (B5 -> E6) */
export function playCoinSound() {
  if (sfxMuted) return;
  playTone(987.77, 0, 0.08, 'square', 0.13);
  playTone(1318.51, 0.075, 0.35, 'square', 0.13);
}

/** 🦘 Classic Mario Jump Sound (Pitch Sweep Up) */
export function playJumpSound() {
  if (sfxMuted) return;
  const ctx = getCtx();
  if (!ctx) return;

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'square';
  osc.frequency.setValueAtTime(170, ctx.currentTime);
  osc.frequency.exponentialRampToValueAtTime(680, ctx.currentTime + 0.19);

  gain.gain.setValueAtTime(0.12, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.2);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start();
  osc.stop(ctx.currentTime + 0.2);
}

/** 🧱 Block Bump Sound */
export function playBumpSound() {
  if (sfxMuted) return;
  const ctx = getCtx();
  if (!ctx) return;

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(160, ctx.currentTime);
  osc.frequency.exponentialRampToValueAtTime(55, ctx.currentTime + 0.11);

  gain.gain.setValueAtTime(0.22, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.12);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start();
  osc.stop(ctx.currentTime + 0.12);
}

/** 🟢 Classic Warp Pipe Sound (3 Stepped Descends) */
export function playPipeSound() {
  if (sfxMuted) return;
  for (let i = 0; i < 3; i++) {
    const base = i * 0.12;
    playTone(440, base, 0.04, 'square', 0.11);
    playTone(330, base + 0.035, 0.04, 'square', 0.11);
    playTone(220, base + 0.07, 0.045, 'square', 0.11);
  }
}

/** 🍄 Classic 1-UP / Power-Up Chime */
export function playPowerUpSound() {
  if (sfxMuted) return;
  const notes = [659.25, 783.99, 1318.51, 1046.5, 1174.66, 1567.98];
  notes.forEach((n, idx) => {
    playTone(n, idx * 0.075, 0.09, 'square', 0.12);
  });
}

/** 🚩 Classic Mario Course Clear / Flagpole Fanfare */
export function playStageClearSound() {
  if (sfxMuted) return;
  const melody: [number, number, number][] = [
    [392.0, 0.0, 0.11],   // G4
    [523.25, 0.11, 0.11], // C5
    [659.25, 0.22, 0.11], // E5
    [783.99, 0.33, 0.11], // G5
    [1046.5, 0.44, 0.11], // C6
    [1318.5, 0.55, 0.24], // E6
    [1568.0, 0.80, 0.28], // G6
    [1318.5, 1.10, 0.26], // E6

    [415.3, 1.42, 0.11],  // Ab4
    [523.25, 1.53, 0.11], // C5
    [622.25, 1.64, 0.11], // Eb5
    [830.61, 1.75, 0.11], // Ab5
    [1046.5, 1.86, 0.11], // C6
    [1244.5, 1.97, 0.24], // Eb6
    [1661.2, 2.22, 0.28], // Ab6
    [1244.5, 2.52, 0.26], // Eb6

    [466.16, 2.84, 0.11], // Bb4
    [587.33, 2.95, 0.11], // D5
    [698.46, 3.06, 0.11], // F5
    [932.33, 3.17, 0.11], // Bb5
    [1174.7, 3.28, 0.11], // D6
    [1396.9, 3.39, 0.24], // F6
    [1864.7, 3.64, 0.28], // Bb6
    [1864.7, 3.96, 0.10], // Bb6
    [1864.7, 4.09, 0.10], // Bb6
    [1864.7, 4.22, 0.10], // Bb6
    [2093.0, 4.36, 0.65], // C7!
  ];

  melody.forEach(([freq, start, dur]) => {
    playTone(freq, start, dur, 'square', 0.12);
    playTone(freq / 2, start, dur, 'triangle', 0.1);
  });
}

// ─── Cheerful 8-Bit Mario-Style Overworld Chiptune Loop ──────────────────────
// 32-step bouncy C-major overworld loop (lead + bass)
const LEAD_NOTES: (number | null)[] = [
  659.25, 659.25, null, 659.25, null, 523.25, 659.25, null,
  783.99, null, null, null, 392.00, null, null, null,
  523.25, null, null, 392.00, null, null, 329.63, null,
  null, 440.00, null, 493.88, null, 466.16, 440.00, null,
  392.00, 659.25, 783.99, 880.00, null, 698.46, 783.99, null,
  659.25, null, 523.25, 587.33, 493.88, null, null, null,
];

const BASS_NOTES: (number | null)[] = [
  146.83, 146.83, null, 146.83, null, 146.83, 196.00, null,
  196.00, null, null, null, 98.00, null, null, null,
  130.81, null, null, 98.00, null, null, 82.41, null,
  null, 110.00, null, 123.47, null, 116.54, 110.00, null,
  98.00, 164.81, 196.00, 220.00, null, 174.61, 196.00, null,
  164.81, null, 130.81, 146.83, 123.47, null, null, null,
];

export function startMarioBGM() {
  if (bgmPlaying) return;
  getCtx();
  bgmPlaying = true;
  bgmStep = 0;

  bgmTimer = setInterval(() => {
    if (!bgmPlaying) return;
    const lead = LEAD_NOTES[bgmStep % LEAD_NOTES.length];
    const bass = BASS_NOTES[bgmStep % BASS_NOTES.length];

    if (lead) {
      playTone(lead, 0, 0.12, 'square', 0.055);
    }
    if (bass) {
      playTone(bass, 0, 0.14, 'triangle', 0.09);
    }
    bgmStep++;
  }, 150);

  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('mario-audio-change'));
  }
}

export function stopMarioBGM() {
  bgmPlaying = false;
  if (bgmTimer) {
    clearInterval(bgmTimer);
    bgmTimer = null;
  }
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('mario-audio-change'));
  }
}

export function toggleMarioBGM(): boolean {
  if (bgmPlaying) {
    stopMarioBGM();
  } else {
    startMarioBGM();
  }
  return bgmPlaying;
}
