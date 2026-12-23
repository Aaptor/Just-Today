import { useEffect, useState } from 'react';
import type { AvatarColor, AvatarConfig } from '../types';

export const AVATAR_COLOR_HEX: Record<
  AvatarColor,
  { hex: string; label: string; secondary: string }
> = {
  volt: { hex: '#C8FF2E', label: 'Original Grime', secondary: '#22E5FF' },
  magenta: { hex: '#FF2E63', label: 'Hot Pink', secondary: '#FFB800' },
  bubblegum: { hex: '#FF77E9', label: 'Bubblegum', secondary: '#22E5FF' },
  slime: { hex: '#4ADE80', label: 'Bog Slime', secondary: '#FFB800' },
  solar: { hex: '#FFB800', label: 'Hi-Vis Yellow', secondary: '#FF2E63' },
  violet: { hex: '#C084FC', label: 'Soft Pastel', secondary: '#22E5FF' },
  ice: { hex: '#E2E8F0', label: 'Chalk Dust', secondary: '#FF2E63' },
  cyan: { hex: '#22E5FF', label: 'Mint Fresh', secondary: '#C8FF2E' },
  orange: { hex: '#FF6B2B', label: 'Hazard Orange', secondary: '#C8FF2E' },
  crimson: { hex: '#EF4444', label: 'Tomato Red', secondary: '#FFB800' },
};

interface MascotAvatarProps {
  config: AvatarConfig;
  mood?: 'angry' | 'proud' | 'solemn' | 'furious' | 'disappointed' | 'smug';
  /** When true (and mood is 'angry' or 'smug'), occasionally drops into a solemn disappointed stare for a few seconds */
  idleSolemn?: boolean;
  className?: string;
}

export function MascotAvatar({
  config,
  mood = 'smug',
  idleSolemn = false,
  className = '',
}: MascotAvatarProps) {
  const [isSolemnMoment, setIsSolemnMoment] = useState(false);

  useEffect(() => {
    if (!idleSolemn || (mood !== 'angry' && mood !== 'smug')) {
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

  return (
    <svg
      viewBox="0 0 96 96"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      {/* ===== BACK BODY HINDRANCE LAYER (BIN BAG SHOULDERS) ===== */}
      {config.outfit === 'trash' && (
        <polygon
          points="20,69 76,69 86,78 82,86 87,94 74,95 62,92 48,95 34,92 22,95 9,94 14,86 10,78"
          fill="#151922"
          stroke="#0B0D12"
          strokeWidth="2.4"
          strokeLinejoin="miter"
        />
      )}

      {/* ===== BACK HEADGEAR LAYER (CLOWN WIG SIDE BURSTS) ===== */}
      {config.headgear === 'clown' && (
        <>
          {/* Left giant multi-color jagged clown hair puffs */}
          <polygon
            points="24,36 7,35 3,45 10,54 23,51"
            fill="#22E5FF"
            stroke="#0B0D12"
            strokeWidth="2"
            strokeLinejoin="miter"
          />
          <polygon
            points="27,20 12,10 4,20 5,32 15,38 25,31"
            fill="#FF2E63"
            stroke="#0B0D12"
            strokeWidth="2"
            strokeLinejoin="miter"
          />
          <polygon
            points="35,20 28,9 19,12 21,22"
            fill="#22E5FF"
            stroke="#0B0D12"
            strokeWidth="2"
            strokeLinejoin="miter"
          />
          <polygon
            points="24,25 11,23 9,33 17,40 25,36"
            fill="#FFB800"
            stroke="#0B0D12"
            strokeWidth="1.8"
            strokeLinejoin="miter"
          />

          {/* Right giant multi-color jagged clown hair puffs */}
          <polygon
            points="72,36 89,35 93,45 86,54 73,51"
            fill="#FFB800"
            stroke="#0B0D12"
            strokeWidth="2"
            strokeLinejoin="miter"
          />
          <polygon
            points="69,20 84,10 92,20 91,32 81,38 71,31"
            fill="#22E5FF"
            stroke="#0B0D12"
            strokeWidth="2"
            strokeLinejoin="miter"
          />
          <polygon
            points="61,20 68,9 77,12 75,22"
            fill="#FFB800"
            stroke="#0B0D12"
            strokeWidth="2"
            strokeLinejoin="miter"
          />
          <polygon
            points="72,25 85,23 87,33 79,40 71,36"
            fill="#FF2E63"
            stroke="#0B0D12"
            strokeWidth="1.8"
            strokeLinejoin="miter"
          />
        </>
      )}

      {/* ===== CORE CHAMFERED OCTAGON HEAD ===== */}
      <polygon
        points="29,20 67,20 76,29 76,67 67,76 29,76 20,67 20,29"
        fill="#0B0D12"
        stroke={main}
        strokeWidth="3.5"
        strokeLinejoin="miter"
      />

      {/* ===== DETAILED MIDDLE-AGED HEAD SHADING, RECEDING HAIR & FACIAL STRUCTURE ===== */}
      {/* Right-cheek angular shadow plane + receding forehead bald sheen */}
      <polygon
        points="65,22 74,30 74,66 66,74 58,74 65,64 65,31"
        fill={main}
        fillOpacity="0.08"
      />
      <polygon
        points="35,23 50,23 46,27.5 32.5,27.5"
        fill={main}
        fillOpacity="0.14"
      />

      {/* Unkempt balding side-tufts at left & right temples */}
      <polygon
        points="21.5,31 26.5,33.5 23.5,36.5 26,39.5 21.5,41.5"
        fill={main}
        fillOpacity="0.58"
      />
      <polygon
        points="74.5,31 69.5,33.5 72.5,36.5 70,39.5 74.5,41.5"
        fill={main}
        fillOpacity="0.58"
      />

      {/* Desperate 3-strand comb-over sweeping across receding forehead */}
      <path
        d="M24 28.5L36 24.5L53 24.5L67 27.5"
        stroke={main}
        strokeOpacity="0.72"
        strokeWidth="1.9"
        strokeLinecap="square"
        strokeLinejoin="miter"
      />
      <path
        d="M25.5 31L39 27.5L55 27.5L64 29.5"
        stroke={main}
        strokeOpacity="0.52"
        strokeWidth="1.5"
        strokeLinecap="square"
        strokeLinejoin="miter"
      />
      <path
        d="M29 33L42 30.2L54 30.5"
        stroke={main}
        strokeOpacity="0.34"
        strokeWidth="1.2"
        strokeLinecap="square"
      />

      {/* Forehead condescension / worry creases */}
      <path
        d="M36 33.8H56M40 36.2H52"
        stroke={main}
        strokeOpacity="0.36"
        strokeWidth="1.15"
        strokeLinecap="square"
      />

      {/* Crow's feet ticks at outer eye corners */}
      <path
        d="M25.5 46L29 47.4M25 49.2L29 49M70.5 46L67 47.4M71 49.2L67 49"
        stroke={main}
        strokeOpacity="0.45"
        strokeWidth="1.2"
        strokeLinecap="square"
      />

      {/* Heavy exhausted middle-aged under-eye bags */}
      <path
        d="M30.5 52.8L36.5 55.2L43.2 53.6M52.8 53.6L59.5 55.2L65.5 52.8"
        stroke={main}
        strokeOpacity="0.62"
        strokeWidth="1.55"
        strokeLinecap="square"
        strokeLinejoin="miter"
      />
      <path
        d="M32.5 55.4L37.5 57.1L42 56M54 56L58.5 57.1L63.5 55.4"
        stroke={main}
        strokeOpacity="0.32"
        strokeWidth="1.1"
        strokeLinecap="square"
      />

      {/* Prominent angular nose bridge, bulbous tip & nostril shadow */}
      <path
        d="M47.2 44.5L45 52.6L48.8 54.6L52.6 52.6L50.8 48.2"
        stroke={main}
        strokeOpacity="0.82"
        strokeWidth="1.8"
        strokeLinecap="square"
        strokeLinejoin="miter"
      />
      <polygon
        points="47.5,46 50.2,48.5 51.6,52.2 48.8,53.6 46.2,52.2"
        fill={main}
        fillOpacity="0.14"
      />
      <path
        d="M46.4 53.2H47.6M50.2 53.2H51.4"
        stroke={main}
        strokeOpacity="0.55"
        strokeWidth="1.2"
      />

      {/* Nasolabial cheek folds */}
      <path
        d="M38.5 55.2L33.2 60.2L33.6 64.5M57.5 55.2L62.8 60.2L62.4 64.5"
        stroke={main}
        strokeOpacity="0.48"
        strokeWidth="1.45"
        strokeLinecap="square"
        strokeLinejoin="miter"
      />

      {/* Patchy 5-o'clock jaw stubble */}
      <g fill={main} fillOpacity="0.36">
        <rect x="25.5" y="61" width="1.5" height="2" />
        <rect x="28.5" y="64.5" width="1.5" height="2" />
        <rect x="31.5" y="67.5" width="1.5" height="1.8" />
        <rect x="35.5" y="69.5" width="1.6" height="1.8" />
        <rect x="39.5" y="71.2" width="1.6" height="1.8" />
        <rect x="44.5" y="72.4" width="1.6" height="1.6" />
        <rect x="50" y="72.4" width="1.6" height="1.6" />
        <rect x="55" y="71.2" width="1.6" height="1.8" />
        <rect x="59" y="69.5" width="1.6" height="1.8" />
        <rect x="63" y="67.5" width="1.5" height="1.8" />
        <rect x="66" y="64.5" width="1.5" height="2" />
        <rect x="69" y="61" width="1.5" height="2" />
        <rect x="29.5" y="61" width="1.4" height="1.6" />
        <rect x="65" y="61" width="1.4" height="1.6" />
      </g>

      {/* Slight double-chin / under-lip crease */}
      <path
        d="M41.5 67.6L48 69.2L54.5 67.6"
        stroke={main}
        strokeOpacity="0.56"
        strokeWidth="1.45"
        strokeLinecap="square"
      />
      <path
        d="M43.5 71.2L48 72.3L52.5 71.2"
        stroke={main}
        strokeOpacity="0.34"
        strokeWidth="1.2"
        strokeLinecap="square"
      />

      {/* ===== FACE (BROWS, EYES, MOUTH) ===== */}
      {effectiveMood === 'smug' ? (
        <>
          {/* One flat bored bushy brow + one high cocked patronizing eyebrow */}
          <path
            d="M29.5 41.2H44"
            stroke={main}
            strokeWidth="3.6"
            strokeLinecap="square"
          />
          <path
            d="M52 37.2L59.5 34.2L67 38.2"
            stroke={main}
            strokeWidth="3.6"
            strokeLinecap="square"
            strokeLinejoin="miter"
          />
          {/* Heavy-lidded superior eyes with sclera slit & pinpoint glint */}
          <polygon points="31.5,45.5 43.5,45.5 42.5,51.2 32.5,51.2" fill={main} fillOpacity="0.16" />
          <polygon points="52.5,44.8 64.5,44.8 63.5,51 53.5,51" fill={main} fillOpacity="0.16" />
          <path
            d="M30.8 45.4H44.2M51.8 44.6H65.2"
            stroke={main}
            strokeWidth="2.8"
            strokeLinecap="square"
          />
          <rect x="36.2" y="46.8" width="5.2" height="4.4" fill={main} />
          <rect x="55.4" y="46.2" width="5.2" height="4.8" fill={main} />
          <rect x="37" y="47.4" width="1.5" height="1.5" fill="#0B0D12" />
          <rect x="56.2" y="46.8" width="1.5" height="1.5" fill="#0B0D12" />
          {/* Insufferable one-sided upturned smirk + corner dimple */}
          <path
            d="M38.2 62L50.8 61.5L60 56.8"
            stroke={main}
            strokeWidth="3.4"
            strokeLinecap="square"
            strokeLinejoin="miter"
          />
          <path
            d="M59.5 55.2L61.8 57.6"
            stroke={main}
            strokeOpacity="0.65"
            strokeWidth="1.5"
            strokeLinecap="square"
          />
        </>
      ) : effectiveMood === 'solemn' ? (
        <>
          {/* Drooped weary middle-aged brows */}
          <path
            d="M30 42L43.8 39M66 42L52.2 39"
            stroke={main}
            strokeWidth="3.5"
            strokeLinecap="square"
          />
          {/* Heavy half-shut exhausted eyes */}
          <path
            d="M31.5 47H43.5M52.5 47H64.5"
            stroke={main}
            strokeWidth="2.4"
            strokeLinecap="square"
          />
          <rect x="34.5" y="48.2" width="7" height="3" fill={main} />
          <rect x="54.5" y="48.2" width="7" height="3" fill={main} />
          {/* Quiet disappointed flat frown */}
          <path
            d="M38.5 62.5L48 60.6L57.5 62.5"
            stroke={main}
            strokeWidth="3.3"
            strokeLinecap="square"
            strokeLinejoin="miter"
          />
        </>
      ) : effectiveMood === 'disappointed' ? (
        <>
          {/* Flat unimpressed heavy deadpan brows */}
          <path
            d="M29.5 41.2H44.5M51.5 42.6L66.5 40.4"
            stroke={main}
            strokeWidth="3.5"
            strokeLinecap="square"
          />
          {/* Heavy upper eyelids + judging side-eye pupils */}
          <polygon points="31.5,46.4 43.5,46.4 43,51.2 32,51.2" fill={main} fillOpacity="0.14" />
          <polygon points="52.5,46.4 64.5,46.4 64,51.2 53,51.2" fill={main} fillOpacity="0.14" />
          <path
            d="M31 46.4H44M52 46.4H65"
            stroke={main}
            strokeWidth="2.9"
            strokeLinecap="square"
          />
          <rect x="38" y="48" width="4.6" height="3.6" fill={main} />
          <rect x="58.2" y="48" width="4.6" height="3.6" fill={main} />
          {/* Tight unimpressed sideways grimace */}
          <path
            d="M37 62.2L57.5 60.4"
            stroke={main}
            strokeWidth="3.2"
            strokeLinecap="square"
          />
        </>
      ) : effectiveMood === 'furious' ? (
        <>
          {/* Throbbing middle-aged rage temple vein */}
          <path
            d="M64 28L66.5 30.5L69 28M64 34L66.5 31.5L69 34"
            stroke="#FF2E63"
            strokeWidth="1.6"
            strokeLinecap="square"
          />
          {/* Steep collided rage brows */}
          <path
            d="M27.5 35.5L45.5 44M68.5 35.5L50.5 44"
            stroke={main}
            strokeWidth="4.6"
            strokeLinecap="square"
          />
          {/* Razor glaring wedge eyes */}
          <polygon points="30.5,43.5 44.5,47 34,52.2" fill={main} />
          <polygon points="65.5,43.5 51.5,47 62,52.2" fill={main} />
          {/* Wide shouting angular mouth */}
          <polygon
            points="34,57.5 62,57.5 64.5,62.5 60,67.5 36,67.5 31.5,62.5"
            fill="#FF2E63"
            stroke={main}
            strokeWidth="2.6"
            strokeLinejoin="miter"
          />
          {/* Clenched top teeth bar */}
          <polygon points="36,58.8 60,58.8 58.5,62 37.5,62" fill="#F4F6FA" />
        </>
      ) : (
        <>
          {effectiveMood === 'proud' ? (
            <path
              d="M30.5 38.5L44 42M65.5 38.5L52 42"
              stroke={main}
              strokeWidth="4"
              strokeLinecap="square"
            />
          ) : (
            <path
              d="M29.5 38L44.5 43.8M66.5 38L51.5 43.8"
              stroke={main}
              strokeWidth="4.2"
              strokeLinecap="square"
            />
          )}

          <path
            d="M31.5 45.2H43.5M52.5 45.2H64.5"
            stroke={main}
            strokeWidth="2.2"
            strokeLinecap="square"
          />
          <rect x="35.2" y="46.2" width="5.8" height="5.4" fill={main} />
          <rect x="55" y="46.2" width="5.8" height="5.4" fill={main} />

          {effectiveMood === 'proud' ? (
            <path
              d="M35.5 59.5L44.5 63.8L61.5 58"
              stroke={main}
              strokeWidth="3.8"
              strokeLinecap="square"
              strokeLinejoin="miter"
            />
          ) : (
            <path
              d="M35.5 63L43.5 59.2L51.5 62L60.5 58.5"
              stroke={main}
              strokeWidth="3.8"
              strokeLinecap="square"
              strokeLinejoin="miter"
            />
          )}
        </>
      )}

      {/* ===== FRONT HEADGEAR HINDRANCES ===== */}
      {config.headgear === 'cone' && (
        <g transform="rotate(10 48 21)">
          {/* Dark jammed rim shadow */}
          <polygon points="21,24 75,24 73,26.5 23,26.5" fill="#0B0D12" />
          {/* Wide bright orange base flange */}
          <polygon
            points="20,24 76,24 73,19 23,19"
            fill="#FF6B2B"
            stroke="#0B0D12"
            strokeWidth="2"
            strokeLinejoin="miter"
          />
          {/* Cone body */}
          <polygon
            points="30,19 43,2 53,2 66,19"
            fill="#FF6B2B"
            stroke="#0B0D12"
            strokeWidth="2"
            strokeLinejoin="miter"
          />
          {/* Right-side shadow bevel */}
          <polygon
            points="50,2 53,2 66,19 57,19"
            fill="#D94B14"
            opacity="0.45"
          />
          {/* Crisp white reflective stripes */}
          <polygon points="39.8,6 56.2,6 58.8,9.5 37.2,9.5" fill="#F4F6FA" />
          <polygon points="34.9,12.5 61.1,12.5 63.8,16 32.2,16" fill="#F4F6FA" />
          {/* Re-stroke cone edges cleanly over stripes */}
          <polygon
            points="30,19 43,2 53,2 66,19"
            fill="none"
            stroke="#0B0D12"
            strokeWidth="2"
            strokeLinejoin="miter"
          />
        </g>
      )}

      {config.headgear === 'dunce' && (
        <g transform="rotate(-5 48 22)">
          {/* Tall pale paper dunce cone */}
          <polygon
            points="27,23 48,1 69,23 58,25 38,25"
            fill="#F3EFE0"
            stroke="#0B0D12"
            strokeWidth="2.2"
            strokeLinejoin="miter"
          />
          {/* Paper fold shadow on right facet */}
          <polygon
            points="48,1 69,23 58,25 52,24.5"
            fill="#DCD4BC"
          />
          {/* Crisp outer contour re-stroke */}
          <polygon
            points="27,23 48,1 69,23 58,25 38,25"
            fill="none"
            stroke="#0B0D12"
            strokeWidth="2.2"
            strokeLinejoin="miter"
          />
          {/* Bold geometric "D" drawn cleanly on the front */}
          <path
            d="M43.5 12.5H49.5L53 15V19L49.5 21.5H43.5Z"
            fill="none"
            stroke="#181B24"
            strokeWidth="2.6"
            strokeLinejoin="miter"
          />
        </g>
      )}

      {config.headgear === 'sock' && (
        <>
          {/* 2 wavy green/yellow stink squiggles floating above */}
          <path
            d="M43 12L40 9L45 6L42 2"
            stroke="#A3E635"
            strokeWidth="2.2"
            strokeLinecap="square"
            strokeLinejoin="miter"
          />
          <path
            d="M59 13L62 9.5L57 6.5L60 2.5"
            stroke="#FACC15"
            strokeWidth="2.2"
            strokeLinecap="square"
            strokeLinejoin="miter"
          />
          {/* Limp soggy gym sock draped over Clive's upper-right head */}
          <polygon
            points="29,15 53,13 74,17 82,29 79,43 68,42 69,30 60,23 30,22"
            fill="#D4D8E0"
            stroke="#0B0D12"
            strokeWidth="2"
            strokeLinejoin="miter"
          />
          {/* Dark cuff opening on the left */}
          <polygon
            points="27,15.5 31,15 32,22 28,21.5"
            fill="#334155"
            stroke="#0B0D12"
            strokeWidth="1.5"
          />
          {/* Classic gym sock red stripes across the cuff */}
          <polygon points="35,14.5 38.5,14.2 39.2,22.2 35.7,22.1" fill="#FF2E63" />
          <polygon points="41.5,14 45,13.7 45.7,22.4 42.2,22.3" fill="#FF2E63" />
          {/* Darker grey heel & soggy toe patches */}
          <polygon points="63,16 74,18.5 71,26 62,23" fill="#94A3B8" />
          <polygon points="68.5,36 80.5,36.5 79,43 68,42" fill="#94A3B8" />
          {/* Re-stroke sock silhouette */}
          <polygon
            points="29,15 53,13 74,17 82,29 79,43 68,42 69,30 60,23 30,22"
            fill="none"
            stroke="#0B0D12"
            strokeWidth="2"
            strokeLinejoin="miter"
          />
          {/* Tiny soggy drip falling off the toe */}
          <polygon points="74,45 76.2,49 74,51 71.8,49" fill="#A3E635" />
        </>
      )}

      {config.headgear === 'anvil' && (
        <>
          {/* Top beveled iron surface */}
          <polygon
            points="21,3 75,3 79,7 17,7"
            fill="#475569"
            stroke="#0B0D12"
            strokeWidth="2"
            strokeLinejoin="miter"
          />
          {/* Massive heavy dark-steel 100KG block crushing down flat on skull */}
          <polygon
            points="17,7 79,7 81,23 15,23"
            fill="#262D3B"
            stroke="#0B0D12"
            strokeWidth="2.2"
            strokeLinejoin="miter"
          />
          {/* Steel highlight + corner rivets */}
          <path d="M21 9.5H34" stroke="#94A3B8" strokeWidth="1.5" strokeLinecap="square" />
          <rect x="19.5" y="10" width="2.4" height="2.4" fill="#64748B" />
          <rect x="74.1" y="10" width="2.4" height="2.4" fill="#64748B" />
          <rect x="19" y="18.2" width="2.4" height="2.4" fill="#64748B" />
          <rect x="74.6" y="18.2" width="2.4" height="2.4" fill="#64748B" />
          {/* Bold stenciled 100KG label */}
          <text
            x="48"
            y="18.3"
            textAnchor="middle"
            fill="#F4F6FA"
            fontSize="9.5"
            fontWeight="900"
            fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
            letterSpacing="0.6"
          >
            100KG
          </text>
          {/* Tiny pressure stress lines from the crushing weight */}
          <path
            d="M11 23.5L16 25.5M10.5 28L15.5 28M85 23.5L80 25.5M85.5 28L80.5 28"
            stroke="#FFB800"
            strokeWidth="1.8"
            strokeLinecap="square"
          />
          <path
            d="M34 23L36 26.5M62 23L60 26.5"
            stroke={main}
            strokeWidth="1.8"
            strokeLinecap="square"
          />
        </>
      )}

      {config.headgear === 'clown' && (
        <>
          {/* Front temple puffs wrapping Clive's upper corners */}
          <polygon
            points="17,27 25,19 32,23 26,31 18,32"
            fill="#FF2E63"
            stroke="#0B0D12"
            strokeWidth="1.8"
            strokeLinejoin="miter"
          />
          <polygon
            points="21,33 27,29 25,37 18,38"
            fill="#FFB800"
            stroke="#0B0D12"
            strokeWidth="1.6"
            strokeLinejoin="miter"
          />
          <polygon
            points="79,27 71,19 64,23 70,31 78,32"
            fill="#22E5FF"
            stroke="#0B0D12"
            strokeWidth="1.8"
            strokeLinejoin="miter"
          />
          <polygon
            points="75,33 69,29 71,37 78,38"
            fill="#FFB800"
            stroke="#0B0D12"
            strokeWidth="1.6"
            strokeLinejoin="miter"
          />
        </>
      )}

      {config.headgear === 'propeller' && (
        <>
          {/* Multi-panel kid's propeller beanie */}
          <polygon
            points="24,25 32,12 64,12 72,25"
            fill="#22E5FF"
            stroke="#0B0D12"
            strokeWidth="2.2"
            strokeLinejoin="miter"
          />
          <polygon points="36,12 60,12 56,25 40,25" fill="#FF2E63" />
          <polygon points="24,22 72,22 75,27 21,27" fill="#FFB800" stroke="#0B0D12" strokeWidth="1.8" />
          {/* Propeller post + angled spinning blades */}
          <rect x="46.5" y="6" width="3" height="7" fill="#E2E8F0" stroke="#0B0D12" strokeWidth="1.2" />
          <polygon points="32,5 48,7.5 34,10" fill="#FFB800" stroke="#0B0D12" strokeWidth="1.4" />
          <polygon points="64,5 48,7.5 62,10" fill="#C8FF2E" stroke="#0B0D12" strokeWidth="1.4" />
          <circle cx="48" cy="7.5" r="2.2" fill="#FF2E63" stroke="#0B0D12" strokeWidth="1.2" />
        </>
      )}

      {config.headgear === 'banana' && (
        <>
          {/* Splayed cartoon banana peel slapped on Clive's skull */}
          <polygon
            points="44,8 52,8 54,14 42,14"
            fill="#78350F"
            stroke="#0B0D12"
            strokeWidth="1.8"
          />
          <polygon
            points="43,13 53,13 76,24 68,31 50,21 28,31 20,24"
            fill="#FACC15"
            stroke="#0B0D12"
            strokeWidth="2.2"
            strokeLinejoin="miter"
          />
          <polygon
            points="45,14 51,14 58,31 48,34 39,30"
            fill="#FEF08A"
            stroke="#0B0D12"
            strokeWidth="2"
            strokeLinejoin="miter"
          />
          <path d="M26 24L33 21M70 24L63 21" stroke="#A16207" strokeWidth="1.6" />
        </>
      )}

      {config.headgear === 'bucket' && (
        <>
          {/* Upside-down galvanized janitor mop bucket */}
          <polygon
            points="22,28 28,5 68,5 74,28"
            fill="#94A3B8"
            stroke="#0B0D12"
            strokeWidth="2.4"
            strokeLinejoin="miter"
          />
          <polygon points="31,7 37,7 34,26 28,26" fill="#CBD5E1" opacity="0.7" />
          <polygon points="19,25 77,25 76,30 20,30" fill="#64748B" stroke="#0B0D12" strokeWidth="2" />
          {/* Wire handle dangling crookedly */}
          <path
            d="M23 26L15 36L24 44"
            stroke="#CBD5E1"
            strokeWidth="2.2"
            strokeLinejoin="miter"
          />
          {/* Water drips */}
          <polygon points="69,32 72,38 66,38" fill="#38BDF8" />
          <polygon points="28,32 30,36 26,36" fill="#38BDF8" />
        </>
      )}

      {config.headgear === 'pigeon' && (
        <>
          {/* Twigs nest */}
          <path
            d="M28 21L68 21M32 19L64 23M34 23L62 18"
            stroke="#92400E"
            strokeWidth="2.6"
            strokeLinecap="square"
          />
          {/* Plump geometric grey city pigeon sitting proudly on Clive's head */}
          <polygon
            points="34,19 42,9 58,11 66,19 60,22 36,22"
            fill="#94A3B8"
            stroke="#0B0D12"
            strokeWidth="2"
            strokeLinejoin="miter"
          />
          {/* Iridescent green neck stripe */}
          <polygon points="37,11 45,11 46,16 36,16" fill="#22C55E" opacity="0.75" />
          {/* Pigeon head + angry orange eye + beak */}
          <polygon
            points="34,4 44,4 46,12 34,12"
            fill="#64748B"
            stroke="#0B0D12"
            strokeWidth="1.8"
          />
          <polygon points="34,7 28,9 34,11" fill="#FFB800" stroke="#0B0D12" strokeWidth="1.4" />
          <rect x="37" y="6.5" width="2.5" height="2.5" fill="#F97316" />
          {/* Wing detail */}
          <polygon points="46,14 60,15 58,20 45,19" fill="#475569" />
        </>
      )}

      {config.headgear === 'crown-cardboard' && (
        <>
          {/* Wonky fast-food paper crown */}
          <g transform="rotate(6 48 16)">
            <polygon
              points="28,23 26,8 38,15 48,5 58,15 70,8 68,23"
              fill="#F59E0B"
              stroke="#0B0D12"
              strokeWidth="2.2"
              strokeLinejoin="miter"
            />
            <polygon points="30,20 66,20 66,23 30,23" fill="#B45309" />
            {/* Piece of tape holding the front together */}
            <rect
              x="44"
              y="12"
              width="9"
              height="5"
              fill="#E2E8F0"
              opacity="0.78"
              stroke="#0B0D12"
              strokeWidth="1.2"
            />
          </g>
        </>
      )}

      {/* ===== FACE ANNOYANCES ===== */}
      {config.eyewear === 'googly' && (
        <>
          {/* Oversized lopsided left googly eye (pupil looking up-left) */}
          <circle
            cx="37.5"
            cy="47.5"
            r="7.8"
            fill="#FFFFFF"
            stroke="#0B0D12"
            strokeWidth="2.4"
          />
          <circle
            cx="37.5"
            cy="47.5"
            r="6.2"
            fill="none"
            stroke="#CBD5E1"
            strokeWidth="1"
          />
          <circle cx="34.4" cy="44.5" r="3.1" fill="#0B0D12" />
          <circle cx="33.4" cy="43.5" r="0.9" fill="#FFFFFF" />

          {/* Slightly smaller off-kilter right googly eye (pupil looking down-right) */}
          <circle
            cx="58.5"
            cy="49.2"
            r="6.6"
            fill="#FFFFFF"
            stroke="#0B0D12"
            strokeWidth="2.4"
          />
          <circle
            cx="58.5"
            cy="49.2"
            r="5.1"
            fill="none"
            stroke="#CBD5E1"
            strokeWidth="1"
          />
          <circle cx="61.2" cy="51.6" r="2.7" fill="#0B0D12" />
          <circle cx="60.3" cy="50.7" r="0.8" fill="#FFFFFF" />
        </>
      )}

      {config.eyewear === 'tape' && (
        <>
          {/* Back crisscrossed silver duct-tape strip with torn edges */}
          <polygon
            points="31,52.5 66,62.5 64,65 65.5,67.5 64,70 29,60 31,57.5 29.5,55"
            fill="#94A3B8"
            stroke="#0B0D12"
            strokeWidth="1.8"
            strokeLinejoin="miter"
          />
          <path
            d="M33 56.5L62 65.5"
            stroke="#CBD5E1"
            strokeWidth="1.6"
            opacity="0.75"
          />
          {/* Front crisscrossed silver duct-tape strip with torn edges */}
          <polygon
            points="29.5,62.5 64.5,52.5 66,55 64.5,57.5 66,60 31,70 29.5,67.5 31,65"
            fill="#CBD5E1"
            stroke="#0B0D12"
            strokeWidth="1.8"
            strokeLinejoin="miter"
          />
          <path
            d="M33.5 66L62.5 57"
            stroke="#F1F5F9"
            strokeWidth="1.8"
            opacity="0.85"
          />
          <path
            d="M45 60L51 63"
            stroke="#64748B"
            strokeWidth="1.2"
          />
        </>
      )}

      {config.eyewear === 'clown-nose' && (
        <>
          {/* Big shiny bright-red squeaky clown nose dead-center */}
          <circle
            cx="48"
            cy="54"
            r="7.2"
            fill="#FF2E63"
            stroke="#0B0D12"
            strokeWidth="2.2"
          />
          <path
            d="M52.5 49.5A5.5 5.5 0 0 1 44.5 59.5"
            stroke="#BE123C"
            strokeWidth="2.2"
            strokeLinecap="round"
            opacity="0.65"
          />
          <circle cx="45.3" cy="51.2" r="2.1" fill="#FFFFFF" />
          <circle cx="48.4" cy="49.7" r="0.9" fill="#FFFFFF" opacity="0.85" />
        </>
      )}

      {config.eyewear === 'blindfold' && (
        <>
          {/* Elastic sleep mask strap */}
          <rect
            x="19"
            y="45.5"
            width="58"
            height="4.5"
            fill="#BE185D"
            stroke="#0B0D12"
            strokeWidth="1.6"
          />
          {/* Padded pastel pink/violet contoured sleep mask */}
          <path
            d="M24 42L34 39.5H62L72 42L74 48L70 55L56 55.5L48 51.5L40 55.5L26 55L22 48Z"
            fill="#F472B6"
            stroke="#0B0D12"
            strokeWidth="2.2"
            strokeLinejoin="miter"
          />
          {/* Inner pastel piping trim */}
          <path
            d="M26.5 43.5L35 41.8H61L69.5 43.5L71 48L68 53L56 53.3L48 49.3L40 53.3L28 53L25 48Z"
            stroke="#FBCFE8"
            strokeWidth="1.4"
            opacity="0.85"
          />
          {/* Sharp Z z marks */}
          <path
            d="M33.5 44.5H40.5L33.5 50.5H40.5"
            stroke="#FFFFFF"
            strokeWidth="2.1"
            strokeLinecap="square"
            strokeLinejoin="miter"
          />
          <path
            d="M55.5 46H61L55.5 50.5H61"
            stroke="#FFFFFF"
            strokeWidth="1.9"
            strokeLinecap="square"
            strokeLinejoin="miter"
          />
          <path
            d="M64.5 43.5H68L64.5 46.5H68"
            stroke="#FDE047"
            strokeWidth="1.4"
            strokeLinecap="square"
            strokeLinejoin="miter"
          />
        </>
      )}

      {config.eyewear === 'monocle' && (
        <>
          {/* Pompous gold monocle with jagged crack over right eye + dangling chain */}
          <circle
            cx="58"
            cy="48.5"
            r="8.5"
            fill="rgba(226, 232, 240, 0.16)"
            stroke="#FFB800"
            strokeWidth="2.6"
          />
          {/* Jagged glass crack */}
          <path
            d="M54 42L58 48L55 52L61 55"
            stroke="#FFFFFF"
            strokeWidth="1.5"
            strokeLinecap="square"
          />
          {/* Gold monocle chain draping down cheek */}
          <path
            d="M66.5 50L72 60L70 73"
            stroke="#FFB800"
            strokeWidth="1.8"
            strokeDasharray="3 2"
          />
        </>
      )}

      {config.eyewear === 'pacifier' && (
        <>
          {/* Pastel blue baby pacifier plugged over Clive's mouth */}
          <polygon
            points="37,56 59,56 62,62 59,68 37,68 34,62"
            fill="#7DD3FC"
            stroke="#0B0D12"
            strokeWidth="2.2"
            strokeLinejoin="miter"
          />
          <circle
            cx="48"
            cy="62"
            r="4.2"
            fill="#0284C7"
            stroke="#0B0D12"
            strokeWidth="1.8"
          />
          {/* Pull ring */}
          <polygon
            points="43,66 53,66 55,73 41,73"
            fill="none"
            stroke="#38BDF8"
            strokeWidth="2.6"
            strokeLinejoin="miter"
          />
        </>
      )}

      {config.eyewear === 'snorkel' && (
        <>
          {/* Crooked orange snorkel tube sticking up the right side */}
          <polygon
            points="73,18 81,18 81,64 62,64 62,58 73,58"
            fill="#FF6B2B"
            stroke="#0B0D12"
            strokeWidth="2.2"
            strokeLinejoin="miter"
          />
          <rect x="73" y="18" width="8" height="5" fill="#FACC15" stroke="#0B0D12" strokeWidth="1.6" />
          {/* Oversized cyan diving goggles */}
          <polygon
            points="23,41 73,41 72,56 52,56 48,51 44,56 24,56"
            fill="rgba(34, 229, 255, 0.34)"
            stroke="#22E5FF"
            strokeWidth="2.8"
            strokeLinejoin="miter"
          />
          <path d="M29 45L38 45M56 45L65 45" stroke="#FFFFFF" strokeWidth="2" opacity="0.7" />
        </>
      )}

      {config.eyewear === 'sticky-note' && (
        <>
          {/* Bright yellow square Post-It slapped crookedly over Clive's right eye */}
          <g transform="rotate(8 58 48)">
            <polygon
              points="46,37 72,37 72,58 66,62 46,62"
              fill="#FDE047"
              stroke="#0B0D12"
              strokeWidth="2"
              strokeLinejoin="miter"
            />
            <polygon points="66,58 72,58 66,62" fill="#CA8A04" />
            <text
              x="58"
              y="53"
              textAnchor="middle"
              fill="#111318"
              fontSize="10"
              fontWeight="900"
              fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
            >
              NO
            </text>
          </g>
        </>
      )}

      {/* ===== BODY HINDRANCES ===== */}
      {config.outfit === 'bib' && (
        <>
          {/* Neck strings + side bow */}
          <path
            d="M23 71L33 76M73 71L63 76"
            stroke="#FBCFE8"
            strokeWidth="3"
            strokeLinecap="square"
          />
          <polygon
            points="72,71 80,67 80,75"
            fill="#F472B6"
            stroke="#0B0D12"
            strokeWidth="1.5"
            strokeLinejoin="miter"
          />
          {/* Scalloped angular pastel-pink baby bib */}
          <polygon
            points="32,74 41,78 55,78 64,74 70,79 68,89 62,93 55,91 48,94 41,91 34,93 28,89 26,79"
            fill="#F9A8D4"
            stroke="#0B0D12"
            strokeWidth="2"
            strokeLinejoin="miter"
          />
          {/* Trim stitch */}
          <path
            d="M31 87L35 90L41 88.5L48 91L55 88.5L61 90L65 87"
            stroke="#FDF2F8"
            strokeWidth="1.6"
          />
          {/* Tiny yellow diamond duck emblem */}
          <polygon
            points="48,79.5 53.5,84.5 48,89.5 42.5,84.5"
            fill="#FACC15"
            stroke="#0B0D12"
            strokeWidth="1.6"
            strokeLinejoin="miter"
          />
          <polygon points="53,83.5 56.8,84.5 53,85.8" fill="#FF6B2B" />
          <circle cx="49.5" cy="83.5" r="0.9" fill="#0B0D12" />
        </>
      )}

      {config.outfit === 'shackle' && (
        <>
          {/* Heavy riveted iron neck collar */}
          <polygon
            points="24,72 72,72 69,79 27,79"
            fill="#475569"
            stroke="#0B0D12"
            strokeWidth="2.2"
            strokeLinejoin="miter"
          />
          <rect x="30" y="74.2" width="2.6" height="2.6" fill="#94A3B8" />
          <rect x="46.7" y="74.2" width="2.6" height="2.6" fill="#94A3B8" />
          <rect x="63.4" y="74.2" width="2.6" height="2.6" fill="#94A3B8" />

          {/* Thick steel chain links dangling to the side */}
          <polygon
            points="48,79 54,79 55,84 49,84"
            fill="none"
            stroke="#0B0D12"
            strokeWidth="4"
          />
          <polygon
            points="48,79 54,79 55,84 49,84"
            fill="none"
            stroke="#CBD5E1"
            strokeWidth="2"
          />
          <polygon
            points="54,82 61,82 61,87 54,87"
            fill="none"
            stroke="#0B0D12"
            strokeWidth="4"
          />
          <polygon
            points="54,82 61,82 61,87 54,87"
            fill="none"
            stroke="#94A3B8"
            strokeWidth="2"
          />
          <polygon
            points="61,81 70,81 70,86 61,86"
            fill="none"
            stroke="#0B0D12"
            strokeWidth="4"
          />
          <polygon
            points="61,81 70,81 70,86 61,86"
            fill="none"
            stroke="#CBD5E1"
            strokeWidth="2"
          />

          {/* Spiked heavy iron ball */}
          <polygon points="78,75 80,70 82,75" fill="#64748B" stroke="#0B0D12" strokeWidth="1.4" />
          <polygon points="78,91 80,95 82,91" fill="#64748B" stroke="#0B0D12" strokeWidth="1.4" />
          <polygon points="88,81 93,83 88,85" fill="#64748B" stroke="#0B0D12" strokeWidth="1.4" />
          <polygon points="85,77 90,74 87,80" fill="#64748B" stroke="#0B0D12" strokeWidth="1.4" />
          <polygon points="87,86 90,91 84,89" fill="#64748B" stroke="#0B0D12" strokeWidth="1.4" />
          <polygon points="73,87 70,91 76,90" fill="#64748B" stroke="#0B0D12" strokeWidth="1.4" />
          <polygon
            points="76,75 84,75 88,79 88,87 84,91 76,91 72,87 72,79"
            fill="#1E293B"
            stroke="#0B0D12"
            strokeWidth="2"
            strokeLinejoin="miter"
          />
          <path
            d="M75 79L78.5 77.5"
            stroke="#94A3B8"
            strokeWidth="2"
            strokeLinecap="square"
          />
        </>
      )}

      {config.outfit === 'sign' && (
        <>
          {/* Two neck strings */}
          <path
            d="M32 72L30 79M64 72L66 79"
            stroke="#E2E8F0"
            strokeWidth="2"
            strokeLinecap="square"
          />
          {/* Tan/kraft cardboard humiliation placard */}
          <polygon
            points="18,77 78,76 76,94 19,93"
            fill="#D4A373"
            stroke="#0B0D12"
            strokeWidth="2.2"
            strokeLinejoin="miter"
          />
          <path d="M20 78.6L76 77.8" stroke="#E9C8A6" strokeWidth="1.4" />
          <path d="M21 91.5L74.5 92.2" stroke="#B07D4F" strokeWidth="1.4" />
          {/* Punched string holes */}
          <circle cx="30" cy="79.2" r="1.3" fill="#0B0D12" />
          <circle cx="66" cy="78.8" r="1.3" fill="#0B0D12" />
          {/* Bold WRONG marker text */}
          <text
            x="48"
            y="89"
            textAnchor="middle"
            fill="#111318"
            fontSize="11.2"
            fontWeight="900"
            fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
            letterSpacing="0.8"
          >
            WRONG
          </text>
          <path d="M27 91L69 91" stroke="#DC2626" strokeWidth="1.5" />
        </>
      )}

      {config.outfit === 'trash' && (
        <>
          {/* Crinkled glossy dark bin-bag poncho front */}
          <polygon
            points="22,74 74,74 82,82 85,94 64,93 48,95 32,93 11,94 14,82"
            fill="#1E2430"
            stroke="#0B0D12"
            strokeWidth="2.2"
            strokeLinejoin="miter"
          />
          {/* Sharp angular plastic folds & specular glints */}
          <polygon points="18,82 28,78 24,89 16,91" fill="#475569" opacity="0.6" />
          <polygon points="68,78 77,81 74,89 65,86" fill="#64748B" opacity="0.55" />
          <path
            d="M35 78L42 86L37 93M59 78L54 87L60 93"
            stroke="#0B0D12"
            strokeWidth="2"
            strokeLinejoin="miter"
          />
          <path
            d="M23 81L26 85M71 80L74 85"
            stroke="#CBD5E1"
            strokeWidth="1.4"
            strokeLinecap="square"
            opacity="0.65"
          />
          {/* Red drawstring collar & dangling ties */}
          <path
            d="M23 75.5L36 77.5L48 76.5L60 77.5L73 75.5"
            stroke="#FF2E63"
            strokeWidth="3.2"
            strokeLinejoin="miter"
          />
          <rect
            x="51.5"
            y="75"
            width="5"
            height="4.5"
            fill="#FF2E63"
            stroke="#0B0D12"
            strokeWidth="1.2"
          />
          <path
            d="M53 79L49 86L51 88M55 79L60 85L58 88"
            stroke="#FF2E63"
            strokeWidth="2.2"
            strokeLinecap="square"
            strokeLinejoin="miter"
          />
        </>
      )}
      {config.outfit === 'floaties' && (
        <>
          {/* Puffy bright-orange inflatable arm floaties on both sides */}
          <polygon
            points="6,64 21,62 23,82 7,84"
            fill="#FF6B2B"
            stroke="#0B0D12"
            strokeWidth="2.2"
            strokeLinejoin="miter"
          />
          <path d="M8 73H22" stroke="#FACC15" strokeWidth="3" />
          <polygon
            points="75,62 90,64 89,84 73,82"
            fill="#FF6B2B"
            stroke="#0B0D12"
            strokeWidth="2.2"
            strokeLinejoin="miter"
          />
          <path d="M74 73H88" stroke="#FACC15" strokeWidth="3" />
        </>
      )}

      {config.outfit === 'bowtie' && (
        <>
          {/* Comically oversized circus polka-dot bowtie */}
          <polygon
            points="16,71 45,80 16,92"
            fill="#FF2E63"
            stroke="#0B0D12"
            strokeWidth="2.2"
            strokeLinejoin="miter"
          />
          <polygon
            points="80,71 51,80 80,92"
            fill="#FF2E63"
            stroke="#0B0D12"
            strokeWidth="2.2"
            strokeLinejoin="miter"
          />
          <circle cx="25" cy="79" r="2.2" fill="#FDE047" />
          <circle cx="33" cy="84" r="2" fill="#22E5FF" />
          <circle cx="71" cy="79" r="2.2" fill="#FDE047" />
          <circle cx="63" cy="84" r="2" fill="#22E5FF" />
          <polygon
            points="43,75 53,75 55,81 53,87 43,87 41,81"
            fill="#FFB800"
            stroke="#0B0D12"
            strokeWidth="2"
          />
        </>
      )}

      {config.outfit === 'cone-collar' && (
        <>
          {/* Flared translucent plastic veterinary "cone of shame" */}
          <polygon
            points="8,62 24,75 72,75 88,62 82,91 14,91"
            fill="rgba(226, 232, 240, 0.24)"
            stroke="#E2E8F0"
            strokeWidth="2.4"
            strokeLinejoin="miter"
          />
          <path
            d="M24 75L20 90M72 75L76 90M48 75V91"
            stroke="#94A3B8"
            strokeWidth="1.6"
            strokeDasharray="3 3"
          />
          <path d="M23 75H73" stroke="#22E5FF" strokeWidth="3" />
        </>
      )}

      {config.outfit === 'tutu' && (
        <>
          {/* Flared jagged pastel-pink ballet tutu */}
          <polygon
            points="16,74 80,74 91,87 79,91 69,86 59,92 48,87 37,92 27,86 17,91 5,87"
            fill="#F472B6"
            stroke="#0B0D12"
            strokeWidth="2.2"
            strokeLinejoin="miter"
          />
          <polygon
            points="22,74 74,74 82,84 68,85 58,82 48,86 38,82 28,85 14,84"
            fill="#FBCFE8"
            opacity="0.7"
          />
          <rect x="22" y="72" width="52" height="4.5" fill="#EC4899" stroke="#0B0D12" strokeWidth="1.4" />
        </>
      )}
    </svg>
  );
}
