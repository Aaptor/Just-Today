import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type {
  AvatarColor,
  AvatarConfig,
  AvatarEyewear,
  AvatarHeadgear,
  AvatarOutfit,
  Difficulty,
  DurationMinutes,
  EntitlementId,
  Equipment,
  LocationPreset,
  OwnedAvatarItems,
  SavedDayState,
  SupporterPerks,
  WorkoutHistory,
  WorkoutPreferences,
} from '../types';
import {
  grantEntitlement,
  mergeSupporterPerks,
  normalizeSupporterPerks,
  VALID_ENTITLEMENTS,
} from './entitlements';
import {
  DEFAULT_AVATAR,
  DEFAULT_OWNED_AVATAR,
  DEFAULT_PREFERENCES,
} from './storage';

export interface SyncSnapshot {
  preferences: WorkoutPreferences;
  history: WorkoutHistory;
  avatarConfig: AvatarConfig;
  ownedItems: OwnedAvatarItems;
  supporterPerks?: SupporterPerks;
  todayState?: SavedDayState | null;
  updatedAt: string;
}

export interface CloudSessionInfo {
  email: string | null;
  userId: string | null;
}

const BACKUP_PREFIX = 'JT1-';
const MAX_RECENT_EXERCISES = 12;

const VALID_DIFFICULTIES = new Set<Difficulty>([
  'easy',
  'medium',
  'hard',
  'brutal',
]);
const VALID_DURATIONS = new Set<DurationMinutes>([20, 40, 60, 90]);
const VALID_LOCATIONS = new Set<LocationPreset>([
  'home',
  'quiet',
  'gym',
  'outdoors',
]);
const VALID_EQUIPMENT = new Set<Equipment>([
  'bodyweight',
  'dumbbells',
  'bands',
  'pullup-bar',
  'kettlebell',
  'full-gym',
]);
const VALID_COLORS = new Set<AvatarColor>([
  'volt',
  'magenta',
  'bubblegum',
  'slime',
  'solar',
  'violet',
  'ice',
  'cyan',
  'orange',
  'crimson',
  'gold',
]);
const VALID_HEADGEAR = new Set<AvatarHeadgear>([
  'none',
  'cone',
  'propeller',
  'dunce',
  'banana',
  'sock',
  'bucket',
  'pigeon',
  'anvil',
  'crown-cardboard',
  'clown',
  'overlord-crown',
]);
const VALID_EYEWEAR = new Set<AvatarEyewear>([
  'none',
  'monocle',
  'googly',
  'pacifier',
  'tape',
  'snorkel',
  'clown-nose',
  'sticky-note',
  'blindfold',
]);
const VALID_OUTFITS = new Set<AvatarOutfit>([
  'none',
  'floaties',
  'bib',
  'bowtie',
  'shackle',
  'cone-collar',
  'sign',
  'tutu',
  'trash',
  'gold-lanyard',
]);

const DATE_KEY_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const BASE64URL_PATTERN = /^[A-Za-z0-9_-]+$/;

interface CompactBackupPayloadV1 {
  v: 1;
  u: string;
  p: [Difficulty, DurationMinutes, LocationPreset, Equipment[]];
  h: [number, string | null, string[]];
  a: [AvatarColor, AvatarHeadgear, AvatarEyewear, AvatarOutfit];
  o: [AvatarColor[], AvatarHeadgear[], AvatarEyewear[], AvatarOutfit[]];
  /** Optional supporter entitlements tuple: [entitlements[], customTitle, bonusClaimed] */
  s?: [EntitlementId[], string, boolean];
}

interface RemoteWorkoutRow {
  preferences: Partial<WorkoutPreferences> | null;
  history: Partial<WorkoutHistory> | null;
  avatar_config: Partial<AvatarConfig> | null;
  owned_items: Partial<OwnedAvatarItems> | null;
  supporter_perks?: Partial<SupporterPerks> | null;
  today_state: SavedDayState | null;
  updated_at: string | null;
}

interface VerifiedPurchaseRow {
  entitlement_id: string;
  purchased_at: string | null;
}

let cachedClient: SupabaseClient | null = null;
let cachedEnvSignature = '';

function getSupabaseEnv(): { url: string; anonKey: string } | null {
  const env = import.meta.env as Record<string, unknown> | undefined;
  const url =
    typeof env?.VITE_SUPABASE_URL === 'string'
      ? env.VITE_SUPABASE_URL.trim()
      : '';
  const anonKey =
    typeof env?.VITE_SUPABASE_ANON_KEY === 'string'
      ? env.VITE_SUPABASE_ANON_KEY.trim()
      : '';

  if (!url || !anonKey) return null;
  return { url, anonKey };
}

function getSupabaseClient(): SupabaseClient | null {
  const env = getSupabaseEnv();
  if (!env) {
    cachedClient = null;
    cachedEnvSignature = '';
    return null;
  }

  const signature = `${env.url}|${env.anonKey}`;
  if (cachedClient && cachedEnvSignature === signature) {
    return cachedClient;
  }

  cachedEnvSignature = signature;
  cachedClient = createClient(env.url, env.anonKey, {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
    },
  });
  return cachedClient;
}

function parseTimestamp(iso: string | null | undefined): number {
  if (!iso) return 0;
  const ms = Date.parse(iso);
  return Number.isFinite(ms) ? ms : 0;
}

function safePoints(value: unknown): number {
  return typeof value === 'number' && Number.isFinite(value)
    ? Math.max(0, Math.floor(value))
    : 0;
}

function unionUnique<T extends string>(
  ...lists: (readonly T[] | undefined)[]
): T[] {
  const seen = new Set<T>();
  for (const list of lists) {
    if (!Array.isArray(list)) continue;
    for (const item of list) {
      seen.add(item);
    }
  }
  return Array.from(seen);
}

function pickLatestDateKey(
  a: string | null | undefined,
  b: string | null | undefined
): string | null {
  const validA = typeof a === 'string' && DATE_KEY_PATTERN.test(a) ? a : null;
  const validB = typeof b === 'string' && DATE_KEY_PATTERN.test(b) ? b : null;
  if (validA && validB) return validA >= validB ? validA : validB;
  return validA ?? validB;
}

function filterValidSet<T extends string>(
  values: unknown,
  allowed: Set<T>
): T[] {
  if (!Array.isArray(values)) return [];
  const out: T[] = [];
  const seen = new Set<T>();
  for (const item of values) {
    if (typeof item === 'string' && allowed.has(item as T)) {
      const typed = item as T;
      if (!seen.has(typed)) {
        seen.add(typed);
        out.push(typed);
      }
    }
  }
  return out;
}

function sanitizeRemoteRow(row: RemoteWorkoutRow): SyncSnapshot {
  const rawPrefs = row.preferences ?? {};
  const equipment = filterValidSet(rawPrefs.equipment, VALID_EQUIPMENT);
  const preferences: WorkoutPreferences = {
    difficulty: VALID_DIFFICULTIES.has(rawPrefs.difficulty as Difficulty)
      ? (rawPrefs.difficulty as Difficulty)
      : DEFAULT_PREFERENCES.difficulty,
    duration: VALID_DURATIONS.has(rawPrefs.duration as DurationMinutes)
      ? (rawPrefs.duration as DurationMinutes)
      : DEFAULT_PREFERENCES.duration,
    location: VALID_LOCATIONS.has(rawPrefs.location as LocationPreset)
      ? (rawPrefs.location as LocationPreset)
      : DEFAULT_PREFERENCES.location,
    equipment:
      equipment.length > 0 ? equipment : [...DEFAULT_PREFERENCES.equipment],
  };

  const rawHistory = row.history ?? {};
  const recentExerciseIds = Array.isArray(rawHistory.recentExerciseIds)
    ? Array.from(
        new Set(
          rawHistory.recentExerciseIds.filter(
            (id): id is string => typeof id === 'string' && id.length > 0
          )
        )
      ).slice(0, MAX_RECENT_EXERCISES)
    : [];

  const history: WorkoutHistory = {
    recentExerciseIds,
    lastCompletedDate: pickLatestDateKey(rawHistory.lastCompletedDate, null),
    totalPoints: safePoints(rawHistory.totalPoints),
  };

  const rawAvatar = row.avatar_config ?? {};
  const avatarConfig: AvatarConfig = {
    color: VALID_COLORS.has(rawAvatar.color as AvatarColor)
      ? (rawAvatar.color as AvatarColor)
      : DEFAULT_AVATAR.color,
    headgear: VALID_HEADGEAR.has(rawAvatar.headgear as AvatarHeadgear)
      ? (rawAvatar.headgear as AvatarHeadgear)
      : DEFAULT_AVATAR.headgear,
    eyewear: VALID_EYEWEAR.has(rawAvatar.eyewear as AvatarEyewear)
      ? (rawAvatar.eyewear as AvatarEyewear)
      : DEFAULT_AVATAR.eyewear,
    outfit: VALID_OUTFITS.has(rawAvatar.outfit as AvatarOutfit)
      ? (rawAvatar.outfit as AvatarOutfit)
      : DEFAULT_AVATAR.outfit,
  };

  const rawOwned = row.owned_items ?? {};
  const ownedItems: OwnedAvatarItems = {
    colors: unionUnique(
      DEFAULT_OWNED_AVATAR.colors,
      filterValidSet(rawOwned.colors, VALID_COLORS),
      [avatarConfig.color]
    ),
    headgear: unionUnique(
      DEFAULT_OWNED_AVATAR.headgear,
      filterValidSet(rawOwned.headgear, VALID_HEADGEAR),
      [avatarConfig.headgear]
    ),
    eyewear: unionUnique(
      DEFAULT_OWNED_AVATAR.eyewear,
      filterValidSet(rawOwned.eyewear, VALID_EYEWEAR),
      [avatarConfig.eyewear]
    ),
    outfits: unionUnique(
      DEFAULT_OWNED_AVATAR.outfits,
      filterValidSet(rawOwned.outfits, VALID_OUTFITS),
      [avatarConfig.outfit]
    ),
  };

  const updatedAt =
    row.updated_at && parseTimestamp(row.updated_at) > 0
      ? row.updated_at
      : new Date().toISOString();

  const snapshot: SyncSnapshot = {
    preferences,
    history,
    avatarConfig,
    ownedItems,
    updatedAt,
  };

  if (row.supporter_perks && typeof row.supporter_perks === 'object') {
    snapshot.supporterPerks = normalizeSupporterPerks(row.supporter_perks);
  }

  if (row.today_state !== null && row.today_state !== undefined) {
    snapshot.todayState = row.today_state;
  }

  return snapshot;
}

function toBase64Url(text: string): string {
  const bytes = new TextEncoder().encode(text);
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(encoded: string): string | null {
  if (!encoded || !BASE64URL_PATTERN.test(encoded)) return null;
  try {
    const padded = encoded
      .replace(/-/g, '+')
      .replace(/_/g, '/')
      .padEnd(Math.ceil(encoded.length / 4) * 4, '=');
    const binary = atob(padded);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return new TextDecoder().decode(bytes);
  } catch {
    return null;
  }
}

export function isCloudConfigured(): boolean {
  return getSupabaseEnv() !== null;
}

export async function getCloudSession(): Promise<CloudSessionInfo> {
  const client = getSupabaseClient();
  if (!client) {
    return { email: null, userId: null };
  }

  try {
    const { data, error } = await client.auth.getSession();
    if (error || !data.session?.user) {
      return { email: null, userId: null };
    }
    return {
      email: data.session.user.email ?? null,
      userId: data.session.user.id,
    };
  } catch {
    return { email: null, userId: null };
  }
}

export function onCloudAuthChange(
  listener: (session: CloudSessionInfo) => void
): () => void {
  const client = getSupabaseClient();
  if (!client) {
    return () => {};
  }

  const { data } = client.auth.onAuthStateChange((_event, session) => {
    listener({
      email: session?.user?.email ?? null,
      userId: session?.user?.id ?? null,
    });
  });

  return () => {
    data.subscription.unsubscribe();
  };
}

export async function sendMagicLink(
  email: string,
  redirectQuery?: string
): Promise<{ ok: boolean; error?: string }> {
  const trimmed = email.trim();
  if (!EMAIL_PATTERN.test(trimmed)) {
    return { ok: false, error: 'Enter a valid email address.' };
  }

  const client = getSupabaseClient();
  if (!client) {
    return { ok: false, error: 'Cloud sync is not configured.' };
  }

  try {
    const querySuffix = redirectQuery
      ? redirectQuery.startsWith('?')
        ? redirectQuery
        : `?${redirectQuery}`
      : '';
    const emailRedirectTo =
      typeof window !== 'undefined'
        ? `${window.location.origin}${window.location.pathname}${querySuffix}`
        : undefined;

    const { error } = await client.auth.signInWithOtp({
      email: trimmed,
      options: emailRedirectTo ? { emailRedirectTo } : undefined,
    });

    if (error) {
      return { ok: false, error: error.message };
    }
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Failed to send magic link.',
    };
  }
}

export async function restoreVerifiedPurchases(
  currentPerks: SupporterPerks
): Promise<{
  ok: boolean;
  email: string | null;
  restoredIds: EntitlementId[];
  nextPerks: SupporterPerks;
  bonusPoints: number;
  error?: string;
}> {
  const normalized = normalizeSupporterPerks(currentPerks);
  const client = getSupabaseClient();
  if (!client) {
    return {
      ok: false,
      email: null,
      restoredIds: [],
      nextPerks: normalized,
      bonusPoints: 0,
      error: 'Cloud sync is not configured.',
    };
  }

  try {
    const { data: sessionData, error: sessionError } =
      await client.auth.getSession();
    const email = sessionData.session?.user?.email ?? null;
    if (sessionError || !email) {
      return {
        ok: false,
        email: null,
        restoredIds: [],
        nextPerks: normalized,
        bonusPoints: 0,
        error: 'Verify your email first to restore Stripe purchases.',
      };
    }

    const { data, error } = await client
      .from('supporter_purchases')
      .select('entitlement_id, purchased_at');

    if (error) {
      return {
        ok: false,
        email,
        restoredIds: [],
        nextPerks: normalized,
        bonusPoints: 0,
        error: error.message,
      };
    }

    const rows = (data ?? []) as VerifiedPurchaseRow[];
    let nextPerks = normalized;
    let totalBonus = 0;
    const restoredSet = new Set<EntitlementId>();

    for (const row of rows) {
      if (
        typeof row.entitlement_id === 'string' &&
        VALID_ENTITLEMENTS.has(row.entitlement_id as EntitlementId)
      ) {
        const id = row.entitlement_id as EntitlementId;
        restoredSet.add(id);
        const granted = grantEntitlement(
          nextPerks,
          id,
          'cloud',
          row.purchased_at ?? new Date().toISOString()
        );
        nextPerks = granted.nextPerks;
        totalBonus += granted.bonusPoints;
      }
    }

    return {
      ok: true,
      email,
      restoredIds: Array.from(restoredSet),
      nextPerks,
      bonusPoints: totalBonus,
    };
  } catch (err) {
    return {
      ok: false,
      email: null,
      restoredIds: [],
      nextPerks: normalized,
      bonusPoints: 0,
      error: err instanceof Error ? err.message : 'Purchase restore failed.',
    };
  }
}

export async function signOutCloud(): Promise<void> {
  const client = getSupabaseClient();
  if (!client) return;

  try {
    await client.auth.signOut();
  } catch {
    // Ignore sign-out errors when offline
  }
}

/**
 * Pure, deterministic conflict-free merge of local and remote snapshots.
 * - Keeps `Math.max` of `totalPoints`.
 * - Unions all owned avatar item arrays (never loses unlocked drip).
 * - Merges `recentExerciseIds` deduplicated, newest first, capped at 12.
 * - Picks the latest `lastCompletedDate`.
 * - Uses last-write-wins (by `updatedAt`) for `preferences`, `avatarConfig`,
 *   and optional `todayState`.
 */
export function mergeSnapshots(
  local: SyncSnapshot,
  remote: SyncSnapshot
): SyncSnapshot {
  const localTs = parseTimestamp(local.updatedAt);
  const remoteTs = parseTimestamp(remote.updatedAt);
  const remoteIsNewer = remoteTs > localTs;

  const newer = remoteIsNewer ? remote : local;
  const older = remoteIsNewer ? local : remote;

  const recentExerciseIds = unionUnique(
    newer.history.recentExerciseIds,
    older.history.recentExerciseIds
  ).slice(0, MAX_RECENT_EXERCISES);

  const mergedAvatar: AvatarConfig = {
    color: newer.avatarConfig.color,
    headgear: newer.avatarConfig.headgear,
    eyewear: newer.avatarConfig.eyewear,
    outfit: newer.avatarConfig.outfit,
  };

  const mergedOwned: OwnedAvatarItems = {
    colors: unionUnique(
      DEFAULT_OWNED_AVATAR.colors,
      local.ownedItems.colors,
      remote.ownedItems.colors,
      [mergedAvatar.color]
    ),
    headgear: unionUnique(
      DEFAULT_OWNED_AVATAR.headgear,
      local.ownedItems.headgear,
      remote.ownedItems.headgear,
      [mergedAvatar.headgear]
    ),
    eyewear: unionUnique(
      DEFAULT_OWNED_AVATAR.eyewear,
      local.ownedItems.eyewear,
      remote.ownedItems.eyewear,
      [mergedAvatar.eyewear]
    ),
    outfits: unionUnique(
      DEFAULT_OWNED_AVATAR.outfits,
      local.ownedItems.outfits,
      remote.ownedItems.outfits,
      [mergedAvatar.outfit]
    ),
  };

  const mergedUpdatedAt =
    remoteIsNewer
      ? remote.updatedAt
      : localTs > 0
        ? local.updatedAt
        : remoteTs > 0
          ? remote.updatedAt
          : new Date().toISOString();

  const mergedDailyPoints: Record<string, number> = {};
  for (const source of [local.history.dailyPoints, remote.history.dailyPoints]) {
    if (!source) continue;
    for (const [dateKey, pts] of Object.entries(source)) {
      if (DATE_KEY_PATTERN.test(dateKey) && Number.isFinite(pts) && pts > 0) {
        mergedDailyPoints[dateKey] = Math.max(
          mergedDailyPoints[dateKey] ?? 0,
          Math.round(pts)
        );
      }
    }
  }

  const merged: SyncSnapshot = {
    preferences: {
      difficulty: newer.preferences.difficulty,
      duration: newer.preferences.duration,
      location: newer.preferences.location,
      equipment: [...newer.preferences.equipment],
    },
    history: {
      totalPoints: Math.max(
        safePoints(local.history.totalPoints),
        safePoints(remote.history.totalPoints)
      ),
      recentExerciseIds,
      lastCompletedDate: pickLatestDateKey(
        local.history.lastCompletedDate,
        remote.history.lastCompletedDate
      ),
      dailyPoints: mergedDailyPoints,
    },
    avatarConfig: mergedAvatar,
    ownedItems: mergedOwned,
    updatedAt: mergedUpdatedAt,
  };

  if (local.supporterPerks || remote.supporterPerks) {
    merged.supporterPerks = mergeSupporterPerks(
      local.supporterPerks,
      remote.supporterPerks,
      remoteIsNewer
    );
  }

  if (local.todayState !== undefined || remote.todayState !== undefined) {
    merged.todayState =
      newer.todayState !== undefined ? newer.todayState : older.todayState;
  }

  return merged;
}

export async function syncWithCloud(
  local: SyncSnapshot
): Promise<{ ok: boolean; merged?: SyncSnapshot; error?: string }> {
  const client = getSupabaseClient();
  if (!client) {
    return { ok: false, error: 'Cloud sync is not configured.' };
  }

  try {
    const { data: sessionData, error: sessionError } =
      await client.auth.getSession();
    const userId = sessionData.session?.user?.id;
    if (sessionError || !userId) {
      return { ok: false, error: 'Not signed in.' };
    }

    const { data: remoteRow, error: selectError } = await client
      .from('user_workout_state')
      .select(
        'preferences, history, avatar_config, owned_items, supporter_perks, today_state, updated_at'
      )
      .eq('user_id', userId)
      .maybeSingle();

    if (selectError) {
      return { ok: false, error: selectError.message };
    }

    let merged = remoteRow
      ? mergeSnapshots(local, sanitizeRemoteRow(remoteRow as RemoteWorkoutRow))
      : local;

    // Also pull any verified Stripe purchases recorded for this verified email
    const { data: purchaseRows } = await client
      .from('supporter_purchases')
      .select('entitlement_id, purchased_at');

    if (Array.isArray(purchaseRows) && purchaseRows.length > 0) {
      let nextPerks = normalizeSupporterPerks(merged.supporterPerks);
      let bonusPoints = 0;
      for (const row of purchaseRows as VerifiedPurchaseRow[]) {
        if (
          typeof row.entitlement_id === 'string' &&
          VALID_ENTITLEMENTS.has(row.entitlement_id as EntitlementId)
        ) {
          const granted = grantEntitlement(
            nextPerks,
            row.entitlement_id as EntitlementId,
            'cloud',
            row.purchased_at ?? new Date().toISOString()
          );
          nextPerks = granted.nextPerks;
          bonusPoints += granted.bonusPoints;
        }
      }
      merged = {
        ...merged,
        supporterPerks: nextPerks,
        history:
          bonusPoints > 0
            ? {
                ...merged.history,
                totalPoints: merged.history.totalPoints + bonusPoints,
              }
            : merged.history,
      };
    }

    const upsertPayload: Record<string, unknown> = {
      user_id: userId,
      preferences: merged.preferences,
      history: merged.history,
      avatar_config: merged.avatarConfig,
      owned_items: merged.ownedItems,
      supporter_perks: normalizeSupporterPerks(merged.supporterPerks),
      updated_at: merged.updatedAt,
    };

    if (merged.todayState !== undefined) {
      upsertPayload.today_state = merged.todayState;
    }

    const { error: upsertError } = await client
      .from('user_workout_state')
      .upsert(upsertPayload, { onConflict: 'user_id' });

    if (upsertError) {
      return { ok: false, error: upsertError.message };
    }

    return { ok: true, merged };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Cloud sync failed.',
    };
  }
}

/**
 * Encodes a SyncSnapshot into a compact, versioned `JT1-...` URL-safe base64
 * transfer code for instant offline cross-device backup & restore.
 */
export function encodeBackupCode(snapshot: SyncSnapshot): string {
  const updatedAt =
    parseTimestamp(snapshot.updatedAt) > 0
      ? snapshot.updatedAt
      : new Date().toISOString();

  const payload: CompactBackupPayloadV1 = {
    v: 1,
    u: updatedAt,
    p: [
      snapshot.preferences.difficulty,
      snapshot.preferences.duration,
      snapshot.preferences.location,
      [...snapshot.preferences.equipment],
    ],
    h: [
      safePoints(snapshot.history.totalPoints),
      pickLatestDateKey(snapshot.history.lastCompletedDate, null),
      snapshot.history.recentExerciseIds.slice(0, MAX_RECENT_EXERCISES),
    ],
    a: [
      snapshot.avatarConfig.color,
      snapshot.avatarConfig.headgear,
      snapshot.avatarConfig.eyewear,
      snapshot.avatarConfig.outfit,
    ],
    o: [
      unionUnique(DEFAULT_OWNED_AVATAR.colors, snapshot.ownedItems.colors),
      unionUnique(DEFAULT_OWNED_AVATAR.headgear, snapshot.ownedItems.headgear),
      unionUnique(DEFAULT_OWNED_AVATAR.eyewear, snapshot.ownedItems.eyewear),
      unionUnique(DEFAULT_OWNED_AVATAR.outfits, snapshot.ownedItems.outfits),
    ],
  };

  if (snapshot.supporterPerks) {
    const normalizedPerks = normalizeSupporterPerks(snapshot.supporterPerks);
    if (normalizedPerks.entitlements.length > 0 || normalizedPerks.customTitle) {
      payload.s = [
        normalizedPerks.entitlements,
        normalizedPerks.customTitle,
        normalizedPerks.bonusClaimed,
      ];
    }
  }

  return `${BACKUP_PREFIX}${toBase64Url(JSON.stringify(payload))}`;
}

/**
 * Safely validates and parses a `JT1-...` backup code back into a SyncSnapshot.
 * Returns `null` for any invalid, corrupted, or unsupported payload.
 */
export function decodeBackupCode(code: string): SyncSnapshot | null {
  if (typeof code !== 'string') return null;

  const cleaned = code.replace(/\s+/g, '');
  if (!cleaned.startsWith(BACKUP_PREFIX)) return null;

  const encodedBody = cleaned.slice(BACKUP_PREFIX.length);
  const jsonText = fromBase64Url(encodedBody);
  if (!jsonText) return null;

  let parsed: unknown;
  try {
    parsed = JSON.parse(jsonText);
  } catch {
    return null;
  }

  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return null;
  }

  const record = parsed as Record<string, unknown>;
  if (record.v !== 1) return null;

  if (typeof record.u !== 'string' || parseTimestamp(record.u) <= 0) {
    return null;
  }

  // Validate preferences tuple: [difficulty, duration, location, equipment[]]
  if (!Array.isArray(record.p) || record.p.length !== 4) return null;
  const [difficulty, duration, location, rawEquipment] = record.p;
  if (
    !VALID_DIFFICULTIES.has(difficulty as Difficulty) ||
    !VALID_DURATIONS.has(duration as DurationMinutes) ||
    !VALID_LOCATIONS.has(location as LocationPreset)
  ) {
    return null;
  }
  const equipment = filterValidSet(rawEquipment, VALID_EQUIPMENT);
  if (equipment.length === 0) return null;

  // Validate history tuple: [totalPoints, lastCompletedDate, recentExerciseIds]
  if (!Array.isArray(record.h) || record.h.length !== 3) return null;
  const [rawPoints, rawLastDate, rawRecent] = record.h;
  if (
    typeof rawPoints !== 'number' ||
    !Number.isFinite(rawPoints) ||
    rawPoints < 0
  ) {
    return null;
  }
  if (
    rawLastDate !== null &&
    (typeof rawLastDate !== 'string' || !DATE_KEY_PATTERN.test(rawLastDate))
  ) {
    return null;
  }
  if (
    !Array.isArray(rawRecent) ||
    !rawRecent.every((item) => typeof item === 'string')
  ) {
    return null;
  }
  const recentExerciseIds = Array.from(
    new Set(rawRecent.filter((id) => id.length > 0))
  ).slice(0, MAX_RECENT_EXERCISES);

  // Validate avatar config tuple: [color, headgear, eyewear, outfit]
  if (!Array.isArray(record.a) || record.a.length !== 4) return null;
  const [color, headgear, eyewear, outfit] = record.a;
  if (
    !VALID_COLORS.has(color as AvatarColor) ||
    !VALID_HEADGEAR.has(headgear as AvatarHeadgear) ||
    !VALID_EYEWEAR.has(eyewear as AvatarEyewear) ||
    !VALID_OUTFITS.has(outfit as AvatarOutfit)
  ) {
    return null;
  }

  // Validate owned items tuple: [colors[], headgear[], eyewear[], outfits[]]
  if (!Array.isArray(record.o) || record.o.length !== 4) return null;
  const [rawColors, rawHeadgear, rawEyewear, rawOutfits] = record.o;
  if (
    !Array.isArray(rawColors) ||
    !Array.isArray(rawHeadgear) ||
    !Array.isArray(rawEyewear) ||
    !Array.isArray(rawOutfits)
  ) {
    return null;
  }

  const avatarConfig: AvatarConfig = {
    color: color as AvatarColor,
    headgear: headgear as AvatarHeadgear,
    eyewear: eyewear as AvatarEyewear,
    outfit: outfit as AvatarOutfit,
  };

  const ownedItems: OwnedAvatarItems = {
    colors: unionUnique(
      DEFAULT_OWNED_AVATAR.colors,
      filterValidSet(rawColors, VALID_COLORS),
      [avatarConfig.color]
    ),
    headgear: unionUnique(
      DEFAULT_OWNED_AVATAR.headgear,
      filterValidSet(rawHeadgear, VALID_HEADGEAR),
      [avatarConfig.headgear]
    ),
    eyewear: unionUnique(
      DEFAULT_OWNED_AVATAR.eyewear,
      filterValidSet(rawEyewear, VALID_EYEWEAR),
      [avatarConfig.eyewear]
    ),
    outfits: unionUnique(
      DEFAULT_OWNED_AVATAR.outfits,
      filterValidSet(rawOutfits, VALID_OUTFITS),
      [avatarConfig.outfit]
    ),
  };

  let supporterPerks: SupporterPerks | undefined;
  if (Array.isArray(record.s) && record.s.length >= 2) {
    const [rawEnts, rawTitle, rawBonus] = record.s;
    const validEnts = filterValidSet(rawEnts, VALID_ENTITLEMENTS);
    supporterPerks = normalizeSupporterPerks({
      entitlements: validEnts,
      customTitle: typeof rawTitle === 'string' ? rawTitle : '',
      bonusClaimed: Boolean(rawBonus),
    });
  }

  return {
    preferences: {
      difficulty: difficulty as Difficulty,
      duration: duration as DurationMinutes,
      location: location as LocationPreset,
      equipment,
    },
    history: {
      totalPoints: Math.floor(rawPoints),
      lastCompletedDate: rawLastDate,
      recentExerciseIds,
    },
    avatarConfig,
    ownedItems,
    ...(supporterPerks ? { supporterPerks } : {}),
    updatedAt: record.u,
  };
}
