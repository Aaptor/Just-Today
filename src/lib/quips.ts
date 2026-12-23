export type QuipTrigger =
  | 'menu'
  | 'clear'
  | 'remove'
  | 'swap'
  | 'undo'
  | 'victory';

const QUIPS: Record<QuipTrigger, string[]> = {
  menu: [
    'OH LOOK WHO FINALLY CRAWLED OFF THE COUCH.',
    'STOP STARING AT ME AND MOVE YOUR ASS.',
    'I HATE HOW MUCH I WANT YOU TO WIN.',
    'YEAH YEAH, YOU’RE “TIRED”. PRESS START ANYWAY.',
    'IF YOU CLOSE THIS TAB I’M JUDGING YOU.',
    'DON’T MAKE THIS WEIRD. JUST DO TODAY.',
    'STILL THINKING ABOUT IT? COWARD.',
  ],
  clear: [
    'OKAY FINE, THAT WAS ACTUALLY CLEAN.',
    'UGH, I HATE THAT I’M PROUD OF YOU.',
    'WAIT YOU’RE ACTUALLY DOING THESE??',
    'NOT TERRIBLE. DON’T GET COCKY.',
    'YOUR LEGS ARE GONNA HATE ME TOMORROW. GOOD.',
    'FINE, I’LL ADMIT IT — YOU’RE LOCKED IN.',
    'ONE LESS EXCUSE. KEEP MOVING.',
  ],
  remove: [
    'SKIPPING IT? COWARD. FINE.',
    'OH TOO HARD FOR YOU? COOL COOL.',
    'DELETE ALL OF THEM WHY DON’T YOU.',
    'BOLD MOVE RUNNING AWAY FROM ONE EXERCISE.',
    'FINE. I DIDN’T EVEN LIKE THAT ONE EITHER.',
  ],
  swap: [
    'PICKY LITTLE GREMLIN, AREN’T YOU.',
    'YOU CAN’T SHUFFLE AWAY FROM EFFORT FOREVER.',
    'FINE, HERE’S ANOTHER ONE. CRY ABOUT IT.',
    'OH EXCUSE ME, YOUR ROYAL HIGHNESS.',
  ],
  undo: [
    'CAUGHT YOURSELF CHEATING, HUH?',
    'HONESTY? DISGUSTING. RESPECT.',
    'YEAH, I SAW THAT ACCIDENTAL TAP.',
  ],
  victory: [
    'UGH. FINE. YOU ACTUALLY CRUSHED IT.',
    'I HATE THAT I RESPECT YOU RIGHT NOW.',
    'OKAY DAMN, YOU SHOWED UP. SEE YOU TOMORROW.',
    'NOT BAD FOR SOMEONE WHO ALMOST SKIPPED.',
    'TODAY IS IN THE BAG. DON’T RUIN IT TOMORROW.',
  ],
};

/** Probability the mascot chimes in for each action (keeps it occasional & punchy) */
const TRIGGER_CHANCE: Record<QuipTrigger, number> = {
  menu: 0.75,
  clear: 0.42,
  remove: 0.7,
  swap: 0.48,
  undo: 0.65,
  victory: 1,
};

export function pickQuip(trigger: QuipTrigger, force = false): string | null {
  if (!force && Math.random() > TRIGGER_CHANCE[trigger]) {
    return null;
  }
  const pool = QUIPS[trigger];
  return pool[Math.floor(Math.random() * pool.length)];
}
