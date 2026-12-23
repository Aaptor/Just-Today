// Just Today PWA — Supabase Edge Function REST API for Cloud Sync
// Deploy with: supabase functions deploy sync
//
// Endpoints:
//   GET  /functions/v1/sync  -> Pull authenticated user's workout state
//   POST /functions/v1/sync  -> Conflict-free smart merge of local + remote state

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

type Difficulty = 'easy' | 'medium' | 'hard';
type DurationMinutes = 20 | 40 | 60 | 90;
type LocationPreset = 'home' | 'quiet' | 'gym' | 'outdoors';
type Equipment =
  | 'bodyweight'
  | 'dumbbells'
  | 'bands'
  | 'pullup-bar'
  | 'kettlebell'
  | 'full-gym';

type AvatarColor = 'volt' | 'cyan' | 'magenta' | 'solar' | 'violet' | 'orange';
type AvatarHeadgear = 'none' | 'headband' | 'cap' | 'crown' | 'halo' | 'horns';
type AvatarEyewear = 'none' | 'shades' | 'visor' | 'eyepatch' | 'scouter';
type AvatarOutfit = 'none' | 'hoodie' | 'chain' | 'scarf' | 'cape';

interface WorkoutPreferences {
  difficulty: Difficulty;
  duration: DurationMinutes;
  location: LocationPreset;
  equipment: Equipment[];
}

interface WorkoutHistory {
  recentExerciseIds: string[];
  lastCompletedDate: string | null;
  totalPoints: number;
}

interface AvatarConfig {
  color: AvatarColor;
  headgear: AvatarHeadgear;
  eyewear: AvatarEyewear;
  outfit: AvatarOutfit;
}

interface OwnedAvatarItems {
  colors: AvatarColor[];
  headgear: AvatarHeadgear[];
  eyewear: AvatarEyewear[];
  outfits: AvatarOutfit[];
}

interface SyncState {
  preferences: WorkoutPreferences;
  history: WorkoutHistory;
  avatarConfig: AvatarConfig;
  ownedItems: OwnedAvatarItems;
  todayState: Record<string, unknown> | null;
  updatedAt: string;
}

interface DbWorkoutRow {
  user_id: string;
  preferences: WorkoutPreferences | null;
  history: WorkoutHistory | null;
  avatar_config: AvatarConfig | null;
  owned_items: OwnedAvatarItems | null;
  today_state: Record<string, unknown> | null;
  updated_at: string | null;
}

const DEFAULT_PREFERENCES: WorkoutPreferences = {
  difficulty: 'medium',
  duration: 20,
  location: 'home',
  equipment: ['bodyweight'],
};

const DEFAULT_HISTORY: WorkoutHistory = {
  recentExerciseIds: [],
  lastCompletedDate: null,
  totalPoints: 0,
};

const DEFAULT_AVATAR: AvatarConfig = {
  color: 'volt',
  headgear: 'none',
  eyewear: 'none',
  outfit: 'none',
};

const DEFAULT_OWNED_AVATAR: OwnedAvatarItems = {
  colors: ['volt'],
  headgear: ['none'],
  eyewear: ['none'],
  outfits: ['none'],
};

const CORS_HEADERS: Record<string, string> = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers':
    'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
};

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      ...CORS_HEADERS,
      'Content-Type': 'application/json',
    },
  });
}

function parseTimestamp(iso: string | null | undefined): number {
  if (!iso) return 0;
  const ms = Date.parse(iso);
  return Number.isFinite(ms) ? ms : 0;
}

function safePoints(val: unknown): number {
  return typeof val === 'number' && Number.isFinite(val)
    ? Math.max(0, Math.floor(val))
    : 0;
}

function unionStrings<T extends string>(...lists: (readonly T[] | undefined)[]): T[] {
  const out = new Set<T>();
  for (const list of lists) {
    if (!Array.isArray(list)) continue;
    for (const item of list) {
      if (typeof item === 'string') out.add(item);
    }
  }
  return Array.from(out);
}

function pickLatestDate(a: string | null, b: string | null): string | null {
  if (a && b) return a >= b ? a : b;
  return a ?? b ?? null;
}

function normalizeState(input: Record<string, unknown>): SyncState {
  const rawPrefs = (input.preferences ?? DEFAULT_PREFERENCES) as Partial<WorkoutPreferences>;
  const rawHistory = (input.history ?? DEFAULT_HISTORY) as Partial<WorkoutHistory>;
  const rawAvatar = (input.avatarConfig ??
    input.avatar_config ??
    DEFAULT_AVATAR) as Partial<AvatarConfig>;
  const rawOwned = (input.ownedItems ??
    input.owned_items ??
    DEFAULT_OWNED_AVATAR) as Partial<OwnedAvatarItems>;
  const rawToday =
    input.todayState !== undefined
      ? input.todayState
      : input.today_state !== undefined
        ? input.today_state
        : null;
  const rawUpdatedAt =
    typeof input.updatedAt === 'string'
      ? input.updatedAt
      : typeof input.updated_at === 'string'
        ? input.updated_at
        : new Date().toISOString();

  return {
    preferences: {
      difficulty: rawPrefs.difficulty ?? DEFAULT_PREFERENCES.difficulty,
      duration: rawPrefs.duration ?? DEFAULT_PREFERENCES.duration,
      location: rawPrefs.location ?? DEFAULT_PREFERENCES.location,
      equipment:
        Array.isArray(rawPrefs.equipment) && rawPrefs.equipment.length > 0
          ? [...rawPrefs.equipment]
          : [...DEFAULT_PREFERENCES.equipment],
    },
    history: {
      recentExerciseIds: Array.isArray(rawHistory.recentExerciseIds)
        ? rawHistory.recentExerciseIds
            .filter((id): id is string => typeof id === 'string')
            .slice(0, 12)
        : [],
      lastCompletedDate:
        typeof rawHistory.lastCompletedDate === 'string'
          ? rawHistory.lastCompletedDate
          : null,
      totalPoints: safePoints(rawHistory.totalPoints),
    },
    avatarConfig: {
      color: rawAvatar.color ?? DEFAULT_AVATAR.color,
      headgear: rawAvatar.headgear ?? DEFAULT_AVATAR.headgear,
      eyewear: rawAvatar.eyewear ?? DEFAULT_AVATAR.eyewear,
      outfit: rawAvatar.outfit ?? DEFAULT_AVATAR.outfit,
    },
    ownedItems: {
      colors: unionStrings(DEFAULT_OWNED_AVATAR.colors, rawOwned.colors),
      headgear: unionStrings(DEFAULT_OWNED_AVATAR.headgear, rawOwned.headgear),
      eyewear: unionStrings(DEFAULT_OWNED_AVATAR.eyewear, rawOwned.eyewear),
      outfits: unionStrings(DEFAULT_OWNED_AVATAR.outfits, rawOwned.outfits),
    },
    todayState:
      rawToday && typeof rawToday === 'object'
        ? (rawToday as Record<string, unknown>)
        : null,
    updatedAt:
      parseTimestamp(rawUpdatedAt) > 0
        ? rawUpdatedAt
        : new Date().toISOString(),
  };
}

function rowToState(row: DbWorkoutRow): SyncState {
  return normalizeState({
    preferences: row.preferences,
    history: row.history,
    avatar_config: row.avatar_config,
    owned_items: row.owned_items,
    today_state: row.today_state,
    updated_at: row.updated_at,
  });
}

function smartMerge(local: SyncState, remote: SyncState): SyncState {
  const localTs = parseTimestamp(local.updatedAt);
  const remoteTs = parseTimestamp(remote.updatedAt);
  const remoteIsNewer = remoteTs > localTs;

  const newer = remoteIsNewer ? remote : local;
  const older = remoteIsNewer ? local : remote;

  const mergedRecentIds = unionStrings(
    newer.history.recentExerciseIds,
    older.history.recentExerciseIds
  ).slice(0, 12);

  return {
    preferences: {
      ...newer.preferences,
      equipment: [...newer.preferences.equipment],
    },
    history: {
      totalPoints: Math.max(
        safePoints(local.history.totalPoints),
        safePoints(remote.history.totalPoints)
      ),
      recentExerciseIds: mergedRecentIds,
      lastCompletedDate: pickLatestDate(
        local.history.lastCompletedDate,
        remote.history.lastCompletedDate
      ),
    },
    avatarConfig: { ...newer.avatarConfig },
    ownedItems: {
      colors: unionStrings(
        DEFAULT_OWNED_AVATAR.colors,
        local.ownedItems.colors,
        remote.ownedItems.colors
      ),
      headgear: unionStrings(
        DEFAULT_OWNED_AVATAR.headgear,
        local.ownedItems.headgear,
        remote.ownedItems.headgear
      ),
      eyewear: unionStrings(
        DEFAULT_OWNED_AVATAR.eyewear,
        local.ownedItems.eyewear,
        remote.ownedItems.eyewear
      ),
      outfits: unionStrings(
        DEFAULT_OWNED_AVATAR.outfits,
        local.ownedItems.outfits,
        remote.ownedItems.outfits
      ),
    },
    todayState: newer.todayState,
    updatedAt: newer.updatedAt,
  };
}

Deno.serve(async (req: Request): Promise<Response> => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: CORS_HEADERS });
  }

  if (req.method !== 'GET' && req.method !== 'POST') {
    return jsonResponse({ ok: false, error: 'Method not allowed' }, 405);
  }

  const supabaseUrl = Deno.env.get('SUPABASE_URL');
  const supabaseAnonKey = Deno.env.get('SUPABASE_ANON_KEY');
  if (!supabaseUrl || !supabaseAnonKey) {
    return jsonResponse(
      { ok: false, error: 'Supabase environment not configured' },
      500
    );
  }

  const authHeader = req.headers.get('Authorization') ?? '';
  if (!authHeader.startsWith('Bearer ')) {
    return jsonResponse(
      { ok: false, error: 'Missing or invalid Authorization bearer token' },
      401
    );
  }

  const jwt = authHeader.slice('Bearer '.length).trim();
  if (!jwt) {
    return jsonResponse({ ok: false, error: 'Empty bearer token' }, 401);
  }

  const supabase = createClient(supabaseUrl, supabaseAnonKey, {
    global: {
      headers: {
        Authorization: authHeader,
      },
    },
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser(jwt);

  if (authError || !user) {
    return jsonResponse({ ok: false, error: 'Invalid or expired JWT' }, 401);
  }

  if (req.method === 'GET') {
    const { data, error } = await supabase
      .from('user_workout_state')
      .select(
        'user_id, preferences, history, avatar_config, owned_items, today_state, updated_at'
      )
      .eq('user_id', user.id)
      .maybeSingle();

    if (error) {
      return jsonResponse({ ok: false, error: error.message }, 500);
    }

    return jsonResponse({
      ok: true,
      data: data ? rowToState(data as DbWorkoutRow) : null,
    });
  }

  // POST: Pull remote state, smart-merge with local payload, and upsert.
  let rawBody: unknown;
  try {
    rawBody = await req.json();
  } catch {
    return jsonResponse({ ok: false, error: 'Invalid JSON request body' }, 400);
  }

  if (!rawBody || typeof rawBody !== 'object' || Array.isArray(rawBody)) {
    return jsonResponse(
      { ok: false, error: 'Request body must be a JSON object' },
      400
    );
  }

  const localState = normalizeState(rawBody as Record<string, unknown>);

  const { data: existingRow, error: selectError } = await supabase
    .from('user_workout_state')
    .select(
      'user_id, preferences, history, avatar_config, owned_items, today_state, updated_at'
    )
    .eq('user_id', user.id)
    .maybeSingle();

  if (selectError) {
    return jsonResponse({ ok: false, error: selectError.message }, 500);
  }

  const merged = existingRow
    ? smartMerge(localState, rowToState(existingRow as DbWorkoutRow))
    : localState;

  const { data: savedRow, error: upsertError } = await supabase
    .from('user_workout_state')
    .upsert(
      {
        user_id: user.id,
        preferences: merged.preferences,
        history: merged.history,
        avatar_config: merged.avatarConfig,
        owned_items: merged.ownedItems,
        today_state: merged.todayState,
        updated_at: merged.updatedAt,
      },
      { onConflict: 'user_id' }
    )
    .select(
      'user_id, preferences, history, avatar_config, owned_items, today_state, updated_at'
    )
    .single();

  if (upsertError) {
    return jsonResponse({ ok: false, error: upsertError.message }, 500);
  }

  return jsonResponse({
    ok: true,
    data: rowToState(savedRow as DbWorkoutRow),
  });
});
