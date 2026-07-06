import type {
  Badge,
  Challenge,
  ChallengeType,
  Deposit,
  SavoraData,
} from "./types";

export const USER_NAME = "Toyyibah";

export interface ChallengeTemplate {
  type: ChallengeType;
  name: string;
  emoji: string;
  tagline: string;
  description: string;
  target: number;
  durationDays: number;
  color: string;
}

export const TEMPLATES: ChallengeTemplate[] = [
  {
    type: "52-week",
    name: "52-Week Challenge",
    emoji: "📅",
    tagline: "Save weekly, win big",
    description: "Save an increasing amount each week for a full year.",
    target: 1378,
    durationDays: 364,
    color: "emerald",
  },
  {
    type: "daily",
    name: "Daily Savings",
    emoji: "☀️",
    tagline: "A little every day",
    description: "Build the habit with a small deposit every single day.",
    target: 900,
    durationDays: 90,
    color: "mint",
  },
  {
    type: "weekly",
    name: "Weekly Savings",
    emoji: "🗓️",
    tagline: "Steady weekly wins",
    description: "Set aside a fixed amount every week comfortably.",
    target: 1040,
    durationDays: 182,
    color: "gold",
  },
  {
    type: "no-spend",
    name: "No-Spend Challenge",
    emoji: "🚫",
    tagline: "Resist & save",
    description: "Track no-spend days and stash what you would've spent.",
    target: 500,
    durationDays: 30,
    color: "violet",
  },
  {
    type: "monthly",
    name: "Monthly Goal",
    emoji: "🎯",
    tagline: "One goal, one month",
    description: "Hit a focused savings target within a single month.",
    target: 1000,
    durationDays: 30,
    color: "sky",
  },
];

export const QUOTES: string[] = [
  "The future is created by what you do today.",
  "Do not save what is left after spending; spend what is left after saving.",
  "A budget is telling your money where to go instead of wondering where it went.",
  "Small amounts saved daily add up to big results.",
  "Wealth is the ability to fully experience life.",
  "The habit of saving is itself an education.",
  "Beware of little expenses; a small leak will sink a great ship.",
  "It's not your salary that makes you rich, it's your spending habits.",
  "Every dollar you save is a step toward freedom.",
  "Discipline is choosing what you want most over what you want now.",
];

export const BADGES: Badge[] = [
  { id: "first-deposit", name: "First Step", description: "Made your first deposit", emoji: "🌱", color: "emerald" },
  { id: "streak-3", name: "On a Roll", description: "3-day saving streak", emoji: "🔥", color: "gold" },
  { id: "streak-7", name: "Consistency Champ", description: "7-day saving streak", emoji: "🏆", color: "gold" },
  { id: "streak-30", name: "Unstoppable", description: "30-day saving streak", emoji: "⚡", color: "violet" },
  { id: "saved-100", name: "Century Saver", description: "Saved over $100", emoji: "💵", color: "emerald" },
  { id: "saved-1000", name: "Grand Master", description: "Saved over $1,000", emoji: "💎", color: "sky" },
  { id: "goal-getter", name: "Goal Getter", description: "Completed a challenge", emoji: "🎯", color: "emerald" },
  { id: "multi-tasker", name: "Milestone Master", description: "Ran 3+ challenges", emoji: "⭐", color: "gold" },
  { id: "big-deposit", name: "High Roller", description: "Single deposit of $100+", emoji: "🚀", color: "violet" },
];

export const GRADIENTS: Record<string, string> = {
  emerald: "linear-gradient(135deg,#10b981,#047857)",
  mint: "linear-gradient(135deg,#6ee7b7,#10b981)",
  gold: "linear-gradient(135deg,#fbcf5b,#f5b940)",
  violet: "linear-gradient(135deg,#a78bfa,#7c3aed)",
  sky: "linear-gradient(135deg,#38bdf8,#0ea5e9)",
};

export function gradientFor(key: string): string {
  return GRADIENTS[key] ?? GRADIENTS.emerald;
}

/* ---------- formatting ---------- */

export function money(n: number, currency = "$"): string {
  const rounded = Math.round(n * 100) / 100;
  const hasDecimals = rounded % 1 !== 0;
  return (
    currency +
    rounded.toLocaleString("en-US", {
      minimumFractionDigits: hasDecimals ? 2 : 0,
      maximumFractionDigits: 2,
    })
  );
}

export function todayISO(): string {
  return new Date().toLocaleDateString("en-CA"); // yyyy-mm-dd local
}

export function isoFrom(d: Date): string {
  return d.toLocaleDateString("en-CA");
}

export function relativeDay(iso: string): string {
  const today = todayISO();
  const y = new Date();
  y.setDate(y.getDate() - 1);
  if (iso === today) return "Today";
  if (iso === isoFrom(y)) return "Yesterday";
  const d = new Date(iso + "T00:00:00");
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

export function greeting(name: string): string {
  const h = new Date().getHours();
  if (h < 12) return `Good Morning, ${name} ☀️`;
  if (h < 18) return `Hi, ${name} 👋`;
  return `Welcome back, ${name} 💚`;
}

/* ---------- computations ---------- */

export function totalFor(deposits: Deposit[], challengeId?: string): number {
  return deposits
    .filter((d) => (challengeId ? d.challengeId === challengeId : true))
    .reduce((s, d) => s + d.amount, 0);
}

export function monthlyTotal(deposits: Deposit[]): number {
  const now = new Date();
  const m = now.getMonth();
  const y = now.getFullYear();
  return deposits
    .filter((d) => {
      const dd = new Date(d.date + "T00:00:00");
      return dd.getMonth() === m && dd.getFullYear() === y;
    })
    .reduce((s, d) => s + d.amount, 0);
}

/** distinct days that had at least one deposit */
export function savedDaySet(deposits: Deposit[]): Set<string> {
  return new Set(deposits.map((d) => d.date));
}

/** current streak of consecutive days up to today/yesterday */
export function currentStreak(deposits: Deposit[]): number {
  const days = savedDaySet(deposits);
  if (days.size === 0) return 0;
  const cursor = new Date();
  // allow streak to count if saved today or yesterday
  if (!days.has(isoFrom(cursor))) {
    cursor.setDate(cursor.getDate() - 1);
    if (!days.has(isoFrom(cursor))) return 0;
  }
  let streak = 0;
  while (days.has(isoFrom(cursor))) {
    streak++;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

export function progress(saved: number, target: number): number {
  if (target <= 0) return 0;
  return Math.min(1, saved / target);
}

export function daysLeft(c: Challenge): number {
  const end = c.createdAt + c.durationDays * 86400000;
  return Math.max(0, Math.ceil((end - Date.now()) / 86400000));
}

/** last N days of savings totals for a trend line */
export function trend(deposits: Deposit[], days: number): { label: string; value: number }[] {
  const out: { label: string; value: number }[] = [];
  const dowShort = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const iso = isoFrom(d);
    const value = deposits
      .filter((x) => x.date === iso)
      .reduce((s, x) => s + x.amount, 0);
    out.push({ label: dowShort[d.getDay()], value });
  }
  return out;
}

export function computeBadges(data: SavoraData): string[] {
  const unlocked = new Set(data.unlockedBadges);
  const total = totalFor(data.deposits);
  const streak = currentStreak(data.deposits);
  if (data.deposits.length > 0) unlocked.add("first-deposit");
  if (streak >= 3) unlocked.add("streak-3");
  if (streak >= 7) unlocked.add("streak-7");
  if (streak >= 30) unlocked.add("streak-30");
  if (total >= 100) unlocked.add("saved-100");
  if (total >= 1000) unlocked.add("saved-1000");
  if (data.challenges.length >= 3) unlocked.add("multi-tasker");
  if (data.deposits.some((d) => d.amount >= 100)) unlocked.add("big-deposit");
  const anyComplete = data.challenges.some(
    (c) => totalFor(data.deposits, c.id) >= c.target && c.target > 0
  );
  if (anyComplete) unlocked.add("goal-getter");
  return [...unlocked];
}

/* ---------- seed & storage ---------- */

export const STORAGE_KEY = "savora.data.v1";

function uid(): string {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
}

export function newId(): string {
  return uid();
}

export function seedData(): SavoraData {
  const now = Date.now();
  const c1: Challenge = {
    id: uid(),
    name: "52-Week Challenge",
    type: "52-week",
    emoji: "📅",
    target: 7000,
    durationDays: 364,
    createdAt: now - 40 * 86400000,
    color: "emerald",
  };
  const c2: Challenge = {
    id: uid(),
    name: "Daily Savings",
    type: "daily",
    emoji: "☀️",
    target: 900,
    durationDays: 90,
    createdAt: now - 20 * 86400000,
    color: "mint",
  };
  const deposits: Deposit[] = [];
  // build a realistic recent history with a streak
  const seedPlan: [number, number, string][] = [
    [0, 1, "Daily save"],
    [1, 5, "Coffee skipped"],
    [2, 10, "Weekly"],
    [3, 1, "Daily save"],
    [4, 25, "Bonus"],
    [6, 15, "Groceries under budget"],
    [8, 20, "No-spend day"],
    [11, 50, "Payday transfer"],
    [15, 100, "Big deposit"],
    [22, 30, "Weekend save"],
    [30, 40, "Round-up savings"],
  ];
  for (const [daysAgo, amount, note] of seedPlan) {
    const d = new Date(now - daysAgo * 86400000);
    deposits.push({
      id: uid(),
      challengeId: daysAgo % 2 === 0 ? c1.id : c2.id,
      amount,
      date: isoFrom(d),
      note,
      createdAt: now - daysAgo * 86400000,
    });
  }
  const base: SavoraData = {
    version: 1,
    settings: {
      name: USER_NAME,
      theme:
        typeof window !== "undefined" &&
        window.matchMedia?.("(prefers-color-scheme: dark)").matches
          ? "dark"
          : "light",
      reminders: true,
      reminderTime: "20:00",
      onboarded: false,
      currency: "$",
    },
    challenges: [c1, c2],
    deposits,
    unlockedBadges: [],
    celebratedChallenges: [],
  };
  base.unlockedBadges = computeBadges(base);
  return base;
}

export function loadData(): SavoraData {
  if (typeof window === "undefined") return seedData();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const seeded = seedData();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(seeded));
      return seeded;
    }
    const parsed = JSON.parse(raw) as SavoraData;
    return parsed;
  } catch {
    return seedData();
  }
}

export function saveData(data: SavoraData): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    /* ignore quota errors */
  }
}
