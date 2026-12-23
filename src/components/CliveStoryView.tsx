import { useEffect, useState } from 'react';
import {
  playBack,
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

interface StoryBeat {
  id: string;
  sceneLabel: string;
  timestamp: string;
  backdrop: 'hall' | 'flashback-98' | 'flashback-09' | 'flat' | 'present-close';
  speaker: 'NARRATOR' | 'MR. CLIVE';
  mood: 'smug' | 'disappointed' | 'furious';
  cliveScale: 'mid' | 'close' | 'looming';
  sfxStamp?: string;
  shake?: boolean;
  showPointHand?: boolean;
  text: string;
}

const STORY_BEATS: StoryBeat[] = [
  {
    id: 'beat-1',
    sceneLabel: 'THE SPORTS HALL',
    timestamp: 'NOV 14 · 08:41',
    backdrop: 'hall',
    speaker: 'NARRATOR',
    mood: 'smug',
    cliveScale: 'mid',
    text: 'Sideways November rain rattles the high gym windows. The radiator died in 2006. Alone on the centre circle stands Acting Head of PE — Mr. Clive — wearing polyester shorts and nursing a mug of instant coffee with four sugars.',
  },
  {
    id: 'beat-2',
    sceneLabel: 'HISTORY // 1998',
    timestamp: 'OCT 1998',
    backdrop: 'flashback-98',
    speaker: 'NARRATOR',
    mood: 'smug',
    cliveScale: 'close',
    sfxStamp: 'COUNTY TRIALS',
    text: 'His origin myth starts at eighteen: third round of county trials. Clive still tells every new class he was “inches from semi-pro.” He leaves out pulling his left hamstring nine minutes before kick-off while jogging out of the tunnel.',
  },
  {
    id: 'beat-3',
    sceneLabel: 'THE PE OFFICE // 2004',
    timestamp: 'SEP 2004',
    backdrop: 'hall',
    speaker: 'NARRATOR',
    mood: 'smug',
    cliveScale: 'mid',
    sfxStamp: 'ACTING HEAD',
    text: 'He became “Acting” Head of PE in 2004 when the real department head went on sabbatical and never came back. Over two decades later, Clive still has “ACTING” on his lanyard — and refuses to ask HR in case they notice.',
  },
  {
    id: 'beat-4',
    sceneLabel: 'THE INCIDENT // 2009',
    timestamp: 'MAR 2009',
    backdrop: 'flashback-09',
    speaker: 'NARRATOR',
    mood: 'furious',
    cliveScale: 'close',
    sfxStamp: '*RRRIP!*',
    shake: true,
    text: 'In March 2009 he attempted one “explosive clap press-up” in front of Year 11 to prove he still had it. His polo shirt AND boxers audibly split mid-air. He blamed “uneven parquet” and has demonstrated every exercise verbally from a folding chair since.',
  },
  {
    id: 'beat-5',
    sceneLabel: 'PERSONAL LIFE // FLAT 4B',
    timestamp: '2016 – PRESENT',
    backdrop: 'flat',
    speaker: 'NARRATOR',
    mood: 'disappointed',
    cliveScale: 'mid',
    sfxStamp: 'VAUXHALL ASTRA',
    text: 'He lives alone in a tidy ground-floor flat that smells faintly of Lynx Africa and instant gravy, driving a silver 2009 Vauxhall Astra while yelling at talk radio about “health and safety gone mad.” Divorced in 2016 after timing his ex-wife’s Tesco shop on a clip-on stopwatch and calling her “piss-poor on the turn.”',
  },
  {
    id: 'beat-6',
    sceneLabel: 'THE MANTELPIECE',
    timestamp: 'FLAT 4B · LIVING ROOM',
    backdrop: 'flat',
    speaker: 'NARRATOR',
    mood: 'smug',
    cliveScale: 'mid',
    sfxStamp: 'LVL 11.2',
    text: 'Above his telly sits a laminated Level 11.2 Bleep Test sheet (written in Biro over Tipp-Ex), a 1989 brick-diving badge, and a chipped “WORLD’S OKAYEST COACH” mug he bought himself at Leigh Delamere services in 2011.',
  },
  {
    id: 'beat-7',
    sceneLabel: 'TOUCHLINE RITUAL',
    timestamp: 'NOV 14 · 08:42',
    backdrop: 'present-close',
    speaker: 'MR. CLIVE',
    mood: 'smug',
    cliveScale: 'close',
    text: '“Don’t tell me it’s cold out, sunshine — everything’s gone soft since they banned proper cross-country in the rain. Look at me, shorts in three degrees.” (A 2000W fan heater runs secretly under his PE office desk on setting 3.)',
  },
  {
    id: 'beat-8',
    sceneLabel: 'THE SPORTS HALL',
    timestamp: 'TODAY · NOW',
    backdrop: 'present-close',
    speaker: 'MR. CLIVE',
    mood: 'smug',
    cliveScale: 'looming',
    showPointHand: true,
    text: '“Right. Enough of my bloody biography, champ. You’ve got twenty years of touchline brilliance watching your arse today. Clear the board properly — or it’s crusty lost-property plimsolls and laps till you puke.”',
  },
];

function SceneBackdrop({ kind }: { kind: StoryBeat['backdrop'] }) {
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
          <line x1="0" y1="138" x2="360" y2="138" stroke="#47423d" strokeWidth="2" />
          <line x1="88" y1="138" x2="28" y2="170" stroke="#36322e" strokeWidth="2" />
          <line x1="272" y1="138" x2="332" y2="170" stroke="#36322e" strokeWidth="2" />
        </>
      )}

      {kind === 'flashback-98' && (
        <>
          <polygon points="180,0 74,170 286,170" fill="#eae4d7" fillOpacity="0.06" />
          <rect x="28" y="14" width="22" height="10" fill="#8a837a" opacity="0.45" />
          <rect x="310" y="14" width="22" height="10" fill="#8a837a" opacity="0.45" />
          <line x1="39" y1="24" x2="39" y2="132" stroke="#47423d" strokeWidth="2" />
          <line x1="321" y1="24" x2="321" y2="132" stroke="#47423d" strokeWidth="2" />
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
      )}

      {kind === 'flat' && (
        <>
          {/* Lonely Flat 4B wallpaper stripes, framed certificate & telly shelf */}
          <path
            d="M40 0V170M90 0V170M140 0V170M220 0V170M270 0V170M320 0V170"
            stroke="#2a2724"
            strokeWidth="1.5"
          />
          {/* Framed Bleep Test certificate on left wall */}
          <rect x="26" y="34" width="46" height="54" stroke="#635d56" strokeWidth="2" />
          <path d="M34 50H64M34 62H58M34 74H52" stroke="#524d47" strokeWidth="2" />
          {/* Mantelpiece shelf + chipped mug silhouette on right */}
          <line x1="252" y1="98" x2="344" y2="98" stroke="#635d56" strokeWidth="3" />
          <rect x="292" y="74" width="22" height="24" stroke="#8a837a" strokeWidth="2" />
          <path d="M314 80H322V92H314" stroke="#8a837a" strokeWidth="2" />
          {/* Venetian blind window lines */}
          <path d="M264 26H332M264 36H332M264 46H332M264 56H332" stroke="#3a3632" strokeWidth="2" />
        </>
      )}

      {kind === 'present-close' && (
        <>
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
  const [typedChars, setTypedChars] = useState(0);

  const beat = STORY_BEATS[beatIdx];
  const isFinishedTyping = typedChars >= beat.text.length;
  const isLastBeat = beatIdx === STORY_BEATS.length - 1;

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
        return prev + 3;
      });
    }, 22);

    return () => window.clearInterval(id);
  }, [beat.id, beat.text]);

  const handleAdvance = () => {
    if (!isFinishedTyping) {
      setTypedChars(beat.text.length);
      return;
    }
    if (isLastBeat) return;

    const nextIdx = Math.min(STORY_BEATS.length - 1, beatIdx + 1);
    if (STORY_BEATS[nextIdx].shake) {
      playReluctantLift();
    } else {
      playStepSelect(nextIdx % 3);
    }
    setBeatIdx(nextIdx);
  };

  const handlePrev = () => {
    if (beatIdx <= 0) return;
    playBack();
    setBeatIdx((prev) => Math.max(0, prev - 1));
  };

  const handleReplay = () => {
    playEquipToggle(true);
    setBeatIdx(0);
  };

  return (
    <section className="vn-panel" aria-label="Mr. Clive story briefing">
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
            {beat.timestamp} // 0{beatIdx + 1}/0{STORY_BEATS.length}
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

        {beat.showPointHand && (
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
          {STORY_BEATS.map((b, idx) => (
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
        aria-label="Advance story"
      >
        <div className="vn-dialogue-head">
          <span
            className={`vn-speaker-plate ${
              beat.speaker === 'MR. CLIVE' ? 'is-clive' : ''
            }`}
          >
            {beat.speaker}
          </span>
          {!isLastBeat && (
            <span className="vn-continue-hint">
              {isFinishedTyping ? 'TAP FOR NEXT ▸' : 'SKIP ▸▸'}
            </span>
          )}
        </div>

        <p className="vn-dialogue-text">
          {beat.text.slice(0, typedChars)}
          {!isFinishedTyping && (
            <span className="vn-cursor" aria-hidden="true">
              ▌
            </span>
          )}
        </p>

        {/* Final Beat Handoff */}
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

      {/* Step-Through Controls */}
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
          disabled={isLastBeat}
          onClick={handleAdvance}
        >
          NEXT ›
        </button>
      </div>
    </section>
  );
}
