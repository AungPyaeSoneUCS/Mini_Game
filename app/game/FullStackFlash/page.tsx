// file: app/game/FullStackFlash/page.tsx

"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  Moon,
  RotateCcw,
  Sparkles,
  Star,
  Sun,
  Trophy,
  XCircle,
} from "lucide-react";
import {
  DIFFICULTY_CONFIG,
  FLASH_CATEGORIES,
  pickQuestions,
  type FlashCategory,
  type FlashDifficulty,
  type FlashQuestion,
} from "@/lib/fullstack-flash-bank";

type GameState = "menu" | "playing" | "result";
type ThemeId = "space" | "ocean" | "candy" | "forest";

interface ThemeDef {
  id: ThemeId;
  label: string;
  icon: string;
  dark: { bg: string; panel: string; panelAlt: string; border: string; text: string; muted: string; accent: string; accentSoft: string; good: string; bad: string };
  light: { bg: string; panel: string; panelAlt: string; border: string; text: string; muted: string; accent: string; accentSoft: string; good: string; bad: string };
}

const THEMES: ThemeDef[] = [
  {
    id: "space",
    label: "Space",
    icon: "🚀",
    dark: { bg: "#0b1020", panel: "#151c33", panelAlt: "#1b2442", border: "#2d3a60", text: "#eef2ff", muted: "#9aa8ca", accent: "#818cf8", accentSoft: "rgba(129,140,248,0.16)", good: "#34d399", bad: "#fb7185" },
    light: { bg: "#f5f7ff", panel: "#ffffff", panelAlt: "#eef2ff", border: "#c7d2fe", text: "#1e1b4b", muted: "#6366a1", accent: "#6366f1", accentSoft: "rgba(99,102,241,0.12)", good: "#059669", bad: "#e11d48" },
  },
  {
    id: "ocean",
    label: "Ocean",
    icon: "🌊",
    dark: { bg: "#071926", panel: "#0f2433", panelAlt: "#153247", border: "#24506f", text: "#ecfeff", muted: "#8ec5d6", accent: "#22d3ee", accentSoft: "rgba(34,211,238,0.16)", good: "#34d399", bad: "#fb7185" },
    light: { bg: "#effcff", panel: "#ffffff", panelAlt: "#dff7fb", border: "#a5f3fc", text: "#164e63", muted: "#0e7490", accent: "#0891b2", accentSoft: "rgba(8,145,178,0.12)", good: "#059669", bad: "#e11d48" },
  },
  {
    id: "candy",
    label: "Candy",
    icon: "🍬",
    dark: { bg: "#201022", panel: "#321a35", panelAlt: "#402245", border: "#6d3d75", text: "#fff7fb", muted: "#e0b8d8", accent: "#f472b6", accentSoft: "rgba(244,114,182,0.16)", good: "#34d399", bad: "#fda4af" },
    light: { bg: "#fff7fb", panel: "#ffffff", panelAlt: "#ffe8f3", border: "#fbcfe8", text: "#831843", muted: "#be185d", accent: "#db2777", accentSoft: "rgba(219,39,119,0.1)", good: "#059669", bad: "#e11d48" },
  },
  {
    id: "forest",
    label: "Forest",
    icon: "🌲",
    dark: { bg: "#0f1a14", panel: "#182a20", panelAlt: "#203828", border: "#355f42", text: "#f0fdf4", muted: "#9ec7a9", accent: "#4ade80", accentSoft: "rgba(74,222,128,0.16)", good: "#86efac", bad: "#fb7185" },
    light: { bg: "#f3fbf5", panel: "#ffffff", panelAlt: "#e7f7eb", border: "#bbf7d0", text: "#14532d", muted: "#15803d", accent: "#16a34a", accentSoft: "rgba(22,163,74,0.1)", good: "#059669", bad: "#e11d48" },
  },
];

const STORAGE_KEY = "fullstack-flash-settings-v2";

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export default function FullStackFlash() {
  const [gameState, setGameState] = useState<GameState>("menu");
  const [category, setCategory] = useState<FlashCategory>("web-foundation");
  const [difficulty, setDifficulty] = useState<FlashDifficulty>("easy");
  const [themeId, setThemeId] = useState<ThemeId>("space");
  const [night, setNight] = useState(true);
  const [questions, setQuestions] = useState<FlashQuestion[]>([]);
  const [index, setIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [answers, setAnswers] = useState<boolean[]>([]);
  const [lastPoints, setLastPoints] = useState<number | null>(null);
  const [hydrated, setHydrated] = useState(false);
  const nextTimer = useRef<number | null>(null);

  const theme = useMemo(() => THEMES.find((t) => t.id === themeId) ?? THEMES[0], [themeId]);
  const c = night ? theme.dark : theme.light;
  const diff = DIFFICULTY_CONFIG[difficulty];
  const catInfo = FLASH_CATEGORIES.find((x) => x.id === category) ?? FLASH_CATEGORIES[0];
  const current = questions[index];

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<{ category: FlashCategory; difficulty: FlashDifficulty; themeId: ThemeId; night: boolean }>;
        if (parsed.category && FLASH_CATEGORIES.some((x) => x.id === parsed.category)) setCategory(parsed.category);
        if (parsed.difficulty && DIFFICULTY_CONFIG[parsed.difficulty]) setDifficulty(parsed.difficulty);
        if (parsed.themeId && THEMES.some((x) => x.id === parsed.themeId)) setThemeId(parsed.themeId);
        if (typeof parsed.night === "boolean") setNight(parsed.night);
      }
    } catch {}
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ category, difficulty, themeId, night }));
    } catch {}
  }, [category, difficulty, themeId, night, hydrated]);

  useEffect(() => () => { if (nextTimer.current) window.clearTimeout(nextTimer.current); }, []);

  const startGame = useCallback(() => {
    const picked = pickQuestions(category, difficulty, diff.questions);
    setQuestions(picked);
    setIndex(0);
    setScore(0);
    setSelected(null);
    setRevealed(false);
    setAnswers([]);
    setLastPoints(null);
    setGameState("playing");
  }, [category, difficulty, diff.questions]);

  const handleAnswer = (optionIndex: number) => {
    if (revealed || !current) return;
    setSelected(optionIndex);
    setRevealed(true);
    const correct = optionIndex === current.correct;
    const pts = correct ? diff.points : 0;
    if (correct) setScore((s) => s + pts);
    setLastPoints(pts);
    setAnswers((a) => [...a, correct]);
  };

  const nextQuestion = () => {
    if (index + 1 >= questions.length) {
      setGameState("result");
      return;
    }
    setIndex((i) => i + 1);
    setSelected(null);
    setRevealed(false);
    setLastPoints(null);
  };

  const totalPossible = questions.length * diff.points;
  const correctCount = answers.filter(Boolean).length;
  const accuracy = questions.length ? Math.round((correctCount / questions.length) * 100) : 0;

  const resultMessage = useMemo(() => {
    if (accuracy === 100) return "Perfect! You're a code superstar!";
    if (accuracy >= 80) return "Amazing work! You really know your stuff!";
    if (accuracy >= 60) return "Great job! Keep practicing and you'll master it!";
    if (accuracy >= 40) return "Nice effort! A little more practice will help a lot!";
    return "Good try! Every question helps you learn something new!";
  }, [accuracy]);

  const shellStyle = { background: c.bg, color: c.text };
  const panelStyle = { background: c.panel, borderColor: c.border };
  const softPanelStyle = { background: c.panelAlt, borderColor: c.border };

  return (
    <div className="min-h-[100dvh] w-full px-3 py-4 sm:px-4 sm:py-6 transition-colors duration-300" style={shellStyle}>
      <div className="mx-auto max-w-5xl">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/game"
            className="inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-sm font-semibold transition hover:opacity-90 focus-visible:outline-none focus-visible:ring-2"
            style={{ borderColor: c.border, background: c.panel, color: c.text }}
          >
            <ArrowLeft size={16} /> Back to Games
          </Link>
          <div className="flex items-center gap-2">
            <div className="flex rounded-xl border p-1" style={panelStyle}>
              {THEMES.map((t) => (
                <button
                  key={t.id}
                  onClick={() => setThemeId(t.id)}
                  className="rounded-lg px-2.5 py-1.5 text-sm transition focus-visible:outline-none focus-visible:ring-2"
                  style={{ background: t.id === themeId ? c.accentSoft : "transparent", color: t.id === themeId ? c.accent : c.muted }}
                  title={t.label}
                  aria-label={`${t.label} theme`}
                  aria-pressed={t.id === themeId}
                >
                  <span className="mr-1">{t.icon}</span><span className="hidden sm:inline">{t.label}</span>
                </button>
              ))}
            </div>
            <button
              onClick={() => setNight((n) => !n)}
              className="inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-sm font-semibold transition hover:opacity-90 focus-visible:outline-none focus-visible:ring-2"
              style={panelStyle}
              aria-label={night ? "Switch to day mode" : "Switch to night mode"}
            >
              {night ? <Sun size={16} /> : <Moon size={16} />}
              <span className="hidden sm:inline">{night ? "Day" : "Night"}</span>
            </button>
          </div>
        </div>

        <header className="mb-4 rounded-2xl border px-4 py-3 sm:px-5 sm:py-4" style={panelStyle}>
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg" style={{ background: c.accentSoft, color: c.accent }}>
                  <Sparkles size={16} />
                </span>
                <div>
                  <h1 className="text-xl sm:text-2xl font-black tracking-tight leading-tight" style={{ color: c.text }}>
                    Full-Stack Flash
                  </h1>
                  <p className="text-xs sm:text-sm" style={{ color: c.muted }}>
                    Pick a category, answer random questions, and score points — no timer.
                  </p>
                </div>
              </div>
            </div>
            <div className="flex flex-wrap gap-1.5 text-[11px] font-semibold">
              <span className="rounded-full px-2.5 py-1" style={{ background: c.accentSoft, color: c.accent }}>10 categories</span>
              <span className="rounded-full px-2.5 py-1" style={{ background: c.panelAlt, color: c.muted, border: `1px solid ${c.border}` }}>450 Qs each</span>
              <span className="rounded-full px-2.5 py-1" style={{ background: c.panelAlt, color: c.muted, border: `1px solid ${c.border}` }}>Ages 10–16</span>
            </div>
          </div>
        </header>

        {gameState === "menu" && (
          <div className="grid gap-4 lg:grid-cols-[1.3fr_1fr]">
            <section className="rounded-3xl border p-4 sm:p-6" style={panelStyle}>
              <h2 className="text-lg font-bold flex items-center gap-2"><BookOpen size={18} style={{ color: c.accent }} /> Choose a category</h2>
              <p className="text-sm mt-1 mb-4" style={{ color: c.muted }}>Each category has up to 450 questions. Questions are shown randomly.</p>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {FLASH_CATEGORIES.map((cat) => {
                  const active = cat.id === category;
                  return (
                    <button
                      key={cat.id}
                      onClick={() => setCategory(cat.id)}
                      className="rounded-2xl border p-3 text-left transition hover:scale-[1.01] focus-visible:outline-none focus-visible:ring-2"
                      style={{
                        borderColor: active ? cat.color : c.border,
                        background: active ? c.accentSoft : c.panelAlt,
                        boxShadow: active ? `inset 0 0 0 1px ${cat.color}` : "none",
                      }}
                      aria-pressed={active}
                    >
                      <div className="text-2xl mb-1">{cat.icon}</div>
                      <div className="font-bold text-sm leading-tight" style={{ color: c.text }}>{cat.label}</div>
                      <div className="text-[11px] mt-1" style={{ color: c.muted }}>450 questions</div>
                    </button>
                  );
                })}
              </div>
            </section>

            <section className="rounded-3xl border p-4 sm:p-6 flex flex-col" style={panelStyle}>
              <h2 className="text-lg font-bold flex items-center gap-2"><Trophy size={18} style={{ color: c.accent }} /> Game mode</h2>
              <p className="text-sm mt-1 mb-4" style={{ color: c.muted }}>No timer. Score points for every correct answer.</p>
              <div className="space-y-2.5 mb-5">
                {(Object.keys(DIFFICULTY_CONFIG) as FlashDifficulty[]).map((d) => {
                  const cfg = DIFFICULTY_CONFIG[d];
                  const active = d === difficulty;
                  return (
                    <button
                      key={d}
                      onClick={() => setDifficulty(d)}
                      className="w-full rounded-2xl border p-3 text-left transition focus-visible:outline-none focus-visible:ring-2"
                      style={{ borderColor: active ? c.accent : c.border, background: active ? c.accentSoft : c.panelAlt }}
                      aria-pressed={active}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold">{cfg.label}</span>
                        <span className="text-xs font-semibold px-2 py-0.5 rounded-full" style={{ background: active ? c.accent : c.border, color: active ? (night ? "#0b1020" : "#fff") : c.muted }}>
                          {cfg.questions} Qs
                        </span>
                      </div>
                      <div className="text-xs mt-1" style={{ color: c.muted }}>{cfg.description} • {cfg.points} pts per correct answer</div>
                    </button>
                  );
                })}
              </div>

              <div className="rounded-2xl border p-4 mb-5" style={softPanelStyle}>
                <div className="text-sm font-semibold" style={{ color: c.muted }}>Ready to play</div>
                <div className="mt-1 font-bold text-lg" style={{ color: c.text }}>{catInfo.icon} {catInfo.label}</div>
                <div className="text-sm" style={{ color: c.muted }}>{diff.label} • {diff.questions} random questions • {diff.points} pts each</div>
              </div>

              <button
                onClick={startGame}
                className="mt-auto w-full rounded-2xl px-5 py-4 text-base font-black text-white transition hover:brightness-110 active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2"
                style={{ background: `linear-gradient(135deg, ${c.accent}, ${theme.id === "candy" ? "#a855f7" : theme.id === "ocean" ? "#3b82f6" : theme.id === "forest" ? "#22c55e" : "#6366f1"})` }}
              >
                Start Quiz <ChevronRight className="inline-block ml-1" size={18} />
              </button>
            </section>
          </div>
        )}

        {gameState === "playing" && current && (
          <div className="grid gap-4 lg:grid-cols-[1fr_280px]">
            <section className="rounded-3xl border p-4 sm:p-6" style={panelStyle}>
              <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                <div className="flex items-center gap-2">
                  <span className="rounded-full px-3 py-1 text-xs font-bold" style={{ background: c.accentSoft, color: c.accent }}>
                    {catInfo.icon} {catInfo.label}
                  </span>
                  <span className="rounded-full px-3 py-1 text-xs font-bold" style={{ background: c.panelAlt, color: c.muted, border: `1px solid ${c.border}` }}>
                    {diff.label}
                  </span>
                </div>
                <div className="text-sm font-bold" style={{ color: c.muted }}>
                  Question {index + 1} / {questions.length}
                </div>
              </div>

              <div className="w-full h-2.5 rounded-full mb-5 overflow-hidden" style={{ background: c.panelAlt }}>
                <div className="h-full rounded-full transition-all duration-500" style={{ width: `${((index + (revealed ? 1 : 0)) / questions.length) * 100}%`, background: c.accent }} />
              </div>

              <h2 className="text-xl sm:text-2xl font-bold leading-snug mb-5">{current.question}</h2>

              <div className="grid gap-2.5">
                {current.options.map((option, i) => {
                  const isCorrect = i === current.correct;
                  const isSelected = i === selected;
                  let bg = c.panelAlt;
                  let border = c.border;
                  const text = c.text;
                  if (revealed && isCorrect) { bg = night ? "rgba(52,211,153,0.15)" : "rgba(5,150,105,0.1)"; border = c.good; }
                  if (revealed && isSelected && !isCorrect) { bg = night ? "rgba(251,113,133,0.15)" : "rgba(225,29,72,0.08)"; border = c.bad; }
                  return (
                    <button
                      key={i}
                      onClick={() => handleAnswer(i)}
                      disabled={revealed}
                      className="w-full rounded-2xl border p-3.5 sm:p-4 text-left transition focus-visible:outline-none focus-visible:ring-2 disabled:cursor-default"
                      style={{ background: bg, borderColor: border, color: text }}
                    >
                      <div className="flex items-start gap-3">
                        <span className="mt-0.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-black" style={{ background: revealed && isCorrect ? c.good : revealed && isSelected ? c.bad : c.accentSoft, color: revealed && (isCorrect || isSelected) ? "#fff" : c.accent }}>
                          {String.fromCharCode(65 + i)}
                        </span>
                        <span className="text-sm sm:text-base font-medium leading-snug">{option}</span>
                        {revealed && isCorrect && <CheckCircle2 size={20} className="ml-auto shrink-0" style={{ color: c.good }} />}
                        {revealed && isSelected && !isCorrect && <XCircle size={20} className="ml-auto shrink-0" style={{ color: c.bad }} />}
                      </div>
                    </button>
                  );
                })}
              </div>

              {revealed && (
                <div className="mt-5 rounded-2xl border p-4" style={{ background: selected === current.correct ? (night ? "rgba(52,211,153,0.08)" : "rgba(5,150,105,0.05)") : (night ? "rgba(251,113,133,0.08)" : "rgba(225,29,72,0.04)"), borderColor: selected === current.correct ? c.good : c.bad }}>
                  <div className="flex flex-wrap items-center gap-2 mb-2">
                    {selected === current.correct ? (
                      <span className="inline-flex items-center gap-1 font-bold" style={{ color: c.good }}><CheckCircle2 size={18} /> Correct! +{diff.points} points</span>
                    ) : (
                      <span className="inline-flex items-center gap-1 font-bold" style={{ color: c.bad }}><XCircle size={18} /> Not quite. +0 points</span>
                    )}
                    <span className="text-sm font-semibold" style={{ color: c.muted }}>Score: {score}</span>
                  </div>
                  <p className="text-sm" style={{ color: c.muted }}><span className="font-semibold" style={{ color: c.text }}>Why: </span>{current.explanation}</p>
                  <button
                    onClick={nextQuestion}
                    className="mt-4 inline-flex items-center gap-2 rounded-xl px-5 py-3 font-bold text-white transition hover:brightness-110 focus-visible:outline-none focus-visible:ring-2"
                    style={{ background: c.accent }}
                  >
                    {index + 1 >= questions.length ? "See Results" : "Next Question"} <ChevronRight size={18} />
                  </button>
                </div>
              )}
            </section>

            <aside className="rounded-3xl border p-4 sm:p-5 h-fit" style={panelStyle}>
              <div className="text-sm font-semibold mb-3" style={{ color: c.muted }}>Scoreboard</div>
              <div className="rounded-2xl border p-4 mb-3 text-center" style={softPanelStyle}>
                <div className="text-3xl font-black" style={{ color: c.accent }}>{score}</div>
                <div className="text-xs font-semibold uppercase tracking-wider" style={{ color: c.muted }}>Points</div>
              </div>
              <div className="grid grid-cols-2 gap-2 mb-3">
                <div className="rounded-xl border p-3 text-center" style={softPanelStyle}>
                  <div className="text-lg font-bold" style={{ color: c.good }}>{correctCount}</div>
                  <div className="text-[11px]" style={{ color: c.muted }}>Correct</div>
                </div>
                <div className="rounded-xl border p-3 text-center" style={softPanelStyle}>
                  <div className="text-lg font-bold" style={{ color: c.bad }}>{answers.length - correctCount}</div>
                  <div className="text-[11px]" style={{ color: c.muted }}>Missed</div>
                </div>
              </div>
              <div className="rounded-xl border p-3 mb-3" style={softPanelStyle}>
                <div className="flex justify-between text-xs mb-1" style={{ color: c.muted }}><span>Progress</span><span>{index + (revealed ? 1 : 0)}/{questions.length}</span></div>
                <div className="h-2 rounded-full overflow-hidden" style={{ background: c.border }}>
                  <div className="h-full rounded-full" style={{ width: `${((index + (revealed ? 1 : 0)) / questions.length) * 100}%`, background: c.accent }} />
                </div>
              </div>
              <div className="rounded-xl border p-3" style={softPanelStyle}>
                <div className="text-xs" style={{ color: c.muted }}>Mode</div>
                <div className="font-semibold text-sm">{catInfo.icon} {catInfo.label}</div>
                <div className="text-xs" style={{ color: c.muted }}>{diff.label} • {diff.points} pts/question</div>
              </div>
              {lastPoints !== null && (
                <div className="mt-3 text-center text-sm font-bold" style={{ color: lastPoints > 0 ? c.good : c.bad }}>
                  {lastPoints > 0 ? `+${lastPoints} points!` : "+0 points"}
                </div>
              )}
            </aside>
          </div>
        )}

        {gameState === "result" && (
          <section className="rounded-3xl border p-5 sm:p-8 max-w-3xl mx-auto text-center" style={panelStyle}>
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl mb-4" style={{ background: c.accentSoft, color: c.accent }}>
              <Trophy size={32} />
            </div>
            <h2 className="text-3xl sm:text-4xl font-black mb-2">Quiz Complete!</h2>
            <p className="text-base sm:text-lg mb-6" style={{ color: c.muted }}>{resultMessage}</p>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
              <div className="rounded-2xl border p-4" style={softPanelStyle}>
                <div className="text-2xl font-black" style={{ color: c.accent }}>{score}</div>
                <div className="text-xs font-semibold" style={{ color: c.muted }}>Score</div>
              </div>
              <div className="rounded-2xl border p-4" style={softPanelStyle}>
                <div className="text-2xl font-black" style={{ color: c.good }}>{correctCount}/{questions.length}</div>
                <div className="text-xs font-semibold" style={{ color: c.muted }}>Correct</div>
              </div>
              <div className="rounded-2xl border p-4" style={softPanelStyle}>
                <div className="text-2xl font-black" style={{ color: c.text }}>{accuracy}%</div>
                <div className="text-xs font-semibold" style={{ color: c.muted }}>Accuracy</div>
              </div>
              <div className="rounded-2xl border p-4" style={softPanelStyle}>
                <div className="text-2xl font-black" style={{ color: c.text }}>{totalPossible}</div>
                <div className="text-xs font-semibold" style={{ color: c.muted }}>Possible</div>
              </div>
            </div>

            <div className="rounded-2xl border p-4 mb-6 text-left" style={softPanelStyle}>
              <div className="text-sm font-bold mb-2" style={{ color: c.text }}>Round details</div>
              <div className="text-sm" style={{ color: c.muted }}>
                <div>{catInfo.icon} Category: <span style={{ color: c.text }}>{catInfo.label}</span></div>
                <div>Mode: <span style={{ color: c.text }}>{diff.label}</span> • {diff.points} points per correct answer</div>
                <div>Questions answered: <span style={{ color: c.text }}>{questions.length}</span></div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <button
                onClick={startGame}
                className="inline-flex items-center justify-center gap-2 rounded-2xl px-6 py-3.5 font-bold text-white transition hover:brightness-110 focus-visible:outline-none focus-visible:ring-2"
                style={{ background: c.accent }}
              >
                <RotateCcw size={18} /> Play Again
              </button>
              <button
                onClick={() => setGameState("menu")}
                className="inline-flex items-center justify-center gap-2 rounded-2xl border px-6 py-3.5 font-bold transition hover:opacity-90 focus-visible:outline-none focus-visible:ring-2"
                style={{ borderColor: c.border, background: c.panelAlt, color: c.text }}
              >
                <BookOpen size={18} /> Change Category
              </button>
            </div>
          </section>
        )}

        <footer className="mt-6 text-center text-xs" style={{ color: c.muted }}>
          <Star size={12} className="inline mr-1" /> No timer • Random questions • Score per question • Ages 10–16
        </footer>
      </div>
    </div>
  );
}
