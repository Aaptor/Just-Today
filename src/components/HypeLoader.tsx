import { useEffect, useMemo, useState } from 'react';
import { playHypeTick } from '../lib/sound';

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

const TOTAL_DURATION_MS = 3000;
const CYCLE_INTERVAL_MS = 1000;

export function HypeLoader({ onDone }: HypeLoaderProps) {
  const startIndex = useMemo(
    () => Math.floor(Math.random() * HYPE_MESSAGES.length),
    []
  );
  const [step, setStep] = useState(0);

  useEffect(() => {
    const interval = window.setInterval(() => {
      playHypeTick();
      setStep((prev) => prev + 1);
    }, CYCLE_INTERVAL_MS);

    const timer = window.setTimeout(() => {
      onDone();
    }, TOTAL_DURATION_MS);

    return () => {
      window.clearInterval(interval);
      window.clearTimeout(timer);
    };
  }, [onDone]);

  const message = HYPE_MESSAGES[(startIndex + step) % HYPE_MESSAGES.length];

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
          <div className="hype-beacon" aria-hidden="true">
            <span className="hype-diamond" />
          </div>
          <p key={step} className="hype-message">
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
