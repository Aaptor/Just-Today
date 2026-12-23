import type { CSSProperties } from 'react';
import { PATTERN_LABELS } from '../lib/generator';
import type { PlannedExercise } from '../types';

interface ExerciseCardProps {
  item: PlannedExercise;
  tone: string;
  enterIndex: number;
  side: 'left' | 'right';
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
  side,
  isExiting,
  canSwap,
  onComplete,
  onSwap,
  onRemove,
}: ExerciseCardProps) {
  return (
    <li
      className={`exercise-band side-${side} ${
        isExiting ? 'tile-exit' : `tile-enter-${side}`
      } ${tone}`}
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
          <span className="check-diamond" aria-hidden="true" />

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
            className="icon-btn remove-btn"
            onClick={onRemove}
            title="Remove exercise"
            aria-label={`Remove ${item.exercise.name}`}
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
    </li>
  );
}
