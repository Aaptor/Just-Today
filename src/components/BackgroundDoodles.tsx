interface BackgroundDoodlesProps {
  variant?: 'menu' | 'wizard' | 'board' | 'victory';
}

export function BackgroundDoodles({
  variant = 'menu',
}: BackgroundDoodlesProps) {
  return (
    <div className={`bg-doodles variant-${variant}`} aria-hidden="true">
      {/* Subtle sweeping radar scan beam */}
      <span className="bg-scan-beam" />

      {/* Diagonal zine accent slashes with slow kinetic drift */}
      <span className="start-slash slash-a" />
      <span className="start-slash slash-b" />

      {/* Drifting ambient pixel particles */}
      <span className="bg-drift-particle p1">▪</span>
      <span className="bg-drift-particle p2">▸▸</span>
      <span className="bg-drift-particle p3">+</span>
      <span className="bg-drift-particle p4">▫</span>
      <span className="bg-drift-particle p5">///</span>
      <span className="bg-drift-particle p6">▪</span>

      {/* Technical HUD marks */}
      <span className="hud-mark mark-plus-1">+</span>
      <span className="hud-mark mark-plus-2">+</span>
      <span className="hud-mark mark-hashes">///////</span>
      <span className="hud-mark mark-diamond-1">▫</span>
      <span className="hud-mark mark-diamond-2">▪</span>

      {/* 1. Heavy animated barbell (mid-right) */}
      <svg
        className="doodle doodle-lifter"
        viewBox="0 0 180 120"
        fill="none"
        shapeRendering="crispEdges"
      >
        <g className="doodle-barbell-press">
          <line
            x1="12"
            y1="62"
            x2="168"
            y2="62"
            stroke="currentColor"
            strokeWidth="5"
            strokeLinecap="square"
          />
          <rect x="16" y="34" width="14" height="56" fill="currentColor" />
          <rect x="34" y="42" width="10" height="40" fill="currentColor" />
          <rect x="47" y="52" width="6" height="20" fill="currentColor" />
          <rect x="150" y="34" width="14" height="56" fill="currentColor" />
          <rect x="136" y="42" width="10" height="40" fill="currentColor" />
          <rect x="127" y="52" width="6" height="20" fill="currentColor" />
          {/* Effort pixel sparks */}
          <path
            d="M66 36L60 28M114 36L120 28M90 32V22"
            stroke="currentColor"
            strokeWidth="3"
            strokeLinecap="square"
            className="doodle-spark-blink"
          />
        </g>
      </svg>

      {/* 2. PE Teacher Whistle blasting (upper-left) */}
      <svg
        className="doodle doodle-flex"
        viewBox="0 0 150 110"
        fill="none"
        shapeRendering="crispEdges"
      >
        <g className="doodle-flex-arms">
          {/* Whistle mouthpiece & chamber */}
          <polygon
            points="24,46 74,46 82,36 108,36 120,48 120,76 104,90 76,90 66,78 66,62 24,62"
            stroke="currentColor"
            strokeWidth="4"
            strokeLinejoin="miter"
          />
          <rect x="86" y="52" width="18" height="22" stroke="currentColor" strokeWidth="3.5" />
          {/* Lanyard ring */}
          <rect x="120" y="56" width="12" height="12" stroke="currentColor" strokeWidth="3" />
          {/* Sound blast rays */}
          <path
            d="M36 34L28 22M52 30V16M68 34L74 22"
            stroke="currentColor"
            strokeWidth="3.2"
            strokeLinecap="square"
            className="doodle-spark-blink"
          />
        </g>
      </svg>

      {/* 3. Heavy cast-iron kettlebell & floor grid (bottom-left) */}
      <svg
        className="doodle doodle-pushup"
        viewBox="0 0 140 120"
        fill="none"
        shapeRendering="crispEdges"
      >
        <line
          x1="14"
          y1="106"
          x2="126"
          y2="106"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeDasharray="8 6"
        />
        <g className="doodle-pushup-body">
          {/* Kettlebell handle */}
          <path
            d="M48 44V24H92V44"
            stroke="currentColor"
            strokeWidth="6"
            strokeLinecap="square"
            strokeLinejoin="miter"
          />
          {/* Octagonal cast-iron bell */}
          <polygon
            points="42,44 98,44 112,60 112,86 96,102 44,102 28,86 28,60"
            stroke="currentColor"
            strokeWidth="4.2"
            strokeLinejoin="miter"
          />
          <rect x="56" y="64" width="28" height="18" stroke="currentColor" strokeWidth="3" />
        </g>
      </svg>

      {/* 4. PE Clipboard & Training Cone (bottom-right) */}
      <svg
        className="doodle doodle-hydrate"
        viewBox="0 0 150 120"
        fill="none"
        shapeRendering="crispEdges"
      >
        {/* Clipboard */}
        <rect
          x="18"
          y="22"
          width="62"
          height="82"
          stroke="currentColor"
          strokeWidth="3.8"
        />
        <rect x="34" y="14" width="30" height="14" fill="currentColor" />
        <path
          d="M30 46H68M30 60H60M30 74H68M30 88H52"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="square"
        />
        {/* Tilting training cone */}
        <g className="doodle-bottle-tilt">
          <polygon
            points="92,102 140,102 136,94 96,94"
            fill="currentColor"
          />
          <polygon
            points="100,94 112,48 120,48 132,94"
            stroke="currentColor"
            strokeWidth="3.6"
            strokeLinejoin="miter"
          />
          <line x1="106" y1="74" x2="126" y2="74" stroke="currentColor" strokeWidth="3.5" />
        </g>
      </svg>

      {/* 5. Clive's ticking clip-on stopwatch (upper-right) */}
      <svg
        className="doodle doodle-stopwatch"
        viewBox="0 0 110 120"
        fill="none"
        shapeRendering="crispEdges"
      >
        <rect x="47" y="8" width="16" height="8" fill="currentColor" />
        <line
          x1="55"
          y1="16"
          x2="55"
          y2="24"
          stroke="currentColor"
          strokeWidth="4"
        />
        <path
          d="M84 31L92 23"
          stroke="currentColor"
          strokeWidth="4"
          strokeLinecap="square"
        />
        <polygon
          points="35,24 75,24 94,43 94,83 75,102 35,102 16,83 16,43"
          stroke="currentColor"
          strokeWidth="3.6"
          strokeLinejoin="miter"
        />
        <path
          d="M55 32V38M55 88V94M24 63H30M80 63H86"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="square"
        />
        <g className="doodle-stopwatch-hand">
          <line
            x1="55"
            y1="63"
            x2="55"
            y2="38"
            stroke="currentColor"
            strokeWidth="3.6"
            strokeLinecap="square"
          />
        </g>
        <rect x="52" y="60" width="6" height="6" fill="currentColor" />
      </svg>
    </div>
  );
}
