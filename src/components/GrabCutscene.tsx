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
  playCutsceneSting,
  playDeadpanSigh,
  playGrabYoink,
  playMascotShout,
  playPutDown,
} from '../lib/sound';
import type { AvatarConfig } from '../types';
import { AVATAR_COLOR_HEX, MascotAvatar } from './MascotAvatar';

interface GrabCutsceneProps {
  avatarConfig: AvatarConfig;
  onDone: () => void;
}

type CutscenePhase =
  | 'freeze'
  | 'lunge'
  | 'grab'
  | 'talk-1'
  | 'talk-2'
  | 'glare'
  | 'drop';

const DROP_DURATION_MS = 740;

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
        strokeWidth="4.8"
        strokeLinejoin="miter"
      />
      {/* Athletic wristband stripe */}
      <polygon
        points="36,40 54,37 62,139 44,137"
        fill={accent}
        fillOpacity="0.92"
      />
      {/* 4 sharp angular clenched fingers gripping the edge of your collar/screen */}
      <polygon
        points="58,30 124,22 144,38 136,60 66,60"
        fill="#141824"
        stroke={stroke}
        strokeWidth="4.8"
        strokeLinejoin="miter"
      />
      <polygon
        points="62,60 136,58 150,74 138,96 64,96"
        fill="#141824"
        stroke={stroke}
        strokeWidth="4.8"
        strokeLinejoin="miter"
      />
      <polygon
        points="62,96 132,96 144,110 130,128 64,128"
        fill="#141824"
        stroke={stroke}
        strokeWidth="4.8"
        strokeLinejoin="miter"
      />
      <polygon
        points="58,128 116,128 128,142 114,158 56,152"
        fill="#141824"
        stroke={stroke}
        strokeWidth="4.8"
        strokeLinejoin="miter"
      />
      {/* Hooked thumb clamping down from above */}
      <polygon
        points="50,32 88,8 116,18 106,38 62,44"
        fill="#0B0D12"
        stroke={stroke}
        strokeWidth="4.8"
        strokeLinejoin="miter"
      />
      {/* Bold knuckle highlight ticks */}
      <path
        d="M106 36V52M112 70V86M108 104V118M98 136V148"
        stroke={stroke}
        strokeWidth="3.8"
        strokeLinecap="square"
      />
      {/* Tension grip marks on fingertips */}
      <path
        d="M126 36L134 42M134 72L142 78M128 106L136 112"
        stroke={accent}
        strokeWidth="3"
        strokeLinecap="square"
      />
    </svg>
  );
}

export function GrabCutscene({ avatarConfig, onDone }: GrabCutsceneProps) {
  const script = useMemo(() => pickGrabScript(), []);
  const palette = AVATAR_COLOR_HEX[avatarConfig.color] ?? AVATAR_COLOR_HEX.volt;

  const [phase, setPhase] = useState<CutscenePhase>('freeze');
  const [impactFlash, setImpactFlash] = useState(false);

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
    setImpactFlash(false);
    setPhase('drop');
    playPutDown();
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      navigator.vibrate(24);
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
    // Act I: Dramatic record-scratch freeze interrupt (10ms timeout avoids StrictMode double-fire)
    const tSting = window.setTimeout(() => {
      playCutsceneSting();
      if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
        navigator.vibrate(14);
      }
    }, 10);

    // Act II-A: Mascot rockets out of the dark straight at camera
    const tLunge = window.setTimeout(() => {
      setPhase('lunge');
    }, 420);

    // Act II-B: SAKUGA IMPACT FRAME + TWO-HAND COLLAR YOINK!
    const tGrab = window.setTimeout(() => {
      setPhase('grab');
      setImpactFlash(true);
      playGrabYoink();
      if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
        navigator.vibrate([45, 25, 70]);
      }
    }, 700);

    const tFlashOff = window.setTimeout(() => {
      setImpactFlash(false);
    }, 790);

    // Act III-A: Beat 1 — Setup line nose-to-nose
    const tTalk1 = window.setTimeout(() => {
      setPhase('talk-1');
      playMascotShout(false);
    }, 1120);

    // Act III-B: Beat 2 — SNAP ZOOM + FURIOUS COLLAR-SHAKE PUNCHLINE!
    const tTalk2 = window.setTimeout(() => {
      setPhase('talk-2');
      playMascotShout(true);
      if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
        navigator.vibrate([25, 20, 35]);
      }
    }, 2680);

    // Act IV: Deadpan solemn silence pause before releasing you
    const tGlare = window.setTimeout(() => {
      setPhase('glare');
      playDeadpanSigh();
    }, 4680);

    // Act V: Unclamp & drop you back onto the floor
    const tDrop = window.setTimeout(() => {
      triggerDrop();
    }, 5320);

    timersRef.current = [
      tSting,
      tLunge,
      tGrab,
      tFlashOff,
      tTalk1,
      tTalk2,
      tGlare,
      tDrop,
    ];

    return () => {
      clearTimers();
    };
  }, [triggerDrop]);

  const handleTap = () => {
    // Let the grab land, then tapping advances punchline -> or drops immediately
    if (phase === 'talk-1') {
      clearTimers();
      setPhase('talk-2');
      playMascotShout(true);
      if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
        navigator.vibrate([25, 20, 35]);
      }
      const tGlare = window.setTimeout(() => {
        setPhase('glare');
        playDeadpanSigh();
      }, 2000);
      const tDrop = window.setTimeout(() => {
        triggerDrop();
      }, 2620);
      timersRef.current = [tGlare, tDrop];
      return;
    }

    if (phase === 'talk-2' || phase === 'glare') {
      triggerDrop();
    }
  };

  const mascotMood =
    phase === 'talk-2'
      ? 'furious'
      : phase === 'glare' || phase === 'drop'
        ? 'solemn'
        : 'angry';

  const showAngerVein = phase === 'grab' || phase === 'talk-1' || phase === 'talk-2';

  return (
    <div
      className={`grab-cutscene phase-${phase} ${
        impactFlash ? 'is-impact-frame' : ''
      }`}
      style={
        {
          '--mascot-main': palette.hex,
          '--mascot-accent': palette.secondary,
        } as CSSProperties
      }
      onClick={handleTap}
      role="dialog"
      aria-modal="true"
      aria-label="Mascot collar grab cutscene"
    >
      {/* Background comic halftone + dynamic anime speedlines */}
      <div className="grab-halftone" aria-hidden="true" />
      <div className="grab-speedlines" aria-hidden="true" />
      <div className="grab-vignette" aria-hidden="true" />

      {/* Sakuga 1-frame high-contrast impact flash */}
      <div className="grab-impact-flash" aria-hidden="true" />

      {/* Widescreen 2.35:1 cinema letterbox bars */}
      <div className="grab-letterbox is-top" aria-hidden="true">
        <span className="grab-cinema-rec">
          <span className="grab-rec-dot" />
          SCENE 01 // MASCOT INTERVENTION
        </span>
        <span className="grab-cinema-code">24FPS</span>
      </div>

      {/* Freeze-frame opening sting */}
      {phase === 'freeze' && (
        <div className="grab-sting-wrap">
          <span className="grab-sting-slash" aria-hidden="true" />
          <p className="grab-sting-text">{script.sting}</p>
        </div>
      )}

      {/* POV camera stage: yanked UP on grab, shaken on punchline, dropped DOWN on release */}
      <div className="grab-pov-stage">
        {/* Comic impact stamp on the exact grab frame */}
        {(phase === 'grab' || phase === 'talk-1') && (
          <span className="grab-impact-stamp" aria-hidden="true">
            {script.stamp}
          </span>
        )}

        <div className="grab-mascot-wrap">
          <div className="grab-mascot-actor">
            <MascotAvatar
              config={avatarConfig}
              mood={mascotMood}
              className="grab-mascot-svg"
            />

            {showAngerVein && (
              <svg
                viewBox="0 0 40 40"
                fill="none"
                className={`grab-anger-vein ${
                  phase === 'talk-2' ? 'is-max-rage' : ''
                }`}
                aria-hidden="true"
              >
                <path
                  d="M15 4V14H5M25 4V14H35M15 36V26H5M25 36V26H35"
                  stroke="#FF2E63"
                  strokeWidth="4.5"
                  strokeLinecap="square"
                  strokeLinejoin="miter"
                />
              </svg>
            )}

            {/* Flying fury sparks during close-up shake */}
            {phase === 'talk-2' && (
              <div className="grab-sparks" aria-hidden="true">
                <span className="grab-spark s1" />
                <span className="grab-spark s2" />
                <span className="grab-spark s3" />
                <span className="grab-spark s4" />
              </div>
            )}
          </div>
        </div>

        {/* Kinetic two-beat dialogue panel */}
        {phase === 'talk-1' && (
          <div key="beat-1" className="grab-speech-box is-setup">
            <span className="grab-speech-tag">// LISTEN UP</span>
            <p className="grab-speech-text">{script.setup}</p>
          </div>
        )}

        {phase === 'talk-2' && (
          <div key="beat-2" className="grab-speech-box is-punchline">
            <span className="grab-speech-tag is-rage">// NO EXCUSES</span>
            <p className="grab-speech-text is-loud">{script.punchline}</p>
          </div>
        )}

        {(phase === 'glare' || phase === 'drop') && (
          <div key="beat-glare" className="grab-deadpan-line">
            “{script.dropOff}”
          </div>
        )}
      </div>

      {/* Giant angular mascot hands clamping the left & right edges of your screen */}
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

      {/* Floor landing dust burst when dropped back down */}
      {phase === 'drop' && (
        <div className="grab-landing-dust" aria-hidden="true">
          <span className="dust-shard d1" />
          <span className="dust-shard d2" />
          <span className="dust-shard d3" />
          <span className="dust-shard d4" />
          <span className="dust-shard d5" />
          <span className="dust-shard d6" />
        </div>
      )}

      <div className="grab-letterbox is-bottom" aria-hidden="true">
        <span className="grab-cinema-hint">
          {phase === 'talk-1'
            ? 'TAP TO CONTINUE ▸'
            : phase === 'talk-2' || phase === 'glare'
              ? 'TAP TO BE PUT DOWN ▸▸'
              : 'JUST TODAY // ORIGINAL'}
        </span>
      </div>
    </div>
  );
}
