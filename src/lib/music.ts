import type { WorkoutMode } from '../types';
import { isSoundEnabled } from './sound';

const MUSIC_KEY = 'daily_workout_music_enabled_v1';

let musicEnabled = loadMusicEnabled();
let musicCtx: AudioContext | null = null;
let musicMasterGain: GainNode | null = null;
let musicCompressor: DynamicsCompressorNode | null = null;
let musicNoiseBuffer: AudioBuffer | null = null;
let overdriveCurve: Float32Array<ArrayBuffer> | null = null;

let schedulerTimer: number | null = null;
let isPlaying = false;
let currentMode: WorkoutMode = 'standard';
let currentProgress = 0; // 0.0 -> 1.0
let currentStep = 0;
let nextStepTime = 0;

// Standard mode: Driving D minor / Phrygian bass & riff notes (Hz)
// 16-step pattern per bar, 4 bars = 64 steps
const STANDARD_BASS_PATTERN: (number | null)[] = [
  // Bar 1 (D2)
  73.42, null, 73.42, 73.42, null, 73.42, 87.31, null,
  73.42, null, 73.42, null, 98.0, null, 87.31, null,
  // Bar 2 (D2 -> Bb1)
  73.42, null, 73.42, 73.42, null, 73.42, 110.0, null,
  58.27, null, 58.27, null, 65.41, null, 73.42, null,
  // Bar 3 (F2 -> G2)
  87.31, null, 87.31, 87.31, null, 87.31, 98.0, null,
  98.0, null, 98.0, null, 110.0, null, 98.0, null,
  // Bar 4 (Bb1 -> A1 turnaround)
  58.27, null, 58.27, 58.27, null, 58.27, 65.41, null,
  55.0, null, 55.0, 55.0, 65.41, null, 69.3, null,
];

// Standard mode final-stretch synth lead arpeggio (D4 minor)
const STANDARD_LEAD_PATTERN: (number | null)[] = [
  293.66, null, 349.23, null, 440.0, null, 349.23, 392.0,
  293.66, null, 440.0, null, 523.25, null, 440.0, null,
  293.66, null, 349.23, null, 440.0, null, 587.33, null,
  466.16, null, 440.0, null, 392.0, null, 349.23, null,
];

// Failure mode: Aggressive E Phrygian / industrial drop-E chug riff (Hz)
const FAILURE_RIFF_PATTERN: (number | null)[] = [
  // Bar 1: relentless low E1 chug + F1 b2 tension
  41.2, 41.2, null, 41.2, 43.65, null, 41.2, 41.2,
  41.2, null, 49.0, 41.2, 43.65, null, 41.2, null,
  // Bar 2: tritone Bb1 stab + drive
  41.2, 41.2, null, 41.2, 58.27, null, 55.0, 49.0,
  41.2, 41.2, 43.65, null, 41.2, 43.65, 49.0, 55.0,
  // Bar 3: relentless syncopation
  41.2, 41.2, null, 41.2, 43.65, null, 41.2, 41.2,
  49.0, null, 43.65, 41.2, 58.27, null, 49.0, null,
  // Bar 4: brutal turnaround
  43.65, 43.65, null, 43.65, 41.2, null, 43.65, 49.0,
  58.27, null, 55.0, null, 49.0, 43.65, 41.2, 41.2,
];

// Failure mode searing high octave industrial lead (E3–Bb3–B3–E4)
const FAILURE_LEAD_PATTERN: (number | null)[] = [
  164.81, null, 174.61, null, 164.81, 196.0, null, 174.61,
  164.81, null, 233.08, null, 220.0, null, 196.0, null,
  329.63, null, 349.23, null, 329.63, 293.66, null, 233.08,
  246.94, null, 233.08, 196.0, 174.61, null, 164.81, null,
];

export function loadMusicEnabled(): boolean {
  try {
    const raw = localStorage.getItem(MUSIC_KEY);
    if (raw === null) return true;
    return raw === 'true';
  } catch {
    return true;
  }
}

export function isMusicEnabled(): boolean {
  return musicEnabled;
}

export function setMusicEnabled(enabled: boolean): void {
  musicEnabled = enabled;
  try {
    localStorage.setItem(MUSIC_KEY, String(enabled));
  } catch {
    // Ignore storage errors
  }

  if (!enabled) {
    stopWorkoutMusic();
  }
}

export function isMusicPlaying(): boolean {
  return isPlaying;
}

/**
 * Computes normalized intensity tier & BPM for testing and playback.
 * Standard mode escalates smoothly from calm pulse (0.0) to peak intensity (1.0).
 * Failure mode starts hot (0.72) and climbs into overdrive (1.0).
 */
export function getMusicIntensity(
  mode: WorkoutMode,
  progress: number
): { intensity: number; bpm: number; activeLayers: number } {
  const clamped = Math.max(0, Math.min(1, Number.isFinite(progress) ? progress : 0));
  if (mode === 'failure') {
    const intensity = 0.72 + clamped * 0.28;
    const bpm = Math.round(138 + clamped * 8); // 138 -> 146 BPM
    const activeLayers = clamped >= 0.5 ? 4 : 3;
    return { intensity, bpm, activeLayers };
  }

  const intensity = clamped;
  const bpm = Math.round(116 + clamped * 14); // 116 -> 130 BPM
  const activeLayers =
    clamped >= 0.7 ? 4 : clamped >= 0.4 ? 3 : clamped >= 0.14 ? 2 : 1;
  return { intensity, bpm, activeLayers };
}

function getOverdriveCurve(): Float32Array<ArrayBuffer> {
  if (overdriveCurve) return overdriveCurve;
  const samples = 256;
  const buf = new ArrayBuffer(samples * 4);
  const curve = new Float32Array(buf);
  const amount = 22;
  for (let i = 0; i < samples; i++) {
    const x = (i * 2) / samples - 1;
    curve[i] = ((3 + amount) * x * 20 * (Math.PI / 180)) / (Math.PI + amount * Math.abs(x));
  }
  overdriveCurve = curve;
  return curve;
}

function getMusicNoiseBuffer(ctx: AudioContext): AudioBuffer {
  if (musicNoiseBuffer && musicNoiseBuffer.sampleRate === ctx.sampleRate) {
    return musicNoiseBuffer;
  }
  const length = Math.floor(ctx.sampleRate * 0.35);
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) {
    data[i] = Math.random() * 2 - 1;
  }
  musicNoiseBuffer = buffer;
  return buffer;
}

function ensureMusicGraph(): {
  ctx: AudioContext;
  bus: AudioNode;
  masterGain: GainNode;
} | null {
  if (typeof window === 'undefined') return null;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!AudioCtx) return null;

  if (!musicCtx) {
    musicCtx = new AudioCtx();

    // Glue compressor for punchy gym soundtrack mix
    const comp = musicCtx.createDynamicsCompressor();
    comp.threshold.setValueAtTime(-16, musicCtx.currentTime);
    comp.knee.setValueAtTime(16, musicCtx.currentTime);
    comp.ratio.setValueAtTime(4.5, musicCtx.currentTime);
    comp.attack.setValueAtTime(0.004, musicCtx.currentTime);
    comp.release.setValueAtTime(0.14, musicCtx.currentTime);

    // Gentle lowpass ceiling so background music sits smoothly under SFX
    const warmCeiling = musicCtx.createBiquadFilter();
    warmCeiling.type = 'lowpass';
    warmCeiling.frequency.setValueAtTime(5200, musicCtx.currentTime);
    warmCeiling.Q.setValueAtTime(0.7, musicCtx.currentTime);

    const master = musicCtx.createGain();
    master.gain.setValueAtTime(0.0001, musicCtx.currentTime);

    comp.connect(warmCeiling);
    warmCeiling.connect(master);
    master.connect(musicCtx.destination);

    musicCompressor = comp;
    musicMasterGain = master;
  }

  if (musicCtx.state === 'suspended') {
    musicCtx.resume().catch(() => {
      // Autoplay will resume on next user tap
    });
  }

  if (!musicCompressor || !musicMasterGain) return null;
  return { ctx: musicCtx, bus: musicCompressor, masterGain: musicMasterGain };
}

/* ================= SYNTHESIS VOICES ================= */

function triggerKick(
  ctx: AudioContext,
  out: AudioNode,
  time: number,
  heavy: boolean,
  level: number
): void {
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = 'sine';

  const startFreq = heavy ? 158 : 132;
  const endFreq = heavy ? 38 : 44;
  osc.frequency.setValueAtTime(startFreq, time);
  osc.frequency.exponentialRampToValueAtTime(endFreq, time + (heavy ? 0.085 : 0.07));

  amp.gain.setValueAtTime(0.0001, time);
  amp.gain.linearRampToValueAtTime(level, time + 0.003);
  amp.gain.exponentialRampToValueAtTime(0.0001, time + (heavy ? 0.24 : 0.19));

  osc.connect(amp);
  amp.connect(out);
  osc.start(time);
  osc.stop(time + 0.26);

  // Subtle click transient for beater punch
  const click = ctx.createBufferSource();
  click.buffer = getMusicNoiseBuffer(ctx);
  const bp = ctx.createBiquadFilter();
  bp.type = 'bandpass';
  bp.frequency.setValueAtTime(heavy ? 2400 : 1800, time);
  bp.Q.setValueAtTime(1.4, time);
  const cAmp = ctx.createGain();
  cAmp.gain.setValueAtTime(level * (heavy ? 0.26 : 0.16), time);
  cAmp.gain.exponentialRampToValueAtTime(0.0001, time + 0.018);

  click.connect(bp);
  bp.connect(cAmp);
  cAmp.connect(out);
  click.start(time);
  click.stop(time + 0.025);
}

function triggerSnare(
  ctx: AudioContext,
  out: AudioNode,
  time: number,
  industrial: boolean,
  level: number
): void {
  // Crisp noise crack
  const src = ctx.createBufferSource();
  src.buffer = getMusicNoiseBuffer(ctx);
  const hp = ctx.createBiquadFilter();
  hp.type = 'highpass';
  hp.frequency.setValueAtTime(industrial ? 1050 : 1400, time);
  const bp = ctx.createBiquadFilter();
  bp.type = 'bandpass';
  bp.frequency.setValueAtTime(industrial ? 2100 : 2800, time);
  bp.Q.setValueAtTime(industrial ? 0.9 : 1.1, time);

  const nAmp = ctx.createGain();
  nAmp.gain.setValueAtTime(0.0001, time);
  nAmp.gain.linearRampToValueAtTime(level, time + 0.002);
  nAmp.gain.exponentialRampToValueAtTime(0.0001, time + (industrial ? 0.17 : 0.13));

  src.connect(hp);
  hp.connect(bp);
  bp.connect(nAmp);
  nAmp.connect(out);
  src.start(time);
  src.stop(time + 0.19);

  // Snare body thump
  const body = ctx.createOscillator();
  body.type = industrial ? 'triangle' : 'sine';
  body.frequency.setValueAtTime(industrial ? 220 : 185, time);
  body.frequency.exponentialRampToValueAtTime(industrial ? 92 : 110, time + 0.08);
  const bAmp = ctx.createGain();
  bAmp.gain.setValueAtTime(level * 0.55, time);
  bAmp.gain.exponentialRampToValueAtTime(0.0001, time + 0.095);

  body.connect(bAmp);
  bAmp.connect(out);
  body.start(time);
  body.stop(time + 0.11);
}

function triggerHat(
  ctx: AudioContext,
  out: AudioNode,
  time: number,
  open: boolean,
  level: number
): void {
  const src = ctx.createBufferSource();
  src.buffer = getMusicNoiseBuffer(ctx);
  const hp = ctx.createBiquadFilter();
  hp.type = 'highpass';
  hp.frequency.setValueAtTime(open ? 6200 : 7600, time);

  const amp = ctx.createGain();
  const dur = open ? 0.14 : 0.042;
  amp.gain.setValueAtTime(0.0001, time);
  amp.gain.linearRampToValueAtTime(level, time + 0.0015);
  amp.gain.exponentialRampToValueAtTime(0.0001, time + dur);

  src.connect(hp);
  hp.connect(amp);
  amp.connect(out);
  src.start(time);
  src.stop(time + dur + 0.01);
}

function triggerBass(
  ctx: AudioContext,
  out: AudioNode,
  time: number,
  freq: number,
  duration: number,
  cutoff: number,
  level: number,
  distorted: boolean
): void {
  const osc1 = ctx.createOscillator();
  const osc2 = ctx.createOscillator();
  osc1.type = 'sawtooth';
  osc2.type = distorted ? 'square' : 'triangle';
  osc1.frequency.setValueAtTime(freq, time);
  osc2.frequency.setValueAtTime(distorted ? freq * 2.004 : freq * 0.997, time);

  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(cutoff * 1.45, time);
  filter.frequency.exponentialRampToValueAtTime(Math.max(160, cutoff * 0.65), time + duration);
  filter.Q.setValueAtTime(distorted ? 4.2 : 2.6, time);

  const amp = ctx.createGain();
  amp.gain.setValueAtTime(0.0001, time);
  amp.gain.linearRampToValueAtTime(level, time + 0.006);
  amp.gain.setValueAtTime(level * 0.85, time + duration * 0.72);
  amp.gain.exponentialRampToValueAtTime(0.0001, time + duration);

  osc1.connect(filter);
  osc2.connect(filter);

  if (distorted) {
    const shaper = ctx.createWaveShaper();
    shaper.curve = getOverdriveCurve();
    shaper.oversample = '2x';
    filter.connect(shaper);
    shaper.connect(amp);
  } else {
    filter.connect(amp);
  }

  amp.connect(out);
  osc1.start(time);
  osc2.start(time);
  osc1.stop(time + duration + 0.02);
  osc2.stop(time + duration + 0.02);
}

function triggerPadChord(
  ctx: AudioContext,
  out: AudioNode,
  time: number,
  freqs: number[],
  duration: number,
  cutoff: number,
  level: number
): void {
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(cutoff, time);
  filter.Q.setValueAtTime(1.2, time);

  const amp = ctx.createGain();
  amp.gain.setValueAtTime(0.0001, time);
  amp.gain.linearRampToValueAtTime(level, time + 0.14);
  amp.gain.exponentialRampToValueAtTime(0.0001, time + duration);

  filter.connect(amp);
  amp.connect(out);

  for (const f of freqs) {
    const osc = ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(f, time);
    osc.connect(filter);
    osc.start(time);
    osc.stop(time + duration + 0.03);
  }
}

function triggerLeadNote(
  ctx: AudioContext,
  out: AudioNode,
  time: number,
  freq: number,
  duration: number,
  level: number,
  aggressive: boolean
): void {
  const osc1 = ctx.createOscillator();
  const osc2 = ctx.createOscillator();
  osc1.type = 'sawtooth';
  osc2.type = 'sawtooth';
  osc1.frequency.setValueAtTime(freq, time);
  osc2.frequency.setValueAtTime(freq * (aggressive ? 1.008 : 1.004), time);

  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(aggressive ? 2600 : 1900, time);
  filter.frequency.exponentialRampToValueAtTime(aggressive ? 880 : 620, time + duration);
  filter.Q.setValueAtTime(aggressive ? 3.5 : 2.2, time);

  const amp = ctx.createGain();
  amp.gain.setValueAtTime(0.0001, time);
  amp.gain.linearRampToValueAtTime(level, time + 0.008);
  amp.gain.exponentialRampToValueAtTime(0.0001, time + duration);

  osc1.connect(filter);
  osc2.connect(filter);
  filter.connect(amp);
  amp.connect(out);

  osc1.start(time);
  osc2.start(time);
  osc1.stop(time + duration + 0.02);
  osc2.stop(time + duration + 0.02);
}

/* ================= STEP SEQUENCER ================= */

function scheduleStep(ctx: AudioContext, bus: AudioNode, step: number, time: number): void {
  const { intensity, bpm, activeLayers } = getMusicIntensity(currentMode, currentProgress);
  const stepDur = 60 / bpm / 4; // 16th note duration
  const beatStep = step % 16; // 0..15 within bar
  const barIndex = Math.floor(step / 16) % 4;

  if (currentMode === 'failure') {
    // ===== FAILURE MODE: INTENSE INDUSTRIAL METAL / CYBERPUNK BOSS LOOP =====
    const isFinalStretch = currentProgress >= 0.5;

    // 1. Pounding kick with double-kick bursts on bar 4 / high intensity
    const isDoubleKick =
      (barIndex === 3 && (beatStep === 11 || beatStep === 13 || beatStep === 14)) ||
      (isFinalStretch && (beatStep === 2 || beatStep === 10));
    if (
      beatStep === 0 ||
      beatStep === 4 ||
      beatStep === 8 ||
      beatStep === 12 ||
      beatStep === 15 ||
      isDoubleKick
    ) {
      triggerKick(ctx, bus, time, true, beatStep % 4 === 0 ? 0.5 : 0.36);
    }

    // 2. Heavy industrial snare on beats 2 & 4 + extra bar-4 fill
    if (beatStep === 4 || beatStep === 12 || (barIndex === 3 && beatStep === 14)) {
      triggerSnare(ctx, bus, time, true, 0.34);
    }

    // 3. Relentless driving hi-hats
    if (beatStep % 2 === 0 || isFinalStretch) {
      const isOpen = beatStep === 14 || beatStep === 6;
      triggerHat(ctx, bus, time, isOpen, isOpen ? 0.14 : beatStep % 2 === 0 ? 0.09 : 0.055);
    }

    // 4. Chainsaw distorted E-Phrygian chug riff
    const riffFreq = FAILURE_RIFF_PATTERN[step % FAILURE_RIFF_PATTERN.length];
    if (riffFreq !== null) {
      const cutoff = 420 + intensity * 780;
      triggerBass(ctx, bus, time, riffFreq, stepDur * 1.45, cutoff, 0.23, true);
    }

    // 5. Dark power-chord brass drone on every bar downbeat
    if (beatStep === 0) {
      const root = barIndex === 3 ? 87.31 : 82.41; // F2 on bar 4, E2 otherwise
      triggerPadChord(
        ctx,
        bus,
        time,
        [root, root * 1.498, root * 2], // E2-B2-E3 power chord
        stepDur * 14,
        520 + intensity * 480,
        0.065
      );
    }

    // 6. Searing industrial octave lead enters once 1+ compound is cleared (or on bars 3-4)
    if (currentProgress >= 0.25 || barIndex >= 2) {
      const leadFreq = FAILURE_LEAD_PATTERN[step % FAILURE_LEAD_PATTERN.length];
      if (leadFreq !== null) {
        triggerLeadNote(
          ctx,
          bus,
          time,
          leadFreq,
          stepDur * 1.7,
          0.08 + currentProgress * 0.06,
          true
        );
      }
    }
    return;
  }

  // ===== STANDARD MODE: ESCALATING MOMENTUM AS EXERCISES CLEAR =====
  // Layer 1 (0% progress): Focused dark warm-up pulse (heartbeat kick on 1 & 3 + warm pad + muted sub)
  // Layer 2 (~15%+): Driving 4-on-the-floor kick + crisp hats + opening rolling bassline
  // Layer 3 (~40%+): Punchy snare on 2 & 4 + open hats + energetic syncopated bass
  // Layer 4 (~70%+): Peak adrenaline synth-lead arpeggio + bright filter + fills!

  // Kick drum
  if (activeLayers === 1) {
    if (beatStep === 0 || beatStep === 8) {
      triggerKick(ctx, bus, time, false, 0.34);
    }
  } else {
    const kickHit =
      beatStep === 0 ||
      beatStep === 4 ||
      beatStep === 8 ||
      beatStep === 12 ||
      (activeLayers >= 4 && barIndex === 3 && beatStep === 14);
    if (kickHit) {
      triggerKick(ctx, bus, time, activeLayers >= 3, 0.38 + intensity * 0.1);
    }
  }

  // Snare (enters at Layer 3 — ~40% done)
  if (activeLayers >= 3) {
    if (beatStep === 4 || beatStep === 12 || (activeLayers >= 4 && barIndex === 3 && beatStep === 15)) {
      triggerSnare(ctx, bus, time, activeLayers >= 4, 0.22 + intensity * 0.1);
    }
  }

  // Hi-hats (enter at Layer 2 — first exercise cleared!)
  if (activeLayers >= 2) {
    const isOffbeat = beatStep % 4 === 2;
    const isEighth = beatStep % 2 === 0;
    if (activeLayers >= 4 || (activeLayers === 3 && isEighth) || (activeLayers === 2 && isOffbeat)) {
      const isOpen = activeLayers >= 3 && beatStep === 14;
      triggerHat(ctx, bus, time, isOpen, isOpen ? 0.12 : isOffbeat ? 0.095 : 0.055);
    }
  }

  // Bassline (starts warm & low-passed at Layer 1 on strong beats, opens full 16th groove as progress grows)
  const bassFreq = STANDARD_BASS_PATTERN[step % STANDARD_BASS_PATTERN.length];
  if (bassFreq !== null) {
    const playThisBass =
      activeLayers >= 2 || beatStep === 0 || beatStep === 6 || beatStep === 8;
    if (playThisBass) {
      const cutoff = 230 + intensity * 920;
      const dist = activeLayers >= 4;
      triggerBass(
        ctx,
        bus,
        time,
        bassFreq,
        stepDur * (activeLayers === 1 ? 2.4 : 1.55),
        cutoff,
        0.16 + intensity * 0.08,
        dist
      );
    }
  }

  // Dark atmospheric pad chord on bar downbeats
  if (beatStep === 0) {
    const chord =
      barIndex === 0
        ? [146.83, 174.61, 220.0] // Dm
        : barIndex === 1
          ? [146.83, 220.0, 261.63] // Dm7
          : barIndex === 2
            ? [174.61, 220.0, 261.63] // F
            : [116.54, 174.61, 220.0]; // Bbmaj7
    triggerPadChord(
      ctx,
      bus,
      time,
      chord,
      stepDur * 15,
      360 + intensity * 520,
      0.048 + intensity * 0.025
    );
  }

  // Peak synth-lead arpeggio (enters at Layer 4 — final stretch, ~70%+ done!)
  if (activeLayers >= 4) {
    const leadFreq = STANDARD_LEAD_PATTERN[step % STANDARD_LEAD_PATTERN.length];
    if (leadFreq !== null) {
      triggerLeadNote(ctx, bus, time, leadFreq, stepDur * 1.6, 0.095, false);
    }
  }
}

function runScheduler(): void {
  if (!isPlaying || !musicCtx || !musicCompressor) return;
  const lookAheadSec = 0.12;
  const { bpm } = getMusicIntensity(currentMode, currentProgress);
  const stepDur = 60 / bpm / 4;

  // Catch up cleanly if browser tab was backgrounded
  if (nextStepTime < musicCtx.currentTime - 0.25) {
    nextStepTime = musicCtx.currentTime + 0.04;
  }

  while (nextStepTime < musicCtx.currentTime + lookAheadSec) {
    scheduleStep(musicCtx, musicCompressor, currentStep, nextStepTime);
    nextStepTime += stepDur;
    currentStep = (currentStep + 1) % 64;
  }
}

/* ================= PUBLIC PLAYBACK API ================= */

export function syncWorkoutMusic(options: {
  active: boolean;
  mode: WorkoutMode;
  progress: number;
}): void {
  const { active, mode, progress } = options;
  currentMode = mode;
  currentProgress = Math.max(0, Math.min(1, Number.isFinite(progress) ? progress : 0));

  const shouldPlay = active && musicEnabled && isSoundEnabled();

  if (!shouldPlay) {
    stopWorkoutMusic();
    return;
  }

  const graph = ensureMusicGraph();
  if (!graph) return;

  const targetGain = mode === 'failure' ? 0.34 : 0.24 + currentProgress * 0.1;
  const now = graph.ctx.currentTime;
  graph.masterGain.gain.cancelScheduledValues(now);
  graph.masterGain.gain.setTargetAtTime(targetGain, now, 0.18);

  if (!isPlaying) {
    isPlaying = true;
    currentStep = 0;
    nextStepTime = now + 0.05;
    if (schedulerTimer !== null) {
      window.clearInterval(schedulerTimer);
    }
    schedulerTimer = window.setInterval(runScheduler, 25);
  }
}

export function stopWorkoutMusic(): void {
  isPlaying = false;
  if (schedulerTimer !== null) {
    window.clearInterval(schedulerTimer);
    schedulerTimer = null;
  }
  if (musicCtx && musicMasterGain) {
    const now = musicCtx.currentTime;
    musicMasterGain.gain.cancelScheduledValues(now);
    musicMasterGain.gain.setTargetAtTime(0.0001, now, 0.09);
  }
}
