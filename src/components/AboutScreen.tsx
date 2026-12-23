import type { CSSProperties } from 'react';
import { playBack, playStepSelect } from '../lib/sound';
import type { AvatarConfig } from '../types';
import { MascotAvatar } from './MascotAvatar';

interface AboutScreenProps {
  avatarConfig: AvatarConfig;
  onBack: () => void;
  onStartSetup: () => void;
}

const CLIVE_DOSSIER_STATS = [
  { label: 'PEAK ACHIEVEMENT', value: '34-MIN 5K (2014)' },
  { label: 'THREAT LEVEL', value: 'INSUFFERABLY SMUG' },
  { label: 'WEAKNESS', value: 'TRAFFIC CONES' },
];

const CLIVE_OFFENCES = [
  'Ran one charity 5K in 2014 and has acted like a retired Olympian ever since.',
  'Politely asked to leave his local leisure centre for timing strangers’ rest periods with a clip-on stopwatch.',
  'Owns three pairs of £180 running trainers exclusively for walking to Pret.',
  'Claims he “could’ve gone pro” if not for a mild shin splint in Year 10.',
];

const TRAINING_RULES = [
  {
    code: '01',
    title: 'PUSH CLOSE TO FAILURE',
    body: 'Effort is the primary driver of results. Choose a weight, angle, or pace where the last 2–3 reps slow down and feel genuinely challenging — finish each set with roughly 1–2 clean reps left in the tank.',
  },
  {
    code: '02',
    title: 'PROGRESSIVE OVERLOAD',
    body: 'Your body adapts only when asked to do slightly more over time. Once a workout feels manageable, nudge the challenge up: add 1–2 reps, slow the lowering phase to 3 seconds, rest slightly less, or increase weight.',
  },
  {
    code: '03',
    title: 'CONTROL EVERY REP',
    body: 'Own the lowering (eccentric) phase for ~2 seconds instead of rushing or bouncing. Exercises are ordered heavy compounds first and core/finishers last so your form stays crisp and your joints stay protected.',
  },
  {
    code: '04',
    title: 'CONSISTENCY > PERFECTION',
    body: 'An Easy 20-minute run you actually finish beats a perfect 90-minute program you skip. Aim for 2–4 sessions a week, listen to your energy each morning, and just clear today’s board.',
  },
];

export function AboutScreen({
  avatarConfig,
  onBack,
  onStartSetup,
}: AboutScreenProps) {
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
        <section className="about-card about-hero-card tile-enter">
          <div className="about-hero-row">
            <div className="about-mascot" aria-hidden="true">
              <MascotAvatar config={avatarConfig} mood="disappointed" />
            </div>
            <div>
              <span className="about-kicker">// PERSONNEL DOSSIER · CLIVE</span>
              <h1 className="about-title">PROVE HIM WRONG. EVERY DAY.</h1>
            </div>
          </div>
          <p className="about-copy">
            <strong>Just Today</strong> strips away 12-week spreadsheets,
            accounts, and decision fatigue: pick your settings, get one
            balanced, science-backed daily workout, and clear the board.
          </p>
          <p className="about-copy">
            Unfortunately, <strong>Clive</strong> came with the app. Refuses to
            give a surname (“one name is enough if you’ve got presence”). He’s
            not actually evil — he’s just a self-appointed fitness authority who
            is 100% convinced you’ll quit before set two and has already
            rehearsed his smug <em>“told you so”</em> face. Finish today’s plan
            to rattle his fragile ego and spend your points sticking humiliating
            rubbish on his head in the <strong>Annoy Clive</strong> shop.
          </p>

          <div className="clive-dossier-stats" aria-label="Clive profile stats">
            {CLIVE_DOSSIER_STATS.map((stat) => (
              <div key={stat.label} className="clive-stat-cell">
                <span className="clive-stat-label">{stat.label}</span>
                <span className="clive-stat-value">{stat.value}</span>
              </div>
            ))}
          </div>

          <div className="clive-offences">
            <span className="clive-offences-label">// KNOWN OFFENCES</span>
            <ul className="clive-offences-list">
              {CLIVE_OFFENCES.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        </section>

        <section className="about-rules" aria-label="What to focus on">
          <h2 className="about-section-label">// WHAT TO FOCUS ON</h2>
          <div className="about-rule-list">
            {TRAINING_RULES.map((rule, idx) => (
              <article
                key={rule.code}
                className="about-card tile-enter"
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
        PROVE CLIVE WRONG ▸▸
      </button>
    </div>
  );
}
