import { useCallback, useEffect, useRef, useState } from 'react';
import { CompletionView } from './components/CompletionView';
import { ExerciseCard } from './components/ExerciseCard';
import { HypeLoader } from './components/HypeLoader';
import { SetupWizard } from './components/SetupWizard';
import {
  canSwapExercise,
  createSessionSeed,
  generateWorkout,
  LOCATION_PRESETS,
  swapExerciseInWorkout,
} from './lib/generator';
import {
  calculateWorkoutPoints,
  getOrCreateSessionSeed,
  getTodayDateKey,
  loadHistory,
  loadPreferences,
  loadTodayState,
  recordCompletedWorkout,
  saveHistory,
  savePreferences,
  saveSessionSeed,
  saveTodayState,
} from './lib/storage';
import type {
  Equipment,
  PlannedExercise,
  WorkoutHistory,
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

export function App() {
  const [history, setHistory] = useState(() => loadHistory());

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
  const [exitingId, setExitingId] = useState<string | null>(null);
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
  const [showWizard, setShowWizard] = useState<boolean>(initial.showWizard);
  const [isLoadingPlan, setIsLoadingPlan] = useState<boolean>(false);
  const [hasGeneratedPlan, setHasGeneratedPlan] = useState<boolean>(
    initial.hasGeneratedPlan
  );

  const exitTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (exitTimerRef.current !== null) {
        window.clearTimeout(exitTimerRef.current);
      }
    };
  }, []);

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
    haptic([15, 45, 25]);
    const completedIds = finishedWorkout
      .filter((item) => item.completed)
      .map((item) => item.exercise.id);
    const idsToRecord =
      completedIds.length > 0
        ? completedIds
        : finishedWorkout.map((item) => item.exercise.id);
    const earned = calculateWorkoutPoints(
      preferences.duration,
      preferences.difficulty
    );
    const previousHistory = history;
    const updatedHistory = recordCompletedWorkout(idsToRecord, earned);
    setCompletionSnapshot({
      workout: workoutBeforeFinish,
      previousHistory,
    });
    setLastEarnedPoints(earned);
    setHistory(updatedHistory);
    setDoneForToday(true);
  };

  const handleWizardComplete = (nextPrefs: WorkoutPreferences) => {
    const nextPlan = generateWorkout(
      nextPrefs,
      sessionSeed,
      history.recentExerciseIds
    );
    setPreferences(nextPrefs);
    setWorkout(nextPlan);
    setUndoStack([]);
    setCompletionSnapshot(null);
    setDoneForToday(false);
    setHasGeneratedPlan(true);
    setShowWizard(false);
    setIsLoadingPlan(true);
  };

  const handleLoaderDone = useCallback(() => {
    setIsLoadingPlan(false);
  }, []);

  const handleShuffle = () => {
    haptic(12);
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
    if (exitingId) return;
    haptic(12);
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
    }, EXIT_DURATION_MS);
  };

  const handleSwap = (originalIndex: number) => {
    haptic(10);
    setWorkout((prev) =>
      swapExerciseInWorkout(
        prev,
        originalIndex,
        preferences,
        history.recentExerciseIds
      )
    );
  };

  const handleRemove = (instanceId: string) => {
    if (exitingId) return;
    haptic(10);
    setExitingId(instanceId);

    const snapshotBefore = workout;
    exitTimerRef.current = window.setTimeout(() => {
      setExitingId(null);
      setUndoStack((prev) => [...prev, snapshotBefore]);
      setWorkout(
        snapshotBefore.filter((item) => item.instanceId !== instanceId)
      );
    }, EXIT_DURATION_MS);
  };

  const handleUndo = () => {
    haptic(10);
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
    saveHistory(completionSnapshot.previousHistory);
    setHistory(completionSnapshot.previousHistory);
    setWorkout(completionSnapshot.workout);
    setDoneForToday(false);
    setCompletionSnapshot(null);
  };

  const handleStartFresh = () => {
    haptic(10);
    const nextSeed = createSessionSeed();
    saveSessionSeed(nextSeed);
    setSessionSeed(nextSeed);
    setUndoStack([]);
    setCompletionSnapshot(null);
    setDoneForToday(false);
    setShowWizard(true);
  };

  if (showWizard) {
    return (
      <SetupWizard
        initialPreferences={preferences}
        canCancel={hasGeneratedPlan}
        onCancel={() => setShowWizard(false)}
        onComplete={handleWizardComplete}
      />
    );
  }

  if (isLoadingPlan) {
    return <HypeLoader onDone={handleLoaderDone} />;
  }

  const remainingEntries = workout
    .map((item, originalIndex) => ({ item, originalIndex }))
    .filter(({ item }) => !item.completed);

  const completedCount = workout.filter((w) => w.completed).length;
  const progressRatio =
    doneForToday
      ? 1
      : workout.length > 0
        ? completedCount / workout.length
        : 0;

  const activeLocation = LOCATION_PRESETS[preferences.location];
  const eqSummary =
    preferences.equipment.length === 1
      ? EQUIPMENT_LABELS[preferences.equipment[0]]
      : `${preferences.equipment.length} gear`;
  const workoutPoints = calculateWorkoutPoints(
    preferences.duration,
    preferences.difficulty
  );

  return (
    <div className="plan-screen">
      <header className="plan-topbar">
        <div className="plan-topbar-inner">
          <div className="plan-topbar-row">
            <div className="plan-topbar-left">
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
                onClick={() => setShowWizard(true)}
                aria-label="Edit workout settings"
              >
                <span>{capitalize(preferences.difficulty)}</span>
                <span className="slash">/</span>
                <span>{preferences.duration}m</span>
                <span className="slash">/</span>
                <span>{activeLocation.label}</span>
                <span className="slash">/</span>
                <span>{eqSummary}</span>
              </button>
            </div>

            <div className="plan-topbar-right">
              <span
                className="points-pill"
                title={`+${workoutPoints} pts when completed`}
              >
                {history.totalPoints.toLocaleString()} pts
              </span>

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

        <div className="plan-progress-track" aria-hidden="true">
          <div
            className="plan-progress-fill"
            style={{ transform: `scaleX(${progressRatio})` }}
          />
        </div>
      </header>

      {doneForToday ? (
        <CompletionView
          earnedPoints={lastEarnedPoints}
          totalPoints={history.totalPoints}
          canUndo={completionSnapshot !== null}
          onUndo={handleUndoCompletion}
          onStartFresh={handleStartFresh}
        />
      ) : remainingEntries.length === 0 ? (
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
          <ul className="exercise-band-list" aria-label="Today's exercises">
            {remainingEntries.map(({ item, originalIndex }, visibleIdx) => (
              <ExerciseCard
                key={item.instanceId}
                item={item}
                tone={BAND_TONES[originalIndex % BAND_TONES.length]}
                enterIndex={visibleIdx}
                isExiting={exitingId === item.instanceId}
                canSwap={canSwapExercise(workout, originalIndex, preferences)}
                onComplete={() => handleCompleteExercise(item.instanceId)}
                onSwap={() => handleSwap(originalIndex)}
                onRemove={() => handleRemove(item.instanceId)}
              />
            ))}
          </ul>

          <button
            type="button"
            className="wizard-go-bar"
            onClick={() => finishWorkout(workout, workout)}
          >
            DONE FOR TODAY // +{workoutPoints} PTS
          </button>
        </>
      )}
    </div>
  );
}
