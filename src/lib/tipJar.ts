import type { SupporterPerks } from '../types';

export interface CliveTipTier {
  id: 'title' | 'girlfriend' | 'overlord';
  amountLabel: string;
  amountGbp: number;
  title: string;
  subtitle: string;
  perkSummary: string;
  cliveLine: string;
  /** Optional tier-specific Stripe Payment Link; falls back to TIP_JAR_BASE_URL */
  url?: string;
}

/**
 * Paste your Ko-fi (e.g. 'https://ko-fi.com/yourname'),
 * Buy Me a Coffee (e.g. 'https://buymeacoffee.com/yourname'),
 * or Stripe Payment Link here to activate live checkout!
 */
export const TIP_JAR_BASE_URL = '';

export const OVERLORD_BONUS_POINTS = 5000;

export const CUSTOM_TITLE_PRESETS = [
  'HEAD OF PE (REAL)',
  'CHIEF BOTTLEJOB',
  'CONE MONITOR',
  'SIR CLIVE ’98',
  'DIVORCED LEGEND',
  'FLAT 4B EMPEROR',
];

export const SHARON_BOYFRIEND_QUIPS = [
  'Can’t hang about, champ — Sharon from Accounts is making shepherd’s pie and she genuinely respects my 2009 Astra.',
  'Tell Carol I’m completely thriving. Sharon didn’t even complain when I timed her unloading the Tesco shop.',
  'Bit softer on the whistle today, sunshine — Sharon says shouting makes my forehead vein look like a road map.',
  'Got a proper bird now, mate. Sharon from Accounts. Still doing shorts in November, obviously, though she bought me thermal socks.',
  'Sharon says you lot actually work pretty hard. Soft liberal talk if you ask me, but I’m not arguing before date night at Nando’s.',
];

export const CLIVE_TIP_TIERS: CliveTipTier[] = [
  {
    id: 'title',
    amountLabel: '£2',
    amountGbp: 2,
    title: 'CUSTOM TITLE FOR CLIVE',
    subtitle: 'REWRITE HIS NAMEPLATE EVERYWHERE IN THE APP',
    perkSummary:
      'Unlocks a custom title (up to 24 chars) displayed on Clive’s cover portrait, Wardrobe plinth & Share Cards.',
    cliveLine:
      'Finally peeling “Acting” off my door after twenty-two years?! Careful what you type, sunshine — I’m framing it.',
    url: 'https://buy.stripe.com/28E14n3zre4e7j9gX728807',
  },
  {
    id: 'girlfriend',
    amountLabel: '£4',
    amountGbp: 4,
    title: 'BUY CLIVE A GIRLFRIEND',
    subtitle: 'UNLOCK “SHARON FROM ACCOUNTS” IN-APP',
    perkSummary:
      'Pins a “♥ TAKEN · SHARON” badge on Clive’s portrait & Wardrobe + unlocks smug boyfriend quips about moving on from Carol.',
    cliveLine:
      'A proper girlfriend?! Sharon from Accounts?! Tell my ex-wife Carol I’m thriving and I didn’t even need her bloody Dualit toaster!',
    url: 'https://buy.stripe.com/7sY00j1rj6BM9rhfT328806',
  },
  {
    id: 'overlord',
    amountLabel: '£7',
    amountGbp: 7,
    title: 'FULL PE OVERLORD BUNDLE',
    subtitle: 'CUSTOM TITLE + SHARON + 5,000 WARDROBE PTS',
    perkSummary:
      'Unlocks Custom Title, Sharon from Accounts, a permanent ★ SUPPORTER seal, plus +5,000 pts to humiliate Clive immediately.',
    cliveLine:
      'Custom title, a bird from Accounts, AND five grand of novelty torture gear?! Bloody hell, you’ve bought the entire PE department.',
    url: 'https://buy.stripe.com/6oUaEXb1Tf8ieLB8qB28805',
  },
];

export function getTipCheckoutUrl(tier: CliveTipTier): string | null {
  const raw = (tier.url || TIP_JAR_BASE_URL).trim();
  if (!raw) return null;
  return raw;
}

/**
 * Offline supporter code redemption (put the matching code in your Ko-fi /
 * Buy Me a Coffee / Stripe thank-you message so buyers unlock instantly with zero login).
 */
export function redeemSupporterCode(
  rawCode: string,
  current: SupporterPerks
): {
  ok: boolean;
  nextPerks: SupporterPerks;
  bonusPoints: number;
  message: string;
} {
  const code = rawCode.trim().toUpperCase().replace(/\s+/g, '');

  if (code === 'CLIVE-TITLE' || code === 'TITLE') {
    return {
      ok: true,
      nextPerks: {
        ...current,
        hasCustomTitle: true,
        customTitle: current.customTitle || 'HEAD OF PE (REAL)',
      },
      bonusPoints: 0,
      message: 'Custom Title unlocked! Type whatever you want on Clive’s nameplate below.',
    };
  }

  if (code === 'CLIVE-SHARON' || code === 'SHARON') {
    return {
      ok: true,
      nextPerks: {
        ...current,
        hasGirlfriend: true,
      },
      bonusPoints: 0,
      message: '♥ Sharon from Accounts unlocked! Clive is now insufferably smug about being taken.',
    };
  }

  if (code === 'CLIVE-BOSS' || code === 'OVERLORD') {
    const grantBonus = !current.bonusClaimed;
    return {
      ok: true,
      nextPerks: {
        ...current,
        hasCustomTitle: true,
        customTitle: current.customTitle || 'PE OVERLORD',
        hasGirlfriend: true,
        hasOverlordBundle: true,
        bonusClaimed: true,
      },
      bonusPoints: grantBonus ? OVERLORD_BONUS_POINTS : 0,
      message: grantBonus
        ? '★ Full PE Overlord Bundle unlocked! Custom Title + Sharon + 5,000 Wardrobe pts added!'
        : '★ Full PE Overlord Bundle active! (5,000 bonus pts already claimed.)',
    };
  }

  return {
    ok: false,
    nextPerks: current,
    bonusPoints: 0,
    message: 'Unrecognised code. Check your receipt thank-you note and try again.',
  };
}
