import type {
  AvatarColor,
  AvatarHeadgear,
  AvatarOutfit,
  EntitlementId,
  EntitlementRecord,
  EntitlementSource,
  OwnedAvatarItems,
  SupporterPerks,
} from '../types';

export const OVERLORD_BONUS_POINTS = 5000;

export const VALID_ENTITLEMENTS = new Set<EntitlementId>([
  'custom-title',
  'girlfriend-sharon',
  'pe-overlord',
]);

export interface EntitlementDefinition {
  id: EntitlementId;
  label: string;
  /** Child entitlements automatically granted when this bundle is owned */
  implies?: EntitlementId[];
  /** One-time bonus Wardrobe points granted on initial unlock */
  bonusPoints?: number;
  /** Exclusive Wardrobe items automatically owned while this entitlement is active */
  exclusiveItems?: {
    colors?: AvatarColor[];
    headgear?: AvatarHeadgear[];
    outfits?: AvatarOutfit[];
  };
}

/**
 * Central future-proof Entitlements registry.
 * Adding new supporter packs (e.g. 'overload-logger', 'music-pack-dnb', 'lore-season-2')
 * only requires adding an entry here + wiring its feature check via `hasEntitlement`.
 */
export const ENTITLEMENT_REGISTRY: Record<EntitlementId, EntitlementDefinition> =
  {
    'custom-title': {
      id: 'custom-title',
      label: 'Custom Title for Clive',
    },
    'girlfriend-sharon': {
      id: 'girlfriend-sharon',
      label: 'Sharon from Accounts',
    },
    'pe-overlord': {
      id: 'pe-overlord',
      label: 'Full PE Overlord Bundle',
      implies: ['custom-title', 'girlfriend-sharon'],
      bonusPoints: OVERLORD_BONUS_POINTS,
      exclusiveItems: {
        colors: ['gold'],
        headgear: ['overlord-crown'],
        outfits: ['gold-lanyard'],
      },
    },
  };

export const EMPTY_SUPPORTER_PERKS: SupporterPerks = {
  entitlements: [],
  records: [],
  hasCustomTitle: false,
  customTitle: '',
  hasGirlfriend: false,
  hasOverlordBundle: false,
  bonusClaimed: false,
};

function expandEntitlements(ids: Iterable<EntitlementId>): EntitlementId[] {
  const set = new Set<EntitlementId>();
  const addWithImplied = (id: EntitlementId) => {
    if (!VALID_ENTITLEMENTS.has(id) || set.has(id)) return;
    set.add(id);
    const def = ENTITLEMENT_REGISTRY[id];
    if (def?.implies) {
      for (const child of def.implies) {
        addWithImplied(child);
      }
    }
  };
  for (const id of ids) {
    addWithImplied(id);
  }
  return Array.from(set);
}

/**
 * Migrates any legacy boolean-only SupporterPerks payload into the canonical
 * EntitlementId[] format while keeping convenience booleans in sync.
 */
export function normalizeSupporterPerks(
  raw: Partial<SupporterPerks> | null | undefined
): SupporterPerks {
  if (!raw || typeof raw !== 'object') {
    return { ...EMPTY_SUPPORTER_PERKS, entitlements: [], records: [] };
  }

  const collected: EntitlementId[] = [];
  if (Array.isArray(raw.entitlements)) {
    for (const item of raw.entitlements) {
      if (typeof item === 'string' && VALID_ENTITLEMENTS.has(item as EntitlementId)) {
        collected.push(item as EntitlementId);
      }
    }
  }
  if (raw.hasCustomTitle) collected.push('custom-title');
  if (raw.hasGirlfriend) collected.push('girlfriend-sharon');
  if (raw.hasOverlordBundle) collected.push('pe-overlord');

  const entitlements = expandEntitlements(collected);
  const records: EntitlementRecord[] = Array.isArray(raw.records)
    ? raw.records.filter(
        (r): r is EntitlementRecord =>
          Boolean(r) &&
          typeof r.id === 'string' &&
          VALID_ENTITLEMENTS.has(r.id as EntitlementId) &&
          typeof r.grantedAt === 'string'
      )
    : [];

  const customTitle =
    typeof raw.customTitle === 'string'
      ? raw.customTitle.trim().toUpperCase().slice(0, 24)
      : '';

  return {
    entitlements,
    records,
    hasCustomTitle: entitlements.includes('custom-title'),
    customTitle,
    hasGirlfriend: entitlements.includes('girlfriend-sharon'),
    hasOverlordBundle: entitlements.includes('pe-overlord'),
    bonusClaimed: Boolean(raw.bonusClaimed),
  };
}

export function hasEntitlement(
  perks: SupporterPerks | undefined | null,
  id: EntitlementId
): boolean {
  if (!perks) return false;
  if (Array.isArray(perks.entitlements) && perks.entitlements.includes(id)) {
    return true;
  }
  if (id === 'custom-title') {
    return Boolean(perks.hasCustomTitle || perks.hasOverlordBundle);
  }
  if (id === 'girlfriend-sharon') {
    return Boolean(perks.hasGirlfriend || perks.hasOverlordBundle);
  }
  if (id === 'pe-overlord') {
    return Boolean(perks.hasOverlordBundle);
  }
  return false;
}

export function grantEntitlement(
  current: SupporterPerks,
  id: EntitlementId,
  source: EntitlementSource = 'code',
  nowIso: string = new Date().toISOString()
): { nextPerks: SupporterPerks; bonusPoints: number } {
  const normalized = normalizeSupporterPerks(current);
  const nextEntitlements = expandEntitlements([...normalized.entitlements, id]);
  const def = ENTITLEMENT_REGISTRY[id];

  const existingRecords = normalized.records ?? [];
  const hasRecord = existingRecords.some((r) => r.id === id);
  const nextRecords: EntitlementRecord[] = hasRecord
    ? existingRecords
    : [...existingRecords, { id, grantedAt: nowIso, source }];

  const shouldGrantBonus =
    Boolean(def.bonusPoints) && !normalized.bonusClaimed;
  const bonusPoints = shouldGrantBonus ? (def.bonusPoints ?? 0) : 0;

  const defaultCustomTitle =
    id === 'pe-overlord'
      ? 'PE OVERLORD'
      : id === 'custom-title'
        ? 'HEAD OF PE (REAL)'
        : '';

  const nextPerks = normalizeSupporterPerks({
    ...normalized,
    entitlements: nextEntitlements,
    records: nextRecords,
    customTitle: normalized.customTitle || defaultCustomTitle,
    bonusClaimed: normalized.bonusClaimed || shouldGrantBonus,
  });

  return { nextPerks, bonusPoints };
}

/**
 * Conflict-free union merge for cloud sync & transfer codes:
 * Paid entitlements are NEVER lost on merge.
 */
export function mergeSupporterPerks(
  local: SupporterPerks | undefined,
  remote: SupporterPerks | undefined,
  remoteIsNewer: boolean
): SupporterPerks {
  const loc = normalizeSupporterPerks(local);
  const rem = normalizeSupporterPerks(remote);

  const mergedEntitlements = expandEntitlements([
    ...loc.entitlements,
    ...rem.entitlements,
  ]);

  const recordMap = new Map<EntitlementId, EntitlementRecord>();
  for (const r of [...(loc.records ?? []), ...(rem.records ?? [])]) {
    if (!recordMap.has(r.id)) {
      recordMap.set(r.id, r);
    }
  }

  const preferredTitle = remoteIsNewer
    ? rem.customTitle || loc.customTitle
    : loc.customTitle || rem.customTitle;

  return normalizeSupporterPerks({
    entitlements: mergedEntitlements,
    records: Array.from(recordMap.values()),
    customTitle: preferredTitle,
    bonusClaimed: loc.bonusClaimed || rem.bonusClaimed,
  });
}

/**
 * Unions standard owned Wardrobe items with any exclusive cosmetics granted by active entitlements.
 */
export function getEffectiveOwnedItems(
  owned: OwnedAvatarItems,
  perks: SupporterPerks | undefined | null
): OwnedAvatarItems {
  const colors = new Set<AvatarColor>(owned.colors);
  const headgear = new Set<AvatarHeadgear>(owned.headgear);
  const outfits = new Set<AvatarOutfit>(owned.outfits);

  for (const id of Object.keys(ENTITLEMENT_REGISTRY) as EntitlementId[]) {
    if (!hasEntitlement(perks, id)) continue;
    const ex = ENTITLEMENT_REGISTRY[id].exclusiveItems;
    if (!ex) continue;
    ex.colors?.forEach((c) => colors.add(c));
    ex.headgear?.forEach((h) => headgear.add(h));
    ex.outfits?.forEach((o) => outfits.add(o));
  }

  return {
    colors: Array.from(colors),
    headgear: Array.from(headgear),
    eyewear: [...owned.eyewear],
    outfits: Array.from(outfits),
  };
}

export function getCliveDisplayTitle(
  perks: SupporterPerks | undefined | null
): string {
  if (hasEntitlement(perks, 'custom-title') && perks?.customTitle.trim()) {
    return perks.customTitle.trim().toUpperCase();
  }
  return 'MR. CLIVE';
}
