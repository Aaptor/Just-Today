import { useEffect, useMemo, useState } from 'react';

interface CompletionViewProps {
  earnedPoints: number;
  totalPoints: number;
  canUndo: boolean;
  onUndo: () => void;
  onBackToMenu: () => void;
  onStartFresh: () => void;
}

const WELL_DONE_LINES = [
  'YOU SHOWED UP AND HANDLED IT.',
  'TODAY IS IN THE BAG. RESPECT.',
  'CLEAN RUN. NOTHING LEFT TO PROVE TODAY.',
  'THAT’S HOW MOMENTUM IS BUILT.',
];

export function CompletionView({
  earnedPoints,
  totalPoints,
  canUndo,
  onUndo,
  onBackToMenu,
  onStartFresh,
}: CompletionViewProps) {
  const subtitleLine = useMemo(
    () => WELL_DONE_LINES[Math.floor(Math.random() * WELL_DONE_LINES.length)],
    []
  );
  const [displayEarned, setDisplayEarned] = useState(0);
  const [displayTotal, setDisplayTotal] = useState(
    Math.max(0, totalPoints - earnedPoints)
  );

  useEffect(() => {
    const startTotal = Math.max(0, totalPoints - earnedPoints);
    const duration = 700;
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
    <div className="victory-screen" aria-live="polite">
      <div className="victory-frame tile-enter">
        <span className="hype-corner tl" aria-hidden="true" />
        <span className="hype-corner tr" aria-hidden="true" />
        <span className="hype-corner bl" aria-hidden="true" />
        <span className="hype-corner br" aria-hidden="true" />

        <div className="victory-mascot" aria-hidden="true">
          <svg viewBox="0 0 64 64" fill="none">
            <polygon
              points="13,4 51,4 60,13 60,51 51,60 13,60 4,51 4,13"
              stroke="currentColor"
              strokeWidth="3.2"
              strokeLinejoin="miter"
            />
            {/* Proud fierce brows + cocky victory grin */}
            <path
              d="M15 22L28 26M49 22L36 26"
              stroke="currentColor"
              strokeWidth="4.2"
              strokeLinecap="square"
            />
            <rect x="19" y="29" width="6.5" height="6.5" fill="currentColor" />
            <rect x="38.5" y="29" width="6.5" height="6.5" fill="currentColor" />
            <path
              d="M19 42L28 47L46 41"
              stroke="currentColor"
              strokeWidth="4.2"
              strokeLinecap="square"
              strokeLinejoin="miter"
            />
          </svg>
        </div>

        <span className="completion-kicker">// STAGE CLEAR</span>
        <h1 className="victory-title">WELL DONE</h1>
        <p className="victory-line">{subtitleLine}</p>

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

      <div className="victory-actions">
        <button
          type="button"
          className="start-secondary-btn"
          onClick={onBackToMenu}
        >
          MAIN MENU
        </button>
        <button
          type="button"
          className="start-primary-btn"
          onClick={onStartFresh}
        >
          NEW RUN ▸▸
        </button>
      </div>
    </div>
  );
}
