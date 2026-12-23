import { afterEach, describe, expect, it, vi } from 'vitest';
import { pickGrabScript, pickQuip } from '../src/lib/quips';
import type { QuipTrigger } from '../src/lib/quips';

const ALL_TRIGGERS: QuipTrigger[] = [
  'menu',
  'clear',
  'remove',
  'swap',
  'undo',
  'victory',
];

describe('mascot quips & grab cutscene scripts', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('pickQuip', () => {
    it('returns a non-empty string for every QuipTrigger when force = true', () => {
      for (const trigger of ALL_TRIGGERS) {
        // Test across multiple random boundary points to guarantee no undefined pool index
        for (const r of [0, 0.25, 0.5, 0.75, 0.999999]) {
          vi.spyOn(Math, 'random').mockReturnValue(r);
          const line = pickQuip(trigger, true);
          expect(typeof line, `trigger "${trigger}" returned non-string`).toBe(
            'string'
          );
          expect(
            line!.trim().length,
            `trigger "${trigger}" returned blank quip`
          ).toBeGreaterThan(0);
          vi.restoreAllMocks();
        }
      }
    });

    it('always triggers on victory and respects probability gating on other triggers when force = false', () => {
      vi.spyOn(Math, 'random').mockReturnValue(0.999999);
      const victoryLine = pickQuip('victory', false);
      expect(typeof victoryLine).toBe('string');
      expect(victoryLine!.trim().length).toBeGreaterThan(0);

      for (const trigger of ALL_TRIGGERS.filter((t) => t !== 'victory')) {
        expect(pickQuip(trigger, false)).toBeNull();
      }

      vi.spyOn(Math, 'random').mockReturnValue(0);
      for (const trigger of ALL_TRIGGERS) {
        const line = pickQuip(trigger, false);
        expect(typeof line).toBe('string');
        expect(line!.trim().length).toBeGreaterThan(0);
      }
    });
  });

  describe('pickGrabScript', () => {
    it('returns complete non-empty sting, stamp, setup, punchline, and dropOff across the full script pool', () => {
      const seenStamps = new Set<string>();

      for (let step = 0; step < 20; step++) {
        vi.spyOn(Math, 'random').mockReturnValue(step / 20);
        const script = pickGrabScript();

        expect(typeof script.sting).toBe('string');
        expect(script.sting.trim().length).toBeGreaterThan(0);

        expect(typeof script.stamp).toBe('string');
        expect(script.stamp.trim().length).toBeGreaterThan(0);

        expect(typeof script.setup).toBe('string');
        expect(script.setup.trim().length).toBeGreaterThan(0);

        expect(typeof script.punchline).toBe('string');
        expect(script.punchline.trim().length).toBeGreaterThan(0);

        expect(typeof script.dropOff).toBe('string');
        expect(script.dropOff.trim().length).toBeGreaterThan(0);

        seenStamps.add(script.stamp);
        vi.restoreAllMocks();
      }

      expect(seenStamps.size).toBeGreaterThan(1);
    });
  });
});
