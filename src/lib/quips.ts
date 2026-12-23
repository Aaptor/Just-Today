export type QuipTrigger =
  | 'menu'
  | 'clear'
  | 'remove'
  | 'swap'
  | 'undo'
  | 'victory';

const QUIPS: Record<QuipTrigger, string[]> = {
  menu: [
    'Alright, kit on, stop chatting. You’re lucky to have genuine 1998 county-trial pedigree in your corner.',
    'Not cold out, sunshine — you’re just not moving fast enough. Look at me, shorts in November.',
    'Would’ve gone semi-pro if my hamstring hadn’t gone in ’98. Anyway, press Start before I get the bleep test out.',
    'People in the staffroom ask how I stay this sharp. Natural athleticism, mate. Can’t teach it.',
    'I’d demonstrate the whole session myself, obviously, but I’m resting the rotator cuff for five-a-side.',
    'No excuses, no notes from your mum. Whistle’s ready whenever you are, champ.',
    'Look alive. If you forget your kit today it’s straight into the lost-property plimsolls.',
    'Always good to give back to the lower-ability group. Hit Start when you’re ready.',
    'Everything’s “wellness” and “mindfulness” these days. Back in my day we had cold mud and got on with it.',
    'Country went soft the day they started handing out participation medals, mate. Press Start.',
  ],
  clear: [
    'Not bad, champ. Bit sloppy on the last two, mind — nothing I didn’t spot instantly.',
    'Right, passable. Back in my county-trial days that was literally my warm-up, but crack on.',
    'Decent effort, sunshine. Obviously my coaching presence did half the heavy lifting there.',
    'Six out of ten. Would’ve been higher if you had my natural explosiveness, obviously.',
    'Ticked off the clipboard. Keep moving or we’re doing laps of the astroturf in the drizzle.',
    'Fair play, nearly looked athletic for a second. You’re welcome for the guidance.',
    'Acceptable. Don’t start celebrating yet — I hit Level 11.2 on the bleep test without breaking sweat.',
    'Better. See what happens when you actually listen to a trained professional?',
  ],
  remove: [
    'Skipping that one? Right, note from your mum is it? Unbelievable.',
    'Funny how nobody ever skips the easy bits. Never ducked a drill in my life, personally.',
    'Crossed it off my clipboard. Don’t come crying to me when you fail the bleep test, mate.',
    'Too tough? Bless. Suppose not everyone’s got semi-pro grit like yours truly.',
    'Taking the soft option. Classic bottom-set mentality, that.',
    'Fine, drop it. Just remember I’m standing here in shorts watching all of this.',
    'Skipping drills now? Health and safety gone mad, honestly. Never had this in the nineties.',
  ],
  swap: [
    'Swapping drills already? Stop faffing about and get on with it, sunshine.',
    'Picking and choosing now, are we? Back in ’98 you did what the gaffer wrote on the whiteboard.',
    'Looking for something lighter? Don’t worry, I can spot kit-forgetting energy a mile off.',
    'Keep shuffling, mate — I’m sure there’s a nice gentle stretch for you in there somewhere.',
    'Interesting choice. Not what a natural athlete like me would’ve picked, obviously, but carry on.',
    'Everyone wants a personalised routine these days. Back in ’98 you did what you were told and thanked the council.',
  ],
  undo: [
    'Oi! Caught you tapping early. Nothing gets past the Head of PE.',
    'Thought you’d sneak that past my whistle, did you? Back on the line, champ.',
    'Classic shortcut merchant. Good job I’ve got eyes like a hawk.',
    'Knew you hadn’t finished those reps. Honesty’s part of sportsmanship, mate.',
    'Right, back to it. Do it properly or it’s twenty minutes of cross-country.',
  ],
  victory: [
    'Whistle’s blown — full time. Obviously you’ve got my elite coaching standards to thank for that.',
    'Not a bad shift, champ. Nowhere near my 1998 county-trial numbers, mind, but tidy enough.',
    'See what happens when you listen to a man who hit Level 11.2 on the bleep test? Results.',
    'Fair play, you actually finished. I’ll take eighty percent of the credit for keeping your head in it.',
    'Decent effort for the lower set. Go grab a sip of lukewarm water, you’ve earned it.',
    'Properly done. Honestly, half the schools in this borough would kill for my supervision.',
    'Full marks for turning up, sunshine. Same again tomorrow — and bring proper trainers.',
  ],
};

/** Probability Clive chimes in for each action (keeps it occasional & punchy) */
const TRIGGER_CHANCE: Record<QuipTrigger, number> = {
  menu: 0.8,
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
  /** Beat 1: Clive introduces himself with narcissistic PE-teacher hubris */
  setup: string;
  /** Beat 2: maddeningly patronizing PE-teacher observation */
  punchline: string;
  /** Beat 3: dismissive whistle/sigh as he sets you down */
  dropOff: string;
}

const GRAB_SCRIPTS: GrabCutsceneScript[] = [
  {
    sting: 'oi. hold on.',
    stamp: 'KIT INSPECTION',
    setup:
      'Mr. Clive. Acting Head of PE. Nearly signed semi-pro in ’98 before my hamstring went — so listen closely.',
    punchline:
      'Honestly, you’re lucky to have someone of my pedigree watching over you today. Tuck your shirt in and try not to embarrass the department.',
    dropOff: '*whistle* ...right. off you jog, sunshine.',
  },
  {
    sting: 'oi. eyes up here.',
    stamp: 'BLEEP TEST 11.2',
    setup:
      'Name’s Clive. Staffroom legend. Unverified Level 11.2 on the bleep test — no, you don’t need to check the binder.',
    punchline:
      'I’d smash this whole workout myself in half the time, obviously, but I’m protecting my knees for Thursday five-a-side.',
    dropOff: '*sigh* ...go on then. show me what you’ve got, champ.',
  },
  {
    sting: 'hang on a second.',
    stamp: 'COUNTY TRIALS ’98',
    setup:
      'Clive here. Shorts in November, whistle on the lanyard, standards through the roof.',
    punchline:
      'Don’t tell me you’re tired before we’ve even started — you’re just not moving fast enough. Give me proper reps or it’s laps of the astroturf.',
    dropOff: '*sigh* ...line up. on my whistle.',
  },
  {
    sting: 'wait right there.',
    stamp: 'PE DEPARTMENT',
    setup:
      'Morning, champ. Mr. Clive. Twenty years of inspiring greatness from the touchline with a clipboard and a mug of instant coffee.',
    punchline:
      'No notes from home, no faffing about, and if you slack off you’re doing the next session in lost-property plimsolls.',
    dropOff: '*sigh* ...alright. get moving, mate.',
  },
  {
    sting: 'excuse me, mate.',
    stamp: 'NATURAL ATHLETE',
    setup:
      'Clive. People always say I’ve still got the physique of a semi-pro centre-half. Pure genetics, honestly.',
    punchline:
      'Obviously I don’t expect you to reach my level today — just try to keep the reps tidy while I time you.',
    dropOff: '*sigh* ...down you go. chop-chop.',
  },
  {
    sting: 'one second, sunshine.',
    stamp: 'CLIPBOARD CHECK',
    setup:
      'Mr. Clive — unofficial authority on form, grit, and cross-country in sideways rain.',
    punchline:
      'Just so we’re clear, I can spot a half-rep from the far end of the sports hall. Do it properly or we start again.',
    dropOff: '*whistle* ...right. let’s see it then.',
  },
];

export function pickGrabScript(): GrabCutsceneScript {
  return GRAB_SCRIPTS[Math.floor(Math.random() * GRAB_SCRIPTS.length)];
}

const INTERRUPT_LINES: string[] = [
  'Blowing the whistle on that one, champ. Last two reps were half-hearted — adding +1 extra set. Don’t argue with the referee.',
  'Hold on, sunshine. My stopwatch says you rushed that by twelve seconds. +1 extra set, or it’s two laps of the astroturf.',
  'Not having that depth in my sports hall. Adding +1 set. You’ll thank me when you’re half as fit as I was in ’98.',
  'Tapped complete a bit quick there, didn’t we, mate? Suspicious. +1 extra set on the clipboard.',
  'Saw a wobble on the final rep — nothing gets past the Head of PE. +1 set. Put some proper graft into it.',
  'Nice try, lad, but we don’t stop just because it feels mildly uncomfortable. +1 extra set. No notes from your mum.',
  'If I’d let standards slip like that at county trials I’d never have made the reserves bench. +1 extra set — crack on.',
  'No participation trophies in my sports hall, sunshine. +1 extra set — proper old-fashioned standards.',
];

export function pickInterruptLine(): string {
  return INTERRUPT_LINES[Math.floor(Math.random() * INTERRUPT_LINES.length)];
}
