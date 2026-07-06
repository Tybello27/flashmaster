import { motion } from "framer-motion";
import { useStore } from "@/lib/store";
import { Button, EmptyState, ProgressRing, SectionTitle } from "@/components/ui";
import { PlusIcon } from "@/components/icons";
import { TEMPLATES, daysLeft, gradientFor, money, progress, totalFor } from "@/lib/data";

export function Challenges({
  onOpenChallenge,
  onCreate,
}: {
  onOpenChallenge: (id: string) => void;
  onCreate: () => void;
}) {
  const { data } = useStore();

  return (
    <div className="space-y-6 px-5 pb-28 pt-3">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">Challenges</h1>
          <p className="text-sm text-[var(--text-soft)]">Stay consistent, one deposit at a time</p>
        </div>
        <Button className="!px-4 !py-3" onClick={onCreate}>
          <PlusIcon width={18} height={18} /> New
        </Button>
      </div>

      {data.challenges.length === 0 ? (
        <EmptyState
          emoji="🎯"
          title="No challenges yet"
          subtitle="Pick a template or create a custom challenge to kickstart your savings journey."
          action={<Button onClick={onCreate}>Create Challenge</Button>}
        />
      ) : (
        <div className="grid grid-cols-1 gap-3">
          {data.challenges.map((c, i) => {
            const saved = totalFor(data.deposits, c.id);
            const pct = progress(saved, c.target);
            const complete = pct >= 1;
            return (
              <motion.div
                key={c.id}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                whileTap={{ scale: 0.99 }}
                onClick={() => onOpenChallenge(c.id)}
                className="card !p-4 cursor-pointer"
              >
                <div className="flex items-center gap-4">
                  <ProgressRing progress={pct} size={72} stroke={7}>
                    <span className="text-xl">{c.emoji}</span>
                  </ProgressRing>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="truncate font-bold">{c.name}</p>
                      {complete && (
                        <span className="rounded-full grad-gold px-2 py-0.5 text-[10px] font-bold text-emerald-950">
                          Done ✓
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-[var(--text-soft)]">
                      {daysLeft(c)} days left · {Math.round(pct * 100)}%
                    </p>
                    <div className="mt-2 h-2 overflow-hidden rounded-full bg-black/5 dark:bg-white/10">
                      <div
                        className="h-full rounded-full"
                        style={{ width: `${pct * 100}%`, backgroundImage: gradientFor(c.color) }}
                      />
                    </div>
                    <div className="mt-1.5 flex justify-between text-xs">
                      <span className="font-bold tnum">{money(saved)}</span>
                      <span className="text-[var(--text-faint)] tnum">{money(c.target)}</span>
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Templates */}
      <div>
        <SectionTitle title="Quick Start Templates" />
        <div className="grid grid-cols-2 gap-3">
          {TEMPLATES.map((t) => (
            <button key={t.type} onClick={onCreate} className="card !p-4 text-left">
              <div
                className="mb-3 flex h-11 w-11 items-center justify-center rounded-2xl text-xl text-white"
                style={{ backgroundImage: gradientFor(t.color) }}
              >
                {t.emoji}
              </div>
              <p className="text-sm font-bold leading-tight">{t.name}</p>
              <p className="mt-1 text-xs text-[var(--text-soft)] leading-snug">{t.tagline}</p>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
