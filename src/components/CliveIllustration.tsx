import { useId } from 'react';
import type { AvatarConfig } from '../types';
import { AVATAR_COLOR_HEX, MascotAvatar } from './MascotAvatar';

export type CliveIllustrationVariant =
  | 'dossier'
  | 'interrupt'
  | 'verdict'
  | 'bust'
  | 'backdrop';

interface CliveIllustrationProps {
  variant: CliveIllustrationVariant;
  config: AvatarConfig;
  mood?: 'smug' | 'disappointed' | 'furious' | 'solemn' | 'proud' | 'angry';
  className?: string;
}

/**
 * Shared angular chrome stopwatch + braided lanyard drawn at a local origin (0,0)
 * centered horizontally, hanging down to y=44.
 */
function StopwatchProp({
  x,
  y,
  scale = 1,
  rotate = 0,
  accent,
  handAngle = -35,
  ticking = false,
}: {
  x: number;
  y: number;
  scale?: number;
  rotate?: number;
  accent: string;
  handAngle?: number;
  ticking?: boolean;
}) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate}) scale(${scale})`}>
      {/* Top plunger & side reset button */}
      <rect
        x="-4.5"
        y="-19"
        width="9"
        height="5"
        fill="#CBD5E1"
        stroke="#0B0D12"
        strokeWidth="1.8"
      />
      <rect
        x="-2.2"
        y="-14.5"
        width="4.4"
        height="4"
        fill="#64748B"
        stroke="#0B0D12"
        strokeWidth="1.5"
      />
      <polygon
        points="8,-13 13,-16 15.5,-12.5 10.5,-9.5"
        fill="#FF2E63"
        stroke="#0B0D12"
        strokeWidth="1.5"
      />
      {/* Chamfered octagonal steel casing */}
      <polygon
        points="-7,-11 7,-11 14,-4 14,10 7,17 -7,17 -14,10 -14,-4"
        fill="#1E2534"
        stroke="#E2E8F0"
        strokeWidth="2.1"
        strokeLinejoin="miter"
      />
      {/* Dial face */}
      <polygon
        points="-5,-8 5,-8 10.5,-2.5 10.5,8.5 5,14 -5,14 -10.5,8.5 -10.5,-2.5"
        fill="#0B0D12"
        stroke="#475569"
        strokeWidth="1.2"
      />
      {/* Quarter dial ticks */}
      <path
        d="M0 -6.5V-4M0 10V12.5M-9 3H-6.5M6.5 3H9"
        stroke="#94A3B8"
        strokeWidth="1.4"
        strokeLinecap="square"
      />
      {/* Sub-dial arc */}
      <path
        d="M-4.5 1.5L0 -3.5L4.5 1.5"
        stroke={accent}
        strokeWidth="1.1"
        strokeOpacity="0.55"
        fill="none"
      />
      {/* Sweeping hand */}
      <g transform={`translate(0 3) rotate(${handAngle})`}>
        <line
          x1="0"
          y1="2"
          x2="0"
          y2="-8"
          stroke="#FF2E63"
          strokeWidth="2"
          strokeLinecap="square"
        />
      </g>
      <rect x="-1.8" y="1.2" width="3.6" height="3.6" fill="#F4F6FA" />
      {/* Glass specular slash */}
      <polygon
        points="-6,-6 -1,-6 -7,5 -9,2"
        fill="#FFFFFF"
        fillOpacity="0.16"
      />
      {/* Optional action tick lines */}
      {ticking && (
        <g stroke={accent} strokeWidth="2" strokeLinecap="square">
          <line x1="-20" y1="-15" x2="-15" y2="-11" />
          <line x1="20" y1="-15" x2="15" y2="-11" />
          <line x1="0" y1="-26" x2="0" y2="-21" />
        </g>
      )}
    </g>
  );
}

/**
 * 2014 Swindon Charity 5K finisher ribbon + hexagonal brass medal.
 */
function SwindonMedal({
  x,
  y,
  scale = 1,
}: {
  x: number;
  y: number;
  scale?: number;
}) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      {/* Ribbon mount bar */}
      <rect
        x="-10"
        y="-2"
        width="20"
        height="4"
        fill="#FBBF24"
        stroke="#0B0D12"
        strokeWidth="1.5"
      />
      {/* Striped ribbon */}
      <polygon
        points="-8,2 8,2 6.5,16 -6.5,16"
        fill="#E11D48"
        stroke="#0B0D12"
        strokeWidth="1.5"
      />
      <rect x="-2.2" y="2.5" width="4.4" height="13" fill="#F4F6FA" />
      {/* Hexagonal brass medal */}
      <polygon
        points="0,14 9,18.5 9,28.5 0,33 -9,28.5 -9,18.5"
        fill="#F59E0B"
        stroke="#0B0D12"
        strokeWidth="1.8"
        strokeLinejoin="miter"
      />
      <polygon
        points="0,16.8 6.2,19.8 6.2,27.2 0,30.2 -6.2,27.2 -6.2,19.8"
        fill="#FDE68A"
        fillOpacity="0.32"
        stroke="#B45309"
        strokeWidth="1"
      />
      {/* Embossed "5K" micro-glyphs */}
      <path
        d="M-4.5 21.5H-1.2M-4.5 21.5V23.8H-1.2V26.2H-4.5"
        stroke="#451A03"
        strokeWidth="1.4"
        strokeLinecap="square"
      />
      <path
        d="M1.2 21.3V26.4M4.8 21.3L1.6 23.9L5 26.4"
        stroke="#451A03"
        strokeWidth="1.4"
        strokeLinecap="square"
      />
      {/* Metallic glint */}
      <polygon
        points="-5,17 -2,17 -6,23 -7,21"
        fill="#FFFFFF"
        fillOpacity="0.55"
      />
    </g>
  );
}

/**
 * Heavy metal coaching clipboard with angled clip, sheet, and status marks.
 */
function ClipboardProp({
  x,
  y,
  scale = 1,
  rotate = 0,
  mode,
  accent,
}: {
  x: number;
  y: number;
  scale?: number;
  rotate?: number;
  mode: 'plus-one' | 'check' | 'zero';
  accent: string;
}) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate}) scale(${scale})`}>
      {/* Chamfered slate board */}
      <polygon
        points="-24,-34 24,-34 28,-30 28,34 24,38 -24,38 -28,34 -28,-30"
        fill="#1E293B"
        stroke="#0B0D12"
        strokeWidth="2.4"
        strokeLinejoin="miter"
      />
      <polygon
        points="-24,-34 24,-34 28,-30 28,34 24,38 -24,38 -28,34 -28,-30"
        fill="none"
        stroke="#64748B"
        strokeWidth="1"
      />
      {/* Paper sheet */}
      <polygon
        points="-21,-24 21,-24 21,31 -21,31"
        fill="#E2E8F0"
        stroke="#0B0D12"
        strokeWidth="1.6"
      />
      {/* Top chrome clamp */}
      <polygon
        points="-12,-38 12,-38 15,-27 -15,-27"
        fill="#94A3B8"
        stroke="#0B0D12"
        strokeWidth="2"
      />
      <rect x="-5" y="-42" width="10" height="5" fill="#CBD5E1" stroke="#0B0D12" strokeWidth="1.6" />

      {mode === 'plus-one' && (
        <>
          {/* Checklist rows */}
          <path
            d="M-15 -14H14M-15 -5H10M-15 4H14"
            stroke="#64748B"
            strokeWidth="2.2"
            strokeLinecap="square"
          />
          {/* Angry crimson +1 stamp */}
          <polygon
            points="-17,10 17,10 17,27 -17,27"
            fill="#FF2E63"
            fillOpacity="0.16"
            stroke="#FF2E63"
            strokeWidth="2"
          />
          <path
            d="M-9 18.5H-1M-5 14.5V22.5M6 14.5L9 13.5V23M5.5 23H12"
            stroke="#FF2E63"
            strokeWidth="2.6"
            strokeLinecap="square"
          />
        </>
      )}

      {mode === 'check' && (
        <>
          <path
            d="M-15 -14H13M-15 -5H8M-15 4H12"
            stroke="#475569"
            strokeWidth="2.2"
            strokeLinecap="square"
          />
          {/* Reluctant sharp checkmark */}
          <path
            d="M-10 18L-2 25L13 10"
            stroke="#0F172A"
            strokeWidth="4.4"
            strokeLinecap="square"
            strokeLinejoin="miter"
          />
          <path
            d="M-10 18L-2 25L13 10"
            stroke={accent}
            strokeWidth="2.2"
            strokeLinecap="square"
            strokeLinejoin="miter"
          />
        </>
      )}

      {mode === 'zero' && (
        <>
          <path
            d="M-15 -14H12"
            stroke="#94A3B8"
            strokeWidth="2.2"
            strokeLinecap="square"
          />
          {/* Stark octagonal 0 */}
          <polygon
            points="-6,-2 6,-2 11,3 11,19 6,24 -6,24 -11,19 -11,3"
            fill="none"
            stroke="#FF2E63"
            strokeWidth="3.2"
            strokeLinejoin="miter"
          />
          <line
            x1="-9"
            y1="21"
            x2="9"
            y2="1"
            stroke="#FF2E63"
            strokeWidth="2.4"
          />
        </>
      )}
    </g>
  );
}

/**
 * Takeaway Pret-style coffee cup for Clive's post-session smug verdict.
 */
function CoffeeCupProp({
  x,
  y,
  scale = 1,
  rotate = 0,
  accent,
}: {
  x: number;
  y: number;
  scale?: number;
  rotate?: number;
  accent: string;
}) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate}) scale(${scale})`}>
      {/* Steam zig-zags */}
      <path
        d="M-5 -28L-3 -34L-6 -39M4 -27L6 -33L3 -38"
        stroke="#E2E8F0"
        strokeWidth="1.8"
        strokeLinecap="square"
        opacity="0.72"
      />
      {/* Cup body */}
      <polygon
        points="-14,-16 14,-16 10,22 -10,22"
        fill="#F4F6FA"
        stroke="#0B0D12"
        strokeWidth="2.2"
      />
      {/* Maroon Pret-esque sleeve */}
      <polygon
        points="-13,-4 13,-4 11.5,11 -11.5,11"
        fill="#881337"
        stroke="#0B0D12"
        strokeWidth="1.8"
      />
      {/* Diamond star mark on sleeve */}
      <polygon points="0,-1 4,3.5 0,8 -4,3.5" fill={accent} />
      {/* Snap lid */}
      <polygon
        points="-16,-16 16,-16 14,-23 -14,-23"
        fill="#1E2534"
        stroke="#0B0D12"
        strokeWidth="2.2"
      />
      <rect
        x="-17"
        y="-18"
        width="34"
        height="4"
        fill="#334155"
        stroke="#0B0D12"
        strokeWidth="1.8"
      />
    </g>
  );
}

export function CliveIllustration({
  variant,
  config,
  mood = 'smug',
  className = '',
}: CliveIllustrationProps) {
  const uid = useId().replace(/:/g, '');
  const palette = AVATAR_COLOR_HEX[config.color] ?? AVATAR_COLOR_HEX.volt;
  const main = palette.hex;
  const secondary = palette.secondary;

  /* =========================================================================
   * 1. DOSSIER PORTRAIT (About / Briefing Screen)
   *    Framed waist-up smug portrait: popped-collar track jacket, folded arms,
   *    Swindon 2014 5K medal, lanyard stopwatch, blueprint callouts.
   * ========================================================================= */
  if (variant === 'dossier') {
    return (
      <svg
        viewBox="0 0 320 208"
        fill="none"
        className={`clive-illus clive-illus-dossier ${className}`}
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={`${uid}-bg`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#0E131D" />
            <stop offset="60%" stopColor="#121826" />
            <stop offset="100%" stopColor="#090C12" />
          </linearGradient>
          <radialGradient id={`${uid}-glow`} cx="48%" cy="38%" r="48%">
            <stop offset="0%" stopColor={main} stopOpacity="0.22" />
            <stop offset="100%" stopColor={main} stopOpacity="0" />
          </radialGradient>
          <pattern
            id={`${uid}-dots`}
            width="8"
            height="8"
            patternUnits="userSpaceOnUse"
          >
            <rect x="2" y="2" width="1.5" height="1.5" fill={main} fillOpacity="0.16" />
          </pattern>
        </defs>

        {/* Backdrop card fill */}
        <rect x="0" y="0" width="320" height="208" fill={`url(#${uid}-bg)`} />
        <rect x="0" y="0" width="320" height="208" fill={`url(#${uid}-glow)`} />

        {/* Halftone corner accent & tactical blueprint lines */}
        <polygon points="0,0 112,0 80,68 0,68" fill={`url(#${uid}-dots)`} />
        <polygon points="228,136 320,136 320,208 200,208" fill={`url(#${uid}-dots)`} />

        {/* Subtle geometric slash lines */}
        <path
          d="M18 192L108 16M214 196L302 22"
          stroke={main}
          strokeOpacity="0.12"
          strokeWidth="1.2"
        />
        <path
          d="M0 162H320M0 44H320"
          stroke="#94A3B8"
          strokeOpacity="0.09"
          strokeWidth="1"
          strokeDasharray="4 6"
        />

        {/* Ghost editorial telemetry */}
        <text
          x="14"
          y="22"
          fill={main}
          fillOpacity="0.65"
          fontFamily="ui-monospace, SFMono-Regular, monospace"
          fontSize="8.5"
          fontWeight="700"
          letterSpacing="1.6"
        >
          FIG. 01 // CLIVE
        </text>
        <text
          x="212"
          y="22"
          fill="#94A3B8"
          fillOpacity="0.58"
          fontFamily="ui-monospace, SFMono-Regular, monospace"
          fontSize="8"
          fontWeight="700"
          letterSpacing="1.2"
        >
          SELF-SUBMITTED
        </text>

        {/* Rim-light diamond halo behind Clive */}
        <polygon
          points="154,18 224,78 154,174 84,78"
          fill={main}
          fillOpacity="0.06"
          stroke={main}
          strokeOpacity="0.28"
          strokeWidth="1.4"
        />

        {/* ===== POPPED-COLLAR TRACK JACKET TORSO ===== */}
        {/* Outer jacket silhouette */}
        <polygon
          points="74,208 82,126 112,108 196,108 226,126 234,208"
          fill="#111622"
          stroke="#07090E"
          strokeWidth="3"
          strokeLinejoin="miter"
        />
        {/* Left & right lit shoulder facets */}
        <polygon
          points="82,126 112,108 124,132 88,154"
          fill="#1B2335"
          stroke={main}
          strokeOpacity="0.45"
          strokeWidth="1.4"
        />
        <polygon
          points="226,126 196,108 184,132 220,154"
          fill="#171E2E"
          stroke={secondary}
          strokeOpacity="0.35"
          strokeWidth="1.4"
        />
        {/* Retro diagonal athletic chest chevron stripes */}
        <polygon
          points="86,144 128,128 154,148 180,128 222,144 220,157 180,141 154,161 128,141 88,157"
          fill={main}
          fillOpacity="0.88"
          stroke="#0B0D12"
          strokeWidth="1.6"
        />
        <polygon
          points="88,159 128,143 154,163 180,143 220,159 218,167 180,151 154,171 128,151 90,167"
          fill={secondary}
          fillOpacity="0.72"
        />

        {/* Popped high collar wings behind head */}
        <polygon
          points="106,114 114,84 140,104 122,124"
          fill="#1A2233"
          stroke={main}
          strokeWidth="2.2"
          strokeLinejoin="miter"
        />
        <polygon
          points="202,114 194,84 168,104 186,124"
          fill="#141B29"
          stroke={main}
          strokeWidth="2.2"
          strokeLinejoin="miter"
        />
        {/* Inner collar dark cavity & zip track */}
        <polygon points="124,104 184,104 154,142" fill="#090C12" />
        <line
          x1="154"
          y1="138"
          x2="154"
          y2="208"
          stroke="#64748B"
          strokeWidth="2.4"
        />
        {/* Zipper pull */}
        <polygon
          points="151,142 157,142 158,151 150,151"
          fill="#E2E8F0"
          stroke="#0B0D12"
          strokeWidth="1.3"
        />

        {/* Lanyard cord draped from collar */}
        <path
          d="M134 112L152 156L174 112"
          stroke="#E2E8F0"
          strokeWidth="2.6"
          strokeLinejoin="miter"
          fill="none"
        />
        <path
          d="M134 112L152 156L174 112"
          stroke="#0B0D12"
          strokeWidth="0.9"
          strokeDasharray="3 3"
          fill="none"
        />

        {/* 2014 Swindon 5K Finisher Medal on Clive's left chest */}
        <SwindonMedal x={191} y={120} scale={0.82} />

        {/* ===== SMUGLY FOLDED ARMS ===== */}
        {/* Right forearm tucked underneath */}
        <polygon
          points="84,174 154,168 186,178 184,200 100,204 82,190"
          fill="#131926"
          stroke="#0B0D12"
          strokeWidth="2.4"
          strokeLinejoin="miter"
        />
        {/* Left forearm folded prominently on top */}
        <polygon
          points="116,176 226,162 234,186 218,198 118,200"
          fill="#1B2335"
          stroke={main}
          strokeOpacity="0.65"
          strokeWidth="2.1"
          strokeLinejoin="miter"
        />
        {/* Sleeve accent stripe on folded forearm */}
        <polygon
          points="196,166 212,164 218,192 202,195"
          fill={main}
          fillOpacity="0.85"
        />
        {/* Angular clenched hand resting on right bicep */}
        <polygon
          points="100,174 124,170 128,196 104,198 94,186"
          fill="#263147"
          stroke="#0B0D12"
          strokeWidth="2.2"
        />
        <path
          d="M106 178V194M113 177V194M120 176V194"
          stroke="#0B0D12"
          strokeWidth="1.6"
        />
        {/* Digital sports watch on wrist */}
        <rect
          x="126"
          y="173"
          width="11"
          height="22"
          fill="#0B0D12"
          stroke="#94A3B8"
          strokeWidth="1.5"
        />
        <rect x="128.5" y="177" width="6" height="14" fill={main} fillOpacity="0.7" />

        {/* Dangling stopwatch resting over his folded arms */}
        <StopwatchProp
          x={152}
          y={173}
          scale={0.86}
          rotate={6}
          accent={main}
          handAngle={-28}
        />

        {/* ===== CLIVE'S CUSTOMIZABLE HEAD NESTED ON COLLAR ===== */}
        {/* Neck / cast shadow */}
        <polygon points="138,104 170,104 166,120 142,120" fill="#07090E" />
        <svg x="98" y="12" width="112" height="112" viewBox="0 0 96 96">
          <MascotAvatar config={config} mood={mood} />
        </svg>

        {/* ===== EDITORIAL CALLOUT ANNOTATIONS ===== */}
        {/* Left callout -> Stopwatch */}
        <g opacity="0.82">
          <polyline
            points="134,178 66,178 52,166"
            stroke="#94A3B8"
            strokeWidth="1.1"
            fill="none"
          />
          <rect x="132" y="176" width="4" height="4" fill={main} />
          <text
            x="12"
            y="160"
            fill="#94A3B8"
            fontFamily="ui-monospace, SFMono-Regular, monospace"
            fontSize="7.2"
            fontWeight="700"
            letterSpacing="0.8"
          >
            STOPWATCH
          </text>
          <text
            x="12"
            y="170"
            fill={main}
            fontFamily="ui-monospace, SFMono-Regular, monospace"
            fontSize="6.8"
            letterSpacing="0.6"
          >
            CLIP-ON PRO
          </text>
        </g>

        {/* Right callout -> 2014 5K Medal */}
        <g opacity="0.86">
          <polyline
            points="204,132 246,112 298,112"
            stroke="#FBBF24"
            strokeWidth="1.1"
            fill="none"
          />
          <rect x="201" y="130" width="4" height="4" fill="#FBBF24" />
          <text
            x="246"
            y="106"
            fill="#FBBF24"
            fontFamily="ui-monospace, SFMono-Regular, monospace"
            fontSize="7.2"
            fontWeight="700"
            letterSpacing="0.7"
          >
            5K MEDAL
          </text>
          <text
            x="246"
            y="123"
            fill="#94A3B8"
            fontFamily="ui-monospace, SFMono-Regular, monospace"
            fontSize="6.8"
            letterSpacing="0.6"
          >
            SWINDON ’14
          </text>
        </g>
      </svg>
    );
  }

  /* =========================================================================
   * 2. INTERRUPT PANEL (CliveInterruptModal — "+1 EXTRA SET")
   *    Dramatic comic frame: Clive leaning forward, thrusting his ticking
   *    stopwatch on the left and brandishing a "+1" clipboard on the right.
   * ========================================================================= */
  if (variant === 'interrupt') {
    return (
      <svg
        viewBox="0 0 280 164"
        fill="none"
        className={`clive-illus clive-illus-interrupt ${className}`}
        aria-hidden="true"
      >
        <defs>
          <radialGradient id={`${uid}-alert`} cx="50%" cy="46%" r="54%">
            <stop offset="0%" stopColor="#FF2E63" stopOpacity="0.34" />
            <stop offset="65%" stopColor="#140D16" stopOpacity="0.92" />
            <stop offset="100%" stopColor="#090B10" stopOpacity="1" />
          </radialGradient>
        </defs>

        <rect x="0" y="0" width="280" height="164" fill={`url(#${uid}-alert)`} />

        {/* Dramatic manga speed-lines radiating behind Clive */}
        <g stroke="#FF2E63" strokeOpacity="0.28" strokeWidth="1.6">
          <line x1="140" y1="74" x2="0" y2="6" />
          <line x1="140" y1="74" x2="0" y2="54" />
          <line x1="140" y1="74" x2="0" y2="112" />
          <line x1="140" y1="74" x2="280" y2="8" />
          <line x1="140" y1="74" x2="280" y2="58" />
          <line x1="140" y1="74" x2="280" y2="118" />
          <line x1="140" y1="74" x2="64" y2="0" />
          <line x1="140" y1="74" x2="216" y2="0" />
        </g>

        {/* Subtle hazard chevron band at bottom */}
        <path
          d="M0 156L16 144H32L16 156M48 156L64 144H80L64 156M200 156L216 144H232L216 156M248 156L264 144H280L264 156"
          fill="#FF2E63"
          fillOpacity="0.22"
        />

        {/* Clive's leaning track-jacket torso */}
        <polygon
          points="70,164 80,108 106,96 174,96 200,108 210,164"
          fill="#111520"
          stroke="#07090E"
          strokeWidth="2.8"
        />
        {/* Chest chevrons */}
        <polygon
          points="84,128 118,116 140,132 162,116 196,128 194,140 162,128 140,144 118,128 86,140"
          fill={main}
          fillOpacity="0.86"
        />
        {/* Popped collar wings */}
        <polygon
          points="100,104 108,76 130,94 114,114"
          fill="#1B2234"
          stroke="#FF2E63"
          strokeWidth="2"
        />
        <polygon
          points="180,104 172,76 150,94 166,114"
          fill="#151B2A"
          stroke="#FF2E63"
          strokeWidth="2"
        />
        <polygon points="118,96 162,96 140,126" fill="#080A0F" />
        <line x1="140" y1="122" x2="140" y2="164" stroke="#64748B" strokeWidth="2.2" />

        {/* Swindon 5K medal peeking on lapel */}
        <SwindonMedal x={169} y={108} scale={0.68} />

        {/* Clive's customizable head tilted slightly forward */}
        <g transform="translate(140 58) rotate(-4) translate(-52 -52)">
          <svg x="0" y="0" width="104" height="104" viewBox="0 0 96 96">
            <MascotAvatar config={config} mood={mood} />
          </svg>
        </g>

        {/* Left raised arm holding ticking stopwatch right at the user */}
        <polygon
          points="24,164 40,118 76,126 66,164"
          fill="#1B2335"
          stroke={main}
          strokeWidth="2"
        />
        <StopwatchProp
          x={52}
          y={94}
          scale={1.38}
          rotate={-12}
          accent={main}
          handAngle={22}
          ticking={true}
        />
        {/* Angular gripping fingers around stopwatch */}
        <polygon
          points="32,102 44,98 48,120 34,124"
          fill="#263147"
          stroke="#0B0D12"
          strokeWidth="2"
        />
        <polygon
          points="60,104 72,100 72,122 58,124"
          fill="#263147"
          stroke="#0B0D12"
          strokeWidth="2"
        />

        {/* Right raised arm brandishing "+1" clipboard */}
        <polygon
          points="256,164 238,116 204,128 214,164"
          fill="#161D2C"
          stroke="#FF2E63"
          strokeOpacity="0.7"
          strokeWidth="2"
        />
        <ClipboardProp
          x={228}
          y={94}
          scale={1.08}
          rotate={9}
          mode="plus-one"
          accent={main}
        />
        {/* Gripping hand on clipboard edge */}
        <polygon
          points="200,96 214,94 216,114 202,116"
          fill="#263147"
          stroke="#0B0D12"
          strokeWidth="2"
        />
      </svg>
    );
  }

  /* =========================================================================
   * 3. VERDICT PORTRAIT (CompletionView — Well Done / Survived / Early Exit)
   *    Completed: Clive holding a Pret-style coffee cup + ticked clipboard.
   *    Zero completed: Clive holding a "0" clipboard + stopped stopwatch.
   * ========================================================================= */
  if (variant === 'verdict') {
    const isZero = mood === 'disappointed';
    return (
      <svg
        viewBox="0 0 280 162"
        fill="none"
        className={`clive-illus clive-illus-verdict ${isZero ? 'is-zero' : ''} ${className}`}
        aria-hidden="true"
      >
        <defs>
          <radialGradient id={`${uid}-vglow`} cx="50%" cy="46%" r="54%">
            <stop
              offset="0%"
              stopColor={isZero ? '#7AA2F7' : main}
              stopOpacity="0.22"
            />
            <stop offset="100%" stopColor="#090C12" stopOpacity="0.96" />
          </radialGradient>
        </defs>

        <rect x="0" y="0" width="280" height="162" fill={`url(#${uid}-vglow)`} />

        {/* Subtle geometric framing grid */}
        <path
          d="M0 132H280M36 0V162M244 0V162"
          stroke={isZero ? '#7AA2F7' : main}
          strokeOpacity="0.11"
          strokeWidth="1"
        />

        {/* Behind-head octagon aura */}
        <polygon
          points="112,14 168,14 198,44 198,100 168,130 112,130 82,100 82,44"
          fill={isZero ? '#7AA2F7' : main}
          fillOpacity="0.06"
          stroke={isZero ? '#7AA2F7' : main}
          strokeOpacity="0.25"
          strokeWidth="1.2"
        />

        {/* Track jacket upper torso */}
        <polygon
          points="72,162 82,106 108,94 172,94 198,106 208,162"
          fill="#111622"
          stroke="#07090E"
          strokeWidth="2.8"
        />
        <polygon
          points="84,126 118,114 140,130 162,114 196,126 194,137 162,125 140,141 118,125 86,137"
          fill={isZero ? '#64748B' : main}
          fillOpacity="0.82"
        />
        {/* Popped collar */}
        <polygon
          points="102,102 109,75 130,93 115,112"
          fill="#1A2233"
          stroke={isZero ? '#7AA2F7' : main}
          strokeWidth="2"
        />
        <polygon
          points="178,102 171,75 150,93 165,112"
          fill="#141B29"
          stroke={isZero ? '#7AA2F7' : main}
          strokeWidth="2"
        />
        <polygon points="118,94 162,94 140,124" fill="#080A0F" />
        <line x1="140" y1="120" x2="140" y2="162" stroke="#64748B" strokeWidth="2" />

        {/* Lanyard & 5K medal */}
        <path
          d="M124 100L140 144L156 100"
          stroke="#CBD5E1"
          strokeWidth="2.2"
          fill="none"
        />
        <SwindonMedal x={169} y={108} scale={0.72} />

        {/* Clive's customizable head */}
        <svg x="88" y="6" width="104" height="104" viewBox="0 0 96 96">
          <MascotAvatar config={config} mood={mood} />
        </svg>

        {isZero ? (
          <>
            {/* Zero-completed pose: weary gloom lines + "0" clipboard + lowered stopwatch */}
            <g stroke="#7AA2F7" strokeWidth="2.4" strokeLinecap="square" opacity="0.72">
              <line x1="186" y1="16" x2="186" y2="48" />
              <line x1="196" y1="12" x2="196" y2="52" />
              <line x1="206" y1="20" x2="206" y2="46" />
            </g>
            {/* Left arm holding stopped stopwatch */}
            <polygon
              points="34,162 46,120 76,126 68,162"
              fill="#171E2E"
              stroke="#7AA2F7"
              strokeOpacity="0.55"
              strokeWidth="1.8"
            />
            <StopwatchProp
              x={55}
              y={104}
              scale={1.15}
              rotate={-14}
              accent="#7AA2F7"
              handAngle={0}
            />
            {/* Right arm displaying "0" clipboard */}
            <polygon
              points="248,162 234,118 202,126 210,162"
              fill="#171E2E"
              stroke="#FF2E63"
              strokeOpacity="0.6"
              strokeWidth="1.8"
            />
            <ClipboardProp
              x={226}
              y={96}
              scale={1.02}
              rotate={7}
              mode="zero"
              accent="#7AA2F7"
            />
          </>
        ) : (
          <>
            {/* Completed pose: Pret-style coffee cup + ticked clipboard */}
            <polygon
              points="32,162 44,122 76,128 68,162"
              fill="#1A2233"
              stroke={main}
              strokeOpacity="0.6"
              strokeWidth="1.8"
            />
            <CoffeeCupProp
              x={54}
              y={114}
              scale={1.08}
              rotate={-7}
              accent={main}
            />
            <polygon
              points="40,116 52,114 54,132 42,134"
              fill="#263147"
              stroke="#0B0D12"
              strokeWidth="1.8"
            />

            <polygon
              points="248,162 234,118 202,126 210,162"
              fill="#171E2E"
              stroke={main}
              strokeOpacity="0.6"
              strokeWidth="1.8"
            />
            <ClipboardProp
              x={226}
              y={96}
              scale={1.02}
              rotate={8}
              mode="check"
              accent={main}
            />
            <StopwatchProp
              x={140}
              y={148}
              scale={0.76}
              rotate={0}
              accent={main}
              handAngle={-42}
            />
          </>
        )}
      </svg>
    );
  }

  /* =========================================================================
   * 4. LOOMING BOSS BUST (GrabCutscene)
   *    Adds Clive's broad popped-collar track jacket, Swindon 5K medal, and
   *    dangling stopwatch directly beneath his customizable head while his
   *    giant hands hold you up.
   * ========================================================================= */
  if (variant === 'bust') {
    return (
      <svg
        viewBox="0 0 220 212"
        fill="none"
        className={`clive-illus clive-illus-bust ${className}`}
        aria-hidden="true"
      >
        {/* Broad looming track-jacket shoulders */}
        <polygon
          points="16,212 30,136 68,116 152,116 190,136 204,212"
          fill="#0E121C"
          stroke={main}
          strokeOpacity="0.55"
          strokeWidth="2.4"
          strokeLinejoin="miter"
        />
        {/* Lit angular shoulder facets */}
        <polygon
          points="30,136 68,116 82,146 38,168"
          fill="#182032"
          stroke="#07090E"
          strokeWidth="2"
        />
        <polygon
          points="190,136 152,116 138,146 182,168"
          fill="#141B2A"
          stroke="#07090E"
          strokeWidth="2"
        />
        {/* Chest chevron stripe */}
        <polygon
          points="34,158 78,142 110,164 142,142 186,158 182,172 142,156 110,178 78,156 38,172"
          fill={main}
          fillOpacity="0.82"
          stroke="#07090E"
          strokeWidth="2"
        />
        <polygon
          points="38,174 78,158 110,180 142,158 182,174 180,182 142,166 110,188 78,166 40,182"
          fill={secondary}
          fillOpacity="0.55"
        />
        {/* Popped high collar framing head */}
        <polygon
          points="60,124 70,88 96,112 78,136"
          fill="#1B2336"
          stroke={main}
          strokeWidth="2.4"
          strokeLinejoin="miter"
        />
        <polygon
          points="160,124 150,88 124,112 142,136"
          fill="#151C2B"
          stroke={main}
          strokeWidth="2.4"
          strokeLinejoin="miter"
        />
        <polygon points="80,114 140,114 110,152" fill="#07090E" />
        <line x1="110" y1="146" x2="110" y2="212" stroke="#475569" strokeWidth="2.6" />

        {/* Lanyard & dangling stopwatch */}
        <path
          d="M88 120L110 174L132 120"
          stroke="#CBD5E1"
          strokeWidth="2.6"
          fill="none"
        />
        <StopwatchProp
          x={110}
          y={186}
          scale={0.96}
          rotate={-5}
          accent={main}
          handAngle={-22}
        />

        {/* Swindon 2014 5K medal */}
        <SwindonMedal x={148} y={132} scale={0.86} />

        {/* Clive's customizable head */}
        <svg x="40" y="2" width="140" height="140" viewBox="0 0 96 96">
          <MascotAvatar config={config} mood={mood} />
        </svg>
      </svg>
    );
  }

  /* =========================================================================
   * 5. BACKDROP EDITORIAL POSTER ILLUSTRATION (StartScreen)
   *    Large crisp graphic-novel line-art bust of Clive leaning smugly in the
   *    right backdrop with popped collar, folded arms, and stopwatch.
   * ========================================================================= */
  return (
    <svg
      viewBox="0 0 280 300"
      fill="none"
      className={`clive-illus clive-illus-backdrop ${className}`}
      aria-hidden="true"
    >
      {/* Blueprint angular aura */}
      <polygon
        points="146,16 258,92 224,254 68,254 34,92"
        stroke={main}
        strokeOpacity="0.32"
        strokeWidth="1.5"
        strokeDasharray="6 6"
      />

      {/* Full bust track jacket */}
      <polygon
        points="24,300 40,192 92,164 200,164 252,192 268,300"
        fill="#0F1420"
        stroke={main}
        strokeWidth="2.8"
        strokeLinejoin="miter"
      />
      {/* Chest chevron stripes */}
      <polygon
        points="44,218 104,196 146,226 188,196 248,218 244,236 188,214 146,244 104,214 48,236"
        fill={main}
        fillOpacity="0.34"
        stroke={main}
        strokeWidth="1.6"
      />
      {/* Popped collar */}
      <polygon
        points="82,174 94,126 128,158 106,188"
        fill="#161E2E"
        stroke={main}
        strokeWidth="2.6"
      />
      <polygon
        points="210,174 198,126 164,158 186,188"
        fill="#111724"
        stroke={main}
        strokeWidth="2.6"
      />
      {/* Folded arms silhouette */}
      <polygon
        points="48,258 158,244 242,248 250,286 146,294 44,284"
        fill="#151C2B"
        stroke={main}
        strokeWidth="2.4"
      />
      {/* Lanyard & stopwatch */}
      <path
        d="M116 172L146 238L176 172"
        stroke={main}
        strokeOpacity="0.8"
        strokeWidth="2.4"
        fill="none"
      />
      <StopwatchProp
        x={146}
        y={254}
        scale={1.1}
        rotate={8}
        accent={main}
        handAngle={-32}
      />
      {/* Medal */}
      <SwindonMedal x={198} y={182} scale={1.02} />

      {/* Clive's customizable head */}
      <svg x="62" y="18" width="168" height="168" viewBox="0 0 96 96">
        <MascotAvatar config={config} mood={mood} />
      </svg>
    </svg>
  );
}
