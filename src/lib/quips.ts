export type QuipTrigger =
  | 'menu'
  | 'clear'
  | 'remove'
  | 'swap'
  | 'undo'
  | 'victory';

const QUIPS: Record<QuipTrigger, string[]> = {
  menu: [
    'Ah, splendid. Always rewarding to lend my calibre to a beginner’s routine.',
    'People often ask how I maintain this aura. Discipline, mostly. You’ll get there one day.',
    'Do take your time. I’m only squeezing this in before my recovery flat white at Pret.',
    'Technically my 2014 5K was 34:11 on my watch — hilly course — so I know a thing or two.',
    'Marvelous to see you trying again. Honestly, it’s rather sweet.',
    'One does what one can for the less conditioned. Press Start whenever you feel brave.',
    'I’d demonstrate myself, naturally, were I not preserving my knees after Year 10 cross-country.',
    'Always happy to elevate the room simply by being in it.',
  ],
  clear: [
    'Oh, how charming. A solid five and a half out of ten, I’d say.',
    'Not terrible at all. Obviously I’d have shown a touch more poise, but lovely try.',
    'Sweet little effort. Bit hasty on the eccentric, which I naturally spotted at once.',
    'Passable. Reminds me of my warm-up back in my Swindon leisure-centre era.',
    'Good for you. Truly adorable watching people discover effort for the first time.',
    'Right. Acceptable. Wouldn’t quite turn heads at my level, of course, but carry on.',
    'Well done — though frankly, my silent presence did half the heavy lifting there.',
    'A respectable amateur attempt. Do try to look slightly more composed on the next one.',
  ],
  remove: [
    'Ah, stepping aside from the challenging one. Wise to know one’s limits, I suppose.',
    'Personally I’ve never ducked a movement in my life, but we aren’t all built the same.',
    'Noted. Not everyone possesses a 34-minute 5K mentality, and that’s perfectly fine.',
    'Oh, too demanding? Bless. Feel free to curate a gentler afternoon for yourself.',
    'How predictable. Still, I admire the breezy lack of ambition.',
    'Crossing that off my mental clipboard. Some of us were simply forged differently.',
  ],
  swap: [
    'Browsing for something less taxing? One understands, truly.',
    'Switching already? I’d have simply mastered it on the first try, personally.',
    'Oh, how delightfully fussy. Take all the time you need.',
    'Do keep shuffling — I’m sure there’s a lovely light stretch in there somewhere.',
    'Interesting strategy. Not what an elite mind would choose, naturally, but proceed.',
  ],
  undo: [
    'Ah, slightly premature on that tap. Fortunately nothing gets past my eye.',
    'I did wonder. Good to see my high standards are finally rubbing off on you.',
    'Naturally I caught that immediately. Carry on, then.',
    'A touch optimistic with that clear, weren’t we. Happens to amateurs.',
    'Honesty is admirable, even when prompted by my silent disapproval.',
  ],
  victory: [
    'Oh, how lovely — you finished. Obviously you have my supervision to thank.',
    'Charming little session. Not quite my 2014 charity 5K standard, mind, but genuinely sweet.',
    'Well done. Frankly, my mere aura adds at least twenty percent to your output.',
    'Pleasantly competent. Don’t let it go to your head — true greatness takes years of Pret walks.',
    'Bravo, I suppose. Almost looked vaguely athletic near the end there.',
    'A tidy beginner’s triumph. I’ll graciously accept partial credit for keeping your standards intact.',
    'Splendid. You’re very welcome for the mentorship — most people would pay handsomely for this.',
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
  /** Beat 1: Clive introduces himself with outrageous hubris */
  setup: string;
  /** Beat 2: maddeningly pompous, patronizing observation */
  punchline: string;
  /** Beat 3: dismissive aristocratic sigh as he sets you down */
  dropOff: string;
}

const GRAB_SCRIPTS: GrabCutsceneScript[] = [
  {
    sting: 'ah. one moment.',
    stamp: 'VIP MENTORSHIP',
    setup:
      'Clive. Ran the 2014 Swindon 5K in 34:12 — hilly course, savage headwind — so you’re in rather rarefied company.',
    punchline:
      'Do try to appreciate having someone of my calibre oversee your little routine today. Most people only dream of this level of poise.',
    dropOff: '*sigh* ...right. off you potter, then.',
  },
  {
    sting: 'oh. good morning.',
    stamp: 'ELITE EYE',
    setup:
      'I’m Clive. No surname required — true gravitas rarely needs a second word.',
    punchline:
      'Honestly, it’s rather sweet seeing everyday folk give fitness a go. Just try to keep the reps dignified while I’m watching.',
    dropOff: '*sigh* ...carry on. do your modest best.',
  },
  {
    sting: 'hold still, please.',
    stamp: 'CALIBRE CHECK',
    setup:
      'Clive here. Would demonstrate the whole session myself, naturally, were I not protecting a historic Year 10 shin splint.',
    punchline:
      'Instead I’ll generously lend you my stopwatch and my impeccably high standards. Try not to look too out of breath.',
    dropOff: '*sigh* ...splendid. proceed.',
  },
  {
    sting: 'ah. it’s you.',
    stamp: 'HIGH STANDARDS',
    setup:
      'Morning. Clive — unofficial authority on form, tempo, and brisk walks to Pret in £180 trainers.',
    punchline:
      'Don’t fret about matching my athletic aura, obviously. Even a charming little amateur effort is better than nothing.',
    dropOff: '*sigh* ...right. off you go, then.',
  },
  {
    sting: 'excuse me.',
    stamp: 'AUDIENCE GRANTED',
    setup:
      'Name’s Clive. People often ask how I stay so composed around mediocre form. Breeding, mostly.',
    punchline:
      'Anyway, I’ve carved out ten precious minutes to elevate your workout with my presence. You’re welcome in advance.',
    dropOff: '*sigh* ...down you go. try to look tidy.',
  },
  {
    sting: 'one tiny second.',
    stamp: 'SUPERVISION',
    setup:
      'Clive. Former unofficial monitor at Swindon Leisure Centre — frankly they were intimidated by my clipboard.',
    punchline:
      'Just a polite reminder that I can spot a half-rep from forty yards, even through a phone screen. Standards matter.',
    dropOff: '*sigh* ...alright. let’s see this little attempt.',
  },
];

export function pickGrabScript(): GrabCutsceneScript {
  return GRAB_SCRIPTS[Math.floor(Math.random() * GRAB_SCRIPTS.length)];
}

const INTERRUPT_LINES: string[] = [
  'Hold everything. That final rep looked suspiciously hasty. Adding +1 extra set so you can finish with a shred of poise.',
  'Not so fast. My clip-on stopwatch says you wrapped up eleven seconds too early. One more set, if you please.',
  'I couldn’t in good conscience sign off on that depth. Adding +1 set. You’ll thank me for the standards later.',
  'You tapped complete awfully enthusiastically. Suspicious. Let’s add +1 extra set just to be thorough.',
  'Ah, noticed a slight wobble near the end there. Naturally nothing escapes me. +1 set — do try to look composed.',
  'Charming effort, truly, though a bit light for someone under my supervision. Adding +1 set. Carry on.',
  'Back in 2014 we didn’t stop just because it felt mildly warm. +1 extra set on the board.',
];

export function pickInterruptLine(): string {
  return INTERRUPT_LINES[Math.floor(Math.random() * INTERRUPT_LINES.length)];
}
