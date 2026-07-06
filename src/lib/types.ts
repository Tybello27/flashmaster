export type ChallengeType =
  | "52-week"
  | "daily"
  | "weekly"
  | "no-spend"
  | "monthly"
  | "custom";

export interface Deposit {
  id: string;
  challengeId: string;
  amount: number;
  date: string; // ISO date (yyyy-mm-dd)
  note?: string;
  createdAt: number;
}

export interface Challenge {
  id: string;
  name: string;
  type: ChallengeType;
  emoji: string;
  target: number;
  durationDays: number;
  createdAt: number;
  color: string; // gradient key
}

export type ThemeMode = "light" | "dark";

export interface Settings {
  name: string;
  theme: ThemeMode;
  reminders: boolean;
  reminderTime: string;
  onboarded: boolean;
  currency: string;
}

export interface SavoraData {
  version: 1;
  settings: Settings;
  challenges: Challenge[];
  deposits: Deposit[];
  unlockedBadges: string[];
  celebratedChallenges: string[];
}

export interface Badge {
  id: string;
  name: string;
  description: string;
  emoji: string;
  color: string;
}
