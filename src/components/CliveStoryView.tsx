import { useEffect, useState } from 'react';
import {
  playBack,
  playDeadpanSigh,
  playEquipToggle,
  playReluctantLift,
  playStepSelect,
} from '../lib/sound';
import type { AvatarConfig } from '../types';
import { MascotAvatar } from './MascotAvatar';

interface CliveStoryViewProps {
  avatarConfig: AvatarConfig;
  onOpenDesk: () => void;
  onOpenPlaybook: () => void;
}

type StoryChoice = 'hamstring' | 'shorts';

interface StoryBeat {
  id: string;
  sceneLabel: string;
  timestamp: string;
  backdrop: 'hall' | 'flashback-98' | 'flashback-09' | 'present-close';
  speaker: 'NARRATOR' | 'MR. CLIVE';
  mood: 'smug' | 'disappointed' | 'furious';
  cliveScale: 'mid' | 'close' | 'looming';
  sfxStamp?: string;
  shake?: boolean;
  text: string;
  hasChoice?: boolean;
}

function buildBeats(choice: StoryChoice | null): StoryBeat[] {
  const responseBeat: StoryBeat =
    choice === 'hamstring'
      ? {
          id: 'beat-5-hamstring',
          sceneLabel: 'THE SPORTS HALL',
          timestamp: 'NOV 14 · 08:42',
          backdrop: 'flashback-09',
          speaker: 'MR. CLIVE',
          mood: 'furious',
          cliveScale: 'looming',
          sfxStamp: '*WHISTLE!!*',
          shake: true,
          text: 'OI!! THAT GRASS WAS WATERLOGGED, SUNSHINE!! AND THE 2009 PRESS-UP FLOOR WAS UNEVEN PARQUET! TWO LAPS OF THE ASTROTURF FOR CHEEK!!',
        }
      : {
          id: 'beat-5-shorts',
          sceneLabel: 'THE SPORTS HALL',
          timestamp: 'NOV 14 · 08:42',
          backdrop: 'present-close',
          speaker: 'MR. CLIVE',
          mood: 'disappointed',
          cliveScale: 'close',
          sfxStamp: '*SHIVER*',
          text: 'Stop staring at my legs, mate. Polyester shorts in three degrees is pure mental steel. You’re only cold because you’re standing about.',
        };

  return [
    {
      id: 'beat-1',
      sceneLabel: 'THE SPORTS HALL',
      timestamp: 'NOV 14 · 08:41',
      backdrop: 'hall',
      speaker: 'NARRATOR',
      mood: 'smug',
      cliveScale: 'mid',
      text: 'Sideways November rain rattles the high gym windows. The radiator died in 2006. Alone on the varnished centre circle stands Acting Head of PE — Mr. Clive — in shorts.',
    },
    {
      id: 'beat-2',
      sceneLabel: 'THE SPORTS HALL',
      timestamp: 'NOV 14 · 08:41',
      backdrop: 'hall',
      speaker: 'MR. CLIVE',
      mood: 'smug',
      cliveScale: 'close',
      text: '“Alright, sunshine. Eyes up here. Put the spreadsheet away. You’re staring at genuine 1998 county-trial pedigree.”',
    },
    {
      id: 'beat-3',
      sceneLabel: 'FLASHBACK // 1998',
      timestamp: 'OCT 1998 · 09:02',
      backdrop: 'flashback-98',
      speaker: 'NARRATOR',
      mood: 'smug',
      cliveScale: 'mid',
      sfxStamp: 'COUNTY TRIALS',
      text: 'He mentions 1998 every Tuesday. According to Clive, he was inches from semi-pro glory. According to the match sheet, he tweaked his hamstring jogging out for the warm-up.',
    },
    {
      id: 'beat-4',
      sceneLabel: 'FLASHBACK // 2009',
      timestamp: 'MAR 2009 · 11:15',
      backdrop: 'flashback-09',
      speaker: 'MR. CLIVE',
      mood: 'smug',
      cliveScale: 'close',
      sfxStamp: '*RRRIP!*',
      text: '“I’d demonstrate every rep myself, obviously — still got the physique of a centre-half — just resting the rotator cuff since ’09. Any questions, champ?”',
      hasChoice: true,
    },
    responseBeat,
    {
      id: 'beat-6',
      sceneLabel: 'THE SPORTS HALL',
      timestamp: 'NOV 14 · 08:43',
      backdrop: 'present-close',
      speaker: 'MR. CLIVE',
      mood: 'smug',
      cliveScale: 'looming',
      text: '“Right. Enough chatting. Whistle’s out, stopwatch is zeroed, and the lost-property plimsolls are waiting if you bottle it. Clear today’s board — or go snoop my desk if you dare.”',
    },
  ];
}

function SceneBackdrop({
  kind,
}: {
  kind: StoryBeat['backdrop'];
}) {
  return (
    <svg
      viewBox="0 0 360 170"
      fill="none"
      className="vn-backdrop-svg"
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      {kind === 'hall' && (
        <>
          {/* High sports-hall clerestory windows + November rain streaks */}
          <rect x="20" y="14" width="64" height="32" stroke="#524d47" strokeWidth="2" />
          <rect x="104" y="14" width="64" height="32" stroke="#524d47" strokeWidth="2" />
          <rect x="192" y="14" width="64" height="32" stroke="#524d47" strokeWidth="2" />
          <rect x="276" y="14" width="64" height="32" stroke="#524d47" strokeWidth="2" />
          <path
            d="M32 20L24 38M56 18L48 36M126 20L118 38M218 18L210 38M298 20L290 38M324 18L316 36"
            stroke="#787169"
            strokeWidth="1.5"
            opacity="0.55"
          />
          {/* Wall-bars silhouette on left & right */}
          <path
            d="M14 58V148M42 58V148M14 72H42M14 88H42M14 104H42M14 120H42M14 136H42"
            stroke="#3a3632"
            strokeWidth="2"
          />
          <path
            d="M318 58V148M346 58V148M318 72H346M318 88H346M318 104H346M318 120H346M318 136H346"
            stroke="#3a3632"
            strokeWidth="2"
          />
          {/* Perspective court floor lines */}
          <line x1="0" y1="138" x2="360" y2="138" stroke="#47423d" strokeWidth="2" />
          <line x1="88" y1="138" x2="28" y2="170" stroke="#36322e" strokeWidth="2" />
          <line x1="272" y1="138" x2="332" y2="170" stroke="#36322e" strokeWidth="2" />
        </>
      )}

      {kind === 'flashback-98' && (
        <>
          {/* Dramatic 1998 stadium floodlights + rain + touchline */}
          <polygon points="180,0 74,170 286,170" fill="#eae4d7" fillOpacity="0.06" />
          <rect x="28" y="14" width="22" height="10" fill="#8a837a" opacity="0.45" />
          <rect x="310" y="14" width="22" height="10" fill="#8a837a" opacity="0.45" />
          <line x1="39" y1="24" x2="39" y2="132" stroke="#47423d" strokeWidth="2" />
          <line x1="321" y1="24" x2="321" y2="132" stroke="#47423d" strokeWidth="2" />
          {/* Heavy sideways rain */}
          <path
            d="M24 44L8 76M74 26L56 64M120 30L106 58M244 26L230 56M296 36L280 70M340 44L324 78"
            stroke="#938c84"
            strokeWidth="1.6"
            opacity="0.45"
          />
          <line x1="0" y1="134" x2="360" y2="134" stroke="#851d23" strokeWidth="2" />
          <line x1="0" y1="146" x2="360" y2="146" stroke="#5e1518" strokeWidth="1.5" strokeDasharray="8 6" />
        </>
      )}

      {kind === 'flashback-09' && (
        <>
          {/* Dramatic crimson manga impact speed-lines */}
          <g stroke="#cf262e" strokeOpacity="0.45" strokeWidth="2">
            <line x1="180" y1="84" x2="0" y2="10" />
            <line x1="180" y1="84" x2="0" y2="62" />
            <line x1="180" y1="84" x2="0" y2="122" />
            <line x1="180" y1="84" x2="0" y2="168" />
            <line x1="180" y1="84" x2="360" y2="12" />
            <line x1="180" y1="84" x2="360" y2="66" />
            <line x1="180" y1="84" x2="360" y2="124" />
            <line x1="180" y1="84" x2="360" y2="168" />
            <line x1="180" y1="84" x2="84" y2="0" />
            <line x1="180" y1="84" x2="276" y2="0" />
          </g>
        </>
      )}

      {kind === 'present-close' && (
        <>
          {/* Tense close-up court grid + subtle crimson centre reticle */}
          <line x1="0" y1="85" x2="360" y2="85" stroke="#36322e" strokeWidth="1.5" strokeDasharray="6 6" />
          <line x1="180" y1="0" x2="180" y2="170" stroke="#36322e" strokeWidth="1.5" strokeDasharray="6 6" />
          <rect x="96" y="18" width="168" height="134" stroke="#5e1518" strokeWidth="2" />
        </>
      )}
    </svg>
  );
}

export function CliveStoryView({
  avatarConfig,
  onOpenDesk,
  onOpenPlaybook,
}: CliveStoryViewProps) {
  const [beatIdx, setBeatIdx] = useState(0);
  const [choice, setChoice] = useState<StoryChoice | null>(null);
  const [typedChars, setTypedChars] = useState(0);

  const beats = buildBeats(choice);
  const beat = beats[beatIdx];
  const isFinishedTyping = typedChars >= beat.text.length;
  const isLastBeat = beatIdx === beats.length - 1;
  const waitingForChoice = Boolean(beat.hasChoice && isFinishedTyping);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      setTypedChars(beat.text.length);
      return;
    }

    setTypedChars(0);
    const id = window.setInterval(() => {
      setTypedChars((prev) => {
        if (prev >= beat.text.length) {
          window.clearInterval(id);
          return prev;
        }
        return prev + 2;
      });
    }, 24);

    return () => window.clearInterval(id);
  }, [beat.id, beat.text]);

  const handleAdvance = () => {
    if (!isFinishedTyping) {
      setTypedChars(beat.text.length);
      return;
    }
    if (waitingForChoice) return;
    if (isLastBeat) return;

    playStepSelect(beatIdx % 3);
    setBeatIdx((prev) => Math.min(beats.length - 1, prev + 1));
  };

  const handlePickChoice = (picked: StoryChoice) => {
    setChoice(picked);
    if (picked === 'hamstring') {
      playReluctantLift();
      if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
        navigator.vibrate([24, 30, 32]);
      }
    } else {
      playDeadpanSigh();
    }
    setBeatIdx(4);
  };

  const handlePrev = () => {
    if (beatIdx <= 0) return;
    playBack();
    setBeatIdx((prev) => Math.max(0, prev - 1));
  };

  const handleReplay = () => {
    playEquipToggle(true);
    setChoice(null);
    setBeatIdx(0);
  };

  return (
    <section className="vn-panel" aria-label="Mr. Clive visual novel intro">
      {/* Cinematic Widescreen Pixel Stage */}
      <div
        key={beat.id}
        className={`vn-stage is-${beat.backdrop} ${beat.shake ? 'is-vn-shake' : ''}`}
        onClick={handleAdvance}
      >
        <div className="vn-letterbox-top" aria-hidden="true">
          <span className="vn-rec-tag">
            <span className="vn-rec-dot" />
            {beat.sceneLabel}
          </span>
          <span className="vn-time-tag">
            {beat.timestamp} // 0{beatIdx + 1}/0{beats.length}
          </span>
        </div>

        <SceneBackdrop kind={beat.backdrop} />

        {beat.sfxStamp && (
          <span className="vn-sfx-stamp" aria-hidden="true">
            {beat.sfxStamp}
          </span>
        )}

        <div className={`vn-actor is-${beat.cliveScale}`} aria-hidden="true">
          <MascotAvatar config={avatarConfig} mood={beat.mood} />
        </div>

        {(beat.id === 'beat-5-hamstring' || beat.id === 'beat-6') && (
          <img
            src={`${import.meta.env.BASE_URL}clive/hand-point.webp`}
            alt=""
            aria-hidden="true"
            draggable={false}
            className="real-hand-vn"
          />
        )}

        {/* Scene progress pips */}
        <div className="vn-pips" aria-hidden="true">
          {beats.map((b, idx) => (
            <span
              key={b.id}
              className={`vn-pip ${idx <= beatIdx ? 'is-lit' : ''} ${
                idx === beatIdx ? 'is-current' : ''
              }`}
            />
          ))}
        </div>
      </div>

      {/* Light-Novel Typewriter Dialogue Box */}
      <div
        className={`vn-dialogue-box ${
          beat.speaker === 'MR. CLIVE' ? 'is-clive' : 'is-narrator'
        }`}
        onClick={handleAdvance}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            handleAdvance();
          }
        }}
        aria-label="Advance story dialogue"
      >
        <div className="vn-dialogue-head">
          <span
            className={`vn-speaker-plate ${
              beat.speaker === 'MR. CLIVE' ? 'is-clive' : ''
            }`}
          >
            {beat.speaker}
          </span>
          {!waitingForChoice && !isLastBeat && (
            <span className="vn-continue-hint">
              {isFinishedTyping ? 'TAP ▸' : 'SKIP ▸▸'}
            </span>
          )}
        </div>

        <p className="vn-dialogue-text">
          {beat.text.slice(0, typedChars)}
          {!isFinishedTyping && <span className="vn-cursor" aria-hidden="true">▌</span>}
        </p>

        {/* Interactive Light-Novel Choice Branch on Beat 4 */}
        {waitingForChoice && (
          <div
            className="vn-choices"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className="vn-choice-btn is-spicy"
              onClick={() => handlePickChoice('hamstring')}
            >
              ▸ “Didn’t you pull your hamstring in the warm-up?”
            </button>
            <button
              type="button"
              className="vn-choice-btn"
              onClick={() => handlePickChoice('shorts')}
            >
              ▸ Say nothing. Stare at his shorts in 3°C sleet.
            </button>
          </div>
        )}

        {/* Final Beat Ending Handoff */}
        {isLastBeat && isFinishedTyping && (
          <div
            className="vn-end-actions"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className="vn-end-btn is-primary"
              onClick={() => {
                playStepSelect(2);
                onOpenDesk();
              }}
            >
              SNOOP CLIVE’S DESK ▸▸
            </button>
            <button
              type="button"
              className="vn-end-btn"
              onClick={() => {
                playStepSelect(1);
                onOpenPlaybook();
              }}
            >
              OPEN PLAYBOOK ▸
            </button>
          </div>
        )}
      </div>

      {/* Compact Story Playback Controls */}
      <div className="vn-controls">
        <button
          type="button"
          className="playbook-nav-btn"
          disabled={beatIdx === 0}
          onClick={handlePrev}
        >
          ‹ PREV
        </button>
        <button
          type="button"
          className="playbook-nav-btn"
          onClick={handleReplay}
        >
          ↻ REPLAY
        </button>
        <button
          type="button"
          className="playbook-nav-btn"
          disabled={isLastBeat || waitingForChoice}
          onClick={handleAdvance}
        >
          NEXT ›
        </button>
      </div>
    </section>
  );
}
