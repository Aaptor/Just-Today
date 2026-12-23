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
}

export const COLOR_SHOP: ShopItem<AvatarColor>[] = [
  { value: 'volt', label: 'Volt', price: 0 },
  { value: 'cyan', label: 'Cyan', price: 100 },
  { value: 'solar', label: 'Solar', price: 150 },
  { value: 'orange', label: 'Orange', price: 200 },
  { value: 'violet', label: 'Violet', price: 300 },
  { value: 'magenta', label: 'Magenta', price: 400 },
];

export const HEADGEAR_SHOP: ShopItem<AvatarHeadgear>[] = [
  { value: 'none', label: 'None', price: 0 },
  { value: 'headband', label: 'Headband', price: 150 },
  { value: 'cap', label: 'Cap', price: 300 },
  { value: 'horns', label: 'Horns', price: 600 },
  { value: 'halo', label: 'Halo', price: 900 },
  { value: 'crown', label: 'Crown', price: 2000 },
];

export const EYEWEAR_SHOP: ShopItem<AvatarEyewear>[] = [
  { value: 'none', label: 'None', price: 0 },
  { value: 'shades', label: 'Shades', price: 250 },
  { value: 'eyepatch', label: 'Eyepatch', price: 450 },
  { value: 'visor', label: 'Visor', price: 750 },
  { value: 'scouter', label: 'Scouter', price: 1200 },
];

export const OUTFIT_SHOP: ShopItem<AvatarOutfit>[] = [
  { value: 'none', label: 'None', price: 0 },
  { value: 'scarf', label: 'Scarf', price: 300 },
  { value: 'hoodie', label: 'Hoodie', price: 550 },
  { value: 'chain', label: 'Chain', price: 1000 },
  { value: 'cape', label: 'Cape', price: 1500 },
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
