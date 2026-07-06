import { motion } from "framer-motion";
import { useMemo, useState } from "react";
import { useStore } from "@/lib/store";
import { Card, EmptyState, SectionTitle } from "@/components/ui";
import { DonutChart, LineChart } from "@/components/charts";
import { SearchIcon } from "@/components/icons";
import {
  currentStreak,
  money,
  relativeDay,
  totalFor,
  trend,
} from "@/lib/data";

const SEGMENT_COLORS = ["#10b981", "#34d399", "#6ee7b7", "#f5b940", "#a78bfa", "#0ea5e9"];

export function Stats() {
  const { data } = useStore();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<string>("all");

  const breakdown = useMemo(
    () =>
      data.challenges
        .map((c, i) => ({
          label: c.name,
          value: totalFor(data.deposits, c.id),
          color: SEGMENT_COLORS[i % SEGMENT_COLORS.length],
        }))
        .filter((d) => d.value > 0),
    [data.challenges, data.deposits]
  );

  const week = useMemo(() => trend(data.deposits, 7), [data.deposits]);
  const total = totalFor(data.deposits);
  const avgWeekly = useMemo(() => {
    const last28 = trend(data.deposits, 28).reduce((s, d) => s + d.value, 0);
    return last28 / 4;
  }, [data.deposits]);
  const topChallenge = [...breakdown].sort((a, b) => b.value - a.value)[0];
  const streak = currentStreak(data.deposits);

  const history = useMemo(() => {
    return [...data.deposits]
      .filter((d) => (filter === "all" ? true : d.challengeId === filter))
      .filter((d) => {
        if (!query.trim()) return true;
        const c = data.challenges.find((ch) => ch.id === d.challengeId);
        const hay = `${d.note ?? ""} ${c?.name ?? ""} ${d.amount}`.toLowerCase();
        return hay.includes(query.toLowerCase());
      })
      .sort((a, b) => b.createdAt - a.createdAt);
  }, [data.deposits, data.challenges, query, filter]);

  return (
    <div className="space-y-6 px-5 pb-28 pt-3">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight">Statistics</h1>
        <p className="text-sm text-[var(--text-soft)]">Your savings insights & analytics</p>
      </div>

      {/* Summary tiles */}
      <div className="grid grid-cols-2 gap-3">
        <SummaryTile label="Total Saved" value={money(total)} tint="grad-emerald" />
        <SummaryTile label="Avg / Week" value={money(avgWeekly)} tint="grad-gold" gold />
        <SummaryTile label="Current Streak" value={`${streak} days`} tint="grad-emerald" />
        <SummaryTile
          label="Top Challenge"
          value={topChallenge ? topChallenge.label : "—"}
          tint="grad-gold"
          gold
          small
        />
      </div>

      {/* Donut */}
      <Card>
        <SectionTitle title="Savings Breakdown" />
        {breakdown.length === 0 ? (
          <p className="py-8 text-center text-sm text-[var(--text-soft)]">No data yet.</p>
        ) : (
          <div className="flex items-center gap-5">
            <div className="relative">
              <DonutChart data={breakdown} size={150} />
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-[10px] text-[var(--text-soft)]">Total</span>
                <span className="text-sm font-extrabold tnum">{money(total)}</span>
              </div>
            </div>
            <div className="flex-1 space-y-2">
              {breakdown.map((d) => (
                <div key={d.label} className="flex items-center gap-2 text-xs">
                  <span className="h-2.5 w-2.5 rounded-full" style={{ background: d.color }} />
                  <span className="flex-1 truncate">{d.label}</span>
                  <span className="font-bold tnum">{money(d.value)}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </Card>

      {/* Line */}
      <Card>
        <SectionTitle title="Savings Growth (7 days)" />
        <LineChart data={week} />
      </Card>

      {/* History */}
      <div>
        <SectionTitle title="Savings History" />
        <div className="mb-3 flex items-center gap-2 rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-3">
          <SearchIcon width={18} height={18} className="text-[var(--text-faint)]" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search deposits..."
            className="w-full bg-transparent py-3 text-sm outline-none"
          />
        </div>
        <div className="mb-3 flex gap-2 overflow-x-auto no-scrollbar">
          <Chip active={filter === "all"} onClick={() => setFilter("all")}>
            All
          </Chip>
          {data.challenges.map((c) => (
            <Chip key={c.id} active={filter === c.id} onClick={() => setFilter(c.id)}>
              {c.emoji} {c.name}
            </Chip>
          ))}
        </div>

        {history.length === 0 ? (
          <EmptyState emoji="🔎" title="Nothing found" subtitle="Try a different search or filter." />
        ) : (
          <div className="space-y-2">
            {history.slice(0, 40).map((d) => {
              const c = data.challenges.find((ch) => ch.id === d.challengeId);
              return (
                <motion.div
                  key={d.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flex items-center gap-3 rounded-2xl bg-[var(--surface)] border border-[var(--border)] px-3 py-2.5"
                >
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl grad-emerald text-white text-sm">
                    {c?.emoji ?? "💰"}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold truncate">{d.note || c?.name || "Deposit"}</p>
                    <p className="text-xs text-[var(--text-soft)]">{relativeDay(d.date)}</p>
                  </div>
                  <p className="text-sm font-bold text-emerald-brand tnum">+{money(d.amount)}</p>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

function SummaryTile({
  label,
  value,
  tint,
  gold,
  small,
}: {
  label: string;
  value: string;
  tint: string;
  gold?: boolean;
  small?: boolean;
}) {
  return (
    <div className={`relative overflow-hidden rounded-3xl p-4 ${tint} ${gold ? "text-emerald-950" : "text-white"}`}>
      <div className="absolute -right-6 -top-8 h-24 w-24 rounded-full bg-white/15 blur-xl" />
      <p className={`relative text-xs ${gold ? "text-emerald-900/70" : "text-white/85"}`}>{label}</p>
      <p className={`relative font-extrabold tnum ${small ? "text-base truncate" : "text-2xl"}`}>{value}</p>
    </div>
  );
}

function Chip({
  children,
  active,
  onClick,
}: {
  children: React.ReactNode;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={`whitespace-nowrap rounded-full px-3.5 py-2 text-xs font-semibold transition ${
        active
          ? "grad-emerald text-white"
          : "bg-[var(--surface)] border border-[var(--border)] text-[var(--text-soft)]"
      }`}
    >
      {children}
    </button>
  );
}
