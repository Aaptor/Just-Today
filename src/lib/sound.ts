const SOUND_KEY = 'daily_workout_sound_enabled_v1';

let audioCtx: AudioContext | null = null;
let noiseBuffer: AudioBuffer | null = null;
let soundEnabled = loadSoundEnabled();

// Warm, natural F-major pentatonic (marimba / kalimba register)
const MARIMBA_SCALE = [
  349.23, // F4
  392.0,  // G4
  440.0,  // A4
  523.25, // C5
  587.33, // D5
  698.46, // F5
  783.99, // G5
  880.0,  // A5
];

export function loadSoundEnabled(): boolean {
  try {
    const raw = localStorage.getItem(SOUND_KEY);
    if (raw === null) return true;
    return raw === 'true';
  } catch {
    return true;
  }
}

export function isSoundEnabled(): boolean {
  return soundEnabled;
}

export function setSoundEnabled(enabled: boolean): void {
  soundEnabled = enabled;
  try {
    localStorage.setItem(SOUND_KEY, String(enabled));
  } catch {
    // Ignore storage errors
  }
}

function getContext(): AudioContext | null {
  if (!soundEnabled || typeof window === 'undefined') return null;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!AudioCtx) return null;

  if (!audioCtx) {
    audioCtx = new AudioCtx();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {
      // Ignore autoplay resume errors
    });
  }
  return audioCtx;
}

function getNoiseBuffer(ctx: AudioContext): AudioBuffer {
  if (noiseBuffer && noiseBuffer.sampleRate === ctx.sampleRate) {
    return noiseBuffer;
  }
  const length = Math.floor(ctx.sampleRate * 0.5);
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  // Pink-ish softened noise for warm organic hits (less harsh white-noise hiss)
  let b0 = 0;
  let b1 = 0;
  let b2 = 0;
  for (let i = 0; i < length; i++) {
    const white = Math.random() * 2 - 1;
    b0 = 0.997 * b0 + white * 0.029;
    b1 = 0.985 * b1 + white * 0.032;
    b2 = 0.95 * b2 + white * 0.048;
    data[i] = Math.max(-1, Math.min(1, (b0 + b1 + b2 + white * 0.18) * 1.4));
  }
  noiseBuffer = buffer;
  return buffer;
}

/** Organic wooden mallet / marimba note with fast-decaying warm overtone */
function playMarimba(
  freq: number,
  options: { gain?: number; decay?: number; delay?: number } = {}
): void {
  const ctx = getContext();
  if (!ctx) return;

  const { gain = 0.12, decay = 0.24, delay = 0 } = options;
  const now = ctx.currentTime + delay;

  // Fundamental body (warm sine)
  const fund = ctx.createOscillator();
  const fundAmp = ctx.createGain();
  fund.type = 'sine';
  fund.frequency.setValueAtTime(freq, now);
  fundAmp.gain.setValueAtTime(0.0001, now);
  fundAmp.gain.linearRampToValueAtTime(gain, now + 0.004);
  fundAmp.gain.exponentialRampToValueAtTime(0.0001, now + decay);

  // Wooden bar 4th-harmonic overtone (very short knock)
  const overtone = ctx.createOscillator();
  const overAmp = ctx.createGain();
  overtone.type = 'sine';
  overtone.frequency.setValueAtTime(freq * 3.98, now);
  overAmp.gain.setValueAtTime(0.0001, now);
  overAmp.gain.linearRampToValueAtTime(gain * 0.22, now + 0.002);
  overAmp.gain.exponentialRampToValueAtTime(0.0001, now + 0.035);

  fund.connect(fundAmp);
  fundAmp.connect(ctx.destination);
  overtone.connect(overAmp);
  overAmp.connect(ctx.destination);

  fund.start(now);
  fund.stop(now + decay + 0.02);
  overtone.start(now);
  overtone.stop(now + 0.05);
}

/** Acoustic woodblock / physical wooden tap */
function playWoodTap(
  pitch: number,
  options: { gain?: number; delay?: number } = {}
): void {
  const ctx = getContext();
  if (!ctx) return;

  const { gain = 0.14, delay = 0 } = options;
  const now = ctx.currentTime + delay;

  // Hollow resonant wood cavity
  const osc = ctx.createOscillator();
  const filter = ctx.createBiquadFilter();
  const amp = ctx.createGain();

  osc.type = 'sine';
  osc.frequency.setValueAtTime(pitch * 1.06, now);
  osc.frequency.exponentialRampToValueAtTime(pitch, now + 0.032);

  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(pitch, now);
  filter.Q.setValueAtTime(2.2, now);

  amp.gain.setValueAtTime(0.0001, now);
  amp.gain.linearRampToValueAtTime(gain, now + 0.002);
  amp.gain.exponentialRampToValueAtTime(0.0001, now + 0.06);

  osc.connect(filter);
  filter.connect(amp);
  amp.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.075);

  // Tiny stick-on-wood transient
  playDrumBrush(0.022, { gain: gain * 0.45, cutoff: 1400, delay });
}

/** Soft organic membrane / stick / brush hit using pink noise */
function playDrumBrush(
  duration: number,
  options: {
    gain?: number;
    cutoff?: number;
    endCutoff?: number;
    delay?: number;
  } = {}
): void {
  const ctx = getContext();
  if (!ctx) return;

  const { gain = 0.12, cutoff = 1200, endCutoff = 320, delay = 0 } = options;
  const now = ctx.currentTime + delay;

  const src = ctx.createBufferSource();
  src.buffer = getNoiseBuffer(ctx);

  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(cutoff, now);
  filter.frequency.exponentialRampToValueAtTime(
    Math.max(120, endCutoff),
    now + duration
  );
  filter.Q.setValueAtTime(0.8, now);

  const amp = ctx.createGain();
  amp.gain.setValueAtTime(0.0001, now);
  amp.gain.linearRampToValueAtTime(gain, now + 0.003);
  amp.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  src.connect(filter);
  filter.connect(amp);
  amp.connect(ctx.destination);

  src.start(now);
  src.stop(now + duration + 0.02);
}

/** Deep acoustic taiko / kick drum membrane thump */
function playDrumBody(
  startFreq: number,
  endFreq: number,
  duration: number,
  gain: number,
  delay = 0
): void {
  const ctx = getContext();
  if (!ctx) return;

  const now = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();

  osc.type = 'sine';
  osc.frequency.setValueAtTime(startFreq, now);
  osc.frequency.exponentialRampToValueAtTime(endFreq, now + duration * 0.65);

  amp.gain.setValueAtTime(0.0001, now);
  amp.gain.linearRampToValueAtTime(gain, now + 0.004);
  amp.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  osc.connect(amp);
  amp.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + duration + 0.03);
}

/** Warm wooden click ascending gently across setup steps */
export function playStepSelect(stepIndex: number): void {
  const pitches = [460, 520, 590, 680];
  const pitch = pitches[Math.min(stepIndex, pitches.length - 1)];
  playWoodTap(pitch, { gain: 0.14 });
}

/** Tactile wooden toggle click (higher ON, lower muted OFF) */
export function playEquipToggle(active: boolean): void {
  playWoodTap(active ? 640 : 380, { gain: active ? 0.13 : 0.1 });
}

/** Soft low wooden back-tap */
export function playBack(): void {
  playWoodTap(340, { gain: 0.1 });
}

/** Organic woodblock countdown (3 · 2 · 1) into heavy taiko/snare slam on GO (0) */
export function playCountdownBeep(count: 3 | 2 | 1 | 0): void {
  if (count === 0) {
    // Deep acoustic taiko war-drum slam + crisp rim/snare crack
    playDrumBody(145, 42, 0.34, 0.34);
    playDrumBody(240, 78, 0.14, 0.14);
    playDrumBrush(0.16, { gain: 0.28, cutoff: 2600, endCutoff: 340 });
    playWoodTap(880, { gain: 0.14 });
    return;
  }

  // Clean dry acoustic woodblock beats (3, 2, 1)
  const pitch = count === 3 ? 520 : count === 2 ? 560 : 660;
  playWoodTap(pitch, { gain: 0.18 });
  playDrumBody(110, 68, 0.08, 0.08);
}

/** Satisfying warm marimba pluck + soft brush when clearing an exercise */
export function playExerciseClear(progressRatio: number): void {
  const idx = Math.min(
    MARIMBA_SCALE.length - 1,
    Math.floor(progressRatio * (MARIMBA_SCALE.length - 1))
  );
  const note = MARIMBA_SCALE[idx];
  playDrumBrush(0.045, { gain: 0.06, cutoff: 1600, endCutoff: 450 });
  playMarimba(note, { gain: 0.13, decay: 0.26 });
}

/** Quick double wood-tap shuffle */
export function playSwap(): void {
  playWoodTap(480, { gain: 0.1 });
  playWoodTap(620, { gain: 0.11, delay: 0.045 });
}

/** Soft muted drum-thud when removing with X */
export function playRemove(): void {
  playDrumBody(160, 75, 0.09, 0.13);
  playDrumBrush(0.035, { gain: 0.055, cutoff: 800, endCutoff: 240 });
}

/** Soft downward two-tap wooden rewind for Undo */
export function playUndo(): void {
  playWoodTap(560, { gain: 0.1 });
  playWoodTap(410, { gain: 0.11, delay: 0.048 });
}

/** Warm acoustic kalimba/marimba strum + gentle drum resonance on Stage Clear */
export function playStageClear(): void {
  playDrumBody(130, 58, 0.36, 0.18);
  const strum = [349.23, 440.0, 523.25, 698.46, 880.0];
  strum.forEach((freq, i) => {
    playMarimba(freq, {
      gain: i === strum.length - 1 ? 0.12 : 0.095,
      decay: 0.42,
      delay: i * 0.058,
    });
  });
}
