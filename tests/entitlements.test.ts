import { describe, expect, it } from 'vitest';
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
import { DEFAULT_AVATAR, DEFAULT_OWNED_AVATAR, DEFAULT_PREFERENCES } from '../src/lib/storage';
import { redeemSupporterCode } from '../src/lib/tipJar';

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
});
