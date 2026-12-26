import {
  EMPTY_SUPPORTER_PERKS,
  normalizeSupporterPerks,
} from './entitlements';
import {
  createSessionSeed,
  getPlannedSetCount,
  LOCATION_PRESETS,
} from './generator';
import type {
  AppSettings,
  AvatarConfig,
  CliveInterruptMode,
  Difficulty,
  DurationMinutes,
  Equipment,
  LocationPreset,
  OwnedAvatarItems,
  SavedDayState,
  SupporterPerks,
  WorkoutHistory,
  WorkoutMode,
  WorkoutPreferences,
} from '../types';

const PREFS_KEY = 'daily_workout_prefs_v1';
const LOCATION_GEAR_KEY = 'daily_workout_location_gear_v1';
const DAY_STATE_KEY = 'daily_workout_day_v2';
const HISTORY_KEY = 'daily_workout_history_v3';
const SESSION_SEED_KEY = 'daily_workout_session_seed_v1';
const AVATAR_KEY = 'daily_workout_avatar_v1';
const OWNED_AVATAR_KEY = 'daily_workout_owned_avatar_v1';
const SETTINGS_KEY = 'daily_workout_app_settings_v1';
const SUPPORTER_PERKS_KEY = 'daily_workout_supporter_perks_v1';
const ONBOARDING_DONE_KEY = 'daily_workout_onboarding_done_v1';
const FAILURE_INTRO_DONE_KEY = 'daily_workout_failure_intro_done_v1';

export const DEFAULT_SUPPORTER_PERKS: SupporterPerks = {
  ...EMPTY_SUPPORTER_PERKS,
};

export const DEFAULT_APP_SETTINGS: AppSettings = {
  cliveInterrupts: 'occasional',
  cliveQuips: true,
  introCutscene: true,
  hapticsEnabled: true,
  launchCountdown: true,
  showPoseIllustrations: true,
  rememberGearByLocation: true,
};

export const DEFAULT_AVATAR: AvatarConfig = {
  color: 'volt',
  headgear: 'none',
  eyewear: 'none',
  outfit: 'none',
};

export const DEFAULT_OWNED_AVATAR: OwnedAvatarItems = {
  colors: ['volt'],
  headgear: ['none'],
  eyewear: ['none'],
  outfits: ['none'],
};

export const DEFAULT_PREFERENCES: WorkoutPreferences = {
  difficulty: 'medium',
  duration: 20,
  location: 'home',
  equipment: ['bodyweight'],
};

export const FAILURE_POINTS_PER_SET = 20;

export const STANDARD_POINTS_PER_SET: Record<Difficulty, number> = {
  easy: 3,
  medium: 5,
  hard: 7,
  brutal: 9,
};

export const FAILURE_MODE_POINTS = 160;

export function getPointsPerSet(
  difficulty: Difficulty,
  mode: WorkoutMode = 'standard'
): number {
  if (mode === 'failure') return FAILURE_POINTS_PER_SET;
  return STANDARD_POINTS_PER_SET[difficulty];
}

export function calculateWorkoutPoints(
  duration: DurationMinutes,
  difficulty: Difficulty,
  mode: WorkoutMode = 'standard'
): number {
  return (
    getPlannedSetCount(duration, difficulty, mode) *
    getPointsPerSet(difficulty, mode)
  );
}

export function calculateEarnedPoints(
  duration: DurationMinutes,
  difficulty: Difficulty,
  completedCount: number,
  plannedCount: number,
  mode: WorkoutMode = 'standard',
  completedSets?: number
): number {
  if (typeof completedSets === 'number') {
    if (completedSets <= 0) return 0;
    return Math.round(completedSets * getPointsPerSet(difficulty, mode));
  }
  if (completedCount <= 0 || plannedCount <= 0) return 0;
  const maxPoints = calculateWorkoutPoints(duration, difficulty, mode);
  const ratio = Math.min(1, completedCount / plannedCount);
  return Math.round(maxPoints * ratio);
}

export function formatDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getTodayDateKey(): string {
  return formatDateKey(new Date());
}

export function getOrCreateSessionSeed(): number {
  try {
    const existing = sessionStorage.getItem(SESSION_SEED_KEY);
    if (existing) {
      const parsed = Number(existing);
      if (Number.isFinite(parsed)) return parsed;
    }
    const fresh = createSessionSeed();
    sessionStorage.setItem(SESSION_SEED_KEY, String(fresh));
    return fresh;
  } catch {
    return createSessionSeed();
  }
}

export function saveSessionSeed(seed: number): void {
  try {
    sessionStorage.setItem(SESSION_SEED_KEY, String(seed));
  } catch {
    // Ignore storage errors
  }
}

export function loadEquipmentForLocation(
  location: LocationPreset
): Equipment[] {
  try {
    const raw = localStorage.getItem(LOCATION_GEAR_KEY);
    if (raw) {
      const map = JSON.parse(raw) as Partial<
        Record<LocationPreset, Equipment[]>
      >;
      const saved = map[location];
      if (Array.isArray(saved) && saved.length > 0) {
        return [...saved];
      }
    }
  } catch {
    // Ignore parse errors
  }
  return [...LOCATION_PRESETS[location].defaultEquipment];
}

export function saveEquipmentForLocation(
  location: LocationPreset,
  equipment: Equipment[]
): void {
  try {
    const raw = localStorage.getItem(LOCATION_GEAR_KEY);
    const map = raw
      ? (JSON.parse(raw) as Partial<Record<LocationPreset, Equipment[]>>)
      : {};
    map[location] = [...equipment];
    localStorage.setItem(LOCATION_GEAR_KEY, JSON.stringify(map));
  } catch {
    // Ignore storage errors
  }
}

const VALID_DIFFICULTIES: Difficulty[] = ['easy', 'medium', 'hard', 'brutal'];
const VALID_DURATIONS: DurationMinutes[] = [20, 40, 60, 90];

function sanitizeDifficulty(val: unknown): Difficulty {
  if (typeof val === 'string' && VALID_DIFFICULTIES.includes(val as Difficulty)) {
    return val as Difficulty;
  }
  return DEFAULT_PREFERENCES.difficulty;
}

function sanitizeDuration(val: unknown): DurationMinutes {
  if (typeof val === 'number' && VALID_DURATIONS.includes(val as DurationMinutes)) {
    return val as DurationMinutes;
  }
  if (typeof val === 'number') {
    if (val <= 25) return 20;
    if (val <= 50) return 40;
    if (val <= 75) return 60;
    return 90;
  }
  return DEFAULT_PREFERENCES.duration;
}

export function loadPreferences(): WorkoutPreferences {
  try {
    const raw = localStorage.getItem(PREFS_KEY);
    if (!raw) return DEFAULT_PREFERENCES;
    const parsed = JSON.parse(raw) as Partial<WorkoutPreferences>;
    return {
      difficulty: sanitizeDifficulty(parsed.difficulty),
      duration: sanitizeDuration(parsed.duration),
      location: parsed.location ?? DEFAULT_PREFERENCES.location,
      equipment:
        Array.isArray(parsed.equipment) && parsed.equipment.length > 0
          ? parsed.equipment
          : DEFAULT_PREFERENCES.equipment,
      ...(parsed.mode === 'failure' ? { mode: 'failure' as const } : {}),
    };
  } catch {
    return DEFAULT_PREFERENCES;
  }
}

export function savePreferences(prefs: WorkoutPreferences): void {
  try {
    localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
  } catch {
    // Ignore storage quota or private browsing errors
  }
}

export function loadTodayState(): SavedDayState | null {
  try {
    const raw = localStorage.getItem(DAY_STATE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as SavedDayState;
    if (parsed.dateKey !== getTodayDateKey()) {
      return null;
    }
    parsed.preferences = {
      ...parsed.preferences,
      difficulty: sanitizeDifficulty(parsed.preferences?.difficulty),
      duration: sanitizeDuration(parsed.preferences?.duration),
    };
    return parsed;
  } catch {
    return null;
  }
}

export function saveTodayState(state: SavedDayState): void {
  try {
    localStorage.setItem(DAY_STATE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage errors
  }
}

const DATE_KEY_RE = /^\d{4}-\d{2}-\d{2}$/;

function sanitizeDailyPoints(raw: unknown): Record<string, number> {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  const result: Record<string, number> = {};
  for (const [key, val] of Object.entries(raw as Record<string, unknown>)) {
    if (
      DATE_KEY_RE.test(key) &&
      typeof val === 'number' &&
      Number.isFinite(val) &&
      val > 0
    ) {
      result[key] = Math.round(val);
    }
  }
  return result;
}

export function loadHistory(): WorkoutHistory {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    if (!raw) {
      return {
        recentExerciseIds: [],
        lastCompletedDate: null,
        totalPoints: 0,
        dailyPoints: {},
      };
    }
    const parsed = JSON.parse(raw) as Partial<WorkoutHistory>;
    const lastCompletedDate = parsed.lastCompletedDate ?? null;
    const totalPoints =
      typeof parsed.totalPoints === 'number' ? parsed.totalPoints : 0;
    const dailyPoints = sanitizeDailyPoints(parsed.dailyPoints);
    if (
      Object.keys(dailyPoints).length === 0 &&
      lastCompletedDate &&
      DATE_KEY_RE.test(lastCompletedDate) &&
      totalPoints > 0
    ) {
      dailyPoints[lastCompletedDate] = Math.min(totalPoints, 120);
    }
    return {
      recentExerciseIds: Array.isArray(parsed.recentExerciseIds)
        ? parsed.recentExerciseIds
        : [],
      lastCompletedDate,
      totalPoints,
      dailyPoints,
    };
  } catch {
    return {
      recentExerciseIds: [],
      lastCompletedDate: null,
      totalPoints: 0,
      dailyPoints: {},
    };
  }
}

export function saveHistory(history: WorkoutHistory): void {
  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
  } catch {
    // Ignore storage errors
  }
}

export function recordCompletedWorkout(
  exerciseIds: string[],
  earnedPoints: number
): WorkoutHistory {
  const prev = loadHistory();
  if (earnedPoints <= 0) {
    return prev;
  }

  const today = getTodayDateKey();
  const mergedIds = Array.from(
    new Set([...exerciseIds, ...prev.recentExerciseIds])
  ).slice(0, 12);

  const nextDailyPoints: Record<string, number> = {
    ...(prev.dailyPoints ?? {}),
  };
  nextDailyPoints[today] = (nextDailyPoints[today] ?? 0) + earnedPoints;

  const next: WorkoutHistory = {
    recentExerciseIds: mergedIds,
    lastCompletedDate: today,
    totalPoints: prev.totalPoints + earnedPoints,
    dailyPoints: nextDailyPoints,
  };
  saveHistory(next);
  return next;
}

const VALID_COLORS = new Set<string>([
  'volt',
  'magenta',
  'bubblegum',
  'slime',
  'solar',
  'violet',
  'ice',
  'cyan',
  'orange',
  'crimson',
  'gold',
]);
const VALID_HEADGEAR = new Set<string>([
  'none',
  'cone',
  'propeller',
  'dunce',
  'banana',
  'sock',
  'bucket',
  'pigeon',
  'anvil',
  'crown-cardboard',
  'clown',
  'overlord-crown',
]);
const VALID_EYEWEAR = new Set<string>([
  'none',
  'monocle',
  'googly',
  'pacifier',
  'tape',
  'snorkel',
  'clown-nose',
  'sticky-note',
  'blindfold',
]);
const VALID_OUTFITS = new Set<string>([
  'none',
  'floaties',
  'bib',
  'bowtie',
  'shackle',
  'cone-collar',
  'sign',
  'tutu',
  'trash',
  'gold-lanyard',
]);

export function loadAvatarConfig(): AvatarConfig {
  try {
    const raw = localStorage.getItem(AVATAR_KEY);
    if (!raw) return DEFAULT_AVATAR;
    const parsed = JSON.parse(raw) as Partial<AvatarConfig>;
    return {
      color:
        parsed.color && VALID_COLORS.has(parsed.color)
          ? parsed.color
          : DEFAULT_AVATAR.color,
      headgear:
        parsed.headgear && VALID_HEADGEAR.has(parsed.headgear)
          ? parsed.headgear
          : DEFAULT_AVATAR.headgear,
      eyewear:
        parsed.eyewear && VALID_EYEWEAR.has(parsed.eyewear)
          ? parsed.eyewear
          : DEFAULT_AVATAR.eyewear,
      outfit:
        parsed.outfit && VALID_OUTFITS.has(parsed.outfit)
          ? parsed.outfit
          : DEFAULT_AVATAR.outfit,
    };
  } catch {
    return DEFAULT_AVATAR;
  }
}

export function saveAvatarConfig(config: AvatarConfig): void {
  try {
    localStorage.setItem(AVATAR_KEY, JSON.stringify(config));
  } catch {
    // Ignore storage errors
  }
}

export function loadOwnedAvatarItems(): OwnedAvatarItems {
  try {
    const raw = localStorage.getItem(OWNED_AVATAR_KEY);
    if (!raw) return DEFAULT_OWNED_AVATAR;
    const parsed = JSON.parse(raw) as Partial<OwnedAvatarItems>;
    const validColors = (parsed.colors ?? []).filter((c) => VALID_COLORS.has(c));
    const validHeadgear = (parsed.headgear ?? []).filter((h) =>
      VALID_HEADGEAR.has(h)
    );
    const validEyewear = (parsed.eyewear ?? []).filter((e) =>
      VALID_EYEWEAR.has(e)
    );
    const validOutfits = (parsed.outfits ?? []).filter((o) =>
      VALID_OUTFITS.has(o)
    );
    return {
      colors: Array.from(
        new Set([...DEFAULT_OWNED_AVATAR.colors, ...validColors])
      ),
      headgear: Array.from(
        new Set([...DEFAULT_OWNED_AVATAR.headgear, ...validHeadgear])
      ),
      eyewear: Array.from(
        new Set([...DEFAULT_OWNED_AVATAR.eyewear, ...validEyewear])
      ),
      outfits: Array.from(
        new Set([...DEFAULT_OWNED_AVATAR.outfits, ...validOutfits])
      ),
    };
  } catch {
    return DEFAULT_OWNED_AVATAR;
  }
}

export function saveOwnedAvatarItems(owned: OwnedAvatarItems): void {
  try {
    localStorage.setItem(OWNED_AVATAR_KEY, JSON.stringify(owned));
  } catch {
    // Ignore storage errors
  }
}

export const EMPTY_HISTORY: WorkoutHistory = {
  recentExerciseIds: [],
  lastCompletedDate: null,
  totalPoints: 0,
  dailyPoints: {},
};

const VALID_INTERRUPT_MODES = new Set<CliveInterruptMode>([
  'off',
  'occasional',
  'relentless',
]);

export function loadAppSettings(): AppSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return { ...DEFAULT_APP_SETTINGS };
    const parsed = JSON.parse(raw) as Partial<AppSettings>;
    return {
      cliveInterrupts:
        parsed.cliveInterrupts &&
        VALID_INTERRUPT_MODES.has(parsed.cliveInterrupts)
          ? parsed.cliveInterrupts
          : DEFAULT_APP_SETTINGS.cliveInterrupts,
      cliveQuips:
        typeof parsed.cliveQuips === 'boolean'
          ? parsed.cliveQuips
          : DEFAULT_APP_SETTINGS.cliveQuips,
      introCutscene:
        typeof parsed.introCutscene === 'boolean'
          ? parsed.introCutscene
          : DEFAULT_APP_SETTINGS.introCutscene,
      hapticsEnabled:
        typeof parsed.hapticsEnabled === 'boolean'
          ? parsed.hapticsEnabled
          : DEFAULT_APP_SETTINGS.hapticsEnabled,
      launchCountdown:
        typeof parsed.launchCountdown === 'boolean'
          ? parsed.launchCountdown
          : DEFAULT_APP_SETTINGS.launchCountdown,
      showPoseIllustrations:
        typeof parsed.showPoseIllustrations === 'boolean'
          ? parsed.showPoseIllustrations
          : DEFAULT_APP_SETTINGS.showPoseIllustrations,
      rememberGearByLocation:
        typeof parsed.rememberGearByLocation === 'boolean'
          ? parsed.rememberGearByLocation
          : DEFAULT_APP_SETTINGS.rememberGearByLocation,
    };
  } catch {
    return { ...DEFAULT_APP_SETTINGS };
  }
}

export function saveAppSettings(settings: AppSettings): void {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage errors
  }
}

export function loadSupporterPerks(): SupporterPerks {
  try {
    const raw = localStorage.getItem(SUPPORTER_PERKS_KEY);
    if (!raw) return normalizeSupporterPerks(null);
    const parsed = JSON.parse(raw) as Partial<SupporterPerks>;
    return normalizeSupporterPerks(parsed);
  } catch {
    return normalizeSupporterPerks(null);
  }
}

export function saveSupporterPerks(perks: SupporterPerks): void {
  try {
    localStorage.setItem(
      SUPPORTER_PERKS_KEY,
      JSON.stringify(normalizeSupporterPerks(perks))
    );
  } catch {
    // Ignore storage errors
  }
}

export function hasCompletedOnboarding(): boolean {
  try {
    return localStorage.getItem(ONBOARDING_DONE_KEY) === '1';
  } catch {
    return false;
  }
}

export function markOnboardingCompleted(completed = true): void {
  try {
    if (completed) {
      localStorage.setItem(ONBOARDING_DONE_KEY, '1');
    } else {
      localStorage.removeItem(ONBOARDING_DONE_KEY);
    }
  } catch {
    // Ignore storage errors
  }
}

export function hasSeenFailureIntro(): boolean {
  try {
    return localStorage.getItem(FAILURE_INTRO_DONE_KEY) === '1';
  } catch {
    return false;
  }
}

export function markFailureIntroSeen(seen = true): void {
  try {
    if (seen) {
      localStorage.setItem(FAILURE_INTRO_DONE_KEY, '1');
    } else {
      localStorage.removeItem(FAILURE_INTRO_DONE_KEY);
    }
  } catch {
    // Ignore storage errors
  }
}

/**
 * Clears all persisted workouts, preferences, point-bought Clive gear, points,
 * settings, and session seed — while ALWAYS preserving real-money Supporter Perks
 * and first-run onboarding completion state.
 */
export function resetAllAppData(): void {
  try {
    localStorage.removeItem(PREFS_KEY);
    localStorage.removeItem(LOCATION_GEAR_KEY);
    localStorage.removeItem(DAY_STATE_KEY);
    localStorage.removeItem(HISTORY_KEY);
    localStorage.removeItem(AVATAR_KEY);
    localStorage.removeItem(OWNED_AVATAR_KEY);
    localStorage.removeItem(SETTINGS_KEY);
  } catch {
    // Ignore storage errors
  }
  try {
    sessionStorage.removeItem(SESSION_SEED_KEY);
  } catch {
    // Ignore storage errors
  }
}
