import { describe, expect, it } from 'vitest';
import {
  COLOR_SHOP,
  countAffordableNewItems,
  EYEWEAR_SHOP,
  getDraftUnownedCost,
  HEADGEAR_SHOP,
  OUTFIT_SHOP,
} from '../src/lib/shop';
import { DEFAULT_AVATAR, DEFAULT_OWNED_AVATAR } from '../src/lib/storage';
import type { AvatarConfig, OwnedAvatarItems } from '../src/types';

describe('avatar shop pricing & affordability', () => {
  describe('starter items and catalog pricing', () => {
    it('prices all free starter items at 0 and all unlockables above 0', () => {
      expect(COLOR_SHOP.find((i) => i.value === 'volt')?.price).toBe(0);
      expect(HEADGEAR_SHOP.find((i) => i.value === 'none')?.price).toBe(0);
      expect(EYEWEAR_SHOP.find((i) => i.value === 'none')?.price).toBe(0);
      expect(OUTFIT_SHOP.find((i) => i.value === 'none')?.price).toBe(0);

      for (const item of COLOR_SHOP) {
        if (item.value !== 'volt') expect(item.price).toBeGreaterThan(0);
      }
      for (const item of HEADGEAR_SHOP) {
        if (item.value !== 'none') expect(item.price).toBeGreaterThan(0);
      }
      for (const item of EYEWEAR_SHOP) {
        if (item.value !== 'none') expect(item.price).toBeGreaterThan(0);
      }
      for (const item of OUTFIT_SHOP) {
        if (item.value !== 'none') expect(item.price).toBeGreaterThan(0);
      }
    });

    it('has unique values in every shop category', () => {
      for (const catalog of [
        COLOR_SHOP,
        HEADGEAR_SHOP,
        EYEWEAR_SHOP,
        OUTFIT_SHOP,
      ]) {
        const values = catalog.map((i) => i.value);
        expect(new Set(values).size).toBe(values.length);
      }
    });
  });

  describe('getDraftUnownedCost', () => {
    it('returns 0 for free starter items regardless of owned list', () => {
      expect(getDraftUnownedCost(DEFAULT_AVATAR, DEFAULT_OWNED_AVATAR)).toBe(0);

      const emptyOwned: OwnedAvatarItems = {
        colors: [],
        headgear: [],
        eyewear: [],
        outfits: [],
      };
      expect(getDraftUnownedCost(DEFAULT_AVATAR, emptyOwned)).toBe(0);
    });

    it('contributes 0 for any already-owned items', () => {
      const draft: AvatarConfig = {
        color: 'magenta', // 400
        headgear: 'crown', // 2000
        eyewear: 'scouter', // 1200
        outfit: 'cape', // 1500
      };
      const allOwned: OwnedAvatarItems = {
        colors: ['volt', 'magenta'],
        headgear: ['none', 'crown'],
        eyewear: ['none', 'scouter'],
        outfits: ['none', 'cape'],
      };

      expect(getDraftUnownedCost(draft, allOwned)).toBe(0);
    });

    it('sums only unowned items accurately in multi-item carts', () => {
      const draft: AvatarConfig = {
        color: 'cyan', // 100
        headgear: 'cap', // 300
        eyewear: 'shades', // 250
        outfit: 'hoodie', // 550
      };

      // All 4 items unowned: 100 + 300 + 250 + 550 = 1200
      expect(getDraftUnownedCost(draft, DEFAULT_OWNED_AVATAR)).toBe(1200);

      // Owning cap (300) and shades (250) leaves cyan (100) + hoodie (550) = 650
      const partiallyOwned: OwnedAvatarItems = {
        colors: ['volt'],
        headgear: ['none', 'cap'],
        eyewear: ['none', 'shades'],
        outfits: ['none'],
      };
      expect(getDraftUnownedCost(draft, partiallyOwned)).toBe(650);

      // Owning cyan + cap + shades leaves only hoodie (550)
      const mostlyOwned: OwnedAvatarItems = {
        colors: ['volt', 'cyan'],
        headgear: ['none', 'cap'],
        eyewear: ['none', 'shades'],
        outfits: ['none'],
      };
      expect(getDraftUnownedCost(draft, mostlyOwned)).toBe(550);
    });

    it('computes exact full top-tier bundle cost when unowned', () => {
      const maxDraft: AvatarConfig = {
        color: 'magenta', // 400
        headgear: 'crown', // 2000
        eyewear: 'scouter', // 1200
        outfit: 'cape', // 1500
      };
      expect(getDraftUnownedCost(maxDraft, DEFAULT_OWNED_AVATAR)).toBe(5100);
    });
  });

  describe('countAffordableNewItems', () => {
    it('matches exact affordability thresholds at 0, 250, 1000, and 2500 pts for default starter ownership', () => {
      // Unowned paid items by price:
      // <= 0: none (0)
      // <= 250: cyan(100), solar(150), orange(200), headband(150), shades(250) -> 5
      // <= 1000: all 18 except scouter(1200), cape(1500), crown(2000) -> 15
      // <= 2500: all 18 unowned paid items -> 18
      expect(countAffordableNewItems(0, DEFAULT_OWNED_AVATAR)).toBe(0);
      expect(countAffordableNewItems(99, DEFAULT_OWNED_AVATAR)).toBe(0);
      expect(countAffordableNewItems(100, DEFAULT_OWNED_AVATAR)).toBe(1);
      expect(countAffordableNewItems(250, DEFAULT_OWNED_AVATAR)).toBe(5);
      expect(countAffordableNewItems(1000, DEFAULT_OWNED_AVATAR)).toBe(15);
      expect(countAffordableNewItems(2500, DEFAULT_OWNED_AVATAR)).toBe(18);
    });

    it('excludes already-owned items from affordable count', () => {
      const partiallyOwned: OwnedAvatarItems = {
        colors: ['volt', 'cyan', 'solar'],
        headgear: ['none', 'headband'],
        eyewear: ['none'],
        outfits: ['none'],
      };
      // At 250 pts: only orange(200) and shades(250) remain unowned & affordable
      expect(countAffordableNewItems(250, partiallyOwned)).toBe(2);

      // Owning the entire catalog always yields 0
      const everythingOwned: OwnedAvatarItems = {
        colors: COLOR_SHOP.map((i) => i.value),
        headgear: HEADGEAR_SHOP.map((i) => i.value),
        eyewear: EYEWEAR_SHOP.map((i) => i.value),
        outfits: OUTFIT_SHOP.map((i) => i.value),
      };
      expect(countAffordableNewItems(2500, everythingOwned)).toBe(0);
    });
  });
});
