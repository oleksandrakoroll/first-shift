import { MAX_SCORE, scoreDecision } from '../lib/scoring';
import type { Decision } from '../lib/types';

const answer: Decision = { verdict: 'true_positive', severity: 'high', action: 'escalate' };

describe('scoreDecision', () => {
  it('gives full marks for a fully correct decision', () => {
    const r = scoreDecision({ ...answer }, answer);
    expect(r.score).toBe(MAX_SCORE);
    expect(r.correct).toEqual({ verdict: true, severity: true, action: true });
  });

  it('gives zero when everything is wrong', () => {
    const r = scoreDecision({ verdict: 'false_positive', severity: 'low', action: 'close' }, answer);
    expect(r.score).toBe(0);
  });

  it('awards partial credit per part', () => {
    expect(scoreDecision({ ...answer, severity: 'low' }, answer).score).toBe(80);
    expect(scoreDecision({ ...answer, verdict: 'benign_positive' }, answer).score).toBe(50);
    expect(scoreDecision({ ...answer, action: 'close' }, answer).score).toBe(70);
  });
});
