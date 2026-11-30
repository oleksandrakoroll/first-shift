import { rankForXp } from '../lib/ranks';

describe('rankForXp', () => {
  it('starts at Trainee', () => {
    expect(rankForXp(0)).toMatchObject({ name: 'Trainee', next: 'Junior Analyst', xpToNext: 150, progress: 0 });
  });

  it('promotes exactly on the threshold', () => {
    expect(rankForXp(149).name).toBe('Trainee');
    expect(rankForXp(150).name).toBe('Junior Analyst');
    expect(rankForXp(300).name).toBe('Tier 1 Analyst');
  });

  it('reports progress within a rank', () => {
    expect(rankForXp(225).progress).toBeCloseTo(0.5);
  });

  it('makes the top rank reachable with the 700 XP available', () => {
    expect(rankForXp(700)).toMatchObject({ name: 'Shift Lead', next: null, xpToNext: 0, progress: 1 });
  });

  it('treats negative XP as zero', () => {
    expect(rankForXp(-10).name).toBe('Trainee');
  });
});
