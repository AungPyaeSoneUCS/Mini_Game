// file: app/game/EndlessRunner/page.tsx

"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { ArrowDown, CircleHelp, Maximize2, Minimize2, Moon, Sun, X } from "lucide-react";

// Game Constants
const CANVAS_WIDTH = 800;
const CANVAS_HEIGHT = 360;
const FLOOR_Y = 300;
const PLAYER_SIZE = 60; // Doubled player size
const DUCK_HEIGHT = 36;
const GROUND_Y = FLOOR_Y - PLAYER_SIZE;

const GRAVITY = 0.7;
const JUMP_POWER = -13; // Increased to compensate for larger scale
const BASE_OBSTACLE_SPEED = 7;
const MAX_SPEED_MULTIPLIER = 2.4;
const SPAWN_RATE_FRAMES = 85;
const MAX_AIR_WALK_FUEL = 60; // 60 frames = 1 second of air walking

const THEME_KEY = "neon-game-hub-theme";
const COLOR_KEY = "endless-runner-color";
const HIGH_SCORE_KEY = "endless-runner-high-score";

type Theme = "dark" | "light";
type GameState = "start" | "playing" | "paused" | "gameover";
type Difficulty = "easy" | "normal" | "hard";
type RunnerColorId = "red" | "blue" | "green" | "yellow" | "purple" | "cyan";

const DIFFICULTIES: { id: Difficulty; label: string; multiplier: number; note: string }[] = [
  { id: "easy", label: "Easy", multiplier: 0.8, note: "0.8× start" },
  { id: "normal", label: "Normal", multiplier: 1, note: "1.0× start" },
  { id: "hard", label: "Hard", multiplier: 1.5, note: "1.5× start" },
];

const RUNNER_COLORS: { id: RunnerColorId; label: string; main: string; light: string; dark: string; glow: string }[] = [
  { id: "red", label: "Red", main: "#ef4444", light: "#fca5a5", dark: "#b91c1c", glow: "rgba(239,68,68,0.65)" },
  { id: "blue", label: "Blue", main: "#3b82f6", light: "#93c5fd", dark: "#1d4ed8", glow: "rgba(59,130,246,0.65)" },
  { id: "green", label: "Green", main: "#10b981", light: "#34d399", dark: "#047857", glow: "rgba(16,185,129,0.65)" },
  { id: "yellow", label: "Yellow", main: "#eab308", light: "#fde047", dark: "#a16207", glow: "rgba(234,179,8,0.65)" },
  { id: "purple", label: "Purple", main: "#a855f7", light: "#d8b4fe", dark: "#7e22ce", glow: "rgba(168,85,247,0.65)" },
  { id: "cyan", label: "Cyan", main: "#06b6d4", light: "#67e8f9", dark: "#0e7490", glow: "rgba(6,182,212,0.65)" },
];

const DEFAULT_RUNNER = RUNNER_COLORS[2];

interface Palette {
  skyTop: string;
  skyBottom: string;
  star: string;
  moon: string;
  sun: string;
  cloud: string;
  ground: string;
  floorLine: string;
  grid: string;
  obstacle: string;
  obstacleEdge: string;
  obstacleGlow: string;
  hud: string;
  hudDim: string;
}

// Night keeps neon contrast; day uses a bright sky with dark, vibrant terrain.
const PALETTES: Record<Theme, Palette> = {
  dark: {
    skyTop: "#0f172a",
    skyBottom: "#1e293b",
    star: "#64748b",
    moon: "#e2e8f0",
    sun: "#fde047",
    cloud: "#ffffff",
    ground: "#020617",
    floorLine: "#065f46",
    grid: "#064e3b",
    obstacle: "#f43f5e",
    obstacleEdge: "#fda4af",
    obstacleGlow: "#f43f5e",
    hud: "#f8fafc",
    hudDim: "#94a3b8",
  },
  light: {
    skyTop: "#7dd3fc",
    skyBottom: "#e0f2fe",
    star: "#ffffff",
    moon: "#e2e8f0",
    sun: "#fde047",
    cloud: "#ffffff",
    ground: "#0f172a",
    floorLine: "#047857",
    grid: "#115e59",
    obstacle: "#be123c",
    obstacleEdge: "#fb7185",
    obstacleGlow: "#9f1239",
    hud: "#0f172a",
    hudDim: "#334155",
  },
};

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  color: string;
  size: number;
}

interface Obstacle {
  x: number;
  y: number;
  width: number;
  height: number;
  passed: boolean;
  type: "tall" | "floating" | "short";
}

interface Star {
  x: number;
  y: number;
  size: number;
  speed: number;
}

export default function EndlessRunner() {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const [gameState, setGameState] = useState<GameState>("start");
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [theme, setTheme] = useState<Theme>("dark");
  const [runnerColorId, setRunnerColorId] = useState<RunnerColorId>(DEFAULT_RUNNER.id);
  const [difficulty, setDifficulty] = useState<Difficulty>("normal");
  const [showHowTo, setShowHowTo] = useState(false);

  const themeRef = useRef<Theme>("dark");
  const runnerColorRef = useRef(DEFAULT_RUNNER);
  const howToTriggerRef = useRef<HTMLElement | null>(null);
  const closeHowToRef = useRef<HTMLButtonElement>(null);
  const pausedForModalRef = useRef(false);

  const runnerColor = RUNNER_COLORS.find((color) => color.id === runnerColorId) ?? DEFAULT_RUNNER;
  const difficultyInfo = DIFFICULTIES.find((item) => item.id === difficulty) ?? DIFFICULTIES[1];

  // Mutable engine state to bypass React renders for 60FPS performance
  const engine = useRef({
    frames: 0,
    score: 0,
    speedMultiplier: 1,
    difficultyMultiplier: 1,
    crashed: false,
    keys: {} as Record<string, boolean>,
    player: {
      x: 100,
      y: GROUND_Y,
      width: PLAYER_SIZE,
      height: PLAYER_SIZE,
      vy: 0,
      jumps: 0,
      isAirWalking: false,
      isDucking: false,
      airWalkFuel: MAX_AIR_WALK_FUEL,
    },
    obstacles: [] as Obstacle[],
    particles: [] as Particle[],
    stars: [] as Star[],
    clouds: [] as Star[],
    animationId: 0,
  });

  // Follow the shared day/night theme so the HUD toggle and global toggle stay in sync.
  useEffect(() => {
    const applyTheme = (value: string) => {
      const next: Theme = value === "light" ? "light" : "dark";
      themeRef.current = next;
      setTheme(next);
    };

    let initial: Theme = "dark";
    try {
      const stored = window.localStorage.getItem(THEME_KEY);
      if (stored === "light" || stored === "dark") initial = stored;
    } catch {
      /* storage may be unavailable */
    }
    document.documentElement.dataset.theme = initial;
    applyTheme(initial);

    const onThemeChange = (event: Event) => {
      applyTheme((event as CustomEvent<string>).detail);
    };
    const observer = new MutationObserver(() => {
      applyTheme(document.documentElement.dataset.theme === "light" ? "light" : "dark");
    });
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    window.addEventListener("themechange", onThemeChange);

    return () => {
      observer.disconnect();
      window.removeEventListener("themechange", onThemeChange);
    };
  }, []);

  const toggleTheme = useCallback(() => {
    const next: Theme = themeRef.current === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    try {
      window.localStorage.setItem(THEME_KEY, next);
    } catch {
      /* storage may be unavailable */
    }
    themeRef.current = next;
    setTheme(next);
    window.dispatchEvent(new CustomEvent("themechange", { detail: next }));
  }, []);

  // Restore saved runner color and high score after hydration.
  useEffect(() => {
    try {
      const storedColor = window.localStorage.getItem(COLOR_KEY);
      if (RUNNER_COLORS.some((item) => item.id === storedColor)) {
        setRunnerColorId(storedColor as RunnerColorId);
      }
      const storedScore = Number(window.localStorage.getItem(HIGH_SCORE_KEY));
      if (Number.isFinite(storedScore) && storedScore > 0) {
        setHighScore(storedScore);
      }
    } catch {
      /* storage may be unavailable */
    }
  }, []);

  useEffect(() => {
    runnerColorRef.current = RUNNER_COLORS.find((item) => item.id === runnerColorId) ?? DEFAULT_RUNNER;
  }, [runnerColorId]);

  const selectRunnerColor = (id: RunnerColorId) => {
    setRunnerColorId(id);
    try {
      window.localStorage.setItem(COLOR_KEY, id);
    } catch {
      /* storage may be unavailable */
    }
  };

  // Fullscreen listener
  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener("fullscreenchange", handleFullscreenChange);
    return () => document.removeEventListener("fullscreenchange", handleFullscreenChange);
  }, []);

  const toggleFullScreen = useCallback(() => {
    if (!document.fullscreenElement) {
      containerRef.current?.requestFullscreen().catch(() => {
        /* fullscreen can be blocked by the browser */
      });
    } else {
      void document.exitFullscreen().catch(() => {
        /* ignore fullscreen exit errors */
      });
    }
  }, []);

  // Initialize background stars and clouds once
  useEffect(() => {
    engine.current.stars = Array.from({ length: 50 }).map(() => ({
      x: Math.random() * CANVAS_WIDTH,
      y: Math.random() * FLOOR_Y,
      size: Math.random() * 2 + 0.5,
      speed: Math.random() * 0.5 + 0.1,
    }));
    engine.current.clouds = Array.from({ length: 5 }).map(() => ({
      x: Math.random() * CANVAS_WIDTH,
      y: 40 + Math.random() * 120,
      size: 18 + Math.random() * 18,
      speed: 0.2 + Math.random() * 0.4,
    }));
  }, []);

  const spawnParticles = (x: number, y: number, color: string, count: number, speed = 2) => {
    for (let i = 0; i < count; i++) {
      engine.current.particles.push({
        x,
        y,
        vx: (Math.random() - 0.5) * speed * 2,
        vy: (Math.random() - 1) * speed * 2,
        life: 1.0,
        color,
        size: Math.random() * 3 + 2,
      });
    }
  };

  const jump = () => {
    const state = engine.current;
    if (state.player.jumps < 2 && gameState === "playing") {
      if (state.player.isDucking) {
        state.player.isDucking = false;
        state.player.height = PLAYER_SIZE;
        state.player.y = GROUND_Y;
      }
      state.player.vy = JUMP_POWER;
      state.player.jumps++;

      spawnParticles(
        state.player.x + state.player.width / 2,
        state.player.y + state.player.height,
        runnerColorRef.current.light,
        12,
        2,
      );
    }
  };

  const startGame = () => {
    const multiplier = DIFFICULTIES.find((item) => item.id === difficulty)?.multiplier ?? 1;
    engine.current = {
      ...engine.current,
      frames: 0,
      score: 0,
      speedMultiplier: multiplier,
      difficultyMultiplier: multiplier,
      crashed: false,
      keys: {},
      player: {
        x: 100,
        y: GROUND_Y,
        width: PLAYER_SIZE,
        height: PLAYER_SIZE,
        vy: 0,
        jumps: 0,
        isAirWalking: false,
        isDucking: false,
        airWalkFuel: MAX_AIR_WALK_FUEL,
      },
      obstacles: [],
      particles: [],
      animationId: 0,
    };
    pausedForModalRef.current = false;
    setGameState("playing");
    setScore(0);
  };

  const gameOver = () => {
    const state = engine.current;
    if (state.crashed) return;
    state.crashed = true;
    setGameState("gameover");

    const finalScore = state.score;
    setHighScore((previous) => {
      if (finalScore > previous) {
        try {
          window.localStorage.setItem(HIGH_SCORE_KEY, String(finalScore));
        } catch {
          /* storage may be unavailable */
        }
        return finalScore;
      }
      return previous;
    });

    // Crash Explosion
    spawnParticles(
      state.player.x + PLAYER_SIZE / 2,
      state.player.y + state.player.height / 2,
      "#f43f5e",
      40,
      5,
    );
  };

  const clearKeys = () => {
    engine.current.keys = {};
  };

  const openHowTo = useCallback(() => {
    howToTriggerRef.current = document.activeElement as HTMLElement | null;
    if (document.fullscreenElement) {
      void document.exitFullscreen().catch(() => {
        /* ignore fullscreen exit errors */
      });
    }
    clearKeys();
    if (gameState === "playing") {
      pausedForModalRef.current = true;
      setGameState("paused");
    } else {
      pausedForModalRef.current = false;
    }
    setShowHowTo(true);
  }, [gameState]);

  const closeHowTo = useCallback(() => {
    setShowHowTo(false);
    if (pausedForModalRef.current) {
      pausedForModalRef.current = false;
      clearKeys();
      setGameState("playing");
    }
  }, []);

  // Redraw on theme changes even while the game is not running.
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: false });
    if (!ctx) return;

    // Helper function for procedural human joints
    const drawLimb = (
      x: number,
      y: number,
      angle1: number,
      length1: number,
      angle2: number,
      length2: number,
      width: number,
      color: string,
    ) => {
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";

      ctx.beginPath();
      ctx.moveTo(x, y);
      const jointX = x + Math.sin(angle1) * length1;
      const jointY = y + Math.cos(angle1) * length1;
      ctx.lineTo(jointX, jointY);

      if (length2 > 0) {
        const endX = jointX + Math.sin(angle2) * length2;
        const endY = jointY + Math.cos(angle2) * length2;
        ctx.lineTo(endX, endY);
      }
      ctx.stroke();
    };

    const loop = () => {
      const state = engine.current;
      const palette = PALETTES[themeRef.current];
      const runner = runnerColorRef.current;
      const active = gameState === "playing";
      const animating = active || gameState === "gameover";

      // --- 1. Clear & Draw Background ---
      const sky = ctx.createLinearGradient(0, 0, 0, FLOOR_Y);
      sky.addColorStop(0, palette.skyTop);
      sky.addColorStop(1, palette.skyBottom);
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

      if (themeRef.current === "dark") {
        ctx.fillStyle = palette.star;
        state.stars.forEach((star) => {
          if (active) {
            star.x -= star.speed * state.speedMultiplier * 2;
            if (star.x < 0) {
              star.x = CANVAS_WIDTH;
              star.y = Math.random() * FLOOR_Y;
            }
          }
          ctx.beginPath();
          ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
          ctx.fill();
        });

        // Moonlight
        ctx.save();
        ctx.shadowBlur = 24;
        ctx.shadowColor = "rgba(226,232,240,0.5)";
        ctx.fillStyle = palette.moon;
        ctx.beginPath();
        ctx.arc(CANVAS_WIDTH - 90, 62, 26, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
        ctx.fillStyle = palette.skyTop;
        ctx.beginPath();
        ctx.arc(CANVAS_WIDTH - 78, 54, 24, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else {
        // Sunshine
        ctx.save();
        ctx.shadowBlur = 28;
        ctx.shadowColor = "rgba(253,224,71,0.75)";
        ctx.fillStyle = palette.sun;
        ctx.beginPath();
        ctx.arc(CANVAS_WIDTH - 88, 62, 28, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        ctx.fillStyle = palette.cloud;
        ctx.globalAlpha = 0.7;
        state.clouds.forEach((cloud) => {
          if (active) {
            cloud.x -= cloud.speed * state.speedMultiplier;
            if (cloud.x < -cloud.size * 3) {
              cloud.x = CANVAS_WIDTH + cloud.size * 2;
              cloud.y = 40 + Math.random() * 120;
            }
          }
          ctx.beginPath();
          ctx.ellipse(cloud.x, cloud.y, cloud.size * 2.2, cloud.size * 0.85, 0, 0, Math.PI * 2);
          ctx.fill();
        });
        ctx.globalAlpha = 1;
      }

      // --- 2. Game Logic ---
      if (active) {
        state.frames++;

        const speedCap = MAX_SPEED_MULTIPLIER * state.difficultyMultiplier;
        if (state.frames % 300 === 0 && state.speedMultiplier < speedCap) {
          state.speedMultiplier = Math.min(speedCap, state.speedMultiplier + 0.1 * state.difficultyMultiplier);
        }

        // --- DUCK LOGIC (hold Down / S to slip under floating obstacles) ---
        const wantsDuck = !!(state.keys["ArrowDown"] || state.keys["KeyS"]);
        const grounded = state.player.y >= GROUND_Y - 1 && state.player.vy === 0;
        const ducking = wantsDuck && grounded;
        state.player.isDucking = ducking;
        if (ducking) {
          state.player.height = DUCK_HEIGHT;
          state.player.y = FLOOR_Y - DUCK_HEIGHT;
          state.player.airWalkFuel = MAX_AIR_WALK_FUEL;
        } else {
          state.player.height = PLAYER_SIZE;
          if (state.player.y > GROUND_Y) state.player.y = GROUND_Y;
        }

        // --- AIR WALK LOGIC ---
        const canAirWalk =
          !ducking &&
          state.player.y < GROUND_Y - 20 &&
          state.player.vy >= -4 &&
          state.player.airWalkFuel > 0;
        const isHoldingSpace = state.keys["Space"] || state.keys["ArrowUp"];
        const isHoldingRight = state.keys["ArrowRight"];

        state.player.isAirWalking = !!(isHoldingSpace && isHoldingRight && canAirWalk);

        if (state.player.isAirWalking) {
          state.player.vy = 0; // Defy gravity
          state.player.airWalkFuel--;

          if (state.frames % 2 === 0) {
            spawnParticles(state.player.x, state.player.y + state.player.height - 10, "#0ea5e9", 3, 2);
          }
        } else if (!ducking) {
          state.player.vy += GRAVITY;
        }

        state.player.y += state.player.vy;

        const floorTop = FLOOR_Y - state.player.height;
        if (state.player.y >= floorTop) {
          state.player.y = floorTop;
          state.player.vy = 0;
          state.player.jumps = 0;
          state.player.airWalkFuel = MAX_AIR_WALK_FUEL;
          state.player.isAirWalking = false;
        }

        // Spawn Obstacles (interval scales with the active speed multiplier)
        const currentSpawnRate = Math.max(40, Math.floor(SPAWN_RATE_FRAMES / state.speedMultiplier));

        if (state.frames % currentSpawnRate === 0) {
          const rand = Math.random();
          let type: Obstacle["type"] = "short";
          let height = 40;
          let width = 30;
          let y = FLOOR_Y - height;

          if (rand > 0.8) {
            type = "floating";
            height = 30;
            width = 45;
            y = FLOOR_Y - 100;
          } else if (rand > 0.5) {
            type = "tall";
            height = 75;
            y = FLOOR_Y - height;
          }

          state.obstacles.push({ x: CANVAS_WIDTH, y, width, height, passed: false, type });
        }
      }

      // --- 3. Draw Floor & Grid ---
      ctx.fillStyle = palette.ground;
      ctx.fillRect(0, FLOOR_Y, CANVAS_WIDTH, CANVAS_HEIGHT - FLOOR_Y);

      ctx.strokeStyle = palette.floorLine;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, FLOOR_Y);
      ctx.lineTo(CANVAS_WIDTH, FLOOR_Y);
      ctx.stroke();

      if (animating) {
        const lineOffset = (state.frames * BASE_OBSTACLE_SPEED * state.speedMultiplier) % 60;
        ctx.strokeStyle = palette.grid;
        for (let i = CANVAS_WIDTH; i > 0; i -= 60) {
          const lx = i - lineOffset;
          ctx.beginPath();
          ctx.moveTo(lx, FLOOR_Y);
          ctx.lineTo(lx - 30, CANVAS_HEIGHT);
          ctx.stroke();
        }
      }

      // --- 4. Draw Particles ---
      if (animating) {
        for (let i = state.particles.length - 1; i >= 0; i--) {
          const p = state.particles[i];
          p.x += p.vx;
          p.y += p.vy;
          p.life -= 0.02;

          if (p.life <= 0) {
            state.particles.splice(i, 1);
          } else {
            ctx.fillStyle = p.color;
            ctx.globalAlpha = Math.max(0, p.life);
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            ctx.fill();
            ctx.globalAlpha = 1;
          }
        }
      }

      // --- 5. Draw Obstacles ---
      ctx.shadowBlur = themeRef.current === "dark" ? 15 : 8;
      ctx.shadowColor = palette.obstacleGlow;
      ctx.fillStyle = palette.obstacle;
      ctx.strokeStyle = palette.obstacleEdge;
      ctx.lineWidth = 2;

      for (let i = state.obstacles.length - 1; i >= 0; i--) {
        const obs = state.obstacles[i];

        if (active) {
          obs.x -= BASE_OBSTACLE_SPEED * state.speedMultiplier;
        }

        ctx.fillRect(obs.x, obs.y, obs.width, obs.height);
        ctx.strokeRect(obs.x, obs.y, obs.width, obs.height);

        if (!obs.passed && state.player.x > obs.x + obs.width) {
          obs.passed = true;
          state.score += 10;
          setScore(state.score);
        }

        // Forgiving Hitboxes for the bigger human (ducking shrinks the hitbox)
        const hitPadX = 14;
        const hitPadY = 12;
        if (
          active &&
          !state.crashed &&
          state.player.x + hitPadX < obs.x + obs.width &&
          state.player.x + state.player.width - hitPadX > obs.x &&
          state.player.y + hitPadY < obs.y + obs.height &&
          state.player.y + state.player.height - hitPadY > obs.y
        ) {
          gameOver();
        }

        if (obs.x + obs.width < 0) {
          state.obstacles.splice(i, 1);
        }
      }
      ctx.shadowBlur = 0;

      // --- 6. Draw Player (Fluid Human Kinematics) ---
      if (gameState !== "gameover") {
        const px = state.player.x;
        const py = state.player.y;
        const isJumping = state.player.y < GROUND_Y && !state.player.isAirWalking;
        const runCycle = state.frames * 0.3 * state.speedMultiplier;

        ctx.save();
        if (state.player.isDucking) {
          const feetY = py + state.player.height;
          ctx.translate(px, feetY);
          ctx.scale(1, 0.62);
          ctx.translate(-px, -feetY);
        }

        // Body segment lengths based on 60px size
        const cx = px + PLAYER_SIZE / 2; // Center X
        const bounce =
          !isJumping && !state.player.isAirWalking && !state.player.isDucking
            ? Math.max(0, Math.sin(runCycle * 2)) * 4
            : 0;
        const neckY = py + 14 + bounce;
        const hipY = py + 34 + bounce;
        const thighLen = 14;
        const calfLen = 14;
        const upperArmLen = 12;
        const lowerArmLen = 12;

        ctx.shadowBlur = 15;
        ctx.shadowColor = runner.glow;

        // --- Calculate Joint Angles ---
        let lThigh: number;
        let lCalf: number;
        let rThigh: number;
        let rCalf: number;
        let lShoulder: number;
        let lElbow: number;
        let rShoulder: number;
        let rElbow: number;

        if (state.player.isDucking) {
          lThigh = 0.9;
          lCalf = -0.2;
          rThigh = 0.5;
          rCalf = -0.5;
          lShoulder = 1.4;
          lElbow = 1.8;
          rShoulder = 1.2;
          rElbow = 1.5;
        } else if (state.player.isAirWalking) {
          // Hover/Air-Walk Pose (Leaning forward, legs trailing back, arms forward)
          lThigh = -0.5;
          lCalf = -0.8;
          rThigh = -0.2;
          rCalf = -0.6;
          lShoulder = 1.2;
          lElbow = 1.5;
          rShoulder = 1.0;
          rElbow = 1.2;
        } else if (isJumping) {
          if (state.player.jumps === 2) {
            // Double Jump (Tucked Flip Pose)
            lThigh = 1.2;
            lCalf = 2.5;
            rThigh = 0.8;
            rCalf = 2.0;
            lShoulder = -1.0;
            lElbow = -1.5;
            rShoulder = -0.5;
            rElbow = -1.0;
          } else {
            // Standard Leap (One knee up, one leg trailing)
            lThigh = 1.0;
            lCalf = 0.6;
            rThigh = -0.4;
            rCalf = -0.4;
            lShoulder = -0.8;
            lElbow = -0.5;
            rShoulder = 1.2;
            rElbow = 1.0;
          }
        } else {
          // Natural Running Cycle Trigonometry
          const legSwing = Math.sin(runCycle) * 0.9;
          const armSwing = -Math.sin(runCycle) * 0.9;

          lThigh = legSwing + 0.2; // +0.2 adds a slight forward lean
          rThigh = -legSwing + 0.2;

          // Knee bends naturally when swinging backward
          lCalf = lThigh - (Math.cos(runCycle) + 1) * 0.9;
          rCalf = rThigh - (Math.cos(runCycle + Math.PI) + 1) * 0.9;

          lShoulder = armSwing;
          rShoulder = -armSwing;
          lElbow = lShoulder + 0.7; // Constant slight bend at elbow
          rElbow = rShoulder + 0.7;
        }

        // Draw Right Limbs (Background) - Darker Color
        drawLimb(cx, hipY, rThigh, thighLen, rCalf, calfLen, 6, runner.dark);
        drawLimb(cx, neckY + 2, rShoulder, upperArmLen, rElbow, lowerArmLen, 5, runner.dark);

        // Draw Torso (Slightly tilted forward)
        ctx.strokeStyle = runner.main;
        ctx.lineWidth = 8;
        ctx.beginPath();
        ctx.moveTo(cx, neckY);
        ctx.lineTo(cx - 2, hipY); // -2 leans the hips slightly back from the neck
        ctx.stroke();

        // Draw Head
        ctx.fillStyle = runner.main;
        ctx.beginPath();
        ctx.arc(cx + 2, neckY - 8, 8, 0, Math.PI * 2); // Leaning forward slightly
        ctx.fill();

        // Draw Left Limbs (Foreground) - Brighter Color
        drawLimb(cx, hipY, lThigh, thighLen, lCalf, calfLen, 6, runner.light);
        drawLimb(cx, neckY + 2, lShoulder, upperArmLen, lElbow, lowerArmLen, 5, runner.light);

        ctx.shadowBlur = 0;
        ctx.restore();

        // Fuel Bar UI (Appears when in the air or fuel is low)
        if (state.player.y < GROUND_Y || state.player.airWalkFuel < MAX_AIR_WALK_FUEL) {
          const fuelRatio = Math.max(0, state.player.airWalkFuel / MAX_AIR_WALK_FUEL);
          ctx.fillStyle = "rgba(255, 255, 255, 0.2)";
          ctx.fillRect(px + 10, py - 15, 40, 5);
          ctx.fillStyle = fuelRatio > 0.3 ? "#0ea5e9" : "#f43f5e";
          ctx.fillRect(px + 10, py - 15, 40 * fuelRatio, 5);
        }
      }

      // --- 7. HUD ---
      if (gameState === "playing") {
        ctx.fillStyle = palette.hud;
        ctx.font = "bold 24px monospace";
        ctx.fillText(`SCORE: ${state.score}`, 20, 35);
        ctx.font = "bold 16px monospace";
        ctx.fillStyle = palette.hudDim;
        ctx.fillText(`SPEED: ${state.speedMultiplier.toFixed(1)}x`, 20, 60);
      }

      // Keep rendering so theme/color changes are visible on the start screen and while paused.
      state.animationId = requestAnimationFrame(loop);
    };

    engine.current.animationId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(engine.current.animationId);
  }, [gameState]);

  // Keyboard Event Listeners
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (showHowTo) return;
      engine.current.keys[e.code] = true;

      if (e.code === "Space" || e.code === "ArrowUp") {
        e.preventDefault();
        if (e.repeat) return;

        if (gameState === "playing") jump();
        if (gameState === "start" || gameState === "gameover") startGame();
      }

      if (e.code === "ArrowRight" || e.code === "ArrowDown" || e.code === "KeyS") {
        e.preventDefault();
      }

      if (e.code === "KeyF" && !e.repeat) {
        void toggleFullScreen();
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      engine.current.keys[e.code] = false;
    };

    window.addEventListener("keydown", handleKeyDown, { passive: false });
    window.addEventListener("keyup", handleKeyUp);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
    };
  }, [gameState, showHowTo, toggleFullScreen]);

  // Modal: focus management and Esc to close
  useEffect(() => {
    if (!showHowTo) return;
    closeHowToRef.current?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        closeHowTo();
      }
    };

    window.addEventListener("keydown", onKeyDown, true);
    return () => {
      window.removeEventListener("keydown", onKeyDown, true);
      howToTriggerRef.current?.focus();
    };
  }, [showHowTo, closeHowTo]);

  // Touch Event Listeners for Mobile
  const handlePointerDown = (e: React.PointerEvent) => {
    if (showHowTo) return;
    e.preventDefault();
    if (gameState === "playing") {
      const rect = e.currentTarget.getBoundingClientRect();
      const clickX = e.clientX - rect.left;

      engine.current.keys["Space"] = true;
      if (clickX > rect.width / 2) {
        // Tapping right half = Air Walk
        engine.current.keys["ArrowRight"] = true;
      }
      jump();
    } else if (gameState === "start" || gameState === "gameover") {
      startGame();
    }
  };

  const handlePointerUp = () => {
    engine.current.keys["Space"] = false;
    engine.current.keys["ArrowRight"] = false;
  };

  const focusRing = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 focus-visible:ring-offset-2 focus-visible:ring-offset-transparent";

  return (
    <main className="relative flex min-h-[100dvh] w-full select-none flex-col items-center overflow-hidden bg-slate-950 px-2 py-3 font-mono text-slate-100 sm:px-4 sm:py-4">
      <div className="flex w-full max-w-6xl flex-1 flex-col justify-center gap-3">
        {/* Header & Controls */}
        <header className="mx-auto flex w-full max-w-[1200px] flex-wrap items-center justify-between gap-x-3 gap-y-2 pr-12 sm:pr-14">
          <div>
            <h1 className="bg-gradient-to-r from-emerald-400 to-cyan-400 bg-clip-text text-2xl font-black uppercase tracking-widest text-transparent drop-shadow-[0_0_15px_rgba(16,185,129,0.5)] sm:text-3xl md:text-4xl">
              Neon Runner
            </h1>
            <p className="mt-0.5 hidden text-[10px] uppercase tracking-[0.28em] text-slate-500 sm:block">
              {difficultyInfo.label} mode · {theme === "light" ? "day" : "night"}
            </p>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <div className="flex gap-2 sm:gap-4">
              <span className="font-bold text-emerald-400 text-xs sm:text-lg md:text-xl">SCORE: {score}</span>
              <span className="font-bold text-cyan-400 text-xs sm:text-lg md:text-xl">HIGH: {highScore}</span>
            </div>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === "light" ? "Switch to night mode" : "Switch to day mode"}
              title={theme === "light" ? "Switch to night mode" : "Switch to day mode"}
              className={`flex h-9 w-9 cursor-pointer touch-manipulation items-center justify-center rounded-lg border border-slate-700 bg-slate-900/80 text-slate-300 transition-all hover:-translate-y-0.5 hover:border-cyan-400 hover:text-cyan-300 active:translate-y-0 sm:h-10 sm:w-10 ${focusRing}`}
            >
              {theme === "light" ? <Moon className="h-4 w-4 sm:h-5 sm:w-5" aria-hidden="true" /> : <Sun className="h-4 w-4 sm:h-5 sm:w-5" aria-hidden="true" />}
            </button>

            <button
              type="button"
              onClick={openHowTo}
              aria-label="How to play"
              title="How to play"
              className={`flex h-9 w-9 cursor-pointer touch-manipulation items-center justify-center rounded-lg border border-slate-700 bg-slate-900/80 text-slate-300 transition-all hover:-translate-y-0.5 hover:border-cyan-400 hover:text-cyan-300 active:translate-y-0 sm:h-10 sm:w-10 ${focusRing}`}
            >
              <CircleHelp className="h-4 w-4 sm:h-5 sm:w-5" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={toggleFullScreen}
              aria-label={isFullscreen ? "Exit fullscreen" : "Enter fullscreen"}
              title={isFullscreen ? "Exit fullscreen" : "Enter fullscreen (F)"}
              className={`flex h-9 w-9 cursor-pointer touch-manipulation items-center justify-center rounded-lg border border-slate-700 bg-slate-900/80 text-slate-300 transition-all hover:-translate-y-0.5 hover:border-cyan-400 hover:text-cyan-300 active:translate-y-0 sm:h-10 sm:w-10 ${focusRing}`}
            >
              {isFullscreen ? (
                <Minimize2 className="h-4 w-4 sm:h-5 sm:w-5" aria-hidden="true" />
              ) : (
                <Maximize2 className="h-4 w-4 sm:h-5 sm:w-5" aria-hidden="true" />
              )}
            </button>
          </div>
        </header>

        {/* Dynamic Responsive Game Container */}
        <div
          ref={containerRef}
          className={`relative flex w-full touch-none items-center justify-center overflow-hidden bg-slate-900 shadow-[0_0_50px_rgba(16,185,129,0.2)] ring-slate-800 ${
            isFullscreen
              ? "h-[100dvh] max-w-none rounded-none ring-0"
              : "h-[42vh] min-h-[260px] max-h-[820px] max-w-[1200px] rounded-xl ring-4 sm:h-[52vh] lg:h-[70vh]"
          }`}
          onPointerDown={handlePointerDown}
          onPointerUp={handlePointerUp}
          onPointerLeave={handlePointerUp}
        >
          {/* Object-contain handles flawless scaling without breaking canvas coordinate math */}
          <canvas
            ref={canvasRef}
            width={CANVAS_WIDTH}
            height={CANVAS_HEIGHT}
            className="block aspect-[20/9] h-full w-full object-contain"
          />

          {/* Mobile duck button (also available in fullscreen) */}
          {gameState === "playing" && (
            <button
              type="button"
              aria-label="Duck"
              title="Hold to duck"
              onPointerDown={(e) => {
                e.stopPropagation();
                engine.current.keys["ArrowDown"] = true;
              }}
              onPointerUp={(e) => {
                e.stopPropagation();
                engine.current.keys["ArrowDown"] = false;
              }}
              onPointerLeave={() => {
                engine.current.keys["ArrowDown"] = false;
              }}
              className={`absolute bottom-3 left-1/2 z-20 flex h-11 -translate-x-1/2 cursor-pointer touch-manipulation items-center gap-1.5 rounded-full border border-slate-600/70 bg-slate-900/85 px-4 text-xs font-bold text-slate-200 shadow-lg backdrop-blur-md active:scale-95 sm:hidden ${focusRing}`}
            >
              <ArrowDown className="h-4 w-4" aria-hidden="true" />
              DUCK
            </button>
          )}

          {/* Start Screen Overlay */}
          {gameState === "start" && (
            <div className="absolute inset-0 z-10 flex items-center justify-center overflow-y-auto bg-slate-900/80 p-3 backdrop-blur-sm sm:p-5">
              <div className="my-auto w-full max-w-lg rounded-3xl border border-emerald-500/30 bg-slate-950/95 p-4 text-center shadow-2xl sm:p-7">
                <p className="text-[10px] font-bold uppercase tracking-[0.28em] text-emerald-400">Endless arcade</p>
                <h2 className="mt-1 text-2xl font-black uppercase tracking-widest text-slate-100 sm:text-3xl">Neon Runner</h2>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    openHowTo();
                  }}
                  className={`mt-2 inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-slate-700 px-3 py-1 text-[11px] font-bold text-slate-300 transition-colors hover:border-cyan-400 hover:text-cyan-300 ${focusRing}`}
                >
                  <CircleHelp className="h-3.5 w-3.5" aria-hidden="true" />
                  How to play
                </button>

                {/* Settings */}
                <div className="mt-4 grid gap-3 text-left sm:grid-cols-2">
                  {/* Theme + runner preview */}
                  <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-slate-400">Mode</span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleTheme();
                        }}
                        className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-slate-700 bg-slate-950/70 px-2.5 py-1 text-[11px] font-bold text-slate-200 transition-colors hover:border-cyan-400 ${focusRing}`}
                      >
                        {theme === "light" ? <Sun className="h-3.5 w-3.5 text-amber-300" aria-hidden="true" /> : <Moon className="h-3.5 w-3.5 text-cyan-300" aria-hidden="true" />}
                        {theme === "light" ? "Day" : "Night"}
                      </button>
                    </div>
                    <div className="mt-2 flex items-center gap-3">
                      <svg viewBox="0 0 40 48" className="h-12 w-10 shrink-0" aria-hidden="true" style={{ filter: `drop-shadow(0 0 5px ${runnerColor.glow})` }}>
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
                        <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-slate-400">Runner</p>
                        <p className="text-xs font-bold" style={{ color: runnerColor.light }}>
                          {runnerColor.label} preview
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Difficulty */}
                  <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-3">
                    <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-slate-400">Difficulty</p>
                    <div className="mt-2 grid grid-cols-3 gap-1.5">
                      {DIFFICULTIES.map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          aria-pressed={difficulty === item.id}
                          onClick={(e) => {
                            e.stopPropagation();
                            setDifficulty(item.id);
                          }}
                          className={`cursor-pointer rounded-xl border px-1 py-2 text-center transition-all active:scale-95 ${
                            difficulty === item.id
                              ? "border-emerald-400/70 bg-emerald-500/15 text-emerald-300 shadow-[0_0_14px_rgba(16,185,129,0.18)]"
                              : "border-slate-700 bg-slate-950/60 text-slate-400 hover:border-slate-500 hover:text-slate-200"
                          } ${focusRing}`}
                        >
                          <span className="block text-[11px] font-bold">{item.label}</span>
                          <span className="block text-[9px] opacity-70">{item.note}</span>
                        </button>
                      ))}
                    </div>
                    <p className="mt-2 text-[10px] leading-relaxed text-slate-500">
                      Speed, spawns and acceleration scale together.
                    </p>
                  </div>
                </div>

                {/* Runner colors */}
                <div className="mt-3 rounded-2xl border border-slate-800 bg-slate-900/70 p-3 text-left">
                  <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-slate-400">Runner color</p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {RUNNER_COLORS.map((color) => (
                      <button
                        key={color.id}
                        type="button"
                        aria-label={`${color.label} runner`}
                        aria-pressed={runnerColorId === color.id}
                        title={color.label}
                        onClick={(e) => {
                          e.stopPropagation();
                          selectRunnerColor(color.id);
                        }}
                        className={`h-8 w-8 cursor-pointer rounded-full border-2 transition-transform hover:scale-110 active:scale-95 ${
                          runnerColorId === color.id ? "scale-110 border-white ring-2 ring-cyan-400/70" : "border-slate-700/80"
                        } ${focusRing}`}
                        style={{ backgroundColor: color.main, boxShadow: runnerColorId === color.id ? `0 0 14px ${color.glow}` : undefined }}
                      />
                    ))}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    startGame();
                  }}
                  className={`mt-4 w-full cursor-pointer touch-manipulation rounded-full bg-emerald-500 px-6 py-3 text-xl font-black text-slate-950 shadow-[0_0_20px_rgba(16,185,129,0.5)] transition-transform hover:scale-[1.02] hover:bg-emerald-400 active:scale-95 ${focusRing}`}
                >
                  INITIALIZE
                </button>
                <p className="mt-2 text-[10px] text-slate-500">Best on this device: {highScore}</p>
              </div>
            </div>
          )}

          {/* Game Over Overlay */}
          {gameState === "gameover" && (
            <div className="absolute inset-0 z-10 flex flex-col items-center justify-center overflow-y-auto bg-rose-950/80 p-4 backdrop-blur-sm">
              <h2 className="mb-2 text-center text-3xl font-black text-rose-500 drop-shadow-[0_0_15px_rgba(244,63,94,0.8)] sm:text-5xl md:text-6xl">
                SYSTEM FAILURE
              </h2>
              <p className="mb-6 text-center text-base text-slate-100 sm:mb-10 sm:text-xl">
                Run Score: <span className="font-bold text-emerald-400">{score}</span>
              </p>
              <div className="flex w-full max-w-sm flex-col gap-2 sm:flex-row">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    startGame();
                  }}
                  className={`flex-1 cursor-pointer touch-manipulation rounded-full bg-white px-6 py-3 text-lg font-black text-rose-900 shadow-xl transition-transform hover:scale-105 active:scale-95 sm:text-xl ${focusRing}`}
                >
                  REBOOT SYSTEM
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setGameState("start");
                  }}
                  className={`cursor-pointer rounded-full border border-slate-600/70 bg-slate-900/80 px-5 py-3 text-sm font-bold text-slate-200 transition-colors hover:border-cyan-400 ${focusRing}`}
                >
                  Settings
                </button>
              </div>
            </div>
          )}
        </div>

        <p className="text-center text-[10px] tracking-wide text-slate-500 sm:text-xs">
          Space / ↑ jump · ↓ duck · hold Space + → air-walk · F fullscreen
        </p>
      </div>

      {/* How to Play Modal */}
      {showHowTo && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/75 p-3 backdrop-blur-sm sm:p-5"
          onClick={closeHowTo}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="runner-how-title"
            onClick={(event) => event.stopPropagation()}
            className="max-h-[92dvh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-slate-700 bg-slate-900 p-5 text-slate-100 shadow-2xl shadow-black/50 sm:p-7"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.28em] text-cyan-400">Field manual</p>
                <h2 id="runner-how-title" className="mt-1 text-2xl font-black uppercase tracking-widest sm:text-3xl">
                  How to play
                </h2>
                <p className="mt-1 text-[11px] text-slate-400">Press Esc, tap outside, or use Got It to close.</p>
              </div>
              <button
                ref={closeHowToRef}
                type="button"
                onClick={closeHowTo}
                aria-label="Close how to play"
                title="Close"
                className={`flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-slate-700 bg-slate-800 text-slate-300 transition-colors hover:border-cyan-400 hover:text-cyan-300 ${focusRing}`}
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              <section className="rounded-2xl border border-slate-800 bg-slate-950/60 p-4">
                <h3 className="text-sm font-bold text-emerald-400">Controls</h3>
                <ul className="mt-2 space-y-2 text-xs leading-relaxed text-slate-300 sm:text-sm">
                  <li>
                    <strong className="text-slate-100">Jump:</strong> Space or ↑. Tap the left side of the arena on mobile.
                  </li>
                  <li>
                    <strong className="text-slate-100">Double jump:</strong> press Space / ↑ again while airborne.
                  </li>
                  <li>
                    <strong className="text-slate-100">Duck:</strong> hold ↓ (or S), or hold the on-screen DUCK button, to slip under floating obstacles.
                  </li>
                  <li>
                    <strong className="text-slate-100">Air-walk:</strong> hold Space + → (or tap and hold the right side of the arena) to glide briefly.
                  </li>
                  <li>
                    <strong className="text-slate-100">Fullscreen:</strong> press F or use the fullscreen button.
                  </li>
                </ul>
              </section>

              <section className="rounded-2xl border border-slate-800 bg-slate-950/60 p-4">
                <h3 className="text-sm font-bold text-cyan-400">Objective</h3>
                <p className="mt-2 text-xs leading-relaxed text-slate-300 sm:text-sm">
                  Dodge every obstacle and survive as long as possible. Each obstacle you clear earns 10 points — beat
                  your high score, which is saved on this device.
                </p>
                <h3 className="mt-4 text-sm font-bold text-cyan-400">Difficulty &amp; modes</h3>
                <p className="mt-2 text-xs leading-relaxed text-slate-300 sm:text-sm">
                  Easy starts at 0.8×, Normal at 1.0×, and Hard at 1.5×. Starting speed, obstacle spawn intervals, and
                  acceleration all scale with your choice. Day and night modes change the art only, never the fairness.
                </p>
              </section>
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
              <p className="text-[11px] text-slate-500">Runner color and theme are saved automatically.</p>
              <button
                type="button"
                onClick={closeHowTo}
                className={`cursor-pointer rounded-full bg-emerald-500 px-6 py-2.5 text-sm font-black text-slate-950 transition-transform hover:scale-105 hover:bg-emerald-400 active:scale-95 ${focusRing}`}
              >
                Got it
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
