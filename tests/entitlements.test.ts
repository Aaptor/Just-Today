import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  decodeBackupCode,
  encodeBackupCode,
  mergeSnapshots,
  type SyncSnapshot,
} from '../src/lib/cloudSync';
import {
  EMPTY_SUPPORTER_PERKS,
  getCliveDisplayTitle,
  getEffectiveOwnedItems,
  grantEntitlement,
  hasEntitlement,
  mergeSupporterPerks,
  normalizeSupporterPerks,
  OVERLORD_BONUS_POINTS,
} from '../src/lib/entitlements';
import {
  DEFAULT_AVATAR,
  DEFAULT_OWNED_AVATAR,
  DEFAULT_PREFERENCES,
  loadHistory,
  loadSupporterPerks,
  recordCompletedWorkout,
  resetAllAppData,
  saveSupporterPerks,
} from '../src/lib/storage';
import {
  pickCustomTitleQuip,
  purchasePerkWithPoints,
  redeemSupporterCode,
} from '../src/lib/tipJar';

function createMemoryStorage(): Storage {
  const store = new Map<string, string>();
  return {
    get length() {
      return store.size;
    },
    clear() {
      store.clear();
    },
    getItem(key: string) {
      return store.has(key) ? store.get(key)! : null;
    },
    key(index: number) {
      return Array.from(store.keys())[index] ?? null;
    },
    removeItem(key: string) {
      store.delete(key);
    },
    setItem(key: string, value: string) {
      store.set(key, String(value));
    },
  };
}

describe('Future-proof Entitlements registry & Supporter Perks', () => {
  it('expands bundle entitlements so PE Overlord implies Custom Title, Sharon & exclusive Gold items', () => {
    const { nextPerks, bonusPoints } = grantEntitlement(
      EMPTY_SUPPORTER_PERKS,
      'pe-overlord',
      'stripe-redirect'
    );

    expect(bonusPoints).toBe(OVERLORD_BONUS_POINTS);
    expect(hasEntitlement(nextPerks, 'pe-overlord')).toBe(true);
    expect(hasEntitlement(nextPerks, 'custom-title')).toBe(true);
    expect(hasEntitlement(nextPerks, 'girlfriend-sharon')).toBe(true);
    expect(nextPerks.bonusClaimed).toBe(true);
    expect(getCliveDisplayTitle(nextPerks)).toBe('PE OVERLORD');

    // Exclusive Gold cosmetics are automatically unlocked for Overlord owners
    const effective = getEffectiveOwnedItems(DEFAULT_OWNED_AVATAR, nextPerks);
    expect(effective.colors).toContain('gold');
    expect(effective.headgear).toContain('overlord-crown');
    expect(effective.outfits).toContain('gold-lanyard');

    // Non-Overlord users do not get exclusive Gold cosmetics
    const freeEffective = getEffectiveOwnedItems(
      DEFAULT_OWNED_AVATAR,
      EMPTY_SUPPORTER_PERKS
    );
    expect(freeEffective.colors).not.toContain('gold');
    expect(freeEffective.headgear).not.toContain('overlord-crown');
    expect(freeEffective.outfits).not.toContain('gold-lanyard');
  });

  it('keeps Overlord +5,000 bonus points strictly idempotent on repeat code claims', () => {
    const first = redeemSupporterCode('CLIVE-BOSS', EMPTY_SUPPORTER_PERKS);
    expect(first.ok).toBe(true);
    expect(first.bonusPoints).toBe(5000);

    const second = redeemSupporterCode('clive-boss', first.nextPerks);
    expect(second.ok).toBe(true);
    expect(second.bonusPoints).toBe(0);
    expect(hasEntitlement(second.nextPerks, 'pe-overlord')).toBe(true);
  });

  it('migrates legacy boolean-only saved perks cleanly into canonical entitlements[]', () => {
    const migrated = normalizeSupporterPerks({
      hasCustomTitle: true,
      customTitle: 'chief bottlejob',
      hasGirlfriend: true,
      hasOverlordBundle: false,
      bonusClaimed: false,
    });

    expect(migrated.entitlements).toEqual(
      expect.arrayContaining(['custom-title', 'girlfriend-sharon'])
    );
    expect(migrated.customTitle).toBe('CHIEF BOTTLEJOB');
    expect(getCliveDisplayTitle(migrated)).toBe('CHIEF BOTTLEJOB');
    expect(hasEntitlement(migrated, 'pe-overlord')).toBe(false);
  });

  it('unions paid entitlements conflict-free across cloud sync and round-trips through JT1 backup codes', () => {
    const titlePerks = redeemSupporterCode('CLIVE-TITLE', EMPTY_SUPPORTER_PERKS)
      .nextPerks;
    const customTitled = normalizeSupporterPerks({
      ...titlePerks,
      customTitle: 'CONE MONITOR',
    });
    const sharonPerks = redeemSupporterCode(
      'CLIVE-SHARON',
      EMPTY_SUPPORTER_PERKS
    ).nextPerks;

    const merged = mergeSupporterPerks(customTitled, sharonPerks, false);
    expect(hasEntitlement(merged, 'custom-title')).toBe(true);
    expect(hasEntitlement(merged, 'girlfriend-sharon')).toBe(true);
    expect(merged.customTitle).toBe('CONE MONITOR');

    // Full SyncSnapshot round-trip via JT1- transfer code
    const snap: SyncSnapshot = {
      preferences: DEFAULT_PREFERENCES,
      history: {
        recentExerciseIds: ['pushup'],
        lastCompletedDate: '2026-12-23',
        totalPoints: 5120,
      },
      avatarConfig: { ...DEFAULT_AVATAR, color: 'gold', headgear: 'overlord-crown', outfit: 'gold-lanyard' },
      ownedItems: DEFAULT_OWNED_AVATAR,
      supporterPerks: redeemSupporterCode('CLIVE-BOSS', EMPTY_SUPPORTER_PERKS).nextPerks,
      updatedAt: '2026-12-23T18:55:00.000Z',
    };

    const code = encodeBackupCode(snap);
    const decoded = decodeBackupCode(code);
    expect(decoded).not.toBeNull();
    expect(hasEntitlement(decoded?.supporterPerks, 'pe-overlord')).toBe(true);
    expect(hasEntitlement(decoded?.supporterPerks, 'girlfriend-sharon')).toBe(true);
    expect(decoded?.avatarConfig.color).toBe('gold');
    expect(decoded?.avatarConfig.headgear).toBe('overlord-crown');
    expect(decoded?.avatarConfig.outfit).toBe('gold-lanyard');

    // Merging with an older free snapshot never loses paid Overlord perks
    const freeSnap: SyncSnapshot = {
      preferences: DEFAULT_PREFERENCES,
      history: { recentExerciseIds: [], lastCompletedDate: null, totalPoints: 40 },
      avatarConfig: DEFAULT_AVATAR,
      ownedItems: DEFAULT_OWNED_AVATAR,
      supporterPerks: EMPTY_SUPPORTER_PERKS,
      updatedAt: '2026-12-23T19:00:00.000Z',
    };
    const mergedSnap = mergeSnapshots(snap, freeSnap);
    expect(hasEntitlement(mergedSnap.supporterPerks, 'pe-overlord')).toBe(true);
    expect(mergedSnap.history.totalPoints).toBe(5120);
  });

  describe('resetAllAppData safety for paid perks', () => {
    beforeEach(() => {
      vi.stubGlobal('localStorage', createMemoryStorage());
      vi.stubGlobal('sessionStorage', createMemoryStorage());
    });

    afterEach(() => {
      vi.unstubAllGlobals();
    });

    it('resets workout points and history to 0 while strictly preserving real-money supporter perks', () => {
      const overlord = normalizeSupporterPerks({
        ...redeemSupporterCode('CLIVE-BOSS', EMPTY_SUPPORTER_PERKS).nextPerks,
        customTitle: 'SIR CLIVE ’98',
      });
      saveSupporterPerks(overlord);
      recordCompletedWorkout(['pushup'], 620);

      resetAllAppData();

      // Progress & points wiped cleanly
      expect(loadHistory().totalPoints).toBe(0);

      // Paid entitlements & custom title remain 100% intact
      const afterReset = loadSupporterPerks();
      expect(hasEntitlement(afterReset, 'pe-overlord')).toBe(true);
      expect(hasEntitlement(afterReset, 'girlfriend-sharon')).toBe(true);
      expect(hasEntitlement(afterReset, 'custom-title')).toBe(true);
      expect(afterReset.customTitle).toBe('SIR CLIVE ’98');
    });

    it('blocks buying Girlfriend with points while allowing Title & Overlord with points and preserving across reset', () => {
      // Girlfriend perk cannot be bought directly with points regardless of balance
      const blockedGirlfriend = purchasePerkWithPoints(
        'girlfriend',
        EMPTY_SUPPORTER_PERKS,
        999999
      );
      expect(blockedGirlfriend.ok).toBe(false);
      expect(blockedGirlfriend.pointsSpent).toBe(0);

      // Custom Title blocked below 600 pts, succeeds at 600+ pts
      const tooLow = purchasePerkWithPoints('title', EMPTY_SUPPORTER_PERKS, 400);
      expect(tooLow.ok).toBe(false);
      expect(tooLow.pointsSpent).toBe(0);

      const boughtTitle = purchasePerkWithPoints(
        'title',
        EMPTY_SUPPORTER_PERKS,
        800
      );
      expect(boughtTitle.ok).toBe(true);
      expect(boughtTitle.pointsSpent).toBe(600);
      expect(hasEntitlement(boughtTitle.nextPerks, 'custom-title')).toBe(true);

      // Persist & reset everything -> point-bought perk survives!
      saveSupporterPerks(boughtTitle.nextPerks);
      recordCompletedWorkout(['pushup'], 200);
      resetAllAppData();

      expect(loadHistory().totalPoints).toBe(0);
      const afterReset = loadSupporterPerks();
      expect(hasEntitlement(afterReset, 'custom-title')).toBe(true);
    });

    it('generates contextual custom-title voicelines referencing Clive’s new name', () => {
      for (const ctx of ['menu', 'clear', 'victory', 'wardrobe', 'desk', 'set'] as const) {
        const line = pickCustomTitleQuip('CHIEF BOTTLEJOB', ctx);
        expect(line).toContain('CHIEF BOTTLEJOB');
      }
      const grand = pickCustomTitleQuip('SIR CLIVE ’98', 'set');
      expect(grand).toContain('SIR CLIVE ’98');
      expect(grand.toLowerCase()).toContain('respect');
    });
  });
});
