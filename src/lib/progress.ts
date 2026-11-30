/**
 * Progress rules, free of storage and UI so they can be unit tested.
 *
 * Only the FIRST attempt at an incident counts. The result screen reveals the answers,
 * so letting retries count would let anyone unlock everything without learning anything.
 * Retries are still allowed as practice and their score is shown, but it is not kept for XP.
 */
export type TicketProgress = {
  /** Score from the first attempt. This is what counts for XP and unlocking. */
  score: number;
  attempts: number;
  /** Score from the most recent attempt (practice or first). */
  lastScore: number;
  lastAt: number;
};

export type Progress = Record<string, TicketProgress>;

export function applyAttempt(progress: Progress, ticketId: string, score: number, now = Date.now()): Progress {
  const prev = progress[ticketId];
  return {
    ...progress,
    [ticketId]: {
      score: prev ? prev.score : score,
      attempts: (prev?.attempts ?? 0) + 1,
      lastScore: score,
      lastAt: now,
    },
  };
}

export function totalXp(progress: Progress): number {
  return Object.values(progress).reduce((sum, p) => sum + p.score, 0);
}

