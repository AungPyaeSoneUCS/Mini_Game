// file: app/game/ImageSlider/page.tsx

"use client";

import Link from "next/link";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type PointerEvent as ReactPointerEvent,
} from "react";
import {
  ArrowLeft,
  Check,
  Eye,
  EyeOff,
  Hash,
  ImageIcon,
  Maximize2,
  Minimize2,
  RotateCcw,
  Timer,
  Upload,
  X,
} from "lucide-react";

const GRID_SIZE = 3;
const NUM_TILES = GRID_SIZE * GRID_SIZE;
const SOLVED: number[] = [...Array(NUM_TILES - 1).keys()].map((n) => n + 1).concat(0);

type Direction = "up" | "down" | "left" | "right";
type Screen = "setup" | "playing";

/* ------------------------------------------------------------------ */
/* Puzzle helpers                                                      */
/* ------------------------------------------------------------------ */

const getValidMoves = (emptyIndex: number): number[] => {
  if (emptyIndex < 0) return [];
  const moves: number[] = [];
  const row = Math.floor(emptyIndex / GRID_SIZE);
  const col = emptyIndex % GRID_SIZE;

  if (row > 0) moves.push(emptyIndex - GRID_SIZE);
  if (row < GRID_SIZE - 1) moves.push(emptyIndex + GRID_SIZE);
  if (col > 0) moves.push(emptyIndex - 1);
  if (col < GRID_SIZE - 1) moves.push(emptyIndex + 1);

  return moves;
};

const countInversions = (tiles: number[]): number => {
  const sequence = tiles.filter((tile) => tile !== 0);
  let inversions = 0;
  for (let i = 0; i < sequence.length; i += 1) {
    for (let j = i + 1; j < sequence.length; j += 1) {
      if (sequence[i] > sequence[j]) inversions += 1;
    }
  }
  return inversions;
};

// A 3x3 (odd-width) board with the blank in the bottom-right corner is solvable
// exactly when the number of inversions is even.
const isSolvable = (tiles: number[]): boolean => countInversions(tiles) % 2 === 0;

const createShuffledBoard = (): number[] => {
  const board = [...SOLVED];

  for (let attempt = 0; attempt < 60; attempt += 1) {
    for (let i = board.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [board[i], board[j]] = [board[j], board[i]];
    }

    if (!isSolvable(board)) {
      const first = board.findIndex((tile) => tile !== 0);
      const second = board.findIndex((tile, index) => tile !== 0 && index !== first);
      if (first >= 0 && second >= 0) {
        [board[first], board[second]] = [board[second], board[first]];
      }
    }

    if (board.some((tile, index) => tile !== SOLVED[index])) {
      return board;
    }
  }

  // Extremely unlikely fallback: a legal two-tile shuffle of the solved board.
  const fallback = [...SOLVED];
  [fallback[0], fallback[1]] = [fallback[1], fallback[0]];
  return fallback;
};

const formatTime = (ms: number): string => {
  const totalSeconds = Math.floor(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60)
    .toString()
    .padStart(2, "0");
  const seconds = (totalSeconds % 60).toString().padStart(2, "0");
  return `${minutes}:${seconds}`;
};

const squareSvg = (body: string): string =>
  `data:image/svg+xml;charset=utf-8,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600">${body}</svg>`,
  )}`;

interface Preset {
  id: string;
  label: string;
  src: string;
}

const PRESETS: Preset[] = [
  {
    id: "dawn-ridge",
    label: "Dawn Ridge",
    src: squareSvg(`
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#1e1b4b"/>
          <stop offset="0.45" stop-color="#f97362"/>
          <stop offset="1" stop-color="#fcd34d"/>
        </linearGradient>
      </defs>
      <rect width="600" height="600" fill="url(#sky)"/>
      <circle cx="420" cy="190" r="74" fill="#fff7cc"/>
      <circle cx="420" cy="190" r="108" fill="#fff7cc" opacity="0.22"/>
      <path d="M0 430 Q150 330 300 410 T600 395 V600 H0 Z" fill="#7c3f5d"/>
      <path d="M0 495 Q120 425 280 500 T600 465 V600 H0 Z" fill="#42203f"/>
      <path d="M0 555 Q180 505 360 560 T600 545 V600 H0 Z" fill="#221128"/>
    `),
  },
  {
    id: "night-peaks",
    label: "Night Peaks",
    src: squareSvg(`
      <defs>
        <linearGradient id="night" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#020617"/>
          <stop offset="0.6" stop-color="#1e3a8a"/>
          <stop offset="1" stop-color="#312e81"/>
        </linearGradient>
      </defs>
      <rect width="600" height="600" fill="url(#night)"/>
      <circle cx="470" cy="130" r="54" fill="#e2e8f0"/>
      <circle cx="450" cy="115" r="10" fill="#cbd5e1" opacity="0.5"/>
      <circle cx="486" cy="148" r="7" fill="#cbd5e1" opacity="0.4"/>
      <g fill="#f8fafc">
        <circle cx="90" cy="95" r="3"/><circle cx="160" cy="60" r="2.4"/>
        <circle cx="240" cy="130" r="2"/><circle cx="320" cy="70" r="2.8"/>
        <circle cx="380" cy="200" r="2.2"/><circle cx="120" cy="200" r="2.6"/>
        <circle cx="60" cy="260" r="2"/><circle cx="520" cy="250" r="2.4"/>
        <circle cx="300" cy="230" r="1.8"/><circle cx="210" cy="180" r="1.6"/>
      </g>
      <path d="M0 420 L120 290 L230 400 L330 300 L450 420 L540 340 L600 400 V600 H0 Z" fill="#111c44"/>
      <path d="M0 470 L110 370 L220 460 L340 350 L470 470 L560 400 L600 440 V600 H0 Z" fill="#0b1330"/>
      <path d="M0 540 Q150 500 300 545 T600 520 V600 H0 Z" fill="#05091c"/>
    `),
  },
  {
    id: "bauhaus",
    label: "Bauhaus",
    src: squareSvg(`
      <rect width="600" height="600" fill="#f8f1e3"/>
      <circle cx="190" cy="180" r="120" fill="#ef4444"/>
      <rect x="330" y="60" width="210" height="210" rx="12" fill="#1d4ed8"/>
      <path d="M60 340 A150 150 0 0 0 360 340 Z" fill="#f59e0b"/>
      <rect x="60" y="400" width="220" height="140" rx="10" fill="#0f172a"/>
      <path d="M340 560 L470 360 L600 560 Z" fill="#10b981"/>
      <circle cx="470" cy="450" r="46" fill="#f8f1e3"/>
    `),
  },
  {
    id: "ocean-drift",
    label: "Ocean Drift",
    src: squareSvg(`
      <defs>
        <linearGradient id="sea" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#fca5a5"/>
          <stop offset="0.35" stop-color="#fbbf24"/>
          <stop offset="0.62" stop-color="#0891b2"/>
          <stop offset="1" stop-color="#082f49"/>
        </linearGradient>
      </defs>
      <rect width="600" height="600" fill="url(#sea)"/>
      <circle cx="180" cy="170" r="66" fill="#fff7ed"/>
      <circle cx="180" cy="170" r="94" fill="#fff7ed" opacity="0.25"/>
      <path d="M0 340 Q110 300 220 340 T440 340 T660 340 V600 H0 Z" fill="#0e7490" opacity="0.75"/>
      <path d="M0 410 Q130 365 260 410 T520 410 T780 410 V600 H0 Z" fill="#155e75" opacity="0.85"/>
      <path d="M0 490 Q120 445 240 490 T480 490 T720 490 V600 H0 Z" fill="#0c4a6e"/>
      <path d="M0 555 Q150 520 300 555 T600 545 V600 H0 Z" fill="#082f49"/>
      <path d="M260 390 q30 -22 60 0 M320 470 q36 -24 72 0" stroke="#e0f2fe" stroke-width="7" fill="none" stroke-linecap="round" opacity="0.7"/>
    `),
  },
  {
    id: "golden-dunes",
    label: "Golden Dunes",
    src: squareSvg(`
      <defs>
        <linearGradient id="duneSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#fff7ed"/>
          <stop offset="0.55" stop-color="#fcd34d"/>
          <stop offset="1" stop-color="#f59e0b"/>
        </linearGradient>
      </defs>
      <rect width="600" height="600" fill="url(#duneSky)"/>
      <circle cx="420" cy="160" r="58" fill="#fb923c"/>
      <path d="M0 330 Q170 220 340 330 T600 320 V600 H0 Z" fill="#fbbf24"/>
      <path d="M0 400 Q200 290 400 410 T600 400 V600 H0 Z" fill="#f59e0b"/>
      <path d="M0 470 Q170 400 330 480 T600 470 V600 H0 Z" fill="#d97706"/>
      <path d="M0 545 Q210 470 420 550 T600 535 V600 H0 Z" fill="#b45309"/>
      <path d="M120 470 q60 -26 120 0" stroke="#fde68a" stroke-width="6" fill="none" stroke-linecap="round" opacity="0.7"/>
    `),
  },
  {
    id: "forest-mist",
    label: "Forest Mist",
    src: squareSvg(`
      <defs>
        <linearGradient id="forest" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#ecfdf5"/>
          <stop offset="0.55" stop-color="#a7f3d0"/>
          <stop offset="1" stop-color="#065f46"/>
        </linearGradient>
      </defs>
      <rect width="600" height="600" fill="url(#forest)"/>
      <path d="M60 330 L140 140 L220 330 Z" fill="#047857"/>
      <path d="M170 380 L270 170 L370 380 Z" fill="#065f46"/>
      <path d="M330 350 L430 120 L530 350 Z" fill="#064e3b"/>
      <rect x="133" y="330" width="14" height="52" fill="#78350f"/>
      <rect x="263" y="380" width="14" height="46" fill="#78350f"/>
      <rect x="423" y="350" width="14" height="46" fill="#78350f"/>
      <rect y="380" width="600" height="34" fill="#f8fafc" opacity="0.42"/>
      <rect y="440" width="600" height="22" fill="#ecfdf5" opacity="0.32"/>
      <path d="M0 470 Q150 440 300 475 T600 460 V600 H0 Z" fill="#065f46"/>
      <circle cx="110" cy="470" r="4" fill="#d9f99d"/>
      <circle cx="240" cy="500" r="3" fill="#d9f99d"/>
      <circle cx="470" cy="485" r="3.4" fill="#d9f99d"/>
    `),
  },
];

/* ------------------------------------------------------------------ */
/* Component                                                           */
/* ------------------------------------------------------------------ */

export default function ImageSliderPage() {
  const pageRef = useRef<HTMLElement | null>(null);
  const startedAtRef = useRef<number | null>(null);
  const pointerStartRef = useRef<{ x: number; y: number } | null>(null);
  const suppressClickRef = useRef(false);

  const [screen, setScreen] = useState<Screen>("setup");
  const [isLight, setIsLight] = useState(false);
  const [fullscreenSupported, setFullscreenSupported] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const [selection, setSelection] = useState<string>(PRESETS[0].id);
  const [customImage, setCustomImage] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const [activeImage, setActiveImage] = useState<string>(PRESETS[0].src);
  const [board, setBoard] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [solved, setSolved] = useState(false);
  const [preview, setPreview] = useState(false);
  const [showNumbers, setShowNumbers] = useState(true);
  const [elapsedMs, setElapsedMs] = useState(0);
  const [finalMs, setFinalMs] = useState<number | null>(null);
  const [timerOn, setTimerOn] = useState(false);
  const [confirmLeave, setConfirmLeave] = useState(false);

  const chosenImage =
    selection === "custom"
      ? customImage
      : PRESETS.find((preset) => preset.id === selection)?.src ?? PRESETS[0].src;

  /* ---------------------------- theme ---------------------------- */

  useEffect(() => {
    const applyTheme = () => {
      setIsLight(document.documentElement.dataset.theme === "light");
    };
    applyTheme();
    const observer = new MutationObserver(applyTheme);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    window.addEventListener("themechange", applyTheme);
    return () => {
      observer.disconnect();
      window.removeEventListener("themechange", applyTheme);
    };
  }, []);

  /* ------------------------- fullscreen -------------------------- */

  useEffect(() => {
    setFullscreenSupported(Boolean(document.fullscreenEnabled && pageRef.current?.requestFullscreen));

    const syncFullscreen = () => setIsFullscreen(document.fullscreenElement === pageRef.current);
    document.addEventListener("fullscreenchange", syncFullscreen);
    return () => document.removeEventListener("fullscreenchange", syncFullscreen);
  }, []);

  const toggleFullscreen = async () => {
    const element = pageRef.current;
    if (!element) return;
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      } else {
        await element.requestFullscreen();
      }
    } catch {
      // Fullscreen can be rejected by the browser; the page still works normally.
    }
  };

  /* ---------------------------- timer ---------------------------- */

  useEffect(() => {
    if (!timerOn || startedAtRef.current === null) return;
    const id = window.setInterval(() => {
      if (startedAtRef.current !== null) {
        setElapsedMs(Date.now() - startedAtRef.current);
      }
    }, 200);
    return () => window.clearInterval(id);
  }, [timerOn]);

  /* --------------------------- gameplay -------------------------- */

  const makeMove = useCallback(
    (index: number) => {
      if (screen !== "playing" || solved) return;
      const blank = board.indexOf(0);
      if (!getValidMoves(blank).includes(index)) return;

      const next = [...board];
      [next[blank], next[index]] = [next[index], next[blank]];
      setBoard(next);
      setMoves((value) => value + 1);

      if (startedAtRef.current === null) {
        startedAtRef.current = Date.now();
        setTimerOn(true);
      }

      if (next.every((value, position) => value === SOLVED[position])) {
        const finished = startedAtRef.current === null ? 0 : Date.now() - startedAtRef.current;
        setElapsedMs(finished);
        setFinalMs(finished);
        setSolved(true);
        setPreview(false);
        setTimerOn(false);
      }
    },
    [board, screen, solved],
  );

  const slideBlank = useCallback(
    (direction: Direction) => {
      if (screen !== "playing" || solved) return;
      const blank = board.indexOf(0);
      const row = Math.floor(blank / GRID_SIZE);
      const col = blank % GRID_SIZE;

      let target = -1;
      if (direction === "left" && col > 0) target = blank - 1;
      if (direction === "right" && col < GRID_SIZE - 1) target = blank + 1;
      if (direction === "up" && row > 0) target = blank - GRID_SIZE;
      if (direction === "down" && row < GRID_SIZE - 1) target = blank + GRID_SIZE;

      if (target >= 0) makeMove(target);
    },
    [board, makeMove, screen, solved],
  );

  const startGame = useCallback((image: string) => {
    setActiveImage(image);
    setBoard(createShuffledBoard());
    setMoves(0);
    setSolved(false);
    setPreview(false);
    setShowNumbers(true);
    setElapsedMs(0);
    setFinalMs(null);
    setTimerOn(false);
    startedAtRef.current = null;
    setScreen("playing");
    setConfirmLeave(false);
  }, []);

  const reshuffle = useCallback(() => {
    setBoard(createShuffledBoard());
    setMoves(0);
    setSolved(false);
    setPreview(false);
    setElapsedMs(0);
    setFinalMs(null);
    setTimerOn(false);
    startedAtRef.current = null;
  }, []);

  const leaveToPicker = useCallback(() => {
    setTimerOn(false);
    setPreview(false);
    setConfirmLeave(false);
    setScreen("setup");
  }, []);

  const requestBack = useCallback(() => {
    if (screen === "playing" && moves > 0 && !solved) {
      setConfirmLeave(true);
      return;
    }
    leaveToPicker();
  }, [leaveToPicker, moves, screen, solved]);

  /* --------------------------- keyboard -------------------------- */

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable)
      ) {
        return;
      }
      if (event.metaKey || event.ctrlKey || event.altKey) return;

      if (event.key === "Escape") {
        setPreview(false);
        setConfirmLeave(false);
        return;
      }

      if (event.key === "p" || event.key === "P") {
        if (screen === "playing") {
          event.preventDefault();
          setPreview((value) => !value);
        }
        return;
      }

      if (screen !== "playing") return;

      const key = event.key.toLowerCase();
      const direction: Direction | null =
        key === "arrowup" || key === "w"
          ? "up"
          : key === "arrowdown" || key === "s"
            ? "down"
            : key === "arrowleft" || key === "a"
              ? "left"
              : key === "arrowright" || key === "d"
                ? "right"
                : null;

      if (!direction) return;
      event.preventDefault();
      slideBlank(direction);
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [screen, slideBlank]);

  /* ---------------------------- upload --------------------------- */

  const handleUpload = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setUploadError("Please choose an image file (JPG, PNG, GIF, or WebP).");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const image = new window.Image();
      image.onload = () => {
        const side = Math.min(image.naturalWidth, image.naturalHeight);
        if (side < 1) {
          setUploadError("That image could not be loaded.");
          return;
        }
        const size = Math.min(900, side);
        const canvas = document.createElement("canvas");
        canvas.width = size;
        canvas.height = size;
        const context = canvas.getContext("2d");
        if (!context) {
          setUploadError("Your browser could not crop that image.");
          return;
        }
        context.drawImage(
          image,
          (image.naturalWidth - side) / 2,
          (image.naturalHeight - side) / 2,
          side,
          side,
          0,
          0,
          size,
          size,
        );
        try {
          const dataUrl = canvas.toDataURL("image/jpeg", 0.9);
          setCustomImage(dataUrl);
          setSelection("custom");
          setUploadError(null);
        } catch {
          setUploadError("That image could not be prepared. Try a different photo.");
        }
      };
      image.onerror = () => setUploadError("That image could not be loaded.");
      image.src = String(reader.result);
    };
    reader.onerror = () => setUploadError("Could not read that file.");
    reader.readAsDataURL(file);
  };

  const removeCustomImage = () => {
    setCustomImage(null);
    setUploadError(null);
    if (selection === "custom") setSelection(PRESETS[0].id);
  };

  /* --------------------------- pointer --------------------------- */

  const handlePointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    pointerStartRef.current = { x: event.clientX, y: event.clientY };
    suppressClickRef.current = false;
  };

  const handlePointerUp = (event: ReactPointerEvent<HTMLDivElement>) => {
    const start = pointerStartRef.current;
    pointerStartRef.current = null;
    if (!start || screen !== "playing" || solved) return;

    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    if (Math.hypot(dx, dy) < 28) return;

    let direction: Direction | null = null;
    if (Math.abs(dx) > Math.abs(dy)) {
      if (dx > 0) direction = "right";
      else direction = "left";
    } else if (dy > 0) {
      direction = "down";
    } else {
      direction = "up";
    }

    if (!direction) return;
    suppressClickRef.current = true;
    slideBlank(direction);
    window.setTimeout(() => {
      suppressClickRef.current = false;
    }, 0);
  };

  const handleTileClick = (index: number) => {
    if (suppressClickRef.current) {
      suppressClickRef.current = false;
      return;
    }
    makeMove(index);
  };

  /* ---------------------------- styles --------------------------- */

  const shell = isLight ? "bg-[#f8fafc] text-[#0f172a]" : "bg-[#0f172a] text-[#f8fafc]";
  const panel = isLight
    ? "border-[#e2e8f0] bg-white shadow-slate-900/5"
    : "border-[#334155] bg-[#1e293b] shadow-black/30";
  const muted = isLight ? "text-slate-500" : "text-slate-400";
  const label = `text-[10px] font-bold uppercase tracking-[0.18em] ${muted}`;
  const secondaryButton = `inline-flex min-h-11 cursor-pointer touch-manipulation items-center justify-center gap-2 rounded-xl border px-3 text-[11px] font-bold uppercase tracking-widest transition-all active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3b82f6] focus-visible:ring-offset-2 ${
    isLight
      ? "border-[#e2e8f0] bg-white text-slate-600 hover:border-[#3b82f6] hover:text-[#2563eb] focus-visible:ring-offset-[#f8fafc]"
      : "border-[#334155] bg-[#1e293b] text-slate-300 hover:border-[#60a5fa] hover:text-[#93c5fd] focus-visible:ring-offset-[#0f172a]"
  }`;
  const chipBase =
    "inline-flex min-h-10 cursor-pointer touch-manipulation items-center gap-1.5 rounded-lg border px-2.5 text-[10px] font-bold uppercase tracking-wider transition-all active:scale-95";
  const chipIdle = isLight
    ? "border-[#e2e8f0] bg-white text-slate-600 hover:border-slate-300"
    : "border-[#334155] bg-[#1e293b] text-slate-300 hover:border-slate-500";
  const chipActive = isLight
    ? "border-[#3b82f6] bg-[#3b82f6]/10 text-[#1d4ed8]"
    : "border-[#60a5fa] bg-[#60a5fa]/15 text-[#93c5fd]";
  const primaryButton =
    "inline-flex min-h-12 w-full cursor-pointer touch-manipulation items-center justify-center gap-2 rounded-xl bg-[#3b82f6] px-6 text-sm font-bold uppercase tracking-widest text-white shadow-lg shadow-[#3b82f6]/25 transition-all hover:bg-[#2563eb] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-40 disabled:shadow-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3b82f6] focus-visible:ring-offset-2 sm:w-auto";

  const boardReady = screen === "playing" && board.length === NUM_TILES;
  const blankIndex = boardReady ? board.indexOf(0) : -1;
  const movable = boardReady ? getValidMoves(blankIndex) : [];

  /* ---------------------------- render --------------------------- */

  return (
    <main
      ref={pageRef}
      className={`relative w-full overflow-x-hidden font-sans selection:bg-[#3b82f6]/30 ${shell} ${
        isFullscreen ? "h-[100dvh] overflow-y-auto pt-4 sm:pt-5" : "min-h-[100dvh] pt-16 sm:pt-20"
      } px-3 pb-10 sm:px-6`}
    >
      {/* Ambient background */}
      <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden" aria-hidden="true">
        {isLight ? (
          <>
            <div className="absolute -left-24 -top-24 h-72 w-72 rounded-full bg-[#3b82f6]/10 blur-3xl" />
            <div className="absolute -right-24 top-1/3 h-80 w-80 rounded-full bg-[#8b5cf6]/10 blur-3xl" />
            <div className="absolute bottom-0 left-1/3 h-64 w-64 rounded-full bg-[#10b981]/10 blur-3xl" />
          </>
        ) : (
          <>
            <div className="absolute -left-24 -top-24 h-72 w-72 rounded-full bg-[#3b82f6]/15 blur-3xl" />
            <div className="absolute -right-24 top-1/3 h-80 w-80 rounded-full bg-[#8b5cf6]/15 blur-3xl" />
            <div className="absolute bottom-0 left-1/3 h-64 w-64 rounded-full bg-[#10b981]/10 blur-3xl" />
          </>
        )}
      </div>

      <div className="relative z-10 mx-auto flex w-full max-w-6xl flex-col gap-4 sm:gap-5">
        {/* Persistent top utility bar */}
        <header className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
            {screen === "playing" ? (
              <button
                type="button"
                onClick={requestBack}
                aria-label="Back to image selection"
                className={secondaryButton}
              >
                <ArrowLeft size={16} aria-hidden="true" />
                <span className="hidden sm:inline">Back</span>
              </button>
            ) : (
              <Link
                href="/game"
                aria-label="Back to game menu"
                className={secondaryButton}
              >
                <ArrowLeft size={16} aria-hidden="true" />
                <span className="hidden sm:inline">Back</span>
              </Link>
            )}

            <div className="min-w-0">
              <h1 className="truncate text-lg font-extrabold tracking-tight sm:text-2xl">
                Image Slider
              </h1>
              <p className={`truncate text-[10px] font-semibold uppercase tracking-[0.22em] ${muted}`}>
                Tile Slide 3×3 · Image Puzzle
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {screen === "playing" && (
              <button
                type="button"
                onClick={leaveToPicker}
                className={secondaryButton}
              >
                <ImageIcon size={15} aria-hidden="true" />
                <span className="hidden sm:inline">Change image</span>
                <span className="sm:hidden">Image</span>
              </button>
            )}
            {fullscreenSupported && (
              <button
                type="button"
                onClick={toggleFullscreen}
                aria-label={isFullscreen ? "Exit fullscreen" : "Enter fullscreen"}
                title={isFullscreen ? "Exit fullscreen" : "Enter fullscreen"}
                className={`${secondaryButton} w-11 px-0`}
              >
                {isFullscreen ? (
                  <Minimize2 size={17} aria-hidden="true" />
                ) : (
                  <Maximize2 size={17} aria-hidden="true" />
                )}
              </button>
            )}
          </div>
        </header>

        {/* ------------------------- Setup screen ------------------------- */}
        {screen === "setup" && (
          <section className="flex flex-col gap-4 sm:gap-5" aria-label="Choose an image">
            <div className={`rounded-2xl border p-4 shadow-xl sm:p-5 ${panel}`}>
              <div className="mb-3 flex items-end justify-between gap-3">
                <div>
                  <h2 className="text-sm font-bold uppercase tracking-[0.18em]">Choose image</h2>
                  <p className={`mt-1 text-xs ${muted}`}>
                    Pick a preset or upload a photo, then slide the tiles back into place.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-4">
                {PRESETS.map((preset) => {
                  const selected = selection === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => setSelection(preset.id)}
                      aria-pressed={selected}
                      className={`group relative aspect-square cursor-pointer touch-manipulation overflow-hidden rounded-xl border-2 transition-all active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3b82f6] focus-visible:ring-offset-2 ${
                        selected
                          ? "border-[#3b82f6] shadow-lg shadow-[#3b82f6]/25"
                          : isLight
                            ? "border-[#e2e8f0] hover:border-slate-300 focus-visible:ring-offset-[#f8fafc]"
                            : "border-[#334155] hover:border-slate-500 focus-visible:ring-offset-[#0f172a]"
                      }`}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={preset.src}
                        alt={preset.label}
                        draggable={false}
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                      <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent px-2 pb-1.5 pt-6 text-left text-[10px] font-bold text-white">
                        {preset.label}
                      </span>
                      {selected && (
                        <span className="absolute right-1.5 top-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-[#3b82f6] text-white shadow-lg">
                          <Check size={14} aria-hidden="true" />
                        </span>
                      )}
                    </button>
                  );
                })}

                {customImage && (
                  <button
                    type="button"
                    onClick={() => setSelection("custom")}
                    aria-pressed={selection === "custom"}
                    className={`group relative aspect-square cursor-pointer touch-manipulation overflow-hidden rounded-xl border-2 transition-all active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3b82f6] focus-visible:ring-offset-2 ${
                      selection === "custom"
                        ? "border-[#3b82f6] shadow-lg shadow-[#3b82f6]/25"
                        : isLight
                          ? "border-[#e2e8f0] hover:border-slate-300 focus-visible:ring-offset-[#f8fafc]"
                          : "border-[#334155] hover:border-slate-500 focus-visible:ring-offset-[#0f172a]"
                    }`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={customImage}
                      alt="Your uploaded photo"
                      draggable={false}
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                    <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent px-2 pb-1.5 pt-6 text-left text-[10px] font-bold text-white">
                      Your photo
                    </span>
                    {selection === "custom" && (
                      <span className="absolute right-1.5 top-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-[#3b82f6] text-white shadow-lg">
                        <Check size={14} aria-hidden="true" />
                      </span>
                    )}
                  </button>
                )}

                <label
                  htmlFor="image-slider-upload"
                  className={`group relative flex aspect-square cursor-pointer touch-manipulation flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed p-3 text-center transition-all active:scale-[0.98] ${
                    isLight
                      ? "border-[#cbd5e1] bg-[#f1f5f9] text-slate-500 hover:border-[#3b82f6] hover:text-[#2563eb]"
                      : "border-[#475569] bg-[#0f172a]/60 text-slate-400 hover:border-[#60a5fa] hover:text-[#93c5fd]"
                  }`}
                >
                  <Upload size={20} aria-hidden="true" />
                  <span className="text-[10px] font-bold uppercase tracking-widest">
                    {customImage ? "Replace photo" : "Upload photo"}
                  </span>
                  <input
                    id="image-slider-upload"
                    type="file"
                    accept="image/*"
                    className="sr-only"
                    onChange={handleUpload}
                  />
                </label>
              </div>

              {customImage && (
                <button
                  type="button"
                  onClick={removeCustomImage}
                  className={`mt-3 inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest transition-colors ${
                    isLight ? "text-slate-400 hover:text-rose-500" : "text-slate-500 hover:text-rose-400"
                  }`}
                >
                  <X size={13} aria-hidden="true" /> Remove uploaded photo
                </button>
              )}

              {uploadError && (
                <p className="mt-3 rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-xs text-rose-500">
                  {uploadError}
                </p>
              )}
            </div>

            <div className={`flex flex-col gap-3 rounded-2xl border p-4 shadow-xl sm:flex-row sm:items-center sm:justify-between sm:p-5 ${panel}`}>
              <div className="min-w-0">
                <p className="text-xs font-bold uppercase tracking-[0.18em]">
                  {selection === "custom" ? "Your photo" : PRESETS.find((preset) => preset.id === selection)?.label}
                </p>
                <p className={`mt-1 text-xs ${muted}`}>
                  Rebuild the picture by sliding the eight tiles into the empty slot.
                </p>
              </div>
              <button
                type="button"
                disabled={!chosenImage}
                onClick={() => chosenImage && startGame(chosenImage)}
                className={primaryButton}
              >
                Start 3×3 puzzle
              </button>
            </div>
          </section>
        )}

        {/* ------------------------ Playing screen ------------------------ */}
        {boardReady && (
          <section
            className="flex w-full flex-col gap-4 lg:flex-row lg:items-start lg:justify-center lg:gap-6"
            aria-label="Sliding image puzzle"
          >
            <div className="mx-auto flex w-full max-w-[520px] flex-col gap-3">
              {/* HUD strip */}
              <div className={`flex flex-wrap items-center justify-between gap-2 rounded-2xl border px-3 py-2 shadow-lg sm:px-4 ${panel}`}>
                <div className="flex items-center gap-5">
                  <div>
                    <span className={label}>Moves</span>
                    <div className="font-mono text-lg font-bold leading-tight sm:text-xl">{moves}</div>
                  </div>
                  <div>
                    <span className={label}>Time</span>
                    <div className="flex items-center gap-1.5 font-mono text-lg font-bold leading-tight sm:text-xl">
                      <Timer size={15} className={muted} aria-hidden="true" />
                      {formatTime(finalMs ?? elapsedMs)}
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setPreview((value) => !value)}
                    aria-pressed={preview}
                    className={`${chipBase} ${preview ? chipActive : chipIdle}`}
                  >
                    {preview ? <EyeOff size={14} aria-hidden="true" /> : <Eye size={14} aria-hidden="true" />}
                    Preview
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowNumbers((value) => !value)}
                    aria-pressed={showNumbers}
                    className={`${chipBase} ${showNumbers ? chipActive : chipIdle}`}
                  >
                    <Hash size={14} aria-hidden="true" />
                    Numbers
                  </button>
                  <button
                    type="button"
                    onClick={reshuffle}
                    aria-label="Restart and shuffle the puzzle"
                    className={`${chipBase} ${chipIdle}`}
                  >
                    <RotateCcw size={14} aria-hidden="true" />
                    Shuffle
                  </button>
                </div>
              </div>

              {/* Board */}
              <div
                onPointerDown={handlePointerDown}
                onPointerUp={handlePointerUp}
                onPointerCancel={() => {
                  pointerStartRef.current = null;
                }}
                className={`relative mx-auto aspect-square w-full max-w-[520px] touch-none select-none overflow-hidden rounded-2xl border p-1.5 shadow-2xl sm:p-2 ${
                  isLight ? "border-[#e2e8f0] bg-white" : "border-[#334155] bg-[#1e293b]"
                }`}
              >
                {solved ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={activeImage}
                    alt="Completed picture"
                    draggable={false}
                    className="h-full w-full rounded-xl object-cover"
                  />
                ) : (
                  <div
                    className="grid h-full w-full gap-1.5 sm:gap-2"
                    style={{ gridTemplateColumns: `repeat(${GRID_SIZE}, minmax(0, 1fr))` }}
                  >
                    {board.map((tile, index) => {
                      const empty = tile === 0;
                      const canMove = movable.includes(index);

                      if (empty) {
                        return (
                          <div
                            key={`blank-${index}`}
                            aria-hidden="true"
                            className={`aspect-square rounded-lg border-2 border-dashed ${
                              isLight
                                ? "border-[#cbd5e1] bg-[#f1f5f9]"
                                : "border-[#475569] bg-[#0f172a]/60"
                            }`}
                          />
                        );
                      }

                      const row = Math.floor((tile - 1) / GRID_SIZE);
                      const col = (tile - 1) % GRID_SIZE;

                      return (
                        <button
                          key={`tile-${tile}`}
                          type="button"
                          onClick={() => handleTileClick(index)}
                          aria-label={`Slide tile ${tile}`}
                          className={`relative aspect-square overflow-hidden rounded-lg border bg-[#0f172a] bg-cover shadow-inner transition-all duration-150 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3b82f6] focus-visible:ring-offset-2 ${
                            canMove
                              ? "cursor-pointer border-[#10b981]/70 hover:brightness-110 active:scale-[0.97]"
                              : "cursor-default border-black/20"
                          } ${isLight ? "focus-visible:ring-offset-white" : "focus-visible:ring-offset-[#1e293b]"}`}
                          style={{
                            backgroundImage: `url("${activeImage}")`,
                            backgroundSize: "300% 300%",
                            backgroundPosition: `${col * 50}% ${row * 50}%`,
                          }}
                        >
                          {showNumbers && (
                            <span className="absolute left-1 top-1 flex h-5 min-w-5 items-center justify-center rounded bg-black/60 px-1 font-mono text-[10px] font-bold text-white">
                              {tile}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}

                {/* Reference preview overlay */}
                {preview && !solved && (
                  <button
                    type="button"
                    onClick={() => setPreview(false)}
                    aria-label="Hide preview"
                    className="absolute inset-0 z-20 flex flex-col items-stretch overflow-hidden rounded-xl bg-[#0f172a]/70 backdrop-blur-md"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={activeImage}
                      alt="Preview of the completed picture"
                      className="h-full w-full object-cover"
                    />
                    <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 to-transparent px-4 pb-3 pt-10 text-center text-[11px] font-bold uppercase tracking-[0.2em] text-white">
                      Reference preview · tap to hide
                    </span>
                  </button>
                )}

                {/* Victory overlay */}
                {solved && (
                  <div className="absolute inset-0 z-30 flex flex-col items-center justify-center overflow-y-auto bg-[#0f172a]/70 p-4 backdrop-blur-md sm:p-6">
                    <div className="my-auto w-full max-w-[330px] rounded-2xl border border-white/20 bg-slate-900/90 p-5 text-center text-white shadow-2xl sm:p-6">
                      <h2 className="text-2xl font-black uppercase tracking-[0.16em] text-[#34d399] drop-shadow-[0_0_14px_rgba(16,185,129,0.7)] sm:text-3xl">
                        Picture restored
                      </h2>
                      <p className="mt-2 text-sm text-slate-300">
                        Solved in <span className="font-bold text-white">{moves}</span> moves ·{" "}
                        <span className="font-bold text-white">{formatTime(finalMs ?? elapsedMs)}</span>
                      </p>
                      <div className="mt-4 flex flex-col gap-2">
                        <button
                          type="button"
                          onClick={reshuffle}
                          className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-white px-4 text-xs font-bold uppercase tracking-widest text-slate-950 transition-all hover:bg-slate-200 active:scale-[0.98]"
                        >
                          <RotateCcw size={15} aria-hidden="true" /> Play again
                        </button>
                        <button
                          type="button"
                          onClick={leaveToPicker}
                          className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-white/25 px-4 text-xs font-bold uppercase tracking-widest text-white transition-all hover:bg-white/10 active:scale-[0.98]"
                        >
                          <ImageIcon size={15} aria-hidden="true" /> Choose new image
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <p className={`px-1 text-center text-[10px] leading-relaxed ${muted}`}>
                Tap a tile next to the empty slot, swipe the board, or use the arrow keys.
              </p>
            </div>

            {/* Desktop side panel */}
            <aside className={`hidden w-full max-w-[280px] shrink-0 flex-col gap-4 rounded-2xl border p-4 shadow-xl lg:flex ${panel}`}>
              <div>
                <span className={label}>Reference</span>
                <div className={`mt-2 overflow-hidden rounded-xl border ${isLight ? "border-[#e2e8f0]" : "border-[#334155]"}`}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={activeImage} alt="Reference picture" className="aspect-square w-full object-cover" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className={`rounded-xl border px-3 py-2 ${isLight ? "border-[#e2e8f0] bg-[#f8fafc]" : "border-[#334155] bg-[#0f172a]/60"}`}>
                  <span className={label}>Moves</span>
                  <div className="font-mono text-xl font-bold">{moves}</div>
                </div>
                <div className={`rounded-xl border px-3 py-2 ${isLight ? "border-[#e2e8f0] bg-[#f8fafc]" : "border-[#334155] bg-[#0f172a]/60"}`}>
                  <span className={label}>Time</span>
                  <div className="font-mono text-xl font-bold">{formatTime(finalMs ?? elapsedMs)}</div>
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <button
                  type="button"
                  onClick={() => setPreview((value) => !value)}
                  aria-pressed={preview}
                  className={`${secondaryButton} w-full ${preview ? chipActive : ""}`}
                >
                  {preview ? <EyeOff size={15} aria-hidden="true" /> : <Eye size={15} aria-hidden="true" />}
                  {preview ? "Hide preview" : "Peek preview"}
                </button>
                <button type="button" onClick={reshuffle} className={`${secondaryButton} w-full`}>
                  <RotateCcw size={15} aria-hidden="true" /> Shuffle again
                </button>
                <button type="button" onClick={leaveToPicker} className={`${secondaryButton} w-full`}>
                  <ImageIcon size={15} aria-hidden="true" /> Change image
                </button>
              </div>

              <p className={`text-[10px] leading-relaxed ${muted}`}>
                Tip: build the top row first, then the middle row, and finish the last two rows together.
              </p>
            </aside>
          </section>
        )}
      </div>

      {/* Leave confirmation */}
      {confirmLeave && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center overflow-y-auto bg-slate-950/70 p-4 backdrop-blur-sm">
          <div className="my-auto w-full max-w-sm rounded-2xl border border-slate-700 bg-slate-900 p-5 text-center text-white shadow-2xl sm:p-6">
            <h2 className="text-lg font-bold uppercase tracking-widest">Leave this puzzle?</h2>
            <p className="mt-2 text-sm text-slate-300">
              Your current picture and move count will be lost.
            </p>
            <div className="mt-5 flex flex-col gap-2 sm:flex-row">
              <button
                type="button"
                onClick={() => setConfirmLeave(false)}
                className="inline-flex min-h-11 flex-1 items-center justify-center rounded-xl bg-white px-4 text-xs font-bold uppercase tracking-widest text-slate-950 transition-all hover:bg-slate-200 active:scale-[0.98]"
              >
                Keep playing
              </button>
              <button
                type="button"
                onClick={leaveToPicker}
                className="inline-flex min-h-11 flex-1 items-center justify-center rounded-xl border border-white/25 px-4 text-xs font-bold uppercase tracking-widest text-white transition-all hover:bg-white/10 active:scale-[0.98]"
              >
                Leave
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
