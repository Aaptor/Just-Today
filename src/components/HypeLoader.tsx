import { useEffect, useMemo, useState } from 'react';

interface HypeLoaderProps {
  onDone: () => void;
}

const HYPE_MESSAGES = [
  'Just today. Let’s move.',
  'Showing up is the hardest part — you’re already here.',
  'A few solid moves. All yours.',
  'Future you is going to thank you for this.',
  'No overthinking. Just finish what’s in front of you.',
  'Deep breath. Time to knock these out.',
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
      className="hype-screen tone-sage"
      role="status"
      aria-live="polite"
      onClick={onDone}
    >
      <div className="hype-content">
        <span className="hype-pulse" aria-hidden="true" />
        <p key={step} className="hype-message">
          {message}
        </p>
      </div>
      <div className="hype-progress-track" aria-hidden="true">
        <div className="hype-progress-fill" />
      </div>
    </div>
  );
}
