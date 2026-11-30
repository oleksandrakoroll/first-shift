import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

import { applyAttempt, totalXp, type Progress } from '@/lib/progress';

import { useAuth } from './AuthContext';

type ProgressState = {
  progress: Progress;
  xp: number;
  /** Saves an attempt and returns the updated progress so callers can compare before and after. */
  record: (ticketId: string, score: number) => Promise<Progress>;
  reset: () => Promise<void>;
};

const ProgressContext = createContext<ProgressState | null>(null);

// v2: progress now stores the first-attempt score. Old v1 data is ignored rather than misread.
const keyFor = (user: string) => `fs.progress.v2.${user}`;

export function ProgressProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [progress, setProgress] = useState<Progress>({});

  useEffect(() => {
    let cancelled = false;
    if (!user) {
      setProgress({});
      return;
    }
    AsyncStorage.getItem(keyFor(user))
      .then((raw) => {
        if (!cancelled) setProgress(raw ? (JSON.parse(raw) as Progress) : {});
      })
      .catch(() => {
        if (!cancelled) setProgress({});
      });
    return () => {
      cancelled = true;
    };
  }, [user]);

  const save = useCallback(
    async (next: Progress) => {
      setProgress(next);
      if (user) await AsyncStorage.setItem(keyFor(user), JSON.stringify(next));
    },
    [user],
  );

  const record = useCallback(
    async (ticketId: string, score: number) => {
      const next = applyAttempt(progress, ticketId, score);
      await save(next);
      return next;
    },
    [progress, save],
  );

  const reset = useCallback(async () => {
    setProgress({});
    if (user) await AsyncStorage.removeItem(keyFor(user));
  }, [user]);

  const value = useMemo(
    () => ({ progress, xp: totalXp(progress), record, reset }),
    [progress, record, reset],
  );
  return <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>;
}

export function useProgress(): ProgressState {
  const ctx = useContext(ProgressContext);
  if (!ctx) throw new Error('useProgress must be used inside ProgressProvider');
  return ctx;
}
