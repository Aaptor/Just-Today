import { type CSSProperties } from 'react';
import { PATTERN_LABELS } from '../lib/generator';
import type { PlannedExercise, WorkoutMode } from '../types';
import { ExercisePoseIcon } from './ExercisePoseIcon';
import { FailureAdviceFloat } from './FailureAdviceFloat';

export interface DeckEntry {
  item: PlannedExercise;
  originalIndex: number;
  tone: string;
}

interface WorkoutDeckProps {
  entries: DeckEntry[];
  activeId: string;
  exitingId: string | null;
  totalCount: number;
  completedCount: number;
  canSwapActive: boolean;
  mode?: WorkoutMode;
  showPoseIllustrations?: boolean;
  onSelectActive: (instanceId: string) => void;
  onCompleteActive: (instanceId: string) => void;
  onSwapActive: (originalIndex: number) => void;
  onRemoveActive: (instanceId: string) => void;
}

export function WorkoutDeck({
  entries,
  activeId,
  exitingId,
  totalCount,
  completedCount,
  canSwapActive,
  mode = 'standard',
  showPoseIllustrations = true,
  onSelectActive,
  onCompleteActive,
  onSwapActive,
  onRemoveActive,
}: WorkoutDeckProps) {
  const isFailure = mode === 'failure';
  const activeEntry =
    entries.find((e) => e.item.instanceId === activeId) ?? entries[0];

  if (!activeEntry) return null;

  const handEntries = entries.filter(
    (e) => e.item.instanceId !== activeEntry.item.instanceId
  );

  const isExiting = exitingId === activeEntry.item.instanceId;
  const currentNum = String(completedCount + 1).padStart(2, '0');
  const totalNum = String(totalCount).padStart(2, '0');
  const percent =
    totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  return (
    <div className="deck-arena">
      {/* CHUNKY SEGMENTED MISSION PROGRESS BAR */}
      <div
        className="mission-progress"
        role="progressbar"
        aria-valuenow={completedCount}
        aria-valuemin={0}
        aria-valuemax={totalCount}
        aria-label="Workout progress"
      >
        <div className="mission-progress-head">
          <span>{isFailure ? '// ☠ FAILURE MODE' : '// RUN PROGRESS'}</span>
          <span className="mission-progress-stat">
            {completedCount} / {totalCount} CLEARED · {percent}%
          </span>
        </div>
        <div className="mission-segments">
          {Array.from({ length: totalCount }).map((_, idx) => {
            const isDone = idx < completedCount;
            const isCurrent = idx === completedCount;
            return (
              <span
                key={idx}
                className={`mission-seg ${isDone ? 'is-done' : ''} ${
                  isCurrent ? 'is-current' : ''
                }`}
              />
            );
          })}
        </div>
      </div>

      {isFailure && <FailureAdviceFloat />}

      {/* CENTER STAGE: GIANT ACTIVE HERO CARD */}
      <div className="deck-stage">
        {/* Stacked card depth silhouettes behind active card when more moves remain */}
        {handEntries.length >= 2 && (
          <div className="deck-shadow-card shadow-back" aria-hidden="true" />
        )}
        {handEntries.length >= 1 && (
          <div className="deck-shadow-card shadow-mid" aria-hidden="true" />
        )}

        <article
          key={activeEntry.item.instanceId}
          className={`hero-card ${activeEntry.tone} ${
            isExiting ? 'hero-card-exit' : 'hero-card-enter'
          }`}
          onClick={() => onCompleteActive(activeEntry.item.instanceId)}
        >
          <div className="hero-card-header">
            <div className="hero-card-badges">
              <span className="hero-card-index">
                {currentNum} / {totalNum}
              </span>
              <span className="hero-pattern-tag">
                {PATTERN_LABELS[activeEntry.item.exercise.pattern]}
              </span>
              {activeEntry.item.cliveInterrupted && (
                <span className="hero-clive-tax-badge">
                  +1 SET · CLIVE
                </span>
              )}
            </div>

            <div
              className="hero-card-actions"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                className="hero-icon-btn"
                disabled={!canSwapActive}
                onClick={() => onSwapActive(activeEntry.originalIndex)}
                title={
                  canSwapActive
                    ? 'Swap for a similar exercise'
                    : 'No other matching exercise available'
                }
                aria-label={`Swap ${activeEntry.item.exercise.name}`}
              >
                <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
                  <path
                    d="M16 10A6 6 0 1 1 14 5.5M16 3V6.5H12.5"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="square"
                    strokeLinejoin="miter"
                  />
                </svg>
              </button>

              <button
                type="button"
                className="hero-icon-btn remove-btn"
                onClick={() => onRemoveActive(activeEntry.item.instanceId)}
                title="Remove exercise"
                aria-label={`Remove ${activeEntry.item.exercise.name}`}
              >
                <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
                  <path
                    d="M5.5 5.5L14.5 14.5M14.5 5.5L5.5 14.5"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="square"
                  />
                </svg>
              </button>
            </div>
          </div>

          <button
            type="button"
            className="hero-card-center"
            onClick={(e) => {
              e.stopPropagation();
              onCompleteActive(activeEntry.item.instanceId);
            }}
            aria-label={`Complete ${activeEntry.item.exercise.name}`}
          >
            <div className="hero-card-copy">
              <h2 className="hero-exercise-name">
                {activeEntry.item.exercise.name}
              </h2>
              <div className="hero-prescription">
                <span className="hero-sets">{activeEntry.item.sets}</span>
                <span className="hero-x">×</span>
                <span className="hero-target">
                  {activeEntry.item.targetLabel}
                </span>
              </div>
            </div>
            {showPoseIllustrations && (
              <div className="hero-pose-stage" aria-hidden="true">
                <ExercisePoseIcon
                  exercise={activeEntry.item.exercise}
                  className="hero-pose-svg"
                />
              </div>
            )}
          </button>

          <div className="hero-card-footer" aria-hidden="true">
            <span className="hero-tap-hint">
              <span className="hero-diamond" />
              {isFailure
                ? 'SET 2 TO ABSOLUTE FAILURE · TAP TO CLEAR'
                : 'TAP CARD TO CLEAR'}
            </span>
          </div>
        </article>
      </div>

      {/* BOTTOM HAND: FANNED MINI-CARDS OF REMAINING EXERCISES */}
      {handEntries.length > 0 && (
        <div className="deck-hand-wrap" aria-label="Remaining exercises in deck">
          <div className="deck-hand-label">
            <span>// UP NEXT ({handEntries.length})</span>
            <span className="deck-hand-sub">TAP ANY TO JUMP</span>
          </div>
          <div className="deck-hand-scroll">
            {handEntries.map((entry, idx) => {
              const tilt = idx % 2 === 0 ? '-1.6deg' : '1.6deg';
              return (
                <button
                  key={entry.item.instanceId}
                  type="button"
                  className={`hand-card ${entry.tone}`}
                  style={{ '--card-tilt': tilt } as CSSProperties}
                  onClick={() => onSelectActive(entry.item.instanceId)}
                >
                  <div className="hand-card-head">
                    <span className="hand-card-tag">
                      {PATTERN_LABELS[entry.item.exercise.pattern]}
                    </span>
                    {showPoseIllustrations && (
                      <ExercisePoseIcon
                        exercise={entry.item.exercise}
                        className="hand-pose-svg"
                      />
                    )}
                  </div>
                  <span className="hand-card-name">
                    {entry.item.exercise.name}
                  </span>
                  <span className="hand-card-rx">
                    {entry.item.sets} × {entry.item.targetLabel}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
