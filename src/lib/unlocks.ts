import { totalXp, type Progress } from './progress';
import type { Ticket } from './types';

/** Tier 2 opens once the player has this much XP. */
export const TIER2_XP = 200;
/** Tier 3 opens once every tier 1 and 2 incident is done and their first scores add up to this. */
export const TIER3_TOTAL = 350;

export type LockState = { unlocked: true } | { unlocked: false; reason: string };

const OPEN: LockState = { unlocked: true };

export function lockState(ticket: Ticket, all: Ticket[], progress: Progress): LockState {
  if (ticket.tier === 1) return OPEN;

  if (ticket.tier === 2) {
    const xp = totalXp(progress);
    return xp >= TIER2_XP
      ? OPEN
      : { unlocked: false, reason: `Reach ${TIER2_XP} XP to unlock (${TIER2_XP - xp} to go)` };
  }

  const earlier = all.filter((t) => t.tier < 3);
  const remaining = earlier.filter((t) => !progress[t.id]).length;
  if (remaining > 0) {
    return {
      unlocked: false,
      reason: `Finish every earlier incident to unlock (${remaining} left)`,
    };
  }
  const earned = earlier.reduce((sum, t) => sum + (progress[t.id]?.score ?? 0), 0);
  return earned >= TIER3_TOTAL
    ? OPEN
    : {
        unlocked: false,
        reason: `Needs ${TIER3_TOTAL} XP from earlier incidents (you have ${earned}). Reset progress in Profile to try again.`,
      };
}

export function unlockedCount(all: Ticket[], progress: Progress): number {
  return all.filter((t) => lockState(t, all, progress).unlocked).length;
}
