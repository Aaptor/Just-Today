export type QuipTrigger =
  | 'menu'
  | 'clear'
  | 'remove'
  | 'swap'
  | 'undo'
  | 'victory';

const QUIPS: Record<QuipTrigger, string[]> = {
  menu: [
    'OI. STOP FAFFING ABOUT AND PRESS START.',
    'LOOK WHO FINALLY CRAWLED OFF THE SOFA, MATE.',
    'DON’T BOTTLE IT NOW, BRUV.',
    'YEAH YEAH, YOU’RE “KNACKERED”. DO IT ANYWAY.',
    'I HATE HOW MUCH I WANT YOU TO SMASH THIS.',
    'IF YOU CLOSE THIS TAB I’M HAVING A WORD.',
    'STOP STARING AT ME AND MOVE YOUR ARSE.',
    'STILL THINKING ABOUT IT? PROPER COWARD.',
  ],
  clear: [
    'FAIR PLAY, THAT WAS ACTUALLY DECENT.',
    'BLOODY HELL, YOU’RE ACTUALLY DOING THEM??',
    'PROPER GRAFT THAT. DON’T GET COCKY.',
    'UGH, I HATE THAT I’M PROUD OF YOU, MATE.',
    'ABSOLUTE UNIT BEHAVIOUR. KEEP MOVING.',
    'NOT RUBBISH. CRACK ON TO THE NEXT ONE.',
    'YOUR LEGS ARE GONNA BE WRECKED TOMORROW. GOOD.',
  ],
  remove: [
    'SKIPPING IT? PROPER BOTTLED IT, MATE.',
    'ARE YOU TAKING THE PISS? FINE, SKIP IT.',
    'OH TOO MUCH GRAFT FOR YOU? COOL COOL.',
    'DELETE ALL OF THEM WHY DON’T YOU, BRUV.',
    'FINE. THAT ONE WAS RUBBISH ANYWAY.',
  ],
  swap: [
    'PICKY LITTLE GREMLIN, AREN’T YOU.',
    'STOP FAFFING WITH SHUFFLE AND CRACK ON.',
    'FINE, HERE’S ANOTHER ONE. CRY ABOUT IT, BRUV.',
    'OH EXCUSE ME, YOUR ROYAL HIGHNESS.',
  ],
  undo: [
    'CAUGHT YOURSELF TAKING THE PISS, HUH?',
    'HONESTY? DISGUSTING. FAIR PLAY.',
    'YEAH, I SAW THAT CHEEKY LITTLE MISCLICK.',
  ],
  victory: [
    'BLOODY HELL. FAIR PLAY, YOU ACTUALLY SMASHED IT.',
    'I HATE THAT I RESPECT YOU RIGHT NOW, MATE.',
    'PROPER GRAFT TODAY. SORTED. SEE YOU TOMORROW.',
    'NOT BAD FOR SOMEONE WHO NEARLY BOTTLED IT.',
    'ABSOLUTE UNIT. DON’T RUIN IT TOMORROW.',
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
