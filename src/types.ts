export type Difficulty = 'easy' | 'medium' | 'hard';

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
}

export interface WorkoutPreferences {
  difficulty: Difficulty;
  duration: DurationMinutes;
  location: LocationPreset;
  equipment: Equipment[];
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
}

export type AvatarColor =
  | 'volt'
  | 'cyan'
  | 'magenta'
  | 'solar'
  | 'violet'
  | 'orange';

export type AvatarHeadgear =
  | 'none'
  | 'headband'
  | 'cap'
  | 'crown'
  | 'halo'
  | 'horns';

export type AvatarEyewear =
  | 'none'
  | 'shades'
  | 'visor'
  | 'eyepatch'
  | 'scouter';

export type AvatarOutfit =
  | 'none'
  | 'hoodie'
  | 'chain'
  | 'scarf'
  | 'cape';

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
