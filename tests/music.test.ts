import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  getMusicIntensity,
  isMusicEnabled,
  loadMusicEnabled,
  setMusicEnabled,
} from '../src/lib/music';

function createMemoryStorage() {
  const store = new Map<string, string>();
  return {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => {
      store.set(key, String(value));
    },
    removeItem: (key: string) => {
      store.delete(key);
    },
    clear: () => {
      store.clear();
    },
    key: (index: number) => Array.from(store.keys())[index] ?? null,
    get length() {
      return store.size;
    },
  };
}

describe('adaptive workout music engine', () => {
  beforeEach(() => {
    vi.stubGlobal('localStorage', createMemoryStorage());
    setMusicEnabled(true);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('escalates standard mode tempo and active layers as exercises are completed', () => {
    const start = getMusicIntensity('standard', 0);
    const early = getMusicIntensity('standard', 0.2);
    const mid = getMusicIntensity('standard', 0.5);
    const final = getMusicIntensity('standard', 0.85);

    expect(start.activeLayers).toBe(1);
    expect(early.activeLayers).toBe(2);
    expect(mid.activeLayers).toBe(3);
    expect(final.activeLayers).toBe(4);

    expect(start.bpm).toBe(116);
    expect(final.bpm).toBeGreaterThan(mid.bpm);
    expect(mid.bpm).toBeGreaterThan(early.bpm);
    expect(getMusicIntensity('standard', 1).bpm).toBe(130);
  });

  it('starts failure mode immediately intense and climbs even higher toward overdrive', () => {
    const startFailure = getMusicIntensity('failure', 0);
    const lateFailure = getMusicIntensity('failure', 0.75);
    const startStandard = getMusicIntensity('standard', 0);

    expect(startFailure.intensity).toBeGreaterThanOrEqual(0.7);
    expect(startFailure.bpm).toBeGreaterThan(startStandard.bpm);
    expect(startFailure.activeLayers).toBe(3);
    expect(lateFailure.activeLayers).toBe(4);
    expect(lateFailure.bpm).toBeGreaterThan(startFailure.bpm);
  });

  it('persists music mute preference cleanly in localStorage', () => {
    setMusicEnabled(false);
    expect(isMusicEnabled()).toBe(false);
    expect(loadMusicEnabled()).toBe(false);

    setMusicEnabled(true);
    expect(isMusicEnabled()).toBe(true);
    expect(loadMusicEnabled()).toBe(true);
  });
});
