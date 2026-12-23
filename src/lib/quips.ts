export type QuipTrigger =
  | 'menu'
  | 'clear'
  | 'remove'
  | 'swap'
  | 'undo'
  | 'victory';

const QUIPS: Record<QuipTrigger, string[]> = {
  menu: [
    'Name’s Clive. Did a 5K in 2014, so I know a quitter when I see one.',
    'Go on then, press Start. I’ve got my stopwatch ready, mate.',
    'Not being rude, just realistic — nobody expects you to finish anyway.',
    'Back again? Lovable optimism, bruv. Truly.',
    'Still staring at the menu? Take your time, I’ve got a Pret run later.',
    'I’ve got a polite fiver on you closing this tab in ninety seconds.',
    'Clive here. Just popping in to keep standards high, mate.',
    'Would’ve done it myself, obviously, if not for my Year 10 shin splint.',
  ],
  clear: [
    'Not bad. Bit rushed on the lowering phase, if you’re asking me.',
    'Alright, don’t frame it on the wall, mate. It was one set.',
    'Hmm. Decent effort. Shame you’ll probably bottle the next one.',
    'Right, well, back in 2014 I’d have done that with a heavier kettlebell.',
    'Barely counted, bruv. Keep going then, see if I’m impressed.',
    'Stop racking up points. I know exactly what rubbish you buy with them.',
    'Oh lovely, now you’re going to get all chuffed with yourself.',
    'Solid 6 out of 10. I’m being generous there, mate.',
  ],
  remove: [
    'Aha. Called it. Classic strategic withdrawal, mate.',
    'Skipping the tricky one? Honestly, I respect the lack of shame.',
    'There it is. Clicking my stopwatch as we speak, bruv.',
    'Oh, slightly too spicy? Shocker. Keep deleting them.',
    'Lovely stuff. Feel free to bin the rest while you’re at it, mate.',
    'Exactly what I predicted. Not gloating, just deeply vindicated.',
  ],
  swap: [
    'Shuffling for an easier one? Very clever, mate. Didn’t notice at all.',
    'Won’t save you, bruv. They’re all actual exercise.',
    'Looking for “sit down with a biscuit”? Don’t think it’s in the deck.',
    'Spin the wheel all you like, Clive’s still taking notes.',
    'Bit fussy today, aren’t we? Just pick one and crack on.',
  ],
  undo: [
    'Caught yourself sneaking an early tap, did we?',
    'Oh look, a sudden burst of honesty. Marked it on my clipboard.',
    'Good call undoing that — my leisure-centre instincts spotted it immediately.',
    'Cheeky little misclick, mate. Good thing Clive’s supervising.',
    'Yeah, thought that clear looked suspiciously quick, bruv.',
  ],
  victory: [
    'Fine. Take your points. Please don’t spend them on my head.',
    'Beginner’s luck, mate. Proper fluke. Doubt you’ll manage it tomorrow.',
    'Right, well, don’t look so pleased with yourself. I ran a 34-minute 5K once.',
    'Brilliant, now you can afford another humiliating hat. Thrilled for you.',
    'Okay, fair play—actually no, the lighting was flattering. Clear off, bruv.',
    'Unbelievable. Enjoy your little points; I’m doubling my bet for tomorrow.',
    'Honestly? Annoyingly competent today. Don’t make a habit of it, mate.',
  ],
};

/** Probability Clive chimes in for each action (keeps it occasional & punchy) */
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

export interface GrabCutsceneScript {
  /** Split-second cold double-take text before Clive steps in */
  sting: string;
  /** Impact stamp on the lift frame */
  stamp: string;
  /** Beat 1: Clive introduces himself & sizes you up */
  setup: string;
  /** Beat 2: smug verdict where Clive bets against you */
  punchline: string;
  /** Beat 3: deadpan sigh daring you to prove him wrong */
  dropOff: string;
}

const GRAB_SCRIPTS: GrabCutsceneScript[] = [
  {
    sting: 'oh. it’s you.',
    stamp: 'CLIVE’S BET',
    setup: 'Name’s Clive. Ran a 34-minute 5K in 2014, so let me assess you...',
    punchline:
      'Hmm. Not being rude, just realistic — I give you four minutes before you bottle it, mate.',
    dropOff: '*sigh* ...go on then. prove me wrong. you won’t.',
  },
  {
    sting: 'hang on...',
    stamp: 'STOPWATCH OUT',
    setup: 'Clive here. Hold still a second while I check your form potential...',
    punchline:
      'Yeah, I’ve got a polite tenner saying you bail before set two, bruv.',
    dropOff: '*sigh* ...off you pop then. try to ruin my bet.',
  },
  {
    sting: 'oh. lovely.',
    stamp: 'HIGH STANDARDS',
    setup: 'Wait—you’re today’s athlete? I’m Clive. Unofficial gym monitor.',
    punchline:
      'You look slightly puffed just opening the app, mate. Zero chance you clear the board.',
    dropOff: '*sigh* ...go on, pick your settings. surprise me.',
  },
  {
    sting: 'seriously?',
    stamp: 'TOLD YOU SO',
    setup: 'Right, I’m Clive. Would train myself, obviously, bar a Year 10 shin splint...',
    punchline:
      'Anyway, looking at you, I’ve already rehearsed my smug “told you so” face, bruv.',
    dropOff: '*sigh* ...down you go. prove Clive wrong if you can.',
  },
  {
    sting: 'oh. right.',
    stamp: 'FIVE MINUTES TOPS',
    setup: 'Clive’s the name. Keeping standards up is the game. And blimey...',
    punchline:
      'I’ve seen tea bags show more backbone under pressure, mate. Five minutes tops.',
    dropOff: '*sigh* ...alright. let’s see what you’ve got, then.',
  },
  {
    sting: 'wait a sec...',
    stamp: 'BAD ODDS',
    setup: 'I’m Clive. Popped over before my walk to Pret just to check on you...',
    punchline:
      'You’re definitely skipping half the workout and making a brew instead, bruv. Called it.',
    dropOff: '*sigh* ...go on then. shut me up if you can.',
  },
];

export function pickGrabScript(): GrabCutsceneScript {
  return GRAB_SCRIPTS[Math.floor(Math.random() * GRAB_SCRIPTS.length)];
}
