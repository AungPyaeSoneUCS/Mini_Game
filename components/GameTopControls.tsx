"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowLeft, CircleHelp, Gauge, Palette, X } from "lucide-react";
import ThemeToggle from "./ThemeToggle";
import { RUNNER_COLOR_OPTIONS, useGameSettings } from "./GameSettingsProvider";
import { getGuide } from "@/lib/game-guides";

type Panel = "guide" | "customize" | "difficulty" | null;

const FOCUS_RING =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 focus-visible:ring-offset-2 focus-visible:ring-offset-transparent";

export default function GameTopControls() {
  const pathname = usePathname();
  const [panel, setPanel] = useState<Panel>(null);
  const triggerRef = useRef<HTMLElement | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const { runnerColorId, runnerColor, setRunnerColorId, difficulty, setDifficulty } = useGameSettings();

  const isGamePage = pathname.startsWith("/game");
  const showCustomize = pathname === "/game/EndlessRunner";
  const showDifficulty = pathname === "/game/EndlessRunner" || pathname === "/game/NeonSnake";
  const guide = getGuide(pathname);

  const open = useCallback((next: Exclude<Panel, null>) => {
    triggerRef.current = document.activeElement as HTMLElement | null;
    if (document.fullscreenElement) {
      void document.exitFullscreen().catch(() => {
        /* fullscreen may be blocked */
      });
    }
    if (next === "guide") {
      window.dispatchEvent(new CustomEvent("game-guide:open"));
    }
    setPanel(next);
  }, []);

  const close = useCallback(() => {
    setPanel(null);
    window.dispatchEvent(new CustomEvent("game-guide:close"));
  }, []);

  useEffect(() => {
    if (!panel) return;
    closeRef.current?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        close();
      }
    };

    window.addEventListener("keydown", onKeyDown, true);
    return () => {
      window.removeEventListener("keydown", onKeyDown, true);
      triggerRef.current?.focus();
    };
  }, [panel, close]);

  // "?" opens the guide from anywhere on a game page, including fullscreen.
  useEffect(() => {
    if (!isGamePage) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "?" || panel) return;
      const target = event.target as HTMLElement | null;
      const tag = target?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      event.preventDefault();
      open("guide");
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isGamePage, panel, open]);

  const controlButton = (label: string, icon: ReactNode, onClick: () => void) => (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      className={`pointer-events-auto inline-flex h-10 w-10 cursor-pointer touch-manipulation items-center justify-center rounded-full border border-slate-700/80 bg-slate-900/85 text-slate-200 shadow-lg shadow-black/20 backdrop-blur-md transition-all hover:-translate-y-0.5 hover:border-cyan-400/70 hover:text-cyan-300 active:translate-y-0 ${FOCUS_RING}`}
    >
      {icon}
    </button>
  );

  const title = panel === "guide" ? guide.title : panel === "customize" ? "Customize runner" : "Difficulty";

  const difficultyNotes: Record<string, string> =
    pathname === "/game/NeonSnake"
      ? {
          easy: "Slow snake · 5 pts / food",
          normal: "Balanced · 10 pts / food",
          hard: "Fast snake · 20 pts / food",
        }
      : {
          easy: "0.8× starting speed",
          normal: "1.0× starting speed",
          hard: "1.5× starting speed",
        };

  return (
    <>
      <div className="pointer-events-none fixed right-3 top-3 z-[9998] flex items-center gap-1.5 sm:right-5 sm:top-5 sm:gap-2">
        {isGamePage && pathname !== "/game" && (
          <Link
            href="/game"
            aria-label="Back to game menu"
            title="Back to game menu"
            className={`pointer-events-auto inline-flex h-10 w-10 cursor-pointer touch-manipulation items-center justify-center rounded-full border border-slate-700/80 bg-slate-900/85 text-slate-200 shadow-lg shadow-black/20 backdrop-blur-md transition-all hover:-translate-y-0.5 hover:border-cyan-400/70 hover:text-cyan-300 active:translate-y-0 ${FOCUS_RING}`}
          >
            <ArrowLeft className="h-[18px] w-[18px]" aria-hidden="true" />
          </Link>
        )}
        {showCustomize &&
          controlButton(
            "Customize runner",
            <Palette className="h-[18px] w-[18px]" aria-hidden="true" />,
            () => open("customize"),
          )}
        {showDifficulty &&
          controlButton(
            "Difficulty",
            <Gauge className="h-[18px] w-[18px]" aria-hidden="true" />,
            () => open("difficulty"),
          )}
        {isGamePage &&
          controlButton(
            "How to play",
            <CircleHelp className="h-[18px] w-[18px]" aria-hidden="true" />,
            () => open("guide"),
          )}
        <span className="pointer-events-auto inline-flex">
          <ThemeToggle />
        </span>
      </div>

      {panel && (
        <div
          className="fixed inset-0 z-[10000] flex items-center justify-center bg-slate-950/75 p-3 backdrop-blur-sm sm:p-5"
          onClick={close}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="game-top-control-title"
            onClick={(event) => event.stopPropagation()}
            className="max-h-[92dvh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-slate-700 bg-slate-900 p-5 text-slate-100 shadow-2xl shadow-black/50 sm:p-7"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.28em] text-cyan-400">
                  {panel === "guide" ? guide.tagline : "Quick settings"}
                </p>
                <h2 id="game-top-control-title" className="mt-1 text-2xl font-black uppercase tracking-widest sm:text-3xl">
                  {title}
                </h2>
                <p className="mt-1 text-[11px] text-slate-400">Press Esc, tap outside, or use Got It to close.</p>
              </div>
              <button
                ref={closeRef}
                type="button"
                onClick={close}
                aria-label="Close"
                title="Close"
                className={`flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-slate-700 bg-slate-800 text-slate-300 transition-colors hover:border-cyan-400 hover:text-cyan-300 ${FOCUS_RING}`}
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {panel === "guide" && (
              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                <section className="rounded-2xl border border-slate-800 bg-slate-950/60 p-4 sm:col-span-2">
                  <h3 className="text-sm font-bold text-emerald-400">Objective</h3>
                  <p className="mt-2 text-xs leading-relaxed text-slate-300 sm:text-sm">{guide.objective}</p>
                </section>
                <section className="rounded-2xl border border-slate-800 bg-slate-950/60 p-4">
                  <h3 className="text-sm font-bold text-cyan-400">Controls</h3>
                  <ul className="mt-2 space-y-2 text-xs leading-relaxed text-slate-300 sm:text-sm">
                    {guide.controls.map((step) => (
                      <li key={step.label}>
                        <strong className="text-slate-100">{step.label}:</strong> {step.detail}
                      </li>
                    ))}
                  </ul>
                </section>
                <section className="rounded-2xl border border-slate-800 bg-slate-950/60 p-4">
                  <h3 className="text-sm font-bold text-cyan-400">Tips</h3>
                  <ul className="mt-2 list-disc space-y-2 pl-4 text-xs leading-relaxed text-slate-300 sm:text-sm">
                    {guide.tips.map((tip) => (
                      <li key={tip}>{tip}</li>
                    ))}
                  </ul>
                </section>
              </div>
            )}

            {panel === "customize" && (
              <div className="mt-5 rounded-2xl border border-slate-800 bg-slate-950/60 p-4">
                <div className="flex items-center gap-4">
                  <svg
                    viewBox="0 0 40 48"
                    className="h-16 w-12 shrink-0"
                    aria-hidden="true"
                    style={{ filter: `drop-shadow(0 0 6px ${runnerColor.glow})` }}
                  >
                    <circle cx="22" cy="10" r="6" fill={runnerColor.main} />
                    <path d="M22 16 L18 34" stroke={runnerColor.main} strokeWidth="5" strokeLinecap="round" />
                    <path
                      d="M18 34 L10 44 M18 34 L27 44 M21 21 L12 29 M21 21 L31 26"
                      stroke={runnerColor.light}
                      strokeWidth="4"
                      strokeLinecap="round"
                      fill="none"
                    />
                  </svg>
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-slate-400">Live preview</p>
                    <p className="text-lg font-black" style={{ color: runnerColor.light }}>
                      {runnerColor.label} runner
                    </p>
                    <p className="text-[11px] text-slate-500">Saved on this device automatically.</p>
                  </div>
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
                  {RUNNER_COLOR_OPTIONS.map((color) => (
                    <button
                      key={color.id}
                      type="button"
                      aria-label={`${color.label} runner`}
                      aria-pressed={runnerColorId === color.id}
                      title={color.label}
                      onClick={() => setRunnerColorId(color.id)}
                      className={`h-10 w-10 cursor-pointer rounded-full border-2 transition-transform hover:scale-110 active:scale-95 ${
                        runnerColorId === color.id ? "scale-110 border-white ring-2 ring-cyan-400/70" : "border-slate-700/80"
                      } ${FOCUS_RING}`}
                      style={{ backgroundColor: color.main, boxShadow: runnerColorId === color.id ? `0 0 16px ${color.glow}` : undefined }}
                    />
                  ))}
                </div>
              </div>
            )}

            {panel === "difficulty" && (
              <div className="mt-5 grid gap-2 sm:grid-cols-3">
                {(["easy", "normal", "hard"] as const).map((item) => (
                  <button
                    key={item}
                    type="button"
                    aria-pressed={difficulty === item}
                    onClick={() => setDifficulty(item)}
                    className={`cursor-pointer rounded-2xl border p-4 text-left transition-all active:scale-[0.98] ${
                      difficulty === item
                        ? "border-emerald-400/70 bg-emerald-500/15 shadow-[0_0_18px_rgba(16,185,129,0.18)]"
                        : "border-slate-700 bg-slate-950/60 hover:border-slate-500"
                    } ${FOCUS_RING}`}
                  >
                    <span className="flex items-center justify-between text-sm font-black uppercase tracking-widest text-slate-100">
                      {item}
                      {difficulty === item && <span className="text-[10px] text-emerald-400">ACTIVE</span>}
                    </span>
                    <span className="mt-2 block text-xs text-slate-400">{difficultyNotes[item]}</span>
                  </button>
                ))}
              </div>
            )}

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
              <p className="text-[11px] text-slate-500">Press ? any time to open the guide.</p>
              <button
                type="button"
                onClick={close}
                className={`cursor-pointer rounded-full bg-emerald-500 px-6 py-2.5 text-sm font-black text-slate-950 transition-transform hover:scale-105 hover:bg-emerald-400 active:scale-95 ${FOCUS_RING}`}
              >
                Got it
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
