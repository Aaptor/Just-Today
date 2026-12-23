import {
  type CSSProperties,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { pickGrabScript } from '../lib/quips';
import {
  playArcadeClash,
  playHeavyExhale,
  playPutDown,
  playVhsGlitch,
  playVhsInsert,
} from '../lib/sound';
import type { AvatarConfig } from '../types';
import { AVATAR_COLOR_HEX, MascotAvatar } from './MascotAvatar';

interface GrabCutsceneProps {
  avatarConfig: AvatarConfig;
  customTitle?: string;
  hasSharon?: boolean;
  onDone: () => void;
}

type VhsPhase = 'vhs-1998' | 'glitch-cut' | 'vs-screen' | 'verdict' | 'eject';

const EJECT_DURATION_MS = 680;

export function GrabCutscene({
  avatarConfig,
  customTitle,
  hasSharon = false,
  onDone,
}: GrabCutsceneProps) {
  const script = useMemo(() => pickGrabScript(), []);
  const palette = AVATAR_COLOR_HEX[avatarConfig.color] ?? AVATAR_COLOR_HEX.volt;
  const speakerLabel = customTitle?.trim() || 'MR. CLIVE';

  const [phase, setPhase] = useState<VhsPhase>('vhs-1998');

  const doneRef = useRef(false);
  const ejectStartedRef = useRef(false);
  const onDoneRef = useRef(onDone);
  onDoneRef.current = onDone;
  const timersRef = useRef<number[]>([]);

  const clearTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  useEffect(() => {
    const tInsert = window.setTimeout(() => {
      playVhsInsert();
    }, 30);
    timersRef.current = [tInsert];
    return () => clearTimers();
  }, []);

  const triggerEject = useCallback(() => {
    if (ejectStartedRef.current || doneRef.current) return;
    ejectStartedRef.current = true;
    clearTimers();
    setPhase('eject');
    playPutDown();
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      navigator.vibrate([16, 18, 22]);
    }
    const finishId = window.setTimeout(() => {
      if (!doneRef.current) {
        doneRef.current = true;
        onDoneRef.current();
      }
    }, EJECT_DURATION_MS);
    timersRef.current.push(finishId);
  }, []);

  const advanceCutscene = useCallback(() => {
    if (ejectStartedRef.current || doneRef.current) return;

    if (phase === 'vhs-1998') {
      playVhsGlitch();
      if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
        navigator.vibrate([22, 16, 26]);
      }
      setPhase('glitch-cut');
      return;
    }

    if (phase === 'glitch-cut') {
      playArcadeClash();
      if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
        navigator.vibrate(18);
      }
      setPhase('vs-screen');
      return;
    }

    if (phase === 'vs-screen') {
      playHeavyExhale();
      setPhase('verdict');
      return;
    }

    if (phase === 'verdict') {
      triggerEject();
    }
  }, [phase, triggerEject]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        advanceCutscene();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [advanceCutscene]);

  const cliveMood =
    phase === 'vs-screen'
      ? 'furious'
      : phase === 'verdict' || phase === 'eject'
        ? 'disappointed'
        : 'smug';

  const vhsTimecode =
    phase === 'vhs-1998'
      ? 'NOV 14 1998 // 00:00:08'
      : phase === 'glitch-cut'
        ? 'ERR: +28 YRS // TRACKING'
        : phase === 'vs-screen'
          ? 'CH-03 // BOSS INTRO'
          : phase === 'verdict'
            ? 'LIVE // PE SPORTS HALL'
            : 'EJECT ■ // KIT ON';

  return (
    <div
      className={`vhs-cutscene phase-${phase}`}
      style={
        {
          '--mascot-main': palette.hex,
          '--mascot-accent': palette.secondary,
        } as CSSProperties
      }
      onClick={advanceCutscene}
      role="dialog"
      aria-modal="true"
      aria-label="Kit On 1998 VHS Boss Intro cutscene"
    >
      {/* CRT scanlines + animated VHS tracking tear bands */}
      <div className="vhs-scanlines" aria-hidden="true" />
      <div className="vhs-tracking-bar" aria-hidden="true" />
      <div className="vhs-vignette" aria-hidden="true" />

      {/* Top VHS Camcorder OSD bar */}
      <div className="vhs-osd is-top" aria-hidden="true">
        <span className="vhs-osd-play">
          <span className="vhs-rec-dot" />
          {phase === 'vhs-1998'
            ? 'PLAY ► SP'
            : phase === 'glitch-cut'
              ? 'FFW ►► CORRUPT'
              : phase === 'eject'
                ? 'STOP ■'
                : 'LIVE ● REC'}
        </span>
        <span className="vhs-osd-time">{vhsTimecode}</span>
      </div>

      {/* ACT 1: 1998 County Trials Archive VHS Tape */}
      {phase === 'vhs-1998' && (
        <div key="vhs-1998" className="vhs-stage vhs-archive-card">
          <span className="vhs-archive-badge">
            // ARCHIVE TAPE #98 · COUNTY TRIALS
          </span>
          <h1 className="vhs-archive-title">WITNESS GREATNESS.</h1>
          <p className="vhs-archive-sub">
            “Inches from a semi-pro contract. Level 11.2 on the bleep test.
            Unmatched 1998 touchline pedigree.”
          </p>
          <span className="vhs-archive-stamp">
            PE DEPARTMENT ARCHIVE · DO NOT TAPE OVER
          </span>
        </div>
      )}

      {/* ACT 2: Tape Snaps Crimson -> Present-Day Balding Clive Gripping the CRT Frame */}
      {phase === 'glitch-cut' && (
        <div key="glitch-cut" className="vhs-stage vhs-glitch-stage">
          <span className="vhs-error-banner">
            ▲ TRACKING ERROR // FAST-FORWARD TO PRESENT DAY ▲
          </span>

          <div className="vhs-clive-hero">
            <MascotAvatar
              config={avatarConfig}
              mood={cliveMood}
              className="vhs-clive-svg"
            />
          </div>

          <div className="vhs-dialogue-box">
            <span className="vhs-dialogue-tag">// {speakerLabel}</span>
            <p className="vhs-dialogue-text">{script.setup}</p>
          </div>

          {/* Overly realistic photographic hands gripping the edges of the CRT screen */}
          <img
            src={`${import.meta.env.BASE_URL}clive/hand-grab.webp`}
            alt=""
            aria-hidden="true"
            draggable={false}
            className="vhs-edge-hand is-left"
          />
          <img
            src={`${import.meta.env.BASE_URL}clive/hand-grab.webp`}
            alt=""
            aria-hidden="true"
            draggable={false}
            className="vhs-edge-hand is-right"
          />
        </div>
      )}

      {/* ACT 3: Retro Arcade VS. Boss Showdown */}
      {phase === 'vs-screen' && (
        <div key="vs-screen" className="vhs-stage vhs-vs-stage">
          <div className="vhs-vs-fighter is-player">
            <span className="vhs-vs-role">CHALLENGER // 01</span>
            <span className="vhs-vs-name">YOU</span>
            <span className="vhs-vs-stats">
              NO NOTES FROM MUM · ZERO EXCUSES
            </span>
          </div>

          <div className="vhs-vs-divider" aria-hidden="true">
            <span className="vhs-vs-line" />
            <span className="vhs-vs-badge">VS.</span>
            <span className="vhs-vs-line" />
          </div>

          <div className="vhs-vs-fighter is-boss">
            <div className="vhs-vs-boss-head">
              <MascotAvatar
                config={avatarConfig}
                mood="furious"
                className="vhs-vs-clive-svg"
              />
            </div>
            <div className="vhs-vs-boss-copy">
              <span className="vhs-vs-role">PE BOSS // LVL 11.2 (UNVERIFIED)</span>
              <span className="vhs-vs-name">{speakerLabel}</span>
              <span className="vhs-vs-stats">
                {hasSharon
                  ? '♥ TAKEN (SHARON) · 2009 ASTRA · SHORTS IN NOV'
                  : '2009 ASTRA · 2000W HEATER · SHORTS IN NOV'}
              </span>
            </div>
          </div>

          <img
            src={`${import.meta.env.BASE_URL}clive/hand-point.webp`}
            alt=""
            aria-hidden="true"
            draggable={false}
            className="vhs-vs-point-hand"
          />
        </div>
      )}

      {/* ACT 4: Deadpan Roast Verdict */}
      {phase === 'verdict' && (
        <div key="verdict" className="vhs-stage vhs-verdict-stage">
          <span className="vhs-verdict-stamp">
            // {customTitle?.trim() || script.stamp}
          </span>
          <div className="vhs-clive-hero is-verdict">
            <MascotAvatar
              config={avatarConfig}
              mood="disappointed"
              className="vhs-clive-svg"
            />
          </div>
          <div className="vhs-dialogue-box is-crimson">
            <span className="vhs-dialogue-tag">// {speakerLabel}</span>
            <p className="vhs-dialogue-text">{script.punchline}</p>
          </div>
          <p className="vhs-dropoff-whisper">{script.dropOff}</p>
          {hasSharon && (
            <div className="vhs-sharon-offcam">
              <img
                src={`${import.meta.env.BASE_URL}clive/sharon.png`}
                alt=""
                aria-hidden="true"
                className="sharon-mini-head"
              />
              <span>
                <strong>SHARON (OFF-CAMERA):</strong> “Clive, hurry up love,
                your shepherd’s pie’s going cold!”
              </span>
            </div>
          )}
        </div>
      )}

      {/* ACT 5: Retro CRT Eject / Power-Off Flash -> Straight Into Workout */}
      {phase === 'eject' && (
        <div key="eject" className="vhs-stage vhs-eject-stage">
          <div className="vhs-crt-collapse" aria-hidden="true" />
          <span className="vhs-eject-title">KIT ON</span>
          <span className="vhs-eject-sub">// ROUND 1 · NO EXCUSES</span>
        </div>
      )}

      {/* Bottom Tap-to-Advance OSD bar */}
      <div className="vhs-osd is-bottom" aria-hidden="true">
        <span className="vhs-osd-hint">
          {phase === 'verdict'
            ? 'TAP TO START · KIT ON ▸▸'
            : phase === 'eject'
              ? 'LOADING DECK...'
              : 'TAP ANYWHERE TO CONTINUE ▸'}
        </span>
      </div>
    </div>
  );
}
