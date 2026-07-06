import { AnimatePresence, motion } from "framer-motion";
import { useEffect } from "react";
import confetti from "canvas-confetti";
import { useStore } from "@/lib/store";
import { Button } from "./ui";

export function Celebration() {
  const { celebration, clearCelebration } = useStore();

  useEffect(() => {
    if (!celebration) return;
    const colors = ["#10b981", "#6ee7b7", "#f5b940", "#fde68a", "#34d399"];
    const burst = (x: number) =>
      confetti({
        particleCount: 60,
        spread: 70,
        startVelocity: 45,
        origin: { x, y: 0.35 },
        colors,
        scalar: 1.1,
      });
    burst(0.25);
    burst(0.75);
    const t = setTimeout(() => burst(0.5), 250);
    return () => clearTimeout(t);
  }, [celebration]);

  return (
    <AnimatePresence>
      {celebration && (
        <motion.div
          key={celebration.key}
          className="fixed inset-0 z-[60] flex items-center justify-center p-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={clearCelebration} />
          <motion.div
            className="relative w-full max-w-xs rounded-[2rem] bg-[var(--surface)] border border-[var(--border)] p-7 text-center shadow-2xl"
            initial={{ scale: 0.7, y: 30, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.8, opacity: 0 }}
            transition={{ type: "spring", damping: 18, stiffness: 260 }}
          >
            <motion.div
              className="mx-auto mb-4 flex h-24 w-24 items-center justify-center rounded-full grad-emerald text-5xl shadow-lg"
              animate={{ rotate: [0, -8, 8, -4, 0], scale: [1, 1.1, 1] }}
              transition={{ duration: 0.9 }}
            >
              {celebration.emoji}
            </motion.div>
            <h3 className="text-xl font-extrabold">{celebration.title}</h3>
            <p className="mt-1 text-sm text-[var(--text-soft)]">{celebration.subtitle}</p>
            <Button className="mt-6 w-full" onClick={clearCelebration}>
              Keep it up 💚
            </Button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
