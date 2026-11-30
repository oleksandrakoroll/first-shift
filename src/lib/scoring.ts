import type { Decision } from './types';

export const POINTS = { verdict: 50, severity: 20, action: 30 } as const;
export const MAX_SCORE = POINTS.verdict + POINTS.severity + POINTS.action;

export type ScoreResult = {
  score: number;
  correct: { verdict: boolean; severity: boolean; action: boolean };
};

/** Compares the analyst's decision with the answer key. Pure, so it is easy to unit test. */
export function scoreDecision(given: Decision, answer: Decision): ScoreResult {
  const correct = {
    verdict: given.verdict === answer.verdict,
    severity: given.severity === answer.severity,
    action: given.action === answer.action,
  };
  const score =
    (correct.verdict ? POINTS.verdict : 0) +
    (correct.severity ? POINTS.severity : 0) +
    (correct.action ? POINTS.action : 0);
  return { score, correct };
}
