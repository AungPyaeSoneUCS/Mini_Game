"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { RotateCw, X } from "lucide-react";

const DISMISS_KEY = "neon-hub-landscape-hint-dismissed";
const UTILITY_ROUTES = ["/game/AIChat", "/game/QR"];

export default function MobileLandscapeHint() {
  const pathname = usePathname();
  const [isPortraitPhone, setIsPortraitPhone] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  const isGamePage =
    /^\/game\/[^/]+$/.test(pathname) && !UTILITY_ROUTES.some((route) => pathname === route);

  useEffect(() => {
    try {
      setDismissed(window.localStorage.getItem(DISMISS_KEY) === "1");
    } catch {
      setDismissed(false);
    }

    const check = () => {
      setIsPortraitPhone(window.innerWidth < 768 && window.innerHeight > window.innerWidth);
    };

    check();
    window.addEventListener("resize", check);
    window.addEventListener("orientationchange", check);
    return () => {
      window.removeEventListener("resize", check);
      window.removeEventListener("orientationchange", check);
    };
  }, []);

  const close = () => {
    setDismissed(true);
    try {
      window.localStorage.setItem(DISMISS_KEY, "1");
    } catch {
      /* storage may be unavailable */
    }
  };

  if (!isGamePage || !isPortraitPhone || dismissed) return null;

  return (
    <div className="pointer-events-none fixed inset-x-3 bottom-20 z-[69] sm:hidden">
      <div className="pointer-events-auto flex items-start gap-3 rounded-2xl border border-[#ffb27a]/30 bg-slate-900/90 p-3 shadow-[0_0_28px_rgba(232,138,154,0.2)] backdrop-blur-md">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#ffb27a]/15 text-[#ffb27a]">
          <RotateCw className="h-4 w-4" aria-hidden="true" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-xs font-black uppercase tracking-widest text-slate-100">Best in landscape</p>
          <p className="mt-0.5 text-[11px] leading-relaxed text-slate-400">
            Rotate your phone for a bigger play area. You can keep playing in portrait if you prefer.
          </p>
        </div>
        <button
          type="button"
          onClick={close}
          aria-label="Dismiss landscape hint"
          className="shrink-0 cursor-pointer rounded-lg p-1.5 text-slate-500 transition-colors hover:bg-slate-800 hover:text-slate-200"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
