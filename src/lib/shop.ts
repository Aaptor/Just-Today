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
    reaction: 'Right, back to proper department standards. Much better.',
  },
  {
    value: 'magenta',
    label: 'Hot Pink',
    price: 150,
    annoyance: 15,
    reaction: 'Hot pink? On the Acting Head of PE? That’s detention, sunshine.',
  },
  {
    value: 'bubblegum',
    label: 'Bubblegum',
    price: 180,
    annoyance: 16,
    reaction: 'Bubblegum pink? Year 9 will never respect my whistle looking like this.',
  },
  {
    value: 'slime',
    label: 'Bog Slime',
    price: 220,
    annoyance: 15,
    reaction: 'Bog green? Mate, I look like the mud on the rugby pitch in January.',
  },
  {
    value: 'solar',
    label: 'Hi-Vis Yellow',
    price: 250,
    annoyance: 15,
    reaction: 'Hi-vis yellow? I’m Head of PE, not the dinner-duty crossing guard.',
  },
  {
    value: 'violet',
    label: 'Soft Pastel',
    price: 300,
    annoyance: 15,
    reaction: 'Soft lavender? Don’t make me blow the whistle on you, champ.',
  },
  {
    value: 'ice',
    label: 'Chalk Dust',
    price: 320,
    annoyance: 14,
    reaction: 'Chalk white? I look like the line-marking machine exploded on me.',
  },
  {
    value: 'cyan',
    label: 'Mint Fresh',
    price: 350,
    annoyance: 15,
    reaction: 'Mint? Listen mate, I command a sports hall, not a toothpaste aisle.',
  },
  {
    value: 'orange',
    label: 'Hazard Orange',
    price: 400,
    annoyance: 20,
    reaction: 'Hazard orange? Beneath a man of 1998 county-trial pedigree. Still pull it off, mind.',
  },
  {
    value: 'crimson',
    label: 'Tomato Red',
    price: 450,
    annoyance: 20,
    reaction: 'Tomato red? People will think I actually broke sweat demonstrating.',
  },
];

export const HEADGEAR_SHOP: ShopItem<AvatarHeadgear>[] = [
  {
    value: 'none',
    label: 'Bare Head',
    price: 0,
    annoyance: 0,
    reaction: 'Sensible. Lets the natural athletic bone structure speak for itself.',
  },
  {
    value: 'cone',
    label: 'Traffic Cone',
    price: 200,
    annoyance: 18,
    reaction: 'A training cone on my head?! Put that back in the PE cupboard immediately!',
  },
  {
    value: 'propeller',
    label: 'Propeller Cap',
    price: 300,
    annoyance: 22,
    reaction: 'A propeller cap? I’m Acting Head of PE, lad, not Year 7 on sports day!',
  },
  {
    value: 'dunce',
    label: 'Dunce Cap',
    price: 400,
    annoyance: 24,
    reaction: 'A dunce cap? Rich, considering I’m the only qualified coach in this room.',
  },
  {
    value: 'banana',
    label: 'Banana Peel',
    price: 500,
    annoyance: 25,
    reaction: 'A banana peel? Straight out of the changing-room bin. Two laps of the astro!',
  },
  {
    value: 'sock',
    label: 'Soggy Sock',
    price: 650,
    annoyance: 28,
    reaction: 'Is that from the lost-property kit bag?! Utterly foul, sunshine.',
  },
  {
    value: 'bucket',
    label: 'Mop Bucket',
    price: 750,
    annoyance: 29,
    reaction: 'The caretaker’s mop bucket?! It’s echoing in here and smells of gym-mat cleaner!',
  },
  {
    value: 'pigeon',
    label: 'City Pigeon',
    price: 1000,
    annoyance: 30,
    reaction: 'There is a playground pigeon nesting on my comb-over. Shoo it off, mate!',
  },
  {
    value: 'anvil',
    label: '100kg Brick',
    price: 1100,
    annoyance: 32,
    reaction: 'A hundred kilos on my head? Childish. Luckily my neck’s still semi-pro grade.',
  },
  {
    value: 'crown-cardboard',
    label: 'Paper Crown',
    price: 1600,
    annoyance: 27,
    reaction: 'A paper crown? Cheesy, lad. Though honestly, I do run this sports hall.',
  },
  {
    value: 'clown',
    label: 'Clown Wig',
    price: 2000,
    annoyance: 35,
    reaction: 'A clown wig?! Right, that’s it — bleep test, Monday morning, raining!',
  },
];

export const EYEWEAR_SHOP: ShopItem<AvatarEyewear>[] = [
  {
    value: 'none',
    label: 'Clear Face',
    price: 0,
    annoyance: 0,
    reaction: 'Good. Hard to spot half-reps behind novelty rubbish.',
  },
  {
    value: 'monocle',
    label: 'Cracked Monocle',
    price: 180,
    annoyance: 14,
    reaction: 'A cracked monocle? Bit posh for the PE office, though it does add authority.',
  },
  {
    value: 'googly',
    label: 'Googly Eyes',
    price: 250,
    annoyance: 20,
    reaction: 'Googly eyes? Stop messing about, you’re ruining my touchline glare.',
  },
  {
    value: 'pacifier',
    label: 'Pacifier',
    price: 350,
    annoyance: 24,
    reaction: 'A dummy?! How am I meant to blow my whistle with this in, sunshine?!',
  },
  {
    value: 'tape',
    label: 'Duct Tape',
    price: 450,
    annoyance: 26,
    reaction: 'Mmmph! Mmmph! (You can’t tape the Head of PE’s mouth! Detention!)',
  },
  {
    value: 'snorkel',
    label: 'Snorkel Mask',
    price: 600,
    annoyance: 25,
    reaction: 'A snorkel? We’re not even doing swimming this term, mate. It’s fogging up.',
  },
  {
    value: 'clown-nose',
    label: 'Squeaky Nose',
    price: 700,
    annoyance: 28,
    reaction: 'It squeaked. If Year 10 hears that squeak, you’re running cross-country till Friday.',
  },
  {
    value: 'sticky-note',
    label: 'Post-It Note',
    price: 950,
    annoyance: 29,
    reaction: 'You’ve stuck a Post-It right over my good eye. No respect for seniority.',
  },
  {
    value: 'blindfold',
    label: 'Sleep Mask',
    price: 1200,
    annoyance: 32,
    reaction: 'A sleep mask? How am I supposed to time your reps blindfolded, champ?!',
  },
];

export const OUTFIT_SHOP: ShopItem<AvatarOutfit>[] = [
  {
    value: 'none',
    label: 'Nothing',
    price: 0,
    annoyance: 0,
    reaction: 'Finally. Proper kit standards restored.',
  },
  {
    value: 'floaties',
    label: 'Arm Floaties',
    price: 220,
    annoyance: 18,
    reaction: 'Armbands?! Mate, I got my 50-metre brick-diving badge in 1989!',
  },
  {
    value: 'bib',
    label: 'Baby Bib',
    price: 300,
    annoyance: 20,
    reaction: 'A baby bib? Pathetic banter, lad. Drop and give me twenty.',
  },
  {
    value: 'bowtie',
    label: 'Giant Bowtie',
    price: 420,
    annoyance: 22,
    reaction: 'A circus bowtie? Not regulation PE kit, sunshine. Take it off.',
  },
  {
    value: 'shackle',
    label: 'Ball & Chain',
    price: 550,
    annoyance: 24,
    reaction: 'A ball and chain? Crude attempt to slow down natural county-trial pace.',
  },
  {
    value: 'cone-collar',
    label: 'Vet Cone',
    price: 700,
    annoyance: 27,
    reaction: 'A vet cone?! I’m the Head of PE, not a recovering terrier!',
  },
  {
    value: 'sign',
    label: 'WRONG Sign',
    price: 900,
    annoyance: 28,
    reaction: 'Factually wrong. I have never made a bad refereeing call since 1998.',
  },
  {
    value: 'tutu',
    label: 'Pink Tutu',
    price: 1250,
    annoyance: 31,
    reaction: 'A pink tutu?! If the rugby lads see this I’ll never live it down in the staffroom!',
  },
  {
    value: 'trash',
    label: 'Bin Bag',
    price: 1500,
    annoyance: 32,
    reaction: 'A bin bag?! Worse than the lost-property kit. Absolutely out of order.',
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
