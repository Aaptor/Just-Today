import { useEffect, useState } from 'react';
import { CompletionView } from './components/CompletionView';
import { ExerciseCard } from './components/ExerciseCard';
import { ProgressStrip } from './components/ProgressStrip';
import { SetupWizard } from './components/SetupWizard';
import {
  canSwapExercise,
  createSessionSeed,
  generateWorkout,
  LOCATION_PRESETS,
  swapExerciseInWorkout,
} from './lib/generator';
import {
  getOrCreateSessionSeed,
  getTodayDateKey,
  loadHistory,
  loadPreferences,
  loadTodayState,
  recordCompletedWorkout,
  savePreferences,
  saveSessionSeed,
  saveTodayState,
} from './lib/storage';
import type { Equipment, PlannedExercise, WorkoutPreferences } from './types';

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

function capitalize(str: string): string {
  return str.charAt(0).toUpperCase() + str.slice(1);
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
  const [doneForToday, setDoneForToday] = useState<boolean>(
    initial.doneForToday
  );
  const [showWizard, setShowWizard] = useState<boolean>(initial.showWizard);
  const [hasGeneratedPlan, setHasGeneratedPlan] = useState<boolean>(
    initial.hasGeneratedPlan
  );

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

  const handleWizardComplete = (nextPrefs: WorkoutPreferences) => {
    const nextPlan = generateWorkout(
      nextPrefs,
      sessionSeed,
      history.recentExerciseIds
    );
    setPreferences(nextPrefs);
    setWorkout(nextPlan);
    setDoneForToday(false);
    setHasGeneratedPlan(true);
    setShowWizard(false);
  };

  const handleShuffle = () => {
    const nextSeed = createSessionSeed();
    saveSessionSeed(nextSeed);
    setSessionSeed(nextSeed);
    const currentIds = workout.map((w) => w.exercise.id);
    const avoidIds = Array.from(
      new Set([...currentIds, ...history.recentExerciseIds])
    );
    setWorkout(generateWorkout(preferences, nextSeed, avoidIds));
    setDoneForToday(false);
  };

  const handleToggleComplete = (instanceId: string) => {
    setWorkout((prev) =>
      prev.map((item) =>
        item.instanceId === instanceId
          ? { ...item, completed: !item.completed }
          : item
      )
    );
  };

  const handleSwap = (index: number) => {
    setWorkout((prev) =>
      swapExerciseInWorkout(prev, index, preferences, history.recentExerciseIds)
    );
  };

  const handleRemove = (instanceId: string) => {
    setWorkout((prev) => prev.filter((item) => item.instanceId !== instanceId));
  };

  const handleDoneForToday = () => {
    const completedIds = workout
      .filter((item) => item.completed)
      .map((item) => item.exercise.id);
    const idsToRecord =
      completedIds.length > 0
        ? completedIds
        : workout.map((item) => item.exercise.id);
    const updatedHistory = recordCompletedWorkout(idsToRecord);
    setHistory(updatedHistory);
    setDoneForToday(true);
  };

  const handleStartFresh = () => {
    const nextSeed = createSessionSeed();
    saveSessionSeed(nextSeed);
    setSessionSeed(nextSeed);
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

  const completedCount = workout.filter((w) => w.completed).length;
  const activeLocation = LOCATION_PRESETS[preferences.location];
  const eqSummary =
    preferences.equipment.length === 1
      ? EQUIPMENT_LABELS[preferences.equipment[0]]
      : `${preferences.equipment.length} gear`;

  return (
    <div className="plan-screen">
      <header className="plan-topbar">
        <div className="plan-topbar-inner">
          <div className="plan-topbar-row">
            <button
              type="button"
              className="plan-summary-btn"
              onClick={() => setShowWizard(true)}
              aria-label="Edit workout settings"
            >
              <span>{capitalize(preferences.difficulty)}</span>
              <span className="dot">·</span>
              <span>{preferences.duration} min</span>
              <span className="dot">·</span>
              <span>{activeLocation.label}</span>
              <span className="dot">·</span>
              <span>{eqSummary}</span>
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

          <ProgressStrip
            completedDates={history.completedDates}
            totalWorkouts={history.totalWorkouts}
          />
        </div>
      </header>

      {doneForToday ? (
        <CompletionView
          completedCount={completedCount}
          totalCount={workout.length}
          onStartFresh={handleStartFresh}
        />
      ) : workout.length === 0 ? (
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
            {workout.map((item, idx) => (
              <ExerciseCard
                key={item.instanceId}
                item={item}
                tone={BAND_TONES[idx % BAND_TONES.length]}
                canSwap={canSwapExercise(workout, idx, preferences)}
                onToggleComplete={() => handleToggleComplete(item.instanceId)}
                onSwap={() => handleSwap(idx)}
                onRemove={() => handleRemove(item.instanceId)}
              />
            ))}
          </ul>

          <button
            type="button"
            className="wizard-go-bar"
            onClick={handleDoneForToday}
          >
            Done for today
          </button>
        </>
      )}
    </div>
  );
}
