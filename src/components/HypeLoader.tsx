import { useEffect, useMemo, useState } from 'react';
import { playCountdownBeep } from '../lib/sound';
import type { AvatarConfig, WorkoutMode } from '../types';
import { MascotAvatar } from './MascotAvatar';

interface HypeLoaderProps {
  avatarConfig: AvatarConfig;
  mode?: WorkoutMode;
  onDone: () => void;
}

const HYPE_MESSAGES = [
  'CLIVE: TRY TO LOOK VAGUELY ATHLETIC.',
  'CLIVE: STARTING MY STOPWATCH. DO KEEP UP.',
  'CLIVE: OBSERVING YOUR TEMPO WITH GREAT INTEREST.',
  'CLIVE: REMINDER — I RAN A 34:12 5K IN 2014.',
  'CLIVE: GRACE, POISE, AND FULL DEPTH, PLEASE.',
  'CLIVE: LET US SEE WHAT YOU CAN MANAGE.',
];

const FAILURE_HYPE_MESSAGES = [
  'CLIVE: FAILURE MODE? AMBITIOUS FOR YOUR CALIBRE.',
  'CLIVE: TWO SETS. EMPTY THE TANK. DO TRY NOT TO FAINT.',
  'CLIVE: FOUR COMPOUNDS. ZERO FLUFF. WATCHING CLOSELY.',
  'CLIVE: SET TWO GOES UNTIL NOTHING MOVES. CHARMING.',
];

const COUNTDOWN_STEPS: (3 | 2 | 1 | 0)[] = [3, 2, 1, 0];

export function HypeLoader({
  avatarConfig,
  mode = 'standard',
  onDone,
}: HypeLoaderProps) {
  const isFailure = mode === 'failure';
  const messages = isFailure ? FAILURE_HYPE_MESSAGES : HYPE_MESSAGES;
  const startIndex = useMemo(
    () => Math.floor(Math.random() * messages.length),
    [messages]
  );
  const [phase, setPhase] = useState<number>(0);

  useEffect(() => {
    const timers: number[] = [];

    // 3 -> 2 -> 1 -> GO! synchronized audio + crosshair lock + firing beat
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
          if (
            beat.count === 0 &&
            typeof navigator !== 'undefined' &&
            'vibrate' in navigator
          ) {
            navigator.vibrate([22, 30, 15]);
          }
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
  const isFiring = currentCount === 0;
  const countLabel = isFiring ? 'GO' : `0${currentCount}`;
  const message = messages[(startIndex + phase) % messages.length];

  return (
    <div
      className={`hype-screen ${isFiring ? 'is-firing' : ''} ${
        isFailure ? 'is-failure-mode' : ''
      }`}
      role="status"
      aria-live="polite"
      onClick={onDone}
    >
      {/* Background crosshair converging & locking on */}
      <div className="hype-crosshair" aria-hidden="true">
        <span className="crosshair-axis axis-h" />
        <span className="crosshair-axis axis-v" />
        <svg className="crosshair-svg" viewBox="0 0 400 400" fill="none">
          {/* Outer locking reticle */}
          <g className="crosshair-outer">
            <polygon
              points="110,16 290,16 384,110 384,290 290,384 110,384 16,290 16,110"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeDasharray="18 14"
            />
            <path
              d="M200 6V48M200 352V394M6 200H48M352 200H394"
              stroke="currentColor"
              strokeWidth="2.5"
            />
          </g>
          {/* Inner precision ring + ticks */}
          <g className="crosshair-inner">
            <circle
              cx="200"
              cy="200"
              r="112"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeDasharray="6 8"
            />
            <path
              d="M200 72V104M200 296V328M72 200H104M296 200H328"
              stroke="currentColor"
              strokeWidth="2"
            />
            <polygon
              points="200,178 222,200 200,222 178,200"
              stroke="currentColor"
              strokeWidth="1.8"
            />
          </g>
        </svg>
        <div className="crosshair-mascot">
          <MascotAvatar config={avatarConfig} mood="angry" />
        </div>
        <span className="crosshair-shockwave" />
        <span className="crosshair-flash" />
      </div>

      <div className={`hype-frame ${isFiring ? 'is-firing' : ''}`}>
        <span className="hype-corner tl" aria-hidden="true" />
        <span className="hype-corner tr" aria-hidden="true" />
        <span className="hype-corner bl" aria-hidden="true" />
        <span className="hype-corner br" aria-hidden="true" />

        <div className="hype-content">
          <div
            key={`count-${phase}`}
            className={`hype-countdown ${isFiring ? 'is-go' : ''}`}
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
