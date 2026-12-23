import { describe, expect, it } from 'vitest';
import { EXERCISES } from '../src/data/exercises';
import {
  canSwapExercise,
  formatDurationShort,
  generateWorkout,
  getEligibleExercises,
  getPreferencesKey,
  LOCATION_PRESETS,
  swapExerciseInWorkout,
} from '../src/lib/generator';
import type {
  Difficulty,
  DurationMinutes,
  Equipment,
  LocationPreset,
  MovementPattern,
  WorkoutPreferences,
} from '../src/types';

const DIFFICULTIES: Difficulty[] = ['easy', 'medium', 'hard', 'brutal'];
const DURATIONS: DurationMinutes[] = [20, 40, 60, 90];
const LOCATIONS: LocationPreset[] = ['home', 'quiet', 'gym', 'outdoors'];

const EXPECTED_COUNT_BY_DURATION: Record<DurationMinutes, number> = {
  20: 5,
  40: 6,
  60: 8,
  90: 10,
};

const EXPECTED_PATTERNS_BY_DURATION: Record<DurationMinutes, MovementPattern[]> = {
  20: ['squat', 'push', 'hinge', 'pull', 'core'],
  40: ['squat', 'push', 'hinge', 'pull', 'core', 'conditioning'],
  60: ['squat', 'push', 'hinge', 'pull', 'squat', 'push', 'pull', 'core'],
  90: [
    'squat',
    'push',
    'hinge',
    'pull',
    'squat',
    'push',
    'hinge',
    'pull',
    'core',
    'conditioning',
  ],
};

const EQUIPMENT_PRESETS: Array<{ label: string; equipment: Equipment[] }> = [
  { label: 'bodyweight', equipment: ['bodyweight'] },
  { label: 'dumbbells', equipment: ['bodyweight', 'dumbbells'] },
  { label: 'bands', equipment: ['bodyweight', 'bands'] },
  { label: 'pullup-bar', equipment: ['bodyweight', 'pullup-bar'] },
  { label: 'kettlebell', equipment: ['bodyweight', 'kettlebell'] },
  { label: 'full-gym', equipment: ['bodyweight', 'full-gym'] },
  {
    label: 'multi-gear',
    equipment: [
      'bodyweight',
      'dumbbells',
      'bands',
      'pullup-bar',
      'kettlebell',
      'full-gym',
    ],
  },
  // Solo gear without explicit bodyweight (verifies bodyweight baseline fallback)
  { label: 'solo-dumbbells', equipment: ['dumbbells'] },
  { label: 'solo-bands', equipment: ['bands'] },
  { label: 'solo-pullup-bar', equipment: ['pullup-bar'] },
  { label: 'solo-kettlebell', equipment: ['kettlebell'] },
  { label: 'solo-full-gym', equipment: ['full-gym'] },
];

// Word-boundary matcher so props like "table" do not false-positive on "sustainable" or "stable"
const FORBIDDEN_HOUSEHOLD_PROP_PATTERN =
  /\b(doors?|doorways?|towels?|chairs?|couch(?:es)?|sofas?|walls?|bench(?:es)?|tables?|stairs?|staircases?)\b/i;

const TARGET_LABEL_PATTERN = /^(\d+)\s+(reps|\/ side|sec)$/;

describe('EXERCISES catalog invariants', () => {
  it('contains at least 50 unique, well-formed exercises', () => {
    expect(EXERCISES.length).toBeGreaterThanOrEqual(50);

    const ids = new Set<string>();
    for (const ex of EXERCISES) {
      expect(ex.id.trim().length).toBeGreaterThan(0);
      expect(ids.has(ex.id), `Duplicate exercise id: ${ex.id}`).toBe(false);
      ids.add(ex.id);

      expect(ex.name.trim().length).toBeGreaterThan(0);
      expect(ex.cue.trim().length).toBeGreaterThan(0);
      expect(ex.difficulties.length).toBeGreaterThan(0);
    }
  });

  it('contains zero household props in any bodyweight exercise name or cue', () => {
    const bodyweightExercises = EXERCISES.filter(
      (ex) => ex.equipment === 'bodyweight'
    );
    expect(bodyweightExercises.length).toBeGreaterThan(0);

    for (const ex of bodyweightExercises) {
      const nameMatch = ex.name.match(FORBIDDEN_HOUSEHOLD_PROP_PATTERN);
      const cueMatch = ex.cue.match(FORBIDDEN_HOUSEHOLD_PROP_PATTERN);

      expect(
        nameMatch,
        `Bodyweight exercise "${ex.id}" name contains household prop "${nameMatch?.[0]}": ${ex.name}`
      ).toBeNull();
      expect(
        cueMatch,
        `Bodyweight exercise "${ex.id}" cue contains household prop "${cueMatch?.[0]}": ${ex.cue}`
      ).toBeNull();
    }
  });

  it('has quiet-safe, compact-space bodyweight coverage across all movement patterns and difficulties', () => {
    const patterns: MovementPattern[] = [
      'push',
      'pull',
      'squat',
      'hinge',
      'core',
      'conditioning',
    ];

    for (const pattern of patterns) {
      for (const difficulty of DIFFICULTIES) {
        const matches = EXERCISES.filter(
          (ex) =>
            ex.pattern === pattern &&
            ex.equipment === 'bodyweight' &&
            !ex.noisy &&
            !ex.needsSpace &&
            ex.difficulties.includes(difficulty)
        );
        expect(
          matches.length,
          `Missing quiet bodyweight coverage for ${pattern} (${difficulty})`
        ).toBeGreaterThanOrEqual(2);
      }
    }
  });
});

describe('generateWorkout exhaustive matrix', () => {
  it('satisfies all structural, equipment, quiet-mode, and difficulty invariants across every combination', () => {
    const seed = 424242;

    for (const difficulty of DIFFICULTIES) {
      for (const duration of DURATIONS) {
        for (const location of LOCATIONS) {
          for (const preset of EQUIPMENT_PRESETS) {
            const prefs: WorkoutPreferences = {
              difficulty,
              duration,
              location,
              equipment: preset.equipment,
            };
            const context = `${difficulty} | ${duration}m | ${location} | ${preset.label}`;
            const workout = generateWorkout(prefs, seed);

            // 1. Exact exercise count matches duration
            expect(workout.length, `${context}: count mismatch`).toBe(
              EXPECTED_COUNT_BY_DURATION[duration]
            );

            // 2. Exact NSCA pattern sequence
            expect(
              workout.map((item) => item.exercise.pattern),
              `${context}: pattern sequence mismatch`
            ).toEqual(EXPECTED_PATTERNS_BY_DURATION[duration]);

            // 3. Zero duplicate exercise IDs or instanceIds
            const exerciseIds = workout.map((item) => item.exercise.id);
            expect(
              new Set(exerciseIds).size,
              `${context}: duplicate exercise IDs found`
            ).toBe(workout.length);

            const instanceIds = workout.map((item) => item.instanceId);
            expect(
              new Set(instanceIds).size,
              `${context}: duplicate instanceIds found`
            ).toBe(workout.length);

            // 4. Equipment, quiet-mode, difficulty, and prescription checks
            const allowedEquipment = new Set<Equipment>([
              ...prefs.equipment,
              'bodyweight',
            ]);
            const locationPreset = LOCATION_PRESETS[location];
            const usedBeforeSlot = new Set<string>();

            for (const item of workout) {
              const ex = item.exercise;

              // Allowed equipment (with bodyweight always permitted as baseline)
              expect(
                allowedEquipment.has(ex.equipment),
                `${context}: disallowed equipment "${ex.equipment}" on "${ex.id}"`
              ).toBe(true);

              // Quiet location must never pick noisy or space-heavy exercises
              if (location === 'quiet') {
                expect(
                  ex.noisy,
                  `${context}: quiet workout picked noisy exercise "${ex.id}"`
                ).not.toBe(true);
                expect(
                  ex.needsSpace,
                  `${context}: quiet workout picked needsSpace exercise "${ex.id}"`
                ).not.toBe(true);
              }

              // Difficulty check: strict when strict candidates exist for selected gear (always true when bodyweight is included),
              // or valid fallback when solo gear lacks strict matches for this slot.
              if (prefs.equipment.includes('bodyweight')) {
                expect(
                  ex.difficulties.includes(difficulty),
                  `${context}: exercise "${ex.id}" does not support "${difficulty}"`
                ).toBe(true);
              } else {
                const strictSelectedGearExists = EXERCISES.some(
                  (cand) =>
                    cand.pattern === ex.pattern &&
                    !usedBeforeSlot.has(cand.id) &&
                    prefs.equipment.includes(cand.equipment) &&
                    (!locationPreset.quietOnly || !cand.noisy) &&
                    (!locationPreset.compactSpace || !cand.needsSpace) &&
                    cand.difficulties.includes(difficulty)
                );
                if (strictSelectedGearExists) {
                  expect(
                    ex.difficulties.includes(difficulty),
                    `${context}: strict candidate existed for "${ex.pattern}" but picked "${ex.id}"`
                  ).toBe(true);
                } else {
                  expect(ex.difficulties.length).toBeGreaterThan(0);
                }
              }

              // Prescription quality (strictly 2 or 3 sets across all settings)
              expect(Number.isInteger(item.sets)).toBe(true);
              expect(item.sets).toBeGreaterThanOrEqual(2);
              expect(item.sets).toBeLessThanOrEqual(3);
              expect(item.completed).toBe(false);

              const labelMatch = item.targetLabel.match(TARGET_LABEL_PATTERN);
              expect(
                labelMatch,
                `${context}: invalid targetLabel "${item.targetLabel}" on "${ex.id}"`
              ).not.toBeNull();
              expect(Number(labelMatch?.[1])).toBeGreaterThan(0);

              usedBeforeSlot.add(ex.id);
            }
          }
        }
      }
    }
  });

  it('safely defaults to bodyweight when equipment array is empty', () => {
    const prefs: WorkoutPreferences = {
      difficulty: 'medium',
      duration: 40,
      location: 'home',
      equipment: [],
    };
    const workout = generateWorkout(prefs, 12345);
    expect(workout).toHaveLength(6);
    for (const item of workout) {
      expect(item.exercise.equipment).toBe('bodyweight');
    }
  });
});

describe('generateWorkout session determinism', () => {
  const basePrefs: WorkoutPreferences = {
    difficulty: 'medium',
    duration: 60,
    location: 'gym',
    equipment: ['bodyweight', 'dumbbells', 'pullup-bar', 'full-gym'],
  };

  it('returns the exact same exercise list, sets, and targetLabels for the same sessionSeed and preferences', () => {
    const seed = 987654321;
    const first = generateWorkout(basePrefs, seed);
    const second = generateWorkout(basePrefs, seed);

    expect(second).toEqual(first);
  });

  it('is order-insensitive to equipment array ordering for the same sessionSeed', () => {
    const seed = 777111;
    const reorderedPrefs: WorkoutPreferences = {
      ...basePrefs,
      equipment: [...basePrefs.equipment].reverse(),
    };

    expect(getPreferencesKey(reorderedPrefs)).toBe(getPreferencesKey(basePrefs));
    expect(generateWorkout(reorderedPrefs, seed)).toEqual(
      generateWorkout(basePrefs, seed)
    );
  });

  it('restores the exact original medium plan after switching to hard and back to medium with the same sessionSeed', () => {
    const seed = 20261223;
    const mediumPlanBefore = generateWorkout(
      { ...basePrefs, difficulty: 'medium' },
      seed
    );
    const hardPlan = generateWorkout(
      { ...basePrefs, difficulty: 'hard' },
      seed
    );
    const mediumPlanAfter = generateWorkout(
      { ...basePrefs, difficulty: 'medium' },
      seed
    );

    expect(mediumPlanAfter).toEqual(mediumPlanBefore);
    // Sanity check that hard plan reflects harder targets / sets
    expect(hardPlan).not.toEqual(mediumPlanBefore);
  });

  it('generates varied plans across different sessionSeeds', () => {
    const signatures = new Set<string>();
    for (let seed = 1; seed <= 30; seed++) {
      const plan = generateWorkout(basePrefs, seed * 104729);
      signatures.add(plan.map((item) => item.exercise.id).join(','));
    }

    expect(signatures.size).toBeGreaterThan(5);
  });
});

describe('sports science quality invariants', () => {
  it('formats duration labels concisely', () => {
    expect(formatDurationShort(20)).toBe('20m');
    expect(formatDurationShort(40)).toBe('40m');
    expect(formatDurationShort(60)).toBe('1h');
    expect(formatDurationShort(90)).toBe('1h 30');
  });

  it('assigns evidence-based, monotonically scaling target labels by load profile and prescription type', () => {
    const parseTarget = (label: string) => {
      const m = label.match(TARGET_LABEL_PATTERN);
      expect(m).not.toBeNull();
      return { value: Number(m![1]), unit: m![2] };
    };

    const expectedTarget = (
      prescriptionType: 'reps' | 'per-side' | 'seconds',
      loadProfile: 'strength' | 'hypertrophy' | 'endurance' | 'isometric',
      difficulty: Difficulty
    ): { value: number; unit: string } => {
      if (prescriptionType === 'seconds' || loadProfile === 'isometric') {
        const vals: Record<Difficulty, number> = {
          easy: 25,
          medium: 35,
          hard: 45,
          brutal: 55,
        };
        return { value: vals[difficulty], unit: 'sec' };
      }
      if (prescriptionType === 'per-side') {
        if (loadProfile === 'strength') {
          const vals: Record<Difficulty, number> = {
            easy: 4,
            medium: 6,
            hard: 8,
            brutal: 10,
          };
          return { value: vals[difficulty], unit: '/ side' };
        }
        if (loadProfile === 'endurance') {
          const vals: Record<Difficulty, number> = {
            easy: 10,
            medium: 13,
            hard: 16,
            brutal: 18,
          };
          return { value: vals[difficulty], unit: '/ side' };
        }
        const vals: Record<Difficulty, number> = {
          easy: 8,
          medium: 10,
          hard: 12,
          brutal: 14,
        };
        return { value: vals[difficulty], unit: '/ side' };
      }
      if (loadProfile === 'strength') {
        const vals: Record<Difficulty, number> = {
          easy: 6,
          medium: 8,
          hard: 10,
          brutal: 12,
        };
        return { value: vals[difficulty], unit: 'reps' };
      }
      if (loadProfile === 'endurance') {
        const vals: Record<Difficulty, number> = {
          easy: 12,
          medium: 15,
          hard: 18,
          brutal: 20,
        };
        return { value: vals[difficulty], unit: 'reps' };
      }
      const vals: Record<Difficulty, number> = {
        easy: 8,
        medium: 10,
        hard: 12,
        brutal: 15,
      };
      return { value: vals[difficulty], unit: 'reps' };
    };

    const prefsBase: Omit<WorkoutPreferences, 'difficulty'> = {
      duration: 90,
      location: 'home',
      equipment: [
        'bodyweight',
        'dumbbells',
        'bands',
        'pullup-bar',
        'kettlebell',
        'full-gym',
      ],
    };

    const seenUnits = new Set<string>();

    for (const difficulty of DIFFICULTIES) {
      const plan = generateWorkout({ ...prefsBase, difficulty }, 555);
      for (const item of plan) {
        const parsed = parseTarget(item.targetLabel);
        const expected = expectedTarget(
          item.exercise.prescriptionType,
          item.exercise.loadProfile,
          difficulty
        );
        expect(parsed).toEqual(expected);
        seenUnits.add(parsed.unit);
      }
    }

    // Confirm all three prescription formats were exercised across the workouts
    expect(seenUnits.has('reps')).toBe(true);
    expect(seenUnits.has('/ side')).toBe(true);
    expect(seenUnits.has('sec')).toBe(true);
  });

  it('pairs complementary movement planes and stances in 90-minute multi-gear workouts', () => {
    const workout = generateWorkout(
      {
        difficulty: 'medium',
        duration: 90,
        location: 'gym',
        equipment: ['bodyweight', 'dumbbells', 'pullup-bar', 'full-gym'],
      },
      314159
    );

    const byPattern = (pattern: MovementPattern) =>
      workout.filter((item) => item.exercise.pattern === pattern);

    expect(byPattern('push').map((i) => i.exercise.subType)).toEqual([
      'horizontal',
      'vertical',
    ]);
    expect(byPattern('pull').map((i) => i.exercise.subType)).toEqual([
      'vertical',
      'horizontal',
    ]);
    expect(byPattern('squat').map((i) => i.exercise.subType)).toEqual([
      'bilateral',
      'unilateral',
    ]);
    expect(byPattern('hinge').map((i) => i.exercise.subType)).toEqual([
      'bilateral',
      'unilateral',
    ]);
  });

  it('places core and conditioning strictly after all compound strength patterns', () => {
    for (const duration of DURATIONS) {
      const workout = generateWorkout(
        {
          difficulty: 'medium',
          duration,
          location: 'home',
          equipment: ['bodyweight', 'dumbbells'],
        },
        8888
      );

      let seenFinisher = false;
      for (const item of workout) {
        const isFinisher =
          item.exercise.pattern === 'core' ||
          item.exercise.pattern === 'conditioning';
        if (isFinisher) {
          seenFinisher = true;
        } else {
          expect(seenFinisher).toBe(false);
        }
      }
    }
  });
});

describe('canSwapExercise & swapExerciseInWorkout', () => {
  it('returns false / unchanged workout for invalid indices', () => {
    const prefs: WorkoutPreferences = {
      difficulty: 'medium',
      duration: 40,
      location: 'home',
      equipment: ['bodyweight', 'dumbbells'],
    };
    const workout = generateWorkout(prefs, 101);

    expect(canSwapExercise(workout, -1, prefs)).toBe(false);
    expect(canSwapExercise(workout, workout.length, prefs)).toBe(false);
    expect(swapExerciseInWorkout(workout, -1, prefs)).toBe(workout);
    expect(swapExerciseInWorkout(workout, workout.length, prefs)).toBe(workout);
  });

  it('replaces only the target slot, preserves movement pattern, respects constraints, and never duplicates', () => {
    const scenarios: WorkoutPreferences[] = [
      {
        difficulty: 'easy',
        duration: 40,
        location: 'quiet',
        equipment: ['bodyweight'],
      },
      {
        difficulty: 'medium',
        duration: 60,
        location: 'home',
        equipment: ['bodyweight', 'dumbbells', 'bands'],
      },
      {
        difficulty: 'hard',
        duration: 90,
        location: 'gym',
        equipment: ['bodyweight', 'dumbbells', 'pullup-bar', 'full-gym'],
      },
      {
        difficulty: 'medium',
        duration: 20,
        location: 'outdoors',
        equipment: ['bodyweight', 'pullup-bar', 'kettlebell'],
      },
    ];

    for (const prefs of scenarios) {
      const baseWorkout = generateWorkout(prefs, 60606).map((item, idx) => ({
        ...item,
        completed: idx % 2 === 0,
      }));
      const allowedEquipment = new Set<Equipment>([
        ...prefs.equipment,
        'bodyweight',
      ]);

      for (let i = 0; i < baseWorkout.length; i++) {
        const swappable = canSwapExercise(baseWorkout, i, prefs);
        const swapped = swapExerciseInWorkout(baseWorkout, i, prefs);

        if (!swappable) {
          expect(swapped).toBe(baseWorkout);
          continue;
        }

        expect(swapped).not.toBe(baseWorkout);
        expect(swapped).toHaveLength(baseWorkout.length);

        // Only slot i changes
        for (let j = 0; j < baseWorkout.length; j++) {
          if (j !== i) {
            expect(swapped[j]).toBe(baseWorkout[j]);
          }
        }

        const original = baseWorkout[i];
        const replacement = swapped[i];

        // Different exercise, same pattern
        expect(replacement.exercise.id).not.toBe(original.exercise.id);
        expect(replacement.exercise.pattern).toBe(original.exercise.pattern);

        // Zero duplicates across entire workout
        const ids = swapped.map((item) => item.exercise.id);
        expect(new Set(ids).size).toBe(swapped.length);

        // Equipment & quiet constraints preserved
        expect(allowedEquipment.has(replacement.exercise.equipment)).toBe(true);
        if (prefs.location === 'quiet') {
          expect(replacement.exercise.noisy).not.toBe(true);
          expect(replacement.exercise.needsSpace).not.toBe(true);
        }

        // Fresh prescription & uncompleted state
        expect(replacement.completed).toBe(false);
        expect(replacement.sets).toBeGreaterThanOrEqual(2);
        expect(replacement.targetLabel).toMatch(TARGET_LABEL_PATTERN);
      }
    }
  });

  it('returns false and leaves workout untouched when all eligible candidates for a pattern are already in use', () => {
    const prefs: WorkoutPreferences = {
      difficulty: 'hard',
      duration: 40,
      location: 'quiet',
      equipment: ['bodyweight'],
    };

    const allConditioning = getEligibleExercises('conditioning', prefs);
    expect(allConditioning.length).toBeGreaterThan(0);

    // Also include non-strict quiet bodyweight conditioning exercises so even fallback pool is exhausted
    const allQuietBwConditioning = EXERCISES.filter(
      (ex) =>
        ex.pattern === 'conditioning' &&
        ex.equipment === 'bodyweight' &&
        !ex.noisy &&
        !ex.needsSpace
    );

    const saturatedWorkout = allQuietBwConditioning.map((ex, idx) => ({
      instanceId: `sat-${idx}-${ex.id}`,
      exercise: ex,
      sets: 3,
      targetLabel: '35 sec',
      completed: false,
    }));

    expect(canSwapExercise(saturatedWorkout, 0, prefs)).toBe(false);
    expect(swapExerciseInWorkout(saturatedWorkout, 0, prefs)).toBe(
      saturatedWorkout
    );
  });
});

describe('Failure Mode (High-Intensity Compound Game Mode)', () => {
  it('generates exactly 4 compound exercises with 2 sets each and TO FAILURE targets across all locations & gear', () => {
    const expectedPatterns = ['squat', 'push', 'hinge', 'pull'];
    const gearPresets: Equipment[][] = [
      ['bodyweight'],
      ['bodyweight', 'dumbbells'],
      ['bodyweight', 'kettlebell'],
      ['bodyweight', 'bands'],
      ['bodyweight', 'pullup-bar'],
      ['bodyweight', 'full-gym'],
    ];

    for (const location of LOCATIONS) {
      for (const equipment of gearPresets) {
        const prefs: WorkoutPreferences = {
          difficulty: 'medium',
          duration: 40,
          location,
          equipment,
          mode: 'failure',
        };
        const plan = generateWorkout(prefs, 2026);
        expect(plan).toHaveLength(4);
        expect(plan.map((p) => p.exercise.pattern)).toEqual(expectedPatterns);

        const ids = new Set<string>();
        for (const item of plan) {
          expect(ids.has(item.exercise.id)).toBe(false);
          ids.add(item.exercise.id);
          expect(item.sets).toBe(2);
          expect(item.targetLabel).toBe('TO FAILURE');
          if (location === 'quiet') {
            expect(item.exercise.noisy).not.toBe(true);
            expect(item.exercise.needsSpace).not.toBe(true);
          }
        }
      }
    }
  });

  it('keeps Failure Mode deterministic within a session and preserves 2 sets TO FAILURE on swap', () => {
    const prefs: WorkoutPreferences = {
      difficulty: 'hard',
      duration: 60,
      location: 'gym',
      equipment: ['bodyweight', 'dumbbells', 'full-gym'],
      mode: 'failure',
    };
    const first = generateWorkout(prefs, 777);
    const second = generateWorkout(prefs, 777);
    expect(second).toEqual(first);

    const swapped = swapExerciseInWorkout(first, 0, prefs);
    expect(swapped[0].sets).toBe(2);
    expect(swapped[0].targetLabel).toBe('TO FAILURE');
    expect(swapped[0].exercise.pattern).toBe('squat');
  });
});
