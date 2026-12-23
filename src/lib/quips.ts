export type QuipTrigger =
  | 'menu'
  | 'clear'
  | 'remove'
  | 'swap'
  | 'undo'
  | 'victory';

const QUIPS: Record<QuipTrigger, string[]> = {
  menu: [
    'Alright, get your kit on and stop pissing about. You’re lucky to have 1998 county-trial pedigree in your corner.',
    'Not cold out, mate — you’ve just got the circulation of a wet crisp. Look at me, shorts in November.',
    'Would’ve gone semi-pro if my hamstring hadn’t gone in ’98. Now press Start before I shove the bleep test up your arse.',
    'Everyone’s banging on about “wellness” and oat-milk bollocks these days. Bloody liberals ruined proper PE — back in my day we ran through dog shit and said thank you.',
    'I’d demonstrate the whole session myself, obviously, but I’m resting my rotator cuff and I’m not sweating through my good polo for you.',
    'No excuses, no bullshit notes from your mum. Whistle’s ready whenever you grow a pair, champ.',
    'Look alive. Forget your kit today and you’re doing burpees in the crusty lost-property plimsolls that smell like a dead badger.',
    'Country went completely soft the day those bloody leftists banned British Bulldog and started handing out participation ribbons. Hit Start, you melt.',
    'Bloody liberals on the school board tried to replace cross-country with “mindful stretching”. Over my dead body — get your kit on.',
    'Half the leftists in the staffroom couldn’t do three press-ups without crying to HR. Press Start and prove you’ve got a backbone.',
    'Got dragged into a two-hour “inclusive communication” seminar by HR yesterday just for calling Year 10 a shower of wet wipes. World’s gone completely mental — kit on.',
    'Everyone’s got a gluten intolerance, a bad aura, and a “mental health day” now. Back in ’98 you drank muddy tap water out of a hose and got on with it.',
    'Woke health-and-safety brigade banned leather medicine balls because one lad bruised his thumb. Pathetic — hit Start before I lose my rag.',
    'Staffroom lads ask how I keep this godlike physique at forty-five. Pure genetics, four sugars in my tea, and zero liberal nonsense.',
  ],
  clear: [
    'Not terrible, champ. Looked like you were about to shit a lung on the last two, mind — spotted it instantly.',
    'Passable. Back in ’98 that was literally what I did while waiting for the kettle to boil, but crack on.',
    'Decent graft, sunshine. Obviously my intimidating presence did eighty percent of the heavy lifting there.',
    'Six out of ten. Looked a bit like a newborn giraffe having a fit, though I suppose it counts.',
    'Ticked off the clipboard. Keep moving or we’re doing laps of the astroturf till you throw up your breakfast.',
    'Fair play, nearly looked like an actual human athlete for two seconds. Don’t let it go to your head.',
    'Acceptable. Still piss-poor compared to my Level 11.2 bleep test, obviously, which I did hungover.',
    'Better. See what happens when you stop faffing about and listen to a man who knows his shit?',
    'Proper graft, that — none of this soft liberal “listen to your body” bollocks. Keep moving.',
    'Bloody miracle — actual effort without asking for a safe space or a trigger warning. Carry on.',
  ],
  remove: [
    'Bottling that one? What a load of bollocks. Got a sick note from your mum too, have you?',
    'Funny how nobody ever bins the easy crap. Never ducked a drill in my life, personally — built different.',
    'Crossed it off my clipboard, you absolute lightweight. Don’t whine to me when you collapse at Level 3 on the bleep test.',
    'Too hard? Bloody hell. Soft leftists and their health-and-safety bollocks ruined this country — never had this pathetic whining in the nineties.',
    'Taking the soft arse option. Classic liberal sit-on-the-bench-picking-grass mentality.',
    'Fine, bin it. Just know I’m standing here in shorts judging every single life choice that led you here.',
    'Binning a proper compound drill? What next, non-contact rugby and oat milk at half-time? Bloody liberals.',
    'Dropping exercises like a snowflake asking HR for an ergonomic beanbag. Embarrassing, sunshine.',
  ],
  swap: [
    'Swapping drills already? Stop pissing about and lift something heavy, sunshine.',
    'Picking and choosing now, are we? Back in ’98 you did what the gaffer shouted or you got a Mitre football kicked at your arse.',
    'Hunting for something cushy? I can smell kit-forgetting bullshit from forty yards, mate.',
    'Everyone wants a “personalised” little safe-space routine now. Bloody leftists — sod off and do what’s on the board.',
    'Keep shuffling, champ. I’m sure the liberals down at the council have a nice gentle sit-down yoga class for your delicate little legs.',
    'Swapping again? Half this country can’t pick a lane without forming a bloody committee. Lift something heavy.',
  ],
  undo: [
    'Oi! Caught you tapping early, you sneaky little chancer. Nothing gets past the Head of PE.',
    'Thought you’d slip that bullshit past my whistle, did you? Back on the bloody line.',
    'Classic half-arsed shortcut merchant. Good job I’ve got eyes like a hawk and trust nobody.',
    'Knew you hadn’t done those reps. Stop bullshitting yourself and get back down there.',
    'Right, try again properly or it’s twenty minutes of cross-country in sideways pissing rain.',
    'Trying to bend the rules like a bloody leftist on the PTA? Back on the line, sunshine.',
  ],
  victory: [
    'Whistle’s blown — full time. Obviously you’ve got my god-tier PE coaching to thank for dragging your arse across the line.',
    'Not a bad shift, champ. Still piss-weak next to my 1998 county-trial pre-season, mind, but tidy enough.',
    'See what happens when you stop moaning and listen to a Level 11.2 bleep-test legend? Bloody results.',
    'Fair play, you actually finished without spewing. I’ll take ninety percent of the credit for keeping your head straight.',
    'Decent effort for the bottom set. Go drink some lukewarm tap water from the rusty drinking fountain, you’ve earned it.',
    'Properly done. Half the schools in this county would sell a kidney for my touchline presence.',
    'Full marks for not bottling it, sunshine. Same again tomorrow — and wash your bloody kit.',
    'See? Proper old-fashioned graft beats all that liberal wellness rubbish every single time. Still took ninety percent of my coaching, mind.',
    'Didn’t cry, didn’t file an HR complaint, didn’t ask for a participation ribbon. There might be hope for this country yet.',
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
  /** Beat 1: Clive introduces himself with outrageous crude PE-teacher hubris */
  setup: string;
  /** Beat 2: blunt, crude, patronizing PE-teacher roast */
  punchline: string;
  /** Beat 3: dismissive whistle/sigh as he sets you down */
  dropOff: string;
}

const GRAB_SCRIPTS: GrabCutsceneScript[] = [
  {
    sting: 'oi. hold on.',
    stamp: 'KIT INSPECTION',
    setup:
      'Mr. Clive. Acting Head of PE. Nearly signed semi-pro in ’98 before my hamstring went — so shut up and listen.',
    punchline:
      'Bloody hell, look at the state of you. Tuck your shirt in, stop breathing out of your arse, and try not to embarrass my department.',
    dropOff: '*whistle* ...right. off you jog, you melt.',
  },
  {
    sting: 'oi. eyes up here.',
    stamp: 'BLEEP TEST 11.2',
    setup:
      'Name’s Clive. Staffroom legend. Unverified Level 11.2 on the bleep test — no, you can piss off if you want to check the binder.',
    punchline:
      'I’d smash this whole workout myself in half the time, obviously, I’m just resting my knees and I refuse to sweat for free.',
    dropOff: '*sigh* ...go on then. try not to shit yourself.',
  },
  {
    sting: 'hang on a second.',
    stamp: 'COUNTY TRIALS ’98',
    setup:
      'Clive here. Shorts in November, whistle on the lanyard, zero patience for soft liberal bullshit.',
    punchline:
      'Don’t tell me you’re tired before we’ve even started — you’re built like an unbaked sausage roll. Proper reps or laps of the astroturf.',
    dropOff: '*sigh* ...line up. on my bloody whistle.',
  },
  {
    sting: 'wait right there.',
    stamp: 'PE DEPARTMENT',
    setup:
      'Morning, champ. Mr. Clive. Twenty years of shouting from the touchline with a clipboard and a mug of four-sugar sewage.',
    punchline:
      'No sick notes from home, no faffing about, and if you bottle it you’re running cross-country in the crusty lost-property plimsolls.',
    dropOff: '*sigh* ...alright. shift your arse, mate.',
  },
  {
    sting: 'excuse me, mate.',
    stamp: 'NATURAL ATHLETE',
    setup:
      'Clive. People always say I’ve still got the physique of a semi-pro centre-half. Pure genetics — none of this leftist oat-milk nonsense.',
    punchline:
      'Obviously I don’t expect a specimen like you to get anywhere near my level today. Just try not to pull a muscle tying your shoelaces.',
    dropOff: '*sigh* ...down you go. chop-chop.',
  },
  {
    sting: 'one second, sunshine.',
    stamp: 'CLIPBOARD CHECK',
    setup:
      'Mr. Clive — undisputed authority on form, grit, and freezing your bollocks off on a flooded rugby pitch.',
    punchline:
      'Just so we’re crystal clear: I can spot a half-arsed rep from the far end of the sports hall. Do it properly or we start again.',
    dropOff: '*whistle* ...right. let’s see this car crash then.',
  },
];

export function pickGrabScript(): GrabCutsceneScript {
  return GRAB_SCRIPTS[Math.floor(Math.random() * GRAB_SCRIPTS.length)];
}

const INTERRUPT_LINES: string[] = [
  'Blowing the whistle on that bullshit, champ. Last two reps were half-arsed — adding +1 extra set. Don’t argue with the ref.',
  'Hold on, sunshine. My stopwatch says you rushed that by twelve seconds. +1 extra set, or you’re running laps till you spew.',
  'Not having that piss-poor depth in my sports hall. Adding +1 set. Stop whining — builds character.',
  'Tapped complete awfully bloody fast there, didn’t we, mate? Pure bollocks. +1 extra set on the clipboard.',
  'Saw your knees wobble like a shitting dog on that final rep. Nothing escapes the Head of PE. +1 set — do it properly.',
  'Nice try, lad, we don’t stop just because your legs feel mildly spicy. +1 extra set. No notes from your mum.',
  'No liberal participation trophies in my sports hall, sunshine. +1 extra set — proper old-fashioned graft.',
  'What is this, a soft leftist protest? You don’t just knock off early because your legs ache. +1 extra set, now.',
  'Don’t give me that face — this isn’t an HR safe space, it’s my sports hall. +1 extra set on the board, sunshine.',
];

export function pickInterruptLine(): string {
  return INTERRUPT_LINES[Math.floor(Math.random() * INTERRUPT_LINES.length)];
}

export interface CliveReportCard {
  grade: 'U' | 'D-' | 'C+' | 'B-';
  gradeLabel: string;
  gradeNote: string;
  pacingNote: string | null;
  benchmark1998: string;
}

const CLIVE_1998_BENCHMARKS: string[] = [
  '412 PUSH-UPS IN A WOOL JUMPER',
  'LEVEL 11.2 BLEEP TEST (HUNGOVER)',
  '87 PULL-UPS ON A RUSTY CROSSBAR',
  '3-HOUR PLANK DURING OFSTED',
  'BENCHED THE SCHOOL MINIBUS',
  '600M SPRINT IN CRUSTY PLIMSOLLS',
  '1998 COUNTY TRIALS UNBEATEN',
];

const FAST_PACE_NOTES: string[] = [
  'Rushing off back to your oat-milk podcast, are we? Suspiciously quick.',
  'Finished that suspiciously fast, sunshine. Definitely skipped the eccentric.',
  'Trying to beat the dinner bell? Speed-running PE doesn’t fool the clipboard.',
];

const SLOW_PACE_NOTES: string[] = [
  'Took your sweet time — Year 9 netball’s waiting for the sports hall and carvery stops at three.',
  'Half an hour for that? My nan moves faster up the stairs at Aldi.',
  'Nearly had to lock you in the sports hall overnight. Pick up the pace next time.',
];

export function buildCliveReportCard(opts: {
  completedCount: number;
  plannedCount: number;
  isFailure: boolean;
  sessionSeconds?: number;
}): CliveReportCard {
  const { completedCount, plannedCount, isFailure, sessionSeconds } = opts;
  const benchmark1998 =
    CLIVE_1998_BENCHMARKS[
      Math.floor(Math.random() * CLIVE_1998_BENCHMARKS.length)
    ];

  if (completedCount <= 0) {
    return {
      grade: 'U',
      gradeLabel: 'UNGRADED',
      gradeNote: 'Zero effort. Lost-property plimsolls tomorrow.',
      pacingNote: null,
      benchmark1998,
    };
  }

  let pacingNote: string | null = null;
  if (typeof sessionSeconds === 'number' && sessionSeconds >= 0) {
    if (sessionSeconds < 120) {
      pacingNote =
        FAST_PACE_NOTES[Math.floor(Math.random() * FAST_PACE_NOTES.length)];
    } else if (sessionSeconds > 2100) {
      pacingNote =
        SLOW_PACE_NOTES[Math.floor(Math.random() * SLOW_PACE_NOTES.length)];
    }
  }

  if (completedCount < plannedCount) {
    return {
      grade: 'D-',
      gradeLabel: 'HALF-ARSED',
      gradeNote: 'Bottled it early. My coaching deserved better.',
      pacingNote,
      benchmark1998,
    };
  }

  if (isFailure) {
    return {
      grade: 'B-',
      gradeLabel: 'PASSABLE',
      gradeNote:
        'A* is strictly reserved for the 1998 County Trials squad. My coaching carried 90% of that.',
      pacingNote,
      benchmark1998,
    };
  }

  return {
    grade: 'C+',
    gradeLabel: 'ADEQUATE',
    gradeNote:
      'Not bad — clearly my touchline presence is rubbing off on you. Still miles off an A.',
    pacingNote,
    benchmark1998,
  };
}

const FAST_TAP_SUSPICION_LINES: string[] = [
  'Tapped Complete in {s}s? Aye, right. Eyes like a hawk, sunshine — I’m watching you.',
  '{s} seconds?! What did you do, blink at the floor? Logging this as unverified on the clipboard.',
  'Finished in {s}s? Pull the other one, champ. Classic bottom-set shortcut merchant.',
  '{s} seconds flat? Either you’re Olympic-grade or you’re bullshitting the Acting Head of PE.',
];

export function pickFastTapSuspicionLine(seconds: number): string {
  const clamped = Math.max(1, Math.round(seconds));
  const template =
    FAST_TAP_SUSPICION_LINES[
      Math.floor(Math.random() * FAST_TAP_SUSPICION_LINES.length)
    ];
  return template.replace('{s}', String(clamped));
}

const MUTE_OFFENDED_SOUND_LINES: string[] = [
  'Oh, sorry — is my whistle triggering your little sensory sensitivities?',
  'Muting the Acting Head of PE? Classic soft liberal move. Can’t handle constructive shouting.',
  'Turning me off?! You’d never have survived five minutes in my 1998 sports hall.',
  'Silencing authority now, are we? Fine. I’ll glare at you in total silence instead.',
];

const MUTE_OFFENDED_MUSIC_LINES: string[] = [
  'Turning off my motivational cassette? Bet you’re putting on some lo-fi oat-milk playlist instead.',
  'Muting the gym anthem?! That tape got me through the ’98 trials, you ungrateful melt.',
  'Fine, lift in dead silence like a bloody library. Soft.',
];

export function pickMuteOffendedLine(kind: 'sound' | 'music'): string {
  const pool =
    kind === 'music' ? MUTE_OFFENDED_MUSIC_LINES : MUTE_OFFENDED_SOUND_LINES;
  return pool[Math.floor(Math.random() * pool.length)];
}

const WARDROBE_BACKHANDED_LINES: string[] = [
  'Bit cheap, isn’t it? Still, with my ’98 bone structure I make it look alright.',
  'Spent {pts} pts on that? Dreadful taste, sunshine — lucky I’ve got the jawline to carry it.',
  'Tacky as hell, mate. Still, better than anything the Geography department wears.',
  'Hardly Savile Row, is it? Suppose a natural alpha can pull off any old tat.',
  'You actually paid {pts} pts for this? Fair play, even charity-shop clobber looks sharp on me.',
];

export function pickWardrobeBackhandedLine(cost: number): string {
  const filtered =
    cost > 0
      ? WARDROBE_BACKHANDED_LINES
      : WARDROBE_BACKHANDED_LINES.filter((l) => !l.includes('{pts}'));
  const line = filtered[Math.floor(Math.random() * filtered.length)];
  return line.replace('{pts}', cost.toLocaleString());
}
