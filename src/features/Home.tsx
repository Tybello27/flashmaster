import { motion } from "framer-motion";
import { useStore } from "@/lib/store";
import {
  AnimatedNumber,
  Card,
  ProgressRing,
  SectionTitle,
} from "@/components/ui";
import {
  AwardIcon,
  BellIcon,
  CoinsIcon,
  FlameIcon,
  PlusIcon,
  TargetIcon,
} from "@/components/icons";
import {
  BADGES,
  QUOTES,
  currentStreak,
  greeting,
  monthlyTotal,
  money,
  progress,
  relativeDay,
  totalFor,
} from "@/lib/data";

const fadeUp = {
  hidden: { opacity: 0, y: 16 },
  show: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.06, duration: 0.4, ease: [0.22, 1, 0.36, 1] as const },
  }),
};

export function Home({
  onAddDeposit,
  onOpenChallenge,
  onGoBadges,
  onGoStats,
}: {
  onAddDeposit: () => void;
  onOpenChallenge: (id: string) => void;
  onGoBadges: () => void;
  onGoStats: () => void;
}) {
  const { data } = useStore();
  const total = totalFor(data.deposits);
  const totalTarget = data.challenges.reduce((s, c) => s + c.target, 0);
  const streak = currentStreak(data.deposits);
  const monthly = monthlyTotal(data.deposits);
  const activeChallenge = data.challenges[0];
  const activeSaved = activeChallenge ? totalFor(data.deposits, activeChallenge.id) : 0;
  const quote = QUOTES[new Date().getDate() % QUOTES.length];
  const recent = [...data.deposits].sort((a, b) => b.createdAt - a.createdAt).slice(0, 5);
  const todayDeposits = data.deposits.filter(
    (d) => d.date === new Date().toLocaleDateString("en-CA")
  );
  const todayTotal = todayDeposits.reduce((s, d) => s + d.amount, 0);

  const quickActions = [
    { icon: <CoinsIcon width={22} height={22} />, label: "Save Daily", onClick: onAddDeposit, grad: "grad-emerald" },
    { icon: <FlameIcon width={22} height={22} />, label: "Win Streaks", onClick: onGoStats, grad: "grad-gold" },
    { icon: <AwardIcon width={22} height={22} />, label: "Unlock Badges", onClick: onGoBadges, grad: "grad-emerald" },
  ];

  return (
    <div className="space-y-5 px-5 pb-28 pt-3">
      {/* Header */}
      <motion.div variants={fadeUp} custom={0} initial="hidden" animate="show" className="flex items-center justify-between">
        <div>
          <p className="text-sm text-[var(--text-soft)]">Welcome back</p>
          <h1 className="text-xl font-extrabold tracking-tight">{greeting(data.settings.name)}</h1>
        </div>
        <div className="flex items-center gap-2">
          <button className="relative flex h-11 w-11 items-center justify-center rounded-full bg-[var(--surface)] border border-[var(--border)]">
            <BellIcon width={20} height={20} />
            {data.settings.reminders && (
              <span className="absolute right-2.5 top-2.5 h-2 w-2 rounded-full bg-gold" />
            )}
          </button>
          <div className="flex h-11 w-11 items-center justify-center rounded-full grad-emerald text-white font-bold">
            {data.settings.name.charAt(0)}
          </div>
        </div>
      </motion.div>

      {/* Total savings hero */}
      <motion.div variants={fadeUp} custom={1} initial="hidden" animate="show">
        <div className="relative overflow-hidden rounded-[1.75rem] grad-emerald p-5 text-white shadow-[0_24px_50px_-24px_rgba(5,150,105,0.8)]">
          <div className="absolute -right-8 -top-10 h-40 w-40 rounded-full bg-white/10 blur-2xl" />
          <div className="relative flex items-center justify-between">
            <div>
              <p className="text-sm text-white/85">Total Savings</p>
              <div className="text-4xl font-extrabold tracking-tight tnum">
                <AnimatedNumber value={total} prefix="$" />
              </div>
              <p className="mt-2 text-xs text-white/80">
                of {money(totalTarget)} goal · {Math.round(progress(total, totalTarget) * 100)}%
              </p>
            </div>
            <ProgressRing
              progress={progress(total, totalTarget)}
              size={92}
              from="#ffffff"
              to="#d1fae5"
              trackClass="text-white/20"
            >
              <span className="text-lg font-extrabold">
                {Math.round(progress(total, totalTarget) * 100)}%
              </span>
            </ProgressRing>
          </div>
        </div>
      </motion.div>

      {/* Current challenge + today's deposit */}
      <motion.div variants={fadeUp} custom={2} initial="hidden" animate="show" className="grid grid-cols-2 gap-3">
        <Card onClick={() => activeChallenge && onOpenChallenge(activeChallenge.id)} className="!p-4">
          <p className="text-xs text-[var(--text-soft)]">Active Challenge</p>
          {activeChallenge ? (
            <>
              <p className="mt-0.5 truncate text-sm font-bold">
                {activeChallenge.emoji} {activeChallenge.name}
              </p>
              <div className="mt-3 flex items-center gap-3">
                <ProgressRing progress={progress(activeSaved, activeChallenge.target)} size={52} stroke={6}>
                  <span className="text-[10px] font-bold">
                    {Math.round(progress(activeSaved, activeChallenge.target) * 100)}%
                  </span>
                </ProgressRing>
                <div className="text-xs">
                  <p className="font-bold tnum">{money(activeSaved)}</p>
                  <p className="text-[var(--text-faint)] tnum">/ {money(activeChallenge.target)}</p>
                </div>
              </div>
            </>
          ) : (
            <p className="mt-2 text-sm text-[var(--text-soft)]">No active challenge</p>
          )}
        </Card>

        <Card className="!p-4 flex flex-col">
          <p className="text-xs text-[var(--text-soft)]">Today&apos;s Deposit</p>
          <p className="mt-0.5 text-3xl font-extrabold tnum text-grad">{money(todayTotal)}</p>
          <button
            onClick={onAddDeposit}
            className="mt-auto inline-flex items-center justify-center gap-1.5 rounded-xl grad-emerald px-3 py-2.5 text-xs font-semibold text-white"
          >
            <PlusIcon width={16} height={16} /> Quick Add
          </button>
        </Card>
      </motion.div>

      {/* Quick actions */}
      <motion.div variants={fadeUp} custom={3} initial="hidden" animate="show" className="grid grid-cols-3 gap-3">
        {quickActions.map((a) => (
          <button key={a.label} onClick={a.onClick} className="card !p-3 flex flex-col items-center gap-2">
            <span className={`flex h-11 w-11 items-center justify-center rounded-2xl ${a.grad} text-white`}>
              {a.icon}
            </span>
            <span className="text-[11px] font-semibold text-center leading-tight">{a.label}</span>
          </button>
        ))}
      </motion.div>

      {/* Stats strip */}
      <motion.div variants={fadeUp} custom={4} initial="hidden" animate="show" className="grid grid-cols-3 gap-3">
        <MiniStat icon={<FlameIcon width={18} height={18} />} label="Streak" value={`${streak}d`} tint="text-gold" />
        <MiniStat icon={<CoinsIcon width={18} height={18} />} label="This Month" value={money(monthly)} tint="text-emerald-brand" />
        <MiniStat icon={<TargetIcon width={18} height={18} />} label="Challenges" value={`${data.challenges.length}`} tint="text-emerald-brand" />
      </motion.div>

      {/* Quote */}
      <motion.div variants={fadeUp} custom={5} initial="hidden" animate="show">
        <div className="relative overflow-hidden rounded-3xl bg-emerald-deep p-5 text-white">
          <div className="absolute -right-6 -bottom-8 text-8xl opacity-10">❞</div>
          <p className="text-xs font-semibold uppercase tracking-wider text-mint">Quote of the Day</p>
          <p className="mt-2 text-lg font-bold leading-snug">“{quote}”</p>
        </div>
      </motion.div>

      {/* Recent transactions */}
      <motion.div variants={fadeUp} custom={6} initial="hidden" animate="show">
        <SectionTitle title="Recent Transactions" />
        {recent.length === 0 ? (
          <Card>
            <p className="py-4 text-center text-sm text-[var(--text-soft)]">
              No deposits yet — tap Quick Add to begin 💚
            </p>
          </Card>
        ) : (
          <div className="space-y-2">
            {recent.map((d) => {
              const c = data.challenges.find((ch) => ch.id === d.challengeId);
              return (
                <Card key={d.id} className="!p-3 flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-2xl grad-emerald text-white">
                    {c?.emoji ?? "💰"}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold truncate">{d.note || c?.name || "Deposit"}</p>
                    <p className="text-xs text-[var(--text-soft)]">{relativeDay(d.date)}</p>
                  </div>
                  <p className="text-sm font-bold text-emerald-brand tnum">+{money(d.amount)}</p>
                </Card>
              );
            })}
          </div>
        )}
      </motion.div>

      {/* Badges preview */}
      <motion.div variants={fadeUp} custom={7} initial="hidden" animate="show">
        <SectionTitle
          title="Achievements"
          action={
            <button onClick={onGoBadges} className="text-xs font-semibold text-emerald-brand">
              See all
            </button>
          }
        />
        <div className="flex gap-3 overflow-x-auto no-scrollbar pb-1">
          {BADGES.slice(0, 6).map((b) => {
            const unlocked = data.unlockedBadges.includes(b.id);
            return (
              <div
                key={b.id}
                className={`flex min-w-[76px] flex-col items-center gap-1.5 rounded-2xl border border-[var(--border)] p-3 ${
                  unlocked ? "bg-[var(--surface)]" : "bg-[var(--surface-2)] opacity-50"
                }`}
              >
                <span className={`text-2xl ${unlocked ? "" : "grayscale"}`}>{b.emoji}</span>
                <span className="text-[10px] font-semibold text-center leading-tight">{b.name}</span>
              </div>
            );
          })}
        </div>
      </motion.div>
    </div>
  );
}

function MiniStat({
  icon,
  label,
  value,
  tint,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  tint: string;
}) {
  return (
    <div className="card !p-3 flex flex-col gap-1">
      <span className={`${tint}`}>{icon}</span>
      <span className="text-base font-extrabold tnum leading-none">{value}</span>
      <span className="text-[10px] text-[var(--text-soft)]">{label}</span>
    </div>
  );
}
