import { describe, expect, it } from 'vitest';
import {
  COLOR_SHOP,
  countAffordableNewItems,
  EYEWEAR_SHOP,
  getCliveAnnoyanceLabel,
  getCliveAnnoyanceScore,
  getDraftUnownedCost,
  getHindranceReaction,
  HEADGEAR_SHOP,
  OUTFIT_SHOP,
} from '../src/lib/shop';
import { DEFAULT_AVATAR, DEFAULT_OWNED_AVATAR } from '../src/lib/storage';
import type { AvatarConfig, OwnedAvatarItems } from '../types';

describe('Clive spite shop pricing, affordability & annoyance score', () => {
  describe('starter items and catalog pricing', () => {
    it('prices all free starter items at 0 and all unlockable hindrances above 0', () => {
      expect(COLOR_SHOP.find((i) => i.value === 'volt')?.price).toBe(0);
      expect(HEADGEAR_SHOP.find((i) => i.value === 'none')?.price).toBe(0);
      expect(EYEWEAR_SHOP.find((i) => i.value === 'none')?.price).toBe(0);
      expect(OUTFIT_SHOP.find((i) => i.value === 'none')?.price).toBe(0);

      for (const item of COLOR_SHOP) {
        if (item.value !== 'volt' && !item.requiredEntitlement) {
          expect(item.price).toBeGreaterThan(0);
        }
        expect(item.reaction.trim().length).toBeGreaterThan(0);
      }
      for (const item of HEADGEAR_SHOP) {
        if (item.value !== 'none' && !item.requiredEntitlement) {
          expect(item.price).toBeGreaterThan(0);
        }
        expect(item.reaction.trim().length).toBeGreaterThan(0);
      }
      for (const item of EYEWEAR_SHOP) {
        if (item.value !== 'none' && !item.requiredEntitlement) {
          expect(item.price).toBeGreaterThan(0);
        }
        expect(item.reaction.trim().length).toBeGreaterThan(0);
      }
      for (const item of OUTFIT_SHOP) {
        if (item.value !== 'none' && !item.requiredEntitlement) {
          expect(item.price).toBeGreaterThan(0);
        }
        expect(item.reaction.trim().length).toBeGreaterThan(0);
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

    it('contributes 0 for any already-owned hindrances', () => {
      const draft: AvatarConfig = {
        color: 'orange', // 400
        headgear: 'clown', // 2000
        eyewear: 'blindfold', // 1200
        outfit: 'trash', // 1500
      };
      const allOwned: OwnedAvatarItems = {
        colors: ['volt', 'orange'],
        headgear: ['none', 'clown'],
        eyewear: ['none', 'blindfold'],
        outfits: ['none', 'trash'],
      };

      expect(getDraftUnownedCost(draft, allOwned)).toBe(0);
    });

    it('sums only unowned hindrances accurately in multi-item carts', () => {
      const draft: AvatarConfig = {
        color: 'magenta', // 150
        headgear: 'dunce', // 400
        eyewear: 'googly', // 250
        outfit: 'shackle', // 550
      };

      // All 4 items unowned: 150 + 400 + 250 + 550 = 1350
      expect(getDraftUnownedCost(draft, DEFAULT_OWNED_AVATAR)).toBe(1350);

      // Owning dunce (400) and googly (250) leaves magenta (150) + shackle (550) = 700
      const partiallyOwned: OwnedAvatarItems = {
        colors: ['volt'],
        headgear: ['none', 'dunce'],
        eyewear: ['none', 'googly'],
        outfits: ['none'],
      };
      expect(getDraftUnownedCost(draft, partiallyOwned)).toBe(700);

      // Owning magenta + dunce + googly leaves only shackle (550)
      const mostlyOwned: OwnedAvatarItems = {
        colors: ['volt', 'magenta'],
        headgear: ['none', 'dunce'],
        eyewear: ['none', 'googly'],
        outfits: ['none'],
      };
      expect(getDraftUnownedCost(draft, mostlyOwned)).toBe(550);
    });

    it('computes exact top-tier humiliation bundle cost when unowned', () => {
      const maxDraft: AvatarConfig = {
        color: 'orange', // 400
        headgear: 'clown', // 2000
        eyewear: 'blindfold', // 1200
        outfit: 'trash', // 1500
      };
      expect(getDraftUnownedCost(maxDraft, DEFAULT_OWNED_AVATAR)).toBe(5100);
    });
  });

  describe('countAffordableNewItems', () => {
    it('matches exact affordability thresholds at 0, 250, 1000, and 2500 pts for default starter ownership', () => {
      // Paid items across all 4 expanded catalogs (35 total paid items):
      // <= 0: 0
      // <= 150: magenta(150) -> 1
      // <= 250: magenta(150), bubblegum(180), slime(220), solar(250), cone(200), monocle(180), googly(250), floaties(220) -> 8
      // <= 1000: all 35 except anvil(1100), crown-cardboard(1600), clown(2000), blindfold(1200), tutu(1250), trash(1500) -> 29
      // <= 2500: all 35 unowned paid items -> 35
      expect(countAffordableNewItems(0, DEFAULT_OWNED_AVATAR)).toBe(0);
      expect(countAffordableNewItems(149, DEFAULT_OWNED_AVATAR)).toBe(0);
      expect(countAffordableNewItems(150, DEFAULT_OWNED_AVATAR)).toBe(1);
      expect(countAffordableNewItems(250, DEFAULT_OWNED_AVATAR)).toBe(8);
      expect(countAffordableNewItems(1000, DEFAULT_OWNED_AVATAR)).toBe(29);
      expect(countAffordableNewItems(2500, DEFAULT_OWNED_AVATAR)).toBe(35);
    });

    it('excludes already-owned hindrances from affordable count', () => {
      const partiallyOwned: OwnedAvatarItems = {
        colors: ['volt', 'magenta', 'bubblegum', 'slime', 'solar'],
        headgear: ['none', 'cone'],
        eyewear: ['none', 'monocle'],
        outfits: ['none', 'floaties'],
      };
      // At 250 pts: only googly(250) remains unowned & affordable
      expect(countAffordableNewItems(250, partiallyOwned)).toBe(1);

      const everythingOwned: OwnedAvatarItems = {
        colors: COLOR_SHOP.map((i) => i.value),
        headgear: HEADGEAR_SHOP.map((i) => i.value),
        eyewear: EYEWEAR_SHOP.map((i) => i.value),
        outfits: OUTFIT_SHOP.map((i) => i.value),
      };
      expect(countAffordableNewItems(2500, everythingOwned)).toBe(0);
    });
  });

  describe('Clive annoyance score & reactions', () => {
    it('scores 0 on default unbothered Clive and clamps at 100 on max humiliation', () => {
      expect(getCliveAnnoyanceScore(DEFAULT_AVATAR)).toBe(0);
      expect(getCliveAnnoyanceLabel(0)).toBe('UNBOTHERED');

      const maxHumiliation: AvatarConfig = {
        color: 'orange',
        headgear: 'clown',
        eyewear: 'blindfold',
        outfit: 'trash',
      };
      const score = getCliveAnnoyanceScore(maxHumiliation);
      expect(score).toBe(100);
      expect(getCliveAnnoyanceLabel(score)).toBe('COMPLETELY UNRAVELLED');
    });

    it('returns non-empty Clive reactions for every hindrance slot', () => {
      expect(getHindranceReaction('headgear', 'sock').length).toBeGreaterThan(5);
      expect(getHindranceReaction('eyewear', 'tape').length).toBeGreaterThan(5);
      expect(getHindranceReaction('outfit', 'bib').length).toBeGreaterThan(5);
      expect(getHindranceReaction('color', 'magenta').length).toBeGreaterThan(5);
    });
  });
});
