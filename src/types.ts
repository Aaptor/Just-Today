export type Difficulty = 'easy' | 'medium' | 'hard' | 'brutal';

export type WorkoutMode = 'standard' | 'failure';

export type DurationMinutes = 20 | 40 | 60 | 90;

export type LocationPreset = 'home' | 'quiet' | 'gym' | 'outdoors';

export type Equipment =
  | 'bodyweight'
  | 'dumbbells'
  | 'bands'
  | 'pullup-bar'
  | 'kettlebell'
  | 'full-gym';

export type MovementPattern =
  | 'push'
  | 'pull'
  | 'squat'
  | 'hinge'
  | 'core'
  | 'conditioning';

export type MovementSubType =
  | 'horizontal'
  | 'vertical'
  | 'bilateral'
  | 'unilateral'
  | 'anti-extension'
  | 'anti-rotation'
  | 'carry'
  | 'metabolic';

export type LoadProfile = 'strength' | 'hypertrophy' | 'endurance' | 'isometric';

export type PrescriptionType = 'reps' | 'per-side' | 'seconds';

export interface Exercise {
  id: string;
  name: string;
  pattern: MovementPattern;
  subType: MovementSubType;
  loadProfile: LoadProfile;
  equipment: Equipment;
  difficulties: Difficulty[];
  prescriptionType: PrescriptionType;
  /** True if the move involves jumping or loud foot impacts */
  noisy?: boolean;
  /** True if the move needs open floor space to travel */
  needsSpace?: boolean;
  /** Plain-English 1-sentence form cue */
  cue: string;
}

export interface PlannedExercise {
  instanceId: string;
  exercise: Exercise;
  sets: number;
  targetLabel: string;
  completed: boolean;
  /** True if Clive already interrupted this exercise and added an extra set */
  cliveInterrupted?: boolean;
}

export type CliveInterruptMode = 'off' | 'occasional' | 'relentless';

export interface AppSettings {
  cliveInterrupts: CliveInterruptMode;
  cliveQuips: boolean;
  introCutscene: boolean;
  hapticsEnabled: boolean;
  launchCountdown: boolean;
  showPoseIllustrations: boolean;
  rememberGearByLocation: boolean;
}

export interface WorkoutPreferences {
  difficulty: Difficulty;
  duration: DurationMinutes;
  location: LocationPreset;
  equipment: Equipment[];
  mode?: WorkoutMode;
}

export interface SavedDayState {
  dateKey: string;
  sessionSeed: number;
  preferences: WorkoutPreferences;
  workout: PlannedExercise[];
  doneForToday: boolean;
  hasGeneratedPlan: boolean;
}

export interface WorkoutHistory {
  recentExerciseIds: string[];
  lastCompletedDate: string | null;
  totalPoints: number;
  /** Map of YYYY-MM-DD -> total points earned on that calendar day */
  dailyPoints?: Record<string, number>;
}

export type AvatarColor =
  | 'volt'
  | 'magenta'
  | 'bubblegum'
  | 'slime'
  | 'solar'
  | 'violet'
  | 'ice'
  | 'cyan'
  | 'orange'
  | 'crimson'
  | 'gold';

export type AvatarHeadgear =
  | 'none'
  | 'cone'
  | 'propeller'
  | 'dunce'
  | 'banana'
  | 'sock'
  | 'bucket'
  | 'pigeon'
  | 'anvil'
  | 'crown-cardboard'
  | 'clown'
  | 'overlord-crown';

export type AvatarEyewear =
  | 'none'
  | 'monocle'
  | 'googly'
  | 'pacifier'
  | 'tape'
  | 'snorkel'
  | 'clown-nose'
  | 'sticky-note'
  | 'blindfold';

export type AvatarOutfit =
  | 'none'
  | 'floaties'
  | 'bib'
  | 'bowtie'
  | 'shackle'
  | 'cone-collar'
  | 'sign'
  | 'tutu'
  | 'trash'
  | 'gold-lanyard';

export interface AvatarConfig {
  color: AvatarColor;
  headgear: AvatarHeadgear;
  eyewear: AvatarEyewear;
  outfit: AvatarOutfit;
}

export interface OwnedAvatarItems {
  colors: AvatarColor[];
  headgear: AvatarHeadgear[];
  eyewear: AvatarEyewear[];
  outfits: AvatarOutfit[];
}

export type EntitlementId =
  | 'custom-title'
  | 'girlfriend-sharon'
  | 'pe-overlord';

export type EntitlementSource =
  | 'code'
  | 'stripe-redirect'
  | 'cloud'
  | 'points';

export interface EntitlementRecord {
  id: EntitlementId;
  grantedAt: string;
  source: EntitlementSource;
}

export interface SupporterPerks {
  entitlements: EntitlementId[];
  records?: EntitlementRecord[];
  hasCustomTitle: boolean;
  customTitle: string;
  hasGirlfriend: boolean;
  hasOverlordBundle: boolean;
  bonusClaimed: boolean;
}
