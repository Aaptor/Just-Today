import type { CSSProperties } from 'react';
import { playBack, playStepSelect } from '../lib/sound';

interface AboutScreenProps {
  onBack: () => void;
  onStartSetup: () => void;
}

const TRAINING_RULES = [
  {
    code: '01',
    tone: 'tone-rose',
    title: 'PUSH CLOSE TO FAILURE',
    body: 'Effort is the primary driver of results. Choose a weight, angle, or pace where the last 2–3 reps slow down and feel genuinely challenging — finish each set with roughly 1–2 clean reps left in the tank.',
  },
  {
    code: '02',
    tone: 'tone-sky',
    title: 'PROGRESSIVE OVERLOAD',
    body: 'Your body adapts only when asked to do slightly more over time. Once a workout feels manageable, nudge the challenge up: add 1–2 reps, slow the lowering phase to 3 seconds, rest slightly less, or increase weight.',
  },
  {
    code: '03',
    tone: 'tone-sand',
    title: 'CONTROL EVERY REP',
    body: 'Own the lowering (eccentric) phase for ~2 seconds instead of rushing or bouncing. Exercises are ordered heavy compounds first and core/finishers last so your form stays crisp and your joints stay protected.',
  },
  {
    code: '04',
    tone: 'tone-lavender',
    title: 'CONSISTENCY > PERFECTION',
    body: 'An Easy 20-minute run you actually finish beats a perfect 90-minute program you skip. Aim for 2–4 sessions a week, listen to your energy each morning, and just clear today’s board.',
  },
];

export function AboutScreen({ onBack, onStartSetup }: AboutScreenProps) {
  const handleBack = () => {
    playBack();
    onBack();
  };

  const handleStart = () => {
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      navigator.vibrate(12);
    }
    playStepSelect(0);
    onStartSetup();
  };

  return (
    <div className="about-screen">
      <header className="about-topbar">
        <div className="about-topbar-inner">
          <button
            type="button"
            className="about-back-btn"
            onClick={handleBack}
            aria-label="Back to main menu"
          >
            ← MENU
          </button>
          <span className="about-tag">// BRIEFING</span>
        </div>
      </header>

      <main className="about-main">
        <section className="about-card tone-sage tile-enter">
          <span className="about-kicker">// PURPOSE</span>
          <h1 className="about-title">ONE PLAN. TODAY ONLY.</h1>
          <p className="about-copy">
            <strong>Just Today</strong> strips away 12-week spreadsheets,
            accounts, and decision fatigue. Pick your difficulty, time, space,
            and gear — get a balanced, sports-science-backed full-body session
            built purely for right now, then clear every blade off the board.
          </p>
        </section>

        <section className="about-rules" aria-label="What to focus on">
          <h2 className="about-section-label">// WHAT TO FOCUS ON</h2>
          <div className="about-rule-list">
            {TRAINING_RULES.map((rule, idx) => (
              <article
                key={rule.code}
                className={`about-card ${rule.tone} tile-enter`}
                style={{ '--tile-index': idx + 1 } as CSSProperties}
              >
                <div className="about-rule-head">
                  <span className="about-rule-code">{rule.code}</span>
                  <h3 className="about-rule-title">{rule.title}</h3>
                </div>
                <p className="about-copy">{rule.body}</p>
              </article>
            ))}
          </div>
        </section>
      </main>

      <button
        type="button"
        className="wizard-go-bar"
        onClick={handleStart}
      >
        START TODAY ▸▸
      </button>
    </div>
  );
}
