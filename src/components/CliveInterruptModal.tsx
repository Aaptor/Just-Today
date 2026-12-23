import { useMemo } from 'react';
import { SHARON_INTERRUPT_ASIDES } from '../lib/tipJar';
import type { AvatarConfig } from '../types';
import { MascotAvatar } from './MascotAvatar';

interface CliveInterruptModalProps {
  avatarConfig: AvatarConfig;
  exerciseName: string;
  previousSets: number;
  newSets: number;
  line: string;
  hasSharon?: boolean;
  onAccept: () => void;
}

export function CliveInterruptModal({
  avatarConfig,
  exerciseName,
  previousSets,
  newSets,
  line,
  hasSharon = false,
  onAccept,
}: CliveInterruptModalProps) {
  const sharonAside = useMemo(() => {
    if (!hasSharon) return null;
    return SHARON_INTERRUPT_ASIDES[
      Math.floor(Math.random() * SHARON_INTERRUPT_ASIDES.length)
    ];
  }, [hasSharon]);
  return (
    <div
      className="interrupt-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Clive added an extra set"
    >
      <div className="interrupt-card">
        <span className="hype-corner tl" aria-hidden="true" />
        <span className="hype-corner tr" aria-hidden="true" />
        <span className="hype-corner bl" aria-hidden="true" />
        <span className="hype-corner br" aria-hidden="true" />

        <div className="interrupt-top">
          <span className="interrupt-kicker">// CLIVE OBJECTS</span>
          <span className="interrupt-badge">+1 EXTRA SET</span>
        </div>

        <div className="interrupt-mascot" aria-hidden="true">
          <MascotAvatar config={avatarConfig} mood="smug" />
        </div>

        <img
          src={`${import.meta.env.BASE_URL}clive/hand-point.webp`}
          alt=""
          aria-hidden="true"
          draggable={false}
          className="real-hand-interrupt"
        />

        <p className="interrupt-quote">“{line}”</p>

        {sharonAside && (
          <div className="sharon-interrupt-cameo">
            <img
              src={`${import.meta.env.BASE_URL}clive/sharon.png`}
              alt=""
              aria-hidden="true"
              className="sharon-mini-head"
            />
            <span>
              <strong className="sharon-speaker-name">SHARON:</strong> “
              {sharonAside}”
            </span>
          </div>
        )}

        <div className="interrupt-penalty-box">
          <span className="interrupt-ex-name">{exerciseName}</span>
          <span className="interrupt-set-delta">
            <span className="delta-old">{previousSets} SETS</span>
            <span className="delta-arrow">→</span>
            <span className="delta-new">{newSets} SETS</span>
          </span>
        </div>

        <button
          type="button"
          className="interrupt-accept-btn"
          onClick={onAccept}
        >
          FINE. ADD THE SET ▸▸
        </button>
      </div>
    </div>
  );
}
