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
  playDeadpanSigh,
  playDisappointedNotice,
  playHeavyExhale,
  playPutDown,
  playReluctantLift,
} from '../lib/sound';
import type { AvatarConfig } from '../types';
import { CliveIllustration } from './CliveIllustration';
import { AVATAR_COLOR_HEX } from './MascotAvatar';

interface GrabCutsceneProps {
  avatarConfig: AvatarConfig;
  onDone: () => void;
}

type CutscenePhase =
  | 'notice'
  | 'approach'
  | 'lift'
  | 'judge-1'
  | 'judge-2'
  | 'sigh'
  | 'drop';

const DROP_DURATION_MS = 1020;

function GrabHand({
  side,
  stroke,
  accent,
}: {
  side: 'left' | 'right';
  stroke: string;
  accent: string;
}) {
  return (
    <svg
      viewBox="0 0 156 176"
      fill="none"
      className={`grab-hand-svg is-${side}`}
      aria-hidden="true"
    >
      {/* Heavy chamfered forearm cuff */}
      <polygon
        points="0,46 58,36 66,140 0,132"
        fill="#0B0D12"
        stroke={stroke}
        strokeWidth="4.4"
        strokeLinejoin="miter"
      />
      {/* Muted wristband stripe */}
      <polygon
        points="36,40 54,37 62,139 44,137"
        fill={accent}
        fillOpacity="0.65"
      />
      {/* Clamped fingers holding you up for inspection */}
      <polygon
        points="58,30 124,22 144,38 136,60 66,60"
        fill="#141824"
        stroke={stroke}
        strokeWidth="4.4"
        strokeLinejoin="miter"
      />
      <polygon
        points="62,60 136,58 150,74 138,96 64,96"
        fill="#141824"
        stroke={stroke}
        strokeWidth="4.4"
        strokeLinejoin="miter"
      />
      <polygon
        points="62,96 132,96 144,110 130,128 64,128"
        fill="#141824"
        stroke={stroke}
        strokeWidth="4.4"
        strokeLinejoin="miter"
      />
      <polygon
        points="58,128 116,128 128,142 114,158 56,152"
        fill="#141824"
        stroke={stroke}
        strokeWidth="4.4"
        strokeLinejoin="miter"
      />
      {/* Hooked thumb resting on top */}
      <polygon
        points="50,32 88,8 116,18 106,38 62,44"
        fill="#0B0D12"
        stroke={stroke}
        strokeWidth="4.4"
        strokeLinejoin="miter"
      />
      {/* Knuckle ticks */}
      <path
        d="M106 36V52M112 70V86M108 104V118M98 136V148"
        stroke={stroke}
        strokeWidth="3.4"
        strokeLinecap="square"
      />
    </svg>
  );
}

export function GrabCutscene({ avatarConfig, onDone }: GrabCutsceneProps) {
  const script = useMemo(() => pickGrabScript(), []);
  const palette = AVATAR_COLOR_HEX[avatarConfig.color] ?? AVATAR_COLOR_HEX.volt;

  const [phase, setPhase] = useState<CutscenePhase>('notice');

  const doneRef = useRef(false);
  const dropStartedRef = useRef(false);
  const onDoneRef = useRef(onDone);
  onDoneRef.current = onDone;
  const timersRef = useRef<number[]>([]);

  const clearTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  const triggerDrop = useCallback(() => {
    if (dropStartedRef.current || doneRef.current) return;
    dropStartedRef.current = true;
    clearTimers();
    setPhase('drop');
    playPutDown();
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      navigator.vibrate(14);
    }
    const finishId = window.setTimeout(() => {
      if (!doneRef.current) {
        doneRef.current = true;
        onDoneRef.current();
      }
    }, DROP_DURATION_MS);
    timersRef.current.push(finishId);
  }, []);

  useEffect(() => {
    // Opening cold double-take sound only — cutscene never auto-advances past beats
    const tNotice = window.setTimeout(() => {
      playDisappointedNotice();
    }, 10);

    timersRef.current = [tNotice];

    return () => {
      clearTimers();
    };
  }, []);

  const advanceCutscene = useCallback(() => {
    if (dropStartedRef.current || doneRef.current) return;

    if (phase === 'notice') {
      // Smoothly animate Clive stepping in and lifting you up, then pause on Beat 1
      clearTimers();
      setPhase('approach');

      const tLift = window.setTimeout(() => {
        setPhase('lift');
        playReluctantLift();
        if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
          navigator.vibrate(20);
        }
      }, 420);

      const tJudge1 = window.setTimeout(() => {
        setPhase('judge-1');
        playDeadpanSigh();
      }, 940);

      timersRef.current = [tLift, tJudge1];
      return;
    }

    if (phase === 'approach' || phase === 'lift') {
      // Rapid tap skips straight to Beat 1 and pauses there
      clearTimers();
      if (phase === 'approach') {
        playReluctantLift();
      }
      setPhase('judge-1');
      playDeadpanSigh();
      return;
    }

    if (phase === 'judge-1') {
      clearTimers();
      setPhase('judge-2');
      playHeavyExhale();
      return;
    }

    if (phase === 'judge-2') {
      clearTimers();
      setPhase('sigh');
      playDeadpanSigh();
      return;
    }

    if (phase === 'sigh') {
      triggerDrop();
    }
  }, [phase, triggerDrop]);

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

  const mascotMood =
    phase === 'judge-2' || phase === 'sigh' || phase === 'drop'
      ? 'disappointed'
      : 'smug';

  const showGloomLines =
    phase === 'lift' ||
    phase === 'judge-1' ||
    phase === 'judge-2' ||
    phase === 'sigh';

  return (
    <div
      className={`grab-cutscene is-disappointed-cut phase-${phase}`}
      style={
        {
          '--mascot-main': palette.hex,
          '--mascot-accent': palette.secondary,
        } as CSSProperties
      }
      onClick={advanceCutscene}
      role="dialog"
      aria-modal="true"
      aria-label="Clive disappointed inspection cutscene"
    >
      {/* Moody overcast interrogation spotlight + halftone grain */}
      <div className="grab-halftone" aria-hidden="true" />
      <div className="grab-spotlight" aria-hidden="true" />
      <div className="grab-vignette" aria-hidden="true" />

      {/* Widescreen 2.35:1 cinema letterbox bars */}
      <div className="grab-letterbox is-top" aria-hidden="true">
        <span className="grab-cinema-rec">
          <span className="grab-rec-dot is-cool" />
          SCENE 01 // CHECK-IN
        </span>
        <span className="grab-cinema-code">CLIVE.MP4</span>
      </div>

      {/* Act I: Quiet cold double-take */}
      {phase === 'notice' && (
        <div className="grab-sting-wrap">
          <p className="grab-sting-text is-quiet">{script.sting}</p>
        </div>
      )}

      {/* POV camera stage: slowly lifted into the spotlight, scanned, sighed at, gently lowered */}
      <div className="grab-pov-stage">
        {(phase === 'lift' || phase === 'judge-1') && (
          <span className="grab-impact-stamp is-gloom" aria-hidden="true">
            // {script.stamp}
          </span>
        )}

        <div className="grab-mascot-wrap">
          <div className="grab-mascot-actor is-illustrated">
            <CliveIllustration
              variant="bust"
              config={avatarConfig}
              mood={mascotMood}
              className="grab-mascot-svg"
            />

            {/* Classic anime vertical dread/disappointment gloom lines (|||) */}
            {showGloomLines && (
              <svg
                viewBox="0 0 56 64"
                fill="none"
                className={`grab-gloom-lines ${
                  phase === 'judge-2' || phase === 'sigh' ? 'is-heavy' : ''
                }`}
                aria-hidden="true"
              >
                <path
                  d="M10 6V48M22 2V58M34 10V52M46 6V42"
                  stroke="#7AA2F7"
                  strokeWidth="3.2"
                  strokeLinecap="square"
                  opacity="0.78"
                />
              </svg>
            )}

            {/* Animated weary geometric exhale puff on the verdict */}
            {(phase === 'judge-2' || phase === 'sigh') && (
              <svg
                viewBox="0 0 64 40"
                fill="none"
                className="grab-sigh-cloud"
                aria-hidden="true"
              >
                <polygon
                  points="8,24 22,12 42,10 56,18 50,30 26,32"
                  fill="rgba(180, 198, 224, 0.22)"
                  stroke="rgba(180, 198, 224, 0.72)"
                  strokeWidth="2.4"
                  strokeLinejoin="miter"
                />
                <path
                  d="M2 24H12M18 20H34"
                  stroke="rgba(180, 198, 224, 0.55)"
                  strokeWidth="2"
                  strokeLinecap="square"
                />
              </svg>
            )}
          </div>
        </div>

        {/* Dry deadpan two-beat dialogue */}
        {phase === 'judge-1' && (
          <div key="judge-1" className="grab-speech-box is-gloom-box">
            <span className="grab-speech-tag is-cool">// CLIVE</span>
            <p className="grab-speech-text is-dry">{script.setup}</p>
          </div>
        )}

        {phase === 'judge-2' && (
          <div key="judge-2" className="grab-speech-box is-verdict-box">
            <span className="grab-speech-tag is-muted-amber">
              // CLIVE
            </span>
            <p className="grab-speech-text is-dry">{script.punchline}</p>
          </div>
        )}

        {(phase === 'sigh' || phase === 'drop') && (
          <div key="beat-sigh" className="grab-deadpan-line">
            {script.dropOff}
          </div>
        )}
      </div>

      {/* Giant angular mascot hands gingerly holding you up, then setting you back down */}
      <div className="grab-hands-layer" aria-hidden="true">
        <div className="grab-hand-wrap is-left">
          <GrabHand
            side="left"
            stroke={palette.hex}
            accent={palette.secondary}
          />
        </div>
        <div className="grab-hand-wrap is-right">
          <GrabHand
            side="right"
            stroke={palette.hex}
            accent={palette.secondary}
          />
        </div>
      </div>

      {/* Subtle quiet bottom letterbox */}
      <div className="grab-letterbox is-bottom" aria-hidden="true">
        <span className="grab-cinema-hint">
          {phase === 'sigh'
            ? 'TAP TO CONTINUE ▸▸'
            : phase === 'drop'
              ? 'JUST TODAY'
              : 'TAP TO CONTINUE ▸'}
        </span>
      </div>
    </div>
  );
}
