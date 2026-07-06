import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import type { Challenge, Deposit, SavoraData, Settings } from "./types";
import {
  computeBadges,
  loadData,
  newId,
  saveData,
  seedData,
  totalFor,
} from "./data";

interface AddDepositInput {
  challengeId: string;
  amount: number;
  date: string;
  note?: string;
}

export interface CelebrationEvent {
  kind: "goal" | "badge";
  title: string;
  subtitle: string;
  emoji: string;
  key: number;
}

interface StoreValue {
  data: SavoraData;
  ready: boolean;
  celebration: CelebrationEvent | null;
  clearCelebration: () => void;
  addDeposit: (input: AddDepositInput) => void;
  updateDeposit: (id: string, patch: Partial<Deposit>) => void;
  deleteDeposit: (id: string) => void;
  addChallenge: (c: Omit<Challenge, "id" | "createdAt">) => Challenge;
  deleteChallenge: (id: string) => void;
  updateSettings: (patch: Partial<Settings>) => void;
  toggleTheme: () => void;
  completeOnboarding: () => void;
  resetAll: () => void;
}

const StoreContext = createContext<StoreValue | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<SavoraData>(() => seedData());
  const [ready, setReady] = useState(false);
  const [celebration, setCelebration] = useState<CelebrationEvent | null>(null);
  const prevBadges = useRef<Set<string>>(new Set());

  useEffect(() => {
    const loaded = loadData();
    prevBadges.current = new Set(loaded.unlockedBadges);
    setData(loaded);
    applyTheme(loaded.settings.theme);
    setReady(true);
  }, []);

  const persist = useCallback((next: SavoraData) => {
    setData(next);
    saveData(next);
  }, []);

  const applyTheme = (theme: "light" | "dark") => {
    if (typeof document === "undefined") return;
    document.documentElement.classList.toggle("dark", theme === "dark");
  };

  const fireCelebration = useCallback(
    (e: Omit<CelebrationEvent, "key">) => {
      setCelebration({ ...e, key: Date.now() });
    },
    []
  );

  const addDeposit = useCallback(
    (input: AddDepositInput) => {
      setData((prev) => {
        const deposit: Deposit = {
          id: newId(),
          challengeId: input.challengeId,
          amount: input.amount,
          date: input.date,
          note: input.note,
          createdAt: Date.now(),
        };
        const challenge = prev.challenges.find((c) => c.id === input.challengeId);
        const beforeTotal = challenge ? totalFor(prev.deposits, challenge.id) : 0;
        const afterTotal = beforeTotal + input.amount;

        let next: SavoraData = { ...prev, deposits: [deposit, ...prev.deposits] };
        next.unlockedBadges = computeBadges(next);

        // detect newly completed challenge
        if (
          challenge &&
          challenge.target > 0 &&
          beforeTotal < challenge.target &&
          afterTotal >= challenge.target &&
          !prev.celebratedChallenges.includes(challenge.id)
        ) {
          next = {
            ...next,
            celebratedChallenges: [...prev.celebratedChallenges, challenge.id],
          };
          fireCelebration({
            kind: "goal",
            title: "Goal Complete! 🎉",
            subtitle: `You crushed "${challenge.name}"`,
            emoji: challenge.emoji,
          });
        } else {
          const newBadge = next.unlockedBadges.find(
            (b) => !prevBadges.current.has(b)
          );
          if (newBadge) {
            fireCelebration({
              kind: "badge",
              title: "Badge Unlocked!",
              subtitle: "You earned a new achievement",
              emoji: "🏅",
            });
          }
        }
        prevBadges.current = new Set(next.unlockedBadges);
        saveData(next);
        return next;
      });
    },
    [fireCelebration]
  );

  const updateDeposit = useCallback((id: string, patch: Partial<Deposit>) => {
    setData((prev) => {
      const next: SavoraData = {
        ...prev,
        deposits: prev.deposits.map((d) => (d.id === id ? { ...d, ...patch } : d)),
      };
      next.unlockedBadges = computeBadges(next);
      saveData(next);
      return next;
    });
  }, []);

  const deleteDeposit = useCallback((id: string) => {
    setData((prev) => {
      const next: SavoraData = {
        ...prev,
        deposits: prev.deposits.filter((d) => d.id !== id),
      };
      saveData(next);
      return next;
    });
  }, []);

  const addChallenge = useCallback(
    (c: Omit<Challenge, "id" | "createdAt">) => {
      const challenge: Challenge = { ...c, id: newId(), createdAt: Date.now() };
      setData((prev) => {
        const next: SavoraData = {
          ...prev,
          challenges: [challenge, ...prev.challenges],
        };
        next.unlockedBadges = computeBadges(next);
        prevBadges.current = new Set(next.unlockedBadges);
        saveData(next);
        return next;
      });
      return challenge;
    },
    []
  );

  const deleteChallenge = useCallback((id: string) => {
    setData((prev) => {
      const next: SavoraData = {
        ...prev,
        challenges: prev.challenges.filter((c) => c.id !== id),
        deposits: prev.deposits.filter((d) => d.challengeId !== id),
      };
      saveData(next);
      return next;
    });
  }, []);

  const updateSettings = useCallback((patch: Partial<Settings>) => {
    setData((prev) => {
      const next: SavoraData = { ...prev, settings: { ...prev.settings, ...patch } };
      if (patch.theme) applyThemeStatic(patch.theme);
      saveData(next);
      return next;
    });
  }, []);

  const toggleTheme = useCallback(() => {
    setData((prev) => {
      const theme = prev.settings.theme === "dark" ? "light" : "dark";
      applyThemeStatic(theme);
      const next: SavoraData = { ...prev, settings: { ...prev.settings, theme } };
      saveData(next);
      return next;
    });
  }, []);

  const completeOnboarding = useCallback(() => {
    setData((prev) => {
      const next: SavoraData = {
        ...prev,
        settings: { ...prev.settings, onboarded: true },
      };
      saveData(next);
      return next;
    });
  }, []);

  const resetAll = useCallback(() => {
    const fresh = seedData();
    fresh.settings.onboarded = true;
    prevBadges.current = new Set(fresh.unlockedBadges);
    applyThemeStatic(fresh.settings.theme);
    persist(fresh);
  }, [persist]);

  const clearCelebration = useCallback(() => setCelebration(null), []);

  const value = useMemo<StoreValue>(
    () => ({
      data,
      ready,
      celebration,
      clearCelebration,
      addDeposit,
      updateDeposit,
      deleteDeposit,
      addChallenge,
      deleteChallenge,
      updateSettings,
      toggleTheme,
      completeOnboarding,
      resetAll,
    }),
    [
      data,
      ready,
      celebration,
      clearCelebration,
      addDeposit,
      updateDeposit,
      deleteDeposit,
      addChallenge,
      deleteChallenge,
      updateSettings,
      toggleTheme,
      completeOnboarding,
      resetAll,
    ]
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

function applyThemeStatic(theme: "light" | "dark") {
  if (typeof document === "undefined") return;
  document.documentElement.classList.toggle("dark", theme === "dark");
}

export function useStore(): StoreValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used within StoreProvider");
  return ctx;
}
