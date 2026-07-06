import { motion } from "framer-motion";
import { useState } from "react";
import { useStore } from "@/lib/store";
import { Button, Card, SectionTitle } from "@/components/ui";
import {
  AwardIcon,
  BellIcon,
  ClockIcon,
  EditIcon,
  FlameIcon,
  MoonIcon,
  SunIcon,
} from "@/components/icons";
import { BADGES, currentStreak, money, totalFor } from "@/lib/data";

export function Profile() {
  const { data, updateSettings, toggleTheme, resetAll } = useStore();
  const [editingName, setEditingName] = useState(false);
  const [name, setName] = useState(data.settings.name);
  const dark = data.settings.theme === "dark";
  const total = totalFor(data.deposits);
  const streak = currentStreak(data.deposits);
  const badgeCount = data.unlockedBadges.length;

  const saveName = () => {
    if (name.trim()) updateSettings({ name: name.trim() });
    setEditingName(false);
  };

  return (
    <div className="space-y-6 px-5 pb-28 pt-3">
      {/* Header card */}
      <div className="relative overflow-hidden rounded-[1.75rem] bg-emerald-deep p-6 text-center text-white">
        <div className="absolute -left-8 -top-8 h-32 w-32 rounded-full bg-white/10 blur-2xl" />
        <div className="absolute -right-6 bottom-0 h-24 w-24 rounded-full bg-gold/20 blur-2xl" />
        <div className="relative">
          <div className="mx-auto mb-3 flex h-20 w-20 items-center justify-center rounded-full grad-emerald text-3xl font-extrabold ring-4 ring-white/20">
            {data.settings.name.charAt(0)}
          </div>
          {editingName ? (
            <div className="flex items-center justify-center gap-2">
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-40 rounded-xl bg-white/15 px-3 py-1.5 text-center text-lg font-bold"
              />
              <button onClick={saveName} className="rounded-xl grad-gold px-3 py-1.5 text-sm font-bold text-emerald-950">
                Save
              </button>
            </div>
          ) : (
            <button onClick={() => setEditingName(true)} className="inline-flex items-center gap-2">
              <h1 className="text-2xl font-extrabold">{data.settings.name}</h1>
              <EditIcon width={16} height={16} className="opacity-70" />
            </button>
          )}
          <p className="mt-1 text-sm text-mint">✨ Premium Saver</p>
        </div>
      </div>

      {/* Statistics */}
      <div>
        <SectionTitle title="Statistics" />
        <div className="grid grid-cols-3 gap-3">
          <StatBox icon={<FlameIcon width={20} height={20} />} label="Streak" value={`${streak}d`} />
          <StatBox icon={<AwardIcon width={20} height={20} />} label="Badges" value={`${badgeCount}`} />
          <StatBox icon={<span className="text-lg">💰</span>} label="Saved" value={money(total)} />
        </div>
      </div>

      {/* Badges */}
      <div>
        <SectionTitle
          title="Badges & Achievements"
          action={
            <span className="text-xs text-[var(--text-soft)]">
              {badgeCount}/{BADGES.length} unlocked
            </span>
          }
        />
        <div className="grid grid-cols-3 gap-3">
          {BADGES.map((b, i) => {
            const unlocked = data.unlockedBadges.includes(b.id);
            return (
              <motion.div
                key={b.id}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.04 }}
                className={`flex flex-col items-center gap-2 rounded-3xl border border-[var(--border)] p-4 text-center ${
                  unlocked ? "bg-[var(--surface)]" : "bg-[var(--surface-2)]"
                }`}
              >
                <div
                  className={`flex h-14 w-14 items-center justify-center rounded-2xl text-2xl ${
                    unlocked ? "grad-emerald" : "bg-black/5 dark:bg-white/5 grayscale opacity-50"
                  }`}
                >
                  {unlocked ? b.emoji : "🔒"}
                </div>
                <p className="text-[11px] font-bold leading-tight">{b.name}</p>
                <p className="text-[9px] text-[var(--text-soft)] leading-tight">{b.description}</p>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Settings */}
      <div>
        <SectionTitle title="Settings" />
        <Card className="!p-0 divide-y divide-[var(--border)]">
          <Row
            icon={dark ? <MoonIcon width={20} height={20} /> : <SunIcon width={20} height={20} />}
            label="Dark Mode"
          >
            <Toggle on={dark} onClick={toggleTheme} />
          </Row>
          <Row icon={<BellIcon width={20} height={20} />} label="Deposit Reminders">
            <Toggle
              on={data.settings.reminders}
              onClick={() => updateSettings({ reminders: !data.settings.reminders })}
            />
          </Row>
          <Row icon={<ClockIcon width={20} height={20} />} label="Reminder Time">
            <input
              type="time"
              value={data.settings.reminderTime}
              onChange={(e) => updateSettings({ reminderTime: e.target.value })}
              className="rounded-xl border border-[var(--border)] bg-[var(--surface-2)] px-3 py-1.5 text-sm"
            />
          </Row>
        </Card>
      </div>

      <Button variant="danger" className="w-full" onClick={resetAll}>
        Reset All Data
      </Button>

      <p className="text-center text-xs text-[var(--text-faint)]">
        Savora · v1.0 · Your journey to consistent saving 💚
      </p>
    </div>
  );
}

function StatBox({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="card !p-3 flex flex-col items-center gap-1 text-center">
      <span className="text-emerald-brand">{icon}</span>
      <span className="text-lg font-extrabold tnum leading-none">{value}</span>
      <span className="text-[10px] text-[var(--text-soft)]">{label}</span>
    </div>
  );
}

function Row({
  icon,
  label,
  children,
}: {
  icon: React.ReactNode;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-center gap-3 p-4">
      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--surface-2)] text-emerald-brand">
        {icon}
      </span>
      <span className="flex-1 text-sm font-semibold">{label}</span>
      {children}
    </div>
  );
}

function Toggle({ on, onClick }: { on: boolean; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className={`relative h-7 w-12 rounded-full transition ${on ? "grad-emerald" : "bg-black/15 dark:bg-white/15"}`}
    >
      <motion.span
        layout
        transition={{ type: "spring", stiffness: 500, damping: 30 }}
        className={`absolute top-0.5 h-6 w-6 rounded-full bg-white shadow ${on ? "right-0.5" : "left-0.5"}`}
      />
    </button>
  );
}
