export type Verdict = 'true_positive' | 'benign_positive' | 'false_positive';
export type Severity = 'low' | 'medium' | 'high';
export type Action = 'close' | 'escalate';

export type Decision = { verdict: Verdict; severity: Severity; action: Action };

export type Evidence = {
  title: string;
  /** `log` and `query` render in monospace; `note` renders as normal text. */
  kind: 'log' | 'query' | 'note';
  body: string;
};

export type Tier = 1 | 2 | 3;

export type Ticket = {
  id: string;
  /** 1 = starter (always open), 2 = unlocked by XP, 3 = unlocked by completing tiers 1 and 2 well. */
  tier: Tier;
  title: string;
  source: string;
  /** Severity the alert arrived with. The analyst may need to change it. */
  reportedSeverity: Severity;
  summary: string;
  entities: { label: string; value: string }[];
  evidence: Evidence[];
  answer: Decision;
  explanation: string;
  keyIndicators: string[];
  technique: { id: string; name: string };
};

export const VERDICT_LABEL: Record<Verdict, string> = {
  true_positive: 'True positive',
  benign_positive: 'Benign positive',
  false_positive: 'False positive',
};
export const SEVERITY_LABEL: Record<Severity, string> = { low: 'Low', medium: 'Medium', high: 'High' };
export const ACTION_LABEL: Record<Action, string> = { close: 'Close', escalate: 'Escalate' };

export const TIER_LABEL: Record<Tier, string> = {
  1: 'Starter incidents',
  2: 'Escalating',
  3: 'Final shift',
};
