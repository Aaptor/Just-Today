import type {
  AvatarColor,
  AvatarConfig,
  AvatarEyewear,
  AvatarHeadgear,
  AvatarOutfit,
  OwnedAvatarItems,
} from '../types';

export interface ShopItem<T extends string> {
  value: T;
  label: string;
  price: number;
  annoyance: number; // 0 for defaults, 10–35 for hindrances
  reaction: string;  // Clive's salty/annoyed British reaction when you equip it on him!
}

export const COLOR_SHOP: ShopItem<AvatarColor>[] = [
  {
    value: 'volt',
    label: 'Original Grime',
    price: 0,
    annoyance: 0,
    reaction: 'Ah, marvellous. Back to a shade worthy of my stature.',
  },
  {
    value: 'magenta',
    label: 'Hot Pink',
    price: 150,
    annoyance: 15,
    reaction: 'Hot pink? On a silhouette of this calibre? Deeply unserious.',
  },
  {
    value: 'solar',
    label: 'Hi-Vis Yellow',
    price: 250,
    annoyance: 15,
    reaction: 'Hi-vis yellow? I command presence naturally; I hardly need reflectivity.',
  },
  {
    value: 'violet',
    label: 'Soft Pastel',
    price: 300,
    annoyance: 15,
    reaction: 'Soft lavender? Please. I cultivate gravitas, not a bath bomb.',
  },
  {
    value: 'cyan',
    label: 'Mint Fresh',
    price: 350,
    annoyance: 15,
    reaction: 'Mint? Frankly embarrassing. I am an authority figure, not mouthwash.',
  },
  {
    value: 'orange',
    label: 'Hazard Orange',
    price: 400,
    annoyance: 20,
    reaction: 'Hazard orange? Beneath my dignity. Though I still wear it better than most.',
  },
];

export const HEADGEAR_SHOP: ShopItem<AvatarHeadgear>[] = [
  {
    value: 'none',
    label: 'Bare Head',
    price: 0,
    annoyance: 0,
    reaction: 'Sensible. One does not gild perfection.',
  },
  {
    value: 'cone',
    label: 'Traffic Cone',
    price: 200,
    annoyance: 18,
    reaction: 'A traffic cone? I am a sporting visionary, not a municipal roundabout.',
  },
  {
    value: 'dunce',
    label: 'Dunce Cap',
    price: 400,
    annoyance: 24,
    reaction: 'A dunce cap? Rich, considering I’m the only credentialled athlete in the room.',
  },
  {
    value: 'sock',
    label: 'Soggy Sock',
    price: 650,
    annoyance: 28,
    reaction: 'Is that… damp? Honestly, the sheer collapse of decorum here is staggering.',
  },
  {
    value: 'anvil',
    label: '100kg Brick',
    price: 1100,
    annoyance: 32,
    reaction: 'A hundred kilos on my cranium? Childish. Thankfully my neck posture is elite.',
  },
  {
    value: 'clown',
    label: 'Clown Wig',
    price: 2000,
    annoyance: 35,
    reaction: 'A clown wig? How terribly juvenile. I am choosing to remain above this.',
  },
];

export const EYEWEAR_SHOP: ShopItem<AvatarEyewear>[] = [
  {
    value: 'none',
    label: 'Clear Face',
    price: 0,
    annoyance: 0,
    reaction: 'Good. My gaze is wasted behind novelty nonsense.',
  },
  {
    value: 'googly',
    label: 'Googly Eyes',
    price: 250,
    annoyance: 20,
    reaction: 'Googly eyes? You are defacing one of the most distinguished stares in fitness.',
  },
  {
    value: 'tape',
    label: 'Duct Tape',
    price: 450,
    annoyance: 26,
    reaction: 'Mmmph! Mmmph! (Silencing the only expert here! Utterly disgraceful!)',
  },
  {
    value: 'clown-nose',
    label: 'Squeaky Nose',
    price: 700,
    annoyance: 28,
    reaction: 'It squeaked. I heard it squeak. Kindly remove this immediately.',
  },
  {
    value: 'blindfold',
    label: 'Sleep Mask',
    price: 1200,
    annoyance: 32,
    reaction: 'A pastel sleep mask? How am I meant to critique your tempo blindfolded?',
  },
];

export const OUTFIT_SHOP: ShopItem<AvatarOutfit>[] = [
  {
    value: 'none',
    label: 'Nothing',
    price: 0,
    annoyance: 0,
    reaction: 'Finally. Restraint and taste — two qualities I champion daily.',
  },
  {
    value: 'bib',
    label: 'Baby Bib',
    price: 300,
    annoyance: 20,
    reaction: 'A baby bib? Truly pathetic humour. I’m almost embarrassed for you.',
  },
  {
    value: 'shackle',
    label: 'Ball & Chain',
    price: 550,
    annoyance: 24,
    reaction: 'A ball and chain? A rather crude attempt to handicap superior genetics.',
  },
  {
    value: 'sign',
    label: 'WRONG Sign',
    price: 900,
    annoyance: 28,
    reaction: 'Factually inaccurate. I have never once been wrong since at least 2012.',
  },
  {
    value: 'trash',
    label: 'Bin Bag',
    price: 1500,
    annoyance: 32,
    reaction: 'A bin bag? Dreadfully gauche. Frankly I’m surprised it fits over my shoulders.',
  },
];

export function getDraftUnownedCost(
  draft: AvatarConfig,
  owned: OwnedAvatarItems
): number {
  let cost = 0;
  if (!owned.colors.includes(draft.color)) {
    cost += COLOR_SHOP.find((i) => i.value === draft.color)?.price ?? 0;
  }
  if (!owned.headgear.includes(draft.headgear)) {
    cost += HEADGEAR_SHOP.find((i) => i.value === draft.headgear)?.price ?? 0;
  }
  if (!owned.eyewear.includes(draft.eyewear)) {
    cost += EYEWEAR_SHOP.find((i) => i.value === draft.eyewear)?.price ?? 0;
  }
  if (!owned.outfits.includes(draft.outfit)) {
    cost += OUTFIT_SHOP.find((i) => i.value === draft.outfit)?.price ?? 0;
  }
  return cost;
}

export function countAffordableNewItems(
  points: number,
  owned: OwnedAvatarItems
): number {
  let count = 0;
  for (const item of COLOR_SHOP) {
    if (!owned.colors.includes(item.value) && item.price <= points) count++;
  }
  for (const item of HEADGEAR_SHOP) {
    if (!owned.headgear.includes(item.value) && item.price <= points) count++;
  }
  for (const item of EYEWEAR_SHOP) {
    if (!owned.eyewear.includes(item.value) && item.price <= points) count++;
  }
  for (const item of OUTFIT_SHOP) {
    if (!owned.outfits.includes(item.value) && item.price <= points) count++;
  }
  return count;
}

export function getCliveAnnoyanceScore(config: AvatarConfig): number {
  const colorAnnoyance =
    COLOR_SHOP.find((item) => item.value === config.color)?.annoyance ?? 0;
  const headgearAnnoyance =
    HEADGEAR_SHOP.find((item) => item.value === config.headgear)?.annoyance ?? 0;
  const eyewearAnnoyance =
    EYEWEAR_SHOP.find((item) => item.value === config.eyewear)?.annoyance ?? 0;
  const outfitAnnoyance =
    OUTFIT_SHOP.find((item) => item.value === config.outfit)?.annoyance ?? 0;

  const total =
    colorAnnoyance + headgearAnnoyance + eyewearAnnoyance + outfitAnnoyance;
  return Math.max(0, Math.min(100, total));
}

export function getCliveAnnoyanceLabel(score: number): string {
  if (score <= 0) return 'UNBOTHERED';
  if (score <= 25) return 'FINE, ACTUALLY';
  if (score <= 55) return 'NOT AMUSED';
  if (score <= 84) return 'VISIBLY RATTLED';
  return 'COMPLETELY UNRAVELLED';
}

export function getHindranceReaction(
  category: 'color' | 'headgear' | 'eyewear' | 'outfit',
  id: string
): string {
  const fallback = 'OI, GET YOUR GRUBBY MITTS OFF ME.';
  switch (category) {
    case 'color':
      return COLOR_SHOP.find((item) => item.value === id)?.reaction ?? fallback;
    case 'headgear':
      return HEADGEAR_SHOP.find((item) => item.value === id)?.reaction ?? fallback;
    case 'eyewear':
      return EYEWEAR_SHOP.find((item) => item.value === id)?.reaction ?? fallback;
    case 'outfit':
      return OUTFIT_SHOP.find((item) => item.value === id)?.reaction ?? fallback;
  }
}
