import { useEffect, useMemo, useState } from 'react';
import { countAffordableNewItems } from '../lib/shop';
import type { AvatarConfig, OwnedAvatarItems } from '../types';
import { BackgroundDoodles } from './BackgroundDoodles';
import { MascotAvatar } from './MascotAvatar';

interface CompletionViewProps {
  earnedPoints: number;
  totalPoints: number;
  avatarConfig: AvatarConfig;
  ownedItems: OwnedAvatarItems;
  canUndo: boolean;
  onUndo: () => void;
  onOpenAvatar: () => void;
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
  avatarConfig,
  ownedItems,
  canUndo,
  onUndo,
  onOpenAvatar,
  onBackToMenu,
  onStartFresh,
}: CompletionViewProps) {
  const subtitleLine = useMemo(
    () => WELL_DONE_LINES[Math.floor(Math.random() * WELL_DONE_LINES.length)],
    []
  );
  const previousTotal = Math.max(0, totalPoints - earnedPoints);
  const affordableCount = countAffordableNewItems(totalPoints, ownedItems);

  const [displayEarned, setDisplayEarned] = useState(0);
  const [displayTotal, setDisplayTotal] = useState(previousTotal);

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
      <BackgroundDoodles variant="victory" />
      <div className="victory-frame tile-enter">
        <span className="hype-corner tl" aria-hidden="true" />
        <span className="hype-corner tr" aria-hidden="true" />
        <span className="hype-corner bl" aria-hidden="true" />
        <span className="hype-corner br" aria-hidden="true" />

        <div className="victory-mascot" aria-hidden="true">
          <MascotAvatar config={avatarConfig} mood="proud" />
        </div>

        <span className="completion-kicker">// STAGE CLEAR</span>
        <h1 className="victory-title">WELL DONE</h1>
        <p className="victory-line">{subtitleLine}</p>

        <p className="completion-points">+{displayEarned} PTS</p>
        <p className="completion-subtitle">
          BALANCE // {displayTotal.toLocaleString()} PTS
        </p>

        {affordableCount > 0 && (
          <button
            type="button"
            className="victory-unlock-banner"
            onClick={onOpenAvatar}
          >
            ★ SPEND POINTS IN MASCOT SHOP ({affordableCount} AVAILABLE) ▸▸
          </button>
        )}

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
