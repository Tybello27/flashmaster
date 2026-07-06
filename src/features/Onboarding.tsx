import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";
import { useStore } from "@/lib/store";
import { Button } from "@/components/ui";
import { USER_NAME } from "@/lib/data";

const slides = [
  {
    img: "/onboarding-1.jpg",
    title: "Savora",
    subtitle: "Your journey to consistent saving starts here.",
    brand: true,
  },
  {
    img: "/onboarding-2.jpg",
    title: "Discover Challenges",
    subtitle: "52-Week, Daily, Weekly, No-Spend and more.",
  },
  {
    img: "/onboarding-1.jpg",
    title: "Build Streaks & Win Badges",
    subtitle: "Track progress, earn rewards, and celebrate every milestone.",
  },
];

export function Onboarding() {
  const { completeOnboarding } = useStore();
  const [i, setI] = useState(0);
  const last = i === slides.length - 1;
  const s = slides[i];

  return (
    <div className="mx-auto flex min-h-[100dvh] max-w-md flex-col px-6 pb-10 pt-8">
      <div className="flex justify-end">
        {!last && (
          <button
            onClick={completeOnboarding}
            className="text-sm font-semibold text-[var(--text-soft)]"
          >
            Skip
          </button>
        )}
      </div>

      <div className="flex flex-1 flex-col items-center justify-center text-center">
        <AnimatePresence mode="wait">
          <motion.div
            key={i}
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -40 }}
            transition={{ duration: 0.35 }}
            className="flex flex-col items-center"
          >
            <div className="relative mb-8 h-64 w-64 animate-floaty">
              <div className="absolute inset-0 rounded-[3rem] grad-emerald opacity-10 blur-2xl" />
              <img
                src={s.img}
                alt=""
                className="absolute inset-0 h-full w-full rounded-[2.5rem] object-cover"
              />
            </div>
            {s.brand ? (
              <h1 className="text-5xl font-extrabold text-grad">{s.title}</h1>
            ) : (
              <h1 className="text-3xl font-extrabold tracking-tight">{s.title}</h1>
            )}
            <p className="mt-3 max-w-xs text-[var(--text-soft)]">{s.subtitle}</p>
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="mb-7 flex justify-center gap-2">
        {slides.map((_, idx) => (
          <button
            key={idx}
            onClick={() => setI(idx)}
            className={`h-2 rounded-full transition-all ${
              idx === i ? "w-7 grad-emerald" : "w-2 bg-black/15 dark:bg-white/20"
            }`}
          />
        ))}
      </div>

      <Button
        className="w-full !py-4 text-base"
        onClick={() => (last ? completeOnboarding() : setI(i + 1))}
      >
        {last ? `Get Started, ${USER_NAME}` : "Continue"}
      </Button>
    </div>
  );
}
