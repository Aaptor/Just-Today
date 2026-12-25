const SOUND_KEY = 'daily_workout_sound_enabled_v1';

let audioCtx: AudioContext | null = null;
let masterBus: AudioNode | null = null;
let noiseBuffer: AudioBuffer | null = null;
let soundEnabled = loadSoundEnabled();

// Energetic bright D-major pentatonic for tuned steel-bar chimes
const STEEL_CHIME_SCALE = [
  440.0,   // A4
  493.88,  // B4
  587.33,  // D5
  659.25,  // E5
  739.99,  // F#5
  880.0,   // A5
  987.77,  // B5
  1174.66, // D6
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

function getAudio(): { ctx: AudioContext; out: AudioNode } | null {
  if (!soundEnabled || typeof window === 'undefined') return null;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!AudioCtx) return null;

  if (!audioCtx) {
    audioCtx = new AudioCtx();
    const comp = audioCtx.createDynamicsCompressor();
    comp.threshold.setValueAtTime(-12, audioCtx.currentTime);
    comp.knee.setValueAtTime(14, audioCtx.currentTime);
    comp.ratio.setValueAtTime(4, audioCtx.currentTime);
    comp.attack.setValueAtTime(0.003, audioCtx.currentTime);
    comp.release.setValueAtTime(0.12, audioCtx.currentTime);
    comp.connect(audioCtx.destination);
    masterBus = comp;
  }

  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {
      // Ignore autoplay resume errors
    });
  }

  return { ctx: audioCtx, out: masterBus ?? audioCtx.destination };
}

function getNoiseBuffer(ctx: AudioContext): AudioBuffer {
  if (noiseBuffer && noiseBuffer.sampleRate === ctx.sampleRate) {
    return noiseBuffer;
  }
  const length = Math.floor(ctx.sampleRate * 0.45);
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) {
    data[i] = Math.random() * 2 - 1;
  }
  noiseBuffer = buffer;
  return buffer;
}

/** Bandpass noise striker transient (steel clink, leather slap, clapper hit) */
function playTransient(
  duration: number,
  options: {
    freq: number;
    q?: number;
    gain: number;
    delay?: number;
  }
): void {
  const audio = getAudio();
  if (!audio) return;
  const { ctx, out } = audio;

  const { freq, q = 1.6, gain, delay = 0 } = options;
  const now = ctx.currentTime + delay;

  const src = ctx.createBufferSource();
  src.buffer = getNoiseBuffer(ctx);

  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(freq, now);
  filter.Q.setValueAtTime(q, now);

  const amp = ctx.createGain();
  amp.gain.setValueAtTime(0.0001, now);
  amp.gain.linearRampToValueAtTime(gain, now + 0.0018);
  amp.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  src.connect(filter);
  filter.connect(amp);
  amp.connect(out);

  src.start(now);
  src.stop(now + duration + 0.02);
}

/** Physical weight-stack pin / knurled steel collar mechanical clack */
function playSteelClick(
  baseFreq: number,
  options: {
    gain?: number;
    decay?: number;
    delay?: number;
    thump?: boolean;
  } = {}
): void {
  const audio = getAudio();
  if (!audio) return;
  const { ctx, out } = audio;

  const { gain = 0.14, decay = 0.055, delay = 0, thump = true } = options;
  const now = ctx.currentTime + delay;

  // Inharmonic short metallic modes (steel pin / plate contact)
  const modes: [number, number, number][] = [
    [1.0, 0.55, 1.0],
    [2.31, 0.35, 0.72],
    [3.89, 0.18, 0.45],
  ];

  modes.forEach(([ratio, ampScale, decayScale]) => {
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(baseFreq * ratio, now);

    const modeDecay = decay * decayScale;
    amp.gain.setValueAtTime(0.0001, now);
    amp.gain.linearRampToValueAtTime(gain * ampScale, now + 0.0015);
    amp.gain.exponentialRampToValueAtTime(0.0001, now + modeDecay);

    osc.connect(amp);
    amp.connect(out);
    osc.start(now);
    osc.stop(now + modeDecay + 0.015);
  });

  // Sharp metal-on-metal contact tick
  playTransient(0.016, {
    freq: Math.min(5400, baseFreq * 4.2),
    q: 2.0,
    gain: gain * 0.7,
    delay,
  });

  // Grounded dead-stop mechanical body so clicks feel weighted, not tinny
  if (thump) {
    const body = ctx.createOscillator();
    const bodyAmp = ctx.createGain();
    body.type = 'sine';
    body.frequency.setValueAtTime(148, now);
    body.frequency.exponentialRampToValueAtTime(64, now + 0.032);
    bodyAmp.gain.setValueAtTime(0.0001, now);
    bodyAmp.gain.linearRampToValueAtTime(gain * 0.7, now + 0.002);
    bodyAmp.gain.exponentialRampToValueAtTime(0.0001, now + 0.04);

    body.connect(bodyAmp);
    bodyAmp.connect(out);
    body.start(now);
    body.stop(now + 0.055);
  }
}

/** Heavy-bag leather punch / rubber bumper-plate mat thud */
function playLeatherThud(
  options: {
    startFreq?: number;
    endFreq?: number;
    duration?: number;
    gain?: number;
    delay?: number;
  } = {}
): void {
  const audio = getAudio();
  if (!audio) return;
  const { ctx, out } = audio;

  const {
    startFreq = 124,
    endFreq = 42,
    duration = 0.14,
    gain = 0.24,
    delay = 0,
  } = options;
  const now = ctx.currentTime + delay;

  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(startFreq, now);
  osc.frequency.exponentialRampToValueAtTime(endFreq, now + duration * 0.7);

  amp.gain.setValueAtTime(0.0001, now);
  amp.gain.linearRampToValueAtTime(gain, now + 0.003);
  amp.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  osc.connect(amp);
  amp.connect(out);
  osc.start(now);
  osc.stop(now + duration + 0.025);

  // Leather/rubber surface slap
  playTransient(0.048, {
    freq: 620,
    q: 0.9,
    gain: gain * 0.65,
    delay,
  });
}

/** Authentic brass boxing ring bell with inharmonic partials and shimmer beat */
function playBoxingBell(
  options: {
    pitch?: number;
    gain?: number;
    decay?: number;
    delay?: number;
  } = {}
): void {
  const audio = getAudio();
  if (!audio) return;
  const { ctx, out } = audio;

  const { pitch = 815, gain = 0.22, decay = 0.95, delay = 0 } = options;
  const now = ctx.currentTime + delay;

  // Warm brass lowpass so overtones shimmer instead of sounding harsh
  const toneFilter = ctx.createBiquadFilter();
  toneFilter.type = 'lowpass';
  toneFilter.frequency.setValueAtTime(6400, now);
  toneFilter.frequency.exponentialRampToValueAtTime(2200, now + decay);
  toneFilter.connect(out);

  // Classic brass ring-bell inharmonic partial series
  const partials: [number, number, number][] = [
    [1.0, 0.55, 1.0],
    [1.0045, 0.28, 0.92], // slight detune for natural metal shimmer beating
    [2.0, 0.42, 0.72],
    [2.756, 0.3, 0.48],   // signature metallic bell tierce
    [4.07, 0.18, 0.3],
    [5.404, 0.1, 0.18],
  ];

  partials.forEach(([ratio, ampScale, decayScale]) => {
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(pitch * ratio, now);

    const pDecay = decay * decayScale;
    amp.gain.setValueAtTime(0.0001, now);
    amp.gain.linearRampToValueAtTime(gain * ampScale, now + 0.002);
    amp.gain.exponentialRampToValueAtTime(0.0001, now + pDecay);

    osc.connect(amp);
    amp.connect(toneFilter);
    osc.start(now);
    osc.stop(now + pDecay + 0.03);
  });

  // Crisp steel clapper impact
  playTransient(0.024, {
    freq: 4100,
    q: 1.5,
    gain: gain * 0.85,
    delay,
  });
}

/** Tuned steel-bar / iron-chime resonance for clearing a workout card */
function playSteelChime(
  freq: number,
  options: { gain?: number; decay?: number; delay?: number } = {}
): void {
  const audio = getAudio();
  if (!audio) return;
  const { ctx, out } = audio;

  const { gain = 0.15, decay = 0.36, delay = 0 } = options;
  const now = ctx.currentTime + delay;

  const partials: [number, number, number][] = [
    [1.0, 0.65, 1.0],
    [1.003, 0.25, 0.88],
    [2.756, 0.22, 0.34],
    [5.4, 0.08, 0.12],
  ];

  partials.forEach(([ratio, ampScale, decayScale]) => {
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq * ratio, now);

    const pDecay = decay * decayScale;
    amp.gain.setValueAtTime(0.0001, now);
    amp.gain.linearRampToValueAtTime(gain * ampScale, now + 0.0025);
    amp.gain.exponentialRampToValueAtTime(0.0001, now + pDecay);

    osc.connect(amp);
    amp.connect(out);
    osc.start(now);
    osc.stop(now + pDecay + 0.025);
  });

  playTransient(0.014, {
    freq: Math.min(4800, freq * 3.8),
    q: 2.2,
    gain: gain * 0.4,
    delay,
  });
}

/** Warm stadium brass horn swell for championship victory */
function playBrassHornChord(
  freqs: number[],
  options: { gain?: number; duration?: number; delay?: number } = {}
): void {
  const audio = getAudio();
  if (!audio) return;
  const { ctx, out } = audio;

  const { gain = 0.06, duration = 0.85, delay = 0 } = options;
  const now = ctx.currentTime + delay;

  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(420, now);
  filter.frequency.exponentialRampToValueAtTime(1650, now + 0.14);
  filter.frequency.exponentialRampToValueAtTime(620, now + duration);
  filter.Q.setValueAtTime(1.1, now);
  filter.connect(out);

  freqs.forEach((freq) => {
    [-0.0025, 0.0025].forEach((detuneRatio) => {
      const osc = ctx.createOscillator();
      const amp = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq * (1 + detuneRatio), now);

      amp.gain.setValueAtTime(0.0001, now);
      amp.gain.linearRampToValueAtTime(gain * 0.5, now + 0.055);
      amp.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(amp);
      amp.connect(filter);
      osc.start(now);
      osc.stop(now + duration + 0.04);
    });
  });
}

/** Heavy weight-stack pin lock-in climbing across setup steps */
export function playStepSelect(stepIndex: number): void {
  const pitches = [620, 740, 880, 1040];
  const pitch = pitches[Math.min(stepIndex, pitches.length - 1)];
  playSteelClick(pitch, { gain: 0.15, decay: 0.06, thump: true });
}

/** Barbell collar / carabiner snap ON, muffled bumper unlatch OFF */
export function playEquipToggle(active: boolean): void {
  if (active) {
    playSteelClick(760, { gain: 0.12, decay: 0.04, thump: true });
    playSteelClick(1160, { gain: 0.12, decay: 0.065, delay: 0.024, thump: false });
  } else {
    playSteelClick(420, { gain: 0.1, decay: 0.038, thump: true });
  }
}

/** Mechanical latch release for Back */
export function playBack(): void {
  playSteelClick(620, { gain: 0.09, decay: 0.035, thump: false });
  playSteelClick(410, { gain: 0.09, decay: 0.045, delay: 0.026, thump: true });
}

/** Heavy-bag stomp + iron clink countdown (3 · 2 · 1) into FIGHT BELL (DING-DING!) on GO */
export function playCountdownBeep(count: 3 | 2 | 1 | 0): void {
  if (count === 0) {
    // Unmistakable boxing ring bell double-strike + heavy ring-mat stomp
    playLeatherThud({ startFreq: 138, endFreq: 38, duration: 0.24, gain: 0.3 });
    playBoxingBell({ pitch: 820, gain: 0.24, decay: 0.55, delay: 0 });
    playBoxingBell({ pitch: 825, gain: 0.26, decay: 1.05, delay: 0.135 });
    return;
  }

  // Heavy rhythmic glove-tap / iron clack building tension
  const pitch = count === 3 ? 680 : count === 2 ? 790 : 940;
  playLeatherThud({ startFreq: 112, endFreq: 48, duration: 0.11, gain: 0.18 });
  playSteelClick(pitch, { gain: 0.18, decay: 0.085, thump: false });
}

/** Heavy-bag punch impact + rising tuned steel chime when clearing an exercise */
export function playExerciseClear(progressRatio: number): void {
  const idx = Math.min(
    STEEL_CHIME_SCALE.length - 1,
    Math.floor(progressRatio * (STEEL_CHIME_SCALE.length - 1))
  );
  const note = STEEL_CHIME_SCALE[idx];
  playLeatherThud({ startFreq: 130, endFreq: 48, duration: 0.1, gain: 0.19 });
  playSteelChime(note, { gain: 0.16, decay: 0.34, delay: 0.015 });
}

/** Crisp 3-tooth mechanical bench-pin ratchet click for Swap */
export function playSwap(): void {
  playSteelClick(580, { gain: 0.09, decay: 0.028, thump: false });
  playSteelClick(760, { gain: 0.1, decay: 0.032, delay: 0.024, thump: false });
  playSteelClick(980, { gain: 0.11, decay: 0.05, delay: 0.048, thump: true });
}

/** Heavy rubber bumper-plate drop on the gym floor when removing with X */
export function playRemove(): void {
  playLeatherThud({ startFreq: 118, endFreq: 38, duration: 0.15, gain: 0.24 });
}

/** Reverse 2-tooth mechanical ratchet click for Undo */
export function playUndo(): void {
  playSteelClick(880, { gain: 0.1, decay: 0.035, thump: false });
  playSteelClick(540, { gain: 0.11, decay: 0.05, delay: 0.036, thump: true });
}

/** Dramatic widescreen interrupt sting (vinyl tape-stop pitch drop + low tension sub) */
export function playCutsceneSting(): void {
  const audio = getAudio();
  if (!audio) return;
  const { ctx, out } = audio;
  const now = ctx.currentTime;

  // Pitch-dropping tension tone (record-scratch / film freeze)
  const osc = ctx.createOscillator();
  const filter = ctx.createBiquadFilter();
  const amp = ctx.createGain();
  osc.type = 'sawtooth';
  osc.frequency.setValueAtTime(340, now);
  osc.frequency.exponentialRampToValueAtTime(52, now + 0.24);

  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(1600, now);
  filter.frequency.exponentialRampToValueAtTime(180, now + 0.24);

  amp.gain.setValueAtTime(0.0001, now);
  amp.gain.linearRampToValueAtTime(0.16, now + 0.01);
  amp.gain.exponentialRampToValueAtTime(0.0001, now + 0.26);

  osc.connect(filter);
  filter.connect(amp);
  amp.connect(out);
  osc.start(now);
  osc.stop(now + 0.28);

  playTransient(0.05, { freq: 2400, q: 1.4, gain: 0.14 });
}

/** Heavy collar-grab yoink: air rush + leather slam + sharp iron clamp */
export function playGrabYoink(): void {
  playTransient(0.09, { freq: 1100, q: 0.65, gain: 0.26, delay: 0 });
  playLeatherThud({
    startFreq: 180,
    endFreq: 38,
    duration: 0.22,
    gain: 0.36,
    delay: 0.025,
  });
  playSteelClick(540, { gain: 0.2, decay: 0.085, delay: 0.03, thump: false });
  playSteelClick(980, { gain: 0.14, decay: 0.06, delay: 0.055, thump: false });
}

/** Punchy comic dialogue slam (heavier double-impact on the close-up punchline shake) */
export function playMascotShout(isPunchline = false): void {
  if (isPunchline) {
    playLeatherThud({
      startFreq: 162,
      endFreq: 46,
      duration: 0.15,
      gain: 0.28,
    });
    playSteelClick(860, { gain: 0.16, decay: 0.055, delay: 0.015, thump: false });
    playLeatherThud({
      startFreq: 130,
      endFreq: 52,
      duration: 0.09,
      gain: 0.16,
      delay: 0.09,
    });
    return;
  }

  playLeatherThud({
    startFreq: 136,
    endFreq: 54,
    duration: 0.1,
    gain: 0.21,
  });
  playSteelClick(680, { gain: 0.12, decay: 0.045, thump: false });
}

/** Tiny deadpan silence exhale when the mascot snaps back to solemn */
export function playDeadpanSigh(): void {
  playTransient(0.11, { freq: 480, q: 0.9, gain: 0.085, delay: 0 });
  playSteelClick(340, { gain: 0.065, decay: 0.03, delay: 0.02, thump: false });
}

/** Quiet skeptical low two-note chime when the mascot notices it's "you" */
export function playDisappointedNotice(): void {
  const audio = getAudio();
  if (!audio) return;
  const { ctx, out } = audio;
  const now = ctx.currentTime;

  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(246.94, now); // B3
  osc.frequency.exponentialRampToValueAtTime(207.65, now + 0.28); // G#3 dry drop

  amp.gain.setValueAtTime(0.0001, now);
  amp.gain.linearRampToValueAtTime(0.11, now + 0.025);
  amp.gain.exponentialRampToValueAtTime(0.0001, now + 0.34);

  osc.connect(amp);
  amp.connect(out);
  osc.start(now);
  osc.stop(now + 0.36);
}

/** Reluctant slow collar pick-up: gentle fabric rustle + muted low lift thud */
export function playReluctantLift(): void {
  playTransient(0.14, { freq: 720, q: 0.7, gain: 0.14, delay: 0 });
  playLeatherThud({
    startFreq: 112,
    endFreq: 54,
    duration: 0.2,
    gain: 0.2,
    delay: 0.04,
  });
  playSteelClick(420, { gain: 0.08, decay: 0.05, delay: 0.05, thump: false });
}

/** Long weary disappointed exhale + descending flat trombone-like groan */
export function playHeavyExhale(): void {
  const audio = getAudio();
  if (!audio) return;
  const { ctx, out } = audio;
  const now = ctx.currentTime;

  // Soft breathy air sigh
  playTransient(0.32, { freq: 560, q: 0.65, gain: 0.095, delay: 0.02 });

  // Subtle weary descending muted brass groan (very dry, comedic)
  const osc = ctx.createOscillator();
  const filter = ctx.createBiquadFilter();
  const amp = ctx.createGain();

  osc.type = 'triangle';
  osc.frequency.setValueAtTime(196, now); // G3
  osc.frequency.exponentialRampToValueAtTime(138.59, now + 0.36); // C#3 flat droop

  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(520, now);
  filter.frequency.exponentialRampToValueAtTime(220, now + 0.36);

  amp.gain.setValueAtTime(0.0001, now);
  amp.gain.linearRampToValueAtTime(0.11, now + 0.04);
  amp.gain.exponentialRampToValueAtTime(0.0001, now + 0.42);

  osc.connect(filter);
  filter.connect(amp);
  amp.connect(out);
  osc.start(now);
  osc.stop(now + 0.45);
}

/** Cushioned drop-and-set-down thud when your trainers hit the floor */
export function playPutDown(): void {
  playTransient(0.085, { freq: 560, q: 0.75, gain: 0.14, delay: 0 });
  playLeatherThud({
    startFreq: 118,
    endFreq: 36,
    duration: 0.19,
    gain: 0.29,
    delay: 0.15,
  });
  playSteelClick(420, { gain: 0.08, decay: 0.04, delay: 0.17, thump: false });
}

/** Championship triple boxing ring bell (DING-DING-DING!) + warm brass horn swell */
export function playStageClear(): void {
  playLeatherThud({ startFreq: 132, endFreq: 40, duration: 0.28, gain: 0.22 });
  playBoxingBell({ pitch: 820, gain: 0.2, decay: 0.42, delay: 0 });
  playBoxingBell({ pitch: 824, gain: 0.22, decay: 0.42, delay: 0.145 });
  playBoxingBell({ pitch: 830, gain: 0.26, decay: 1.25, delay: 0.29 });
  playBrassHornChord([293.66, 369.99, 440.0, 587.33], {
    gain: 0.058,
    duration: 1.05,
    delay: 0.18,
  });
}

/** Tactile poke sound that escalates as Clive loses his temper (tier 1 -> 2 -> 3) */
export function playClivePoke(tier: 1 | 2 | 3): void {
  const audio = getAudio();
  if (!audio) return;
  const { ctx, out } = audio;
  const now = ctx.currentTime;

  // Fleshy poke pop
  playLeatherThud({
    startFreq: tier === 3 ? 210 : tier === 2 ? 175 : 145,
    endFreq: 52,
    duration: 0.09,
    gain: tier === 3 ? 0.34 : 0.24,
  });

  // Irritated dry grunt / angry squawk that rises in grit with tier
  const osc = ctx.createOscillator();
  const filter = ctx.createBiquadFilter();
  const amp = ctx.createGain();

  osc.type = tier === 1 ? 'triangle' : 'sawtooth';
  const baseFreq = tier === 1 ? 185 : tier === 2 ? 235 : 310;
  osc.frequency.setValueAtTime(baseFreq, now + 0.02);
  osc.frequency.exponentialRampToValueAtTime(
    tier === 3 ? 128 : baseFreq * 0.68,
    now + (tier === 3 ? 0.24 : 0.14)
  );

  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(tier === 3 ? 1150 : 680, now + 0.02);
  filter.Q.setValueAtTime(tier === 3 ? 2.4 : 1.5, now + 0.02);

  amp.gain.setValueAtTime(0.0001, now + 0.015);
  amp.gain.linearRampToValueAtTime(
    tier === 3 ? 0.18 : tier === 2 ? 0.13 : 0.09,
    now + 0.035
  );
  amp.gain.exponentialRampToValueAtTime(
    0.0001,
    now + (tier === 3 ? 0.26 : 0.16)
  );

  osc.connect(filter);
  filter.connect(amp);
  amp.connect(out);
  osc.start(now + 0.015);
  osc.stop(now + 0.28);

  // On meltdown pokes, add a sharp PE-whistle burst!
  if (tier === 3) {
    const wOsc = ctx.createOscillator();
    const wAmp = ctx.createGain();
    wOsc.type = 'sine';
    wOsc.frequency.setValueAtTime(2680, now + 0.03);
    wOsc.frequency.setValueAtTime(2840, now + 0.065);
    wOsc.frequency.setValueAtTime(2650, now + 0.1);
    wAmp.gain.setValueAtTime(0.0001, now + 0.025);
    wAmp.gain.linearRampToValueAtTime(0.095, now + 0.04);
    wAmp.gain.exponentialRampToValueAtTime(0.0001, now + 0.17);
    wOsc.connect(wAmp);
    wAmp.connect(out);
    wOsc.start(now + 0.025);
    wOsc.stop(now + 0.19);
  }
}

/** Mechanical VHS cassette clunk + warm analog tape motor whir */
export function playVhsInsert(): void {
  playLeatherThud({ startFreq: 130, endFreq: 48, duration: 0.12, gain: 0.24 });
  playSteelClick(520, { gain: 0.14, decay: 0.04, delay: 0.07, thump: false });
  playTransient(0.28, { freq: 1400, q: 0.8, gain: 0.06, delay: 0.11 });
}

/** Violent VHS tape-snap glitch: static burst + pitch-diving analog groan */
export function playVhsGlitch(): void {
  const audio = getAudio();
  if (!audio) return;
  const { ctx, out } = audio;
  const now = ctx.currentTime;

  playTransient(0.22, { freq: 2400, q: 1.1, gain: 0.22, delay: 0 });
  playTransient(0.16, { freq: 920, q: 1.8, gain: 0.18, delay: 0.09 });
  playLeatherThud({
    startFreq: 165,
    endFreq: 38,
    duration: 0.24,
    gain: 0.3,
    delay: 0.06,
  });

  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = 'sawtooth';
  osc.frequency.setValueAtTime(420, now);
  osc.frequency.exponentialRampToValueAtTime(72, now + 0.24);
  amp.gain.setValueAtTime(0.0001, now);
  amp.gain.linearRampToValueAtTime(0.11, now + 0.02);
  amp.gain.exponentialRampToValueAtTime(0.0001, now + 0.26);
  osc.connect(amp);
  amp.connect(out);
  osc.start(now);
  osc.stop(now + 0.28);
}

/** Retro arcade VS. showdown steel-blade clash + PE whistle blast */
export function playArcadeClash(): void {
  const audio = getAudio();
  if (!audio) return;
  const { ctx, out } = audio;
  const now = ctx.currentTime;

  playLeatherThud({ startFreq: 195, endFreq: 42, duration: 0.22, gain: 0.34 });
  playSteelClick(980, { gain: 0.2, decay: 0.08, delay: 0.01, thump: false });
  playSteelClick(1460, { gain: 0.14, decay: 0.11, delay: 0.04, thump: false });

  // Crisp short PE whistle accent
  const wOsc = ctx.createOscillator();
  const wAmp = ctx.createGain();
  wOsc.type = 'sine';
  wOsc.frequency.setValueAtTime(2720, now + 0.04);
  wOsc.frequency.setValueAtTime(2860, now + 0.09);
  wOsc.frequency.setValueAtTime(2680, now + 0.14);
  wAmp.gain.setValueAtTime(0.0001, now + 0.035);
  wAmp.gain.linearRampToValueAtTime(0.085, now + 0.055);
  wAmp.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);
  wOsc.connect(wAmp);
  wAmp.connect(out);
  wOsc.start(now + 0.035);
  wOsc.stop(now + 0.24);
}

/** Crisp rising mechanical counter tick as points roll up into the player's bank */
export function playPointsDepositTick(progress: number): void {
  const clamped = Math.max(0, Math.min(1, progress));
  const idx = Math.min(
    STEEL_CHIME_SCALE.length - 1,
    Math.floor(clamped * (STEEL_CHIME_SCALE.length - 1))
  );
  const baseFreq = STEEL_CHIME_SCALE[idx] * (1 + clamped * 0.12);
  playSteelClick(baseFreq, { gain: 0.085, decay: 0.032, thump: false });
}

/** Heavy cash-register / barbell lock-in chord when banked points finish tallying */
export function playPointsDepositFinish(): void {
  playLeatherThud({ startFreq: 150, endFreq: 44, duration: 0.16, gain: 0.24 });
  playSteelChime(880.0, { gain: 0.17, decay: 0.42, delay: 0 });
  playSteelChime(1174.66, { gain: 0.2, decay: 0.68, delay: 0.075 });
  playSteelClick(1480, { gain: 0.12, decay: 0.055, delay: 0.07, thump: false });
}

/**
 * Crisp tactical retro radar / optical-crosshair target-lock sonar ticks (3 -> 2 -> 1)
 * culminating on 0 (GO) in a sharp sniper-scope double-chirp lock confirmation + retro fire snap.
 */
export function playCrosshairLockTick(count: 3 | 2 | 1 | 0): void {
  const audio = getAudio();
  if (!audio) return;
  const { ctx, out } = audio;
  const now = ctx.currentTime;

  if (count === 0) {
    // Locked-on sniper-scope double-chirp confirmation (E6 -> G6, then A6)
    const chirps: {
      delay: number;
      startFreq: number;
      endFreq: number;
      duration: number;
      gain: number;
    }[] = [
      { delay: 0, startFreq: 1318.51, endFreq: 1567.98, duration: 0.052, gain: 0.088 },
      { delay: 0.058, startFreq: 1760.0, endFreq: 1760.0, duration: 0.135, gain: 0.095 },
    ];

    chirps.forEach(({ delay, startFreq, endFreq, duration, gain }) => {
      const t0 = now + delay;

      // Retro square telemetry chirp through tight bandpass
      const sq = ctx.createOscillator();
      const sqFilter = ctx.createBiquadFilter();
      const sqAmp = ctx.createGain();
      sq.type = 'square';
      sq.frequency.setValueAtTime(startFreq, t0);
      if (endFreq !== startFreq) {
        sq.frequency.exponentialRampToValueAtTime(endFreq, t0 + duration * 0.65);
      }

      sqFilter.type = 'bandpass';
      sqFilter.frequency.setValueAtTime(endFreq * 1.15, t0);
      sqFilter.Q.setValueAtTime(1.8, t0);

      sqAmp.gain.setValueAtTime(0.0001, t0);
      sqAmp.gain.linearRampToValueAtTime(gain, t0 + 0.002);
      sqAmp.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);

      sq.connect(sqFilter);
      sqFilter.connect(sqAmp);
      sqAmp.connect(out);
      sq.start(t0);
      sq.stop(t0 + duration + 0.015);

      // Clean triangle optical ring harmonic
      const tri = ctx.createOscillator();
      const triAmp = ctx.createGain();
      tri.type = 'triangle';
      tri.frequency.setValueAtTime(endFreq * 0.5, t0);

      triAmp.gain.setValueAtTime(0.0001, t0);
      triAmp.gain.linearRampToValueAtTime(gain * 0.85, t0 + 0.002);
      triAmp.gain.exponentialRampToValueAtTime(0.0001, t0 + duration * 1.1);

      tri.connect(triAmp);
      triAmp.connect(out);
      tri.start(t0);
      tri.stop(t0 + duration * 1.1 + 0.015);
    });

    // Crisp retro fire snap synchronized with lock confirmation
    const fireTime = now + 0.056;
    playTransient(0.028, { freq: 3800, q: 1.5, gain: 0.2, delay: 0.056 });
    playTransient(0.052, { freq: 1320, q: 1.1, gain: 0.17, delay: 0.058 });

    const snap = ctx.createOscillator();
    const snapAmp = ctx.createGain();
    snap.type = 'triangle';
    snap.frequency.setValueAtTime(245, fireTime);
    snap.frequency.exponentialRampToValueAtTime(56, fireTime + 0.095);

    snapAmp.gain.setValueAtTime(0.0001, fireTime);
    snapAmp.gain.linearRampToValueAtTime(0.22, fireTime + 0.0025);
    snapAmp.gain.exponentialRampToValueAtTime(0.0001, fireTime + 0.115);

    snap.connect(snapAmp);
    snapAmp.connect(out);
    snap.start(fireTime);
    snap.stop(fireTime + 0.13);
    return;
  }

  // Tightening radar / optical-crosshair lock blips for 3 -> 2 -> 1
  const spec =
    count === 3
      ? { freq: 740.0, decay: 0.095, shutterFreq: 4300, gain: 0.072 }
      : count === 2
        ? { freq: 932.33, decay: 0.082, shutterFreq: 5000, gain: 0.08 }
        : { freq: 1174.66, decay: 0.068, shutterFreq: 5800, gain: 0.09 };

  // Primary retro square reticle blip with micro-detent pitch lock
  const sq = ctx.createOscillator();
  const sqFilter = ctx.createBiquadFilter();
  const sqAmp = ctx.createGain();
  sq.type = 'square';
  sq.frequency.setValueAtTime(spec.freq * 1.035, now);
  sq.frequency.exponentialRampToValueAtTime(spec.freq, now + 0.012);

  sqFilter.type = 'bandpass';
  sqFilter.frequency.setValueAtTime(spec.freq * 1.35, now);
  sqFilter.Q.setValueAtTime(2.2, now);

  sqAmp.gain.setValueAtTime(0.0001, now);
  sqAmp.gain.linearRampToValueAtTime(spec.gain, now + 0.0018);
  sqAmp.gain.exponentialRampToValueAtTime(0.0001, now + spec.decay);

  sq.connect(sqFilter);
  sqFilter.connect(sqAmp);
  sqAmp.connect(out);
  sq.start(now);
  sq.stop(now + spec.decay + 0.015);

  // Precision triangle sonar ping layered cleanly on top
  const tri = ctx.createOscillator();
  const triAmp = ctx.createGain();
  tri.type = 'triangle';
  tri.frequency.setValueAtTime(spec.freq * 1.5, now);

  triAmp.gain.setValueAtTime(0.0001, now);
  triAmp.gain.linearRampToValueAtTime(spec.gain * 0.72, now + 0.002);
  triAmp.gain.exponentialRampToValueAtTime(0.0001, now + spec.decay * 0.88);

  tri.connect(triAmp);
  triAmp.connect(out);
  tri.start(now);
  tri.stop(now + spec.decay + 0.015);

  // Subtle high-precision optical aperture shutter click
  playTransient(0.014, {
    freq: spec.shutterFreq,
    q: 2.6,
    gain: 0.135,
    delay: 0,
  });

  // Tight mechanical reticle detent pulse
  const detent = ctx.createOscillator();
  const detentAmp = ctx.createGain();
  detent.type = 'sine';
  detent.frequency.setValueAtTime(168, now);
  detent.frequency.exponentialRampToValueAtTime(76, now + 0.026);
  detentAmp.gain.setValueAtTime(0.0001, now);
  detentAmp.gain.linearRampToValueAtTime(0.11, now + 0.0018);
  detentAmp.gain.exponentialRampToValueAtTime(0.0001, now + 0.032);

  detent.connect(detentAmp);
  detentAmp.connect(out);
  detent.start(now);
  detent.stop(now + 0.045);
}
