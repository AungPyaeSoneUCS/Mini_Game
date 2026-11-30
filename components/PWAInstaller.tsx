"use client";

import { useEffect, useState } from "react";
import { Download, Share, X } from "lucide-react";

type InstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

const DISMISS_KEY = "neon-hub-install-dismissed";

export default function PWAInstaller() {
  const [installEvent, setInstallEvent] = useState<InstallPromptEvent | null>(null);
  const [isIos, setIsIos] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const [showHint, setShowHint] = useState(false);

  useEffect(() => {
    try {
      setDismissed(window.localStorage.getItem(DISMISS_KEY) === "1");
    } catch {
      setDismissed(false);
    }

    setIsIos(
      /iphone|ipad|ipod/i.test(window.navigator.userAgent) &&
        !(window as unknown as { MSStream?: unknown }).MSStream,
    );

    if (process.env.NODE_ENV === "production" && "serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {
        /* offline support is optional */
      });
    }

    const onBeforeInstall = (event: Event) => {
      event.preventDefault();
      setInstallEvent(event as InstallPromptEvent);
    };

    const onInstalled = () => {
      setInstallEvent(null);
      setDismissed(true);
    };

    window.addEventListener("beforeinstallprompt", onBeforeInstall);
    window.addEventListener("appinstalled", onInstalled);

    return () => {
      window.removeEventListener("beforeinstallprompt", onBeforeInstall);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  useEffect(() => {
    if (!showHint) return;
    const timer = window.setTimeout(() => setShowHint(false), 6000);
    return () => window.clearTimeout(timer);
  }, [showHint]);

  const dismiss = () => {
    setShowHint(false);
    setDismissed(true);
    try {
      window.localStorage.setItem(DISMISS_KEY, "1");
    } catch {
      /* storage may be unavailable */
    }
  };

  const handleClick = async () => {
    if (isIos) {
      setShowHint((current) => !current);
      return;
    }
    if (!installEvent) return;
    await installEvent.prompt();
    const choice = await installEvent.userChoice;
    if (choice.outcome === "accepted") {
      setDismissed(true);
    }
    setInstallEvent(null);
  };

  if (dismissed || (!installEvent && !isIos)) return null;

  const label = isIos ? "Show install instructions" : "Install Game Hub";

  return (
    <div className="pointer-events-none fixed bottom-4 left-4 z-[70] flex flex-col items-start sm:bottom-6 sm:left-6">
      {showHint && (
        <div
          role="status"
          className="pointer-events-auto mb-3 w-[min(17rem,calc(100vw-2rem))] rounded-2xl border border-cyan-500/30 bg-slate-900/95 p-3 text-left shadow-[0_0_30px_rgba(6,182,212,0.18)] backdrop-blur-md"
        >
          <div className="flex items-start justify-between gap-2">
            <p className="text-xs font-black uppercase tracking-widest text-slate-100">Add to Home Screen</p>
            <button
              type="button"
              onClick={dismiss}
              aria-label="Dismiss install hint"
              className="cursor-pointer rounded-lg p-1 text-slate-500 transition-colors hover:bg-slate-800 hover:text-slate-200"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
          <p className="mt-1 text-[11px] leading-relaxed text-slate-400">
            Tap <Share className="inline h-3 w-3 align-[-2px] text-cyan-300" aria-hidden="true" /> Share, then choose
            “Add to Home Screen” to play full screen.
          </p>
        </div>
      )}

      <button
        type="button"
        onClick={handleClick}
        aria-label={label}
        title={label}
        className="pointer-events-auto flex h-12 w-12 cursor-pointer touch-manipulation items-center justify-center rounded-full border border-cyan-400/40 bg-slate-900/85 text-cyan-300 shadow-[0_0_24px_rgba(6,182,212,0.28)] backdrop-blur-md transition-all hover:-translate-y-0.5 hover:border-cyan-300 hover:bg-cyan-500/15 hover:text-cyan-200 active:translate-y-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 focus-visible:ring-offset-2 focus-visible:ring-offset-transparent"
      >
        {isIos ? <Share className="h-5 w-5" aria-hidden="true" /> : <Download className="h-5 w-5" aria-hidden="true" />}
      </button>
    </div>
  );
}
