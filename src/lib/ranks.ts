// Thresholds fit the 7 incidents (maximum 700 XP) so the top rank is reachable.
export const RANKS = [
  { name: 'Trainee', minXp: 0 },
  { name: 'Junior Analyst', minXp: 150 },
  { name: 'Tier 1 Analyst', minXp: 300 },
  { name: 'Tier 2 Analyst', minXp: 450 },
  { name: 'Shift Lead', minXp: 600 },
] as const;

export type RankInfo = {
  name: string;
  /** Name of the next rank, or null at the top rank. */
  next: string | null;
  xpToNext: number;
  /** Progress through the current rank, 0 to 1. */
  progress: number;
};

export function rankForXp(xp: number): RankInfo {
  const safeXp = Math.max(0, xp);
  let i = 0;
  while (i + 1 < RANKS.length && safeXp >= RANKS[i + 1].minXp) i++;
  const current = RANKS[i];
  const next = RANKS[i + 1];
  if (!next) return { name: current.name, next: null, xpToNext: 0, progress: 1 };
  const span = next.minXp - current.minXp;
  return {
    name: current.name,
    next: next.name,
    xpToNext: next.minXp - safeXp,
    progress: (safeXp - current.minXp) / span,
  };
}
