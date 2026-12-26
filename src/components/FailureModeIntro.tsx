import { useCallback, useState } from 'react';
import { getCliveDisplayTitle, hasEntitlement } from '../lib/entitlements';
import { playArcadeClash, playBack, playStepSelect } from '../lib/sound';
import type { AvatarConfig, SupporterPerks } from '../types';
import { MascotAvatar } from './MascotAvatar';
import '../styles/failure-intro.css';

export interface FailureModeIntroProps {
  avatarConfig: AvatarConfig;
  supporterPerks?: SupporterPerks;
  isReplay?: boolean;
  onDone: () => void;
}

interface FailureIntroSlide {
  id: string;
  tag: string;
  title: string;
  mood: 'smug' | 'disappointed' | 'furious';
  cliveLine: string;
  highlights: Array<{ label: string; value: string }>;
  keyTakeaway: string;
  cta: string;
}

const SLIDES: FailureIntroSlide[] = [
  {
    id: 'what',
    tag: '01 / THE FORMAT',
    title: '4 COMPOUNDS. 2 SETS. NO FILLER.',
    mood: 'smug',
    cliveLine:
      'Right — quick word before you jump into Failure Mode. No rep targets, no faffing about with twelve tiny isolation exercises. Four big compound movements, two proper sets each. That’s the whole session.',
    highlights: [
      { label: 'MOVES', value: '4 COMPOUNDS' },
      { label: 'VOLUME', value: '2 SETS EACH' },
      { label: 'PAYOUT', value: '20 PTS / SET' },
    ],
    keyTakeaway:
      'Built for busy people who want maximum results in the shortest possible time.',
    cta: 'WHY ONLY 2 SETS? ▸',
  },
  {
    id: 'why',
    tag: '02 / WHY IT MATTERS',
    title: 'THE LAST 3 REPS DO 90% OF THE WORK.',
    mood: 'disappointed',
    cliveLine:
      'Most people spend an hour doing comfy warm-up sets and scrolling their phone. Your muscles don’t care how long you stood around — they only wake up on the last few ugly reps where the weight barely moves. Two sets taken properly to failure beats six lazy ones in a third of the time.',
    highlights: [
      { label: 'JUNK VOLUME', value: 'ZERO' },
      { label: 'STIMULUS', value: 'MAX EFFORT' },
      { label: 'TIME', value: '~12–18 MIN' },
    ],
    keyTakeaway:
      'High effort replaces high volume — show up, push hard, get on with your day.',
    cta: 'HOW DO I DO IT? ▸',
  },
  {
    id: 'how',
    tag: '03 / HOW TO TRAIN IT',
    title: 'SET 1 PRIMES. SET 2 EMPTIES THE TANK.',
    mood: 'furious',
    cliveLine:
      'Set 1: dial in your form and stop about one rep shy of failing. Rest properly. Set 2: keep going until your muscles genuinely can’t finish another clean rep — not when it starts stinging, when it actually stalls. Keep your form safe, leave your ego at the door, and empty the tank. Right — kit on.',
    highlights: [
      { label: 'SET 1', value: '1 REP IN RESERVE' },
      { label: 'SET 2', value: 'TRUE FAILURE' },
      { label: 'FORM', value: 'CLEAN & SAFE' },
    ],
    keyTakeaway:
      'Stop if form breaks down — true failure means the muscle stalls while keeping control.',
    cta: 'GOT IT — START FAILURE MODE ▸▸',
  },
];

export function FailureModeIntro({
  avatarConfig,
  supporterPerks,
  isReplay = false,
  onDone,
}: FailureModeIntroProps) {
  const [idx, setIdx] = useState(0);
  const slide = SLIDES[idx];
  const isLast = idx === SLIDES.length - 1;
  const displayTitle = getCliveDisplayTitle(supporterPerks);
  const hasSharon = hasEntitlement(supporterPerks, 'girlfriend-sharon');

  const handleNext = useCallback(() => {
    if (isLast) {
      playArcadeClash();
      if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
        navigator.vibrate([16, 22, 16]);
      }
      onDone();
      return;
    }
    playStepSelect(idx + 1);
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      navigator.vibrate(10);
    }
    setIdx((prev) => prev + 1);
  }, [idx, isLast, onDone]);

  const handleBack = useCallback(() => {
    if (idx <= 0) return;
    playBack();
    setIdx((prev) => prev - 1);
  }, [idx]);

  const handleSkip = useCallback(() => {
    playBack();
    onDone();
  }, [onDone]);

  return (
    <div
      className="fmi-screen"
      role="dialog"
      aria-modal="true"
      aria-label="Failure Mode introduction by Mr. Clive"
    >
      <header className="fmi-topbar">
        <span className="fmi-topbar-kicker">
          ☠ FAILURE MODE // FIRST-TIME BRIEFING
        </span>
        <button type="button" className="fmi-skip-btn" onClick={handleSkip}>
          {isReplay ? 'CLOSE ×' : 'SKIP ▸'}
        </button>
      </header>

      <main className="fmi-main">
        <section key={slide.id} className="fmi-card">
          <div className="fmi-card-top">
            <span className="fmi-step-tag">{slide.tag}</span>
            <div
              className="fmi-pips"
              aria-label={`Slide ${idx + 1} of ${SLIDES.length}`}
            >
              {SLIDES.map((s, i) => (
                <span
                  key={s.id}
                  className={`fmi-pip ${
                    i < idx ? 'is-done' : i === idx ? 'is-active' : ''
                  }`}
                />
              ))}
            </div>
          </div>

          <h1 className="fmi-title">{slide.title}</h1>

          <div className="fmi-clive-row">
            <div
              className={`fmi-avatar-box ${
                slide.mood === 'furious' ? 'is-intense' : ''
              }`}
              aria-hidden="true"
            >
              <MascotAvatar
                config={avatarConfig}
                mood={slide.mood}
                className="fmi-avatar-svg"
              />
            </div>
            <div className="fmi-speech">
              <span className="fmi-speaker">// {displayTitle}</span>
              <p className="fmi-quote">“{slide.cliveLine}”</p>
            </div>
          </div>

          <div className="fmi-highlights">
            {slide.highlights.map((h) => (
              <div key={h.label} className="fmi-stat">
                <span className="fmi-stat-label">{h.label}</span>
                <span className="fmi-stat-val">{h.value}</span>
              </div>
            ))}
          </div>

          <div className="fmi-takeaway">
            <strong>KEY RULE:</strong> {slide.keyTakeaway}
          </div>

          {isLast && hasSharon && (
            <div className="fmi-sharon-aside">
              <img
                src={`${import.meta.env.BASE_URL}clive/sharon.png`}
                alt=""
                aria-hidden="true"
                className="sharon-mini-head"
              />
              <span>
                <strong className="sharon-speaker-name">SHARON:</strong> “Just
                make sure you breathe properly, love — don’t listen to him
                telling you to pass out.”
              </span>
            </div>
          )}

          <div className="fmi-actions">
            {idx > 0 && (
              <button
                type="button"
                className="fmi-back-btn"
                onClick={handleBack}
              >
                ← BACK
              </button>
            )}
            <button
              type="button"
              className={`fmi-next-btn ${isLast ? 'is-final' : ''}`}
              onClick={handleNext}
            >
              {isLast && isReplay ? 'DONE — BACK TO SETTINGS ▸' : slide.cta}
            </button>
          </div>
        </section>
      </main>
    </div>
  );
}
