export type QuipTrigger =
  | 'menu'
  | 'clear'
  | 'remove'
  | 'swap'
  | 'undo'
  | 'victory';

const QUIPS: Record<QuipTrigger, string[]> = {
  menu: [
    'Morning. Try not to take four-minute rests between sets today, yeah?',
    'Always happy to supervise. Frankly, someone has to.',
    'Oh, you’re training today? Lovely. I’ll get my stopwatch.',
    'Take your time. I’ve got a brisk walk to Pret later anyway.',
    'Saw your last effort. Bold choice calling that full range of motion.',
    'Back again? Good for you. Consistency is key, as I always say.',
    'Would join in myself, obviously, if not for a historic Year 10 shin splint.',
    'Just making sure standards don’t slip around here.',
  ],
  clear: [
    'Not bad. Bit quick on the lowering phase, if you’re asking me.',
    'Decent enough. We all have to start somewhere, don’t we.',
    'Right. Solid six out of ten. I’m being generous there.',
    'Fine. Though in 2014 I’d have done that cleaner and faster.',
    'Acceptable. Let’s see if the form holds up on the next one.',
    'Good effort. Little wobbly near the end, noticed that straight away.',
    'Fair enough. I’ll jot that down as “passable”.',
    'Mmm. Not how I’d have paced it, personally, but carry on.',
  ],
  remove: [
    'Ah. Giving that one a miss, are we? Noted.',
    'Interesting choice. Personally I never skip the tricky ones, but each to their own.',
    'Right, crossing that off my clipboard then.',
    'Oh, bit much for today? No judgement. Well, slight judgement.',
    'Funny how it’s always the proper ones that get removed.',
    'Totally fine. Some people prefer a lighter afternoon.',
  ],
  swap: [
    'Shopping around for a gentler option? Classic.',
    'Switching it out already? Just making a quick note of that.',
    'Interesting tactic. Let’s see if this one meets your approval.',
    'Bit particular today, aren’t we. Right, carry on.',
    'Fair enough. Wouldn’t want you breaking too much of a sweat.',
  ],
  undo: [
    'Ah, tapped that a touch early, did we? Thought so.',
    'Glad you caught that — I certainly did.',
    'Appreciate the honesty. Marking that down.',
    'Looked a bit swift to me, to be fair.',
    'Good call. Standards matter, even when nobody else is looking.',
  ],
  victory: [
    'Not bad at all. Bit wobbly on the finish, obviously, but we all start somewhere.',
    'Fair enough. Honestly, you only got through that because I was supervising.',
    'Decent work. Still wouldn’t quite pass muster at my old leisure centre, mind.',
    'Well done. Don’t get too carried away — keeping it up is the hard bit, as I tell everyone.',
    'Respectable. Reminds me a bit of my 2014 charity 5K, though mine was a hilly course.',
    'Lovely stuff. I’ll take partial credit for keeping your pace honest today.',
    'Pleasantly surprised, actually. Almost looked like you knew what you were doing.',
  ],
};

/** Probability Clive chimes in for each action (keeps it occasional & punchy) */
const TRIGGER_CHANCE: Record<QuipTrigger, number> = {
  menu: 0.78,
  clear: 0.45,
  remove: 0.72,
  swap: 0.5,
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
  /** Deadpan stamp on the lift frame */
  stamp: string;
  /** Beat 1: Clive introduces himself & sizes you up */
  setup: string;
  /** Beat 2: condescending unsolicited supervisor remark */
  punchline: string;
  /** Beat 3: dismissive sigh as he sets you down */
  dropOff: string;
}

const GRAB_SCRIPTS: GrabCutsceneScript[] = [
  {
    sting: 'oh. morning.',
    stamp: 'QUICK CHECK',
    setup:
      'I’m Clive. Ran a 34-minute 5K in 2014 — hilly course, slight headwind — so I tend to notice things.',
    punchline:
      'Just keeping an eye on your form today. Lot of people cut corners when nobody’s supervising. Not naming names.',
    dropOff: '*sigh* ...right. carry on then.',
  },
  {
    sting: 'hang on a sec.',
    stamp: 'FORM CHECK',
    setup:
      'Clive here. Just hold still a moment while I get a sense of what we’re working with.',
    punchline:
      'Mmm. Right. Well, let’s keep the reps controlled today, yeah? Quality over rushing off to make a brew.',
    dropOff: '*sigh* ...alright. off you go.',
  },
  {
    sting: 'ah. it’s you.',
    stamp: 'SUPERVISING',
    setup:
      'Morning. Clive — unofficial standards monitor. Somebody’s got to keep things proper around here.',
    punchline:
      'Don’t worry about impressing me, by the way. I’ve got very high standards. Just do what you can manage.',
    dropOff: '*sigh* ...go on then.',
  },
  {
    sting: 'one moment.',
    stamp: 'STOPWATCH READY',
    setup:
      'Name’s Clive. Would train alongside you myself, obviously, bar a rather stubborn Year 10 shin splint.',
    punchline:
      'Instead I’ll be timing your rests from here. Try not to wander off scrolling your phone between sets.',
    dropOff: '*sigh* ...down you go. do try.',
  },
  {
    sting: 'oh. lovely.',
    stamp: 'ASSESSMENT',
    setup:
      'Clive. Just popped in before my walk to Pret in my good trainers to make sure you’re taking this seriously.',
    punchline:
      'Honestly, half the people on here quit halfway through. Not saying you will, of course. Just statistically.',
    dropOff: '*sigh* ...right. let’s see then.',
  },
  {
    sting: 'wait a second.',
    stamp: 'STANDARDS',
    setup:
      'Clive here. No surname needed — one name’s plenty when you’ve got presence.',
    punchline:
      'Just a gentle reminder that half-reps don’t count, even if you tap the card really confidently.',
    dropOff: '*sigh* ...alright. carry on.',
  },
];

export function pickGrabScript(): GrabCutsceneScript {
  return GRAB_SCRIPTS[Math.floor(Math.random() * GRAB_SCRIPTS.length)];
}
