import { motion } from "framer-motion";
import { useState } from "react";
import { useStore } from "@/lib/store";
import { Button, Sheet } from "@/components/ui";
import { TEMPLATES, gradientFor, type ChallengeTemplate } from "@/lib/data";

export function CreateChallenge({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const { addChallenge } = useStore();
  const [mode, setMode] = useState<"pick" | "custom">("pick");
  const [name, setName] = useState("");
  const [target, setTarget] = useState("1000");
  const [duration, setDuration] = useState("90");
  const [emoji, setEmoji] = useState("🎯");

  const close = () => {
    setMode("pick");
    setName("");
    setTarget("1000");
    setDuration("90");
    setEmoji("🎯");
    onClose();
  };

  const useTemplate = (t: ChallengeTemplate) => {
    addChallenge({
      name: t.name,
      type: t.type,
      emoji: t.emoji,
      target: t.target,
      durationDays: t.durationDays,
      color: t.color,
    });
    close();
  };

  const createCustom = () => {
    const tg = parseFloat(target) || 0;
    const dur = parseInt(duration) || 30;
    if (!name.trim() || tg <= 0) return;
    addChallenge({
      name: name.trim(),
      type: "custom",
      emoji,
      target: tg,
      durationDays: dur,
      color: "gold",
    });
    close();
  };

  const emojis = ["🎯", "💰", "✈️", "🏠", "🚗", "🎓", "💍", "🎁", "🌴", "📱"];

  return (
    <Sheet open={open} onClose={close} title="Create Challenge">
      <div className="mb-4 flex rounded-2xl bg-[var(--surface-2)] p-1">
        {(["pick", "custom"] as const).map((m) => (
          <button
            key={m}
            onClick={() => setMode(m)}
            className={`relative flex-1 rounded-xl py-2 text-sm font-semibold ${
              mode === m ? "text-white" : "text-[var(--text-soft)]"
            }`}
          >
            {mode === m && (
              <motion.div
                layoutId="ccTab"
                className="absolute inset-0 grad-emerald rounded-xl"
              />
            )}
            <span className="relative">{m === "pick" ? "Templates" : "Custom"}</span>
          </button>
        ))}
      </div>

      {mode === "pick" ? (
        <div className="grid grid-cols-2 gap-3">
          {TEMPLATES.map((t, i) => (
            <motion.button
              key={t.type}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => useTemplate(t)}
              className="card !p-4 text-left"
            >
              <div
                className="mb-3 flex h-11 w-11 items-center justify-center rounded-2xl text-xl text-white"
                style={{ backgroundImage: gradientFor(t.color) }}
              >
                {t.emoji}
              </div>
              <p className="text-sm font-bold leading-tight">{t.name}</p>
              <p className="mt-1 text-xs text-[var(--text-soft)] leading-snug">
                {t.description}
              </p>
            </motion.button>
          ))}
          <button
            onClick={() => setMode("custom")}
            className="card !p-4 flex flex-col items-center justify-center gap-2 border-dashed text-[var(--text-soft)]"
          >
            <span className="text-2xl">＋</span>
            <span className="text-sm font-semibold">Custom</span>
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[var(--text-soft)]">
              Challenge name
            </label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Dream Vacation Fund"
              className="w-full rounded-2xl border border-[var(--border)] bg-[var(--surface-2)] px-4 py-3.5 text-sm"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[var(--text-soft)]">
              Icon
            </label>
            <div className="flex flex-wrap gap-2">
              {emojis.map((e) => (
                <button
                  key={e}
                  onClick={() => setEmoji(e)}
                  className={`flex h-11 w-11 items-center justify-center rounded-2xl text-xl transition ${
                    emoji === e
                      ? "grad-emerald scale-105"
                      : "bg-[var(--surface-2)] border border-[var(--border)]"
                  }`}
                >
                  {e}
                </button>
              ))}
            </div>
          </div>
          <div className="flex gap-3">
            <div className="flex-1">
              <label className="mb-1.5 block text-xs font-semibold text-[var(--text-soft)]">
                Target ($)
              </label>
              <input
                type="number"
                value={target}
                onChange={(e) => setTarget(e.target.value)}
                className="w-full rounded-2xl border border-[var(--border)] bg-[var(--surface-2)] px-4 py-3.5 text-sm"
              />
            </div>
            <div className="flex-1">
              <label className="mb-1.5 block text-xs font-semibold text-[var(--text-soft)]">
                Duration (days)
              </label>
              <input
                type="number"
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                className="w-full rounded-2xl border border-[var(--border)] bg-[var(--surface-2)] px-4 py-3.5 text-sm"
              />
            </div>
          </div>
          <Button className="w-full !py-4" onClick={createCustom} disabled={!name.trim()}>
            Create Challenge
          </Button>
        </div>
      )}
    </Sheet>
  );
}
