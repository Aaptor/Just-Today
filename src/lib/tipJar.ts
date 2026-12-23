import type { EntitlementSource, SupporterPerks } from '../types';
import { grantEntitlement, OVERLORD_BONUS_POINTS } from './entitlements';

export { OVERLORD_BONUS_POINTS };

export interface CliveTipTier {
  id: 'title' | 'girlfriend' | 'overlord';
  amountLabel: string;
  amountGbp: number;
  pointPrice: number;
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
  'Leave him alone love, his forehead vein’s starting to pulse again!',
  'Clive, deep breaths — remember what the nurse said about your blood pressure.',
  'Honestly, poke him one more time and he’ll be sulking in the Astra all evening.',
];

export const SHARON_VICTORY_QUIPS = [
  'Well done love! Ignore Clive — he got winded carrying a ream of A4 paper to Accounts this morning.',
  'Cracking session! I’ve told Clive to let you off the extra laps, though he’s still glaring at his stopwatch.',
  'Proper shift, that. If Clive gives you any cheek, remind him I still beat his Tesco unloading time.',
];

export const CLIVE_TIP_TIERS: CliveTipTier[] = [
  {
    id: 'title',
    amountLabel: '£2',
    amountGbp: 2,
    pointPrice: 10000,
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
    pointPrice: 25000,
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
    pointPrice: 50000,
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
