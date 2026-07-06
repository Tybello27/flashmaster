import { AnimatePresence, motion } from "framer-motion";
import { useMemo, useState } from "react";
import { useStore } from "@/lib/store";
import { Button, ProgressRing, Sheet } from "@/components/ui";
import {
  CheckIcon,
  ChevronLeft,
  ChevronRight,
  PlusIcon,
  TrashIcon,
} from "@/components/icons";
import {
  daysLeft,
  gradientFor,
  isoFrom,
  money,
  progress,
  relativeDay,
  savedDaySet,
  totalFor,
} from "@/lib/data";

const DOW = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export function ChallengeDetails({
  challengeId,
  onClose,
  onAddDeposit,
}: {
  challengeId: string | null;
  onClose: () => void;
  onAddDeposit: (id: string) => void;
}) {
  const { data, deleteDeposit, deleteChallenge, updateDeposit } = useStore();
  const [monthOffset, setMonthOffset] = useState(0);
  const [editing, setEditing] = useState<string | null>(null);
  const [editVal, setEditVal] = useState("");

  const challenge = data.challenges.find((c) => c.id === challengeId) ?? null;

  const deposits = useMemo(
    () =>
      data.deposits
        .filter((d) => d.challengeId === challengeId)
        .sort((a, b) => b.createdAt - a.createdAt),
    [data.deposits, challengeId]
  );

  const saved = challenge ? totalFor(data.deposits, challenge.id) : 0;
  const savedDays = useMemo(() => savedDaySet(deposits), [deposits]);

  const calendar = useMemo(() => {
    const base = new Date();
    base.setDate(1);
    base.setMonth(base.getMonth() + monthOffset);
    const year = base.getFullYear();
    const month = base.getMonth();
    const first = new Date(year, month, 1).getDay();
    const days = new Date(year, month + 1, 0).getDate();
    const cells: (Date | null)[] = [];
    for (let i = 0; i < first; i++) cells.push(null);
    for (let d = 1; d <= days; d++) cells.push(new Date(year, month, d));
    return { cells, label: base.toLocaleDateString("en-US", { month: "long", year: "numeric" }) };
  }, [monthOffset]);

  const startEdit = (id: string, amount: number) => {
    setEditing(id);
    setEditVal(String(amount));
  };
  const saveEdit = (id: string) => {
    const v = parseFloat(editVal);
    if (v > 0) updateDeposit(id, { amount: v });
    setEditing(null);
  };

  return (
    <Sheet open={!!challenge} onClose={onClose} title="Challenge Details">
      {challenge && (
        <div className="space-y-5">
          {/* header */}
          <div
            className="flex items-center gap-3 rounded-3xl p-4 text-white"
            style={{ backgroundImage: gradientFor(challenge.color) }}
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/20 text-2xl">
              {challenge.emoji}
            </div>
            <div className="flex-1">
              <p className="text-lg font-extrabold leading-tight">{challenge.name}</p>
              <p className="text-xs text-white/85">
                {daysLeft(challenge)} days left · target {money(challenge.target)}
              </p>
            </div>
          </div>

          {/* progress */}
          <div className="card flex items-center gap-4">
            <ProgressRing progress={progress(saved, challenge.target)} size={96}>
              <span className="text-lg font-extrabold tnum">
                {Math.round(progress(saved, challenge.target) * 100)}%
              </span>
              <span className="text-[10px] text-[var(--text-soft)]">complete</span>
            </ProgressRing>
            <div className="flex-1">
              <p className="text-xs text-[var(--text-soft)]">Saved so far</p>
              <p className="text-2xl font-extrabold tnum">{money(saved)}</p>
              <p className="mt-1 text-xs text-[var(--text-soft)]">Remaining goal</p>
              <p className="text-lg font-bold text-emerald-brand tnum">
                {money(Math.max(0, challenge.target - saved))}
              </p>
            </div>
          </div>

          {/* calendar */}
          <div className="card">
            <div className="mb-3 flex items-center justify-between">
              <button
                onClick={() => setMonthOffset((m) => m - 1)}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--surface-2)]"
              >
                <ChevronLeft width={16} height={16} />
              </button>
              <p className="text-sm font-bold">{calendar.label}</p>
              <button
                onClick={() => setMonthOffset((m) => Math.min(0, m + 1))}
                disabled={monthOffset >= 0}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--surface-2)] disabled:opacity-30"
              >
                <ChevronRight width={16} height={16} />
              </button>
            </div>
            <div className="grid grid-cols-7 gap-1 text-center">
              {DOW.map((d) => (
                <div key={d} className="pb-1 text-[10px] font-semibold text-[var(--text-faint)]">
                  {d}
                </div>
              ))}
              {calendar.cells.map((cell, i) => {
                if (!cell) return <div key={i} />;
                const iso = isoFrom(cell);
                const done = savedDays.has(iso);
                const isToday = iso === isoFrom(new Date());
                return (
                  <div key={i} className="flex items-center justify-center py-0.5">
                    <div
                      className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-semibold ${
                        done
                          ? "grad-emerald text-white"
                          : isToday
                            ? "border border-emerald-brand text-emerald-brand"
                            : "text-[var(--text-soft)]"
                      }`}
                    >
                      {done ? <CheckIcon width={14} height={14} /> : cell.getDate()}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* recent deposits */}
          <div>
            <div className="mb-2 flex items-center justify-between">
              <h4 className="text-sm font-bold">Recent Deposits</h4>
              <span className="text-xs text-[var(--text-soft)]">{deposits.length} total</span>
            </div>
            {deposits.length === 0 ? (
              <p className="py-6 text-center text-sm text-[var(--text-soft)]">
                No deposits yet — add your first one!
              </p>
            ) : (
              <div className="space-y-2 max-h-56 overflow-y-auto no-scrollbar">
                <AnimatePresence initial={false}>
                  {deposits.slice(0, 20).map((d) => (
                    <motion.div
                      key={d.id}
                      layout
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      className="flex items-center gap-3 rounded-2xl bg-[var(--surface-2)] px-3 py-2.5"
                    >
                      <div className="flex h-9 w-9 items-center justify-center rounded-xl grad-emerald text-white text-xs font-bold">
                        {challenge.emoji}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold truncate">
                          {d.note || challenge.name}
                        </p>
                        <p className="text-xs text-[var(--text-soft)]">{relativeDay(d.date)}</p>
                      </div>
                      {editing === d.id ? (
                        <div className="flex items-center gap-1">
                          <input
                            value={editVal}
                            onChange={(e) => setEditVal(e.target.value)}
                            type="number"
                            className="w-16 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2 py-1 text-sm"
                          />
                          <button
                            onClick={() => saveEdit(d.id)}
                            className="flex h-8 w-8 items-center justify-center rounded-lg grad-emerald text-white"
                          >
                            <CheckIcon width={16} height={16} />
                          </button>
                        </div>
                      ) : (
                        <>
                          <button
                            onClick={() => startEdit(d.id, d.amount)}
                            className="text-sm font-bold text-emerald-brand tnum"
                          >
                            {money(d.amount)}
                          </button>
                          <button
                            onClick={() => deleteDeposit(d.id)}
                            className="text-[var(--text-faint)] hover:text-rose-500"
                          >
                            <TrashIcon width={16} height={16} />
                          </button>
                        </>
                      )}
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            )}
          </div>

          <div className="flex gap-3">
            <Button variant="danger" className="!px-4" onClick={() => { deleteChallenge(challenge.id); onClose(); }}>
              <TrashIcon width={18} height={18} />
            </Button>
            <Button className="flex-1" onClick={() => onAddDeposit(challenge.id)}>
              <PlusIcon width={18} height={18} /> Add Deposit
            </Button>
          </div>
        </div>
      )}
    </Sheet>
  );
}
