import { describe, expect, it } from 'vitest';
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
      headgear: 'headband',
      eyewear: 'none',
      outfit: 'none',
    },
    ownedItems: {
      colors: ['volt', 'cyan'],
      headgear: ['none', 'headband'],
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
      headgear: 'crown',
      eyewear: 'shades',
      outfit: 'cape',
    },
    ownedItems: {
      colors: ['volt', 'magenta'],
      headgear: ['none', 'crown'],
      eyewear: ['none', 'shades'],
      outfits: ['none', 'cape'],
    },
    updatedAt: '2026-12-22T15:00:00.000Z',
  };

  it('reports unconfigured cleanly when Supabase env vars are absent', () => {
    expect(isCloudConfigured()).toBe(false);
  });

  it('encodes and decodes a JT1 backup code without losing data', () => {
    const code = encodeBackupCode(localSnap);
    expect(code.startsWith('JT1-')).toBe(true);

    const decoded = decodeBackupCode(code);
    expect(decoded).not.toBeNull();
    expect(decoded?.history.totalPoints).toBe(420);
    expect(decoded?.preferences.duration).toBe(40);
    expect(decoded?.ownedItems.colors).toContain('cyan');
    expect(decoded?.avatarConfig.headgear).toBe('headband');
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
      expect.arrayContaining(['none', 'headband', 'crown'])
    );
    expect(merged.ownedItems.eyewear).toEqual(
      expect.arrayContaining(['none', 'shades'])
    );
    expect(merged.ownedItems.outfits).toEqual(
      expect.arrayContaining(['none', 'cape'])
    );
    expect(merged.preferences.difficulty).toBe('hard');
    expect(merged.avatarConfig.headgear).toBe('crown');
    expect(merged.history.recentExerciseIds.length).toBeLessThanOrEqual(12);
    expect(new Set(merged.history.recentExerciseIds).size).toBe(
      merged.history.recentExerciseIds.length
    );
  });
});
