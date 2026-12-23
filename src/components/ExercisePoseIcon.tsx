import type { Exercise } from '../types';

export type PoseArchetype =
  | 'pushup'
  | 'pike-pushup'
  | 'floor-press'
  | 'overhead-press'
  | 'bench-press'
  | 'landmine-press'
  | 'pullup'
  | 'lat-pulldown'
  | 'bent-row'
  | 'renegade-row'
  | 'cable-row'
  | 'face-pull'
  | 'prone-pull'
  | 'squat'
  | 'lunge'
  | 'cossack-squat'
  | 'leg-press'
  | 'hinge-rdl'
  | 'single-leg-hinge'
  | 'glute-bridge'
  | 'hamstring-curl'
  | 'kb-swing'
  | 'plank'
  | 'side-plank'
  | 'dead-bug'
  | 'bird-dog'
  | 'curl-up'
  | 'hanging-raise'
  | 'pallof-press'
  | 'woodchop'
  | 'kb-halo'
  | 'carry'
  | 'jumping-jack'
  | 'high-knees'
  | 'burpee'
  | 'mountain-climber'
  | 'shadow-box'
  | 'skater-hop';

const EXERCISE_POSE_MAP: Record<string, PoseArchetype> = {
  // Push
  'knee-pushup': 'pushup',
  pushup: 'pushup',
  'diamond-pushup': 'pushup',
  'plank-to-pushup': 'pushup',
  'shoulder-taps': 'plank',
  'pike-pushup': 'pike-pushup',
  'diver-pushup': 'pike-pushup',
  'db-floor-press': 'floor-press',
  'kb-floor-press': 'floor-press',
  'db-overhead-press': 'overhead-press',
  'db-arnold-press': 'overhead-press',
  'band-overhead-press': 'overhead-press',
  'kb-overhead-press': 'overhead-press',
  'kb-clean-and-press': 'overhead-press',
  'band-chest-press': 'bench-press',
  'gym-chest-press': 'bench-press',
  'gym-incline-db-press': 'bench-press',
  'gym-landmine-press': 'landmine-press',

  // Pull
  'prone-y-t-raise': 'prone-pull',
  'reverse-snow-angel': 'prone-pull',
  'superman-pull': 'prone-pull',
  'prone-w-pull': 'prone-pull',
  'db-bent-row': 'bent-row',
  'db-single-arm-row': 'bent-row',
  'db-reverse-fly': 'bent-row',
  'kb-gorilla-row': 'bent-row',
  'kb-single-arm-row': 'bent-row',
  'db-renegade-row': 'renegade-row',
  'db-pullover': 'floor-press',
  'band-pull-apart': 'face-pull',
  'band-face-pull': 'face-pull',
  'gym-cable-face-pull': 'face-pull',
  'band-seated-row': 'cable-row',
  'gym-chest-supported-row': 'cable-row',
  'gym-seated-cable-row': 'cable-row',
  'pullup-dead-hang-scap': 'pullup',
  'pullup-negative': 'pullup',
  'pullup-strict': 'pullup',
  'gym-lat-pulldown': 'lat-pulldown',

  // Squat
  'bodyweight-squat': 'squat',
  'sumo-squat': 'squat',
  'isometric-squat-hold': 'squat',
  'jump-squat': 'squat',
  'db-goblet-squat': 'squat',
  'band-squat': 'squat',
  'kb-goblet-squat': 'squat',
  'reverse-lunge': 'lunge',
  'split-squat': 'lunge',
  'pulse-split-squat': 'lunge',
  'db-reverse-lunge': 'lunge',
  'db-split-squat': 'lunge',
  'kb-reverse-lunge': 'lunge',
  'gym-walking-lunge': 'lunge',
  'cossack-squat': 'cossack-squat',
  'gym-leg-press': 'leg-press',

  // Hinge
  'glute-bridge': 'glute-bridge',
  'hamstring-walkout': 'glute-bridge',
  'single-leg-bridge': 'glute-bridge',
  'db-glute-bridge': 'glute-bridge',
  'band-glute-bridge': 'glute-bridge',
  'single-leg-rdl-bw': 'single-leg-hinge',
  'db-single-leg-rdl': 'single-leg-hinge',
  'kb-single-leg-rdl': 'single-leg-hinge',
  'db-rdl': 'hinge-rdl',
  'band-rdl': 'hinge-rdl',
  'band-good-morning': 'hinge-rdl',
  'kb-deadlift': 'hinge-rdl',
  'gym-trap-bar-deadlift': 'hinge-rdl',
  'gym-cable-pull-through': 'hinge-rdl',
  'kb-swing': 'kb-swing',
  'gym-hamstring-curl': 'hamstring-curl',

  // Core
  'dead-bug': 'dead-bug',
  'hollow-body-hold': 'dead-bug',
  'bird-dog': 'bird-dog',
  'mcgill-curl-up': 'curl-up',
  'forearm-plank': 'plank',
  'bear-crawl-hold': 'plank',
  'side-plank': 'side-plank',
  'db-suitcase-march': 'carry',
  'band-pallof-press': 'pallof-press',
  'band-pallof-hold': 'pallof-press',
  'gym-cable-pallof': 'pallof-press',
  'gym-cable-woodchop': 'woodchop',
  'kb-halo': 'kb-halo',
  'pullup-hanging-knee-raise': 'hanging-raise',

  // Conditioning
  'marching-high-knees': 'high-knees',
  'step-jacks': 'jumping-jack',
  'jumping-jacks': 'jumping-jack',
  'mountain-climbers': 'mountain-climber',
  'inchworm-walkout': 'pike-pushup',
  burpee: 'burpee',
  'shadow-boxing': 'shadow-box',
  'skater-hops': 'skater-hop',
  'db-thruster': 'overhead-press',
  'db-farmer-carry': 'carry',
  'kb-farmer-march': 'carry',
  'pullup-dead-hang': 'pullup',
  'gym-rowing-intervals': 'cable-row',
};

export function getPoseArchetype(exercise: Exercise): PoseArchetype {
  const mapped = EXERCISE_POSE_MAP[exercise.id];
  if (mapped) return mapped;

  switch (exercise.pattern) {
    case 'push':
      if (exercise.subType === 'vertical') {
        return exercise.equipment === 'bodyweight'
          ? 'pike-pushup'
          : 'overhead-press';
      }
      if (exercise.equipment === 'bodyweight') return 'pushup';
      if (exercise.equipment === 'full-gym') return 'bench-press';
      return 'floor-press';

    case 'pull':
      if (exercise.subType === 'vertical') {
        if (exercise.equipment === 'pullup-bar') return 'pullup';
        if (exercise.equipment === 'full-gym') return 'lat-pulldown';
        if (exercise.equipment === 'bodyweight') return 'prone-pull';
        if (exercise.equipment === 'bands') return 'face-pull';
        return 'bent-row';
      }
      if (exercise.equipment === 'bodyweight') return 'prone-pull';
      if (exercise.equipment === 'full-gym' || exercise.equipment === 'bands') {
        return 'cable-row';
      }
      return 'bent-row';

    case 'squat':
      if (exercise.subType === 'unilateral') return 'lunge';
      return exercise.equipment === 'full-gym' ? 'leg-press' : 'squat';

    case 'hinge':
      if (exercise.subType === 'unilateral') return 'single-leg-hinge';
      if (exercise.equipment === 'bodyweight') return 'glute-bridge';
      if (exercise.equipment === 'kettlebell') return 'kb-swing';
      return 'hinge-rdl';

    case 'core':
      if (exercise.equipment === 'pullup-bar') return 'hanging-raise';
      if (exercise.subType === 'anti-rotation') {
        if (exercise.equipment === 'bands' || exercise.equipment === 'full-gym') {
          return 'pallof-press';
        }
        if (exercise.equipment === 'kettlebell') return 'kb-halo';
        if (exercise.equipment === 'dumbbells') return 'carry';
        return 'side-plank';
      }
      return 'plank';

    case 'conditioning':
      if (exercise.subType === 'carry') {
        return exercise.equipment === 'pullup-bar' ? 'pullup' : 'carry';
      }
      if (exercise.equipment === 'full-gym') return 'cable-row';
      return 'jumping-jack';
  }
}

/** Chamfered arcade-HUD octagon head matching the Just Today mascot language */
function OctHead({ cx, cy, r = 6.5 }: { cx: number; cy: number; r?: number }) {
  const c = r * 0.42;
  const pts = [
    `${cx - c},${cy - r}`,
    `${cx + c},${cy - r}`,
    `${cx + r},${cy - c}`,
    `${cx + r},${cy + c}`,
    `${cx + c},${cy + r}`,
    `${cx - c},${cy + r}`,
    `${cx - r},${cy + c}`,
    `${cx - r},${cy - c}`,
  ].join(' ');
  return (
    <polygon
      points={pts}
      fill="currentColor"
      fillOpacity="0.2"
      stroke="currentColor"
      strokeWidth="2.6"
      strokeLinejoin="miter"
    />
  );
}

/** Dashed HUD ground plane */
function FloorLine({ y = 84 }: { y?: number }) {
  return (
    <g opacity="0.32">
      <line
        x1="12"
        y1={y}
        x2="108"
        y2={y}
        stroke="currentColor"
        strokeWidth="1.8"
        strokeDasharray="6 4"
      />
      <path
        d={`M12 ${y - 3}V${y + 3}M108 ${y - 3}V${y + 3}`}
        stroke="currentColor"
        strokeWidth="1.8"
      />
    </g>
  );
}

/** Overhead pull-up rig bar */
function OverheadBar({ y = 14 }: { y?: number }) {
  return (
    <g opacity="0.48">
      <line
        x1="16"
        y1={y}
        x2="104"
        y2={y}
        stroke="currentColor"
        strokeWidth="3.2"
        strokeLinecap="square"
      />
      <path
        d={`M22 ${y}L16 ${y + 7}M98 ${y}L104 ${y + 7}`}
        stroke="currentColor"
        strokeWidth="2"
      />
    </g>
  );
}

/** Compact geometric hex dumbbell */
function Dumbbell({
  x,
  y,
  angle = 0,
  width = 16,
}: {
  x: number;
  y: number;
  angle?: number;
  width?: number;
}) {
  const half = width / 2;
  return (
    <g transform={`translate(${x} ${y}) rotate(${angle})`}>
      <line
        x1={-half}
        y1="0"
        x2={half}
        y2="0"
        stroke="currentColor"
        strokeWidth="2.4"
      />
      <polygon
        points={`${-half - 2},-4.5 ${-half + 2.5},-4.5 ${-half + 3.5},-2.5 ${-half + 3.5},2.5 ${-half + 2.5},4.5 ${-half - 2},4.5 ${-half - 3},2.5 ${-half - 3},-2.5`}
        fill="currentColor"
        fillOpacity="0.85"
      />
      <polygon
        points={`${half - 2.5},-4.5 ${half + 2},-4.5 ${half + 3},-2.5 ${half + 3},2.5 ${half + 2},4.5 ${half - 2.5},4.5 ${half - 3.5},2.5 ${half - 3.5},-2.5`}
        fill="currentColor"
        fillOpacity="0.85"
      />
    </g>
  );
}

/** Compact angular kettlebell */
function Kettlebell({
  x,
  y,
  angle = 0,
}: {
  x: number;
  y: number;
  angle?: number;
}) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${angle})`}>
      <path
        d="M-3.5 -3L-2.5 -8H2.5L3.5 -3"
        stroke="currentColor"
        strokeWidth="2.1"
        strokeLinejoin="miter"
      />
      <polygon
        points="-3.5,-3 3.5,-3 6,0 6,5 3.5,7.5 -3.5,7.5 -6,5 -6,0"
        fill="currentColor"
        fillOpacity="0.8"
        stroke="currentColor"
        strokeWidth="1.6"
      />
    </g>
  );
}

const TORSO_PROPS = {
  fill: 'currentColor',
  fillOpacity: 0.22,
  stroke: 'currentColor',
  strokeWidth: 2.6,
  strokeLinejoin: 'miter' as const,
};

const LIMB_PROPS = {
  stroke: 'currentColor',
  strokeWidth: 3.6,
  strokeLinecap: 'square' as const,
  strokeLinejoin: 'miter' as const,
};

const ARROW_PROPS = {
  stroke: 'currentColor',
  strokeWidth: 2.1,
  strokeOpacity: 0.56,
  strokeLinecap: 'square' as const,
  strokeLinejoin: 'miter' as const,
};

function renderPose(archetype: PoseArchetype) {
  switch (archetype) {
    case 'pushup':
      return (
        <>
          <FloorLine />
          {/* Back arm depth */}
          <path d="M31 56L33 83" {...LIMB_PROPS} opacity="0.38" />
          {/* Straight plank legs */}
          <path d="M68 66L100 83M100 83L98 78" {...LIMB_PROPS} />
          {/* Chamfered torso */}
          <polygon points="34,49 70,63 67,70 31,56" {...TORSO_PROPS} />
          {/* Bent lead arm pressing floor */}
          <path d="M36 55L45 68L38 83" {...LIMB_PROPS} />
          <OctHead cx={24} cy={45} r={6.5} />
          {/* Up / down press chevrons */}
          <path d="M51 35L56 30L61 35M51 44L56 49L61 44" {...ARROW_PROPS} />
        </>
      );

    case 'pike-pushup':
      return (
        <>
          <FloorLine />
          {/* Straight legs forming right side of inverted-V */}
          <path d="M64 28L96 83M96 83L91 83" {...LIMB_PROPS} />
          {/* Angled torso descending to head */}
          <polygon points="60,26 67,31 46,59 39,54" {...TORSO_PROPS} />
          {/* Bent pike arms */}
          <path d="M42 56L50 69L35 83" {...LIMB_PROPS} />
          <path d="M38 55L28 83" {...LIMB_PROPS} opacity="0.38" />
          <OctHead cx={30} cy={65} r={6} />
          {/* Diving arc chevron */}
          <path
            d="M20 44L25 51L17 53M26 36L31 43L23 45"
            {...ARROW_PROPS}
          />
        </>
      );

    case 'floor-press':
      return (
        <>
          <FloorLine />
          {/* Bent legs grounded */}
          <path d="M65 76L81 56L95 83" {...LIMB_PROPS} />
          <path d="M68 78L84 61L98 83" {...LIMB_PROPS} opacity="0.38" />
          {/* Supine torso */}
          <polygon points="31,73 66,74 66,81 31,81" {...TORSO_PROPS} />
          {/* Pressing arms */}
          <path d="M39 74L39 39" {...LIMB_PROPS} />
          <path d="M45 74L45 43" {...LIMB_PROPS} opacity="0.38" />
          <Dumbbell x={41} y={36} width={20} />
          <OctHead cx={22} cy={74} r={6.2} />
          {/* Vertical press chevrons */}
          <path d="M36 23L41 18L46 23M36 16L41 11L46 16" {...ARROW_PROPS} />
        </>
      );

    case 'overhead-press':
      return (
        <>
          <FloorLine />
          {/* Stance legs */}
          <path d="M55 58L49 83M65 58L71 83" {...LIMB_PROPS} />
          {/* Upright torso */}
          <polygon points="49,37 71,37 67,58 53,58" {...TORSO_PROPS} />
          {/* Arms driving overhead */}
          <path d="M49 39L39 28L41 16M71 39L81 28L79 16" {...LIMB_PROPS} />
          <Dumbbell x={41} y={14} width={14} />
          <Dumbbell x={79} y={14} width={14} />
          <OctHead cx={60} cy={26} r={6.5} />
          {/* Dual upward press chevrons */}
          <path
            d="M22 33L26 28L30 33M22 25L26 20L30 25M90 33L94 28L98 33M90 25L94 20L98 25"
            {...ARROW_PROPS}
          />
        </>
      );

    case 'bench-press':
      return (
        <>
          <FloorLine />
          {/* 30-degree incline bench geometry */}
          <g opacity="0.4">
            <polygon
              points="26,64 59,48 62,54 29,70"
              fill="currentColor"
              fillOpacity="0.28"
              stroke="currentColor"
              strokeWidth="2"
            />
            <line x1="60" y1="68" x2="84" y2="68" stroke="currentColor" strokeWidth="3" />
            <path d="M34 68V84M76 68V84" stroke="currentColor" strokeWidth="2.4" />
          </g>
          {/* Seated legs */}
          <path d="M62 66L82 65L86 83" {...LIMB_PROPS} />
          {/* Reclined torso */}
          <polygon points="39,49 63,62 59,68 35,55" {...TORSO_PROPS} />
          {/* Pressing arm up-forward */}
          <path d="M45 53L63 26" {...LIMB_PROPS} />
          <Dumbbell x={65} y={24} angle={-28} width={16} />
          <OctHead cx={33} cy={43} r={6.2} />
          {/* Diagonal press chevrons */}
          <path
            d="M72 19L79 17L78 24M79 13L86 11L85 18"
            {...ARROW_PROPS}
          />
        </>
      );

    case 'landmine-press':
      return (
        <>
          <FloorLine />
          {/* Floor pivot + angled barbell shaft */}
          <polygon points="15,84 23,84 21,79 17,79" fill="currentColor" opacity="0.55" />
          <line
            x1="19"
            y1="80"
            x2="63"
            y2="24"
            stroke="currentColor"
            strokeWidth="2.8"
            opacity="0.72"
          />
          {/* Barbell bumper plate near top sleeve */}
          <line
            x1="48"
            y1="30"
            x2="60"
            y2="40"
            stroke="currentColor"
            strokeWidth="5"
            strokeLinecap="square"
            opacity="0.85"
          />
          {/* Half-kneeling stance */}
          <path d="M75 63L59 64L59 83" {...LIMB_PROPS} />
          <path d="M81 63L83 83L98 83" {...LIMB_PROPS} opacity="0.58" />
          {/* Tall torso */}
          <polygon points="73,41 85,41 83,63 72,63" {...TORSO_PROPS} />
          {/* Pressing arm on barbell end */}
          <path d="M76 44L63 25" {...LIMB_PROPS} />
          <OctHead cx={79} cy={31} r={6.2} />
          {/* Arc press chevron */}
          <path d="M51 16L58 14L57 21" {...ARROW_PROPS} />
        </>
      );

    case 'pullup':
      return (
        <>
          <OverheadBar y={14} />
          {/* Flexed pulling arms */}
          <path d="M39 16L35 34L49 38M81 16L85 34L71 38" {...LIMB_PROPS} />
          {/* V-taper torso */}
          <polygon points="48,36 72,36 66,61 54,61" {...TORSO_PROPS} />
          {/* Hanging legs */}
          <path d="M56 61L54 78L59 86M64 61L66 78L61 86" {...LIMB_PROPS} />
          <OctHead cx={60} cy={25} r={6.5} />
          {/* Dual upward pull chevrons */}
          <path
            d="M20 50L24 45L28 50M20 42L24 37L28 42M92 50L96 45L100 50M92 42L96 37L100 42"
            {...ARROW_PROPS}
          />
        </>
      );

    case 'lat-pulldown':
      return (
        <>
          <FloorLine />
          {/* Pulley cable & wide lat bar */}
          <g opacity="0.55">
            <polygon points="60,8 64,12 60,16 56,12" fill="currentColor" />
            <line x1="60" y1="16" x2="60" y2="33" stroke="currentColor" strokeWidth="2" />
            <path d="M32 36L40 33H80L88 36" stroke="currentColor" strokeWidth="2.8" />
          </g>
          {/* Seated bench */}
          <g opacity="0.38">
            <line x1="44" y1="68" x2="76" y2="68" stroke="currentColor" strokeWidth="3.2" />
            <line x1="60" y1="68" x2="60" y2="84" stroke="currentColor" strokeWidth="2.6" />
          </g>
          {/* Seated legs */}
          <path d="M53 64L43 68L43 83M67 64L77 68L77 83" {...LIMB_PROPS} />
          {/* Torso */}
          <polygon points="50,38 70,38 66,64 54,64" {...TORSO_PROPS} />
          {/* Elbows driving down */}
          <path d="M36 35L35 50L50 42M84 35L85 50L70 42" {...LIMB_PROPS} />
          <OctHead cx={60} cy={26} r={6.2} />
          {/* Downward pull chevrons */}
          <path
            d="M19 36L23 41L27 36M19 44L23 49L27 44M93 36L97 41L101 36M93 44L97 49L101 44"
            {...ARROW_PROPS}
          />
        </>
      );

    case 'bent-row':
      return (
        <>
          <FloorLine />
          {/* Back staggered leg */}
          <path d="M68 55L75 70L79 83" {...LIMB_PROPS} opacity="0.42" />
          {/* Primary hinged leg */}
          <path d="M65 54L57 69L62 83" {...LIMB_PROPS} />
          {/* Flat 45-degree hinged torso */}
          <polygon points="36,36 69,50 65,58 32,44" {...TORSO_PROPS} />
          {/* Support / far arm */}
          <path d="M38 44L34 65" {...LIMB_PROPS} opacity="0.36" />
          {/* Rowing arm driving elbow back */}
          <path d="M40 43L55 37L51 56" {...LIMB_PROPS} />
          <Dumbbell x={50} y={60} angle={-10} width={16} />
          <OctHead cx={29} cy={31} r={6.5} />
          {/* Up-back row chevrons */}
          <path
            d="M36 74L40 69L44 74M40 66L44 61L48 66"
            {...ARROW_PROPS}
          />
        </>
      );

    case 'renegade-row':
      return (
        <>
          <FloorLine />
          {/* Plank legs */}
          <path d="M70 63L101 83" {...LIMB_PROPS} />
          {/* Rigid plank torso */}
          <polygon points="35,45 72,60 69,67 32,52" {...TORSO_PROPS} />
          {/* Planted support arm on floor dumbbell */}
          <path d="M36 52L35 79" {...LIMB_PROPS} />
          <Dumbbell x={35} y={81} width={14} />
          {/* Rowing arm driving second dumbbell to rib */}
          <path d="M42 51L56 44L51 60" {...LIMB_PROPS} />
          <Dumbbell x={51} y={63} width={14} />
          <OctHead cx={25} cy={41} r={6.3} />
          {/* Upward pull chevron */}
          <path d="M61 52L65 47L69 52M61 60L65 55L69 60" {...ARROW_PROPS} />
        </>
      );

    case 'cable-row':
      return (
        <>
          <FloorLine />
          {/* Left pulley tower & taut horizontal cable */}
          <g opacity="0.48">
            <line x1="16" y1="22" x2="16" y2="84" stroke="currentColor" strokeWidth="2.4" />
            <polygon points="16,52 20,56 16,60 12,56" fill="currentColor" />
            <line x1="20" y1="56" x2="55" y2="56" stroke="currentColor" strokeWidth="2.2" />
            <line x1="55" y1="51" x2="55" y2="61" stroke="currentColor" strokeWidth="3" />
          </g>
          {/* Extended legs resting on foot brace */}
          <path d="M68 65L47 66L31 76M28 72L33 81" {...LIMB_PROPS} />
          {/* Tall upright seated torso */}
          <polygon points="68,38 80,38 77,65 66,65" {...TORSO_PROPS} />
          {/* Pulling arm driving elbow back */}
          <path d="M73 43L86 55L57 56" {...LIMB_PROPS} />
          <OctHead cx={74} cy={27} r={6.5} />
          {/* Pull-back horizontal chevrons */}
          <path
            d="M35 42L40 46L35 50M43 42L48 46L43 50"
            {...ARROW_PROPS}
          />
        </>
      );

    case 'face-pull':
      return (
        <>
          <FloorLine />
          {/* High anchor + twin flared rope lines */}
          <g opacity="0.52">
            <polygon points="16,25 21,29 16,33 11,29" fill="currentColor" />
            <line x1="20" y1="29" x2="56" y2="25" stroke="currentColor" strokeWidth="2.1" />
            <line x1="20" y1="29" x2="56" y2="33" stroke="currentColor" strokeWidth="2.1" />
          </g>
          {/* Staggered athletic base */}
          <path d="M68 58L60 83M75 58L85 83" {...LIMB_PROPS} />
          {/* Braced upright torso */}
          <polygon points="65,36 77,36 75,58 66,58" {...TORSO_PROPS} />
          {/* High elbow externally rotated pull */}
          <path d="M71 39L84 35L60 27" {...LIMB_PROPS} />
          <OctHead cx={71} cy={25} r={6.4} />
          {/* Pull-back chevrons */}
          <path
            d="M34 17L39 21L34 25M42 17L47 21L42 25"
            {...ARROW_PROPS}
          />
        </>
      );

    case 'prone-pull':
      return (
        <>
          <FloorLine />
          {/* Legs extended flat along floor */}
          <path d="M67 78L102 82" {...LIMB_PROPS} />
          {/* Lifted prone torso */}
          <polygon points="36,68 68,74 66,81 35,76" {...TORSO_PROPS} />
          {/* Far hovering arm */}
          <path d="M41 69L24 55" {...LIMB_PROPS} opacity="0.38" />
          {/* Lead arm pulling into W/Y squeeze */}
          <path d="M43 70L53 53L36 47" {...LIMB_PROPS} />
          <OctHead cx={26} cy={63} r={6.2} />
          {/* Upward scapular squeeze chevrons */}
          <path
            d="M49 43L54 38L59 43M59 50L64 45L69 50"
            {...ARROW_PROPS}
          />
        </>
      );

    case 'squat':
      return (
        <>
          <FloorLine />
          {/* Far leg depth */}
          <path d="M70 59L47 62L55 83" {...LIMB_PROPS} opacity="0.38" />
          {/* Deep squat leg */}
          <path d="M66 58L41 60L49 83M44 83H54" {...LIMB_PROPS} />
          {/* Proud angled torso */}
          <polygon points="48,33 60,35 72,58 60,60" {...TORSO_PROPS} />
          {/* Forward counterbalance arms */}
          <path d="M51 39L32 45" {...LIMB_PROPS} />
          <OctHead cx={49} cy={23} r={6.5} />
          {/* Vertical squat drive chevrons */}
          <path
            d="M84 44L89 39L94 44M84 55L89 60L94 55"
            {...ARROW_PROPS}
          />
        </>
      );

    case 'lunge':
      return (
        <>
          <FloorLine />
          {/* Rear leg hovering knee near floor */}
          <path d="M60 55L70 76L90 83" {...LIMB_PROPS} opacity="0.6" />
          {/* Front 90-degree leg */}
          <path d="M54 55L34 58L34 83M30 83H39" {...LIMB_PROPS} />
          {/* Tall vertical torso */}
          <polygon points="51,31 62,31 61,55 51,55" {...TORSO_PROPS} />
          {/* Athletic arm posture */}
          <path d="M56 37L65 47L58 53" {...LIMB_PROPS} />
          <OctHead cx={56} cy={21} r={6.5} />
          {/* Vertical drive chevrons */}
          <path
            d="M80 41L85 36L90 41M80 52L85 57L90 52"
            {...ARROW_PROPS}
          />
        </>
      );

    case 'cossack-squat':
      return (
        <>
          <FloorLine />
          {/* Extended straight side leg with skyward toe */}
          <path d="M47 59L95 83M95 83L97 75" {...LIMB_PROPS} />
          {/* Deep loaded bent leg */}
          <path d="M37 59L23 64L32 83M27 83H37" {...LIMB_PROPS} />
          {/* Proud shifted torso */}
          <polygon points="35,39 50,39 48,60 36,60" {...TORSO_PROPS} />
          {/* Counterbalance arms */}
          <path d="M37 44L26 51M49 44L61 50" {...LIMB_PROPS} />
          <OctHead cx={42} cy={29} r={6.5} />
          {/* Lateral shift chevrons */}
          <path
            d="M72 44L67 49L72 54M82 44L87 49L82 54"
            {...ARROW_PROPS}
          />
        </>
      );

    case 'leg-press':
      return (
        <>
          <FloorLine />
          {/* 45-degree leg press frame & sled */}
          <g opacity="0.46">
            <polygon
              points="20,52 44,72 40,77 16,57"
              fill="currentColor"
              fillOpacity="0.26"
              stroke="currentColor"
              strokeWidth="2"
            />
            <line x1="28" y1="68" x2="28" y2="84" stroke="currentColor" strokeWidth="2.4" />
            <line
              x1="56"
              y1="66"
              x2="98"
              y2="24"
              stroke="currentColor"
              strokeWidth="2"
              strokeDasharray="5 4"
            />
            <polygon
              points="76,20 94,38 89,43 71,25"
              fill="currentColor"
              fillOpacity="0.65"
            />
          </g>
          {/* Seated reclined torso */}
          <polygon points="29,51 50,68 45,74 24,57" {...TORSO_PROPS} />
          {/* Legs pressing sled */}
          <path d="M48 70L65 55L81 36" {...LIMB_PROPS} />
          <path d="M51 72L68 58L84 40" {...LIMB_PROPS} opacity="0.38" />
          <OctHead cx={24} cy={43} r={6.2} />
          {/* Diagonal push chevrons */}
          <path
            d="M84 15L91 14L90 21M91 10L98 9L97 16"
            {...ARROW_PROPS}
          />
        </>
      );

    case 'hinge-rdl':
      return (
        <>
          <FloorLine />
          {/* Nearly vertical shins, hips pushed far back */}
          <path d="M71 53L60 68L63 83" {...LIMB_PROPS} />
          <path d="M74 55L65 70L68 83" {...LIMB_PROPS} opacity="0.38" />
          {/* Crisp flat-back hinged torso */}
          <polygon points="35,36 72,49 69,57 32,44" {...TORSO_PROPS} />
          {/* Straight arms tracking weight close to shins */}
          <path d="M39 43L39 68" {...LIMB_PROPS} />
          <Dumbbell x={39} y={71} width={18} />
          <OctHead cx={28} cy={31} r={6.5} />
          {/* Hip-hinge drive chevron */}
          <path
            d="M81 40L88 43L85 50M86 33L93 36L90 43"
            {...ARROW_PROPS}
          />
        </>
      );

    case 'single-leg-hinge':
      return (
        <>
          <FloorLine />
          {/* Planted standing leg */}
          <path d="M59 48L55 66L58 83M53 83H63" {...LIMB_PROPS} />
          {/* Trailing leg extended straight back in horizontal T */}
          <path d="M63 44L102 42M102 42L102 48" {...LIMB_PROPS} />
          {/* Horizontal braced torso */}
          <polygon points="34,39 63,40 63,48 34,47" {...TORSO_PROPS} />
          {/* Reaching arm holding weight */}
          <path d="M39 46L39 70" {...LIMB_PROPS} />
          <Kettlebell x={39} y={75} />
          <OctHead cx={25} cy={42} r={6.3} />
          {/* Balance/hinge arc chevron */}
          <path d="M84 28L91 31L87 37" {...ARROW_PROPS} />
        </>
      );

    case 'glute-bridge':
      return (
        <>
          <FloorLine />
          {/* Grounded support arm */}
          <path d="M37 78L62 82" {...LIMB_PROPS} opacity="0.45" />
          {/* Vertical shins driving through heels */}
          <path d="M68 51L86 52L89 83" {...LIMB_PROPS} />
          <path d="M70 53L89 55L93 83" {...LIMB_PROPS} opacity="0.36" />
          {/* Elevated rigid hip-bridge ramp */}
          <polygon points="31,74 66,48 70,55 35,81" {...TORSO_PROPS} />
          <OctHead cx={22} cy={75} r={6.2} />
          {/* Upward hip-thrust chevrons beneath hips */}
          <path
            d="M62 76L67 71L72 76M62 68L67 63L72 68"
            {...ARROW_PROPS}
          />
        </>
      );

    case 'hamstring-curl':
      return (
        <>
          <FloorLine />
          {/* Seated leg curl machine frame */}
          <g opacity="0.42">
            <path d="M30 32V65H66M36 65V84M60 65V84" stroke="currentColor" strokeWidth="2.6" />
            {/* Lap lock pad */}
            <rect x="57" y="51" width="10" height="5" fill="currentColor" />
            {/* Ankle roller pad */}
            <polygon points="51,76 58,76 58,83 51,83" fill="currentColor" />
          </g>
          {/* Seated upright torso */}
          <polygon points="35,36 46,36 46,61 35,61" {...TORSO_PROPS} />
          {/* Holding side handles */}
          <path d="M42 43L52 57" {...LIMB_PROPS} />
          {/* Thigh on seat + shin curling down/back against roller */}
          <path d="M45 60L72 60L57 79" {...LIMB_PROPS} />
          <OctHead cx={41} cy={26} r={6.3} />
          {/* Curl-back chevron */}
          <path
            d="M80 71L74 76L79 81M88 68L82 73L87 78"
            {...ARROW_PROPS}
          />
        </>
      );

    case 'kb-swing':
      return (
        <>
          <FloorLine />
          {/* Wide dynamic hip-snap stance */}
          <path d="M41 55L32 83M49 55L57 83" {...LIMB_PROPS} />
          {/* Strong upright-snapped torso */}
          <polygon points="40,32 53,32 50,55 39,55" {...TORSO_PROPS} />
          {/* Long relaxed arms floating kettlebell to chest height */}
          <path d="M49 36L85 37" {...LIMB_PROPS} />
          <Kettlebell x={93} y={37} angle={-78} />
          <OctHead cx={46} cy={22} r={6.5} />
          {/* Explosive upward swing trajectory arc + chevron */}
          <path
            d="M54 68Q76 66 86 48"
            stroke="currentColor"
            strokeWidth="2"
            strokeOpacity="0.45"
            strokeDasharray="4 3"
          />
          <path d="M81 51L87 46L90 53" {...ARROW_PROPS} />
        </>
      );

    case 'plank':
      return (
        <>
          <FloorLine />
          {/* Rigid plank legs */}
          <path d="M69 59L101 83M101 83L99 78" {...LIMB_PROPS} />
          {/* Razor-flat horizontal torso */}
          <polygon points="32,54 70,56 69,63 31,61" {...TORSO_PROPS} />
          {/* Forearm base */}
          <path d="M35 60L35 83L19 83" {...LIMB_PROPS} />
          <OctHead cx={22} cy={55} r={6.3} />
          {/* Isometric core brace chevrons */}
          <path
            d="M48 44L53 49L58 44M48 74L53 69L58 74"
            {...ARROW_PROPS}
          />
        </>
      );

    case 'side-plank':
      return (
        <>
          <FloorLine />
          {/* Stacked diagonal legs */}
          <path d="M67 64L101 83" {...LIMB_PROPS} />
          {/* Rigid side bridge torso */}
          <polygon points="34,47 69,61 66,68 31,54" {...TORSO_PROPS} />
          {/* Supporting elbow & forearm */}
          <path d="M34 53L28 83L16 83" {...LIMB_PROPS} />
          {/* Top arm reaching skyward */}
          <path d="M39 49L44 21" {...LIMB_PROPS} />
          <OctHead cx={26} cy={40} r={6.3} />
          {/* Upward oblique lift chevrons */}
          <path
            d="M58 80L63 75L68 80M58 73L63 68L68 73"
            {...ARROW_PROPS}
          />
        </>
      );

    case 'dead-bug':
      return (
        <>
          <FloorLine />
          {/* Extended hovering opposite leg */}
          <path d="M69 78L104 68" {...LIMB_PROPS} />
          {/* Tabletop 90-degree bent leg */}
          <path d="M66 75L66 53L84 53" {...LIMB_PROPS} opacity="0.58" />
          {/* Flat braced supine torso */}
          <polygon points="36,74 70,74 70,82 36,82" {...TORSO_PROPS} />
          {/* Vertical arm + opposite extended overhead arm */}
          <path d="M43 74L43 44" {...LIMB_PROPS} opacity="0.58" />
          <path d="M39 75L15 64" {...LIMB_PROPS} />
          <OctHead cx={28} cy={74} r={6.2} />
          {/* Opposing extension chevrons */}
          <path
            d="M21 53L15 56L19 61M97 57L103 60L99 65"
            {...ARROW_PROPS}
          />
        </>
      );

    case 'bird-dog':
      return (
        <>
          <FloorLine />
          {/* Planted quadruped support arm & knee */}
          <path d="M45 54L45 83M72 54L72 83L84 83" {...LIMB_PROPS} opacity="0.6" />
          {/* Neutral flat tabletop torso */}
          <polygon points="41,46 75,46 75,54 41,54" {...TORSO_PROPS} />
          {/* Opposite extended arm & leg */}
          <path d="M42 48L14 43M75 49L105 45" {...LIMB_PROPS} />
          <OctHead cx={32} cy={43} r={6.2} />
          {/* Opposing reach chevrons */}
          <path
            d="M21 31L15 35L21 39M99 33L105 37L99 41"
            {...ARROW_PROPS}
          />
        </>
      );

    case 'curl-up':
      return (
        <>
          <FloorLine />
          {/* Straight flat leg (McGill signature asymmetry) */}
          <path d="M66 80L104 82" {...LIMB_PROPS} opacity="0.48" />
          {/* Single bent knee */}
          <path d="M66 78L80 56L93 83" {...LIMB_PROPS} />
          {/* Slightly elevated braced upper torso */}
          <polygon points="32,68 67,75 65,82 31,76" {...TORSO_PROPS} />
          {/* Hand tucked under natural lumbar arch */}
          <path d="M41 75L54 81" {...LIMB_PROPS} />
          <OctHead cx={23} cy={63} r={6.2} />
          {/* Subtle crisp thoracic lift chevron */}
          <path d="M31 54L36 49L41 54M31 47L36 42L41 47" {...ARROW_PROPS} />
        </>
      );

    case 'hanging-raise':
      return (
        <>
          <OverheadBar y={14} />
          {/* Straight active hanging arms */}
          <path d="M51 16L51 37" {...LIMB_PROPS} />
          <path d="M56 16L56 37" {...LIMB_PROPS} opacity="0.38" />
          {/* Hanging torso */}
          <polygon points="47,36 59,36 59,60 47,60" {...TORSO_PROPS} />
          {/* Curled knees lifting high */}
          <path d="M55 59L80 51L74 69" {...LIMB_PROPS} />
          <path d="M52 60L75 55L70 72" {...LIMB_PROPS} opacity="0.38" />
          <OctHead cx={44} cy={29} r={6.2} />
          {/* Upward knee-curl chevron */}
          <path
            d="M84 74Q92 66 90 54"
            stroke="currentColor"
            strokeWidth="2"
            strokeOpacity="0.45"
            strokeDasharray="4 3"
          />
          <path d="M85 57L90 51L95 57" {...ARROW_PROPS} />
        </>
      );

    case 'pallof-press':
      return (
        <>
          <FloorLine />
          {/* Lateral anchor & taut band/cable line */}
          <g opacity="0.52">
            <polygon points="15,40 20,44 15,48 10,44" fill="currentColor" />
            <line
              x1="20"
              y1="44"
              x2="44"
              y2="44"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeDasharray="4 2.5"
            />
            <line x1="44" y1="39" x2="44" y2="49" stroke="currentColor" strokeWidth="3" />
          </g>
          {/* Athletic wide base */}
          <path d="M70 56L62 83M80 56L88 83" {...LIMB_PROPS} />
          {/* Square braced torso */}
          <polygon points="65,33 85,33 82,56 68,56" {...TORSO_PROPS} />
          {/* Arms locked pressing forward against lateral pull */}
          <path d="M67 39L46 44M83 39L46 44" {...LIMB_PROPS} />
          <OctHead cx={75} cy={22} r={6.5} />
          {/* Anti-rotation opposition chevrons */}
          <path
            d="M30 32L25 36L30 40M36 32L41 36L36 40"
            {...ARROW_PROPS}
          />
        </>
      );

    case 'woodchop':
      return (
        <>
          <FloorLine />
          {/* High pulley anchor + diagonal taut cable */}
          <g opacity="0.5">
            <polygon points="18,12 23,16 18,20 13,16" fill="currentColor" />
            <line x1="21" y1="18" x2="77" y2="57" stroke="currentColor" strokeWidth="2.2" />
            <circle cx="78" cy="58" r="2.8" fill="currentColor" />
          </g>
          {/* Wide planted athletic base */}
          <path d="M52 55L40 83M61 55L74 83" {...LIMB_PROPS} />
          {/* Rotated torso */}
          <polygon points="48,32 66,34 62,56 49,54" {...TORSO_PROPS} />
          {/* Straight arms chopping diagonally down-right */}
          <path d="M50 37L76 57M64 38L76 57" {...LIMB_PROPS} />
          <OctHead cx={57} cy={22} r={6.4} />
          {/* Diagonal chop chevrons */}
          <path
            d="M78 39L85 44L79 49M85 45L92 50L86 55"
            {...ARROW_PROPS}
          />
        </>
      );

    case 'kb-halo':
      return (
        <>
          <FloorLine />
          {/* Braced standing legs */}
          <path d="M55 62L50 83M65 62L70 83" {...LIMB_PROPS} />
          {/* Tall braced torso */}
          <polygon points="49,42 71,42 67,62 53,62" {...TORSO_PROPS} />
          {/* Arms framing head holding inverted bell */}
          <path d="M49 44L41 34L66 22M71 44L82 35L75 24" {...LIMB_PROPS} />
          <Kettlebell x={74} y={20} angle={180} />
          <OctHead cx={60} cy={32} r={6.3} />
          {/* Orbital halo path & directional chevron */}
          <path
            d="M36 22Q60 8 84 22"
            stroke="currentColor"
            strokeWidth="2"
            strokeOpacity="0.48"
            strokeDasharray="4 3"
          />
          <path d="M35 17L34 24L41 23" {...ARROW_PROPS} />
        </>
      );

    case 'carry':
      return (
        <>
          <FloorLine />
          {/* Crisp loaded march stride */}
          <path d="M53 54L45 83" {...LIMB_PROPS} />
          <path d="M59 54L71 65L67 78" {...LIMB_PROPS} />
          {/* Tall upright posture torso */}
          <polygon points="49,30 63,30 61,54 51,54" {...TORSO_PROPS} />
          {/* Loaded arm carrying heavy weight */}
          <path d="M52 35L50 61" {...LIMB_PROPS} />
          <Kettlebell x={50} y={67} />
          <OctHead cx={56} cy={20} r={6.5} />
          {/* Forward march chevrons */}
          <path
            d="M78 39L84 44L78 49M86 39L92 44L86 49"
            {...ARROW_PROPS}
          />
        </>
      );

    case 'jumping-jack':
      return (
        <>
          <FloorLine />
          {/* Wide star jump legs hovering off floor */}
          <path d="M55 54L38 78M65 54L82 78" {...LIMB_PROPS} />
          {/* Upright torso */}
          <polygon points="52,32 68,32 65,54 55,54" {...TORSO_PROPS} />
          {/* Wide overhead V arms */}
          <path d="M52 34L34 15M68 34L86 15" {...LIMB_PROPS} />
          <OctHead cx={60} cy={21} r={6.5} />
          {/* Outward star burst chevrons */}
          <path
            d="M27 28L23 23L29 21M93 28L97 23L91 21M29 66L24 70L29 74M91 66L96 70L91 74"
            {...ARROW_PROPS}
          />
        </>
      );

    case 'high-knees':
      return (
        <>
          <FloorLine />
          {/* Planted support leg */}
          <path d="M51 54L46 83" {...LIMB_PROPS} />
          {/* Driven high knee at hip height */}
          <path d="M57 54L76 52L74 68" {...LIMB_PROPS} />
          {/* Athletic running torso */}
          <polygon points="50,30 62,30 59,54 49,54" {...TORSO_PROPS} />
          {/* Pumping sprinter arms */}
          <path d="M58 35L67 44L74 35" {...LIMB_PROPS} />
          <path d="M50 36L39 45L36 37" {...LIMB_PROPS} opacity="0.5" />
          <OctHead cx={57} cy={20} r={6.4} />
          {/* Upward knee-drive chevrons */}
          <path
            d="M77 45L82 40L87 45M77 37L82 32L87 37"
            {...ARROW_PROPS}
          />
        </>
      );

    case 'burpee':
      return (
        <>
          <FloorLine />
          {/* Airborne launch legs */}
          <path d="M56 49L49 69M64 49L71 69" {...LIMB_PROPS} />
          {/* Extended airborne torso */}
          <polygon points="53,27 67,27 65,49 55,49" {...TORSO_PROPS} />
          {/* Skyward launch arms */}
          <path d="M54 29L43 11M66 29L77 11" {...LIMB_PROPS} />
          <OctHead cx={60} cy={17} r={6} />
          {/* Explosive vertical launch chevrons */}
          <path
            d="M28 60L33 55L38 60M28 51L33 46L38 51M82 60L87 55L92 60M82 51L87 46L92 51"
            {...ARROW_PROPS}
          />
        </>
      );

    case 'mountain-climber':
      return (
        <>
          <FloorLine />
          {/* Back support arm */}
          <path d="M31 52L29 83" {...LIMB_PROPS} opacity="0.38" />
          {/* Extended rear sprinter leg */}
          <path d="M69 59L100 83" {...LIMB_PROPS} opacity="0.62" />
          {/* High-plank torso */}
          <polygon points="34,45 71,56 68,63 32,52" {...TORSO_PROPS} />
          {/* Front locked support arm */}
          <path d="M36 51L35 83" {...LIMB_PROPS} />
          {/* Driven front knee slicing toward chest */}
          <path d="M67 60L48 68L61 76" {...LIMB_PROPS} />
          <OctHead cx={25} cy={41} r={6.3} />
          {/* Forward knee-drive chevrons */}
          <path
            d="M46 72L41 76L46 80M53 72L48 76L53 80"
            {...ARROW_PROPS}
          />
        </>
      );

    case 'shadow-box':
      return (
        <>
          <FloorLine />
          {/* Light athletic boxing stance */}
          <path d="M43 55L32 83M51 55L64 83" {...LIMB_PROPS} />
          {/* Angled boxer torso */}
          <polygon points="40,32 54,32 52,55 41,55" {...TORSO_PROPS} />
          {/* Guard hand tight by chin */}
          <path d="M42 36L47 45L54 33" {...LIMB_PROPS} opacity="0.58" />
          {/* Snapping straight jab/cross + square fist */}
          <path d="M53 35L85 33" {...LIMB_PROPS} />
          <rect
            x="84"
            y="29.5"
            width="6.5"
            height="6.5"
            fill="currentColor"
          />
          <OctHead cx={47} cy={22} r={6.4} />
          {/* Speed punch chevrons */}
          <path
            d="M95 28L100 33L95 38M102 28L107 33L102 38"
            {...ARROW_PROPS}
          />
        </>
      );

    case 'skater-hop':
      return (
        <>
          <FloorLine />
          {/* Trailing leg swept behind & hovering */}
          <path d="M52 55L36 66L23 73" {...LIMB_PROPS} opacity="0.55" />
          {/* Loaded single-leg landing */}
          <path d="M58 55L69 68L63 83M58 83H68" {...LIMB_PROPS} />
          {/* Dynamic angled torso */}
          <polygon points="54,33 68,35 62,56 49,54" {...TORSO_PROPS} />
          {/* Speed-skater swinging arms */}
          <path d="M66 38L83 45M53 38L34 44" {...LIMB_PROPS} />
          <OctHead cx={62} cy={23} r={6.4} />
          {/* Lateral bound trajectory & chevrons */}
          <path
            d="M24 30Q42 18 52 24"
            stroke="currentColor"
            strokeWidth="2"
            strokeOpacity="0.42"
            strokeDasharray="4 3"
          />
          <path
            d="M84 31L90 36L84 41M92 31L98 36L92 41"
            {...ARROW_PROPS}
          />
        </>
      );
  }
}

export function ExercisePoseIcon({
  exercise,
  className,
}: {
  exercise: Exercise;
  className?: string;
}) {
  const archetype = getPoseArchetype(exercise);

  return (
    <svg
      viewBox="0 0 120 96"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      {renderPose(archetype)}
    </svg>
  );
}
