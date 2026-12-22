import { PATTERN_LABELS } from '../lib/generator';
import type { PlannedExercise } from '../types';

interface ExerciseCardProps {
  item: PlannedExercise;
  tone: string;
  canSwap: boolean;
  onToggleComplete: () => void;
  onSwap: () => void;
  onRemove: () => void;
}

export function ExerciseCard({
  item,
  tone,
  canSwap,
  onToggleComplete,
  onSwap,
  onRemove,
}: ExerciseCardProps) {
  return (
    <li
      className={`exercise-band ${tone} ${item.completed ? 'completed' : ''}`}
      onClick={onToggleComplete}
    >
      <div className="exercise-band-inner">
        <button
          type="button"
          className="exercise-band-toggle"
          aria-pressed={item.completed}
          aria-label={
            item.completed
              ? `Mark ${item.exercise.name} incomplete`
              : `Mark ${item.exercise.name} complete`
          }
          onClick={(e) => {
            e.stopPropagation();
            onToggleComplete();
          }}
        >
          <span
            className={`check-circle ${item.completed ? 'checked' : ''}`}
            aria-hidden="true"
          >
            {item.completed && (
              <svg
                viewBox="0 0 16 16"
                fill="none"
                className="check-icon"
              >
                <path
                  d="M3.5 8.5L6.5 11.5L12.5 5"
                  stroke="currentColor"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            )}
          </span>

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
