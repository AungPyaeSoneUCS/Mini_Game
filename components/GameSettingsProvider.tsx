"use client";

import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

export type Difficulty = "easy" | "normal" | "hard";
export type RunnerColorId = "red" | "blue" | "green" | "yellow" | "purple" | "cyan";

export interface RunnerColorOption {
  id: RunnerColorId;
  label: string;
  main: string;
  light: string;
  dark: string;
  glow: string;
}

export const RUNNER_COLOR_OPTIONS: RunnerColorOption[] = [
  { id: "red", label: "Red", main: "#ef4444", light: "#fca5a5", dark: "#b91c1c", glow: "rgba(239,68,68,0.65)" },
  { id: "blue", label: "Blue", main: "#3b82f6", light: "#93c5fd", dark: "#1d4ed8", glow: "rgba(59,130,246,0.65)" },
  { id: "green", label: "Green", main: "#10b981", light: "#34d399", dark: "#047857", glow: "rgba(16,185,129,0.65)" },
  { id: "yellow", label: "Yellow", main: "#eab308", light: "#fde047", dark: "#a16207", glow: "rgba(234,179,8,0.65)" },
  { id: "purple", label: "Purple", main: "#a855f7", light: "#d8b4fe", dark: "#7e22ce", glow: "rgba(168,85,247,0.65)" },
  { id: "cyan", label: "Cyan", main: "#06b6d4", light: "#67e8f9", dark: "#0e7490", glow: "rgba(6,182,212,0.65)" },
];

const COLOR_KEY = "endless-runner-color";

interface GameSettingsValue {
  runnerColorId: RunnerColorId;
  runnerColor: RunnerColorOption;
  setRunnerColorId: (id: RunnerColorId) => void;
  difficulty: Difficulty;
  setDifficulty: (difficulty: Difficulty) => void;
}

const GameSettingsContext = createContext<GameSettingsValue | null>(null);

export function GameSettingsProvider({ children }: { children: ReactNode }) {
  const [runnerColorId, setRunnerColorIdState] = useState<RunnerColorId>("green");
  // Difficulty always starts on Normal for a fresh visit.
  const [difficulty, setDifficulty] = useState<Difficulty>("normal");

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(COLOR_KEY);
      if (RUNNER_COLOR_OPTIONS.some((option) => option.id === stored)) {
        setRunnerColorIdState(stored as RunnerColorId);
      }
    } catch {
      /* storage may be unavailable */
    }
  }, []);

  const setRunnerColorId = (id: RunnerColorId) => {
    setRunnerColorIdState(id);
    try {
      window.localStorage.setItem(COLOR_KEY, id);
    } catch {
      /* storage may be unavailable */
    }
  };

  const value = useMemo<GameSettingsValue>(() => {
    return {
      runnerColorId,
      runnerColor: RUNNER_COLOR_OPTIONS.find((option) => option.id === runnerColorId) ?? RUNNER_COLOR_OPTIONS[2],
      setRunnerColorId,
      difficulty,
      setDifficulty,
    };
  }, [runnerColorId, difficulty]);

  return <GameSettingsContext.Provider value={value}>{children}</GameSettingsContext.Provider>;
}

export function useGameSettings(): GameSettingsValue {
  const value = useContext(GameSettingsContext);
  if (!value) {
    throw new Error("useGameSettings must be used inside GameSettingsProvider");
  }
  return value;
}
