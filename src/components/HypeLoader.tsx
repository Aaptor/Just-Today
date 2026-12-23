import { useEffect, useMemo, useState } from 'react';
import { playCountdownBeep } from '../lib/sound';

interface HypeLoaderProps {
  onDone: () => void;
}

const HYPE_MESSAGES = [
  'JUST TODAY. LOCK IN.',
  'SHOWING UP IS HALF THE BATTLE — YOU’RE IN.',
  'SHARP MOVES. CLEAN FINISH.',
  'NO OVERTHINKING. CLEAR THE BOARD.',
  'FUTURE YOU RESPECTS THIS RUN.',
  'DEEP BREATH. LAUNCHING SESSION.',
];

const COUNTDOWN_STEPS: (3 | 2 | 1 | 0)[] = [3, 2, 1, 0];

export function HypeLoader({ onDone }: HypeLoaderProps) {
  const startIndex = useMemo(
    () => Math.floor(Math.random() * HYPE_MESSAGES.length),
    []
  );
  const [phase, setPhase] = useState<number>(0);

  useEffect(() => {
    const timers: number[] = [];

    // 3 -> 2 -> 1 -> GO! synchronized audio + visual beats over 4.0 seconds
    const beats: { delay: number; phaseIdx: number; count: 3 | 2 | 1 | 0 }[] = [
      { delay: 220, phaseIdx: 0, count: 3 },
      { delay: 1220, phaseIdx: 1, count: 2 },
      { delay: 2220, phaseIdx: 2, count: 1 },
      { delay: 3220, phaseIdx: 3, count: 0 },
    ];

    for (const beat of beats) {
      timers.push(
        window.setTimeout(() => {
          setPhase(beat.phaseIdx);
          playCountdownBeep(beat.count);
        }, beat.delay)
      );
    }

    timers.push(
      window.setTimeout(() => {
        onDone();
      }, 4000)
    );

    return () => {
      timers.forEach((id) => window.clearTimeout(id));
    };
  }, [onDone]);

  const currentCount = COUNTDOWN_STEPS[phase];
  const countLabel = currentCount === 0 ? 'GO' : `0${currentCount}`;
  const message = HYPE_MESSAGES[(startIndex + phase) % HYPE_MESSAGES.length];

  return (
    <div
      className="hype-screen"
      role="status"
      aria-live="polite"
      onClick={onDone}
    >
      <div className="hype-frame">
        <span className="hype-corner tl" aria-hidden="true" />
        <span className="hype-corner tr" aria-hidden="true" />
        <span className="hype-corner bl" aria-hidden="true" />
        <span className="hype-corner br" aria-hidden="true" />

        <div className="hype-content">
          <div
            key={`count-${phase}`}
            className={`hype-countdown ${currentCount === 0 ? 'is-go' : ''}`}
          >
            {countLabel}
          </div>
          <p key={`msg-${phase}`} className="hype-message">
            {message}
          </p>
        </div>
      </div>

      <div className="hype-progress-track" aria-hidden="true">
        <div className="hype-progress-fill" />
      </div>
    </div>
  );
}
