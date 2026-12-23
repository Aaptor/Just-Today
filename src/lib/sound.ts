const SOUND_KEY = 'daily_workout_sound_enabled_v1';

let audioCtx: AudioContext | null = null;
let noiseBuffer: AudioBuffer | null = null;
let soundEnabled = loadSoundEnabled();

// Clean C-major pentatonic frequencies — every combo step sounds musical
const PENTATONIC = [
  523.25, // C5
  587.33, // D5
  659.25, // E5
  783.99, // G5
  880.0,  // A5
  1046.5, // C6
  1174.66,// D6
  1318.51,// E6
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
  const length = Math.floor(ctx.sampleRate * 0.4);
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) {
    data[i] = Math.random() * 2 - 1;
  }
  noiseBuffer = buffer;
  return buffer;
}

/** Clean low-pass filtered synth voice with snappy attack and zero harsh buzz */
function playVoice(
  freq: number,
  duration: number,
  options: {
    type?: OscillatorType;
    gain?: number;
    cutoff?: number;
    endFreq?: number;
    delay?: number;
  } = {}
): void {
  const ctx = getContext();
  if (!ctx) return;

  const {
    type = 'triangle',
    gain = 0.08,
    cutoff = 2400,
    endFreq,
    delay = 0,
  } = options;
  const now = ctx.currentTime + delay;

  const osc = ctx.createOscillator();
  const filter = ctx.createBiquadFilter();
  const amp = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  if (endFreq !== undefined) {
    osc.frequency.exponentialRampToValueAtTime(
      Math.max(24, endFreq),
      now + duration
    );
  }

  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(cutoff, now);
  filter.Q.setValueAtTime(0.7, now);

  amp.gain.setValueAtTime(0.0001, now);
  amp.gain.linearRampToValueAtTime(gain, now + 0.004);
  amp.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  osc.connect(filter);
  filter.connect(amp);
  amp.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + duration + 0.02);
}

/** Short filtered percussive click / transient snap */
function playNoiseTransient(
  duration: number,
  options: {
    gain?: number;
    startFreq?: number;
    endFreq?: number;
    q?: number;
    filterType?: BiquadFilterType;
    delay?: number;
  } = {}
): void {
  const ctx = getContext();
  if (!ctx) return;

  const {
    gain = 0.09,
    startFreq = 1800,
    endFreq = 600,
    q = 1.2,
    filterType = 'bandpass',
    delay = 0,
  } = options;
  const now = ctx.currentTime + delay;

  const src = ctx.createBufferSource();
  src.buffer = getNoiseBuffer(ctx);

  const filter = ctx.createBiquadFilter();
  filter.type = filterType;
  filter.frequency.setValueAtTime(startFreq, now);
  filter.frequency.exponentialRampToValueAtTime(
    Math.max(80, endFreq),
    now + duration
  );
  filter.Q.setValueAtTime(q, now);

  const amp = ctx.createGain();
  amp.gain.setValueAtTime(0.0001, now);
  amp.gain.linearRampToValueAtTime(gain, now + 0.002);
  amp.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  src.connect(filter);
  filter.connect(amp);
  amp.connect(ctx.destination);

  src.start(now);
  src.stop(now + duration + 0.015);
}

/** Snappy tactile UI click ascending cleanly on a pentatonic scale */
export function playStepSelect(stepIndex: number): void {
  const freq = PENTATONIC[Math.min(stepIndex, 3)];
  playNoiseTransient(0.022, { gain: 0.055, startFreq: 2800, endFreq: 1100 });
  playVoice(freq, 0.065, { type: 'triangle', gain: 0.075, cutoff: 1800 });
}

/** Equipment mechanical switch lock / release */
export function playEquipToggle(active: boolean): void {
  playNoiseTransient(0.02, { gain: 0.05, startFreq: active ? 3200 : 1400, endFreq: 800 });
  playVoice(active ? 659.25 : 392, 0.055, {
    type: 'triangle',
    gain: 0.065,
    cutoff: 1600,
  });
}

/** Crisp muted mechanical back-tick */
export function playBack(): void {
  playNoiseTransient(0.02, { gain: 0.045, startFreq: 1600, endFreq: 700 });
  playVoice(329.63, 0.05, { type: 'sine', gain: 0.06, cutoff: 1200 });
}

/** Clean start-light ticks (3, 2, 1) and heavy dry tactical impact on GO (0) */
export function playCountdownBeep(count: 3 | 2 | 1 | 0): void {
  if (count === 0) {
    // Crisp dry snap + deep cinematic sub-punch + clean bright confirmation hit
    playNoiseTransient(0.11, {
      gain: 0.22,
      startFreq: 2200,
      endFreq: 280,
      q: 0.9,
      filterType: 'bandpass',
    });
    playVoice(135, 0.22, {
      type: 'sine',
      gain: 0.22,
      cutoff: 420,
      endFreq: 38,
    });
    playVoice(190, 0.12, {
      type: 'triangle',
      gain: 0.1,
      cutoff: 900,
      endFreq: 55,
    });
    playVoice(783.99, 0.18, { type: 'triangle', gain: 0.07, cutoff: 2600 });
    playVoice(1046.5, 0.22, {
      type: 'sine',
      gain: 0.055,
      cutoff: 3200,
      delay: 0.015,
    });
    return;
  }

  // Tight, dry esports start-light tick (3 -> 2 -> 1)
  const note = count === 3 ? 440 : count === 2 ? 440 : 523.25;
  playNoiseTransient(0.018, { gain: 0.05, startFreq: 2600, endFreq: 1200 });
  playVoice(note, 0.085, { type: 'triangle', gain: 0.08, cutoff: 1700 });
}

/** Satisfying blade-slice + climbing pentatonic chime when clearing an exercise */
export function playExerciseClear(progressRatio: number): void {
  const idx = Math.min(
    PENTATONIC.length - 1,
    Math.floor(progressRatio * (PENTATONIC.length - 1))
  );
  const note = PENTATONIC[idx];

  // Quick air-slice transient
  playNoiseTransient(0.05, {
    gain: 0.065,
    startFreq: 3400,
    endFreq: 900,
    q: 1.4,
  });
  // Clean warm pop + fifth shimmer
  playVoice(note, 0.11, { type: 'triangle', gain: 0.085, cutoff: 2400 });
  playVoice(note * 1.5, 0.14, {
    type: 'sine',
    gain: 0.045,
    cutoff: 3000,
    delay: 0.03,
  });
}

/** Subtle double-click shuffle */
export function playSwap(): void {
  playNoiseTransient(0.018, { gain: 0.045, startFreq: 2400, endFreq: 1000 });
  playVoice(523.25, 0.045, { type: 'triangle', gain: 0.055, cutoff: 1600 });
  playVoice(659.25, 0.055, {
    type: 'triangle',
    gain: 0.06,
    cutoff: 1800,
    delay: 0.04,
  });
}

/** Short soft low thud on X remove */
export function playRemove(): void {
  playNoiseTransient(0.025, { gain: 0.05, startFreq: 1100, endFreq: 400 });
  playVoice(220, 0.07, {
    type: 'sine',
    gain: 0.075,
    cutoff: 800,
    endFreq: 140,
  });
}

/** Clean subtle two-tap rewind on Undo */
export function playUndo(): void {
  playVoice(587.33, 0.045, { type: 'triangle', gain: 0.055, cutoff: 1600 });
  playVoice(440, 0.06, {
    type: 'triangle',
    gain: 0.06,
    cutoff: 1400,
    delay: 0.04,
  });
}

/** Warm, crisp modern 3-note victory chord on Stage Clear */
export function playStageClear(): void {
  // Subtle bass anchor
  playVoice(130.81, 0.42, { type: 'sine', gain: 0.12, cutoff: 400 });
  // Rising warm major-9th arpeggio
  const chord = [523.25, 659.25, 783.99, 1174.66];
  chord.forEach((freq, i) => {
    playVoice(freq, 0.34, {
      type: 'triangle',
      gain: i === chord.length - 1 ? 0.075 : 0.065,
      cutoff: 2400,
      delay: i * 0.065,
    });
  });
}
