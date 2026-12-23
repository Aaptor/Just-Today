import { useEffect, useState } from 'react';

interface CompletionViewProps {
  earnedPoints: number;
  totalPoints: number;
  canUndo: boolean;
  onUndo: () => void;
  onStartFresh: () => void;
}

export function CompletionView({
  earnedPoints,
  totalPoints,
  canUndo,
  onUndo,
  onStartFresh,
}: CompletionViewProps) {
  const [displayEarned, setDisplayEarned] = useState(0);
  const [displayTotal, setDisplayTotal] = useState(
    Math.max(0, totalPoints - earnedPoints)
  );

  useEffect(() => {
    const startTotal = Math.max(0, totalPoints - earnedPoints);
    const duration = 680;
    const startTime = performance.now();
    let frameId = 0;

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const t = Math.min(1, elapsed / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setDisplayEarned(Math.round(earnedPoints * eased));
      setDisplayTotal(Math.round(startTotal + earnedPoints * eased));
      if (t < 1) {
        frameId = requestAnimationFrame(tick);
      }
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [earnedPoints, totalPoints]);

  return (
    <div className="completion-full">
      <div className="completion-band tile-enter" aria-live="polite">
        <div className="completion-emblem" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none">
            <path
              d="M4.5 12.5L9.5 17.5L19.5 6.5"
              stroke="currentColor"
              strokeWidth="2.8"
              strokeLinecap="square"
              strokeLinejoin="miter"
            />
          </svg>
        </div>
        <span className="completion-kicker">// STAGE CLEAR</span>
        <h2 className="completion-title">DONE FOR TODAY</h2>
        <p className="completion-points">+{displayEarned} PTS</p>
        <p className="completion-subtitle">
          TOTAL // {displayTotal.toLocaleString()} PTS
        </p>
        {canUndo && (
          <button
            type="button"
            className="completion-undo-btn"
            onClick={onUndo}
          >
            ↶ UNDO FINISH
          </button>
        )}
      </div>
      <button
        type="button"
        className="wizard-go-bar"
        onClick={onStartFresh}
      >
        NEW RUN ▸▸
      </button>
    </div>
  );
}
