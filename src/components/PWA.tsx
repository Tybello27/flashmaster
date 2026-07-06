import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";
import { RocketIcon, ShareIcon, XIcon } from "./icons";
import { Button } from "./ui";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

export function ServiceWorkerRegister() {
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (!("serviceWorker" in navigator)) return;
    const onLoad = () => {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    };
    if (document.readyState === "complete") onLoad();
    else window.addEventListener("load", onLoad);
    return () => window.removeEventListener("load", onLoad);
  }, []);
  return null;
}

const IOS_DISMISS_KEY = "savora.iosbanner.dismissed";

export function InstallPrompt() {
  const [deferred, setDeferred] = useState<BeforeInstallPromptEvent | null>(null);
  const [showAndroid, setShowAndroid] = useState(false);
  const [showIos, setShowIos] = useState(false);

  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      setDeferred(e as BeforeInstallPromptEvent);
      setShowAndroid(true);
    };
    window.addEventListener("beforeinstallprompt", handler);

    // iOS detection (no beforeinstallprompt support)
    const ua = window.navigator.userAgent.toLowerCase();
    const isIos = /iphone|ipad|ipod/.test(ua);
    const isStandalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      // @ts-expect-error legacy iOS field
      window.navigator.standalone === true;
    const dismissed = localStorage.getItem(IOS_DISMISS_KEY) === "1";
    if (isIos && !isStandalone && !dismissed) {
      const t = setTimeout(() => setShowIos(true), 2500);
      return () => {
        clearTimeout(t);
        window.removeEventListener("beforeinstallprompt", handler);
      };
    }
    return () => window.removeEventListener("beforeinstallprompt", handler);
  }, []);

  const install = async () => {
    if (!deferred) return;
    await deferred.prompt();
    await deferred.userChoice;
    setDeferred(null);
    setShowAndroid(false);
  };

  const dismissIos = () => {
    localStorage.setItem(IOS_DISMISS_KEY, "1");
    setShowIos(false);
  };

  return (
    <AnimatePresence>
      {showAndroid && deferred && (
        <motion.div
          className="fixed bottom-24 left-1/2 z-40 w-[calc(100%-2rem)] max-w-md -translate-x-1/2"
          initial={{ y: 60, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 60, opacity: 0 }}
        >
          <div className="glass flex items-center gap-3 rounded-3xl p-3 pr-4 shadow-xl">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl grad-emerald text-white">
              <RocketIcon width={20} height={20} />
            </div>
            <div className="flex-1">
              <p className="text-sm font-bold leading-tight">Install Savora</p>
              <p className="text-xs text-[var(--text-soft)]">Add to your home screen</p>
            </div>
            <Button className="!px-4 !py-2 text-xs" onClick={install}>
              Install
            </Button>
            <button onClick={() => setShowAndroid(false)} className="text-[var(--text-faint)]">
              <XIcon width={18} height={18} />
            </button>
          </div>
        </motion.div>
      )}

      {showIos && (
        <motion.div
          key="ios"
          className="fixed bottom-24 left-1/2 z-40 w-[calc(100%-2rem)] max-w-md -translate-x-1/2"
          initial={{ y: 60, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 60, opacity: 0 }}
        >
          <div className="glass rounded-3xl p-4 shadow-xl">
            <div className="flex items-start gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl grad-gold text-emerald-950">
                <ShareIcon width={20} height={20} />
              </div>
              <div className="flex-1">
                <p className="text-sm font-bold">Add Savora to Home Screen</p>
                <p className="mt-0.5 text-xs text-[var(--text-soft)]">
                  Tap the <span className="font-semibold">Share</span> icon, then{" "}
                  <span className="font-semibold">“Add to Home Screen”</span> to install.
                </p>
              </div>
              <button onClick={dismissIos} className="text-[var(--text-faint)]">
                <XIcon width={18} height={18} />
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
