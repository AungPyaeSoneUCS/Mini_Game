// file: app/game/page.tsx

"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  Activity,
  ArrowRight,
  Bell,
  Bot,
  Brain,
  Circle,
  FolderGit2,
  Gamepad2,
  Grid2X2,
  Hash,
  ImageIcon,
  Keyboard,
  KeyRound,
  Layers,
  Newspaper,
  Puzzle,
  QrCode,
  Radar,
  Search,
  Sun,
  Swords,
  Trophy,
  Wind,
  Worm,
  Zap,
  type LucideIcon,
} from "lucide-react";

interface GameEntry {
  id: string;
  name: string;
  path: string;
  description: string;
  category: string;
  icon: LucideIcon;
  gradient: string;
  glow: string;
}

const GAMES: GameEntry[] = [
  {
    id: "deadline-desk",
    name: "Deadline Desk — Newsroom Rush",
    path: "/game/DeadlineDesk",
    description:
      "Sort breaking wire stories onto the right desk before the print deadline. Build a streak, protect the front page, and beat your best edition.",
    category: "Simulation",
    icon: Newspaper,
    gradient: "from-[#d93829] via-[#d4a373] to-[#2a9d8f]",
    glow: "rgba(217, 56, 41, 0.35)",
  },
  {
    id: "kite-festival",
    name: "Kite Festival — Paper Winds",
    path: "/game/KiteFestival",
    description:
      "Catch the wind, collect paper lights and dodge storms in a warm physics-driven kite festival.",
    category: "Physics",
    icon: Wind,
    gradient: "from-[#ffb27a] via-[#e88a9a] to-[#b06a9a]",
    glow: "rgba(232, 138, 154, 0.35)",
  },
  {
    id: "endless-runner",
    name: "Endless Runner",
    path: "/game/EndlessRunner",
    description: "Jump, double-jump and air-walk across an accelerating obstacle grid.",
    category: "Action",
    icon: Activity,
    gradient: "from-emerald-400 to-cyan-400",
    glow: "rgba(16, 185, 129, 0.35)",
  },
  {
    id: "game-2048",
    name: "2048",
    path: "/game/Game2048",
    description: "Merge numbered tiles with swipes or arrow keys until 2048 glows.",
    category: "Puzzle",
    icon: Hash,
    gradient: "from-amber-400 to-rose-500",
    glow: "rgba(251, 191, 36, 0.35)",
  },
  {
    id: "simon-says",
    name: "Simon Says",
    path: "/game/SimonSays",
    description: "Repeat an ever-growing sequence of glowing pads before it slips away.",
    category: "Memory",
    icon: Bell,
    gradient: "from-emerald-400 via-cyan-400 to-fuchsia-500",
    glow: "rgba(52, 211, 153, 0.35)",
  },
  {
    id: "full-stack-flash",
    name: "Full-Stack Flash",
    path: "/game/FullStackFlash",
    description: "No-timer coding quiz with 10 categories, 450 questions each, random rounds, and easy/normal/hard modes.",
    category: "Quiz",
    icon: Zap,
    gradient: "from-cyan-400 to-purple-500",
    glow: "rgba(168, 85, 247, 0.35)",
  },
  {
    id: "image-slider",
    name: "Image Slider",
    path: "/game/ImageSlider",
    description: "Rebuild a chosen picture by sliding its eight tiles into the empty slot.",
    category: "Puzzle",
    icon: ImageIcon,
    gradient: "from-sky-400 via-blue-500 to-violet-500",
    glow: "rgba(56, 189, 248, 0.35)",
  },
  {
    id: "guess-puzzle",
    name: "Life Hacker",
    path: "/game/GuessPuzzle",
    description: "Decode 100 timed word puzzles based on everyday life challenges.",
    category: "Puzzle",
    icon: KeyRound,
    gradient: "from-rose-400 to-orange-400",
    glow: "rgba(244, 63, 94, 0.35)",
  },
  {
    id: "memory-match",
    name: "Memory Match",
    path: "/game/MemoryMatch",
    description: "Flip glowing cards and synchronize every matching data module.",
    category: "Memory",
    icon: Brain,
    gradient: "from-violet-400 to-fuchsia-400",
    glow: "rgba(167, 139, 250, 0.35)",
  },
  {
    id: "myanmar-typing",
    name: "Myanmar Typing",
    path: "/game/MyanmarTyping",
    description: "Build Myanmar Unicode speed and accuracy with timed sentences.",
    category: "Typing",
    icon: Keyboard,
    gradient: "from-amber-400 to-yellow-500",
    glow: "rgba(251, 191, 36, 0.35)",
  },
  {
    id: "neon-breakout",
    name: "Breakout",
    path: "/game/NeonBreakout",
    description: "Shatter neon brick walls across 150 levels with power-ups, lives, and fullscreen play.",
    category: "Action",
    icon: Grid2X2,
    gradient: "from-cyan-400 to-blue-500",
    glow: "rgba(6, 182, 212, 0.35)",
  },
  {
    id: "neon-outpost",
    name: "Outpost",
    path: "/game/NeonOutpost",
    description: "Gather, defend and survive the swarm in this turn-based base builder.",
    category: "Strategy",
    icon: Radar,
    gradient: "from-fuchsia-500 to-cyan-500",
    glow: "rgba(217, 70, 239, 0.35)",
  },
  {
    id: "neon-pong",
    name: "Pong",
    path: "/game/NeonPong",
    description: "The retro classic, rebuilt for the modern arcade.",
    category: "Action",
    icon: Circle,
    gradient: "from-fuchsia-400 to-pink-500",
    glow: "rgba(232, 121, 249, 0.35)",
  },
  {
    id: "neon-snake",
    name: "Snake",
    path: "/game/NeonSnake",
    description: "Classic snake mechanics with cyberpunk visuals and rising speed.",
    category: "Action",
    icon: Worm,
    gradient: "from-green-400 to-emerald-500",
    glow: "rgba(52, 211, 153, 0.35)",
  },
  {
    id: "neon-tic-tac-toe",
    name: "Tic-Tac-Toe",
    path: "/game/NeonTicTacToe",
    description: "Outsmart a clever opponent or challenge a friend on a glowing grid.",
    category: "Strategy",
    icon: Swords,
    gradient: "from-cyan-400 to-pink-500",
    glow: "rgba(236, 72, 153, 0.35)",
  },
  {
    id: "sliding-tile",
    name: "Sliding Puzzle",
    path: "/game/SlidingTilePuzzle",
    description: "Slide numbered tiles back into perfect order with the fewest moves.",
    category: "Puzzle",
    icon: Puzzle,
    gradient: "from-blue-400 to-indigo-500",
    glow: "rgba(99, 102, 241, 0.35)",
  },
  {
    id: "sunny-scoop",
    name: "Sunny Scoop",
    path: "/game/SunnyScoop",
    description:
      "A cheerful kids' newsroom: hear picture stories with Pip the Owl, stamp real news or Silly Fox tricks, then print with confetti.",
    category: "Kids",
    icon: Sun,
    gradient: "from-[#ffd166] via-[#ff9f1c] to-[#ff6b6b]",
    glow: "rgba(255, 159, 28, 0.4)",
  },
  {
    id: "sys-breach",
    name: "Sys Breach",
    path: "/game/SysBreach",
    description: "A deckbuilding roguelike where every algorithm cracks another layer of ICE.",
    category: "Strategy",
    icon: Layers,
    gradient: "from-red-400 to-rose-600",
    glow: "rgba(225, 29, 72, 0.35)",
  },
  {
    id: "game-ai-bot",
    name: "Game AI Bot",
    path: "/game/AIChat",
    description: "Ask about any game here — rules, controls, tips and recommendations.",
    category: "Tools",
    icon: Bot,
    gradient: "from-cyan-400 to-emerald-400",
    glow: "rgba(16, 185, 129, 0.35)",
  },
  {
    id: "qr-generator",
    name: "QR Generator",
    path: "/game/QR",
    description: "Turn links or text into a styled, downloadable QR code.",
    category: "Tools",
    icon: QrCode,
    gradient: "from-rose-400 to-fuchsia-500",
    glow: "rgba(244, 63, 94, 0.35)",
  },
];

const CATEGORIES = ["All", ...Array.from(new Set(GAMES.map((game) => game.category)))];

export default function GameMenu() {
  const [mounted, setMounted] = useState(false);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");

  useEffect(() => {
    setMounted(true);
  }, []);

  const filteredGames = useMemo(() => {
    const term = query.trim().toLowerCase();
    return GAMES.filter((game) => {
      const matchesCategory = category === "All" || game.category === category;
      const matchesTerm =
        !term ||
        game.name.toLowerCase().includes(term) ||
        game.description.toLowerCase().includes(term) ||
        game.category.toLowerCase().includes(term);
      return matchesCategory && matchesTerm;
    }).sort((left, right) => left.name.localeCompare(right.name));
  }, [query, category]);

  return (
    <div className="relative min-h-screen overflow-hidden bg-slate-950 font-sans text-slate-100 selection:bg-cyan-500/30">
      {/* Ambient background */}
      <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#1e293b_1px,transparent_1px),linear-gradient(to_bottom,#1e293b_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_65%_45%_at_50%_30%,#000_60%,transparent_100%)] opacity-20 animate-[pulse_6s_ease-in-out_infinite]" />
        <div className="absolute -left-32 top-10 h-80 w-80 rounded-full bg-cyan-500/20 blur-[100px]" />
        <div className="absolute -right-24 top-1/3 h-96 w-96 rounded-full bg-fuchsia-500/20 blur-[120px]" />
        <div className="absolute bottom-0 left-1/3 h-72 w-72 rounded-full bg-[#e88a9a]/20 blur-[110px]" />
      </div>

      <div className="relative z-10 mx-auto max-w-6xl px-4 pb-28 pt-20 sm:px-6 sm:pt-24 md:pb-24">
        <h1 className="sr-only">Game menu</h1>

        {/* Compact controls */}
        <div
          className={`mb-7 flex flex-col gap-3 transition-all duration-700 sm:mb-9 sm:gap-4 ${
            mounted ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0"
          }`}
        >
          <label className="group flex touch-manipulation items-center gap-3 rounded-2xl border border-slate-800 bg-slate-900/70 px-4 py-3 shadow-xl shadow-black/20 backdrop-blur-xl transition-all focus-within:border-cyan-500/60 focus-within:shadow-cyan-500/10">
            <Search size={18} className="shrink-0 text-slate-500 group-focus-within:text-cyan-400" aria-hidden="true" />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search games..."
              aria-label="Search games"
              className="w-full bg-transparent text-sm text-slate-100 outline-none placeholder:text-slate-500"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="Clear search"
                className="cursor-pointer rounded-full px-2 py-0.5 text-xs text-slate-500 transition-colors hover:text-slate-200"
              >
                Clear
              </button>
            )}
          </label>

          <div className="-mx-4 flex snap-x gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0" role="group" aria-label="Filter games by category">
            {CATEGORIES.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setCategory(item)}
                aria-pressed={category === item}
                className={`shrink-0 snap-start cursor-pointer touch-manipulation rounded-full border px-4 py-2 text-[10px] font-bold uppercase tracking-widest transition-all active:scale-95 sm:text-[11px] ${
                  category === item
                    ? "border-cyan-400/60 bg-cyan-500/15 text-cyan-300 shadow-[0_0_18px_rgba(6,182,212,0.2)]"
                    : "border-slate-800 bg-slate-900/50 text-slate-500 hover:border-slate-600 hover:text-slate-200"
                }`}
              >
                {item}
              </button>
            ))}
          </div>
        </div>

        {filteredGames.length === 0 && (
          <div className="rounded-3xl border border-slate-800 bg-slate-900/60 p-10 text-center backdrop-blur-xl">
            <Gamepad2 size={28} className="mx-auto mb-3 text-slate-500" aria-hidden="true" />
            <p className="text-sm text-slate-400">No games match that search. Try another keyword or category.</p>
          </div>
        )}

        {/* Uniform game grid */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
          {filteredGames.map((game, index) => {
            const Icon = game.icon;
            return (
              <Link
                href={game.path}
                key={game.id}
                className={`group relative flex h-[280px] touch-manipulation flex-col overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/60 p-5 shadow-lg shadow-black/10 backdrop-blur-xl transition-all duration-500 ease-out hover:-translate-y-1.5 hover:border-slate-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 focus-visible:ring-offset-2 focus-visible:ring-offset-transparent sm:p-6 ${
                  mounted ? "translate-y-0 opacity-100" : "translate-y-10 opacity-0"
                }`}
                style={{
                  transitionDelay: `${Math.min(index, 12) * 40}ms`,
                  boxShadow: `0 18px 45px -30px ${game.glow}`,
                }}
              >
                <div
                  className={`pointer-events-none absolute inset-0 bg-gradient-to-br ${game.gradient} opacity-0 transition-opacity duration-500 group-hover:opacity-[0.08]`}
                />

                <div className="relative z-10 mb-4 flex items-start justify-between gap-3">
                  <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-slate-700/70 bg-slate-950/70 text-slate-200 transition-transform duration-300 group-hover:scale-110 group-hover:border-transparent group-hover:bg-gradient-to-br ${game.gradient} group-hover:text-slate-950`}>
                    <Icon size={20} aria-hidden="true" />
                  </div>
                  <span className="rounded-full border border-slate-700/60 bg-slate-950/40 px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.15em] text-slate-500">
                    {game.category}
                  </span>
                </div>

                <h2 className={`relative z-10 min-h-[3rem] bg-gradient-to-r ${game.gradient} bg-clip-text text-base font-bold leading-tight text-transparent sm:text-lg`}>
                  {game.name}
                </h2>
                <p className="relative z-10 mt-1 line-clamp-3 text-sm leading-relaxed text-slate-400">
                  {game.description}
                </p>

                <div className="relative z-10 mt-auto flex items-center justify-between border-t border-slate-800/70 pt-4">
                  <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-slate-500 transition-colors group-hover:text-slate-300">
                    Launch
                  </span>
                  <ArrowRight
                    size={17}
                    className="text-slate-600 transition-all duration-300 group-hover:translate-x-1 group-hover:text-slate-100"
                    aria-hidden="true"
                  />
                </div>
              </Link>
            );
          })}
        </div>

        {/* Footer */}
        <footer
          className={`mt-20 flex flex-col items-center gap-7 border-t border-slate-800/60 pt-10 text-center transition-opacity duration-1000 ${
            mounted ? "opacity-100" : "opacity-0"
          }`}
        >
          <div className="flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/game/AIChat"
              className="inline-flex items-center gap-2 rounded-full border border-cyan-500/30 bg-cyan-950/20 px-5 py-2 text-[10px] font-bold uppercase tracking-widest text-cyan-500/90 transition-all hover:border-cyan-400 hover:bg-cyan-950/40 hover:text-cyan-300 hover:shadow-[0_0_18px_rgba(6,182,212,0.25)] active:scale-95 sm:text-xs"
            >
              <Bot size={14} aria-hidden="true" /> Game AI Bot
            </Link>
            <Link
              href="/game/QR"
              className="inline-flex items-center gap-2 rounded-full border border-rose-500/30 bg-rose-950/20 px-5 py-2 text-[10px] font-bold uppercase tracking-widest text-rose-500/90 transition-all hover:border-rose-400 hover:bg-rose-950/40 hover:text-rose-300 hover:shadow-[0_0_18px_rgba(244,63,94,0.25)] active:scale-95 sm:text-xs"
            >
              <QrCode size={14} aria-hidden="true" /> QR Generator
            </Link>
            <Link
              href="https://github.com/AungPyaeSoneUCS"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-amber-500/30 bg-amber-950/20 px-5 py-2 text-[10px] font-bold uppercase tracking-widest text-amber-500/90 transition-all hover:border-amber-400 hover:bg-amber-950/40 hover:text-amber-300 hover:shadow-[0_0_18px_rgba(245,158,11,0.25)] active:scale-95 sm:text-xs"
            >
              <FolderGit2 size={14} aria-hidden="true" /> Owner
            </Link>
          </div>

          <div className="flex items-center gap-2 text-[11px] font-mono uppercase tracking-[0.2em] text-slate-600">
            <Trophy size={12} aria-hidden="true" />
            <Link
              href="https://github.com/AungPyaeSoneUCS"
              target="_blank"
              rel="noopener noreferrer"
              className="transition-colors hover:text-[#ffb27a]"
            >
              © {new Date().getFullYear()} AungPyaeSoneUCS
            </Link>
          </div>
        </footer>
      </div>
    </div>
  );
}
