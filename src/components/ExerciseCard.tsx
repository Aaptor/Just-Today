import type { CSSProperties } from 'react';
import { PATTERN_LABELS } from '../lib/generator';
import type { PlannedExercise } from '../types';

interface ExerciseCardProps {
  item: PlannedExercise;
  tone: string;
  enterIndex: number;
  isExiting: boolean;
  canSwap: boolean;
  onComplete: () => void;
  onSwap: () => void;
  onRemove: () => void;
}

export function ExerciseCard({
  item,
  tone,
  enterIndex,
  isExiting,
  canSwap,
  onComplete,
  onSwap,
  onRemove,
}: ExerciseCardProps) {
  return (
    <li
      className={`exercise-band ${isExiting ? 'tile-exit' : 'tile-enter'} ${tone}`}
      style={{ '--tile-index': enterIndex } as CSSProperties}
      onClick={onComplete}
    >
      <div className="exercise-band-inner">
        <button
          type="button"
          className="exercise-band-toggle"
          aria-label={`Complete ${item.exercise.name}`}
          onClick={(e) => {
            e.stopPropagation();
            onComplete();
          }}
        >
          <span className="check-circle" aria-hidden="true" />

          <span className="exercise-info">
            <span className="exercise-name">{item.exercise.name}</span>
            <span className="exercise-meta">
              <span className="prescription">
                {item.sets} × {item.targetLabel}
              </span>
              <span className="pattern-badge">
                {PATTERN_LABELS[item.exercise.pattern]}
              </span>
            </span>
          </span>
        </button>

        <div
          className="exercise-actions"
          onClick={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            className="icon-btn"
            onClick={onSwap}
            disabled={!canSwap}
            title={
              canSwap
                ? 'Swap for a similar exercise'
                : 'No other matching exercise available'
            }
            aria-label={`Swap ${item.exercise.name}`}
          >
            <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
              <path
                d="M15.5 10A5.5 5.5 0 1 1 13.9 6.1M15.5 3.5V6.5H12.5"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>

          <button
            type="button"
            className="icon-btn remove-btn"
            onClick={onRemove}
            title="Remove exercise"
            aria-label={`Remove ${item.exercise.name}`}
          >
            <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
              <path
                d="M6 6L14 14M14 6L6 14"
                stroke="currentColor"
                strokeWidth="1.9"
                strokeLinecap="round"
              />
            </svg>
          </button>
        </div>
      </div>
    </li>
  );
}
