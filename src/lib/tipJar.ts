import type { EntitlementSource, SupporterPerks } from '../types';
import { grantEntitlement, OVERLORD_BONUS_POINTS } from './entitlements';

export { OVERLORD_BONUS_POINTS };

export interface CliveTipTier {
  id: 'title' | 'girlfriend' | 'overlord';
  amountLabel: string;
  amountGbp: number;
  pointPrice?: number;
  title: string;
  subtitle: string;
  perkSummary: string;
  cliveLine: string;
  /** Optional tier-specific Stripe Payment Link; falls back to TIP_JAR_BASE_URL */
  url?: string;
}

export const TIP_JAR_BASE_URL = '';

export const CUSTOM_TITLE_PRESETS = [
  'HEAD OF PE (REAL)',
  'CHIEF BOTTLEJOB',
  'CONE MONITOR',
  'SIR CLIVE ’98',
  'DIVORCED LEGEND',
  'FLAT 4B EMPEROR',
  'BLEEP TEST KING',
  'ASTRA DRIVER',
];

export const SHARON_BOYFRIEND_QUIPS = [
  'Can’t hang about, champ — Sharon from Accounts is making shepherd’s pie and she genuinely respects my 2009 Astra.',
  'Tell Carol I’m completely thriving. Sharon didn’t even complain when I timed her unloading the Tesco shop.',
  'Bit softer on the whistle today, sunshine — Sharon says shouting makes my forehead vein look like a road map.',
  'Got a proper bird now, mate. Sharon from Accounts. Still doing shorts in November, obviously, though she bought me thermal socks.',
  'Sharon says you lot actually work pretty hard. Soft liberal talk if you ask me, but I’m not arguing before date night at Nando’s.',
];

export const SHARON_WARDROBE_REACTIONS = [
  'Honestly Clive, it brings out your eyes — stop whinging.',
  'Oh bless you, you look smashing in that, love. Keep it on for Accounts.',
  'Don’t listen to him — he secretly loves the attention.',
  'Much better than that stained 2007 polo shirt he wears to Nando’s.',
  'I’m taking a photo of this for Brenda in HR immediately.',
];

export const SHARON_POKE_INTERVENTIONS = [
  'Clive! Stop bellowing at people — Brenda from HR is literally down the corridor!',
  'Pack it in, Clive! You’re a forty-five-year-old man having a strop over a forehead poke.',
  'Language, Clive! One more rant about liberals and you’re sleeping in the Vauxhall Astra tonight.',
  'Oh for God’s sake Clive, stop threatening people with the bleep test — your knee clicks when you stand up!',
  'Clive, shut up and take a breath. Remember what the nurse said about your blood pressure and that forehead vein!',
  'Put your hand down, Clive! You’re embarrassing both of us — acting worse than Year 8 on a wet Friday.',
  'Honestly Clive, no wonder HR had you in that sensitivity seminar on Tuesday. Calm yourself down!',
];

export const SHARON_VICTORY_QUIPS = [
  'Well done love! Ignore Clive — he got winded carrying a ream of A4 paper to Accounts this morning.',
  'Cracking session! I’ve told Clive to let you off the extra laps, though he’s still glaring at his stopwatch.',
  'Proper shift, that. If Clive gives you any cheek, remind him I still beat his Tesco unloading time.',
];

export const SHARON_BOARD_QUIPS: Record<
  'clear' | 'swap' | 'remove' | 'undo',
  string[]
> = {
  clear: [
    'Lovely form, love — Clive couldn’t manage two of those without his knee clicking.',
    'Smashing set! Ignore Clive glaring at his stopwatch, he’s just waiting for his tea.',
    'Proper work, that. Don’t tell Clive, you look ten times fitter than his ’98 trials photo.',
  ],
  swap: [
    'Swapping that one? Sensible — Clive’s back went out just looking at the kettlebell.',
    'Good call, love. Clive pretends he loves that move, then hides in the PE cupboard.',
  ],
  remove: [
    'Taking that one off? Fair enough love, I won’t tell him if you don’t.',
    'Go on, skip it — Clive’s busy moaning about the staffroom fridge anyway.',
  ],
  undo: [
    'Don’t worry love, Clive’s not even looking — he’s checking his hairline in his phone.',
    'Caught yourself before Clive did. Safe with me, sunshine.',
  ],
};

export const SHARON_INTERRUPT_ASIDES = [
  'Clive, leave them alone — they’re already giving it everything!',
  'Don’t be such a jobsworth, Clive, they’re doing brilliantly.',
  'Sorry love — he gets bossy when he hasn’t had his four-sugar tea.',
];

export const SHARON_DESK_ASIDES: Record<string, string> = {
  trials: 'He told me he scored a hat-trick at those trials. Wait till he gets home.',
  bleep: 'I’ve seen him use Tipp-Ex on his own timesheets in Accounts. Classic Clive.',
  shorts: 'He wears two pairs of thermal pants under those shorts. I do the washing.',
  crate: 'Half the school avoids that bin like a biohazard — I’ve told him to bin it.',
  mug: 'He actually washes that mug once a month. I bought him a coaster and he binned it.',
  incident: 'Oh Clive… you swore to me that polo shirt ripped on a filing cabinet!',
};

export const SHARON_LOADER_MESSAGES = [
  'SHARON: GOOD LUCK LOVE — IGNORE HIS WHISTLE!',
  'SHARON: YOU’VE GOT THIS! HE’S JUST BEING DRAMATIC.',
];

export function pickSharonBoardQuip(
  trigger: 'clear' | 'swap' | 'remove' | 'undo'
): string {
  const pool = SHARON_BOARD_QUIPS[trigger];
  return pool[Math.floor(Math.random() * pool.length)];
}

const GRAND_TITLE_RE =
  /\b(HEAD|SIR|KING|LORD|BOSS|EMPEROR|OVERLORD|LEGEND|COACH|GOD|MASTER|CAPTAIN|PRO|CHAMP)\b/i;
const CHEEKY_TITLE_RE =
  /\b(BOTTLE|MELT|BALD|CONE|LOSER|DIVORCED|CLOWN|FRAUD|RAT|BIN|ASTRA|DONKEY|MUG|FOOL|BELL|TOSS|PRAT)\b/i;

export type CustomTitleQuipContext =
  | 'menu'
  | 'clear'
  | 'victory'
  | 'wardrobe'
  | 'desk'
  | 'set';

/**
 * Generates reactive Mr. Clive voicelines remarking directly on his new custom title.
 */
export function pickCustomTitleQuip(
  rawTitle: string,
  context: CustomTitleQuipContext
): string {
  const title = rawTitle.trim().toUpperCase();
  if (!title) {
    return 'Back to plain Mr. Clive, is it? Suits me fine — proper department standards.';
  }

  const isGrand = GRAND_TITLE_RE.test(title);
  const isCheeky = CHEEKY_TITLE_RE.test(title);

  if (context === 'set') {
    if (isCheeky) {
      return `“${title}”?! Very bloody funny, sunshine. You’re doing Set 2 till your arms drop off for that.`;
    }
    if (isGrand) {
      return `“${title}” — about bloody time someone showed proper respect for 1998 county-trial authority!`;
    }
    return `“${title}”?! Right, I’ve laminated it onto the PE cupboard door. Address me properly from now on, champ.`;
  }

  if (context === 'wardrobe') {
    const pool = [
      `Oi! Get your grubby mitts off “${title}” before I make you run laps till you spew.`,
      `Show a bit of respect — you’re poking “${title}” right now, not some supply teacher.`,
      `Already had the staffroom laughing at “${title}” all morning. Now you’re sticking hats on me too?`,
    ];
    return pool[Math.floor(Math.random() * pool.length)];
  }

  if (context === 'desk') {
    if (isCheeky) {
      return `Welcome to “${title}”’s office — hilarious prank with the door plaque, lad. Now stop snooping in my files.`;
    }
    return `Welcome to “${title}”’s PE office. Finally peeled “Acting” off the door — admire the files and don’t touch my bottom drawer.`;
  }

  if (context === 'clear') {
    const pool = [
      `Ticked off “${title}”’s clipboard. Keep shifting your arse, champ.`,
      `Not bad — “${title}” is mildly impressed, though I’d have done it twice as fast in ’98.`,
      `Proper graft, sunshine. Almost worthy of training under “${title}”.`,
    ];
    return pool[Math.floor(Math.random() * pool.length)];
  }

  if (context === 'victory') {
    const pool = [
      `Whistle’s blown — full time. Obviously you’ve got “${title}”’s god-tier PE coaching to thank for dragging your arse across the line.`,
      `Tidy shift, champ. “${title}” approves — don’t tell the staffroom I said anything nice.`,
      isCheeky
        ? `Fair play, you survived. Still not forgiving you for naming me “${title}”, mind.`
        : `Look at those results under “${title}”. Half the schools in the county would kill for my touchline presence.`,
    ];
    return pool[Math.floor(Math.random() * pool.length)];
  }

  // 'menu'
  const menuPool = [
    `Address me as “${title}” from now on, sunshine. Already laminated it onto the PE office door.`,
    `If you think slapping “${title}” on my nameplate gets you out of Failure Mode, you’re having a bloody laugh.`,
    `Half the staffroom won’t stop calling me “${title}” now. Kit on and stop pissing about.`,
    `“${title}” on the door, shorts in November, Level 11.2 on the binder. Pure pedigree, champ.`,
    ...(isGrand
      ? [
          `“${title}” — finally a title worthy of my 1998 county-trial aura. Hit Start, lad.`,
        ]
      : []),
    ...(isCheeky
      ? [
          `Calling the Acting Head of PE “${title}”? Cheeky little weapon — press Start and pay for it on Set 2.`,
        ]
      : []),
  ];
  return menuPool[Math.floor(Math.random() * menuPool.length)];
}

export const CLIVE_TIP_TIERS: CliveTipTier[] = [
  {
    id: 'title',
    amountLabel: '£2',
    amountGbp: 2,
    pointPrice: 600,
    title: 'CUSTOM TITLE FOR CLIVE',
    subtitle: 'REWRITE HIS NAMEPLATE EVERYWHERE IN THE APP',
    perkSummary:
      'Unlocks a custom title (up to 24 chars) across Clive’s Home cover, Intro Cutscene stamp, Briefing Desk, Wardrobe plinth & Share Cards.',
    cliveLine:
      'Finally peeling “Acting” off my door after twenty-two years?! Careful what you type, sunshine — I’m framing it.',
    url: 'https://buy.stripe.com/28E14n3zre4e7j9gX728807',
  },
  {
    id: 'girlfriend',
    amountLabel: '£4',
    amountGbp: 4,
    title: 'BUY CLIVE A GIRLFRIEND',
    subtitle: 'UNLOCK “SHARON FROM ACCOUNTS” PIXEL CO-STAR',
    perkSummary:
      'Adds Sharon’s 2-colour pixel portrait on Home, Wardrobe & Share Cards, live Sharon reactions when you dress/poke Clive, Victory cameos & secret Desk Drawer Page 09.',
    cliveLine:
      'A proper girlfriend?! Sharon from Accounts?! Tell my ex-wife Carol I’m thriving and I didn’t even need her bloody Dualit toaster!',
    url: 'https://buy.stripe.com/7sY00j1rj6BM9rhfT328806',
  },
  {
    id: 'overlord',
    amountLabel: '£7',
    amountGbp: 7,
    pointPrice: 7500,
    title: 'FULL PE OVERLORD BUNDLE',
    subtitle: 'TITLE + SHARON + 3 GOLD ITEMS + 5,000 PTS',
    perkSummary:
      'Unlocks Custom Title, Sharon from Accounts, 3 exclusive PE Overlord Wardrobe items (1998 Gold coat, Overlord Crown, Gold Lanyard), Overlord prestige frames & +5,000 pts.',
    cliveLine:
      'Custom title, Sharon from Accounts, solid-gold PE kit, AND five grand of novelty gear?! Bloody hell, you’ve bought the entire department.',
    url: 'https://buy.stripe.com/6oUaEXb1Tf8ieLB8qB28805',
  },
];

export function getTipCheckoutUrl(tier: CliveTipTier): string | null {
  const raw = (tier.url || TIP_JAR_BASE_URL).trim();
  if (!raw) return null;
  return raw;
}

/**
 * Offline supporter code redemption backed by the Entitlements registry.
 */
export function redeemSupporterCode(
  rawCode: string,
  current: SupporterPerks,
  source: EntitlementSource = 'code'
): {
  ok: boolean;
  nextPerks: SupporterPerks;
  bonusPoints: number;
  message: string;
} {
  const code = rawCode.trim().toUpperCase().replace(/\s+/g, '');

  if (code === 'CLIVE-TITLE' || code === 'TITLE') {
    const { nextPerks, bonusPoints } = grantEntitlement(
      current,
      'custom-title',
      source
    );
    return {
      ok: true,
      nextPerks,
      bonusPoints,
      message:
        'Custom Title unlocked! Edit Clive’s nameplate below — it updates everywhere in the app.',
    };
  }

  if (code === 'CLIVE-SHARON' || code === 'SHARON') {
    const { nextPerks, bonusPoints } = grantEntitlement(
      current,
      'girlfriend-sharon',
      source
    );
    return {
      ok: true,
      nextPerks,
      bonusPoints,
      message:
        '♥ Sharon from Accounts unlocked! Check Clive’s cover, Wardrobe, Victory screen & Desk Drawer Page 09.',
    };
  }

  if (code === 'CLIVE-BOSS' || code === 'OVERLORD') {
    const { nextPerks, bonusPoints } = grantEntitlement(
      current,
      'pe-overlord',
      source
    );
    return {
      ok: true,
      nextPerks,
      bonusPoints,
      message:
        bonusPoints > 0
          ? '★ Full PE Overlord Bundle unlocked! Custom Title + Sharon + 3 exclusive Gold Wardrobe items + 5,000 pts!'
          : '★ Full PE Overlord Bundle active! Custom Title + Sharon + 3 exclusive Gold Wardrobe items unlocked.',
    };
  }

  return {
    ok: false,
    nextPerks: current,
    bonusPoints: 0,
    message: 'Unrecognised code. Check your receipt and try again.',
  };
}

/**
 * Unlocks a supporter perk permanently using high-milestone in-game workout points.
 * Saved in SUPPORTER_PERKS_KEY so it persists even across Reset Everything.
 */
export function purchasePerkWithPoints(
  tierId: CliveTipTier['id'],
  current: SupporterPerks,
  currentPoints: number
): {
  ok: boolean;
  nextPerks: SupporterPerks;
  pointsSpent: number;
  message: string;
} {
  const tier = CLIVE_TIP_TIERS.find((t) => t.id === tierId);
  if (!tier) {
    return {
      ok: false,
      nextPerks: current,
      pointsSpent: 0,
      message: 'Unknown perk tier.',
    };
  }

  const entId =
    tierId === 'title'
      ? 'custom-title'
      : tierId === 'girlfriend'
        ? 'girlfriend-sharon'
        : 'pe-overlord';

  if (
    (entId === 'custom-title' && current.hasCustomTitle) ||
    (entId === 'girlfriend-sharon' && current.hasGirlfriend) ||
    (entId === 'pe-overlord' && current.hasOverlordBundle)
  ) {
    return {
      ok: false,
      nextPerks: current,
      pointsSpent: 0,
      message: `${tier.title} is already unlocked permanently!`,
    };
  }

  if (!tier.pointPrice) {
    return {
      ok: false,
      nextPerks: current,
      pointsSpent: 0,
      message: `${tier.title} can’t be bought with points — unlock it via Stripe (${tier.amountLabel}).`,
    };
  }

  if (currentPoints < tier.pointPrice) {
    const needed = tier.pointPrice - currentPoints;
    return {
      ok: false,
      nextPerks: current,
      pointsSpent: 0,
      message: `Need ${needed.toLocaleString()} more pts to unlock ${tier.title} with points.`,
    };
  }

  const { nextPerks } = grantEntitlement(current, entId, 'points');
  return {
    ok: true,
    nextPerks,
    pointsSpent: tier.pointPrice,
    message: `★ ${tier.title} unlocked permanently for ${tier.pointPrice.toLocaleString()} pts! Stays unlocked even if you reset.`,
  };
}
