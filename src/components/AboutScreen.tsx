import type { CSSProperties } from 'react';
import { playBack, playStepSelect } from '../lib/sound';
import type { AvatarConfig } from '../types';
import { MascotAvatar } from './MascotAvatar';

interface AboutScreenProps {
  avatarConfig: AvatarConfig;
  onBack: () => void;
  onStartSetup: () => void;
}

const CLIVE_CREDENTIALS = [
  { label: 'ROLE', value: 'HEAD OF PE (ACTING)' },
  { label: 'PEAK', value: '1998 COUNTY TRIALS' },
  { label: 'BLEEP TEST', value: 'LVL 11.2 (UNVERIFIED)' },
];

const CLIVE_NOTES = [
  'Nearly signed semi-pro in 1998 before a suspect hamstring in county trials and still brings it up every Tuesday.',
  'Wears polyester PE shorts outdoors in November purely to inform everyone they are “just not moving fast enough.”',
  'Has not demonstrated a single press-up since 2009 (“protecting the rotator cuff”) while lecturing everyone on explosiveness.',
  'Keeps a crate of unclaimed lost-property plimsolls in the PE office for anyone who forgets their kit.',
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
          <div className="about-mugshot-stage" aria-hidden="true">
            <span className="about-mugshot-line is-top">5&apos;8&quot;</span>
            <span className="about-mugshot-line is-mid">5&apos;7&quot;</span>
            <span className="about-mugshot-line is-bot">5&apos;6&quot;</span>
            <div className="about-mascot">
              <MascotAvatar config={avatarConfig} mood="smug" />
            </div>
            <span className="about-mugshot-tag">SELF-SUBMITTED // HEADSHOT</span>
          </div>
          <div className="about-hero-heading">
            <span className="about-kicker">// A WORD FROM CLIVE</span>
            <h1 className="about-title">ONE PLAN. TODAY ONLY.</h1>
          </div>
          <p className="about-copy">
            <strong>Just Today</strong> strips away 12-week spreadsheets,
            accounts, and decision fatigue: pick your settings, get one
            balanced, science-backed daily workout, and clear the board.
          </p>
          <p className="about-copy">
            “Alright, eyes up — Mr. Clive here. Acting Head of PE, natural
            athlete, nearly went semi-pro in ’98. I’m not here to baby you; I’m
            here because somebody has to keep standards up in this sports hall.
            Follow the four rules below properly, or it’s laps of the astroturf.”
          </p>

          <div className="clive-dossier-stats" aria-label="Clive credentials">
            {CLIVE_CREDENTIALS.map((stat) => (
              <div key={stat.label} className="clive-stat-cell">
                <span className="clive-stat-label">{stat.label}</span>
                <span className="clive-stat-value">{stat.value}</span>
              </div>
            ))}
          </div>

          <div className="clive-offences">
            <span className="clive-offences-label">
              // SELF-SUBMITTED BIO
            </span>
            <ul className="clive-offences-list">
              {CLIVE_NOTES.map((item) => (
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
        START TODAY ▸▸
      </button>
    </div>
  );
}
