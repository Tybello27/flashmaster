import { motion } from "framer-motion";
import { useEffect, useMemo, useState } from "react";
import { useStore } from "@/lib/store";
import { Button, Sheet } from "@/components/ui";
import { BackspaceIcon, ChevronDown } from "@/components/icons";
import { todayISO } from "@/lib/data";

export function AddDeposit({
  open,
  onClose,
  challengeId,
}: {
  open: boolean;
  onClose: () => void;
  challengeId?: string;
}) {
  const { data, addDeposit } = useStore();
  const [amount, setAmount] = useState("0");
  const [selected, setSelected] = useState<string>("");
  const [date, setDate] = useState(todayISO());
  const [note, setNote] = useState("");

  useEffect(() => {
    if (open) {
      setAmount("0");
      setNote("");
      setDate(todayISO());
      setSelected(challengeId ?? data.challenges[0]?.id ?? "");
    }
  }, [open, challengeId, data.challenges]);

  const current = useMemo(
    () => data.challenges.find((c) => c.id === selected),
    [data.challenges, selected]
  );

  const press = (key: string) => {
    setAmount((prev) => {
      if (key === "back") return prev.length <= 1 ? "0" : prev.slice(0, -1);
      if (key === ".") return prev.includes(".") ? prev : prev + ".";
      if (prev === "0" && key !== ".") return key;
      if (prev.includes(".") && prev.split(".")[1].length >= 2) return prev;
      return prev + key;
    });
  };

  const value = parseFloat(amount) || 0;

  const submit = () => {
    if (value <= 0 || !selected) return;
    addDeposit({ challengeId: selected, amount: value, date, note: note.trim() || undefined });
    onClose();
  };

  const keys = ["1", "2", "3", "4", "5", "6", "7", "8", "9", ".", "0", "back"];

  return (
    <Sheet open={open} onClose={onClose} title="Add Deposit">
      {data.challenges.length === 0 ? (
        <p className="py-8 text-center text-sm text-[var(--text-soft)]">
          Create a challenge first to start saving.
        </p>
      ) : (
        <div className="space-y-5">
          <div className="relative">
            <label className="mb-1.5 block text-xs font-semibold text-[var(--text-soft)]">
              Challenge
            </label>
            <div className="relative">
              <select
                value={selected}
                onChange={(e) => setSelected(e.target.value)}
                className="w-full appearance-none rounded-2xl border border-[var(--border)] bg-[var(--surface-2)] px-4 py-3.5 pr-10 text-sm font-semibold"
              >
                {data.challenges.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.emoji} {c.name}
                  </option>
                ))}
              </select>
              <ChevronDown
                width={18}
                height={18}
                className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-[var(--text-soft)]"
              />
            </div>
          </div>

          <div className="text-center py-2">
            <motion.div
              key={amount}
              initial={{ scale: 0.96 }}
              animate={{ scale: 1 }}
              className="text-5xl font-extrabold tracking-tight tnum"
            >
              <span className="text-grad">${amount}</span>
            </motion.div>
            {current && (
              <p className="mt-1 text-sm text-[var(--text-soft)]">to {current.name}</p>
            )}
          </div>

          <div className="grid grid-cols-3 gap-2.5">
            {keys.map((k) => (
              <motion.button
                key={k}
                whileTap={{ scale: 0.92 }}
                onClick={() => press(k)}
                className="flex h-14 items-center justify-center rounded-2xl bg-[var(--surface-2)] border border-[var(--border)] text-xl font-bold"
              >
                {k === "back" ? <BackspaceIcon width={22} height={22} /> : k}
              </motion.button>
            ))}
          </div>

          <div className="flex gap-3">
            <div className="flex-1">
              <label className="mb-1.5 block text-xs font-semibold text-[var(--text-soft)]">
                Date
              </label>
              <input
                type="date"
                value={date}
                max={todayISO()}
                onChange={(e) => setDate(e.target.value)}
                className="w-full rounded-2xl border border-[var(--border)] bg-[var(--surface-2)] px-3 py-3 text-sm"
              />
            </div>
            <div className="flex-1">
              <label className="mb-1.5 block text-xs font-semibold text-[var(--text-soft)]">
                Note
              </label>
              <input
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Optional"
                className="w-full rounded-2xl border border-[var(--border)] bg-[var(--surface-2)] px-3 py-3 text-sm"
              />
            </div>
          </div>

          <Button className="w-full !py-4 text-base" onClick={submit} disabled={value <= 0}>
            Deposit ${value.toLocaleString("en-US")}
          </Button>
        </div>
      )}
    </Sheet>
  );
}
