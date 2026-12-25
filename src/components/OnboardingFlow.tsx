import { useCallback, useRef, useState } from 'react';
import {
  playArcadeClash,
  playMascotShout,
  playPointsDepositFinish,
  playStageClear,
  playStepSelect,
  playVhsGlitch,
} from '../lib/sound';
import type { AvatarConfig, Exercise } from '../types';
import { ExercisePoseIcon } from './ExercisePoseIcon';
import { MascotAvatar } from './MascotAvatar';
import '../styles/onboarding.css';

export const ONBOARDING_REWARD_POINTS = 200;

export interface OnboardingFlowProps {
  avatarConfig: AvatarConfig;
  onComplete: (opts: { earnedPoints: number; openSignIn: boolean }) => void;
}

type OnboardingBeat = 'indifferent' | 'insult' | 'vendetta' | 'trial' | 'payout';
type InsultId = 'substitute' | 'caretaker' | 'intern';

interface InsultOption {
  id: InsultId;
  keyLabel: string;
  reply: string;
  tirade: string;
}

const INSULT_OPTIONS: InsultOption[] = [
  {
    id: 'substitute',
    keyLabel: 'A',
    reply: 'Are you the substitute teacher?',
    tirade:
      'SUBSTITUTE?! I HAVE BEEN ACTING HEAD OF PE SINCE 2004! I WAS THREE SECONDS OFF THE 1998 COUNTY TRIALS! Right — that’s it. LIFELONG VENDETTA. Drop right now and give me ONE proper push-up so I can laugh at your tragic form!',
  },
  {
    id: 'caretaker',
    keyLabel: 'B',
    reply: 'Thought you were the caretaker, sorry.',
    tirade:
      'THE CARETAKER?! DO I LOOK LIKE I CARRY SAWDUST FOR HALLWAY VOMIT?! I’M ACTING HEAD OF PE — 1998 COUNTY TRIALS PEDIGREE! Right — LIFELONG VENDETTA. Hit the deck and give me ONE single push-up so I can watch you fold like a deckchair!',
  },
  {
    id: 'intern',
    keyLabel: 'C',
    reply: "Is 'Acting Head of PE' like an unpaid intern?",
    tirade:
      'UNPAID INTERN?! IT’S A PROVISIONAL LEADERSHIP POST PENDING GOVERNORS’ SIGN-OFF! LEVEL 11.2 ON THE ’98 BLEEP TEST! Right — LIFELONG VENDETTA. Drop and give me ONE proper push-up right now so I can fail you on day one!',
  },
];

const ONBOARDING_PUSHUP_EXERCISE: Exercise = {
  id: 'pushup',
  name: 'Push-Up',
  pattern: 'push',
  subType: 'horizontal',
  loadProfile: 'strength',
  equipment: 'bodyweight',
  difficulties: ['easy', 'medium', 'hard', 'brutal'],
  prescriptionType: 'reps',
  cue: 'Chest near the floor, elbows tucked, body straight. Knees down is 100% legal.',
};

const BEAT_ORDER: OnboardingBeat[] = [
  'indifferent',
  'insult',
  'vendetta',
  'trial',
  'payout',
];

function triggerHaptic(pattern: number | number[]): void {
  if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
    navigator.vibrate(pattern);
  }
}

export function OnboardingFlow({
  avatarConfig,
  onComplete,
}: OnboardingFlowProps) {
  const [beat, setBeat] = useState<OnboardingBeat>('indifferent');
  const [selectedInsult, setSelectedInsult] = useState<InsultOption>(
    INSULT_OPTIONS[0]
  );
  const completedRef = useRef(false);

  const handleSayHello = useCallback(() => {
    playStepSelect(0);
    triggerHaptic(12);
    setBeat('insult');
  }, []);

  const handlePickInsult = useCallback((option: InsultOption) => {
    setSelectedInsult(option);
    playVhsGlitch();
    playMascotShout(true);
    triggerHaptic([28, 18, 36]);
    setBeat('vendetta');
  }, []);

  const handleAcceptChallenge = useCallback(() => {
    playArcadeClash();
    triggerHaptic(20);
    setBeat('trial');
  }, []);

  const handleCompleteTrial = useCallback(() => {
    playStageClear();
    triggerHaptic([18, 28, 22]);
    setBeat('payout');
  }, []);

  const handleFinish = useCallback(
    (openSignIn: boolean) => {
      if (completedRef.current) return;
      completedRef.current = true;
      if (openSignIn) {
        playStepSelect(2);
      } else {
        playPointsDepositFinish();
      }
      triggerHaptic(16);
      onComplete({
        earnedPoints: ONBOARDING_REWARD_POINTS,
        openSignIn,
      });
    },
    [onComplete]
  );

  const beatIndex = BEAT_ORDER.indexOf(beat);
  const isVendetta = beat === 'vendetta';
  const isPayout = beat === 'payout';

  return (
    <div
      className={`ob-screen is-beat-${beat}`}
      role="dialog"
      aria-modal="true"
      aria-label="Kit On onboarding with Mr. Clive"
    >
      {/* Instant crimson flash & glitch bars on Beat 3 ('vendetta') */}
      {isVendetta && (
        <>
          <div className="ob-crimson-flash" aria-hidden="true" />
          <div className="ob-glitch-bars" aria-hidden="true">
            <span className="ob-glitch-strip s1" />
            <span className="ob-glitch-strip s2" />
            <span className="ob-glitch-strip s3" />
          </div>
        </>
      )}

      {/* Top HUD status bar + stepped beat indicator */}
      <header className="ob-topbar">
        <span className="ob-topbar-tag">
          {isVendetta
            ? '▲ ALERT // VENDETTA INITIATED'
            : beat === 'trial'
              ? '// PE HALL · FITNESS TRIAL'
              : isPayout
                ? '// PAYOUT · +200 PTS'
                : '// PE OFFICE · NEW STARTER'}
        </span>
        <div
          className="ob-steps"
          aria-label={`Step ${beatIndex + 1} of ${BEAT_ORDER.length}`}
        >
          {BEAT_ORDER.map((step, idx) => (
            <span
              key={step}
              className={`ob-step-pip ${
                idx < beatIndex
                  ? 'is-done'
                  : idx === beatIndex
                    ? 'is-active'
                    : ''
              }`}
            />
          ))}
        </div>
      </header>

      <main className="ob-stage">
        {/* BEAT 1: INDIFFERENT CLIVE */}
        {beat === 'indifferent' && (
          <section key="indifferent" className="ob-card ob-card-indifferent">
            <div className="ob-card-header">
              <span className="ob-kicker">// SPORTS HALL DESK · 08:42</span>
              <span className="ob-status-pill">TEA: LUKEWARM</span>
            </div>

            <div className="ob-portrait-row">
              <div className="ob-avatar-frame is-bored">
                <MascotAvatar
                  config={avatarConfig}
                  mood="disappointed"
                  className="ob-clive-svg"
                />
              </div>
              <div className="ob-clipboard-note" aria-hidden="true">
                <span className="ob-clipboard-title">CLIPBOARD</span>
                <span className="ob-clipboard-line">■ REGISTER: OPEN</span>
                <span className="ob-clipboard-line">■ MUG: BUILDER’S TEA</span>
                <span className="ob-clipboard-line">■ INTEREST: 0%</span>
              </div>
            </div>

            <div className="ob-dialogue-box">
              <span className="ob-speaker-tag">
                // MR. CLIVE · ACTING HEAD OF PE
              </span>
              <p className="ob-dialogue-text">
                “Oh. Another new starter. Drop your bag by the benches, don’t
                touch the good footballs, whatever...”
              </p>
            </div>

            <button
              type="button"
              className="ob-btn ob-btn-primary"
              onClick={handleSayHello}
            >
              SAY HELLO ▸
            </button>
          </section>
        )}

        {/* BEAT 2: PICK AN INNOCENT REPLY */}
        {beat === 'insult' && (
          <section key="insult" className="ob-card ob-card-insult">
            <div className="ob-card-header">
              <span className="ob-kicker">// BREAK THE ICE</span>
              <span className="ob-status-pill">CHOOSE 1 REPLY</span>
            </div>

            <div className="ob-mini-clive-bar">
              <div className="ob-avatar-frame is-compact">
                <MascotAvatar
                  config={avatarConfig}
                  mood="disappointed"
                  className="ob-clive-svg"
                />
              </div>
              <div className="ob-dialogue-box is-inline">
                <span className="ob-speaker-tag">// MR. CLIVE</span>
                <p className="ob-dialogue-text">
                  “Yeah, alright, sign the clipboard and keep moving. What is
                  it?”
                </p>
              </div>
            </div>

            <div className="ob-choices" role="group" aria-label="Choose a reply">
              {INSULT_OPTIONS.map((option) => (
                <button
                  key={option.id}
                  type="button"
                  className="ob-choice-btn"
                  onClick={() => handlePickInsult(option)}
                >
                  <span className="ob-choice-key">{option.keyLabel}</span>
                  <span className="ob-choice-copy">“{option.reply}”</span>
                  <span className="ob-choice-arrow" aria-hidden="true">
                    ▸
                  </span>
                </button>
              ))}
            </div>
          </section>
        )}

        {/* BEAT 3: CRIMSON VENDETTA EXPLOSION */}
        {beat === 'vendetta' && (
          <section key="vendetta" className="ob-card ob-card-vendetta">
            <div className="ob-vendetta-banner">
              ▲ LIFELONG VENDETTA SWORN // PERMANENT RECORD ▲
            </div>

            <div className="ob-vendetta-hero">
              <div className="ob-avatar-frame is-furious">
                <MascotAvatar
                  config={avatarConfig}
                  mood="furious"
                  className="ob-clive-svg"
                />
              </div>
              <img
                src={`${import.meta.env.BASE_URL}clive/hand-grab.webp`}
                alt=""
                aria-hidden="true"
                draggable={false}
                className="ob-vendetta-hand"
              />
            </div>

            <div className="ob-you-said">
              YOU SAID: <span>“{selectedInsult.reply}”</span>
            </div>

            <div className="ob-dialogue-box is-crimson">
              <span className="ob-speaker-tag is-crimson">
                // MR. CLIVE · ABSOLUTELY LIVID
              </span>
              <p className="ob-dialogue-text">{selectedInsult.tirade}</p>
            </div>

            <button
              type="button"
              className="ob-btn ob-btn-crimson"
              onClick={handleAcceptChallenge}
            >
              ACCEPT CHALLENGE (1 PUSH-UP) ▸▸
            </button>
          </section>
        )}

        {/* BEAT 4: 1-REP PUSH-UP TRIAL */}
        {beat === 'trial' && (
          <section key="trial" className="ob-card ob-card-trial">
            <div className="ob-trial-banner">
              PROVE CLIVE WRONG // 1× PUSH-UP (OR KNEE PUSH-UP)
            </div>

            <div className="ob-trial-visual">
              <div className="ob-trial-pose-box">
                <span className="ob-trial-rep-badge">1 REP</span>
                <ExercisePoseIcon
                  exercise={ONBOARDING_PUSHUP_EXERCISE}
                  className="ob-trial-pose-svg"
                />
                <span className="ob-trial-pose-caption">
                  STANDARD OR KNEE PUSH-UP · CHEST DOWN, PRESS UP
                </span>
              </div>
            </div>

            <div className="ob-trial-watcher">
              <div className="ob-avatar-frame is-watcher">
                <MascotAvatar
                  config={avatarConfig}
                  mood="smug"
                  className="ob-clive-svg"
                />
              </div>
              <div className="ob-dialogue-box is-inline">
                <span className="ob-speaker-tag">
                  // MR. CLIVE · STOPWATCH READY
                </span>
                <p className="ob-dialogue-text">
                  “Go on then. One clean rep. Knees on the floor if your arms
                  are built like wet spaghetti — I’m watching every millimetre.”
                </p>
              </div>
            </div>

            <button
              type="button"
              className="ob-btn ob-btn-trial-clear"
              onClick={handleCompleteTrial}
            >
              ✓ DONE — 1 PUSH-UP CLEARED ▸▸
            </button>
          </section>
        )}

        {/* BEAT 5: PAYOUT & WARDROBE HOOK */}
        {beat === 'payout' && (
          <section key="payout" className="ob-card ob-card-payout">
            <div className="ob-card-header">
              <span className="ob-kicker">// TRIAL CLEARED · 1/1 REP</span>
              <span className="ob-status-pill is-crimson">VENDETTA: ACTIVE</span>
            </div>

            <div className="ob-payout-hero">
              <div className="ob-avatar-frame is-stunned">
                <MascotAvatar
                  config={avatarConfig}
                  mood="disappointed"
                  className="ob-clive-svg"
                />
              </div>
              <div className="ob-payout-ticket">
                <span className="ob-payout-delta">
                  +{ONBOARDING_REWARD_POINTS} PTS
                </span>
                <span className="ob-payout-sub">
                  EARNED — ENOUGH TO BUY CLIVE GEAR RIGHT NOW!
                </span>
              </div>
            </div>

            <div className="ob-dialogue-box is-crimson">
              <span className="ob-speaker-tag is-crimson">
                // MR. CLIVE · SPUTTERING
              </span>
              <p className="ob-dialogue-text">
                “Fluke. Pure fluke. Take your 200 pity points — you can even
                waste them messing with my wardrobe, see if I care. This
                vendetta is FOR LIFE.”
              </p>
            </div>

            <div className="ob-wardrobe-hint">
              UNLOCKABLE NOW: HOT PINK (150) · CRACKED MONOCLE (180) · TRAFFIC
              CONE (200)
            </div>

            <div className="ob-payout-actions">
              <button
                type="button"
                className="ob-btn ob-btn-crimson"
                onClick={() => handleFinish(false)}
              >
                CLAIM {ONBOARDING_REWARD_POINTS} PTS &amp; START ▸▸
              </button>
              <button
                type="button"
                className="ob-btn ob-btn-secondary"
                onClick={() => handleFinish(true)}
              >
                SIGN IN TO SAVE PROGRESS
              </button>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
