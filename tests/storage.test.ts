import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  generateWorkout,
  getPlannedSetCount,
  LOCATION_PRESETS,
} from '../src/lib/generator';
import {
  calculateEarnedPoints,
  calculateWorkoutPoints,
  DEFAULT_APP_SETTINGS,
  DEFAULT_AVATAR,
  DEFAULT_OWNED_AVATAR,
  DEFAULT_PREFERENCES,
  FAILURE_MODE_POINTS,
  FAILURE_POINTS_PER_SET,
  formatDateKey,
  getOrCreateSessionSeed,
  getPointsPerSet,
  getTodayDateKey,
  hasCompletedOnboarding,
  hasSeenFailureIntro,
  loadAppSettings,
  loadAvatarConfig,
  loadEquipmentForLocation,
  loadHistory,
  loadOwnedAvatarItems,
  loadPreferences,
  loadTodayState,
  markFailureIntroSeen,
  markOnboardingCompleted,
  recordCompletedWorkout,
  resetAllAppData,
  saveAppSettings,
  saveAvatarConfig,
  saveEquipmentForLocation,
  saveHistory,
  saveOwnedAvatarItems,
  savePreferences,
  saveSessionSeed,
  saveTodayState,
  STANDARD_POINTS_PER_SET,
} from '../src/lib/storage';
import type {
  AvatarConfig,
  Difficulty,
  DurationMinutes,
  OwnedAvatarItems,
  SavedDayState,
  WorkoutPreferences,
} from '../src/types';

function createMemoryStorage(): Storage {
  const store = new Map<string, string>();
  return {
    get length() {
      return store.size;
    },
    clear() {
      store.clear();
    },
    getItem(key: string) {
      return store.has(key) ? store.get(key)! : null;
    },
    key(index: number) {
      return Array.from(store.keys())[index] ?? null;
    },
    removeItem(key: string) {
      store.delete(key);
    },
    setItem(key: string, value: string) {
      store.set(key, String(value));
    },
  };
}

describe('storage utilities', () => {
  beforeEach(() => {
    vi.stubGlobal('localStorage', createMemoryStorage());
    vi.stubGlobal('sessionStorage', createMemoryStorage());
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  describe('calculateWorkoutPoints', () => {
    it('computes exact set-based points across all duration × difficulty combinations', () => {
      const cases: Array<[DurationMinutes, Difficulty, number, number]> = [
        [20, 'easy', 10, 30],
        [20, 'medium', 10, 50],
        [20, 'hard', 14, 98],
        [20, 'brutal', 15, 135],
        [40, 'easy', 12, 36],
        [40, 'medium', 12, 60],
        [40, 'hard', 16, 112],
        [40, 'brutal', 18, 162],
        [60, 'easy', 16, 48],
        [60, 'medium', 23, 115],
        [60, 'hard', 23, 161],
        [60, 'brutal', 24, 216],
        [90, 'easy', 20, 60],
        [90, 'medium', 28, 140],
        [90, 'hard', 28, 196],
        [90, 'brutal', 30, 270],
      ];

      for (const [duration, difficulty, expectedSets, expectedPoints] of cases) {
        expect(getPlannedSetCount(duration, difficulty)).toBe(expectedSets);
        expect(calculateWorkoutPoints(duration, difficulty)).toBe(
          expectedPoints
        );
        // Verify getPlannedSetCount matches actual generated workout sets
        const generated = generateWorkout(
          {
            duration,
            difficulty,
            location: 'home',
            equipment: ['bodyweight'],
          },
          4242
        );
        const generatedSets = generated.reduce((sum, ex) => sum + ex.sets, 0);
        expect(generatedSets).toBe(expectedSets);
      }

      // Failure Mode: 4 compounds × 2 sets = 8 sets × 20 pts/set = 160 pts regardless of duration/difficulty
      expect(getPlannedSetCount(20, 'easy', 'failure')).toBe(8);
      expect(getPlannedSetCount(90, 'brutal', 'failure')).toBe(8);
      expect(FAILURE_MODE_POINTS).toBe(160);
      expect(calculateWorkoutPoints(20, 'easy', 'failure')).toBe(160);
      expect(calculateWorkoutPoints(90, 'brutal', 'failure')).toBe(160);
    });

    it('enforces points-per-set and high-volume total-points economy invariants', () => {
      expect(FAILURE_POINTS_PER_SET).toBe(20);
      expect(STANDARD_POINTS_PER_SET).toEqual({
        easy: 3,
        medium: 5,
        hard: 7,
        brutal: 9,
      });

      const failurePtsPerSet = getPointsPerSet('brutal', 'failure');
      const brutalPtsPerSet = getPointsPerSet('brutal');
      const hardPtsPerSet = getPointsPerSet('hard');
      const mediumPtsPerSet = getPointsPerSet('medium');
      const easyPtsPerSet = getPointsPerSet('easy');

      expect(failurePtsPerSet).toBeGreaterThan(brutalPtsPerSet);
      expect(brutalPtsPerSet).toBeGreaterThan(hardPtsPerSet);
      expect(hardPtsPerSet).toBeGreaterThan(mediumPtsPerSet);
      expect(mediumPtsPerSet).toBeGreaterThan(easyPtsPerSet);

      // High-volume Standard Brutal (40m/60m/90m) and Hard (60m/90m) strictly beat Failure Mode (160)
      const failureTotal = calculateWorkoutPoints(20, 'easy', 'failure');
      expect(calculateWorkoutPoints(40, 'brutal')).toBeGreaterThan(failureTotal);
      expect(calculateWorkoutPoints(60, 'brutal')).toBeGreaterThan(failureTotal);
      expect(calculateWorkoutPoints(90, 'brutal')).toBeGreaterThan(failureTotal);
      expect(calculateWorkoutPoints(60, 'hard')).toBeGreaterThan(failureTotal);
      expect(calculateWorkoutPoints(90, 'hard')).toBeGreaterThan(failureTotal);
    });

    it('scales earned points by exact completedSets (including Clive bonus sets) and keeps legacy ratio fallback', () => {
      // Exact completedSets mode: awards completedSets * ptsPerSet
      expect(calculateEarnedPoints(40, 'hard', 0, 6, 'standard', 0)).toBe(0);
      expect(calculateEarnedPoints(40, 'hard', 0, 6, 'standard', -2)).toBe(0);
      expect(calculateEarnedPoints(40, 'hard', 3, 6, 'standard', 9)).toBe(63);
      expect(calculateEarnedPoints(40, 'hard', 6, 6, 'standard', 16)).toBe(112);
      // Extra sets from Clive interrupts are rewarded proportionally
      expect(calculateEarnedPoints(40, 'hard', 6, 6, 'standard', 18)).toBe(126);
      expect(calculateEarnedPoints(90, 'brutal', 10, 10, 'standard', 32)).toBe(
        288
      );
      expect(calculateEarnedPoints(20, 'easy', 4, 4, 'failure', 8)).toBe(160);
      expect(calculateEarnedPoints(20, 'easy', 4, 4, 'failure', 10)).toBe(200);

      // Legacy ratio fallback when completedSets is omitted
      // Hard 40m = 112 pts across 6 planned exercises
      expect(calculateEarnedPoints(40, 'hard', 0, 6)).toBe(0);
      expect(calculateEarnedPoints(40, 'hard', 3, 6)).toBe(56);
      expect(calculateEarnedPoints(40, 'hard', 1, 6)).toBe(19);
      expect(calculateEarnedPoints(40, 'hard', 6, 6)).toBe(112);
      // Never exceeds 100% in ratio fallback even if completed > planned
      expect(calculateEarnedPoints(40, 'hard', 8, 6)).toBe(112);

      // Failure Mode awards 160 pts max scaled across 4 compounds when completedSets is omitted
      expect(calculateEarnedPoints(20, 'easy', 0, 4, 'failure')).toBe(0);
      expect(calculateEarnedPoints(20, 'easy', 2, 4, 'failure')).toBe(80);
      expect(calculateEarnedPoints(20, 'easy', 4, 4, 'failure')).toBe(160);
    });
  });

  describe('loadPreferences & savePreferences', () => {
    it('returns defaults when nothing is stored', () => {
      expect(loadPreferences()).toEqual(DEFAULT_PREFERENCES);
    });

    it('persists and reloads valid preferences accurately', () => {
      const prefs: WorkoutPreferences = {
        difficulty: 'hard',
        duration: 60,
        location: 'gym',
        equipment: ['bodyweight', 'dumbbells', 'full-gym'],
      };
      savePreferences(prefs);
      expect(loadPreferences()).toEqual(prefs);
    });

    it('sanitizes legacy durations cleanly (15→20, 30→40, 45→40, 75→60, 120→90)', () => {
      const legacyMappings: Array<[unknown, DurationMinutes]> = [
        [15, 20],
        [25, 20],
        [30, 40],
        [45, 40],
        [50, 40],
        [75, 60],
        [120, 90],
        ['invalid', DEFAULT_PREFERENCES.duration],
        [null, DEFAULT_PREFERENCES.duration],
      ];

      for (const [rawDuration, expected] of legacyMappings) {
        localStorage.setItem(
          'daily_workout_prefs_v1',
          JSON.stringify({
            difficulty: 'medium',
            duration: rawDuration,
            location: 'home',
            equipment: ['bodyweight'],
          })
        );
        expect(loadPreferences().duration).toBe(expected);
      }
    });

    it('falls back to defaults on corrupted JSON or empty equipment array', () => {
      localStorage.setItem('daily_workout_prefs_v1', '{broken json');
      expect(loadPreferences()).toEqual(DEFAULT_PREFERENCES);

      localStorage.setItem(
        'daily_workout_prefs_v1',
        JSON.stringify({
          difficulty: 'easy',
          duration: 40,
          location: 'quiet',
          equipment: [],
        })
      );
      expect(loadPreferences().equipment).toEqual(DEFAULT_PREFERENCES.equipment);
    });
  });

  describe('loadEquipmentForLocation & saveEquipmentForLocation', () => {
    it('returns preset default equipment when no custom gear is saved', () => {
      expect(loadEquipmentForLocation('home')).toEqual(
        LOCATION_PRESETS.home.defaultEquipment
      );
      expect(loadEquipmentForLocation('quiet')).toEqual(
        LOCATION_PRESETS.quiet.defaultEquipment
      );
      expect(loadEquipmentForLocation('gym')).toEqual(
        LOCATION_PRESETS.gym.defaultEquipment
      );
      expect(loadEquipmentForLocation('outdoors')).toEqual(
        LOCATION_PRESETS.outdoors.defaultEquipment
      );
    });

    it('isolates saved equipment independently per location', () => {
      saveEquipmentForLocation('home', ['bodyweight', 'dumbbells', 'bands']);
      saveEquipmentForLocation('outdoors', ['bodyweight', 'kettlebell']);
      saveEquipmentForLocation('quiet', ['bodyweight', 'bands']);

      expect(loadEquipmentForLocation('home')).toEqual([
        'bodyweight',
        'dumbbells',
        'bands',
      ]);
      expect(loadEquipmentForLocation('outdoors')).toEqual([
        'bodyweight',
        'kettlebell',
      ]);
      expect(loadEquipmentForLocation('quiet')).toEqual([
        'bodyweight',
        'bands',
      ]);
      // Unmodified location keeps its preset defaults
      expect(loadEquipmentForLocation('gym')).toEqual(
        LOCATION_PRESETS.gym.defaultEquipment
      );
    });

    it('does not leak internal array mutations across loads', () => {
      saveEquipmentForLocation('home', ['bodyweight', 'dumbbells']);
      const loaded = loadEquipmentForLocation('home');
      loaded.push('full-gym');

      expect(loadEquipmentForLocation('home')).toEqual([
        'bodyweight',
        'dumbbells',
      ]);
    });
  });

  describe('recordCompletedWorkout & workout history', () => {
    it('starts with empty history when nothing is saved', () => {
      expect(loadHistory()).toEqual({
        recentExerciseIds: [],
        lastCompletedDate: null,
        totalPoints: 0,
        dailyPoints: {},
      });
    });

    it('accumulates points, sets lastCompletedDate to today, and caps recentExerciseIds at 12 unique entries', () => {
      const first = recordCompletedWorkout(
        ['ex-1', 'ex-2', 'ex-3', 'ex-4', 'ex-5', 'ex-6'],
        80
      );
      expect(first.totalPoints).toBe(80);
      expect(first.lastCompletedDate).toBe(getTodayDateKey());
      expect(first.recentExerciseIds).toEqual([
        'ex-1',
        'ex-2',
        'ex-3',
        'ex-4',
        'ex-5',
        'ex-6',
      ]);

      // Second workout with overlapping and brand-new exercise IDs exceeding 12 total
      const second = recordCompletedWorkout(
        [
          'ex-7',
          'ex-8',
          'ex-2',
          'ex-9',
          'ex-10',
          'ex-11',
          'ex-12',
          'ex-13',
          'ex-14',
        ],
        180
      );

      expect(second.totalPoints).toBe(260);
      expect(second.lastCompletedDate).toBe(getTodayDateKey());
      expect(second.dailyPoints?.[getTodayDateKey()]).toBe(260);

      // Completing with 0 points does not alter history or light up today
      const unchanged = recordCompletedWorkout([], 0);
      expect(unchanged).toEqual(second);
      expect(second.recentExerciseIds).toHaveLength(12);
      expect(new Set(second.recentExerciseIds).size).toBe(12);
      // Newest exercises come first, duplicates collapsed, oldest evicted past 12
      expect(second.recentExerciseIds).toEqual([
        'ex-7',
        'ex-8',
        'ex-2',
        'ex-9',
        'ex-10',
        'ex-11',
        'ex-12',
        'ex-13',
        'ex-14',
        'ex-1',
        'ex-3',
        'ex-4',
      ]);
      expect(loadHistory()).toEqual(second);
    });

    it('supports explicit saveHistory and gracefully handles corrupted history JSON', () => {
      saveHistory({
        recentExerciseIds: ['pushup'],
        lastCompletedDate: '2026-12-20',
        totalPoints: 500,
        dailyPoints: { '2026-12-20': 120 },
      });
      expect(loadHistory()).toEqual({
        recentExerciseIds: ['pushup'],
        lastCompletedDate: '2026-12-20',
        totalPoints: 500,
        dailyPoints: { '2026-12-20': 120 },
      });

      localStorage.setItem('daily_workout_history_v3', 'not-json');
      expect(loadHistory()).toEqual({
        recentExerciseIds: [],
        lastCompletedDate: null,
        totalPoints: 0,
        dailyPoints: {},
      });
    });
  });

  describe('loadOwnedAvatarItems & avatar config', () => {
    it('always includes free defaults (volt, none) even when stored data is empty, partial, missing defaults, or corrupted', () => {
      // Empty storage
      expect(loadOwnedAvatarItems()).toEqual(DEFAULT_OWNED_AVATAR);

      // Partial data (only colors present, missing 'volt' and other keys)
      localStorage.setItem(
        'daily_workout_owned_avatar_v1',
        JSON.stringify({ colors: ['cyan'] })
      );
      expect(loadOwnedAvatarItems()).toEqual({
        colors: ['volt', 'cyan'],
        headgear: ['none'],
        eyewear: ['none'],
        outfits: ['none'],
      });

      // Data omitting free defaults explicitly & containing duplicates
      const withoutDefaults: OwnedAvatarItems = {
        colors: ['magenta', 'magenta'],
        headgear: ['clown'],
        eyewear: ['googly'],
        outfits: ['trash'],
      };
      saveOwnedAvatarItems(withoutDefaults);
      expect(loadOwnedAvatarItems()).toEqual({
        colors: ['volt', 'magenta'],
        headgear: ['none', 'clown'],
        eyewear: ['none', 'googly'],
        outfits: ['none', 'trash'],
      });

      // Legacy item IDs are sanitized cleanly back to defaults
      localStorage.setItem(
        'daily_workout_owned_avatar_v1',
        JSON.stringify({
          colors: ['volt', 'magenta'],
          headgear: ['crown', 'cone'],
          eyewear: ['shades', 'tape'],
          outfits: ['cape', 'bib'],
        })
      );
      expect(loadOwnedAvatarItems()).toEqual({
        colors: ['volt', 'magenta'],
        headgear: ['none', 'cone'],
        eyewear: ['none', 'tape'],
        outfits: ['none', 'bib'],
      });

      // Corrupted JSON
      localStorage.setItem('daily_workout_owned_avatar_v1', '{corrupted');
      expect(loadOwnedAvatarItems()).toEqual(DEFAULT_OWNED_AVATAR);
    });

    it('persists and reloads avatar configuration with default fallback', () => {
      expect(loadAvatarConfig()).toEqual(DEFAULT_AVATAR);

      const custom: AvatarConfig = {
        color: 'cyan',
        headgear: 'cone',
        eyewear: 'tape',
        outfit: 'bib',
      };
      saveAvatarConfig(custom);
      expect(loadAvatarConfig()).toEqual(custom);
    });
  });

  describe('loadTodayState & saveTodayState', () => {
    const makeDayState = (
      dateKey: string,
      duration: number = 40
    ): SavedDayState => ({
      dateKey,
      sessionSeed: 123456,
      preferences: {
        difficulty: 'medium',
        duration: duration as DurationMinutes,
        location: 'home',
        equipment: ['bodyweight'],
      },
      workout: [],
      doneForToday: false,
      hasGeneratedPlan: true,
    });

    it('returns null when nothing is saved', () => {
      expect(loadTodayState()).toBeNull();
    });

    it('returns saved state for today and sanitizes legacy duration', () => {
      const todayKey = getTodayDateKey();
      saveTodayState(makeDayState(todayKey, 45));

      const loaded = loadTodayState();
      expect(loaded).not.toBeNull();
      expect(loaded?.dateKey).toBe(todayKey);
      expect(loaded?.preferences.duration).toBe(40);
    });

    it('ignores stale dates (yesterday returns null)', () => {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      const yesterdayKey = formatDateKey(yesterday);

      saveTodayState(makeDayState(yesterdayKey, 20));
      expect(loadTodayState()).toBeNull();
    });

    it('formats date keys with zero-padded month and day', () => {
      expect(formatDateKey(new Date(2026, 0, 5))).toBe('2026-01-05');
      expect(formatDateKey(new Date(2026, 10, 23))).toBe('2026-11-23');
    });
  });

  describe('session seed persistence', () => {
    it('creates, caches, and updates session seeds in sessionStorage', () => {
      const firstSeed = getOrCreateSessionSeed();
      expect(Number.isFinite(firstSeed)).toBe(true);
      expect(getOrCreateSessionSeed()).toBe(firstSeed);

      saveSessionSeed(999999);
      expect(getOrCreateSessionSeed()).toBe(999999);
    });

    it('recovers from non-numeric sessionStorage values', () => {
      sessionStorage.setItem('daily_workout_session_seed_v1', 'not-a-number');
      const recovered = getOrCreateSessionSeed();
      expect(Number.isFinite(recovered)).toBe(true);
      expect(getOrCreateSessionSeed()).toBe(recovered);
    });
  });

  describe('resetAllAppData', () => {
    it('wipes all saved preferences, gear, history/points, Clive items, today state, and session seed', () => {
      savePreferences({
        difficulty: 'hard',
        duration: 90,
        location: 'gym',
        equipment: ['full-gym'],
      });
      saveEquipmentForLocation('home', ['bodyweight', 'kettlebell']);
      recordCompletedWorkout(['pushup', 'goblet-squat'], 270);
      saveAvatarConfig({
        color: 'magenta',
        headgear: 'cone',
        eyewear: 'tape',
        outfit: 'bib',
      });
      saveOwnedAvatarItems({
        colors: ['volt', 'magenta'],
        headgear: ['none', 'cone'],
        eyewear: ['none', 'tape'],
        outfits: ['none', 'bib'],
      });
      saveSessionSeed(999999);
      saveTodayState({
        dateKey: getTodayDateKey(),
        sessionSeed: 999999,
        preferences: DEFAULT_PREFERENCES,
        workout: [],
        doneForToday: true,
        hasGeneratedPlan: true,
      });

      resetAllAppData();

      expect(loadPreferences()).toEqual(DEFAULT_PREFERENCES);
      expect(loadEquipmentForLocation('home')).toEqual(
        LOCATION_PRESETS.home.defaultEquipment
      );
      expect(loadHistory()).toEqual({
        recentExerciseIds: [],
        lastCompletedDate: null,
        totalPoints: 0,
        dailyPoints: {},
      });
      expect(loadAvatarConfig()).toEqual(DEFAULT_AVATAR);
      expect(loadOwnedAvatarItems()).toEqual(DEFAULT_OWNED_AVATAR);
      expect(loadTodayState()).toBeNull();
      expect(loadAppSettings()).toEqual(DEFAULT_APP_SETTINGS);
      expect(sessionStorage.getItem('daily_workout_session_seed_v1')).toBeNull();
    });

    it('preserves first-run onboarding completion across resetAllAppData', () => {
      expect(hasCompletedOnboarding()).toBe(false);

      markOnboardingCompleted();
      expect(hasCompletedOnboarding()).toBe(true);

      resetAllAppData();
      expect(hasCompletedOnboarding()).toBe(true);

      markOnboardingCompleted(false);
      expect(hasCompletedOnboarding()).toBe(false);
    });

    it('persists first-time Failure Mode briefing state across resetAllAppData', () => {
      expect(hasSeenFailureIntro()).toBe(false);

      markFailureIntroSeen();
      expect(hasSeenFailureIntro()).toBe(true);

      resetAllAppData();
      expect(hasSeenFailureIntro()).toBe(true);

      markFailureIntroSeen(false);
      expect(hasSeenFailureIntro()).toBe(false);
    });
  });

  describe('loadAppSettings & saveAppSettings', () => {
    it('loads defaults, persists valid changes, and recovers from invalid values', () => {
      expect(loadAppSettings()).toEqual(DEFAULT_APP_SETTINGS);

      const custom = {
        ...DEFAULT_APP_SETTINGS,
        cliveInterrupts: 'relentless' as const,
        cliveQuips: false,
        launchCountdown: false,
      };
      saveAppSettings(custom);
      expect(loadAppSettings()).toEqual(custom);

      localStorage.setItem(
        'daily_workout_app_settings_v1',
        JSON.stringify({ cliveInterrupts: 'invalid-mode', cliveQuips: 'nope' })
      );
      expect(loadAppSettings()).toEqual(DEFAULT_APP_SETTINGS);
    });
  });
});
