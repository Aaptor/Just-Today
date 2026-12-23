import type {
  AvatarColor,
  AvatarConfig,
  AvatarEyewear,
  AvatarHeadgear,
  AvatarOutfit,
  EntitlementId,
  OwnedAvatarItems,
} from '../types';

export interface ShopItem<T extends string> {
  value: T;
  label: string;
  price: number;
  annoyance: number; // 0 for defaults, 10–35 for hindrances
  reaction: string;  // Clive's salty/annoyed British reaction when you equip it on him!
  /** Optional supporter entitlement required to unlock this exclusive item */
  requiredEntitlement?: EntitlementId;
}

export const COLOR_SHOP: ShopItem<AvatarColor>[] = [
  {
    value: 'volt',
    label: 'Original Grime',
    price: 0,
    annoyance: 0,
    reaction: 'Right, back to proper department standards. Stop messing with my bloody face.',
  },
  {
    value: 'magenta',
    label: 'Hot Pink',
    price: 150,
    annoyance: 15,
    reaction: 'Hot pink?! On the Acting Head of PE?! Piss off, sunshine — that’s instant detention.',
  },
  {
    value: 'bubblegum',
    label: 'Bubblegum',
    price: 180,
    annoyance: 16,
    reaction: 'Bubblegum pink? Year 9 will rip the absolute piss out of me looking like this.',
  },
  {
    value: 'slime',
    label: 'Bog Slime',
    price: 220,
    annoyance: 15,
    reaction: 'Bog green? Mate, I look like I’ve been dragged face-first through a blocked changing-room drain.',
  },
  {
    value: 'solar',
    label: 'Hi-Vis Yellow',
    price: 250,
    annoyance: 15,
    reaction: 'Hi-vis yellow? I’m Head of PE, not some jobsworth lollipop man. Get it off.',
  },
  {
    value: 'violet',
    label: 'Soft Pastel',
    price: 300,
    annoyance: 15,
    reaction: 'Soft pastel? Bloody hell, don’t make me blow this whistle directly in your ear.',
  },
  {
    value: 'ice',
    label: 'Chalk Dust',
    price: 320,
    annoyance: 14,
    reaction: 'Chalk white? Looks like the pitch-marking machine exploded all over my mug.',
  },
  {
    value: 'cyan',
    label: 'Mint Fresh',
    price: 350,
    annoyance: 15,
    reaction: 'Mint? Listen mate, I run a sports hall, not a bloody urinal cake factory.',
  },
  {
    value: 'orange',
    label: 'Hazard Orange',
    price: 400,
    annoyance: 20,
    reaction: 'Hazard orange? Beneath a man of my ’98 county-trial pedigree. Still look rock-hard, mind.',
  },
  {
    value: 'crimson',
    label: 'Tomato Red',
    price: 450,
    annoyance: 20,
    reaction: 'Tomato red? People will think I’m having a coronary or actually demonstrating a press-up.',
  },
  {
    value: 'gold',
    label: '1998 Gold',
    price: 0,
    annoyance: 0,
    requiredEntitlement: 'pe-overlord',
    reaction: 'Solid 1998 county-trial gold. About bloody time somebody treated the PE department like royalty.',
  },
];

export const HEADGEAR_SHOP: ShopItem<AvatarHeadgear>[] = [
  {
    value: 'none',
    label: 'Bare Head',
    price: 0,
    annoyance: 0,
    reaction: 'Sensible. Lets my raw alpha bone structure breathe.',
  },
  {
    value: 'cone',
    label: 'Traffic Cone',
    price: 200,
    annoyance: 18,
    reaction: 'A training cone jammed on my bald spot?! Put that back in the PE cupboard, you dickhead!',
  },
  {
    value: 'propeller',
    label: 'Propeller Cap',
    price: 300,
    annoyance: 22,
    reaction: 'A propeller cap?! I’m Acting Head of PE, lad, not a bloody toddler at soft play!',
  },
  {
    value: 'dunce',
    label: 'Dunce Cap',
    price: 400,
    annoyance: 24,
    reaction: 'A dunce cap? Hilarious. Coming from a bloke who probably can’t touch his own toes.',
  },
  {
    value: 'banana',
    label: 'Banana Peel',
    price: 500,
    annoyance: 25,
    reaction: 'A rotting banana peel straight out of the changing-room bin?! Two laps of the astro, now!',
  },
  {
    value: 'sock',
    label: 'Soggy Sock',
    price: 650,
    annoyance: 28,
    reaction: 'Is that a crusty damp sock from the lost-property bin?! Oh Christ, it’s dripping on my comb-over!',
  },
  {
    value: 'bucket',
    label: 'Mop Bucket',
    price: 750,
    annoyance: 29,
    reaction: 'The caretaker’s piss-bucket?! It’s echoing in here and smells like bleach and stale gym mats!',
  },
  {
    value: 'pigeon',
    label: 'City Pigeon',
    price: 1000,
    annoyance: 30,
    reaction: 'There is a mangy playground pigeon about to crap directly onto my skull! Shoo it off, mate!',
  },
  {
    value: 'anvil',
    label: '100kg Brick',
    price: 1100,
    annoyance: 32,
    reaction: 'A hundred kilos on my cranium? Nice try, knobhead — my neck’s still semi-pro grade.',
  },
  {
    value: 'crown-cardboard',
    label: 'Paper Crown',
    price: 1600,
    annoyance: 27,
    reaction: 'A greasy takeaway paper crown? Bit cheeky, lad — though I do bloody run this place.',
  },
  {
    value: 'clown',
    label: 'Clown Wig',
    price: 2000,
    annoyance: 35,
    reaction: 'A clown wig?! Right, that’s it — bleep test, Monday 8am, pissing down with rain!',
  },
  {
    value: 'overlord-crown',
    label: 'Overlord Crown',
    price: 0,
    annoyance: 0,
    requiredEntitlement: 'pe-overlord',
    reaction: 'Now THAT is a proper crown — none of that greasy kebab-shop cardboard. Bow to the Acting Head of PE.',
  },
];

export const EYEWEAR_SHOP: ShopItem<AvatarEyewear>[] = [
  {
    value: 'none',
    label: 'Clear Face',
    price: 0,
    annoyance: 0,
    reaction: 'Good. Hard to spot half-arsed reps through novelty shite.',
  },
  {
    value: 'monocle',
    label: 'Cracked Monocle',
    price: 180,
    annoyance: 14,
    reaction: 'A cracked monocle? Bit posh for the PE office, though it does make me look bastard smart.',
  },
  {
    value: 'googly',
    label: 'Googly Eyes',
    price: 250,
    annoyance: 20,
    reaction: 'Googly eyes? Piss off, you’re ruining the single most terrifying glare in secondary education.',
  },
  {
    value: 'pacifier',
    label: 'Pacifier',
    price: 350,
    annoyance: 24,
    reaction: 'A baby’s dummy?! How the hell am I meant to scream at Year 10 with this shoved in my gob?!',
  },
  {
    value: 'tape',
    label: 'Duct Tape',
    price: 450,
    annoyance: 26,
    reaction: 'Mmmph! Mmmph! (Take this bloody tape off before I fail your entire GCSE!!)',
  },
  {
    value: 'snorkel',
    label: 'Snorkel Mask',
    price: 600,
    annoyance: 25,
    reaction: 'A snorkel? We aren’t even doing swimming this term, you muppet — it’s fogging up!',
  },
  {
    value: 'clown-nose',
    label: 'Squeaky Nose',
    price: 700,
    annoyance: 28,
    reaction: 'It squeaked. If Year 10 hears my nose squeak, you’re running cross-country till your toenails fall off.',
  },
  {
    value: 'sticky-note',
    label: 'Post-It Note',
    price: 950,
    annoyance: 29,
    reaction: 'You’ve slapped a Post-It directly over my good eye, you cheeky little shit.',
  },
  {
    value: 'blindfold',
    label: 'Sleep Mask',
    price: 1200,
    annoyance: 32,
    reaction: 'A pastel sleep mask? How the hell am I supposed to time your half-arsed reps blindfolded?!',
  },
];

export const OUTFIT_SHOP: ShopItem<AvatarOutfit>[] = [
  {
    value: 'none',
    label: 'Nothing',
    price: 0,
    annoyance: 0,
    reaction: 'Finally. Proper kit standards restored. Bloody hell.',
  },
  {
    value: 'floaties',
    label: 'Arm Floaties',
    price: 220,
    annoyance: 18,
    reaction: 'Armbands?! Mate, I got my 50-metre brick-diving badge in 1989 while half the class nearly drowned!',
  },
  {
    value: 'bib',
    label: 'Baby Bib',
    price: 300,
    annoyance: 20,
    reaction: 'A baby bib? Pathetic banter, lad. Drop and give me twenty before I lose my rag.',
  },
  {
    value: 'bowtie',
    label: 'Giant Bowtie',
    price: 420,
    annoyance: 22,
    reaction: 'A giant circus bowtie? Not regulation PE kit, sunshine. Rip it off before I do.',
  },
  {
    value: 'shackle',
    label: 'Ball & Chain',
    price: 550,
    annoyance: 24,
    reaction: 'A ball and chain? Crude attempt to slow down raw county-trial pace. Won’t work.',
  },
  {
    value: 'cone-collar',
    label: 'Vet Cone',
    price: 700,
    annoyance: 27,
    reaction: 'A vet cone?! I’m the Head of PE, not a neutered terrier! Get it off my bloody neck!',
  },
  {
    value: 'sign',
    label: 'WRONG Sign',
    price: 900,
    annoyance: 28,
    reaction: 'Absolute bullshit. I haven’t made a single wrong call since 1998 — ask anybody.',
  },
  {
    value: 'tutu',
    label: 'Pink Tutu',
    price: 1250,
    annoyance: 31,
    reaction: 'A pink tutu?! If the rugby lads see this I’ll get rinsed in the staffroom till I retire!',
  },
  {
    value: 'trash',
    label: 'Bin Bag',
    price: 1500,
    annoyance: 32,
    reaction: 'A black bin bag?! Smells worse than the lost-property kit box. You’re dead meat, champ.',
  },
  {
    value: 'gold-lanyard',
    label: 'Gold Lanyard',
    price: 0,
    annoyance: 0,
    requiredEntitlement: 'pe-overlord',
    reaction: 'Solid-gold whistle lanyard and semi-pro tracksuit collar. Even Ofsted wouldn’t dare look me in the eye.',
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
    if (
      !item.requiredEntitlement &&
      !owned.colors.includes(item.value) &&
      item.price <= points
    )
      count++;
  }
  for (const item of HEADGEAR_SHOP) {
    if (
      !item.requiredEntitlement &&
      !owned.headgear.includes(item.value) &&
      item.price <= points
    )
      count++;
  }
  for (const item of EYEWEAR_SHOP) {
    if (
      !item.requiredEntitlement &&
      !owned.eyewear.includes(item.value) &&
      item.price <= points
    )
      count++;
  }
  for (const item of OUTFIT_SHOP) {
    if (
      !item.requiredEntitlement &&
      !owned.outfits.includes(item.value) &&
      item.price <= points
    )
      count++;
  }
  return count;
}

const MAX_RAW_ANNOYANCE = 119; // orange (20) + clown (35) + blindfold (32) + trash (32)

export function getCliveAnnoyanceScore(config: AvatarConfig): number {
  const colorAnnoyance =
    COLOR_SHOP.find((item) => item.value === config.color)?.annoyance ?? 0;
  const headgearAnnoyance =
    HEADGEAR_SHOP.find((item) => item.value === config.headgear)?.annoyance ?? 0;
  const eyewearAnnoyance =
    EYEWEAR_SHOP.find((item) => item.value === config.eyewear)?.annoyance ?? 0;
  const outfitAnnoyance =
    OUTFIT_SHOP.find((item) => item.value === config.outfit)?.annoyance ?? 0;

  const rawTotal =
    colorAnnoyance + headgearAnnoyance + eyewearAnnoyance + outfitAnnoyance;
  if (rawTotal <= 0) return 0;

  // Thick-skinned PE-teacher ego: single items barely dent his composure;
  // it takes stacked humiliations (or relentless poking) to crack him.
  const normalized = Math.min(1, rawTotal / MAX_RAW_ANNOYANCE);
  const curved = Math.round(Math.pow(normalized, 1.38) * 100);
  return Math.max(0, Math.min(100, curved));
}

export function getCliveAnnoyanceLabel(score: number): string {
  if (score <= 0) return 'UNBOTHERED';
  if (score <= 30) return 'COULDN’T CARE LESS';
  if (score <= 62) return 'MILDLY RILED';
  if (score <= 88) return 'LOSING HIS RAG';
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
