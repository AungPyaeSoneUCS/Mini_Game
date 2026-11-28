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
  Keyboard,
  KeyRound,
  Layers,
  Puzzle,
  QrCode,
  Radar,
  Search,
  Sparkles,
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
    description: "Jump, double-jump and air-walk across an accelerating neon grid.",
    category: "Action",
    icon: Activity,
    gradient: "from-emerald-400 to-cyan-400",
    glow: "rgba(16, 185, 129, 0.35)",
  },
  {
    id: "game-2048",
    name: "Neon 2048",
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
    description: "A rapid-fire quiz on React, Next.js, Node and modern web fundamentals.",
    category: "Quiz",
    icon: Zap,
    gradient: "from-cyan-400 to-purple-500",
    glow: "rgba(168, 85, 247, 0.35)",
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
    name: "Neon Match",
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
    name: "Neon Breakout",
    path: "/game/NeonBreakout",
    description: "Shatter firewall bricks with a bright ball and careful angles.",
    category: "Action",
    icon: Grid2X2,
    gradient: "from-cyan-400 to-blue-500",
    glow: "rgba(6, 182, 212, 0.35)",
  },
  {
    id: "neon-outpost",
    name: "Neon Outpost",
    path: "/game/NeonOutpost",
    description: "Gather, defend and survive the swarm in this turn-based base builder.",
    category: "Strategy",
    icon: Radar,
    gradient: "from-fuchsia-500 to-cyan-500",
    glow: "rgba(217, 70, 239, 0.35)",
  },
  {
    id: "neon-pong",
    name: "Neon Pong",
    path: "/game/NeonPong",
    description: "The retro classic, rebuilt for the modern neon arcade.",
    category: "Action",
    icon: Circle,
    gradient: "from-fuchsia-400 to-pink-500",
    glow: "rgba(232, 121, 249, 0.35)",
  },
  {
    id: "neon-snake",
    name: "Neon Snake",
    path: "/game/NeonSnake",
    description: "Classic snake mechanics with cyberpunk visuals and rising speed.",
    category: "Action",
    icon: Worm,
    gradient: "from-green-400 to-emerald-500",
    glow: "rgba(52, 211, 153, 0.35)",
  },
  {
    id: "neon-tic-tac-toe",
    name: "Neon Tic-Tac-Toe",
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
    });
  }, [query, category]);

  const featured = filteredGames.find((game) => game.id === "kite-festival");
  const gridGames = filteredGames.filter((game) => game.id !== "kite-festival");

  return (
    <div className="relative min-h-screen overflow-hidden bg-slate-950 font-sans text-slate-100 selection:bg-cyan-500/30">
      {/* Ambient background */}
      <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#1e293b_1px,transparent_1px),linear-gradient(to_bottom,#1e293b_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_65%_45%_at_50%_30%,#000_60%,transparent_100%)] opacity-20 animate-[pulse_6s_ease-in-out_infinite]" />
        <div className="absolute -left-32 top-10 h-80 w-80 rounded-full bg-cyan-500/20 blur-[100px]" />
        <div className="absolute -right-24 top-1/3 h-96 w-96 rounded-full bg-fuchsia-500/20 blur-[120px]" />
        <div className="absolute bottom-0 left-1/3 h-72 w-72 rounded-full bg-[#e88a9a]/20 blur-[110px]" />
      </div>

      <div className="relative z-10 mx-auto max-w-6xl px-5 pb-16 pt-28 sm:px-6 md:pb-24">
        {/* Hero */}
        <header
          className={`mb-10 transition-all duration-700 sm:mb-14 ${
            mounted ? "translate-y-0 opacity-100" : "translate-y-8 opacity-0"
          }`}
        >
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-cyan-500/30 bg-slate-900/60 px-4 py-1.5 text-[10px] font-bold uppercase tracking-[0.2em] text-cyan-400 backdrop-blur-md sm:text-xs">
            <Sparkles size={13} aria-hidden="true" />
            {GAMES.length} games · one arcade
          </div>

          <h1 className="max-w-3xl text-4xl font-black leading-[1.05] tracking-tight sm:text-5xl md:text-6xl">
            <span className="text-slate-100">Pick your next </span>
            <span className="bg-gradient-to-r from-cyan-400 via-fuchsia-400 to-[#ffb27a] bg-clip-text text-transparent">
              obsession.
            </span>
          </h1>

          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-slate-400 sm:text-base">
            Fast arcade classics, brain-bending puzzles and a whole festival in the sky.
            Search the collection or ask the Game AI Bot for a recommendation.
          </p>

          {/* Search + filters */}
          <div className="mt-8 flex flex-col gap-4">
            <label className="group flex items-center gap-3 rounded-2xl border border-slate-800 bg-slate-900/70 px-4 py-3 shadow-xl shadow-black/20 backdrop-blur-xl transition-all focus-within:border-cyan-500/60 focus-within:shadow-cyan-500/10 sm:max-w-xl">
              <Search size={18} className="shrink-0 text-slate-500 group-focus-within:text-cyan-400" aria-hidden="true" />
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search games, genres or vibes..."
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

            <div className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-1 sm:mx-0 sm:px-0" role="group" aria-label="Filter games by category">
              {CATEGORIES.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setCategory(item)}
                  aria-pressed={category === item}
                  className={`shrink-0 cursor-pointer rounded-full border px-4 py-1.5 text-[11px] font-bold uppercase tracking-widest transition-all active:scale-95 ${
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
        </header>

        {filteredGames.length === 0 && (
          <div className="rounded-3xl border border-slate-800 bg-slate-900/60 p-10 text-center backdrop-blur-xl">
            <Gamepad2 size={28} className="mx-auto mb-3 text-slate-500" aria-hidden="true" />
            <p className="text-sm text-slate-400">No games match that search. Try another keyword or category.</p>
          </div>
        )}

        {/* Featured Kite Festival */}
        {featured && (
          <Link
            href={featured.path}
            className={`group relative mb-8 block overflow-hidden rounded-[28px] border border-[#ffb27a]/30 bg-gradient-to-br from-[#ffb27a]/90 via-[#e88a9a]/85 to-[#b06a9a]/90 p-7 shadow-2xl shadow-[#4a2438]/40 backdrop-blur-xl transition-all duration-500 hover:-translate-y-1 hover:shadow-[0_30px_60px_-20px_rgba(232,138,154,0.55)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ffb27a] focus-visible:ring-offset-2 focus-visible:ring-offset-transparent sm:p-9 ${
              mounted ? "opacity-100" : "opacity-0"
            }`}
          >
            <div className="pointer-events-none absolute inset-0 opacity-40 [background:radial-gradient(circle_at_85%_15%,#fff5e6_0%,transparent_35%),radial-gradient(circle_at_15%_90%,#6a4a8a_0%,transparent_45%)]" />
            <div className="pointer-events-none absolute -right-6 top-4 hidden h-48 w-48 rotate-12 rounded-[38%_62%_45%_55%] border-2 border-white/40 bg-white/10 blur-[1px] transition-transform duration-700 group-hover:rotate-[24deg] sm:block" />
            <div className="pointer-events-none absolute right-24 top-28 hidden h-24 w-24 -rotate-12 rounded-[55%_45%_60%_40%] border-2 border-[#fff0df]/60 bg-[#fff0df]/10 sm:block" />

            <div className="relative z-10 max-w-xl">
              <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/15 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.24em] text-[#4a2438] backdrop-blur-md">
                <Wind size={12} aria-hidden="true" /> Featured festival
              </div>
              <h2 className="font-serif text-3xl font-bold leading-tight text-[#4a2438] sm:text-4xl">
                KITE FESTIVAL
                <span className="block text-xl font-normal italic text-[#6a4a8a] sm:text-2xl">paper winds</span>
              </h2>
              <p className="mt-3 max-w-md text-sm leading-relaxed text-[#4a2438]/80">
                {featured.description}
              </p>
              <span className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#4a2438] px-5 py-2.5 text-xs font-bold uppercase tracking-widest text-[#fff0df] transition-transform duration-300 group-hover:gap-3">
                Fly a kite <ArrowRight size={14} aria-hidden="true" />
              </span>
            </div>
          </Link>
        )}

        {/* Game grid */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {gridGames.map((game, index) => {
            const Icon = game.icon;
            return (
              <Link
                href={game.path}
                key={game.id}
                className={`group relative flex flex-col overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/60 p-6 shadow-lg shadow-black/10 backdrop-blur-xl transition-all duration-500 ease-out hover:-translate-y-1.5 hover:border-slate-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 focus-visible:ring-offset-2 focus-visible:ring-offset-transparent ${
                  mounted ? "translate-y-0 opacity-100" : "translate-y-10 opacity-0"
                }`}
                style={{
                  transitionDelay: `${Math.min(index, 12) * 45}ms`,
                  boxShadow: `0 18px 45px -30px ${game.glow}`,
                }}
              >
                <div
                  className={`pointer-events-none absolute inset-0 bg-gradient-to-br ${game.gradient} opacity-0 transition-opacity duration-500 group-hover:opacity-[0.08]`}
                />

                <div className="relative z-10 mb-5 flex items-start justify-between gap-3">
                  <div className={`flex h-12 w-12 items-center justify-center rounded-xl border border-slate-700/70 bg-slate-950/70 text-slate-200 transition-transform duration-300 group-hover:scale-110 group-hover:border-transparent group-hover:bg-gradient-to-br ${game.gradient} group-hover:text-slate-950`}>
                    <Icon size={22} aria-hidden="true" />
                  </div>
                  <span className="rounded-full border border-slate-700/60 bg-slate-950/40 px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.15em] text-slate-500">
                    {game.category}
                  </span>
                </div>

                <h3 className={`relative z-10 bg-gradient-to-r ${game.gradient} bg-clip-text text-lg font-bold text-transparent`}>
                  {game.name}
                </h3>
                <p className="relative z-10 mt-2 flex-grow text-sm leading-relaxed text-slate-400">
                  {game.description}
                </p>

                <div className="relative z-10 mt-6 flex items-center justify-between border-t border-slate-800/70 pt-4">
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
