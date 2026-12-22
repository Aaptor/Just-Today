interface CompletionViewProps {
  earnedPoints: number;
  totalPoints: number;
  onStartFresh: () => void;
}

export function CompletionView({
  earnedPoints,
  totalPoints,
  onStartFresh,
}: CompletionViewProps) {
  return (
    <div className="completion-full">
      <div className="completion-band tone-sage" aria-live="polite">
        <div className="completion-badge" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none">
            <path
              d="M5 12.5L9.5 17L19 7.5"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
        <h2 className="completion-title">Done for today</h2>
        <p className="completion-points">+{earnedPoints} pts</p>
        <p className="completion-subtitle">
          {totalPoints.toLocaleString()} total points
        </p>
      </div>
      <button
        type="button"
        className="wizard-go-bar"
        onClick={onStartFresh}
      >
        New workout →
      </button>
    </div>
  );
}
