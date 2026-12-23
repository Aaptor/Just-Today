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

      {/* Drifting ambient geometric particles */}
      <span className="bg-drift-particle p1">◆</span>
      <span className="bg-drift-particle p2">▸▸</span>
      <span className="bg-drift-particle p3">+</span>
      <span className="bg-drift-particle p4">◇</span>
      <span className="bg-drift-particle p5">///</span>
      <span className="bg-drift-particle p6">◆</span>

      {/* Technical HUD marks & sparks */}
      <span className="hud-mark mark-plus-1">+</span>
      <span className="hud-mark mark-plus-2">+</span>
      <span className="hud-mark mark-hashes">///////</span>
      <span className="hud-mark mark-diamond-1">◇</span>
      <span className="hud-mark mark-diamond-2">◆</span>

      {/* 1. Clive overhead-pressing a comically massive barbell (repositioned to mid-right) */}
      <svg
        className="doodle doodle-lifter"
        viewBox="0 0 180 144"
        fill="none"
      >
        <g className="doodle-barbell-press">
          {/* Giant barbell */}
          <line
            x1="14"
            y1="30"
            x2="166"
            y2="30"
            stroke="currentColor"
            strokeWidth="4"
            strokeLinecap="square"
          />
          <rect x="18" y="10" width="12" height="40" fill="currentColor" />
          <rect x="33" y="15" width="8" height="30" fill="currentColor" />
          <rect x="150" y="10" width="12" height="40" fill="currentColor" />
          <rect x="139" y="15" width="8" height="30" fill="currentColor" />
          {/* Effort sparks */}
          <path
            d="M52 14L46 6M128 14L134 6M90 12V4"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="square"
            className="doodle-spark-blink"
          />
          {/* Arms holding up the bar */}
          <path
            d="M62 72L56 30M118 72L124 30"
            stroke="currentColor"
            strokeWidth="4"
            strokeLinecap="square"
          />
        </g>
        {/* Clive octagon head/body */}
        <polygon
          points="70,58 110,58 118,66 118,104 110,112 70,112 62,104 62,66"
          stroke="currentColor"
          strokeWidth="3.5"
        />
        {/* Smug cocked eyebrow face */}
        <path
          d="M72 76H85M94 72L101 70L108 74"
          stroke="currentColor"
          strokeWidth="3.4"
          strokeLinecap="square"
        />
        <rect x="76" y="83" width="5.5" height="5" fill="currentColor" />
        <rect x="98.5" y="82.5" width="5.5" height="5.5" fill="currentColor" />
        <path
          d="M78 99L91 98.5L101 93"
          stroke="currentColor"
          strokeWidth="3.4"
          strokeLinecap="square"
        />
        {/* Stance legs */}
        <path
          d="M78 112L70 134M102 112L110 134"
          stroke="currentColor"
          strokeWidth="4"
          strokeLinecap="square"
        />
      </svg>

      {/* 2. Clive flexing smugly (upper-left) */}
      <svg
        className="doodle doodle-flex"
        viewBox="0 0 150 110"
        fill="none"
      >
        <g className="doodle-flex-arms">
          <path
            d="M46 60L22 60L16 36L28 32"
            stroke="currentColor"
            strokeWidth="4.2"
            strokeLinecap="square"
            strokeLinejoin="miter"
          />
          <path
            d="M104 60L128 60L134 36L122 32"
            stroke="currentColor"
            strokeWidth="4.2"
            strokeLinecap="square"
            strokeLinejoin="miter"
          />
          {/* Bicep spark stars */}
          <polygon
            points="22,20 26,24 22,28 18,24"
            fill="currentColor"
            className="doodle-spark-blink"
          />
          <polygon
            points="128,20 132,24 128,28 124,24"
            fill="currentColor"
            className="doodle-spark-blink"
          />
        </g>
        {/* Octagon head */}
        <polygon
          points="56,28 94,28 102,36 102,74 94,82 56,82 48,74 48,36"
          stroke="currentColor"
          strokeWidth="3.5"
        />
        <path
          d="M58 45H70M79 42L86 39.5L93 43.5"
          stroke="currentColor"
          strokeWidth="3.4"
          strokeLinecap="square"
        />
        <rect x="61" y="52" width="5.5" height="5" fill="currentColor" />
        <rect x="83.5" y="51.5" width="5.5" height="5.5" fill="currentColor" />
        <path
          d="M64 68L76 67.5L86 62.5"
          stroke="currentColor"
          strokeWidth="3.4"
          strokeLinecap="square"
        />
      </svg>

      {/* 3. Clive doing push-ups (bottom-left) */}
      <svg
        className="doodle doodle-pushup"
        viewBox="0 0 180 100"
        fill="none"
      >
        {/* Floor line */}
        <line
          x1="12"
          y1="88"
          x2="168"
          y2="88"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeDasharray="10 6"
        />
        <g className="doodle-pushup-body">
          {/* Sweat drops flying off */}
          <polygon
            points="34,14 40,22 30,24"
            fill="currentColor"
            className="doodle-spark-blink"
          />
          <polygon
            points="18,28 24,34 14,36"
            fill="currentColor"
            className="doodle-spark-blink"
          />
          {/* Tilted plank body + legs */}
          <path
            d="M90 54L154 78L158 88"
            stroke="currentColor"
            strokeWidth="4.2"
            strokeLinecap="square"
          />
          {/* Push-up arms */}
          <path
            d="M62 66L54 88M82 64L86 88"
            stroke="currentColor"
            strokeWidth="4"
            strokeLinecap="square"
          />
          {/* Octagon head */}
          <polygon
            points="48,26 84,26 92,34 92,64 84,72 48,72 40,64 40,34"
            stroke="currentColor"
            strokeWidth="3.5"
          />
          <path
            d="M49 41L62 46M83 41L70 46"
            stroke="currentColor"
            strokeWidth="3.6"
            strokeLinecap="square"
          />
          <rect x="53" y="49" width="5" height="5" fill="currentColor" />
          <rect x="74" y="49" width="5" height="5" fill="currentColor" />
          <path
            d="M54 61H78"
            stroke="currentColor"
            strokeWidth="3.2"
            strokeLinecap="square"
          />
        </g>
      </svg>

      {/* 4. Clive sipping from a giant bottle (bottom-right) */}
      <svg
        className="doodle doodle-hydrate"
        viewBox="0 0 150 120"
        fill="none"
      >
        <polygon
          points="36,34 74,34 82,42 82,80 74,88 36,88 28,80 28,42"
          stroke="currentColor"
          strokeWidth="3.5"
        />
        <path
          d="M38 50L52 54M72 50L58 54"
          stroke="currentColor"
          strokeWidth="3.6"
          strokeLinecap="square"
        />
        <rect x="42" y="57" width="5" height="5" fill="currentColor" />
        <rect x="63" y="57" width="5" height="5" fill="currentColor" />
        <rect
          x="52"
          y="69"
          width="12"
          height="9"
          stroke="currentColor"
          strokeWidth="3"
        />
        <g className="doodle-bottle-tilt">
          <g transform="rotate(-38 104 54)">
            <rect
              x="92"
              y="24"
              width="24"
              height="48"
              stroke="currentColor"
              strokeWidth="3.5"
            />
            <rect x="98" y="14" width="12" height="10" fill="currentColor" />
            <line
              x1="96"
              y1="42"
              x2="112"
              y2="42"
              stroke="currentColor"
              strokeWidth="2.5"
            />
          </g>
          <polygon
            points="84,48 89,52 84,56 79,52"
            fill="currentColor"
            className="doodle-spark-blink"
          />
          <polygon
            points="75,64 79,67 75,70 71,67"
            fill="currentColor"
            className="doodle-spark-blink"
          />
        </g>
      </svg>

      {/* 5. Clive's ticking clip-on stopwatch (upper-right) */}
      <svg
        className="doodle doodle-stopwatch"
        viewBox="0 0 110 120"
        fill="none"
      >
        {/* Top crown button */}
        <rect x="47" y="8" width="16" height="8" fill="currentColor" />
        <line
          x1="55"
          y1="16"
          x2="55"
          y2="24"
          stroke="currentColor"
          strokeWidth="4"
        />
        {/* Side pusher */}
        <path
          d="M84 31L92 23"
          stroke="currentColor"
          strokeWidth="4"
          strokeLinecap="square"
        />
        {/* Octagonal stopwatch case */}
        <polygon
          points="35,24 75,24 94,43 94,83 75,102 35,102 16,83 16,43"
          stroke="currentColor"
          strokeWidth="3.6"
          strokeLinejoin="miter"
        />
        {/* Dial ticks */}
        <path
          d="M55 32V38M55 88V94M24 63H30M80 63H86"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="square"
        />
        {/* Rotating stopwatch hand */}
        <g className="doodle-stopwatch-hand">
          <line
            x1="55"
            y1="63"
            x2="55"
            y2="38"
            stroke="currentColor"
            strokeWidth="3.5"
            strokeLinecap="square"
          />
          <rect x="51.5" y="59.5" width="7" height="7" fill="currentColor" />
        </g>
      </svg>
    </div>
  );
}
