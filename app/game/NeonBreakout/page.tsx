// file: app/game/NeonBreakout/page.tsx

"use client";

import Link from "next/link";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { ArrowLeft, Heart, Pause, Play, RotateCcw, Trophy, Volume2, VolumeX } from "lucide-react";

type GameState = "start" | "playing" | "paused" | "levelclear" | "gameover" | "victory";
type PowerType = "wide" | "life" | "multi" | "slow" | "fire";

interface Brick {
  x: number;
  y: number;
  w: number;
  h: number;
  hp: number;
  maxHp: number;
  color: string;
  value: number;
}

interface Ball {
  x: number;
  y: number;
  dx: number;
  dy: number;
  r: number;
  fire: boolean;
}

interface PowerUp {
  x: number;
  y: number;
  vy: number;
  type: PowerType;
  w: number;
  h: number;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  color: string;
  size: number;
}

interface LevelDef {
  rows: number;
  cols: number;
  pattern: (r: number, c: number, rows: number, cols: number) => number; // 0 empty, 1-3 hp
  speed: number;
  paddleW: number;
}

const W = 960;
const H = 640;
const PADDLE_H = 16;
const BALL_R = 8;
const BRICK_PAD = 6;
const BRICK_TOP = 78;
const MAX_LEVEL = 150;
const STORAGE_HIGH = "neon-breakout-high-v2";
const STORAGE_MAX_LEVEL = "neon-breakout-max-level-v2";

const POWER_META: Record<PowerType, { label: string; color: string; bg: string }> = {
  wide: { label: "W", color: "#22d3ee", bg: "rgba(34,211,238,0.2)" },
  life: { label: "+", color: "#f43f5e", bg: "rgba(244,63,94,0.2)" },
  multi: { label: "M", color: "#a78bfa", bg: "rgba(167,139,250,0.2)" },
  slow: { label: "S", color: "#34d399", bg: "rgba(52,211,153,0.2)" },
  fire: { label: "F", color: "#fb923c", bg: "rgba(251,146,60,0.2)" },
};

function clamp(n: number, a: number, b: number) { return Math.max(a, Math.min(b, n)); }

function seededRand(seed: number) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 0xffffffff; };
}

function levelDef(level: number): LevelDef {
  const t = (level - 1) / (MAX_LEVEL - 1); // 0..1
  const rows = Math.round(4 + t * 7); // 4..11
  const cols = Math.round(8 + t * 4); // 8..12
  const speed = 5.2 + t * 4.8; // 5.2..10
  const paddleW = Math.round(150 - t * 55); // 150..95
  const patternIndex = (level - 1) % 12;
  const rand = seededRand(level * 9973);

  const pattern = (r: number, c: number, rr: number, cc: number): number => {
    // base patterns
    let on = true;
    const midC = (cc - 1) / 2;
    const midR = (rr - 1) / 2;
    const dx = Math.abs(c - midC);
    const dy = Math.abs(r - midR);
    switch (patternIndex) {
      case 0: on = true; break; // full
      case 1: on = (r + c) % 2 === 0; break; // checker
      case 2: on = c >= r && c < cc - r; break; // pyramid
      case 3: on = dx + dy <= Math.min(midC, midR) + 1.5; break; // diamond
      case 4: on = r % 2 === 0 || c % 3 !== 1; break; // stripes/gaps
      case 5: on = !(r === Math.floor(midR) && Math.abs(c - midC) < 2); break; // tunnel
      case 6: on = (r * 3 + c) % 4 !== 0; break; // sparse
      case 7: on = dx <= midC - dy * 0.6; break; // triangle
      case 8: on = !((r % 3 === 1) && (c % 3 === 1)); break; // grid
      case 9: on = (r < rr / 2) ? (c + r) % 3 !== 0 : (c - r) % 3 !== 0; break; // weave
      case 10: on = Math.abs(dx - dy) < 2.2; break; // X bands
      case 11: on = rand() > 0.18; break; // random-ish
    }
    if (!on) return 0;
    // hp assignment
    const roll = rand();
    if (level <= 15) return 1;
    if (level <= 40) return roll < 0.2 ? 2 : 1;
    if (level <= 75) return roll < 0.15 ? 3 : roll < 0.4 ? 2 : 1;
    if (level <= 110) return roll < 0.25 ? 3 : roll < 0.55 ? 2 : 1;
    return roll < 0.35 ? 3 : roll < 0.7 ? 2 : 1;
  };

  return { rows, cols, pattern, speed, paddleW };
}

function buildBricks(level: number): Brick[] {
  const def = levelDef(level);
  const { rows, cols, pattern } = def;
  const pad = BRICK_PAD;
  const totalPadX = pad * (cols - 1);
  const marginX = 40;
  const bw = Math.floor((W - marginX * 2 - totalPadX) / cols);
  const bh = clamp(Math.floor((H * 0.32) / rows) - pad, 14, 28);
  const gridW = cols * bw + totalPadX;
  const offsetX = Math.floor((W - gridW) / 2);
  const bricks: Brick[] = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const hp = pattern(r, c, rows, cols);
      if (hp <= 0) continue;
      const hue = (level * 17 + r * 28 + c * 9) % 360;
      const color = hp === 1 ? `hsl(${hue} 85% 58%)` : hp === 2 ? `hsl(${(hue + 35) % 360} 85% 55%)` : `hsl(${(hue + 70) % 360} 80% 52%)`;
      bricks.push({
        x: offsetX + c * (bw + pad),
        y: BRICK_TOP + r * (bh + pad),
        w: bw,
        h: bh,
        hp,
        maxHp: hp,
        color,
        value: hp * 10 + Math.floor(level / 10),
      });
    }
  }
  return bricks;
}

function makeBall(paddleX: number, paddleW: number, speed: number): Ball {
  return {
    x: paddleX + paddleW / 2,
    y: H - 60,
    dx: speed * (Math.random() > 0.5 ? 0.6 : -0.6),
    dy: -speed,
    r: BALL_R,
    fire: false,
  };
}

export default function NeonBreakout() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const rafRef = useRef(0);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const mutedRef = useRef(false);

  const [gameState, setGameState] = useState<GameState>("start");
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [level, setLevel] = useState(1);
  const [maxLevelReached, setMaxLevelReached] = useState(1);
  const [muted, setMuted] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => { mutedRef.current = muted; }, [muted]);

  type SoundName = "paddle" | "brick" | "break" | "power" | "lose" | "clear" | "win";
  const sound = useCallback((name: SoundName) => {
    if (mutedRef.current) return;
    try {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AC) return;
      if (!audioCtxRef.current) audioCtxRef.current = new AC();
      const ac = audioCtxRef.current;
      if (ac.state === "suspended") void ac.resume();
      const presets: Record<SoundName, { freq: number; to: number; dur: number; type: OscillatorType; gain: number }> = {
        paddle: { freq: 300, to: 380, dur: 0.06, type: "square", gain: 0.05 },
        brick: { freq: 520, to: 460, dur: 0.05, type: "triangle", gain: 0.04 },
        break: { freq: 680, to: 320, dur: 0.12, type: "sawtooth", gain: 0.055 },
        power: { freq: 420, to: 880, dur: 0.2, type: "sine", gain: 0.08 },
        lose: { freq: 300, to: 90, dur: 0.35, type: "sawtooth", gain: 0.08 },
        clear: { freq: 520, to: 1040, dur: 0.35, type: "triangle", gain: 0.08 },
        win: { freq: 620, to: 1240, dur: 0.5, type: "sine", gain: 0.09 },
      };
      const p = presets[name];
      const now = ac.currentTime;
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      osc.type = p.type;
      osc.frequency.setValueAtTime(p.freq, now);
      osc.frequency.exponentialRampToValueAtTime(Math.max(p.to, 1), now + p.dur);
      gain.gain.setValueAtTime(p.gain, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + p.dur);
      osc.connect(gain);
      gain.connect(ac.destination);
      osc.start(now);
      osc.stop(now + p.dur + 0.02);
    } catch {}
  }, []);

  const engine = useRef({
    paddleX: W / 2 - 75,
    paddleW: 150,
    balls: [] as Ball[],
    bricks: [] as Brick[],
    particles: [] as Particle[],
    powers: [] as PowerUp[],
    keys: { left: false, right: false },
    score: 0,
    lives: 3,
    level: 1,
    lastTime: 0,
    powerTimers: { wide: 0, slow: 0, fire: 0 },
    launched: false,
  });

  useEffect(() => {
    try {
      const hs = localStorage.getItem(STORAGE_HIGH);
      const ml = localStorage.getItem(STORAGE_MAX_LEVEL);
      if (hs) setHighScore(Number(hs) || 0);
      if (ml) setMaxLevelReached(clamp(Number(ml) || 1, 1, MAX_LEVEL));
    } catch {}
  }, []);

  useEffect(() => {
    const onFs = () => setIsFullscreen(!!document.fullscreenElement);
    document.addEventListener("fullscreenchange", onFs);
    return () => document.removeEventListener("fullscreenchange", onFs);
  }, []);

  const persist = useCallback((s: number, lv: number) => {
    try {
      const hs = Math.max(Number(localStorage.getItem(STORAGE_HIGH) || 0), s);
      localStorage.setItem(STORAGE_HIGH, String(hs));
      setHighScore(hs);
      const ml = Math.max(Number(localStorage.getItem(STORAGE_MAX_LEVEL) || 1), lv);
      localStorage.setItem(STORAGE_MAX_LEVEL, String(ml));
      setMaxLevelReached(ml);
    } catch {}
  }, []);

  const resetLevel = useCallback((lv: number, keepScore: number, keepLives: number) => {
    const def = levelDef(lv);
    const e = engine.current;
    e.level = lv;
    e.score = keepScore;
    e.lives = keepLives;
    e.paddleW = def.paddleW;
    e.paddleX = W / 2 - def.paddleW / 2;
    e.bricks = buildBricks(lv);
    e.particles = [];
    e.powers = [];
    e.powerTimers = { wide: 0, slow: 0, fire: 0 };
    e.balls = [makeBall(e.paddleX, e.paddleW, def.speed)];
    e.launched = false;
    setLevel(lv);
    setScore(keepScore);
    setLives(keepLives);
  }, []);

  const startGame = useCallback((fromLevel = 1) => {
    resetLevel(fromLevel, 0, 3);
    setGameState("playing");
  }, [resetLevel]);

  const startNextLevel = useCallback(() => {
    const e = engine.current;
    const next = e.level + 1;
    if (next > MAX_LEVEL) {
      setGameState("victory");
      persist(e.score, MAX_LEVEL);
      sound("win");
      return;
    }
    resetLevel(next, e.score, e.lives);
    setGameState("playing");
  }, [persist, resetLevel, sound]);

  const spawnParticles = (x: number, y: number, color: string, count: number) => {
    const parts = engine.current.particles;
    for (let i = 0; i < count; i++) {
      parts.push({ x, y, vx: (Math.random() - 0.5) * 7, vy: (Math.random() - 0.5) * 7, life: 1, color, size: Math.random() * 3 + 1.5 });
    }
  };

  const dropPower = (x: number, y: number) => {
    if (Math.random() > 0.22) return;
    const types: PowerType[] = ["wide", "multi", "slow", "fire", "life"];
    const weights = [28, 24, 20, 18, 10];
    const total = weights.reduce((a, b) => a + b, 0);
    let r = Math.random() * total;
    let chosen: PowerType = "wide";
    for (let i = 0; i < types.length; i++) { r -= weights[i]; if (r <= 0) { chosen = types[i]; break; } }
    engine.current.powers.push({ x: x - 14, y, vy: 2.2, type: chosen, w: 28, h: 28 });
  };

  const applyPower = (type: PowerType) => {
    const e = engine.current;
    if (type === "wide") {
      e.powerTimers.wide = 900; // frames ~15s
      e.paddleW = Math.min(levelDef(e.level).paddleW + 70, 260);
    } else if (type === "life") {
      e.lives = Math.min(e.lives + 1, 5);
      setLives(e.lives);
    } else if (type === "multi") {
      const src = e.balls[0];
      if (src) {
        const speed = Math.sqrt(src.dx * src.dx + src.dy * src.dy) || levelDef(e.level).speed;
        for (let i = 0; i < 2; i++) {
          const angle = (Math.random() * 0.8 + 0.2) * Math.PI;
          e.balls.push({ x: src.x, y: src.y, dx: Math.cos(angle) * speed * (i === 0 ? 1 : -1), dy: -Math.abs(Math.sin(angle) * speed), r: BALL_R, fire: src.fire });
        }
      }
    } else if (type === "slow") {
      if (e.powerTimers.slow === 0) e.balls.forEach((b) => { b.dx *= 0.7; b.dy *= 0.7; });
      e.powerTimers.slow = 720;
    } else if (type === "fire") {
      e.powerTimers.fire = 600;
      e.balls.forEach((b) => { b.fire = true; });
    }
  };

  const loseLife = () => {
    const e = engine.current;
    e.lives -= 1;
    setLives(e.lives);
    sound("lose");
    e.powers = [];
    e.powerTimers = { wide: 0, slow: 0, fire: 0 };
    e.paddleW = levelDef(e.level).paddleW;
    if (e.lives <= 0) {
      setGameState("gameover");
      persist(e.score, e.level);
      return;
    }
    e.balls = [makeBall(e.paddleX, e.paddleW, levelDef(e.level).speed)];
    e.launched = false;
  };

  useEffect(() => {
    if (gameState !== "playing") return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const tick = () => {
      const e = engine.current;
      // timers
      if (e.powerTimers.wide > 0) { e.powerTimers.wide--; if (e.powerTimers.wide === 0) e.paddleW = levelDef(e.level).paddleW; }
      if (e.powerTimers.slow > 0) { e.powerTimers.slow--; if (e.powerTimers.slow === 0) e.balls.forEach((b) => { b.dx /= 0.7; b.dy /= 0.7; }); }
      if (e.powerTimers.fire > 0) { e.powerTimers.fire--; if (e.powerTimers.fire === 0) e.balls.forEach((b) => b.fire = false); }

      // paddle
      const paddleSpeed = 10;
      if (e.keys.left) e.paddleX -= paddleSpeed;
      if (e.keys.right) e.paddleX += paddleSpeed;
      e.paddleX = clamp(e.paddleX, 0, W - e.paddleW);

      const paddleY = H - 36;

      // launch
      if (!e.launched) {
        for (const b of e.balls) { b.x = e.paddleX + e.paddleW / 2; b.y = paddleY - b.r - 2; }
      } else {
        // balls
        for (let bi = e.balls.length - 1; bi >= 0; bi--) {
          const b = e.balls[bi];
          b.x += b.dx;
          b.y += b.dy;
          if (b.x - b.r < 0) { b.x = b.r; b.dx = Math.abs(b.dx); }
          if (b.x + b.r > W) { b.x = W - b.r; b.dx = -Math.abs(b.dx); }
          if (b.y - b.r < 0) { b.y = b.r; b.dy = Math.abs(b.dy); }

          // paddle
          if (b.dy > 0 && b.y + b.r >= paddleY && b.y - b.r <= paddleY + PADDLE_H && b.x >= e.paddleX - 4 && b.x <= e.paddleX + e.paddleW + 4) {
            b.y = paddleY - b.r;
            b.dy = -Math.abs(b.dy);
            const hit = (b.x - (e.paddleX + e.paddleW / 2)) / (e.paddleW / 2);
            const speed = clamp(Math.sqrt(b.dx * b.dx + b.dy * b.dy) + 0.05, 4, 13);
            b.dx = hit * speed * 0.9;
            b.dy = -Math.sqrt(Math.max(speed * speed - b.dx * b.dx, 1));
            spawnParticles(b.x, paddleY, "#22d3ee", 6);
            sound("paddle");
          }

          // bottom
          if (b.y - b.r > H) {
            e.balls.splice(bi, 1);
            continue;
          }

          // bricks
          for (let i = 0; i < e.bricks.length; i++) {
            const br = e.bricks[i];
            if (b.x + b.r < br.x || b.x - b.r > br.x + br.w || b.y + b.r < br.y || b.y - b.r > br.y + br.h) continue;
            if (!b.fire) {
              // reflect based on overlap
              const overlapX = Math.min(b.x + br.w - (b.x - b.r), (b.x + b.r) - br.x);
              const overlapY = Math.min(b.y + br.h - (b.y - b.r), (b.y + b.r) - br.y);
              if (overlapX < overlapY) b.dx = -b.dx; else b.dy = -b.dy;
            }
            br.hp -= 1;
            if (br.hp <= 0) {
              e.score += br.value;
              setScore(e.score);
              spawnParticles(br.x + br.w / 2, br.y + br.h / 2, br.color, 14);
              dropPower(br.x + br.w / 2, br.y + br.h);
              sound("break");
              e.bricks.splice(i, 1);
              i--;
            } else {
              spawnParticles(b.x, b.y, br.color, 5);
              sound("brick");
            }
            if (!b.fire) break;
          }
        }

        if (e.balls.length === 0) {
          loseLife();
          if (engine.current.lives <= 0) { draw(ctx); return; }
        }
      }

      // powers
      for (let i = e.powers.length - 1; i >= 0; i--) {
        const p = e.powers[i];
        p.y += p.vy;
        if (p.y > H) { e.powers.splice(i, 1); continue; }
        if (p.y + p.h >= paddleY && p.y <= paddleY + PADDLE_H && p.x + p.w >= e.paddleX && p.x <= e.paddleX + e.paddleW) {
          applyPower(p.type);
          spawnParticles(p.x + p.w / 2, p.y, POWER_META[p.type].color, 10);
          sound("power");
          e.powers.splice(i, 1);
        }
      }

      // particles
      for (let i = e.particles.length - 1; i >= 0; i--) {
        const p = e.particles[i];
        p.x += p.vx; p.y += p.vy; p.vy += 0.03; p.life -= 0.025;
        if (p.life <= 0) e.particles.splice(i, 1);
      }

      // level clear
      if (e.bricks.length === 0) {
        setGameState("levelclear");
        persist(e.score, e.level);
        sound("clear");
        draw(ctx);
        return;
      }

      draw(ctx);
      rafRef.current = requestAnimationFrame(tick);
    };

    const draw = (ctx: CanvasRenderingContext2D) => {
      const e = engine.current;
      // bg
      const g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, "#0b1220");
      g.addColorStop(1, "#111827");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);

      // subtle grid
      ctx.strokeStyle = "rgba(148,163,184,0.06)";
      ctx.lineWidth = 1;
      for (let x = 0; x < W; x += 48) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
      for (let y = 0; y < H; y += 48) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }

      // bricks
      for (const br of e.bricks) {
        ctx.fillStyle = br.color;
        ctx.shadowBlur = 10;
        ctx.shadowColor = br.color;
        roundRect(ctx, br.x, br.y, br.w, br.h, 6);
        ctx.fill();
        ctx.shadowBlur = 0;
        ctx.fillStyle = "rgba(255,255,255,0.18)";
        roundRect(ctx, br.x + 2, br.y + 2, br.w - 4, Math.max(4, br.h * 0.25), 4);
        ctx.fill();
        if (br.maxHp > 1) {
          ctx.fillStyle = "rgba(0,0,0,0.35)";
          roundRect(ctx, br.x + 4, br.y + br.h - 8, br.w - 8, 4, 2);
          ctx.fill();
          ctx.fillStyle = "#fff";
          roundRect(ctx, br.x + 4, br.y + br.h - 8, (br.w - 8) * (br.hp / br.maxHp), 4, 2);
          ctx.fill();
        }
      }

      // paddle
      const paddleY = H - 36;
      ctx.shadowBlur = 18;
      ctx.shadowColor = "#22d3ee";
      const pg = ctx.createLinearGradient(e.paddleX, 0, e.paddleX + e.paddleW, 0);
      pg.addColorStop(0, "#06b6d4");
      pg.addColorStop(1, "#67e8f9");
      ctx.fillStyle = pg;
      roundRect(ctx, e.paddleX, paddleY, e.paddleW, PADDLE_H, 8);
      ctx.fill();
      ctx.shadowBlur = 0;

      // powers
      for (const p of e.powers) {
        const m = POWER_META[p.type];
        ctx.fillStyle = m.bg;
        ctx.strokeStyle = m.color;
        ctx.lineWidth = 2;
        roundRect(ctx, p.x, p.y, p.w, p.h, 8);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = m.color;
        ctx.font = "bold 14px system-ui, sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(m.label, p.x + p.w / 2, p.y + p.h / 2 + 0.5);
      }

      // balls
      for (const b of e.balls) {
        ctx.shadowBlur = b.fire ? 22 : 14;
        ctx.shadowColor = b.fire ? "#fb923c" : "#e2e8f0";
        ctx.fillStyle = b.fire ? "#fdba74" : "#ffffff";
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.shadowBlur = 0;

      // particles
      for (const p of e.particles) {
        ctx.globalAlpha = Math.max(0, p.life);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // launch hint
      if (!e.launched && gameState === "playing") {
        ctx.fillStyle = "rgba(226,232,240,0.85)";
        ctx.font = "600 16px system-ui, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("Tap / Click / Press Space to launch", W / 2, H / 2 + 40);
      }
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gameState]);

  // keyboard
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft" || e.key.toLowerCase() === "a") engine.current.keys.left = true;
      if (e.key === "ArrowRight" || e.key.toLowerCase() === "d") engine.current.keys.right = true;
      if (e.code === "Space") {
        e.preventDefault();
        if (gameState === "playing") engine.current.launched = true;
        else if (gameState === "start") startGame(1);
        else if (gameState === "levelclear") startNextLevel();
        else if (gameState === "gameover") startGame(1);
        else if (gameState === "victory") startGame(1);
      }
      if (e.key.toLowerCase() === "p") {
        if (gameState === "playing") setGameState("paused");
        else if (gameState === "paused") setGameState("playing");
      }
    };
    const up = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft" || e.key.toLowerCase() === "a") engine.current.keys.left = false;
      if (e.key === "ArrowRight" || e.key.toLowerCase() === "d") engine.current.keys.right = false;
    };
    window.addEventListener("keydown", down, { passive: false });
    window.addEventListener("keyup", up);
    return () => { window.removeEventListener("keydown", down); window.removeEventListener("keyup", up); };
  }, [gameState, startGame, startNextLevel]);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const scaleX = W / rect.width;
    const x = (e.clientX - rect.left) * scaleX - engine.current.paddleW / 2;
    engine.current.paddleX = clamp(x, 0, W - engine.current.paddleW);
  };

  const toggleFullScreen = () => {
    if (!document.fullscreenElement) containerRef.current?.requestFullscreen().catch(() => {});
    else document.exitFullscreen().catch(() => {});
  };

  const overlayBtn = "px-7 py-3 rounded-full font-black text-lg transition hover:scale-[1.03] active:scale-95";

  return (
    <div className="min-h-[100dvh] w-full bg-slate-950 text-slate-100 flex flex-col items-center px-2 sm:px-4 py-3 sm:py-4 select-none">
      <div className="w-full max-w-7xl flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Link href="/game" className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-slate-400 hover:text-cyan-300 transition">
            <ArrowLeft size={16} /> Back to Arcade
          </Link>
          <div className="flex items-center gap-2">
            <button onClick={() => setMuted((m) => !m)} className="p-2 rounded-lg border border-slate-700 bg-slate-900 hover:bg-slate-800" aria-label={muted ? "Unmute" : "Mute"}>
              {muted ? <VolumeX size={18} /> : <Volume2 size={18} />}
            </button>
            <button onClick={() => (gameState === "playing" ? setGameState("paused") : gameState === "paused" ? setGameState("playing") : null)} className="p-2 rounded-lg border border-slate-700 bg-slate-900 hover:bg-slate-800 disabled:opacity-40" disabled={gameState !== "playing" && gameState !== "paused"} aria-label="Pause">
              {gameState === "paused" ? <Play size={18} /> : <Pause size={18} />}
            </button>
            <button onClick={toggleFullScreen} className="p-2 rounded-lg border border-slate-700 bg-slate-900 hover:bg-slate-800" aria-label="Fullscreen">
              <svg className="w-[18px] h-[18px]" fill="currentColor" viewBox="0 0 24 24"><path d="M7 14H5v5h5v-2H7v-3zm-2-4h2V7h3V5H5v5zm12 7h-3v2h5v-5h-2v3zM14 5v2h3v3h2V5h-5z"/></svg>
            </button>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-2">
          <div>
            <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-sky-400 to-fuchsia-400">NEON BREAKOUT</h1>
            <p className="text-xs sm:text-sm text-slate-400">150 levels • power-ups • lives • mobile & desktop</p>
          </div>
          <div className="flex flex-wrap gap-2 text-xs sm:text-sm font-bold">
            <div className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-cyan-300">SCORE {score}</div>
            <div className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-amber-300">HIGH {highScore}</div>
            <div className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-fuchsia-300">LEVEL {level}/{MAX_LEVEL}</div>
            <div className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-rose-300 inline-flex items-center gap-1"><Heart size={14} fill="currentColor" /> {lives}</div>
          </div>
        </div>

        <div
          ref={containerRef}
          className={`relative w-full mx-auto overflow-hidden rounded-2xl border border-slate-700 bg-slate-900 shadow-[0_0_60px_rgba(34,211,238,0.12)] touch-none ${isFullscreen ? "h-[100dvh] max-w-none rounded-none border-0" : "max-w-[min(100%,calc(100dvh-11rem)*1.5)]"}`}
          style={{ aspectRatio: `${W}/${H}` }}
          onPointerMove={handlePointerMove}
          onPointerDown={(e) => { if (gameState === "playing") engine.current.launched = true; if (gameState === "start") startGame(1); }}
        >
          <canvas ref={canvasRef} width={W} height={H} className="w-full h-full block" />

          {gameState === "start" && (
            <div onPointerDown={(e) => e.stopPropagation()} className="absolute inset-0 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4">
              <div className="bg-slate-900/95 border border-cyan-500/30 rounded-3xl p-6 sm:p-8 max-w-lg w-full text-center shadow-2xl">
                <h2 className="text-3xl sm:text-4xl font-black text-cyan-300 mb-2">READY?</h2>
                <p className="text-slate-300 text-sm sm:text-base mb-3">Break all bricks, catch falling power-ups, and clear <span className="text-cyan-300 font-bold">150 levels</span>. Don&apos;t let the ball drop.</p>
                <p className="text-slate-400 text-xs mb-5">Best level reached: <span className="text-fuchsia-300 font-bold">{maxLevelReached}</span> / {MAX_LEVEL}</p>
                <div className="grid grid-cols-2 gap-2 text-xs sm:text-sm text-left mb-6">
                  <div className="bg-slate-800/70 rounded-lg p-2.5 border border-slate-700"><span className="text-cyan-300 font-bold">W</span> Wide paddle</div>
                  <div className="bg-slate-800/70 rounded-lg p-2.5 border border-slate-700"><span className="text-violet-300 font-bold">M</span> Multi-ball</div>
                  <div className="bg-slate-800/70 rounded-lg p-2.5 border border-slate-700"><span className="text-emerald-300 font-bold">S</span> Slow ball</div>
                  <div className="bg-slate-800/70 rounded-lg p-2.5 border border-slate-700"><span className="text-orange-300 font-bold">F</span> Fire ball</div>
                  <div className="bg-slate-800/70 rounded-lg p-2.5 border border-slate-700 col-span-2"><span className="text-rose-300 font-bold">+</span> Extra life (max 5)</div>
                </div>
                <button onClick={() => startGame(1)} className={`${overlayBtn} bg-cyan-400 text-slate-950 w-full`}>START GAME</button>
                {maxLevelReached > 1 && (
                  <button onClick={() => startGame(maxLevelReached)} className={`${overlayBtn} bg-fuchsia-500 text-white w-full mt-2`}>CONTINUE LEVEL {maxLevelReached}</button>
                )}
                <p className="text-slate-500 text-xs mt-3">Move: Arrow/A-D or drag/touch • Launch: Space/Click • Pause: P</p>
              </div>
            </div>
          )}

          {gameState === "paused" && (
            <div className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
              <div className="bg-slate-900/95 border border-slate-600 rounded-3xl p-6 sm:p-8 text-center max-w-sm w-full">
                <h2 className="text-3xl font-black mb-4">PAUSED</h2>
                <div className="flex flex-col gap-3">
                  <button onClick={() => setGameState("playing")} className={`${overlayBtn} bg-cyan-400 text-slate-950`}>RESUME</button>
                  <button onClick={() => startGame(1)} className={`${overlayBtn} bg-slate-700 text-white`}>RESTART</button>
                </div>
              </div>
            </div>
          )}

          {gameState === "levelclear" && (
            <div className="absolute inset-0 bg-emerald-950/70 backdrop-blur-sm flex items-center justify-center p-4">
              <div className="bg-slate-900/95 border border-emerald-500/40 rounded-3xl p-6 sm:p-8 text-center max-w-sm w-full">
                <Trophy className="mx-auto text-emerald-400 mb-2" size={40} />
                <h2 className="text-3xl font-black text-emerald-300 mb-1">LEVEL {level} CLEAR!</h2>
                <p className="text-slate-300 mb-5">Score: <span className="text-cyan-300 font-bold">{score}</span></p>
                <button onClick={startNextLevel} className={`${overlayBtn} bg-emerald-400 text-slate-950 w-full`}>
                  {level >= MAX_LEVEL ? "CLAIM VICTORY" : `NEXT LEVEL ${level + 1}`}
                </button>
              </div>
            </div>
          )}

          {gameState === "gameover" && (
            <div className="absolute inset-0 bg-rose-950/75 backdrop-blur-sm flex items-center justify-center p-4">
              <div className="bg-slate-900/95 border border-rose-500/40 rounded-3xl p-6 sm:p-8 text-center max-w-sm w-full">
                <h2 className="text-3xl sm:text-4xl font-black text-rose-400 mb-2">GAME OVER</h2>
                <p className="text-slate-300 mb-1">Reached Level <span className="font-bold text-fuchsia-300">{level}</span></p>
                <p className="text-slate-300 mb-5">Score: <span className="font-bold text-cyan-300">{score}</span></p>
                <button onClick={() => startGame(1)} className={`${overlayBtn} bg-rose-400 text-slate-950 w-full inline-flex items-center justify-center gap-2`}>
                  <RotateCcw size={18} /> TRY AGAIN
                </button>
              </div>
            </div>
          )}

          {gameState === "victory" && (
            <div className="absolute inset-0 bg-amber-950/75 backdrop-blur-sm flex items-center justify-center p-4">
              <div className="bg-slate-900/95 border border-amber-500/40 rounded-3xl p-6 sm:p-8 text-center max-w-sm w-full">
                <h2 className="text-3xl sm:text-4xl font-black text-amber-300 mb-2">YOU WIN!</h2>
                <p className="text-slate-300 mb-1">All {MAX_LEVEL} levels cleared!</p>
                <p className="text-slate-300 mb-5">Final Score: <span className="font-bold text-cyan-300">{score}</span></p>
                <button onClick={() => startGame(1)} className={`${overlayBtn} bg-amber-400 text-slate-950 w-full`}>PLAY AGAIN</button>
              </div>
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-[11px] sm:text-xs text-slate-500">
          <span>← → / A D or Drag to move</span>
          <span>Space/Click to launch</span>
          <span>P to pause</span>
          <span>Catch power-ups for boosts</span>
        </div>
      </div>
    </div>
  );
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}
