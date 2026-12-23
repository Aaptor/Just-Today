const SOUND_KEY = 'daily_workout_sound_enabled_v1';

let audioCtx: AudioContext | null = null;
let soundEnabled = loadSoundEnabled();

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

function playTone(
  freq: number,
  duration: number,
  options: {
    type?: OscillatorType;
    gain?: number;
    endFreq?: number;
    delay?: number;
  } = {}
): void {
  const ctx = getContext();
  if (!ctx) return;

  const { type = 'triangle', gain = 0.09, endFreq, delay = 0 } = options;
  const now = ctx.currentTime + delay;

  const osc = ctx.createOscillator();
  const amp = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  if (endFreq !== undefined) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
  }

  amp.gain.setValueAtTime(0.0001, now);
  amp.gain.linearRampToValueAtTime(gain, now + 0.008);
  amp.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  osc.connect(amp);
  amp.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + duration + 0.02);
}

/** Crisp climbing cyber-chirp as you progress through setup steps (0..3) */
export function playStepSelect(stepIndex: number): void {
  const baseNotes = [392, 466.16, 554.37, 659.25];
  const base = baseNotes[Math.min(stepIndex, baseNotes.length - 1)];
  playTone(base, 0.075, { type: 'triangle', gain: 0.09, endFreq: base * 1.18 });
  playTone(base * 1.5, 0.06, { type: 'sine', gain: 0.045, delay: 0.03 });
}

/** Equipment lock-in / release click */
export function playEquipToggle(active: boolean): void {
  if (active) {
    playTone(523.25, 0.065, { type: 'triangle', gain: 0.085, endFreq: 783.99 });
  } else {
    playTone(349.23, 0.055, { type: 'sine', gain: 0.06, endFreq: 246.94 });
  }
}

/** Subtle back button tick */
export function playBack(): void {
  playTone(330, 0.06, { type: 'triangle', gain: 0.06, endFreq: 247 });
}

/** Launch power-up when tapping GO into the launch screen */
export function playLaunch(): void {
  playTone(220, 0.22, { type: 'sawtooth', gain: 0.045, endFreq: 660 });
  playTone(440, 0.14, { type: 'triangle', gain: 0.08, delay: 0.05, endFreq: 880 });
  playTone(659.25, 0.18, { type: 'sine', gain: 0.07, delay: 0.11, endFreq: 1046.5 });
}

function makeDistortionCurve(amount: number): Float32Array<ArrayBuffer> {
  const samples = 256;
  const curve = new Float32Array(new ArrayBuffer(samples * 4));
  for (let i = 0; i < samples; i++) {
    const x = (i * 2) / samples - 1;
    curve[i] = ((3 + amount) * x * 20 * (Math.PI / 180)) / (Math.PI + amount * Math.abs(x));
  }
  return curve;
}

function playNoiseCrack(duration: number, gain: number): void {
  const ctx = getContext();
  if (!ctx) return;

  const bufferSize = Math.floor(ctx.sampleRate * duration);
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    data[i] = Math.random() * 2 - 1;
  }

  const noise = ctx.createBufferSource();
  noise.buffer = buffer;

  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(2400, ctx.currentTime);
  filter.frequency.exponentialRampToValueAtTime(320, ctx.currentTime + duration);
  filter.Q.setValueAtTime(1.1, ctx.currentTime);

  const shaper = ctx.createWaveShaper();
  shaper.curve = makeDistortionCurve(65);

  const amp = ctx.createGain();
  amp.gain.setValueAtTime(gain, ctx.currentTime);
  amp.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration);

  noise.connect(filter);
  filter.connect(shaper);
  shaper.connect(amp);
  amp.connect(ctx.destination);

  noise.start(ctx.currentTime);
  noise.stop(ctx.currentTime + duration + 0.02);
}

/** Arcade race-start countdown beep (3, 2, 1) and harsh cyber-railgun firing shot (0) */
export function playCountdownBeep(count: 3 | 2 | 1 | 0): void {
  if (count === 0) {
    // 1. Harsh metallic noise crack transient
    playNoiseCrack(0.18, 0.28);
    // 2. Aggressive pitch-dropping sawtooth recoil punch
    playTone(260, 0.22, { type: 'sawtooth', gain: 0.16, endFreq: 36 });
    playTone(130, 0.24, { type: 'square', gain: 0.12, endFreq: 28 });
    // 3. Biting detuned cyber-blast chord on top
    playTone(880, 0.22, { type: 'sawtooth', gain: 0.085, endFreq: 520 });
    playTone(896, 0.22, { type: 'square', gain: 0.075, endFreq: 532 });
    return;
  }
  // 3 -> 2 -> 1 crisp escalating digital countdown beeps
  const freqs: Record<3 | 2 | 1, number> = {
    3: 440,
    2: 493.88,
    1: 554.37,
  };
  const f = freqs[count];
  playTone(f, 0.14, { type: 'square', gain: 0.042 });
  playTone(f * 2, 0.12, { type: 'triangle', gain: 0.06, delay: 0.01 });
}

/** Satisfying escalating slash/chime when clearing an exercise tile */
export function playExerciseClear(progressRatio: number): void {
  // Pitch rises cleanly as you get closer to clearing the board
  const semitoneShift = Math.round(progressRatio * 7);
  const multiplier = Math.pow(2, semitoneShift / 12);
  const root = 440 * multiplier;

  playTone(root, 0.09, { type: 'triangle', gain: 0.095, endFreq: root * 1.25 });
  playTone(root * 1.5, 0.13, { type: 'sine', gain: 0.075, delay: 0.045 });
}

/** Quick digitized two-note shuffle blip */
export function playSwap(): void {
  playTone(493.88, 0.05, { type: 'square', gain: 0.035 });
  playTone(659.25, 0.065, { type: 'triangle', gain: 0.07, delay: 0.045 });
}

/** Clean short drop-tick when removing an exercise with X */
export function playRemove(): void {
  playTone(311.13, 0.075, { type: 'triangle', gain: 0.065, endFreq: 185 });
}

/** Crisp rewind blip for Undo */
export function playUndo(): void {
  playTone(587.33, 0.05, { type: 'triangle', gain: 0.065 });
  playTone(440, 0.07, { type: 'triangle', gain: 0.07, delay: 0.045 });
}

/** Euphoric 4-note rising cyber-arcade fanfare on Stage Clear */
export function playStageClear(): void {
  const notes = [523.25, 659.25, 783.99, 1046.5];
  notes.forEach((freq, i) => {
    playTone(freq, i === notes.length - 1 ? 0.36 : 0.14, {
      type: i === notes.length - 1 ? 'triangle' : 'square',
      gain: i === notes.length - 1 ? 0.1 : 0.042,
      delay: i * 0.075,
    });
  });
  // Soft shimmer overtone on the final chord
  playTone(1318.51, 0.34, { type: 'sine', gain: 0.05, delay: 0.23 });
}
