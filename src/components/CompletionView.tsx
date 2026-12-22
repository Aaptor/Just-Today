interface CompletionViewProps {
  completedCount: number;
  totalCount: number;
  onStartFresh: () => void;
}

export function CompletionView({
  completedCount,
  totalCount,
  onStartFresh,
}: CompletionViewProps) {
  const countText =
    completedCount > 0 && completedCount < totalCount
      ? `${completedCount} of ${totalCount} moves`
      : `${totalCount} ${totalCount === 1 ? 'move' : 'moves'}`;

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
        <p className="completion-subtitle">
          {countText} complete · tomorrow will mix in fresh moves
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
