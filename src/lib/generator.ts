import { EXERCISES } from '../data/exercises';
import type {
  Difficulty,
  DurationMinutes,
  Equipment,
  Exercise,
  LocationPreset,
  MovementPattern,
  MovementSubType,
  PlannedExercise,
  WorkoutMode,
  WorkoutPreferences,
} from '../types';

export const LOCATION_PRESETS: Record<
  LocationPreset,
  {
    label: string;
    hint: string;
    defaultEquipment: Equipment[];
    quietOnly: boolean;
    compactSpace: boolean;
  }
> = {
  home: {
    label: 'Home',
    hint: 'Living room or bedroom',
    defaultEquipment: ['bodyweight'],
    quietOnly: false,
    compactSpace: false,
  },
  quiet: {
    label: 'Quiet / Small Space',
    hint: 'No jumping, tiny footprint',
    defaultEquipment: ['bodyweight'],
    quietOnly: true,
    compactSpace: true,
  },
  gym: {
    label: 'Gym',
    hint: 'Machines, weights & cables',
    defaultEquipment: ['bodyweight', 'dumbbells', 'pullup-bar', 'full-gym'],
    quietOnly: false,
    compactSpace: false,
  },
  outdoors: {
    label: 'Outdoors',
    hint: 'Park, yard, or open space',
    defaultEquipment: ['bodyweight', 'pullup-bar'],
    quietOnly: false,
    compactSpace: false,
  },
};

export const PATTERN_LABELS: Record<MovementPattern, string> = {
  push: 'Push',
  pull: 'Pull',
  squat: 'Legs',
  hinge: 'Glutes & Back',
  core: 'Core',
  conditioning: 'Finisher',
};

interface SlotSpec {
  pattern: MovementPattern;
  preferredSubType?: MovementSubType;
}

/**
 * NSCA-aligned full-body sequencing:
 * 1. Bilateral multi-joint compounds first while fresh
 * 2. Alternate Lower <-> Upper to manage local fatigue
 * 3. Pair Horizontal + Vertical upper planes & Bilateral + Unilateral lower stances
 * 4. Spine-stabilizing Core & Conditioning strictly last
 */
const DURATION_SLOTS: Record<DurationMinutes, SlotSpec[]> = {
  20: [
    { pattern: 'squat', preferredSubType: 'bilateral' },
    { pattern: 'push', preferredSubType: 'horizontal' },
    { pattern: 'hinge', preferredSubType: 'bilateral' },
    { pattern: 'pull', preferredSubType: 'horizontal' },
    { pattern: 'core', preferredSubType: 'anti-rotation' },
  ],
  40: [
    { pattern: 'squat', preferredSubType: 'bilateral' },
    { pattern: 'push', preferredSubType: 'horizontal' },
    { pattern: 'hinge', preferredSubType: 'bilateral' },
    { pattern: 'pull', preferredSubType: 'vertical' },
    { pattern: 'core', preferredSubType: 'anti-extension' },
    { pattern: 'conditioning', preferredSubType: 'carry' },
  ],
  60: [
    { pattern: 'squat', preferredSubType: 'bilateral' },
    { pattern: 'push', preferredSubType: 'horizontal' },
    { pattern: 'hinge', preferredSubType: 'bilateral' },
    { pattern: 'pull', preferredSubType: 'vertical' },
    { pattern: 'squat', preferredSubType: 'unilateral' },
    { pattern: 'push', preferredSubType: 'vertical' },
    { pattern: 'pull', preferredSubType: 'horizontal' },
    { pattern: 'core', preferredSubType: 'anti-rotation' },
  ],
  90: [
    { pattern: 'squat', preferredSubType: 'bilateral' },
    { pattern: 'push', preferredSubType: 'horizontal' },
    { pattern: 'hinge', preferredSubType: 'bilateral' },
    { pattern: 'pull', preferredSubType: 'vertical' },
    { pattern: 'squat', preferredSubType: 'unilateral' },
    { pattern: 'push', preferredSubType: 'vertical' },
    { pattern: 'hinge', preferredSubType: 'unilateral' },
    { pattern: 'pull', preferredSubType: 'horizontal' },
    { pattern: 'core', preferredSubType: 'anti-rotation' },
    { pattern: 'conditioning', preferredSubType: 'carry' },
  ],
};

/**
 * Failure Mode (High-Intensity / Low-Volume):
 * Exactly 4 big multi-joint full-body compounds — 2 all-out sets each,
 * built to push cleanly to true muscular failure on set 2 with zero filler.
 */
const FAILURE_SLOTS: SlotSpec[] = [
  { pattern: 'squat', preferredSubType: 'bilateral' },
  { pattern: 'push', preferredSubType: 'horizontal' },
  { pattern: 'hinge', preferredSubType: 'bilateral' },
  { pattern: 'pull', preferredSubType: 'vertical' },
];

export function getPlannedExerciseCount(
  duration: DurationMinutes,
  mode: WorkoutMode = 'standard'
): number {
  if (mode === 'failure') return FAILURE_SLOTS.length;
  return DURATION_SLOTS[duration].length;
}

export function getPlannedSetCount(
  duration: DurationMinutes,
  difficulty: Difficulty,
  mode: WorkoutMode = 'standard'
): number {
  const slots = mode === 'failure' ? FAILURE_SLOTS : DURATION_SLOTS[duration];
  return slots.reduce(
    (sum, slot) =>
      sum + getSetsForPattern(slot.pattern, duration, difficulty, mode),
    0
  );
}

export function formatDurationShort(duration: DurationMinutes): string {
  if (duration === 60) return '1h';
  if (duration === 90) return '1h 30';
  return `${duration}m`;
}

/** Deterministic FNV-1a 32-bit string hash */
function hashString(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** Deterministic Mulberry32 PRNG returning [0, 1) */
function createSeededRng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function createSessionSeed(): number {
  return Math.floor(Math.random() * 1_000_000_000);
}

export function getPreferencesKey(prefs: WorkoutPreferences): string {
  const sortedEq = [...prefs.equipment].sort().join(',');
  const mode = prefs.mode ?? 'standard';
  if (mode === 'failure') {
    return `failure|${prefs.location}|${sortedEq}`;
  }
  return `${prefs.difficulty}|${prefs.duration}|${prefs.location}|${sortedEq}`;
}

/**
 * Evidence-based per-exercise set counts capped strictly at 2–3 sets so every
 * session stays crisp and high-effort without junk-volume fatigue:
 * - Easy:   2 sets across every move
 * - Medium: 2 sets on shorter runs (20m/40m) & finishers; 3 sets on compounds for 60m/90m
 * - Hard:   3 sets on all compounds, 2 sets on core/conditioning finishers
 * - Brutal: 3 sets on every move including finishers
 */
function getSetsForPattern(
  pattern: MovementPattern,
  duration: DurationMinutes,
  difficulty: Difficulty,
  mode: WorkoutMode = 'standard'
): number {
  if (mode === 'failure') {
    return 2;
  }

  const isFinisher = pattern === 'core' || pattern === 'conditioning';

  if (difficulty === 'brutal') {
    return 3;
  }

  if (difficulty === 'hard') {
    return isFinisher ? 2 : 3;
  }

  if (difficulty === 'medium') {
    if (duration === 20 || duration === 40) {
      return 2;
    }
    return isFinisher ? 2 : 3;
  }

  // Easy: steady 2 sets across all moves
  return 2;
}

function getSetsForExercise(
  exercise: Exercise,
  duration: DurationMinutes,
  difficulty: Difficulty,
  mode: WorkoutMode = 'standard'
): number {
  return getSetsForPattern(exercise.pattern, duration, difficulty, mode);
}

/**
 * Evidence-based repetition & duration targets tailored to movement load profile
 * and smoothly graduated across Easy / Medium / Hard / Brutal:
 * - Strength compounds (pull-ups, heavy hinges, overhead press): 6 / 8 / 10 / 12 reps
 * - Hypertrophy compounds (squats, rows, push-ups, RDLs):        8 / 10 / 12 / 15 reps
 * - Endurance / postural accessories (face pulls, bridges):     12 / 15 / 18 / 20 reps
 * - Isometric holds & carries:                                  25 / 35 / 45 / 55 sec
 */
function getTargetLabel(
  exercise: Exercise,
  difficulty: Difficulty,
  mode: WorkoutMode = 'standard'
): string {
  if (mode === 'failure') {
    return 'TO FAILURE';
  }

  if (exercise.prescriptionType === 'seconds' || exercise.loadProfile === 'isometric') {
    const secsByDiff: Record<Difficulty, number> = {
      easy: 25,
      medium: 35,
      hard: 45,
      brutal: 55,
    };
    return `${secsByDiff[difficulty]} sec`;
  }

  if (exercise.prescriptionType === 'per-side') {
    if (exercise.loadProfile === 'strength') {
      const repsByDiff: Record<Difficulty, number> = {
        easy: 4,
        medium: 6,
        hard: 8,
        brutal: 10,
      };
      return `${repsByDiff[difficulty]} / side`;
    }
    if (exercise.loadProfile === 'endurance') {
      const repsByDiff: Record<Difficulty, number> = {
        easy: 10,
        medium: 13,
        hard: 16,
        brutal: 18,
      };
      return `${repsByDiff[difficulty]} / side`;
    }
    const repsByDiff: Record<Difficulty, number> = {
      easy: 8,
      medium: 10,
      hard: 12,
      brutal: 14,
    };
    return `${repsByDiff[difficulty]} / side`;
  }

  if (exercise.loadProfile === 'strength') {
    const repsByDiff: Record<Difficulty, number> = {
      easy: 6,
      medium: 8,
      hard: 10,
      brutal: 12,
    };
    return `${repsByDiff[difficulty]} reps`;
  }
  if (exercise.loadProfile === 'endurance') {
    const repsByDiff: Record<Difficulty, number> = {
      easy: 12,
      medium: 15,
      hard: 18,
      brutal: 20,
    };
    return `${repsByDiff[difficulty]} reps`;
  }
  const repsByDiff: Record<Difficulty, number> = {
    easy: 8,
    medium: 10,
    hard: 12,
    brutal: 15,
  };
  return `${repsByDiff[difficulty]} reps`;
}

export function getEligibleExercises(
  pattern: MovementPattern,
  prefs: WorkoutPreferences,
  excludeIds: Set<string> = new Set()
): Exercise[] {
  const preset = LOCATION_PRESETS[prefs.location];
  const isFailure = prefs.mode === 'failure';
  const allowedEquipment = new Set<Equipment>(
    prefs.equipment.length > 0 ? prefs.equipment : ['bodyweight']
  );

  const matchesConstraints = (
    ex: Exercise,
    strictDifficulty: boolean,
    compoundsOnly: boolean
  ) => {
    if (ex.pattern !== pattern) return false;
    if (excludeIds.has(ex.id)) return false;
    if (!allowedEquipment.has(ex.equipment)) return false;
    if (preset.quietOnly && ex.noisy) return false;
    if (preset.compactSpace && ex.needsSpace) return false;
    if (
      compoundsOnly &&
      (ex.prescriptionType === 'seconds' ||
        ex.loadProfile === 'isometric' ||
        ex.loadProfile === 'endurance')
    ) {
      return false;
    }
    if (strictDifficulty) {
      if (isFailure) {
        if (
          !ex.difficulties.includes('brutal') &&
          !ex.difficulties.includes('hard') &&
          !ex.difficulties.includes('medium')
        ) {
          return false;
        }
      } else if (!ex.difficulties.includes(prefs.difficulty)) {
        return false;
      }
    }
    return true;
  };

  let pool = isFailure
    ? EXERCISES.filter((ex) => matchesConstraints(ex, true, true))
    : EXERCISES.filter((ex) => matchesConstraints(ex, true, false));

  if (pool.length === 0 && isFailure) {
    pool = EXERCISES.filter((ex) => matchesConstraints(ex, false, true));
  }

  if (pool.length === 0) {
    pool = EXERCISES.filter((ex) => matchesConstraints(ex, false, false));
  }

  if (pool.length === 0) {
    pool = EXERCISES.filter((ex) => {
      if (ex.pattern !== pattern) return false;
      if (excludeIds.has(ex.id)) return false;
      if (ex.equipment !== 'bodyweight') return false;
      if (preset.quietOnly && ex.noisy) return false;
      if (preset.compactSpace && ex.needsSpace) return false;
      return true;
    });
  }

  return pool;
}

function pickWeightedExercise(
  candidates: Exercise[],
  prefs: WorkoutPreferences,
  recentIds: Set<string>,
  rand: () => number,
  preferredSubType?: MovementSubType
): Exercise {
  const isFailure = prefs.mode === 'failure';
  const hasGearBeyondBodyweight = prefs.equipment.some(
    (eq) => eq !== 'bodyweight'
  );

  const scored = candidates.map((ex) => {
    let weight = 10;
    // Strongly avoid repeating recent exercises
    if (recentIds.has(ex.id)) {
      weight *= 0.2;
    }
    // Strongly prefer the complementary movement plane / stance for balanced programming
    if (preferredSubType && ex.subType === preferredSubType) {
      weight *= 3.8;
    }
    // Favor using selected equipment when user chose gear beyond bodyweight
    if (hasGearBeyondBodyweight && ex.equipment !== 'bodyweight') {
      weight *= 2.4;
    }
    if (isFailure) {
      // Strongly bias heavy strength & hypertrophy multi-joint compounds
      if (ex.loadProfile === 'strength') weight *= 2.6;
      else if (ex.loadProfile === 'hypertrophy') weight *= 2.0;
      else weight *= 0.35;
    } else if (ex.difficulties.includes(prefs.difficulty)) {
      // Boost exact difficulty match
      weight *= 1.3;
    }
    return { ex, weight };
  });

  const totalWeight = scored.reduce((sum, item) => sum + item.weight, 0);
  let r = rand() * totalWeight;
  for (const item of scored) {
    r -= item.weight;
    if (r <= 0) return item.ex;
  }
  return scored[scored.length - 1].ex;
}

/**
 * Generates an NSCA-sequenced, plane-balanced full-body workout deterministically
 * for a given (sessionSeed, prefs).
 */
export function generateWorkout(
  prefs: WorkoutPreferences,
  sessionSeed: number,
  recentExerciseIds: string[] = []
): PlannedExercise[] {
  const mode: WorkoutMode = prefs.mode ?? 'standard';
  const slots = mode === 'failure' ? FAILURE_SLOTS : DURATION_SLOTS[prefs.duration];
  const usedIds = new Set<string>();
  const recentSet = new Set<string>(recentExerciseIds);

  const combinedSeed = hashString(`${sessionSeed}::${getPreferencesKey(prefs)}`);
  const rand = createSeededRng(combinedSeed);

  const plan: PlannedExercise[] = [];

  for (let i = 0; i < slots.length; i++) {
    const slot = slots[i];
    const allCandidates = getEligibleExercises(slot.pattern, prefs, usedIds);
    if (allCandidates.length === 0) continue;

    // Strictly enforce complementary plane/stance when matching exercises exist
    const subTypeMatches = slot.preferredSubType
      ? allCandidates.filter((ex) => ex.subType === slot.preferredSubType)
      : [];
    const candidates =
      subTypeMatches.length > 0 ? subTypeMatches : allCandidates;

    const chosen = pickWeightedExercise(
      candidates,
      prefs,
      recentSet,
      rand,
      slot.preferredSubType
    );
    usedIds.add(chosen.id);

    plan.push({
      instanceId: `${sessionSeed}-${i}-${chosen.id}`,
      exercise: chosen,
      sets: getSetsForExercise(chosen, prefs.duration, prefs.difficulty, mode),
      targetLabel: getTargetLabel(chosen, prefs.difficulty, mode),
      completed: false,
    });
  }

  return plan;
}

export function canSwapExercise(
  workout: PlannedExercise[],
  index: number,
  prefs: WorkoutPreferences
): boolean {
  const current = workout[index];
  if (!current) return false;
  const usedIds = new Set(workout.map((item) => item.exercise.id));
  const candidates = getEligibleExercises(
    current.exercise.pattern,
    prefs,
    usedIds
  );
  return candidates.length > 0;
}

export function swapExerciseInWorkout(
  workout: PlannedExercise[],
  index: number,
  prefs: WorkoutPreferences,
  recentExerciseIds: string[] = []
): PlannedExercise[] {
  const current = workout[index];
  if (!current) return workout;

  const usedIds = new Set(workout.map((item) => item.exercise.id));
  const candidates = getEligibleExercises(
    current.exercise.pattern,
    prefs,
    usedIds
  );

  if (candidates.length === 0) return workout;

  const replacement = pickWeightedExercise(
    candidates,
    prefs,
    new Set(recentExerciseIds),
    Math.random,
    current.exercise.subType
  );

  const mode: WorkoutMode = prefs.mode ?? 'standard';
  const next = [...workout];
  next[index] = {
    instanceId: `swap-${Date.now()}-${replacement.id}`,
    exercise: replacement,
    sets: getSetsForExercise(replacement, prefs.duration, prefs.difficulty, mode),
    targetLabel: getTargetLabel(replacement, prefs.difficulty, mode),
    completed: false,
  };
  return next;
}
