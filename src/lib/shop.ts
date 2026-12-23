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
    reaction: 'FINALLY, SOME BASIC RESPECT. BACK TO MY PROPER COLOUR.',
  },
  {
    value: 'magenta',
    label: 'Hot Pink',
    price: 150,
    annoyance: 15,
    reaction: 'HOT PINK?! MATE, YOU’RE ACTUALLY TRYING TO END MY CAREER.',
  },
  {
    value: 'solar',
    label: 'Hi-Vis Yellow',
    price: 250,
    annoyance: 15,
    reaction: 'HI-VIS YELLOW?! I LOOK LIKE A BLIMMIN’ LOLLIPOP MAN.',
  },
  {
    value: 'violet',
    label: 'Soft Pastel',
    price: 300,
    annoyance: 15,
    reaction: 'SOFT PASTEL?! STOP MAKING ME LOOK APPROACHABLE, IT’S SICKENING.',
  },
  {
    value: 'cyan',
    label: 'Mint Fresh',
    price: 350,
    annoyance: 15,
    reaction: 'MINT FRESH?! I’M A MENACE, NOT A TUBE OF TOOTHPASTE, BRUV.',
  },
  {
    value: 'orange',
    label: 'Hazard Orange',
    price: 400,
    annoyance: 20,
    reaction: 'HAZARD ORANGE?! I’M NOT A MOTORWAY CONE, YOU ABSOLUTE MUPPET.',
  },
];

export const HEADGEAR_SHOP: ShopItem<AvatarHeadgear>[] = [
  {
    value: 'none',
    label: 'Bare Head',
    price: 0,
    annoyance: 0,
    reaction: 'TA. NICE TO HAVE MY GLORIOUS SKULL BACK, THANK YOU VERY MUCH.',
  },
  {
    value: 'cone',
    label: 'Traffic Cone',
    price: 200,
    annoyance: 18,
    reaction: 'A TRAFFIC CONE?! I’M NOT SOME DRUNK STATUE IN GLASGOW, SHIFT IT!',
  },
  {
    value: 'dunce',
    label: 'Dunce Cap',
    price: 400,
    annoyance: 24,
    reaction: 'A DUNCE CAP?! I’M THE SMART ONE HERE, YOU JUST GOT LUCKY!',
  },
  {
    value: 'sock',
    label: 'Soggy Sock',
    price: 650,
    annoyance: 28,
    reaction: 'IS THAT DAMP?! GET THIS VILE GYM SOCK OFF ME, BRUV.',
  },
  {
    value: 'anvil',
    label: '100kg Brick',
    price: 1100,
    annoyance: 32,
    reaction: 'OI! HUNDRED KILOS ON ME CRANIUM?! YOU’RE CRUSHING MY EGO AND MY NECK!',
  },
  {
    value: 'clown',
    label: 'Clown Wig',
    price: 2000,
    annoyance: 35,
    reaction: 'A CLOWN WIG?! RIGHT, THAT’S IT. YOU’VE MADE AN ENEMY FOR LIFE.',
  },
];

export const EYEWEAR_SHOP: ShopItem<AvatarEyewear>[] = [
  {
    value: 'none',
    label: 'Clear Face',
    price: 0,
    annoyance: 0,
    reaction: 'GOOD. NOW WATCH ME STARE STRAIGHT THROUGH YOUR EXCUSES.',
  },
  {
    value: 'googly',
    label: 'Googly Eyes',
    price: 250,
    annoyance: 20,
    reaction: 'MY INTIMIDATING GLARE IS RUINED. TAKE THEM OFF.',
  },
  {
    value: 'tape',
    label: 'Duct Tape',
    price: 450,
    annoyance: 26,
    reaction: 'MMMPH!! MMPH!! (GET THIS DUCT TAPE OFF MY MOUTH!)',
  },
  {
    value: 'clown-nose',
    label: 'Squeaky Nose',
    price: 700,
    annoyance: 28,
    reaction: 'IT SQUEAKS EVERY TIME I BREATHE!! STOP LAUGHING, YOU MUG!',
  },
  {
    value: 'blindfold',
    label: 'Sleep Mask',
    price: 1200,
    annoyance: 32,
    reaction: 'OI! I CAN’T SEE YOU CHEATING YOUR REPS IN THIS PINK MONSTROSITY!',
  },
];

export const OUTFIT_SHOP: ShopItem<AvatarOutfit>[] = [
  {
    value: 'none',
    label: 'Nothing',
    price: 0,
    annoyance: 0,
    reaction: 'CHEERS. ABOUT TIME YOU STOPPED DRESSING ME LIKE A CHARITY SHOP.',
  },
  {
    value: 'bib',
    label: 'Baby Bib',
    price: 300,
    annoyance: 20,
    reaction: 'A BABY BIB?! YOU’RE ACTUALLY TAKING THE PISS.',
  },
  {
    value: 'shackle',
    label: 'Ball & Chain',
    price: 550,
    annoyance: 24,
    reaction: 'A BALL AND CHAIN?! OVER ONE WORKOUT?! BIT DRAMATIC, INNIT?',
  },
  {
    value: 'sign',
    label: 'WRONG Sign',
    price: 900,
    annoyance: 28,
    reaction: 'I WAS NOT WRONG, YOU GOT LUCKY! TAKE THIS SIGN OFF.',
  },
  {
    value: 'trash',
    label: 'Bin Bag',
    price: 1500,
    annoyance: 32,
    reaction: 'A BIN BAG?! SMELLS LIKE LAST TUESDAY’S TAKEAWAY. ABSOLUTELY VILE.',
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
  if (score <= 0) return 'INSUFFERABLY SMUG';
  if (score <= 25) return 'MILDLY IRRITATED';
  if (score <= 55) return 'PROPERLY RATTLED';
  if (score <= 84) return 'SEETHING';
  return 'ABSOLUTE MELTDOWN';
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
