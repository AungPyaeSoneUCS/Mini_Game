"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  ArchiveX,
  ArrowLeft,
  Building2,
  CircleAlert,
  CircleCheck,
  Clock3,
  Flag,
  GripVertical,
  Maximize2,
  Minimize2,
  Newspaper,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Stamp,
  Trophy,
} from "lucide-react";
import { DESKS, STORIES, type DeskId, type Story } from "@/lib/deadline-desk-stories";

const SHIFT_SECONDS = 75;
const STARTING_INTEGRITY = 3;
const HIGH_SCORE_KEY = "deadline-desk-high-score";

type Phase = "idle" | "playing" | "paused" | "over";
type EndReason = "deadline" | "integrity" | null;

interface QueueStory extends Story {
  instance: number;
}

interface Flash {
  id: number;
  outcome: "correct" | "wrong";
  label: string;
  desk: DeskId;
}

const FOCUS_RING =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d93829] focus-visible:ring-offset-2 focus-visible:ring-offset-[#f7f3eb]";

const HEADLINE_FONT = '"Playfair Display", Georgia, "Times New Roman", serif';
const MONO_FONT = '"JetBrains Mono", "Courier New", monospace';

const TICKER_ITEMS = [
  "LATE CITY FINAL",
  "PRESSES ROLL AT MIDNIGHT",
  "WIRE DESK UNDER STAFFED",
  "COFFEE MACHINE STILL BROKEN",
  "OBITUARIES EDITOR ON BREAK",
  "SPELL-CHECK HAS LEFT THE BUILDING",
  "TODAY'S FORECAST: INK",
];

const PAGE_STYLES = `
  @keyframes deadline-ticker-scroll {
    from { transform: translateX(0); }
    to { transform: translateX(-50%); }
  }
  .deadline-ticker-track {
    animation: deadline-ticker-scroll 26s linear infinite;
  }
  @keyframes deadline-stamp-in {
    0% { opacity: 0; transform: scale(1.8) rotate(-18deg); }
    18% { opacity: 0.96; transform: scale(1) rotate(-8deg); }
    70% { opacity: 0.96; transform: scale(1) rotate(-8deg); }
    100% { opacity: 0; transform: scale(0.96) rotate(-6deg); }
  }
  .deadline-stamp {
    animation: deadline-stamp-in 950ms ease-out forwards;
  }
  @keyframes deadline-card-rise {
    from { opacity: 0; transform: translateY(9px) rotate(-0.6deg); }
    to { opacity: 1; transform: translateY(0) rotate(0deg); }
  }
  .deadline-card-rise {
    animation: deadline-card-rise 240ms ease-out;
  }
  @media (prefers-reduced-motion: reduce) {
    .deadline-ticker-track,
    .deadline-stamp,
    .deadline-card-rise {
      animation: none !important;
    }
  }
`;

function shuffleStories(source: Story[]): Story[] {
  const deck = [...source];
  for (let index = deck.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [deck[index], deck[swapIndex]] = [deck[swapIndex], deck[index]];
  }
  return deck;
}

function formatClock(seconds: number): string {
  const whole = Math.max(0, Math.ceil(seconds));
  const minutes = Math.floor(whole / 60)
    .toString()
    .padStart(2, "0");
  const remainder = (whole % 60).toString().padStart(2, "0");
  return `${minutes}:${remainder}`;
}

function deskIcon(desk: DeskId) {
  if (desk === "front") return Flag;
  if (desk === "city") return Building2;
  return ArchiveX;
}

function deskAccent(desk: DeskId): string {
  if (desk === "front") return "text-[#d93829]";
  if (desk === "city") return "text-[#2a9d8f]";
  return "text-[#1e293b]";
}

export default function DeadlineDeskPage() {
  const stageRef = useRef<HTMLDivElement>(null);
  const deckRef = useRef<Story[]>([]);
  const deckCursorRef = useRef(0);
  const instanceRef = useRef(0);
  const flashNonceRef = useRef(0);
  const lastProcessedRef = useRef(0);
  const previousBestRef = useRef(0);
  const phaseRef = useRef<Phase>("idle");
  const guideOpenRef = useRef(false);
  const pausedByGuideRef = useRef(false);

  const [phase, setPhase] = useState<Phase>("idle");
  const [timeLeft, setTimeLeft] = useState(SHIFT_SECONDS);
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [integrity, setIntegrity] = useState(STARTING_INTEGRITY);
  const [correctCount, setCorrectCount] = useState(0);
  const [mistakeCount, setMistakeCount] = useState(0);
  const [queue, setQueue] = useState<QueueStory[]>([]);
  const [flash, setFlash] = useState<Flash | null>(null);
  const [dragOver, setDragOver] = useState<DeskId | null>(null);
  const [dragging, setDragging] = useState(false);
  const [lastResult, setLastResult] = useState("Awaiting the first wire copy.");
  const [endReason, setEndReason] = useState<EndReason>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const activeStory = queue[0] ?? null;
  const placedTotal = correctCount + mistakeCount;
  const accuracy = placedTotal > 0 ? Math.round((correctCount / placedTotal) * 100) : 0;
  const timePercent = Math.max(0, Math.min(100, (timeLeft / SHIFT_SECONDS) * 100));
  const isNewRecord = phase === "over" && score > previousBestRef.current && score > 0;
  const displayHighScore = Math.max(highScore, score);
  const clockTone =
    timeLeft <= 15 ? "bg-[#d93829]" : timeLeft <= 35 ? "bg-[#d4a373]" : "bg-[#2a9d8f]";

  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);

  useEffect(() => {
    try {
      const saved = Number(window.localStorage.getItem(HIGH_SCORE_KEY));
      if (Number.isFinite(saved) && saved > 0) setHighScore(saved);
    } catch {
      /* storage may be unavailable */
    }
  }, []);

  const drawStory = useCallback((): QueueStory => {
    if (deckCursorRef.current >= deckRef.current.length) {
      deckRef.current = shuffleStories(STORIES);
      deckCursorRef.current = 0;
    }
    const story = deckRef.current[deckCursorRef.current];
    deckCursorRef.current += 1;
    instanceRef.current += 1;
    return { ...story, instance: instanceRef.current };
  }, []);

  const startGame = useCallback(() => {
    deckRef.current = shuffleStories(STORIES);
    deckCursorRef.current = 0;
    instanceRef.current = 0;
    lastProcessedRef.current = 0;
    previousBestRef.current = highScore;
    phaseRef.current = "playing";

    const nextQueue = [drawStory(), drawStory(), drawStory()];

    setQueue(nextQueue);
    setPhase("playing");
    setTimeLeft(SHIFT_SECONDS);
    setScore(0);
    setStreak(0);
    setBestStreak(0);
    setIntegrity(STARTING_INTEGRITY);
    setCorrectCount(0);
    setMistakeCount(0);
    setFlash(null);
    setDragOver(null);
    setDragging(false);
    setEndReason(null);
    setLastResult("Wire is live. Get the front page out.");
    pausedByGuideRef.current = false;
  }, [drawStory, highScore]);

  const finishGame = useCallback((reason: Exclude<EndReason, null>) => {
    if (phaseRef.current === "over") return;
    phaseRef.current = "over";
    setPhase("over");
    setEndReason(reason);
    setFlash(null);
    setDragOver(null);
    setDragging(false);
    pausedByGuideRef.current = false;
  }, []);

  const assignToDesk = useCallback(
    (targetDesk: DeskId) => {
      if (phaseRef.current !== "playing" || !activeStory) return;
      if (lastProcessedRef.current === activeStory.instance) return;
      lastProcessedRef.current = activeStory.instance;

      flashNonceRef.current += 1;
      const correct = activeStory.target === targetDesk;

      if (correct) {
        const nextStreak = streak + 1;
        const gain = 100 + Math.min(streak, 10) * 20 + (activeStory.urgent ? 40 : 0);
        setScore((current) => current + gain);
        setStreak(nextStreak);
        setBestStreak((current) => Math.max(current, nextStreak));
        setCorrectCount((current) => current + 1);
        setLastResult(`Published — ${activeStory.headline}`);
        setFlash({
          id: flashNonceRef.current,
          outcome: "correct",
          label: activeStory.urgent ? "EXTRA!" : "PUBLISHED",
          desk: targetDesk,
        });
      } else {
        setScore((current) => Math.max(0, current - 40));
        setStreak(0);
        setMistakeCount((current) => current + 1);
        setIntegrity((current) => Math.max(0, current - 1));
        setLastResult(`Spiked by mistake — ${activeStory.headline}`);
        setFlash({
          id: flashNonceRef.current,
          outcome: "wrong",
          label: "KILLED",
          desk: targetDesk,
        });
      }

      setQueue((current) => {
        const remaining = current.slice(1);
        remaining.push(drawStory());
        return remaining;
      });
    },
    [activeStory, drawStory, streak],
  );

  const togglePause = useCallback(() => {
    if (phaseRef.current === "playing") {
      phaseRef.current = "paused";
      setPhase("paused");
    } else if (phaseRef.current === "paused") {
      phaseRef.current = "playing";
      setPhase("playing");
    }
  }, []);

  const toggleFullscreen = useCallback(() => {
    if (document.fullscreenElement) {
      void document.exitFullscreen().catch(() => {
        /* fullscreen may be blocked */
      });
    } else {
      stageRef.current?.requestFullscreen().catch(() => {
        /* fullscreen may be blocked */
      });
    }
  }, []);

  useEffect(() => {
    const onFullscreenChange = () => {
      setIsFullscreen(document.fullscreenElement === stageRef.current);
    };
    document.addEventListener("fullscreenchange", onFullscreenChange);
    return () => document.removeEventListener("fullscreenchange", onFullscreenChange);
  }, []);

  // The global guide pauses the shift and resumes it when closed.
  useEffect(() => {
    const onGuideOpen = () => {
      guideOpenRef.current = true;
      if (phaseRef.current === "playing") {
        pausedByGuideRef.current = true;
        phaseRef.current = "paused";
        setPhase("paused");
      }
    };
    const onGuideClose = () => {
      guideOpenRef.current = false;
      if (!pausedByGuideRef.current) return;
      pausedByGuideRef.current = false;
      if (phaseRef.current === "paused") {
        phaseRef.current = "playing";
        setPhase("playing");
      }
    };

    window.addEventListener("game-guide:open", onGuideOpen);
    window.addEventListener("game-guide:close", onGuideClose);
    return () => {
      window.removeEventListener("game-guide:open", onGuideOpen);
      window.removeEventListener("game-guide:close", onGuideClose);
    };
  }, []);

  useEffect(() => {
    if (phase !== "playing") return;
    const timer = window.setInterval(() => {
      setTimeLeft((current) => Math.max(0, Math.round((current - 0.1) * 10) / 10));
    }, 100);
    return () => window.clearInterval(timer);
  }, [phase]);

  useEffect(() => {
    if (phase === "playing" && timeLeft <= 0) finishGame("deadline");
  }, [finishGame, phase, timeLeft]);

  useEffect(() => {
    if (phase === "playing" && integrity <= 0) finishGame("integrity");
  }, [finishGame, integrity, phase]);

  useEffect(() => {
    if (phase !== "over") return;
    setHighScore((current) => {
      if (score <= current) return current;
      try {
        window.localStorage.setItem(HIGH_SCORE_KEY, String(score));
      } catch {
        /* storage may be unavailable */
      }
      return score;
    });
  }, [phase, score]);

  useEffect(() => {
    if (!flash) return;
    const timer = window.setTimeout(() => setFlash(null), 950);
    return () => window.clearTimeout(timer);
  }, [flash]);

  useEffect(() => {
    const onVisibilityChange = () => {
      if (document.hidden && phaseRef.current === "playing") {
        phaseRef.current = "paused";
        setPhase("paused");
      }
    };
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => document.removeEventListener("visibilitychange", onVisibilityChange);
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented || guideOpenRef.current) return;

      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      ) {
        return;
      }

      const key = event.key;
      const interactiveTarget = Boolean(target?.closest("button, a, [role='button']"));

      if (key === "1" || key === "2" || key === "3") {
        if (phase === "playing") {
          event.preventDefault();
          assignToDesk(key === "1" ? "front" : key === "2" ? "city" : "spike");
        }
        return;
      }

      if (key.toLowerCase() === "p") {
        event.preventDefault();
        togglePause();
        return;
      }

      if (key.toLowerCase() === "f") {
        event.preventDefault();
        toggleFullscreen();
        return;
      }

      if (key === " " || key === "Enter") {
        if (interactiveTarget) return;
        if (phase === "idle" || phase === "over") {
          event.preventDefault();
          startGame();
        } else if (phase === "playing" || phase === "paused") {
          event.preventDefault();
          togglePause();
        }
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [assignToDesk, phase, startGame, toggleFullscreen, togglePause]);

  return (
    <main
      ref={stageRef}
      className="relative min-h-[100dvh] overflow-x-hidden bg-[#f7f3eb] text-[#1e293b] selection:bg-[#d93829]/20"
    >
      <style>{PAGE_STYLES}</style>

      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 opacity-60 mix-blend-multiply"
        style={{
          backgroundImage:
            "repeating-linear-gradient(0deg, rgba(30,41,59,0.04) 0px, rgba(30,41,59,0.04) 1px, transparent 1px, transparent 4px), repeating-linear-gradient(90deg, rgba(30,41,59,0.025) 0px, rgba(30,41,59,0.025) 1px, transparent 1px, transparent 5px)",
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 bg-[radial-gradient(ellipse_at_50%_0%,rgba(255,255,255,0.55),transparent_58%),radial-gradient(ellipse_at_85%_90%,rgba(212,163,115,0.2),transparent_42%)]"
      />

      <div className="relative z-10 mx-auto flex min-h-[100dvh] w-full max-w-7xl flex-col px-3 pb-6 pt-3 sm:px-6 sm:pb-8 sm:pt-5">
        <header className="border-b-2 border-[#1e293b] pb-2 pr-40 sm:pr-44">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex min-w-0 items-start gap-2.5 sm:gap-4">
              <Link
                href="/game"
                aria-label="Back to the arcade"
                title="Back to the arcade"
                className={`mt-1 inline-flex h-9 w-9 shrink-0 items-center justify-center border-2 border-[#1e293b] bg-[#f7f3eb] shadow-[2px_2px_0_#1e293b] transition-transform hover:-translate-x-0.5 hover:bg-[#d4a373]/30 active:translate-y-0.5 active:shadow-none ${FOCUS_RING}`}
              >
                <ArrowLeft size={16} aria-hidden="true" />
              </Link>
              <div className="min-w-0">
                <p className="text-[9px] font-black uppercase tracking-[0.34em] text-[#d93829]">
                  The Daily Breach
                </p>
                <h1
                  className="mt-0.5 text-2xl font-black leading-none tracking-tight sm:text-4xl lg:text-5xl"
                  style={{ fontFamily: HEADLINE_FONT }}
                >
                  Deadline Desk
                </h1>
                <p className="mt-1 text-[9px] font-bold uppercase tracking-[0.2em] text-[#1e293b]/55 sm:text-[10px]">
                  Newsroom rush · morning edition
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <div className="hidden items-center gap-2 border-2 border-[#1e293b] bg-[#fffdf7] px-3 py-1.5 shadow-[2px_2px_0_#1e293b] md:flex">
                <Clock3 size={14} className="text-[#d93829]" aria-hidden="true" />
                <span className="text-[9px] font-black uppercase tracking-[0.18em] text-[#1e293b]/60">
                  Deadline
                </span>
                <span className="font-mono text-sm font-black tabular-nums" style={{ fontFamily: MONO_FONT }}>
                  {formatClock(timeLeft)}
                </span>
              </div>
              <button
                type="button"
                onClick={toggleFullscreen}
                aria-label={isFullscreen ? "Exit fullscreen" : "Enter fullscreen"}
                title={isFullscreen ? "Exit fullscreen" : "Enter fullscreen"}
                className={`inline-flex h-9 w-9 items-center justify-center border-2 border-[#1e293b] bg-[#f7f3eb] shadow-[2px_2px_0_#1e293b] transition-transform hover:-translate-y-0.5 hover:bg-[#d4a373]/30 active:translate-y-0.5 active:shadow-none ${FOCUS_RING}`}
              >
                {isFullscreen ? <Minimize2 size={15} aria-hidden="true" /> : <Maximize2 size={15} aria-hidden="true" />}
              </button>
            </div>
          </div>
        </header>

        <div className="mt-2 overflow-hidden border-y-2 border-[#1e293b] bg-[#1e293b] py-1.5 text-[#f7f3eb]">
          <div className="deadline-ticker-track flex w-max items-center">
            {[...TICKER_ITEMS, ...TICKER_ITEMS].map((item, index) => (
              <span
                key={`${item}-${index}`}
                className="flex shrink-0 items-center gap-3 px-4 text-[9px] font-black uppercase tracking-[0.2em] sm:text-[10px]"
              >
                <span className="h-1.5 w-1.5 rotate-45 bg-[#d93829]" aria-hidden="true" />
                {item}
              </span>
            ))}
          </div>
        </div>

        <div className="mt-3 grid grid-cols-2 gap-2 border-b border-[#1e293b]/30 pb-3 sm:grid-cols-3 lg:grid-cols-5">
          <div className="border-l-2 border-[#d93829] pl-2">
            <p className="text-[8px] font-black uppercase tracking-[0.2em] text-[#1e293b]/50">Edition score</p>
            <p className="font-mono text-xl font-black tabular-nums sm:text-2xl" style={{ fontFamily: MONO_FONT }}>
              {score.toLocaleString()}
            </p>
          </div>
          <div className="border-l-2 border-[#1e293b]/30 pl-2">
            <p className="text-[8px] font-black uppercase tracking-[0.2em] text-[#1e293b]/50">Best edition</p>
            <p className="font-mono text-xl font-black tabular-nums sm:text-2xl" style={{ fontFamily: MONO_FONT }}>
              {displayHighScore.toLocaleString()}
            </p>
          </div>
          <div className="border-l-2 border-[#1e293b]/30 pl-2">
            <p className="text-[8px] font-black uppercase tracking-[0.2em] text-[#1e293b]/50">Streak</p>
            <p className="font-mono text-xl font-black tabular-nums sm:text-2xl" style={{ fontFamily: MONO_FONT }}>
              ×{streak}
            </p>
          </div>
          <div className="border-l-2 border-[#1e293b]/30 pl-2">
            <p className="text-[8px] font-black uppercase tracking-[0.2em] text-[#1e293b]/50">Accuracy</p>
            <p className="font-mono text-xl font-black tabular-nums sm:text-2xl" style={{ fontFamily: MONO_FONT }}>
              {placedTotal > 0 ? `${accuracy}%` : "—"}
            </p>
          </div>
          <div className="border-l-2 border-[#1e293b]/30 pl-2">
            <p className="text-[8px] font-black uppercase tracking-[0.2em] text-[#1e293b]/50">Integrity</p>
            <div className="mt-1.5 flex gap-1" aria-label={`${integrity} of ${STARTING_INTEGRITY} integrity remaining`}>
              {Array.from({ length: STARTING_INTEGRITY }, (_, index) => (
                <span
                  key={index}
                  className={`h-4 w-4 border-2 border-[#1e293b] ${
                    index < integrity ? "bg-[#d93829]" : "bg-transparent"
                  }`}
                />
              ))}
            </div>
          </div>
        </div>

        <div className="mt-3 flex items-center gap-2">
          <div className="h-2 flex-1 overflow-hidden border border-[#1e293b]/40 bg-[#1e293b]/10">
            <div
              className={`h-full transition-[width,background-color] duration-150 ${clockTone}`}
              style={{ width: `${timePercent}%` }}
            />
          </div>
          <span className="font-mono text-[11px] font-black tabular-nums" style={{ fontFamily: MONO_FONT }}>
            {formatClock(timeLeft)}
          </span>
        </div>

        <p className="sr-only" role="status" aria-live="polite">
          {lastResult}
        </p>

        <div className="mt-4 grid flex-1 gap-4 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)]">
          <section className="flex min-w-0 flex-col" aria-labelledby="wire-title">
            <div className="flex items-end justify-between gap-2">
              <div>
                <h2
                  id="wire-title"
                  className="text-lg font-black uppercase tracking-[0.06em] sm:text-xl"
                  style={{ fontFamily: HEADLINE_FONT }}
                >
                  Incoming wire
                </h2>
                <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#1e293b]/50">
                  One story at a time. File it before the clock runs out.
                </p>
              </div>
              <span className="flex shrink-0 items-center gap-1.5 border border-[#1e293b]/40 px-2 py-1 text-[8px] font-black uppercase tracking-[0.18em]">
                <span className={`h-1.5 w-1.5 rounded-full ${phase === "playing" ? "bg-[#2a9d8f]" : "bg-[#d4a373]"}`} />
                {phase === "playing" ? "Live" : "Standby"}
              </span>
            </div>

            <div className="relative mt-2 flex-1">
              {activeStory ? (
                <article
                  key={activeStory.instance}
                  draggable={phase === "playing"}
                  onDragStart={(event) => {
                    if (phase !== "playing") {
                      event.preventDefault();
                      return;
                    }
                    event.dataTransfer.effectAllowed = "move";
                    event.dataTransfer.setData("text/plain", String(activeStory.instance));
                    setDragging(true);
                  }}
                  onDragEnd={() => {
                    setDragging(false);
                    setDragOver(null);
                  }}
                  className={`deadline-card-rise relative flex h-full min-h-[250px] select-none flex-col border-2 border-[#1e293b] bg-[#fffdf7] p-4 shadow-[6px_6px_0_#1e293b] transition-all sm:min-h-[300px] sm:p-6 ${
                    phase === "playing"
                      ? dragging
                        ? "rotate-1 opacity-60"
                        : "cursor-grab hover:-rotate-[0.4deg] active:cursor-grabbing"
                      : ""
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 border-b border-[#1e293b]/30 pb-2">
                    <span className="flex items-center gap-1.5 text-[9px] font-black uppercase tracking-[0.2em] text-[#d93829]">
                      <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#d93829]" aria-hidden="true" />
                      {activeStory.urgent ? "Breaking wire" : activeStory.tag}
                    </span>
                    <span className="flex items-center gap-1 text-[8px] font-black uppercase tracking-[0.16em] text-[#1e293b]/40">
                      <GripVertical size={12} aria-hidden="true" />
                      Drag to a desk
                    </span>
                  </div>

                  <p className="mt-3 text-[9px] font-black uppercase tracking-[0.22em] text-[#1e293b]/50">
                    {activeStory.source}
                  </p>
                  <h3
                    className="mt-1 text-xl font-black leading-tight sm:text-3xl"
                    style={{ fontFamily: HEADLINE_FONT }}
                  >
                    {activeStory.headline}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-[#1e293b]/70 sm:text-sm">
                    {activeStory.deck}
                  </p>

                  <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-dashed border-[#1e293b]/30 pt-3">
                    <span className="bg-[#1e293b] px-2 py-1 text-[8px] font-black uppercase tracking-[0.18em] text-[#f7f3eb]">
                      {activeStory.tag}
                    </span>
                    <span className="font-mono text-[9px] font-bold uppercase tracking-[0.1em] text-[#d93829]">
                      {activeStory.urgent ? "Extra bonus +40" : "File it fast"}
                    </span>
                  </div>
                </article>
              ) : (
                <div className="flex h-full min-h-[250px] flex-col items-center justify-center border-2 border-dashed border-[#1e293b]/40 bg-[#fffdf7]/60 p-6 text-center">
                  <Newspaper size={30} className="text-[#1e293b]/30" aria-hidden="true" />
                  <p className="mt-3 text-sm font-bold text-[#1e293b]/60">Waiting for the first wire copy.</p>
                  <p className="mt-1 text-xs text-[#1e293b]/40">Start a shift to fill the desk.</p>
                </div>
              )}

              {flash && (
                <div key={flash.id} className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center p-4">
                  <div
                    className={`deadline-stamp inline-flex items-center gap-2 border-4 bg-[#f7f3eb]/95 px-4 py-2 text-2xl font-black uppercase tracking-[0.12em] sm:px-6 sm:text-4xl ${
                      flash.outcome === "correct" ? "border-[#2a9d8f] text-[#2a9d8f]" : "border-[#d93829] text-[#d93829]"
                    }`}
                    style={{ fontFamily: HEADLINE_FONT }}
                  >
                    {flash.outcome === "correct" ? (
                      <CircleCheck size={24} aria-hidden="true" />
                    ) : (
                      <CircleAlert size={24} aria-hidden="true" />
                    )}
                    {flash.label}
                  </div>
                </div>
              )}
            </div>

            <div className="mt-2">
              <p className="text-[8px] font-black uppercase tracking-[0.2em] text-[#1e293b]/45">Next on the wire</p>
              <div className="mt-1 grid gap-1.5 sm:grid-cols-2">
                {queue.slice(1, 3).map((story) => (
                  <div
                    key={story.instance}
                    className="border border-[#1e293b]/30 bg-[#fffdf7]/80 px-2.5 py-2"
                  >
                    <p className="text-[8px] font-black uppercase tracking-[0.18em] text-[#d93829]">
                      {story.urgent ? "Breaking" : story.tag}
                    </p>
                    <p className="truncate text-xs font-bold" style={{ fontFamily: HEADLINE_FONT }}>
                      {story.headline}
                    </p>
                  </div>
                ))}
                {queue.length < 2 && (
                  <div className="border border-dashed border-[#1e293b]/25 px-2.5 py-2 text-xs text-[#1e293b]/35">
                    Wire queue empty
                  </div>
                )}
              </div>
            </div>
          </section>

          <section className="flex min-w-0 flex-col" aria-labelledby="desk-title">
            <div className="flex items-end justify-between gap-2">
              <div>
                <h2
                  id="desk-title"
                  className="text-lg font-black uppercase tracking-[0.06em] sm:text-xl"
                  style={{ fontFamily: HEADLINE_FONT }}
                >
                  The desk
                </h2>
                <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#1e293b]/50">
                  Drag, tap, or press 1 / 2 / 3.
                </p>
              </div>
              <span className="flex shrink-0 items-center gap-1 text-[8px] font-black uppercase tracking-[0.16em] text-[#1e293b]/45">
                <Stamp size={12} aria-hidden="true" />
                {placedTotal} filed
              </span>
            </div>

            <div className="mt-2 grid flex-1 gap-2 sm:grid-cols-3">
              {DESKS.map((desk) => {
                const DeskIcon = deskIcon(desk.id);
                const isHot = dragOver === desk.id;
                return (
                  <button
                    key={desk.id}
                    type="button"
                    disabled={phase !== "playing"}
                    onClick={(event) => {
                      assignToDesk(desk.id);
                      event.currentTarget.blur();
                    }}
                    onDragOver={(event) => {
                      if (phase !== "playing") return;
                      event.preventDefault();
                      event.dataTransfer.dropEffect = "move";
                      setDragOver(desk.id);
                    }}
                    onDragLeave={(event) => {
                      if (event.currentTarget.contains(event.relatedTarget as Node | null)) return;
                      setDragOver((current) => (current === desk.id ? null : current));
                    }}
                    onDrop={(event) => {
                      event.preventDefault();
                      setDragOver(null);
                      setDragging(false);
                      assignToDesk(desk.id);
                    }}
                    aria-label={`${desk.label}: ${desk.hint} (${desk.shortcut})`}
                    className={`group relative flex min-h-[130px] flex-col border-2 p-3 text-left transition-all duration-150 disabled:cursor-default disabled:opacity-60 sm:min-h-[190px] ${
                      isHot
                        ? "-translate-y-0.5 border-[#d93829] bg-[#d4a373]/35 shadow-[4px_4px_0_#1e293b]"
                        : "border-[#1e293b] bg-[#fffdf7] shadow-[3px_3px_0_#1e293b] enabled:hover:-translate-y-0.5 enabled:hover:bg-[#d4a373]/20 enabled:active:translate-y-0.5 enabled:active:shadow-none"
                    } ${FOCUS_RING}`}
                  >
                    <div className="flex w-full items-start justify-between gap-2">
                      <span className={`inline-flex h-8 w-8 items-center justify-center border border-[#1e293b]/30 bg-[#f7f3eb] ${deskAccent(desk.id)}`}>
                        <DeskIcon size={17} aria-hidden="true" />
                      </span>
                      <span className="font-mono text-[9px] font-black uppercase tracking-[0.14em] text-[#1e293b]/40">
                        {desk.shortcut}
                      </span>
                    </div>
                    <div className="mt-auto w-full pt-3">
                      <p className="text-[8px] font-black uppercase tracking-[0.18em] text-[#1e293b]/45">
                        {desk.kicker}
                      </p>
                      <p
                        className={`text-base font-black leading-tight sm:text-lg ${deskAccent(desk.id)}`}
                        style={{ fontFamily: HEADLINE_FONT }}
                      >
                        {desk.label}
                      </p>
                      <p className="mt-1 text-[10px] leading-snug text-[#1e293b]/55">{desk.hint}</p>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="mt-2 border border-[#1e293b]/30 bg-[#fffdf7]/75 p-2.5">
              <p className="flex items-center gap-1.5 text-[8px] font-black uppercase tracking-[0.18em] text-[#d93829]">
                <Sparkles size={11} aria-hidden="true" />
                Desk memo
              </p>
              <p className="mt-1 line-clamp-2 text-[11px] leading-snug text-[#1e293b]/60">{lastResult}</p>
            </div>
          </section>
        </div>

        <footer className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#1e293b]/30 pt-2 text-[9px] font-bold uppercase tracking-[0.12em] text-[#1e293b]/40">
          <span>
            {correctCount} accurate · {mistakeCount} killed · best streak ×{bestStreak}
          </span>
          <span className="flex items-center gap-1.5">
            <Trophy size={11} aria-hidden="true" />
            Press ? for the field manual · F fullscreen
          </span>
        </footer>
      </div>

      {phase === "idle" && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center bg-[#1e293b]/60 p-3 backdrop-blur-[3px]">
          <div className="max-h-[94dvh] w-full max-w-xl overflow-y-auto border-2 border-[#1e293b] bg-[#f7f3eb] p-5 shadow-[10px_10px_0_rgba(30,41,59,0.85)] sm:p-8">
            <p className="text-[9px] font-black uppercase tracking-[0.32em] text-[#d93829]">Late city final</p>
            <h2 className="mt-1 text-3xl font-black leading-none sm:text-5xl" style={{ fontFamily: HEADLINE_FONT }}>
              Start the presses
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#1e293b]/70">
              You have <strong>75 seconds</strong> to sort the wire. Send every story to the right desk, build a
              streak, and protect the front page. Three mistakes and the edition falls apart.
            </p>

            <div className="mt-4 grid gap-2">
              {DESKS.map((desk) => {
                const DeskIcon = deskIcon(desk.id);
                return (
                  <div
                    key={desk.id}
                    className="flex items-start gap-3 border border-[#1e293b]/30 bg-[#fffdf7] px-3 py-2"
                  >
                    <span className="mt-0.5 font-mono text-sm font-black text-[#d93829]">{desk.shortcut}</span>
                    <DeskIcon size={16} className={`mt-0.5 shrink-0 ${deskAccent(desk.id)}`} aria-hidden="true" />
                    <div>
                      <p className="text-xs font-black uppercase tracking-[0.12em]">
                        {desk.label} <span className="text-[#1e293b]/40">· {desk.kicker}</span>
                      </p>
                      <p className="text-[11px] leading-snug text-[#1e293b]/60">{desk.hint}</p>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-4 flex items-center justify-between gap-3 border-y border-[#1e293b]/30 py-2">
              <span className="text-[9px] font-black uppercase tracking-[0.18em] text-[#1e293b]/45">
                Best edition
              </span>
              <span className="font-mono text-lg font-black tabular-nums" style={{ fontFamily: MONO_FONT }}>
                {highScore.toLocaleString()}
              </span>
            </div>

            <button
              type="button"
              onClick={startGame}
              className={`mt-4 inline-flex w-full items-center justify-center gap-2 border-2 border-[#1e293b] bg-[#d93829] px-6 py-3 text-sm font-black uppercase tracking-[0.16em] text-[#f7f3eb] shadow-[4px_4px_0_#1e293b] transition-transform hover:-translate-y-0.5 hover:bg-[#c42f22] active:translate-y-0.5 active:shadow-none ${FOCUS_RING}`}
            >
              <Play size={16} aria-hidden="true" />
              Start shift
            </button>
            <p className="mt-3 text-center text-[10px] font-bold uppercase tracking-[0.12em] text-[#1e293b]/40">
              Drag or tap a desk · keys 1 / 2 / 3 · P pauses · F fullscreen
            </p>
          </div>
        </div>
      )}

      {phase === "paused" && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center bg-[#1e293b]/55 p-3 backdrop-blur-[3px]">
          <div className="w-full max-w-md border-2 border-[#1e293b] bg-[#f7f3eb] p-5 text-center shadow-[8px_8px_0_rgba(30,41,59,0.85)] sm:p-7">
            <Pause size={30} className="mx-auto text-[#d93829]" aria-hidden="true" />
            <p className="mt-2 text-[9px] font-black uppercase tracking-[0.3em] text-[#d93829]">Presses on hold</p>
            <h2 className="mt-1 text-3xl font-black" style={{ fontFamily: HEADLINE_FONT }}>
              Shift paused
            </h2>
            <p className="mt-2 text-sm text-[#1e293b]/65">
              The clock is stopped. The wire will wait — briefly.
            </p>
            <button
              type="button"
              onClick={togglePause}
              className={`mt-5 inline-flex w-full items-center justify-center gap-2 border-2 border-[#1e293b] bg-[#2a9d8f] px-5 py-2.5 text-sm font-black uppercase tracking-[0.14em] text-[#f7f3eb] shadow-[3px_3px_0_#1e293b] transition-transform hover:-translate-y-0.5 active:translate-y-0.5 active:shadow-none ${FOCUS_RING}`}
            >
              <Play size={15} aria-hidden="true" />
              Resume shift
            </button>
            <div className="mt-2 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={startGame}
                className={`inline-flex items-center justify-center gap-1.5 border-2 border-[#1e293b] bg-[#fffdf7] px-3 py-2 text-[10px] font-black uppercase tracking-[0.1em] transition-colors hover:bg-[#d4a373]/25 ${FOCUS_RING}`}
              >
                <RotateCcw size={13} aria-hidden="true" />
                Restart
              </button>
              <Link
                href="/game"
                className={`inline-flex items-center justify-center gap-1.5 border-2 border-[#1e293b] bg-[#fffdf7] px-3 py-2 text-[10px] font-black uppercase tracking-[0.1em] transition-colors hover:bg-[#d4a373]/25 ${FOCUS_RING}`}
              >
                <ArrowLeft size={13} aria-hidden="true" />
                Arcade
              </Link>
            </div>
          </div>
        </div>
      )}

      {phase === "over" && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center bg-[#1e293b]/60 p-3 backdrop-blur-[3px]">
          <div className="max-h-[94dvh] w-full max-w-xl overflow-y-auto border-2 border-[#1e293b] bg-[#f7f3eb] p-5 shadow-[10px_10px_0_rgba(30,41,59,0.85)] sm:p-8">
            <p className="text-[9px] font-black uppercase tracking-[0.3em] text-[#d93829]">Edition closed</p>
            <h2 className="mt-1 text-3xl font-black leading-tight sm:text-4xl" style={{ fontFamily: HEADLINE_FONT }}>
              {endReason === "integrity" ? "The front page fell apart" : "Deadline hit the presses"}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#1e293b]/65">
              {endReason === "integrity"
                ? "Three bad calls and the edition lost its nerve. The competition is already printing."
                : "The clock ran out with copy still on the wire. Tomorrow's front page starts now."}
            </p>

            {isNewRecord && (
              <p className="mt-3 inline-flex items-center gap-1.5 border border-[#2a9d8f] bg-[#2a9d8f]/10 px-2.5 py-1 text-[9px] font-black uppercase tracking-[0.18em] text-[#2a9d8f]">
                <Sparkles size={12} aria-hidden="true" />
                New best edition
              </p>
            )}

            <div className="mt-4 grid grid-cols-2 gap-2">
              <div className="border border-[#1e293b]/30 bg-[#fffdf7] p-3">
                <p className="text-[8px] font-black uppercase tracking-[0.16em] text-[#1e293b]/45">Edition score</p>
                <p className="font-mono text-2xl font-black tabular-nums" style={{ fontFamily: MONO_FONT }}>
                  {score.toLocaleString()}
                </p>
              </div>
              <div className="border border-[#1e293b]/30 bg-[#fffdf7] p-3">
                <p className="text-[8px] font-black uppercase tracking-[0.16em] text-[#1e293b]/45">Best edition</p>
                <p className="font-mono text-2xl font-black tabular-nums" style={{ fontFamily: MONO_FONT }}>
                  {displayHighScore.toLocaleString()}
                </p>
              </div>
              <div className="border border-[#1e293b]/30 bg-[#fffdf7] p-3">
                <p className="text-[8px] font-black uppercase tracking-[0.16em] text-[#1e293b]/45">Accuracy</p>
                <p className="font-mono text-2xl font-black tabular-nums" style={{ fontFamily: MONO_FONT }}>
                  {accuracy}%
                </p>
              </div>
              <div className="border border-[#1e293b]/30 bg-[#fffdf7] p-3">
                <p className="text-[8px] font-black uppercase tracking-[0.16em] text-[#1e293b]/45">Best streak</p>
                <p className="font-mono text-2xl font-black tabular-nums" style={{ fontFamily: MONO_FONT }}>
                  ×{bestStreak}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={startGame}
              className={`mt-4 inline-flex w-full items-center justify-center gap-2 border-2 border-[#1e293b] bg-[#d93829] px-6 py-3 text-sm font-black uppercase tracking-[0.16em] text-[#f7f3eb] shadow-[4px_4px_0_#1e293b] transition-transform hover:-translate-y-0.5 hover:bg-[#c42f22] active:translate-y-0.5 active:shadow-none ${FOCUS_RING}`}
            >
              <RotateCcw size={16} aria-hidden="true" />
              Print another edition
            </button>
            <Link
              href="/game"
              className={`mt-2 inline-flex w-full items-center justify-center gap-1.5 border-2 border-[#1e293b] bg-[#fffdf7] px-3 py-2 text-[10px] font-black uppercase tracking-[0.1em] transition-colors hover:bg-[#d4a373]/25 ${FOCUS_RING}`}
            >
              <ArrowLeft size={13} aria-hidden="true" />
              Back to arcade
            </Link>
          </div>
        </div>
      )}
    </main>
  );
}
