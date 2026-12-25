import { useCallback, useEffect, useRef, useState } from 'react';
import { AboutScreen } from './components/AboutScreen';
import { AvatarScreen } from './components/AvatarScreen';
import { BackgroundDoodles } from './components/BackgroundDoodles';
import { CliveInterruptModal } from './components/CliveInterruptModal';
import { CliveTipModal } from './components/CliveTipModal';
import { CompletionView } from './components/CompletionView';
import { GrabCutscene } from './components/GrabCutscene';
import { HypeLoader } from './components/HypeLoader';
import { MascotAvatar } from './components/MascotAvatar';
import { OnboardingFlow } from './components/OnboardingFlow';
import { SettingsScreen } from './components/SettingsScreen';
import { SetupWizard } from './components/SetupWizard';
import { SignInScreen } from './components/SignInScreen';
import { StartScreen } from './components/StartScreen';
import { WorkoutDeck } from './components/WorkoutDeck';
import {
  type SyncSnapshot,
  isCloudConfigured,
  onCloudAuthChange,
  restoreVerifiedPurchases,
  syncWithCloud,
} from './lib/cloudSync';
import {
  canSwapExercise,
  createSessionSeed,
  formatDurationShort,
  generateWorkout,
  getPlannedExerciseCount,
  LOCATION_PRESETS,
  swapExerciseInWorkout,
} from './lib/generator';
import {
  isMusicEnabled,
  setMusicEnabled,
  stopWorkoutMusic,
  syncWorkoutMusic,
} from './lib/music';
import {
  pickFastTapSuspicionLine,
  pickInterruptLine,
  pickMuteOffendedLine,
  pickQuip,
  pickWardrobeBackhandedLine,
  type QuipTrigger,
} from './lib/quips';
import {
  isSoundEnabled,
  playBack,
  playCutsceneSting,
  playExerciseClear,
  playReluctantLift,
  playRemove,
  playStageClear,
  playStepSelect,
  playSwap,
  playUndo,
  setSoundEnabled,
} from './lib/sound';
import {
  calculateEarnedPoints,
  calculateWorkoutPoints,
  DEFAULT_APP_SETTINGS,
  DEFAULT_AVATAR,
  DEFAULT_OWNED_AVATAR,
  DEFAULT_PREFERENCES,
  EMPTY_HISTORY,
  getOrCreateSessionSeed,
  getTodayDateKey,
  hasCompletedOnboarding,
  loadAppSettings,
  loadAvatarConfig,
  loadHistory,
  loadOwnedAvatarItems,
  loadPreferences,
  loadSupporterPerks,
  loadTodayState,
  markOnboardingCompleted,
  recordCompletedWorkout,
  resetAllAppData,
  saveAppSettings,
  saveAvatarConfig,
  saveHistory,
  saveOwnedAvatarItems,
  savePreferences,
  saveSessionSeed,
  saveSupporterPerks,
  saveTodayState,
} from './lib/storage';
import {
  pickCustomTitleQuip,
  pickSharonBoardQuip,
  redeemSupporterCode,
} from './lib/tipJar';
import type {
  AppSettings,
  AvatarConfig,
  Equipment,
  OwnedAvatarItems,
  PlannedExercise,
  SupporterPerks,
  WorkoutHistory,
  WorkoutMode,
  WorkoutPreferences,
} from './types';

const EQUIPMENT_LABELS: Record<Equipment, string> = {
  bodyweight: 'Bodyweight',
  dumbbells: 'Dumbbells',
  bands: 'Bands',
  'pullup-bar': 'Pull-up Bar',
  kettlebell: 'Kettlebell',
  'full-gym': 'Full Gym',
};

const BAND_TONES = [
  'tone-sage',
  'tone-sky',
  'tone-sand',
  'tone-lavender',
  'tone-peach',
  'tone-rose',
];

const EXIT_DURATION_MS = 210;

function capitalize(str: string): string {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

function haptic(pattern: number | number[]) {
  if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
    navigator.vibrate(pattern);
  }
}

interface CompletionSnapshot {
  workout: PlannedExercise[];
  previousHistory: WorkoutHistory;
}

interface PendingInterrupt {
  instanceId: string;
  exerciseName: string;
  previousSets: number;
  newSets: number;
  line: string;
}

export function App() {
  const [history, setHistory] = useState(() => loadHistory());
  const [appSettings, setAppSettings] = useState<AppSettings>(() =>
    loadAppSettings()
  );
  const [avatarConfig, setAvatarConfig] = useState<AvatarConfig>(() =>
    loadAvatarConfig()
  );
  const [ownedItems, setOwnedItems] = useState<OwnedAvatarItems>(() =>
    loadOwnedAvatarItems()
  );
  const [supporterPerks, setSupporterPerks] = useState<SupporterPerks>(() =>
    loadSupporterPerks()
  );

  const [initial] = useState(() => {
    const savedToday = loadTodayState();
    const currentSessionSeed = getOrCreateSessionSeed();

    if (savedToday && savedToday.hasGeneratedPlan) {
      const isSameSession = savedToday.sessionSeed === currentSessionSeed;
      return {
        sessionSeed: currentSessionSeed,
        preferences: savedToday.preferences,
        workout: isSameSession
          ? savedToday.workout
          : generateWorkout(
              savedToday.preferences,
              currentSessionSeed,
              loadHistory().recentExerciseIds
            ),
        doneForToday: savedToday.doneForToday,
        showWizard: false,
        hasGeneratedPlan: true,
      };
    }

    const prefs = loadPreferences();
    return {
      sessionSeed: currentSessionSeed,
      preferences: prefs,
      workout: [] as PlannedExercise[],
      doneForToday: false,
      showWizard: true,
      hasGeneratedPlan: false,
    };
  });

  const [sessionSeed, setSessionSeed] = useState<number>(initial.sessionSeed);
  const [preferences, setPreferences] = useState<WorkoutPreferences>(
    initial.preferences
  );
  const [workout, setWorkout] = useState<PlannedExercise[]>(initial.workout);
  const [activeCardId, setActiveCardId] = useState<string>(
    () => initial.workout.find((w) => !w.completed)?.instanceId ?? ''
  );
  const [exitingId, setExitingId] = useState<string | null>(null);
  const [boardQuip, setBoardQuip] = useState<{
    id: number;
    text: string;
    mood: 'smug' | 'disappointed' | 'furious';
    speaker?: 'clive' | 'sharon';
    stamp?: string;
  } | null>(null);
  const [menuToast, setMenuToast] = useState<{
    id: number;
    text: string;
    mood: 'smug' | 'disappointed' | 'furious';
  } | null>(null);
  const [undoStack, setUndoStack] = useState<PlannedExercise[][]>([]);
  const [completionSnapshot, setCompletionSnapshot] =
    useState<CompletionSnapshot | null>(null);
  const [doneForToday, setDoneForToday] = useState<boolean>(
    initial.doneForToday
  );
  const [lastEarnedPoints, setLastEarnedPoints] = useState<number>(() =>
    calculateWorkoutPoints(
      initial.preferences.duration,
      initial.preferences.difficulty
    )
  );
  const [lastCompletedStats, setLastCompletedStats] = useState<{
    completed: number;
    planned: number;
    sessionSeconds?: number;
  }>(() => ({
    completed: initial.workout.filter((w) => w.completed).length,
    planned: Math.max(
      initial.workout.length,
      getPlannedExerciseCount(initial.preferences.duration)
    ),
  }));
  const [showMenu, setShowMenu] = useState<boolean>(true);
  const [showAbout, setShowAbout] = useState<boolean>(false);
  const [showAvatar, setShowAvatar] = useState<boolean>(false);
  const [showSettings, setShowSettings] = useState<boolean>(false);
  const [showSync, setShowSync] = useState<boolean>(false);
  const [showOnboarding, setShowOnboarding] = useState<boolean>(() => {
    if (hasCompletedOnboarding()) return false;
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      if (params.get('unlock') || params.get('restore') === '1') {
        markOnboardingCompleted(true);
        return false;
      }
    }
    return true;
  });
  const [isReplayingOnboarding, setIsReplayingOnboarding] =
    useState<boolean>(false);
  const [showTipJar, setShowTipJar] = useState<boolean>(false);
  const [tipUnlockNotice, setTipUnlockNotice] = useState<string | null>(null);
  const [pendingPointsDeposit, setPendingPointsDeposit] = useState<{
    id: number;
    from: number;
    earned: number;
    to: number;
  } | null>(null);
  const handlePointsDepositDone = useCallback(() => {
    setPendingPointsDeposit(null);
  }, []);
  const [showWizard, setShowWizard] = useState<boolean>(false);
  const [wizardMode, setWizardMode] = useState<WorkoutMode>('failure');
  const [wizardFromMenu, setWizardFromMenu] = useState<boolean>(true);
  const [isLoadingPlan, setIsLoadingPlan] = useState<boolean>(false);
  const [hasSeenGrabCutscene, setHasSeenGrabCutscene] = useState<boolean>(false);
  const [pendingInterrupt, setPendingInterrupt] =
    useState<PendingInterrupt | null>(null);
  const [pendingSeshTarget, setPendingSeshTarget] = useState<
    | null
    | 'wizard-from-menu'
    | 'wizard-failure'
    | 'wizard-fresh'
    | 'replay-only'
  >(null);
  const [soundOn, setSoundOn] = useState<boolean>(() => isSoundEnabled());
  const [musicOn, setMusicOn] = useState<boolean>(() => isMusicEnabled());
  const [hasGeneratedPlan, setHasGeneratedPlan] = useState<boolean>(
    initial.hasGeneratedPlan
  );

  const handleToggleSound = () => {
    const next = !soundOn;
    setSoundEnabled(next);
    setSoundOn(next);
    if (!next) {
      stopWorkoutMusic();
      const line = pickMuteOffendedLine('sound');
      if (showMenu) {
        showMenuToast(line, 'furious');
      } else {
        showBoardToast(line, {
          mood: 'furious',
          stamp: 'MUTED THE GAFFER',
          durationMs: 3800,
        });
      }
    } else {
      playStepSelect(1);
    }
  };

  const handleToggleMusic = () => {
    const next = !musicOn;
    setMusicEnabled(next);
    setMusicOn(next);
    if (next && !soundOn) {
      setSoundEnabled(true);
      setSoundOn(true);
    }
    if (next) {
      playStepSelect(2);
    } else {
      showBoardToast(pickMuteOffendedLine('music'), {
        mood: 'disappointed',
        stamp: 'CASSETTE EJECTED',
        durationMs: 3600,
      });
    }
  };

  // Drive adaptive background music during active workouts
  const isWorkoutBoardVisible =
    !showOnboarding &&
    !showSync &&
    !showMenu &&
    !showWizard &&
    !isLoadingPlan &&
    !doneForToday &&
    !showAbout &&
    !showAvatar &&
    !showSettings &&
    pendingSeshTarget === null &&
    workout.some((w) => !w.completed);

  const musicMode: WorkoutMode = preferences.mode ?? 'standard';
  const musicCompleted = workout.filter((w) => w.completed).length;
  const musicTotal = workout.length;
  const musicProgress = musicTotal > 0 ? musicCompleted / musicTotal : 0;

  useEffect(() => {
    syncWorkoutMusic({
      active: isWorkoutBoardVisible,
      mode: musicMode,
      progress: musicProgress,
    });
  }, [isWorkoutBoardVisible, musicMode, musicProgress, musicOn, soundOn]);

  useEffect(() => {
    return () => {
      stopWorkoutMusic();
    };
  }, []);

  const exitTimerRef = useRef<number | null>(null);
  const quipTimerRef = useRef<number | null>(null);
  const menuToastTimerRef = useRef<number | null>(null);
  const workoutStartedAtRef = useRef<number>(Date.now());
  const lastCompleteAtRef = useRef<number>(Date.now());

  const showMenuToast = useCallback(
    (text: string, mood: 'smug' | 'disappointed' | 'furious' = 'furious') => {
      if (menuToastTimerRef.current !== null) {
        window.clearTimeout(menuToastTimerRef.current);
      }
      setMenuToast({ id: Date.now(), text, mood });
      menuToastTimerRef.current = window.setTimeout(() => {
        setMenuToast(null);
      }, 3800);
    },
    []
  );

  const showBoardToast = useCallback(
    (
      text: string,
      opts: {
        mood?: 'smug' | 'disappointed' | 'furious';
        speaker?: 'clive' | 'sharon';
        stamp?: string;
        durationMs?: number;
      } = {}
    ) => {
      if (quipTimerRef.current !== null) {
        window.clearTimeout(quipTimerRef.current);
      }
      setBoardQuip({
        id: Date.now(),
        text,
        mood: opts.mood ?? 'smug',
        speaker: opts.speaker ?? 'clive',
        stamp: opts.stamp,
      });
      quipTimerRef.current = window.setTimeout(() => {
        setBoardQuip(null);
      }, opts.durationMs ?? 3600);
    },
    []
  );

  const triggerHaptic = useCallback(
    (pattern: number | number[]) => {
      if (!appSettings.hapticsEnabled) return;
      haptic(pattern);
    },
    [appSettings.hapticsEnabled]
  );

  const handleUpdateSettings = useCallback((next: AppSettings) => {
    saveAppSettings(next);
    setAppSettings(next);
  }, []);

  const handleUpdateSupporterPerks = useCallback(
    (next: SupporterPerks, bonusPoints = 0) => {
      saveSupporterPerks(next);
      setSupporterPerks(next);
      if (bonusPoints > 0) {
        setHistory((prev) => {
          const updated: WorkoutHistory = {
            ...prev,
            totalPoints: prev.totalPoints + bonusPoints,
          };
          saveHistory(updated);
          return updated;
        });
      }
    },
    []
  );

  const handlePurchasePerkWithPoints = useCallback(
    (next: SupporterPerks, pointsSpent: number) => {
      saveSupporterPerks(next);
      setSupporterPerks(next);
      if (pointsSpent > 0) {
        setHistory((prev) => {
          const updated: WorkoutHistory = {
            ...prev,
            totalPoints: Math.max(0, prev.totalPoints - pointsSpent),
          };
          saveHistory(updated);
          return updated;
        });
      }
    },
    []
  );

  // Auto-unlock supporter perks when returning from Stripe redirect (?unlock=CLIVE-...)
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const unlockCode = params.get('unlock');
    if (!unlockCode) return;

    const current = loadSupporterPerks();
    const res = redeemSupporterCode(unlockCode, current);
    params.delete('unlock');
    const cleanQuery = params.toString();
    const cleanUrl = `${window.location.pathname}${cleanQuery ? `?${cleanQuery}` : ''}${window.location.hash}`;
    window.history.replaceState({}, '', cleanUrl);

    if (res.ok) {
      handleUpdateSupporterPerks(res.nextPerks, res.bonusPoints);
      setTipUnlockNotice(res.message);
      setShowTipJar(true);
    }
  }, [handleUpdateSupporterPerks]);

  const maybeShowQuip = (trigger: QuipTrigger) => {
    if (!appSettings.cliveQuips) return;
    let line = pickQuip(trigger);
    let speaker: 'clive' | 'sharon' = 'clive';

    if (
      supporterPerks.hasGirlfriend &&
      (trigger === 'clear' ||
        trigger === 'swap' ||
        trigger === 'remove' ||
        trigger === 'undo') &&
      Math.random() < 0.3
    ) {
      line = pickSharonBoardQuip(trigger);
      speaker = 'sharon';
    } else if (
      trigger === 'clear' &&
      supporterPerks.hasCustomTitle &&
      supporterPerks.customTitle.trim() &&
      Math.random() < 0.35
    ) {
      line = pickCustomTitleQuip(supporterPerks.customTitle, 'clear');
    }
    if (!line) return;
    if (quipTimerRef.current !== null) {
      window.clearTimeout(quipTimerRef.current);
    }
    setBoardQuip({
      id: Date.now(),
      text: line,
      mood: trigger === 'undo' ? 'disappointed' : 'smug',
      speaker,
    });
    quipTimerRef.current = window.setTimeout(() => {
      setBoardQuip(null);
    }, 3400);
  };

  useEffect(() => {
    return () => {
      if (exitTimerRef.current !== null) {
        window.clearTimeout(exitTimerRef.current);
      }
      if (quipTimerRef.current !== null) {
        window.clearTimeout(quipTimerRef.current);
      }
      if (menuToastTimerRef.current !== null) {
        window.clearTimeout(menuToastTimerRef.current);
      }
    };
  }, []);

  const applyMergedSnapshot = useCallback((merged: SyncSnapshot) => {
    savePreferences(merged.preferences);
    saveHistory(merged.history);
    saveAvatarConfig(merged.avatarConfig);
    saveOwnedAvatarItems(merged.ownedItems);
    if (merged.supporterPerks) {
      saveSupporterPerks(merged.supporterPerks);
      setSupporterPerks(merged.supporterPerks);
    }
    setPreferences(merged.preferences);
    setHistory(merged.history);
    setAvatarConfig(merged.avatarConfig);
    setOwnedItems(merged.ownedItems);
  }, []);

  const handleResetAllData = useCallback(() => {
    haptic([20, 30, 20]);
    resetAllAppData();
    setSoundEnabled(true);
    setSoundOn(true);
    const freshSeed = getOrCreateSessionSeed();
    setSessionSeed(freshSeed);
    setPreferences({ ...DEFAULT_PREFERENCES });
    setHistory({ ...EMPTY_HISTORY });
    setAvatarConfig({ ...DEFAULT_AVATAR });
    setOwnedItems({
      colors: [...DEFAULT_OWNED_AVATAR.colors],
      headgear: [...DEFAULT_OWNED_AVATAR.headgear],
      eyewear: [...DEFAULT_OWNED_AVATAR.eyewear],
      outfits: [...DEFAULT_OWNED_AVATAR.outfits],
    });
    setWorkout([]);
    setActiveCardId('');
    setExitingId(null);
    setBoardQuip(null);
    setUndoStack([]);
    setCompletionSnapshot(null);
    setDoneForToday(false);
    setHasGeneratedPlan(false);
    setLastEarnedPoints(
      calculateWorkoutPoints(
        DEFAULT_PREFERENCES.duration,
        DEFAULT_PREFERENCES.difficulty
      )
    );
    setHasSeenGrabCutscene(false);
    setPendingSeshTarget(null);
    setPendingInterrupt(null);
    setPendingPointsDeposit(null);
    setAppSettings({ ...DEFAULT_APP_SETTINGS });
    setShowWizard(false);
    setShowAvatar(false);
    setShowAbout(false);
    setShowSettings(false);
    setShowSync(false);
    setShowMenu(true);
  }, []);

  useEffect(() => {
    if (!isCloudConfigured()) return;

    const runCloudSyncAndRestore = async (fromRestoreLink = false) => {
      const localSnapshot: SyncSnapshot = {
        preferences: loadPreferences(),
        history: loadHistory(),
        avatarConfig: loadAvatarConfig(),
        ownedItems: loadOwnedAvatarItems(),
        supporterPerks: loadSupporterPerks(),
        updatedAt: new Date().toISOString(),
      };
      try {
        const res = await syncWithCloud(localSnapshot);
        if (res.ok && res.merged) {
          applyMergedSnapshot(res.merged);
        }
        if (fromRestoreLink) {
          const restored = await restoreVerifiedPurchases(loadSupporterPerks());
          if (restored.ok) {
            if (restored.restoredIds.length > 0) {
              handleUpdateSupporterPerks(restored.nextPerks, restored.bonusPoints);
              setTipUnlockNotice(
                `Restored ${restored.restoredIds.length} verified Stripe perk${
                  restored.restoredIds.length === 1 ? '' : 's'
                } for ${restored.email}!`
              );
            } else {
              setTipUnlockNotice(
                `Verified ${restored.email}. Cloud Sync is active — no Stripe purchases found yet for this email.`
              );
            }
            setShowTipJar(true);
          }
        }
      } catch {
        // Offline-first: ignore background sync errors
      }
    };

    const params =
      typeof window !== 'undefined'
        ? new URLSearchParams(window.location.search)
        : null;
    const isRestoreReturn = params?.get('restore') === '1';
    if (isRestoreReturn && params) {
      params.delete('restore');
      const cleanQuery = params.toString();
      const cleanUrl = `${window.location.pathname}${cleanQuery ? `?${cleanQuery}` : ''}${window.location.hash}`;
      window.history.replaceState({}, '', cleanUrl);
    }

    runCloudSyncAndRestore(isRestoreReturn);

    const unsubscribe = onCloudAuthChange((session) => {
      if (session.userId) {
        runCloudSyncAndRestore(isRestoreReturn);
      }
    });
    return unsubscribe;
  }, [applyMergedSnapshot, handleUpdateSupporterPerks]);

  useEffect(() => {
    savePreferences(preferences);
    saveTodayState({
      dateKey: getTodayDateKey(),
      sessionSeed,
      preferences,
      workout,
      doneForToday,
      hasGeneratedPlan,
    });
  }, [sessionSeed, preferences, workout, doneForToday, hasGeneratedPlan]);

  const finishWorkout = (
    workoutBeforeFinish: PlannedExercise[],
    finishedWorkout: PlannedExercise[]
  ) => {
    const activeMode: WorkoutMode = preferences.mode ?? 'standard';
    const completedItems = finishedWorkout.filter((item) => item.completed);
    const completedIds = completedItems.map((item) => item.exercise.id);
    const completedSets = completedItems.reduce(
      (sum, item) => sum + item.sets,
      0
    );
    const plannedTotal = Math.max(
      finishedWorkout.length,
      getPlannedExerciseCount(preferences.duration, activeMode)
    );
    const earned = calculateEarnedPoints(
      preferences.duration,
      preferences.difficulty,
      completedItems.length,
      plannedTotal,
      activeMode,
      completedSets
    );

    if (earned > 0) {
      haptic([15, 45, 25]);
      playStageClear();
    } else {
      haptic(12);
      playBack();
    }

    const previousHistory = history;
    const updatedHistory = recordCompletedWorkout(completedIds, earned);
    setCompletionSnapshot({
      workout: workoutBeforeFinish,
      previousHistory,
    });
    const elapsedSeconds = Math.max(
      1,
      Math.round((Date.now() - workoutStartedAtRef.current) / 1000)
    );
    setLastEarnedPoints(earned);
    setLastCompletedStats({
      completed: completedItems.length,
      planned: plannedTotal,
      sessionSeconds: elapsedSeconds,
    });
    setHistory(updatedHistory);
    setDoneForToday(true);
  };

  const handleWizardComplete = (nextPrefs: WorkoutPreferences) => {
    const nextPlan = generateWorkout(
      nextPrefs,
      sessionSeed,
      history.recentExerciseIds
    );
    const now = Date.now();
    workoutStartedAtRef.current = now;
    lastCompleteAtRef.current = now;
    setPreferences(nextPrefs);
    setWorkout(nextPlan);
    setUndoStack([]);
    setCompletionSnapshot(null);
    setDoneForToday(false);
    setHasGeneratedPlan(true);
    setShowMenu(false);
    setShowWizard(false);
    setIsLoadingPlan(appSettings.launchCountdown);
  };

  const executeStartFresh = () => {
    haptic(10);
    const nextSeed = createSessionSeed();
    saveSessionSeed(nextSeed);
    setSessionSeed(nextSeed);
    setUndoStack([]);
    setCompletionSnapshot(null);
    setDoneForToday(false);
    setShowMenu(false);
    setWizardMode(preferences.mode ?? 'failure');
    setShowWizard(true);
  };

  const launchNewSesh = (
    target: 'wizard-from-menu' | 'wizard-failure' | 'wizard-fresh'
  ) => {
    if (appSettings.introCutscene && !hasSeenGrabCutscene) {
      setHasSeenGrabCutscene(true);
      setPendingSeshTarget(target);
      return;
    }
    if (target === 'wizard-fresh') {
      executeStartFresh();
    } else if (target === 'wizard-failure') {
      setShowAbout(false);
      setWizardFromMenu(true);
      setWizardMode('failure');
      setShowMenu(false);
      setShowWizard(true);
    } else {
      setShowAbout(false);
      setWizardFromMenu(true);
      setWizardMode('standard');
      setShowMenu(false);
      setShowWizard(true);
    }
  };

  const handleGrabCutsceneDone = useCallback(() => {
    const target = pendingSeshTarget;
    setPendingSeshTarget(null);
    if (target === 'wizard-fresh') {
      executeStartFresh();
    } else if (target === 'wizard-failure') {
      setShowAbout(false);
      setWizardFromMenu(true);
      setWizardMode('failure');
      setShowMenu(false);
      setShowWizard(true);
    } else if (target === 'wizard-from-menu') {
      setShowAbout(false);
      setWizardFromMenu(true);
      setWizardMode('standard');
      setShowMenu(false);
      setShowWizard(true);
    } else if (target === 'replay-only') {
      setShowSettings(true);
    }
  }, [pendingSeshTarget, preferences.mode]);

  const handleLoaderDone = useCallback(() => {
    const now = Date.now();
    workoutStartedAtRef.current = now;
    lastCompleteAtRef.current = now;
    setIsLoadingPlan(false);
  }, []);

  const handleShuffle = () => {
    haptic(12);
    playSwap();
    maybeShowQuip('swap');
    const nextSeed = createSessionSeed();
    saveSessionSeed(nextSeed);
    setSessionSeed(nextSeed);
    const currentIds = workout.map((w) => w.exercise.id);
    const avoidIds = Array.from(
      new Set([...currentIds, ...history.recentExerciseIds])
    );
    setWorkout(generateWorkout(preferences, nextSeed, avoidIds));
    setUndoStack([]);
    setCompletionSnapshot(null);
    setDoneForToday(false);
  };

  const handleCompleteExercise = (instanceId: string) => {
    if (exitingId || pendingInterrupt) return;

    const targetItem = workout.find((w) => w.instanceId === instanceId);
    if (targetItem && !targetItem.cliveInterrupted && appSettings.cliveInterrupts !== 'off') {
      const interruptedSoFar = workout.filter((w) => w.cliveInterrupted).length;
      const isRelentless = appSettings.cliveInterrupts === 'relentless';
      const maxInterrupts = isRelentless ? 3 : 2;
      const chance = isRelentless ? 0.62 : 0.28;

      if (interruptedSoFar < maxInterrupts && Math.random() < chance) {
        triggerHaptic([25, 25, 35]);
        playCutsceneSting();
        setPendingInterrupt({
          instanceId,
          exerciseName: targetItem.exercise.name,
          previousSets: targetItem.sets,
          newSets: targetItem.sets + 1,
          line: pickInterruptLine(),
        });
        return;
      }
    }

    const now = Date.now();
    const secondsSinceLast = (now - lastCompleteAtRef.current) / 1000;
    lastCompleteAtRef.current = now;
    const isSuspiciouslyFast = secondsSinceLast < 15;

    triggerHaptic(12);
    const completedSoFar = workout.filter((w) => w.completed).length;
    const isFinalTile = workout.length - completedSoFar <= 1;
    if (!isFinalTile) {
      playExerciseClear((completedSoFar + 1) / Math.max(1, workout.length));
    }
    setExitingId(instanceId);

    const snapshotBefore = workout;
    exitTimerRef.current = window.setTimeout(() => {
      setExitingId(null);
      const nextWorkout = snapshotBefore.map((item) =>
        item.instanceId === instanceId ? { ...item, completed: true } : item
      );
      const remaining = nextWorkout.filter((item) => !item.completed);
      if (remaining.length === 0) {
        setWorkout(nextWorkout);
        finishWorkout(snapshotBefore, nextWorkout);
        return;
      }
      setUndoStack((prev) => [...prev, snapshotBefore]);
      setWorkout(nextWorkout);
      if (isSuspiciouslyFast) {
        showBoardToast(pickFastTapSuspicionLine(secondsSinceLast), {
          mood: 'furious',
          stamp: 'FORM UNVERIFIED — WATCHING YOU',
          durationMs: 4200,
        });
      } else {
        maybeShowQuip('clear');
      }
    }, EXIT_DURATION_MS);
  };

  const handleSwap = (originalIndex: number) => {
    haptic(10);
    playSwap();
    maybeShowQuip('swap');
    setWorkout((prev) => {
      const next = swapExerciseInWorkout(
        prev,
        originalIndex,
        preferences,
        history.recentExerciseIds
      );
      const swapped = next[originalIndex];
      if (swapped) {
        setActiveCardId(swapped.instanceId);
      }
      return next;
    });
  };

  const handleRemove = (instanceId: string) => {
    if (exitingId) return;
    haptic(10);
    playRemove();
    setExitingId(instanceId);

    const snapshotBefore = workout;
    exitTimerRef.current = window.setTimeout(() => {
      setExitingId(null);
      setUndoStack((prev) => [...prev, snapshotBefore]);
      setWorkout(
        snapshotBefore.filter((item) => item.instanceId !== instanceId)
      );
      maybeShowQuip('remove');
    }, EXIT_DURATION_MS);
  };

  const handleUndo = () => {
    haptic(10);
    playUndo();
    maybeShowQuip('undo');
    setUndoStack((prev) => {
      if (prev.length === 0) return prev;
      const previousWorkout = prev[prev.length - 1];
      setWorkout(previousWorkout);
      return prev.slice(0, -1);
    });
  };

  const handleUndoCompletion = () => {
    if (!completionSnapshot) return;
    haptic(10);
    playUndo();
    saveHistory(completionSnapshot.previousHistory);
    setHistory(completionSnapshot.previousHistory);
    setWorkout(completionSnapshot.workout);
    setDoneForToday(false);
    setCompletionSnapshot(null);
  };

  const handleAcceptInterrupt = () => {
    if (!pendingInterrupt) return;
    triggerHaptic(14);
    playReluctantLift();
    const { instanceId, newSets } = pendingInterrupt;
    setUndoStack((prev) => [...prev, workout]);
    setWorkout((prev) =>
      prev.map((item) =>
        item.instanceId === instanceId
          ? { ...item, sets: newSets, cliveInterrupted: true }
          : item
      )
    );
    setPendingInterrupt(null);
  };

  if (showOnboarding) {
    return (
      <OnboardingFlow
        avatarConfig={avatarConfig}
        onComplete={({ earnedPoints, openSignIn }) => {
          const firstTime = !isReplayingOnboarding && !hasCompletedOnboarding();
          markOnboardingCompleted(true);
          if (firstTime && earnedPoints > 0) {
            const updatedHistory = recordCompletedWorkout(
              ['onboarding-pushup'],
              earnedPoints
            );
            setHistory(updatedHistory);
          }
          setShowOnboarding(false);
          setIsReplayingOnboarding(false);
          if (openSignIn) {
            setShowMenu(true);
            setShowSync(true);
          } else {
            setShowMenu(true);
          }
        }}
      />
    );
  }

  if (showSync) {
    const currentSnapshot: SyncSnapshot = {
      preferences,
      history,
      avatarConfig,
      ownedItems,
      supporterPerks,
      updatedAt: new Date().toISOString(),
    };
    return (
      <SignInScreen
        avatarConfig={avatarConfig}
        supporterPerks={supporterPerks}
        snapshot={currentSnapshot}
        onApplyMerged={applyMergedSnapshot}
        onPerksRestored={handleUpdateSupporterPerks}
        onBack={() => setShowSync(false)}
      />
    );
  }

  if (pendingSeshTarget !== null) {
    return (
      <GrabCutscene
        avatarConfig={avatarConfig}
        customTitle={
          supporterPerks.hasCustomTitle && supporterPerks.customTitle
            ? supporterPerks.customTitle
            : undefined
        }
        hasSharon={supporterPerks.hasGirlfriend}
        onDone={handleGrabCutsceneDone}
      />
    );
  }

  if (showAvatar) {
    return (
      <>
        <AvatarScreen
          currentConfig={avatarConfig}
          ownedItems={ownedItems}
          totalPoints={history.totalPoints}
          supporterPerks={supporterPerks}
          onOpenTipJar={() => setShowTipJar(true)}
          onBack={() => {
            setShowAvatar(false);
            setShowMenu(true);
          }}
          onPurchaseAndSave={(nextConfig, cost) => {
            const nextOwned: OwnedAvatarItems = {
              colors: Array.from(new Set([...ownedItems.colors, nextConfig.color])),
              headgear: Array.from(
                new Set([...ownedItems.headgear, nextConfig.headgear])
              ),
              eyewear: Array.from(
                new Set([...ownedItems.eyewear, nextConfig.eyewear])
              ),
              outfits: Array.from(
                new Set([...ownedItems.outfits, nextConfig.outfit])
              ),
            };
            saveOwnedAvatarItems(nextOwned);
            setOwnedItems(nextOwned);

            if (cost > 0) {
              const nextHistory: WorkoutHistory = {
                ...history,
                totalPoints: Math.max(0, history.totalPoints - cost),
              };
              saveHistory(nextHistory);
              setHistory(nextHistory);
            }

            saveAvatarConfig(nextConfig);
            setAvatarConfig(nextConfig);
            setShowAvatar(false);
            setShowMenu(true);
            if (cost > 0) {
              showMenuToast(pickWardrobeBackhandedLine(cost), 'smug');
            }
          }}
        />
        {showTipJar && (
          <CliveTipModal
            avatarConfig={avatarConfig}
            supporterPerks={supporterPerks}
            totalPoints={history.totalPoints}
            initialNotice={tipUnlockNotice}
            onUpdatePerks={handleUpdateSupporterPerks}
            onPurchaseWithPoints={handlePurchasePerkWithPoints}
            onClose={() => {
              setShowTipJar(false);
              setTipUnlockNotice(null);
            }}
          />
        )}
      </>
    );
  }

  if (showSettings) {
    return (
      <>
        <SettingsScreen
          settings={appSettings}
          soundOn={soundOn}
          musicOn={musicOn}
          supporterPerks={supporterPerks}
          onUpdateSettings={handleUpdateSettings}
          onToggleSound={handleToggleSound}
          onToggleMusic={handleToggleMusic}
          onReplayCutscene={() => {
            setShowSettings(false);
            setPendingSeshTarget('replay-only');
          }}
          onReplayOnboarding={() => {
            setShowSettings(false);
            setIsReplayingOnboarding(true);
            setShowOnboarding(true);
          }}
          onOpenSync={() => setShowSync(true)}
          onOpenTipJar={() => setShowTipJar(true)}
          onResetAll={handleResetAllData}
          onBack={() => {
            setShowSettings(false);
            setShowMenu(true);
          }}
        />
        {showTipJar && (
          <CliveTipModal
            avatarConfig={avatarConfig}
            supporterPerks={supporterPerks}
            totalPoints={history.totalPoints}
            initialNotice={tipUnlockNotice}
            onUpdatePerks={handleUpdateSupporterPerks}
            onPurchaseWithPoints={handlePurchasePerkWithPoints}
            onClose={() => {
              setShowTipJar(false);
              setTipUnlockNotice(null);
            }}
          />
        )}
      </>
    );
  }

  if (showAbout) {
    return (
      <>
        <AboutScreen
          avatarConfig={avatarConfig}
          supporterPerks={supporterPerks}
          onBack={() => {
            setShowAbout(false);
            setShowMenu(true);
          }}
          onStartSetup={() => {
            launchNewSesh('wizard-failure');
          }}
          onOpenTipJar={() => setShowTipJar(true)}
        />
        {showTipJar && (
          <CliveTipModal
            avatarConfig={avatarConfig}
            supporterPerks={supporterPerks}
            totalPoints={history.totalPoints}
            initialNotice={tipUnlockNotice}
            onUpdatePerks={handleUpdateSupporterPerks}
            onPurchaseWithPoints={handlePurchasePerkWithPoints}
            onClose={() => {
              setShowTipJar(false);
              setTipUnlockNotice(null);
            }}
          />
        )}
      </>
    );
  }

  if (showMenu) {
    const remainingCount = workout.filter((w) => !w.completed).length;
    return (
      <>
        <StartScreen
          totalPoints={history.totalPoints}
          dailyPoints={history.dailyPoints ?? {}}
          avatarConfig={avatarConfig}
          ownedItems={ownedItems}
          hasActivePlan={hasGeneratedPlan}
          remainingCount={remainingCount}
          doneForToday={doneForToday}
          lastPreferences={preferences}
          soundOn={soundOn}
          showCliveQuip={appSettings.cliveQuips}
          supporterPerks={supporterPerks}
          menuToast={menuToast}
          pointsDeposit={pendingPointsDeposit}
          onPointsDepositDone={handlePointsDepositDone}
          onToggleSound={handleToggleSound}
          onStartSetup={() => {
            setPendingPointsDeposit(null);
            launchNewSesh('wizard-from-menu');
          }}
          onStartFailureMode={() => {
            setPendingPointsDeposit(null);
            launchNewSesh('wizard-failure');
          }}
          onResumePlan={() => {
            setPendingPointsDeposit(null);
            setShowMenu(false);
            setShowWizard(false);
          }}
          onOpenAvatar={() => {
            setPendingPointsDeposit(null);
            setShowMenu(false);
            setShowAvatar(true);
          }}
          onOpenAbout={() => {
            setPendingPointsDeposit(null);
            setShowMenu(false);
            setShowAbout(true);
          }}
          onOpenSync={() => {
            setPendingPointsDeposit(null);
            setShowSync(true);
          }}
          onOpenSettings={() => {
            setPendingPointsDeposit(null);
            setShowMenu(false);
            setShowSettings(true);
          }}
          onOpenTipJar={() => {
            setPendingPointsDeposit(null);
            setShowTipJar(true);
          }}
        />
        {showTipJar && (
          <CliveTipModal
            avatarConfig={avatarConfig}
            supporterPerks={supporterPerks}
            totalPoints={history.totalPoints}
            initialNotice={tipUnlockNotice}
            onUpdatePerks={handleUpdateSupporterPerks}
            onPurchaseWithPoints={handlePurchasePerkWithPoints}
            onClose={() => {
              setShowTipJar(false);
              setTipUnlockNotice(null);
            }}
          />
        )}
      </>
    );
  }

  if (showWizard) {
    return (
      <SetupWizard
        key={`wizard-${wizardMode}`}
        initialPreferences={{ ...preferences, mode: wizardMode }}
        avatarConfig={avatarConfig}
        canCancel={true}
        soundOn={soundOn}
        rememberGearByLocation={appSettings.rememberGearByLocation}
        onToggleSound={handleToggleSound}
        onCancel={() => {
          setShowWizard(false);
          if (wizardFromMenu || !hasGeneratedPlan) {
            setShowMenu(true);
          }
        }}
        onComplete={handleWizardComplete}
      />
    );
  }

  if (isLoadingPlan) {
    return (
      <HypeLoader
        avatarConfig={avatarConfig}
        mode={preferences.mode ?? 'standard'}
        hasSharon={supporterPerks.hasGirlfriend}
        onDone={handleLoaderDone}
      />
    );
  }

  if (doneForToday) {
    return (
      <>
        <CompletionView
          earnedPoints={lastEarnedPoints}
          totalPoints={history.totalPoints}
          completedCount={lastCompletedStats.completed}
          plannedCount={lastCompletedStats.planned}
          sessionSeconds={lastCompletedStats.sessionSeconds}
          mode={preferences.mode ?? 'standard'}
          avatarConfig={avatarConfig}
          ownedItems={ownedItems}
          supporterPerks={supporterPerks}
          canUndo={completionSnapshot !== null}
          onUndo={handleUndoCompletion}
          onOpenAvatar={() => {
            setShowMenu(false);
            setShowAvatar(true);
          }}
          onOpenTipJar={() => setShowTipJar(true)}
          onBackToMenu={() => {
            haptic(10);
            if (lastEarnedPoints > 0) {
              setPendingPointsDeposit({
                id: Date.now(),
                from: Math.max(0, history.totalPoints - lastEarnedPoints),
                earned: lastEarnedPoints,
                to: history.totalPoints,
              });
            }
            setShowMenu(true);
          }}
          onStartFresh={() => launchNewSesh('wizard-fresh')}
        />
        {showTipJar && (
          <CliveTipModal
            avatarConfig={avatarConfig}
            supporterPerks={supporterPerks}
            totalPoints={history.totalPoints}
            initialNotice={tipUnlockNotice}
            onUpdatePerks={handleUpdateSupporterPerks}
            onPurchaseWithPoints={handlePurchasePerkWithPoints}
            onClose={() => {
              setShowTipJar(false);
              setTipUnlockNotice(null);
            }}
          />
        )}
      </>
    );
  }

  const handleSelectActiveCard = (instanceId: string) => {
    haptic(8);
    playStepSelect(1);
    setActiveCardId(instanceId);
  };

  const activeMode: WorkoutMode = preferences.mode ?? 'standard';
  const isFailureMode = activeMode === 'failure';

  const remainingEntries = workout
    .map((item, originalIndex) => {
      const denom = Math.max(1, workout.length - 1);
      const ratio = originalIndex / denom;
      // Standard mode ramps smoothly Step 0 -> Step 5 (grey -> blazing crimson).
      // Failure mode stays strictly in deep crimson -> blazing scarlet (Step 3 -> Step 5).
      const toneIdx = isFailureMode
        ? Math.min(5, 3 + Math.round(ratio * 2))
        : Math.min(BAND_TONES.length - 1, Math.round(ratio * (BAND_TONES.length - 1)));
      return {
        item,
        originalIndex,
        tone: BAND_TONES[toneIdx],
      };
    })
    .filter(({ item }) => !item.completed);

  const activeEntry =
    remainingEntries.find((e) => e.item.instanceId === activeCardId) ??
    remainingEntries[0];

  const completedItemsNow = workout.filter((w) => w.completed);
  const completedCount = completedItemsNow.length;
  const completedSetsNow = completedItemsNow.reduce(
    (sum, item) => sum + item.sets,
    0
  );
  const plannedCount = Math.max(
    workout.length,
    getPlannedExerciseCount(preferences.duration, activeMode)
  );

  const activeLocation = LOCATION_PRESETS[preferences.location];
  const eqSummary =
    preferences.equipment.length === 1
      ? EQUIPMENT_LABELS[preferences.equipment[0]]
      : `${preferences.equipment.length} gear`;
  const workoutPoints = calculateWorkoutPoints(
    preferences.duration,
    preferences.difficulty,
    activeMode
  );
  const earnedIfDoneNow = calculateEarnedPoints(
    preferences.duration,
    preferences.difficulty,
    completedCount,
    plannedCount,
    activeMode,
    completedSetsNow
  );

  return (
    <div className={`plan-screen ${isFailureMode ? 'is-failure-mode' : ''}`}>
      <BackgroundDoodles variant="board" />
      <div className="plan-ghost-mascot" aria-hidden="true">
        <MascotAvatar config={avatarConfig} mood="angry" />
      </div>

      <header className="plan-topbar">
        <div className="plan-topbar-inner">
          <div className="plan-topbar-row">
            <div className="plan-topbar-left">
              <button
                type="button"
                className="home-logo-btn"
                onClick={() => {
                  haptic(10);
                  playBack();
                  setShowMenu(true);
                }}
                aria-label="Return to main menu"
                title="Main menu"
              >
                <MascotAvatar
                  config={avatarConfig}
                  mood={boardQuip?.mood ?? 'smug'}
                  idleSolemn={true}
                />
              </button>

              {!doneForToday && undoStack.length > 0 && (
                <button
                  type="button"
                  className="undo-btn"
                  onClick={handleUndo}
                  aria-label="Undo last action"
                >
                  <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
                    <path
                      d="M7.5 6.5L4 10L7.5 13.5M4.5 10H12.5A3.5 3.5 0 1 1 12.5 17H10"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                  Undo
                </button>
              )}

              <button
                type="button"
                className="plan-summary-btn"
                onClick={() => {
                  setWizardFromMenu(false);
                  setWizardMode(activeMode);
                  setShowWizard(true);
                }}
                aria-label="Edit workout settings"
              >
                {isFailureMode ? (
                  <>
                    <span className="failure-pill-tag">☠ FAILURE</span>
                    <span className="slash">/</span>
                    <span>{activeLocation.label}</span>
                    <span className="slash">/</span>
                    <span>{eqSummary}</span>
                  </>
                ) : (
                  <>
                    <span>{capitalize(preferences.difficulty)}</span>
                    <span className="slash">/</span>
                    <span>{formatDurationShort(preferences.duration)}</span>
                    <span className="slash">/</span>
                    <span>{activeLocation.label}</span>
                    <span className="slash">/</span>
                    <span>{eqSummary}</span>
                  </>
                )}
              </button>
            </div>

            <div className="plan-topbar-right">
              <span
                className="points-pill"
                title={`+${workoutPoints} pts when completed`}
              >
                {history.totalPoints.toLocaleString()} pts
              </span>

              <button
                type="button"
                className={`sound-btn music-btn ${
                  musicOn && soundOn ? 'is-playing' : 'is-muted'
                } ${isFailureMode ? 'is-failure' : ''}`}
                onClick={handleToggleMusic}
                aria-label={
                  musicOn && soundOn
                    ? 'Mute workout music'
                    : 'Enable workout music'
                }
                title={musicOn && soundOn ? 'Music ON' : 'Music OFF'}
              >
                {musicOn && soundOn ? (
                  <span className="music-eq" aria-hidden="true">
                    <span className="music-eq-bar b1" />
                    <span className="music-eq-bar b2" />
                    <span className="music-eq-bar b3" />
                  </span>
                ) : (
                  <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
                    <path
                      d="M8 14.5V5.5L15.5 4V12.5"
                      stroke="currentColor"
                      strokeWidth="1.7"
                      strokeLinecap="square"
                      strokeLinejoin="miter"
                    />
                    <circle
                      cx="6"
                      cy="14.5"
                      r="2"
                      stroke="currentColor"
                      strokeWidth="1.6"
                    />
                    <circle
                      cx="13.5"
                      cy="12.5"
                      r="2"
                      stroke="currentColor"
                      strokeWidth="1.6"
                    />
                    <path
                      d="M3.5 3.5L16.5 16.5"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="square"
                    />
                  </svg>
                )}
              </button>

              <button
                type="button"
                className={`sound-btn ${soundOn ? '' : 'is-muted'}`}
                onClick={handleToggleSound}
                aria-label={soundOn ? 'Mute all audio' : 'Enable audio'}
                title={soundOn ? 'Audio ON' : 'Audio OFF'}
              >
                {soundOn ? (
                  <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
                    <path
                      d="M3 8H6.5L11 4V16L6.5 12H3V8Z"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinejoin="miter"
                    />
                    <path
                      d="M14 7.2C15.2 8.2 15.2 11.8 14 12.8M16.2 5C18.3 7.2 18.3 12.8 16.2 15"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="square"
                    />
                  </svg>
                ) : (
                  <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
                    <path
                      d="M3 8H6.5L11 4V16L6.5 12H3V8Z"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinejoin="miter"
                    />
                    <path
                      d="M14 8L18 12M18 8L14 12"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="square"
                    />
                  </svg>
                )}
              </button>

              {!doneForToday && (
                <button
                  type="button"
                  className="shuffle-btn"
                  onClick={handleShuffle}
                >
                  <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
                    <path
                      d="M15.5 10A5.5 5.5 0 1 1 13.9 6.1M15.5 3.5V6.5H12.5"
                      stroke="currentColor"
                      strokeWidth="1.7"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                  Shuffle
                </button>
              )}
            </div>
          </div>
        </div>
      </header>

      {boardQuip && (
        <div
          key={boardQuip.id}
          className={`board-quip-toast ${
            boardQuip.speaker === 'sharon' ? 'is-sharon-toast' : ''
          } ${boardQuip.stamp ? 'has-clive-stamp' : ''}`}
          role="status"
          aria-live="polite"
        >
          <span className="board-quip-avatar" aria-hidden="true">
            {boardQuip.speaker === 'sharon' ? (
              <img
                src={`${import.meta.env.BASE_URL}clive/sharon.png`}
                alt=""
                className="sharon-toast-img"
              />
            ) : (
              <MascotAvatar config={avatarConfig} mood={boardQuip.mood} />
            )}
          </span>
          <span className="board-quip-text">
            {boardQuip.stamp && (
              <span className="clive-suspicion-stamp">{boardQuip.stamp}</span>
            )}
            <span className="mascot-speaker-name">
              {boardQuip.speaker === 'sharon' ? 'SHARON:' : 'CLIVE:'}
            </span>{' '}
            {boardQuip.text}
          </span>
          {boardQuip.speaker !== 'sharon' && boardQuip.id % 3 === 0 && (
            <img
              src={`${import.meta.env.BASE_URL}clive/hand-point.webp`}
              alt=""
              aria-hidden="true"
              draggable={false}
              className="real-hand-toast"
            />
          )}
        </div>
      )}

      {remainingEntries.length === 0 ? (
        <div className="empty-full">
          <div className="empty-band tone-sand">
            <p className="empty-text">No exercises left</p>
          </div>
          <button
            type="button"
            className="wizard-go-bar"
            onClick={handleShuffle}
          >
            Generate fresh plan
          </button>
        </div>
      ) : (
        <>
          <WorkoutDeck
            entries={remainingEntries}
            activeId={activeEntry?.item.instanceId ?? ''}
            exitingId={exitingId}
            totalCount={workout.length}
            completedCount={completedCount}
            mode={activeMode}
            showPoseIllustrations={appSettings.showPoseIllustrations}
            canSwapActive={
              activeEntry
                ? canSwapExercise(workout, activeEntry.originalIndex, preferences)
                : false
            }
            onSelectActive={handleSelectActiveCard}
            onCompleteActive={handleCompleteExercise}
            onSwapActive={handleSwap}
            onRemoveActive={handleRemove}
          />

          <button
            type="button"
            className="wizard-go-bar"
            onClick={() => finishWorkout(workout, workout)}
          >
            DONE FOR TODAY ({completedCount}/{plannedCount}) // +
            {earnedIfDoneNow} PTS
          </button>
        </>
      )}

      {pendingInterrupt && (
        <CliveInterruptModal
          avatarConfig={avatarConfig}
          exerciseName={pendingInterrupt.exerciseName}
          previousSets={pendingInterrupt.previousSets}
          newSets={pendingInterrupt.newSets}
          line={pendingInterrupt.line}
          hasSharon={supporterPerks.hasGirlfriend}
          onAccept={handleAcceptInterrupt}
        />
      )}
    </div>
  );
}
