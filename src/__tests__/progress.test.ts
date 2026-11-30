import { applyAttempt, totalXp } from '../lib/progress';

describe('applyAttempt', () => {
  it('records the first attempt as the counted score', () => {
    const p = applyAttempt({}, 'INC-1', 70, 1);
    expect(p['INC-1']).toEqual({ score: 70, attempts: 1, lastScore: 70, lastAt: 1 });
  });

  it('keeps the first score when a retry scores higher', () => {
    const p = applyAttempt(applyAttempt({}, 'INC-1', 50, 1), 'INC-1', 100, 2);
    expect(p['INC-1']).toEqual({ score: 50, attempts: 2, lastScore: 100, lastAt: 2 });
    expect(totalXp(p)).toBe(50);
  });

  it('does not touch other incidents', () => {
    const start = { 'INC-2': { score: 30, attempts: 1, lastScore: 30, lastAt: 0 } };
    const p = applyAttempt(start, 'INC-1', 100, 1);
    expect(p['INC-2']).toBe(start['INC-2']);
    expect(totalXp(p)).toBe(130);
  });
});
