export type QuipTrigger =
  | 'menu'
  | 'clear'
  | 'remove'
  | 'swap'
  | 'undo'
  | 'victory';

const QUIPS: Record<QuipTrigger, string[]> = {
  menu: [
    'Name’s Clive. I give you three minutes before you bottle it.',
    'Go on then, press Start. Give me a good laugh, mate.',
    'Don’t worry, nobody expects you to finish anyway.',
    'Back again? Bold of you to pretend today’s different, bruv.',
    'Still staring at the menu? Classic you.',
    'I’ve already got a fiver on you closing this tab.',
    'Clive here. Just making sure you bottle it on schedule, mate.',
    'Big talk opening the app. Shame about the follow-through, bruv.',
  ],
  clear: [
    'Beginner’s luck. Form looked proper dodgy too.',
    'Alright, don’t throw yourself a parade over one set, mate.',
    'Bet you five quid you bottle the next one.',
    'Ugh. Annoying. Keep going then, see if I care.',
    'That barely counted, bruv. Do the next one properly.',
    'Stop earning points. I know what you spend them on.',
    'Oh brilliant, now you’re gonna get all chuffed with yourself.',
    'Half-rep at best. I’m docking you marks in my head, mate.',
  ],
  remove: [
    'HAHA! Knew it! Bottled it already, mate!',
    'Classic. Skipping the hard bit. Called it.',
    'There it is. Music to my ears, bruv.',
    'Oh, too much graft? Shocker. Keep deleting them.',
    'Pay up! Told myself you’d bin that one.',
    'Lovely stuff. Delete the rest while you’re at it, mate.',
  ],
  swap: [
    'Shuffling for an easier one? Pathetic, mate.',
    'Won’t save you, bruv. You’ll still bottle it.',
    'Oh, looking for a nap instead? Keep tapping shuffle.',
    'Spin the wheel all you like, none of ’em say “sit down”.',
    'Fussy little mug, aren’t you? Just admit you’re knackered.',
  ],
  undo: [
    'Caught yourself cheating, did we?',
    'Oh look, suddenly feeling guilty. Hilarious.',
    'Don’t bother undoing it, you’re quitting in five anyway.',
    'Sneaky little tap, mate. Good thing Clive’s watching.',
    'Yeah, thought that clear looked proper dodgy, bruv.',
  ],
  victory: [
    'Fine. Take your bloody points. Don’t you dare spend them on my face.',
    'Fluke. Absolute fluke. You won’t manage it tomorrow, mate.',
    'I hate this app. Stop looking so smug, bruv.',
    'Great, now you can afford more rubbish to stick on my head. Brilliant.',
    'Okay, fair play—NO. Actually, no. Pure luck. Clear off.',
    'Unbelievable. Don’t come crying to Clive when your legs fall off tomorrow.',
    'Right, whatever. Enjoy your little points. I’m doubling my bet you flake tomorrow.',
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
    setup: 'Name’s Clive. Right, let me have a quick look at you...',
    punchline:
      'Yeah, I’ve seen wetter dishcloths with more grit. I give you four minutes before you bottle it, mate.',
    dropOff: '*sigh* ...go on then. prove me wrong. you won’t.',
  },
  {
    sting: 'hang on...',
    stamp: 'EASY MONEY',
    setup: 'Clive here. Hold still while I check what I’m dealing with...',
    punchline:
      'Bloody hell. I’ve got ten quid saying you quit before set two, bruv.',
    dropOff: '*sigh* ...off you pop then. try to ruin my bet.',
  },
  {
    sting: 'no way.',
    stamp: 'NO CHANCE',
    setup:
      'Wait—you’re today’s challenger? I’m Clive, and I’m already laughing.',
    punchline:
      'You look knackered just opening the app, mate. Zero chance you clear the board.',
    dropOff: '*sigh* ...go on, pick your settings. prove Clive wrong.',
  },
  {
    sting: 'seriously?',
    stamp: 'BOTTLE JOB',
    setup:
      'Right, I’m Clive. Let’s have a proper look at this heroic specimen...',
    punchline:
      'Tragic. Absolute bottle job waiting to happen. I’ll grab the popcorn, bruv.',
    dropOff: '*sigh* ...down you go. shock me. I dare you.',
  },
  {
    sting: 'oh. brilliant.',
    stamp: 'FIVE MINUTES TOPS',
    setup: 'Clive’s the name. Judging you is the game. And blimey...',
    punchline:
      'I’ve seen tea bags hold up better under pressure, mate. Five minutes tops.',
    dropOff: '*sigh* ...alright. let’s see you try, then.',
  },
  {
    sting: 'wait a sec...',
    stamp: 'BAD ODDS',
    setup: 'I’m Clive. Sorry, I just had to see this disaster up close...',
    punchline:
      'You’re definitely skipping half the workout and hiding on the sofa, bruv. Called it.',
    dropOff: '*sigh* ...go on then. shut me up if you can.',
  },
];

export function pickGrabScript(): GrabCutsceneScript {
  return GRAB_SCRIPTS[Math.floor(Math.random() * GRAB_SCRIPTS.length)];
}
