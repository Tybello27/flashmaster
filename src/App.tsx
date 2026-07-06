import { AnimatePresence, motion } from "framer-motion";
import { useState, type ReactNode } from "react";
import { StoreProvider, useStore } from "@/lib/store";
import { Onboarding } from "@/features/Onboarding";
import { Home } from "@/features/Home";
import { Challenges } from "@/features/Challenges";
import { Stats } from "@/features/Stats";
import { Profile } from "@/features/Profile";
import { AddDeposit } from "@/features/AddDeposit";
import { CreateChallenge } from "@/features/CreateChallenge";
import { ChallengeDetails } from "@/features/ChallengeDetails";
import { Celebration } from "@/components/Celebration";
import { InstallPrompt, ServiceWorkerRegister } from "@/components/PWA";
import {
  ChartIcon,
  HomeIcon,
  PlusIcon,
  TrophyIcon,
  UserIcon,
} from "@/components/icons";

type Tab = "home" | "challenges" | "stats" | "profile";

const TABS: { id: Tab; label: string; icon: (p: { width: number; height: number }) => ReactNode }[] = [
  { id: "home", label: "Home", icon: (p) => <HomeIcon {...p} /> },
  { id: "challenges", label: "Challenges", icon: (p) => <TrophyIcon {...p} /> },
  { id: "stats", label: "Stats", icon: (p) => <ChartIcon {...p} /> },
  { id: "profile", label: "Profile", icon: (p) => <UserIcon {...p} /> },
];

function Shell() {
  const { data, ready } = useStore();
  const [tab, setTab] = useState<Tab>("home");
  const [depositOpen, setDepositOpen] = useState(false);
  const [depositChallenge, setDepositChallenge] = useState<string | undefined>();
  const [createOpen, setCreateOpen] = useState(false);
  const [detailsId, setDetailsId] = useState<string | null>(null);

  if (!ready) {
    return (
      <div className="flex min-h-[100dvh] items-center justify-center">
        <motion.div
          animate={{ scale: [1, 1.08, 1] }}
          transition={{ repeat: Infinity, duration: 1.4 }}
          className="flex h-16 w-16 items-center justify-center rounded-3xl grad-emerald text-3xl text-white shadow-lg"
        >
          S
        </motion.div>
      </div>
    );
  }

  if (!data.settings.onboarded) {
    return <Onboarding />;
  }

  const openDeposit = (id?: string) => {
    setDepositChallenge(id);
    setDepositOpen(true);
  };

  return (
    <div className="relative mx-auto min-h-[100dvh] max-w-md">
      <AnimatePresence mode="wait">
        <motion.main
          key={tab}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.25 }}
        >
          {tab === "home" && (
            <Home
              onAddDeposit={() => openDeposit()}
              onOpenChallenge={(id) => setDetailsId(id)}
              onGoBadges={() => setTab("profile")}
              onGoStats={() => setTab("stats")}
            />
          )}
          {tab === "challenges" && (
            <Challenges
              onOpenChallenge={(id) => setDetailsId(id)}
              onCreate={() => setCreateOpen(true)}
            />
          )}
          {tab === "stats" && <Stats />}
          {tab === "profile" && <Profile />}
        </motion.main>
      </AnimatePresence>

      {/* Floating action button */}
      <motion.button
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        whileTap={{ scale: 0.9 }}
        onClick={() => (tab === "challenges" ? setCreateOpen(true) : openDeposit())}
        className="fixed bottom-24 left-1/2 z-30 flex h-14 w-14 -translate-x-1/2 items-center justify-center rounded-full grad-emerald text-white shadow-[0_16px_36px_-10px_rgba(5,150,105,0.8)] sm:left-auto sm:right-6 sm:translate-x-0"
        aria-label="Add"
      >
        <PlusIcon width={26} height={26} />
      </motion.button>

      {/* Bottom nav */}
      <nav className="fixed bottom-0 left-1/2 z-30 w-full max-w-md -translate-x-1/2 px-4 pb-4">
        <div className="glass flex items-center justify-around rounded-3xl px-2 py-2 shadow-xl">
          {TABS.map((t) => {
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className="relative flex flex-1 flex-col items-center gap-1 py-1.5"
              >
                <span className={active ? "text-emerald-brand" : "text-[var(--text-faint)]"}>
                  {t.icon({ width: 22, height: 22 })}
                </span>
                <span
                  className={`text-[10px] font-semibold ${
                    active ? "text-emerald-brand" : "text-[var(--text-faint)]"
                  }`}
                >
                  {t.label}
                </span>
                {active && (
                  <motion.span
                    layoutId="navDot"
                    className="absolute -top-0.5 h-1.5 w-1.5 rounded-full grad-emerald"
                  />
                )}
              </button>
            );
          })}
        </div>
      </nav>

      {/* Overlays */}
      <AddDeposit
        open={depositOpen}
        onClose={() => setDepositOpen(false)}
        challengeId={depositChallenge}
      />
      <CreateChallenge open={createOpen} onClose={() => setCreateOpen(false)} />
      <ChallengeDetails
        challengeId={detailsId}
        onClose={() => setDetailsId(null)}
        onAddDeposit={(id) => {
          setDetailsId(null);
          openDeposit(id);
        }}
      />
      <Celebration />
      <InstallPrompt />
    </div>
  );
}

export default function App() {
  return (
    <StoreProvider>
      <ServiceWorkerRegister />
      <Shell />
    </StoreProvider>
  );
}
