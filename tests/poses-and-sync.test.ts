import { describe, expect, it, vi } from 'vitest';
import { getPoseArchetype } from '../src/components/ExercisePoseIcon';
import { EXERCISES } from '../src/data/exercises';
import {
  decodeBackupCode,
  encodeBackupCode,
  isCloudConfigured,
  mergeSnapshots,
  type SyncSnapshot,
} from '../src/lib/cloudSync';

describe('ExercisePoseIcon coverage', () => {
  it('maps 100% of exercises in EXERCISES to a valid non-empty pose archetype', () => {
    expect(EXERCISES.length).toBeGreaterThanOrEqual(90);
    const used = new Set<string>();
    for (const ex of EXERCISES) {
      const pose = getPoseArchetype(ex);
      expect(typeof pose).toBe('string');
      expect(pose.length).toBeGreaterThan(0);
      used.add(pose);
    }
    expect(used.size).toBeGreaterThanOrEqual(24);
  });
});

describe('cloudSync backup codes & conflict-free merge', () => {
  const localSnap: SyncSnapshot = {
    preferences: {
      difficulty: 'medium',
      duration: 40,
      location: 'home',
      equipment: ['bodyweight', 'dumbbells'],
    },
    history: {
      recentExerciseIds: ['pushup', 'goblet-squat', 'plank'],
      lastCompletedDate: '2026-12-20',
      totalPoints: 420,
    },
    avatarConfig: {
      color: 'volt',
      headgear: 'cone',
      eyewear: 'none',
      outfit: 'none',
    },
    ownedItems: {
      colors: ['volt', 'cyan'],
      headgear: ['none', 'cone'],
      eyewear: ['none'],
      outfits: ['none'],
    },
    updatedAt: '2026-12-20T10:00:00.000Z',
  };

  const remoteSnap: SyncSnapshot = {
    preferences: {
      difficulty: 'hard',
      duration: 60,
      location: 'gym',
      equipment: ['full-gym'],
    },
    history: {
      recentExerciseIds: ['barbell-squat', 'pushup', 'pullup'],
      lastCompletedDate: '2026-12-22',
      totalPoints: 1250,
    },
    avatarConfig: {
      color: 'magenta',
      headgear: 'clown',
      eyewear: 'googly',
      outfit: 'trash',
    },
    ownedItems: {
      colors: ['volt', 'magenta'],
      headgear: ['none', 'clown'],
      eyewear: ['none', 'googly'],
      outfits: ['none', 'trash'],
    },
    updatedAt: '2026-12-22T15:00:00.000Z',
  };

  it('reports unconfigured cleanly when Supabase env vars are absent', () => {
    vi.stubEnv('VITE_SUPABASE_URL', '');
    vi.stubEnv('VITE_SUPABASE_ANON_KEY', '');
    try {
      expect(isCloudConfigured()).toBe(false);
    } finally {
      vi.unstubAllEnvs();
    }
  });

  it('encodes and decodes a JT1 backup code without losing data', () => {
    const code = encodeBackupCode(localSnap);
    expect(code.startsWith('JT1-')).toBe(true);

    const decoded = decodeBackupCode(code);
    expect(decoded).not.toBeNull();
    expect(decoded?.history.totalPoints).toBe(420);
    expect(decoded?.preferences.duration).toBe(40);
    expect(decoded?.ownedItems.colors).toContain('cyan');
    expect(decoded?.avatarConfig.headgear).toBe('cone');
  });

  it('rejects malformed or tampered backup codes cleanly', () => {
    expect(decodeBackupCode('')).toBeNull();
    expect(decodeBackupCode('NOT-A-VALID-CODE')).toBeNull();
    expect(decodeBackupCode('JT1-!!!invalid-base64!!!')).toBeNull();
  });

  it('smart-merges max points, unions all owned avatar gear, and picks newer preferences', () => {
    const merged = mergeSnapshots(localSnap, remoteSnap);
    expect(merged.history.totalPoints).toBe(1250);
    expect(merged.history.lastCompletedDate).toBe('2026-12-22');
    expect(merged.ownedItems.colors).toEqual(
      expect.arrayContaining(['volt', 'cyan', 'magenta'])
    );
    expect(merged.ownedItems.headgear).toEqual(
      expect.arrayContaining(['none', 'cone', 'clown'])
    );
    expect(merged.ownedItems.eyewear).toEqual(
      expect.arrayContaining(['none', 'googly'])
    );
    expect(merged.ownedItems.outfits).toEqual(
      expect.arrayContaining(['none', 'trash'])
    );
    expect(merged.preferences.difficulty).toBe('hard');
    expect(merged.avatarConfig.headgear).toBe('clown');
    expect(merged.history.recentExerciseIds.length).toBeLessThanOrEqual(12);
    expect(new Set(merged.history.recentExerciseIds).size).toBe(
      merged.history.recentExerciseIds.length
    );
  });
});
