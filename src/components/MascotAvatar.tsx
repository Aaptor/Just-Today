import { useEffect, useState } from 'react';
import type { AvatarColor, AvatarConfig } from '../types';

export const AVATAR_COLOR_HEX: Record<
  AvatarColor,
  { hex: string; label: string; secondary: string }
> = {
  volt: { hex: '#C8FF2E', label: 'Volt', secondary: '#22E5FF' },
  cyan: { hex: '#22E5FF', label: 'Cyan', secondary: '#C8FF2E' },
  magenta: { hex: '#FF2E63', label: 'Magenta', secondary: '#FFB800' },
  solar: { hex: '#FFB800', label: 'Solar', secondary: '#FF2E63' },
  violet: { hex: '#C084FC', label: 'Violet', secondary: '#22E5FF' },
  orange: { hex: '#FF6B2B', label: 'Orange', secondary: '#C8FF2E' },
};

interface MascotAvatarProps {
  config: AvatarConfig;
  mood?: 'angry' | 'proud' | 'solemn' | 'furious' | 'disappointed';
  /** When true (and mood is 'angry'), occasionally drops into a solemn disappointed stare for a few seconds */
  idleSolemn?: boolean;
  className?: string;
}

export function MascotAvatar({
  config,
  mood = 'angry',
  idleSolemn = false,
  className = '',
}: MascotAvatarProps) {
  const [isSolemnMoment, setIsSolemnMoment] = useState(false);

  useEffect(() => {
    if (!idleSolemn || mood !== 'angry') {
      setIsSolemnMoment(false);
      return;
    }

    let waitTimer: number | null = null;
    let holdTimer: number | null = null;
    let cancelled = false;

    const scheduleNext = (initial = false) => {
      // First one happens a bit sooner (6–11s) so you notice it, then every 11–20s
      const minMs = initial ? 6000 : 11000;
      const spreadMs = initial ? 5000 : 9000;
      const delay = minMs + Math.random() * spreadMs;

      waitTimer = window.setTimeout(() => {
        if (cancelled) return;
        setIsSolemnMoment(true);
        holdTimer = window.setTimeout(() => {
          if (cancelled) return;
          setIsSolemnMoment(false);
          scheduleNext(false);
        }, 2600);
      }, delay);
    };

    scheduleNext(true);

    return () => {
      cancelled = true;
      if (waitTimer !== null) window.clearTimeout(waitTimer);
      if (holdTimer !== null) window.clearTimeout(holdTimer);
    };
  }, [idleSolemn, mood]);

  const effectiveMood = isSolemnMoment ? 'solemn' : mood;
  const palette = AVATAR_COLOR_HEX[config.color] ?? AVATAR_COLOR_HEX.volt;
  const main = palette.hex;
  const accent = palette.secondary;

  return (
    <svg
      viewBox="0 0 96 96"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      {/* ===== BACK OUTFIT LAYER (CAPE) ===== */}
      {config.outfit === 'cape' && (
        <polygon
          points="16,58 80,58 92,90 4,90"
          fill={accent}
          fillOpacity="0.28"
          stroke={accent}
          strokeWidth="3"
          strokeLinejoin="miter"
        />
      )}

      {/* ===== BACK HEADGEAR LAYER (HORNS / HALO / CROWN) ===== */}
      {config.headgear === 'horns' && (
        <>
          <polygon
            points="24,22 12,4 36,16"
            fill={accent}
            stroke={accent}
            strokeWidth="2"
            strokeLinejoin="miter"
          />
          <polygon
            points="72,22 84,4 60,16"
            fill={accent}
            stroke={accent}
            strokeWidth="2"
            strokeLinejoin="miter"
          />
        </>
      )}

      {config.headgear === 'halo' && (
        <polygon
          points="26,8 70,8 76,13 20,13"
          stroke={accent}
          strokeWidth="3.2"
          fill={accent}
          fillOpacity="0.2"
          strokeLinejoin="miter"
        />
      )}

      {config.headgear === 'crown' && (
        <polygon
          points="26,18 28,4 40,12 48,2 56,12 68,4 70,18"
          fill={accent}
          stroke="#0B0D12"
          strokeWidth="2"
          strokeLinejoin="miter"
        />
      )}

      {/* ===== CORE CHAMFERED HEAD ===== */}
      <polygon
        points="29,20 67,20 76,29 76,67 67,76 29,76 20,67 20,29"
        fill="#0B0D12"
        stroke={main}
        strokeWidth="3.5"
        strokeLinejoin="miter"
      />

      {/* ===== FRONT HEADGEAR (HEADBAND / CAP) ===== */}
      {config.headgear === 'headband' && (
        <>
          <rect x="20" y="27" width="56" height="8" fill={accent} />
          {/* Flying headband tails */}
          <polygon points="76,28 92,22 89,30 76,33" fill={accent} />
          <polygon points="76,32 90,37 86,42 76,35" fill={accent} fillOpacity="0.75" />
        </>
      )}

      {config.headgear === 'cap' && (
        <>
          <polygon
            points="22,26 28,12 68,12 74,26"
            fill={accent}
            stroke="#0B0D12"
            strokeWidth="2"
          />
          {/* Sharp flat brim jutting right */}
          <polygon points="20,23 90,23 86,29 20,29" fill={accent} />
        </>
      )}

      {/* ===== FACE (BROWS, EYES, MOUTH) ===== */}
      {effectiveMood === 'solemn' ? (
        <>
          {/* Drooped disappointed brows */}
          <path
            d="M31 41.5L44 38.5M65 41.5L52 38.5"
            stroke={main}
            strokeWidth="3.6"
            strokeLinecap="square"
          />
          {/* Heavy half-lidded solemn eyes */}
          <rect x="34.5" y="47.5" width="7.5" height="3.4" fill={main} />
          <rect x="54" y="47.5" width="7.5" height="3.4" fill={main} />
          {/* Quiet disappointed flat frown */}
          <path
            d="M39 61.5L48 59.5L57 61.5"
            stroke={main}
            strokeWidth="3.6"
            strokeLinecap="square"
            strokeLinejoin="miter"
          />
        </>
      ) : effectiveMood === 'disappointed' ? (
        <>
          {/* Flat unimpressed heavy deadpan brows */}
          <path
            d="M30 41H45M51 42.5L66 40"
            stroke={main}
            strokeWidth="3.6"
            strokeLinecap="square"
          />
          {/* Heavy upper eyelids + small judging side-eye pupils */}
          <path
            d="M32 46.5H44M52 46.5H64"
            stroke={main}
            strokeWidth="3"
            strokeLinecap="square"
          />
          <rect x="38" y="48.5" width="4.8" height="3.8" fill={main} />
          <rect x="58" y="48.5" width="4.8" height="3.8" fill={main} />
          {/* Tight unimpressed sideways grimace */}
          <path
            d="M37 61.5L58 59.5"
            stroke={main}
            strokeWidth="3.4"
            strokeLinecap="square"
          />
        </>
      ) : effectiveMood === 'furious' ? (
        <>
          {/* Steep collided rage brows */}
          <path
            d="M27 33L46 43.5M69 33L50 43.5"
            stroke={main}
            strokeWidth="5.2"
            strokeLinecap="square"
          />
          {/* Razor glaring wedge eyes */}
          <polygon points="30,42 45,46.5 34,52.5" fill={main} />
          <polygon points="66,42 51,46.5 62,52.5" fill={main} />
          {/* Wide shouting angular mouth */}
          <polygon
            points="33,56 63,56 66,62 61,69 35,69 30,62"
            fill="#FF2E63"
            stroke={main}
            strokeWidth="3"
            strokeLinejoin="miter"
          />
          {/* Clenched top teeth bar */}
          <polygon points="35,57.5 61,57.5 59,61.5 37,61.5" fill="#F4F6FA" />
        </>
      ) : (
        <>
          {effectiveMood === 'proud' ? (
            <path
              d="M31 38L44 42M65 38L52 42"
              stroke={main}
              strokeWidth="4.2"
              strokeLinecap="square"
            />
          ) : (
            <path
              d="M30 37L45 43.5M66 37L51 43.5"
              stroke={main}
              strokeWidth="4.5"
              strokeLinecap="square"
            />
          )}

          <rect x="35" y="45.5" width="6.5" height="6.5" fill={main} />
          <rect x="54.5" y="45.5" width="6.5" height="6.5" fill={main} />

          {effectiveMood === 'proud' ? (
            <path
              d="M35 58L44 63L62 57"
              stroke={main}
              strokeWidth="4.2"
              strokeLinecap="square"
              strokeLinejoin="miter"
            />
          ) : (
            <path
              d="M35 62.5L43 58L51 61L61 57"
              stroke={main}
              strokeWidth="4.2"
              strokeLinecap="square"
              strokeLinejoin="miter"
            />
          )}
        </>
      )}

      {/* ===== EYEWEAR ===== */}
      {config.eyewear === 'shades' && (
        <>
          <path d="M20 45H76" stroke="#0B0D12" strokeWidth="4" />
          <polygon points="27,42 46,42 44,53 29,53" fill="#0B0D12" stroke={accent} strokeWidth="2.5" />
          <polygon points="50,42 69,42 67,53 52,53" fill="#0B0D12" stroke={accent} strokeWidth="2.5" />
          {/* Classic pixel glare slash */}
          <path d="M31 45L35 45M54 45L58 45" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="square" />
        </>
      )}

      {config.eyewear === 'visor' && (
        <>
          <polygon
            points="21,42 75,42 72,53 24,53"
            fill={accent}
            fillOpacity="0.82"
            stroke="#0B0D12"
            strokeWidth="2"
          />
          <path
            d="M28 46H44M52 46H68"
            stroke="#FFFFFF"
            strokeWidth="2.2"
            strokeLinecap="square"
            opacity="0.8"
          />
        </>
      )}

      {config.eyewear === 'eyepatch' && (
        <>
          <path
            d="M24 28L72 56"
            stroke="#0B0D12"
            strokeWidth="4.5"
          />
          <path
            d="M24 28L72 56"
            stroke={accent}
            strokeWidth="2.2"
          />
          <polygon
            points="51,42 66,42 64,54 53,54"
            fill="#0B0D12"
            stroke={accent}
            strokeWidth="2.5"
          />
        </>
      )}

      {config.eyewear === 'scouter' && (
        <>
          <polygon
            points="49,40 73,40 70,54 49,54"
            fill={accent}
            fillOpacity="0.45"
            stroke={accent}
            strokeWidth="2.8"
          />
          <rect x="72" y="42" width="7" height="10" fill={accent} />
          <path d="M53 47H65" stroke="#FFFFFF" strokeWidth="1.8" />
        </>
      )}

      {/* ===== FRONT OUTFIT / CLOTHING LAYER ===== */}
      {config.outfit === 'hoodie' && (
        <>
          <polygon
            points="16,74 34,74 48,82 62,74 80,74 86,92 10,92"
            fill={accent}
            fillOpacity="0.32"
            stroke={accent}
            strokeWidth="3"
            strokeLinejoin="miter"
          />
          <path
            d="M41 79V90M55 79V90"
            stroke={main}
            strokeWidth="3"
            strokeLinecap="square"
          />
        </>
      )}

      {config.outfit === 'chain' && (
        <>
          <path
            d="M24 72L48 86L72 72"
            stroke="#FFB800"
            strokeWidth="4.5"
            strokeDasharray="6 4"
            strokeLinejoin="miter"
          />
          <polygon
            points="48,79 55,86 48,93 41,86"
            fill="#FFB800"
            stroke="#0B0D12"
            strokeWidth="1.8"
          />
        </>
      )}

      {config.outfit === 'scarf' && (
        <>
          <polygon
            points="18,69 78,69 75,80 21,80"
            fill={accent}
            stroke="#0B0D12"
            strokeWidth="2"
          />
          <polygon
            points="54,78 68,78 74,93 58,93"
            fill={accent}
            stroke="#0B0D12"
            strokeWidth="2"
          />
        </>
      )}

      {config.outfit === 'cape' && (
        <>
          <path d="M22 73H74" stroke={accent} strokeWidth="4" />
          <polygon points="32,70 38,73 32,76 26,73" fill={main} />
          <polygon points="64,70 70,73 64,76 58,73" fill={main} />
        </>
      )}
    </svg>
  );
}
