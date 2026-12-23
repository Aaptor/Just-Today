import { useEffect, useState } from 'react';
import { playStepSelect } from '../lib/sound';

interface FailureTip {
  category: 'WHY FAILURE' | 'HOW TO DO IT' | 'MENTAL GAME';
  headline: string;
  body: string;
}

const FAILURE_TIPS: FailureTip[] = [
  {
    category: 'WHY FAILURE',
    headline: 'THE LAST 3 REPS DO THE WORK',
    body: 'Easy reps barely wake up your strongest muscle fibres. Only when reps involuntarily slow to a crawl do high-threshold motor units fire at 100%.',
  },
  {
    category: 'HOW TO DO IT',
    headline: 'SET 1 SHARP · SET 2 EMPTY THE TANK',
    body: 'Take Set 1 close (1–2 reps left) to groove the pattern, rest 2–3 full minutes, then take Set 2 until you physically cannot finish another clean rep.',
  },
  {
    category: 'MENTAL GAME',
    headline: 'YOUR BRAIN QUITS BEFORE YOUR MUSCLE',
    body: 'That burning alarm kicks in 3–5 reps early to save energy. Label the burn as data, not danger — stay calm and push straight through it.',
  },
  {
    category: 'WHY FAILURE',
    headline: '2 ALL-OUT SETS BEAT 5 LAZY ONES',
    body: 'Zero junk volume means you recover faster while sending a louder growth signal. One honest set to failure beats a whole hour of going through the motions.',
  },
  {
    category: 'HOW TO DO IT',
    headline: 'FAIL WITH FORM, NOT EGO',
    body: 'True failure means the rep stalls mid-path while you still push with max intent — never jerking, bouncing, or swinging to fake an extra rep.',
  },
  {
    category: 'MENTAL GAME',
    headline: 'THE SET STARTS WHEN SPEED DROPS',
    body: 'Stop counting reps from 1. When your speed drops to a slow grind, tell yourself "this is rep one" — commit to just one more slow rep at a time.',
  },
  {
    category: 'HOW TO DO IT',
    headline: 'EARN THE GRIND WITH FULL REST',
    body: 'Don’t rush into Set 2 gasping for air. Let your breathing settle so your target muscle fails first — not your lungs or impatience.',
  },
  {
    category: 'MENTAL GAME',
    headline: 'SHRINK YOUR FOCUS TO ONE SECOND',
    body: 'Pick one fixed spot on the floor or wall, exhale hard through the sticking point, and try to move the weight even if it barely budges for 3 seconds.',
  },
  {
    category: 'WHY FAILURE',
    headline: 'NO GUESSWORK ON EFFORT',
    body: 'Most lifters leave 4+ reps in the tank without realising. Taking Set 2 to true mechanical failure calibrates what real 100% effort actually feels like.',
  },
];

const CYCLE_MS = 11500;

export function FailureAdviceFloat() {
  const [index, setIndex] = useState<number>(0);
  const [collapsed, setCollapsed] = useState<boolean>(false);

  useEffect(() => {
    if (collapsed) return;
    const timer = window.setInterval(() => {
      setIndex((prev) => (prev + 1) % FAILURE_TIPS.length);
    }, CYCLE_MS);
    return () => window.clearInterval(timer);
  }, [collapsed]);

  if (collapsed) {
    return (
      <div className="failure-advice-collapsed-wrap">
        <button
          type="button"
          className="failure-advice-pill"
          onClick={() => {
            playStepSelect(1);
            setCollapsed(false);
          }}
        >
          ☠ FAILURE BRIEFING · SHOW TIPS ▸
        </button>
      </div>
    );
  }

  const tip = FAILURE_TIPS[index];
  const categoryClass =
    tip.category === 'WHY FAILURE'
      ? 'is-why'
      : tip.category === 'HOW TO DO IT'
        ? 'is-how'
        : 'is-mental';

  const handleNext = () => {
    playStepSelect(0);
    setIndex((prev) => (prev + 1) % FAILURE_TIPS.length);
  };

  return (
    <aside
      className="failure-advice-float"
      aria-label="Failure Mode coaching advice"
      aria-live="polite"
    >
      <div className="failure-advice-head">
        <span className={`failure-advice-badge ${categoryClass}`}>
          {tip.category === 'WHY FAILURE'
            ? '☠ WHY FAILURE'
            : tip.category === 'HOW TO DO IT'
              ? '⚙ HOW TO DO IT'
              : '⚡ MENTAL GAME'}
        </span>

        <div className="failure-advice-controls">
          <span className="failure-advice-counter">
            {String(index + 1).padStart(2, '0')}/{String(FAILURE_TIPS.length).padStart(2, '0')}
          </span>
          <button
            type="button"
            className="failure-advice-btn"
            onClick={handleNext}
            aria-label="Next failure tip"
            title="Next tip"
          >
            NEXT ▸
          </button>
          <button
            type="button"
            className="failure-advice-btn is-close"
            onClick={() => {
              playStepSelect(0);
              setCollapsed(true);
            }}
            aria-label="Hide failure tips"
            title="Hide tips"
          >
            ×
          </button>
        </div>
      </div>

      <button
        type="button"
        className="failure-advice-body-btn"
        onClick={handleNext}
        title="Tap for next tip"
      >
        <span key={index} className="failure-advice-copy">
          <strong className="failure-advice-headline">{tip.headline}</strong>
          <span className="failure-advice-text">{tip.body}</span>
        </span>
      </button>
    </aside>
  );
}
