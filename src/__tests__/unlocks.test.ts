import { TICKETS } from '../data/tickets';
import { applyAttempt, type Progress } from '../lib/progress';
import { lockState, unlockedCount } from '../lib/unlocks';

const byTier = (tier: number) => TICKETS.filter((t) => t.tier === tier);
const complete = (ids: string[], score: number): Progress =>
  ids.reduce<Progress>((p, id) => applyAttempt(p, id, score, 0), {});

describe('ticket data', () => {
  it('has 3 starter, 2 tier 2 and 2 tier 3 incidents with unique ids', () => {
    expect(byTier(1)).toHaveLength(3);
    expect(byTier(2)).toHaveLength(2);
    expect(byTier(3)).toHaveLength(2);
    expect(new Set(TICKETS.map((t) => t.id)).size).toBe(TICKETS.length);
  });
});

describe('lockState', () => {
  it('opens only the starters for a new player', () => {
    expect(unlockedCount(TICKETS, {})).toBe(3);
    expect(lockState(byTier(2)[0], TICKETS, {})).toEqual({
      unlocked: false,
      reason: 'Reach 200 XP to unlock (200 to go)',
    });
  });

  it('opens tier 2 at 200 XP', () => {
    expect(lockState(byTier(2)[0], TICKETS, complete(['INC-1001', 'INC-1002'], 100)).unlocked).toBe(true);
    expect(lockState(byTier(2)[0], TICKETS, complete(['INC-1001', 'INC-1002'], 99)).unlocked).toBe(false);
  });

  it('keeps tier 3 locked until every earlier incident is done', () => {
    const fourDone = complete([...byTier(1), byTier(2)[0]].map((t) => t.id), 100);
    const state = lockState(byTier(3)[0], TICKETS, fourDone);
    expect(state).toEqual({ unlocked: false, reason: 'Finish every earlier incident to unlock (1 left)' });
  });

  it('opens tier 3 when earlier first scores reach 350', () => {
    const earlier = [...byTier(1), ...byTier(2)].map((t) => t.id);
    expect(lockState(byTier(3)[0], TICKETS, complete(earlier, 70)).unlocked).toBe(true);
    expect(lockState(byTier(3)[0], TICKETS, complete(earlier, 50)).unlocked).toBe(false);
  });

  it('unlocks tier 2 when the third starter pushes XP past 200', () => {
    const twoDone = complete(['INC-1001', 'INC-1002'], 85);
    expect(unlockedCount(TICKETS, twoDone)).toBe(3);
    expect(unlockedCount(TICKETS, applyAttempt(twoDone, 'INC-1003', 30, 0))).toBe(5);
  });
});
