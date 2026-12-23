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

/** Launch power-up when tapping GO into the 3-second hype screen */
export function playLaunch(): void {
  playTone(220, 0.22, { type: 'sawtooth', gain: 0.045, endFreq: 660 });
  playTone(440, 0.14, { type: 'triangle', gain: 0.08, delay: 0.05, endFreq: 880 });
  playTone(659.25, 0.18, { type: 'sine', gain: 0.07, delay: 0.11, endFreq: 1046.5 });
}

/** Subtle digitized pulse tick on hype message cycle */
export function playHypeTick(): void {
  playTone(587.33, 0.05, { type: 'square', gain: 0.028, endFreq: 698.46 });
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
