"use client";

import Link from "next/link";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Clock3,
  CircleHelp,
  CloudLightning,
  Heart,
  Keyboard,
  Maximize2,
  Minimize2,
  MousePointer2,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Target,
  Trophy,
  Wind,
  X,
  Zap,
} from "lucide-react";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from "react";

type Phase = "ready" | "playing" | "paused" | "over";
type FinishReason = "time" | "crashed";
type RoundReason = FinishReason | null;
type Direction = "up" | "down" | "left" | "right";

interface Point {
  x: number;
  y: number;
}

interface Orb extends Point {
  r: number;
  phase: number;
}

interface Ring extends Point {
  r: number;
  rotation: number;
  phase: number;
}

interface Storm extends Point {
  r: number;
  phase: number;
}

interface Particle extends Point {
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
}

interface Petal extends Point {
  size: number;
  speed: number;
  drift: number;
  rot: number;
  spin: number;
  colorIndex: number;
}

interface Kite extends Point {
  vx: number;
  vy: number;
  angle: number;
  tail: Point[];
}

interface Engine {
  phase: Phase;
  view: { w: number; h: number };
  lastTime: number;
  ambient: number;
  elapsed: number;
  hudClock: number;
  score: number;
  combo: number;
  comboTimer: number;
  lives: number;
  invulnerable: number;
  highScore: number;
  wind: number;
  windTime: number;
  gust: number;
  gustTarget: number;
  gustTimer: number;
  kite: Kite;
  orbs: Orb[];
  rings: Ring[];
  storms: Storm[];
  particles: Particle[];
  petals: Petal[];
  timers: { orb: number; ring: number; storm: number };
  keys: Record<Direction, boolean>;
  pad: Record<Direction, boolean>;
  pointer: { active: boolean; x: number; y: number; type: string };
  flash: number;
  shake: number;
  reason: RoundReason;
  seeded: boolean;
}

interface HudState {
  phase: Phase;
  score: number;
  combo: number;
  lives: number;
  timeLeft: number;
  wind: number;
  highScore: number;
  reason: RoundReason;
}

interface Palette {
  skyTop: string;
  skyMid: string;
  skyBottom: string;
  sun: string;
  sunGlow: string;
  haze: string;
  hillBack: string;
  hillFront: string;
  cloud: string;
  cloudShadow: string;
  petals: string[];
  orb: string;
  orbCore: string;
  ring: string;
  storm: string;
  stormCore: string;
  kiteA: string;
  kiteB: string;
  ink: string;
}

const ROUND_SECONDS = 60;
const STORAGE_KEY = "kite-festival-paper-winds-high-score";
const SERIF = { fontFamily: 'Georgia, "Times New Roman", serif' } as const;

const LIGHT_PALETTE: Palette = {
  skyTop: "#ffcf9f",
  skyMid: "#f2a0a6",
  skyBottom: "#8e5a91",
  sun: "#fff3d4",
  sunGlow: "rgba(255, 226, 177, 0.78)",
  haze: "rgba(255, 236, 208, 0.42)",
  hillBack: "rgba(106, 74, 138, 0.34)",
  hillFront: "rgba(74, 36, 56, 0.52)",
  cloud: "rgba(255, 233, 211, 0.82)",
  cloudShadow: "rgba(176, 106, 154, 0.35)",
  petals: ["#ffe3bd", "#ffb27a", "#f29aae", "#d7a1c9", "#fff1d8"],
  orb: "#ffd7a1",
  orbCore: "#fff9eb",
  ring: "#ffe6bd",
  storm: "#5b3355",
  stormCore: "#7d4a75",
  kiteA: "#ffb27a",
  kiteB: "#e88a9a",
  ink: "#4a2438",
};

const DARK_PALETTE: Palette = {
  skyTop: "#4a2438",
  skyMid: "#6a4a8a",
  skyBottom: "#2c1735",
  sun: "#ffe4b5",
  sunGlow: "rgba(255, 187, 139, 0.34)",
  haze: "rgba(255, 191, 163, 0.2)",
  hillBack: "rgba(176, 106, 154, 0.24)",
  hillFront: "rgba(25, 12, 30, 0.62)",
  cloud: "rgba(211, 166, 192, 0.38)",
  cloudShadow: "rgba(36, 18, 44, 0.4)",
  petals: ["#ffd7a1", "#e88a9a", "#b06a9a", "#ffb27a", "#f6e4d0"],
  orb: "#ffc990",
  orbCore: "#fff4df",
  ring: "#f7c8b4",
  storm: "#271226",
  stormCore: "#513057",
  kiteA: "#ffb27a",
  kiteB: "#e88a9a",
  ink: "#2f1730",
};

const panelClass =
  "rounded-2xl border border-white/20 bg-[#4a2438]/45 px-3 py-2 text-[#fff0df] shadow-lg shadow-[#2b1328]/20 backdrop-blur-md";
const focusClass =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ffe0b8] focus-visible:ring-offset-2 focus-visible:ring-offset-transparent";
const primaryButtonClass =
  "kf-sheen group inline-flex cursor-pointer items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#ffb27a] via-[#e88a9a] to-[#b06a9a] px-5 py-2.5 text-sm font-semibold text-[#4a2438] shadow-lg shadow-[#b06a9a]/30 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-xl hover:brightness-110 active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-40";
const secondaryButtonClass =
  "inline-flex cursor-pointer items-center justify-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-2.5 text-sm font-medium text-[#fff0df] backdrop-blur-md transition-all duration-200 hover:border-[#ffb27a]/60 hover:bg-white/20 active:scale-95 disabled:cursor-not-allowed disabled:opacity-40";

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

function randomBetween(min: number, max: number): number {
  return min + Math.random() * (max - min);
}

function distanceSq(a: Point, b: Point): number {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  return dx * dx + dy * dy;
}

function createPetals(w: number, h: number): Petal[] {
  return Array.from({ length: 38 }, (_, index) => ({
    x: Math.random() * w,
    y: Math.random() * h,
    size: randomBetween(2.5, 6.5),
    speed: randomBetween(6, 22),
    drift: randomBetween(-6, 6),
    rot: Math.random() * Math.PI * 2,
    spin: randomBetween(-1.5, 1.5),
    colorIndex: index % 5,
  }));
}

function createEngine(): Engine {
  const w = 800;
  const h = 480;
  return {
    phase: "ready",
    view: { w, h },
    lastTime: 0,
    ambient: 0,
    elapsed: 0,
    hudClock: 0,
    score: 0,
    combo: 1,
    comboTimer: 0,
    lives: 3,
    invulnerable: 0,
    highScore: 0,
    wind: 0,
    windTime: 0,
    gust: 0,
    gustTarget: 0,
    gustTimer: 2,
    kite: {
      x: w * 0.28,
      y: h * 0.5,
      vx: 0,
      vy: 0,
      angle: 0,
      tail: Array.from({ length: 14 }, (_, index) => ({
        x: w * 0.28 - index * 11,
        y: h * 0.5 + index * 4,
      })),
    },
    orbs: [],
    rings: [],
    storms: [],
    particles: [],
    petals: createPetals(w, h),
    timers: { orb: 0.4, ring: 5, storm: 2.4 },
    keys: { up: false, down: false, left: false, right: false },
    pad: { up: false, down: false, left: false, right: false },
    pointer: { active: false, x: w * 0.5, y: h * 0.5, type: "mouse" },
    flash: 0,
    shake: 0,
    reason: null,
    seeded: false,
  };
}

function snapshotHud(engine: Engine): HudState {
  return {
    phase: engine.phase,
    score: engine.score,
    combo: engine.combo,
    lives: engine.lives,
    timeLeft: Math.max(0, ROUND_SECONDS - engine.elapsed),
    wind: engine.wind,
    highScore: engine.highScore,
    reason: engine.reason,
  };
}

function resetRound(engine: Engine): void {
  const { w, h } = engine.view;
  engine.elapsed = 0;
  engine.hudClock = 0;
  engine.score = 0;
  engine.combo = 1;
  engine.comboTimer = 0;
  engine.lives = 3;
  engine.invulnerable = 0;
  engine.wind = 0;
  engine.windTime = 0;
  engine.gust = 0;
  engine.gustTarget = 0;
  engine.gustTimer = randomBetween(1.8, 3.2);
  engine.kite = {
    x: w * 0.28,
    y: h * 0.5,
    vx: 0,
    vy: 0,
    angle: 0,
    tail: Array.from({ length: 14 }, (_, index) => ({
      x: w * 0.28 - index * 11,
      y: h * 0.5 + index * 4,
    })),
  };
  engine.orbs = [];
  engine.rings = [];
  engine.storms = [];
  engine.particles = [];
  engine.timers = { orb: 0.35, ring: randomBetween(4.5, 6), storm: randomBetween(2.2, 3.4) };
  engine.keys = { up: false, down: false, left: false, right: false };
  engine.pad = { up: false, down: false, left: false, right: false };
  engine.pointer.active = false;
  engine.flash = 0;
  engine.shake = 0;
  engine.reason = null;
}

function burst(engine: Engine, x: number, y: number, color: string, count: number, power: number): void {
  for (let index = 0; index < count; index += 1) {
    const angle = Math.random() * Math.PI * 2;
    const speed = randomBetween(power * 0.35, power);
    const life = randomBetween(0.45, 1.05);
    engine.particles.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life,
      maxLife: life,
      size: randomBetween(1.8, 4.6),
      color,
    });
  }
  if (engine.particles.length > 220) {
    engine.particles.splice(0, engine.particles.length - 220);
  }
}

function spawnOrbs(engine: Engine): void {
  const { w, h } = engine.view;
  const count = 2 + Math.floor(Math.random() * 3);
  const baseY = randomBetween(h * 0.2, h * 0.74);
  for (let index = 0; index < count; index += 1) {
    engine.orbs.push({
      x: w + 44 + index * 44,
      y: clamp(baseY + Math.sin(index * 0.95) * 34, 54, h - 58),
      r: randomBetween(9, 13),
      phase: Math.random() * Math.PI * 2,
    });
  }
}

function spawnRing(engine: Engine): void {
  const { w, h } = engine.view;
  engine.rings.push({
    x: w + 60,
    y: randomBetween(h * 0.22, h * 0.72),
    r: clamp(w * 0.052, 30, 46),
    rotation: randomBetween(-0.25, 0.25),
    phase: Math.random() * Math.PI * 2,
  });
}

function spawnStorm(engine: Engine): void {
  const { w, h } = engine.view;
  engine.storms.push({
    x: w + 70,
    y: randomBetween(h * 0.24, h * 0.72),
    r: clamp(w * 0.044, 25, 38),
    phase: Math.random() * Math.PI * 2,
  });
}

function updatePetals(engine: Engine, dt: number, reducedMotion: boolean): void {
  if (reducedMotion) return;
  const { w, h } = engine.view;
  for (const petal of engine.petals) {
    petal.x += (petal.speed + engine.wind * 22) * dt;
    petal.y += (petal.drift + Math.sin(engine.ambient * 0.9 + petal.rot) * 7) * dt;
    petal.rot += petal.spin * dt;
    if (petal.x > w + 26) petal.x = -26;
    if (petal.x < -26) petal.x = w + 26;
    if (petal.y > h + 26) petal.y = -26;
    if (petal.y < -26) petal.y = h + 26;
  }
}

function updateParticles(engine: Engine, dt: number): void {
  for (let index = engine.particles.length - 1; index >= 0; index -= 1) {
    const particle = engine.particles[index];
    particle.life -= dt;
    if (particle.life <= 0) {
      engine.particles.splice(index, 1);
      continue;
    }
    particle.x += particle.vx * dt;
    particle.y += particle.vy * dt;
    particle.vx *= Math.exp(-1.6 * dt);
    particle.vy = particle.vy * Math.exp(-1.6 * dt) + 80 * dt;
  }
}

function updateTail(engine: Engine, dt: number): void {
  const { kite } = engine;
  for (let index = 0; index < kite.tail.length; index += 1) {
    const point = kite.tail[index];
    const targetX = index === 0 ? kite.x - Math.cos(kite.angle) * 20 : kite.tail[index - 1].x;
    const targetY =
      index === 0
        ? kite.y - Math.sin(kite.angle) * 20 + 12
        : kite.tail[index - 1].y;
    const factor = Math.min(1, dt * (9 - index * 0.36));
    const sway = Math.sin(engine.ambient * 2.4 + index * 0.7) * 1.6;
    point.x += (targetX - point.x) * factor;
    point.y += (targetY + sway - point.y) * factor;
  }
}

function updateGame(
  engine: Engine,
  rawDt: number,
  onFinish: (reason: FinishReason) => void,
  onHudTick: () => void,
  reducedMotion: boolean,
): void {
  if (!Number.isFinite(rawDt) || rawDt <= 0) return;
  const dt = Math.min(rawDt, 0.05);
  engine.ambient += dt;
  updatePetals(engine, dt, reducedMotion);
  updateParticles(engine, dt);
  updateTail(engine, dt);
  if (engine.flash > 0) engine.flash = Math.max(0, engine.flash - dt * 1.8);
  if (engine.shake > 0) engine.shake = Math.max(0, engine.shake - dt * 30);

  if (engine.phase !== "playing") return;

  engine.elapsed += dt;
  if (engine.comboTimer > 0) {
    engine.comboTimer = Math.max(0, engine.comboTimer - dt);
    if (engine.comboTimer === 0) engine.combo = 1;
  }
  if (engine.invulnerable > 0) engine.invulnerable = Math.max(0, engine.invulnerable - dt);

  engine.windTime += dt;
  engine.gustTimer -= dt;
  if (engine.gustTimer <= 0) {
    engine.gustTarget = randomBetween(-0.42, 0.42);
    engine.gustTimer = randomBetween(2.4, 5.2);
  }
  engine.gust += (engine.gustTarget - engine.gust) * Math.min(1, dt * 0.9);
  engine.wind = clamp(
    Math.sin(engine.windTime * 0.42) * 0.68 +
      Math.sin(engine.windTime * 0.17 + 1.3) * 0.3 +
      engine.gust,
    -1,
    1,
  );

  const { w, h } = engine.view;
  const { kite } = engine;
  let inputX = 0;
  let inputY = 0;

  if (engine.keys.left || engine.pad.left) inputX -= 1;
  if (engine.keys.right || engine.pad.right) inputX += 1;
  if (engine.keys.up || engine.pad.up) inputY -= 1;
  if (engine.keys.down || engine.pad.down) inputY += 1;

  if (inputX === 0 && inputY === 0 && engine.pointer.active) {
    const dx = engine.pointer.x - kite.x;
    const dy = engine.pointer.y - kite.y;
    if (Math.hypot(dx, dy) > 12) {
      inputX = clamp(dx / 115, -1, 1);
      inputY = clamp(dy / 115, -1, 1);
    }
  }

  const accelerationX = inputX * 690 + engine.wind * 190 + (w * 0.3 - kite.x) * 0.45;
  const accelerationY = inputY * 620 + 155 - Math.abs(engine.wind) * 25 + (h * 0.5 - kite.y) * 0.22;
  kite.vx += accelerationX * dt;
  kite.vy += accelerationY * dt;
  const drag = Math.exp(-1.75 * dt);
  kite.vx *= drag;
  kite.vy *= drag;
  const speed = Math.hypot(kite.vx, kite.vy);
  if (speed > 430) {
    kite.vx = (kite.vx / speed) * 430;
    kite.vy = (kite.vy / speed) * 430;
  }
  kite.x += kite.vx * dt;
  kite.y += kite.vy * dt;

  const margin = 30;
  if (kite.x < margin) {
    kite.x = margin;
    kite.vx = Math.abs(kite.vx) * 0.35;
  }
  if (kite.x > w - margin) {
    kite.x = w - margin;
    kite.vx = -Math.abs(kite.vx) * 0.35;
  }
  if (kite.y < 48) {
    kite.y = 48;
    kite.vy = Math.abs(kite.vy) * 0.35;
  }
  if (kite.y > h - 34) {
    kite.y = h - 34;
    kite.vy = -Math.abs(kite.vy) * 0.35;
  }

  const targetAngle = Math.atan2(kite.vy + 34, kite.vx + 90) - 0.2 + engine.wind * 0.1;
  let angleDifference = targetAngle - kite.angle;
  while (angleDifference > Math.PI) angleDifference -= Math.PI * 2;
  while (angleDifference < -Math.PI) angleDifference += Math.PI * 2;
  kite.angle += angleDifference * Math.min(1, dt * 6);

  const kiteRadius = clamp(w * 0.035, 22, 32) * 0.78;
  const orbDrift = Math.max(20, 58 + engine.wind * 38);
  const ringDrift = Math.max(18, 48 + engine.wind * 32);
  const stormDrift = Math.max(24, 70 + engine.wind * 46);

  for (let index = engine.orbs.length - 1; index >= 0; index -= 1) {
    const orb = engine.orbs[index];
    orb.x -= orbDrift * dt;
    orb.y += Math.sin(engine.ambient * 1.7 + orb.phase) * 11 * dt;
    const reach = kiteRadius + orb.r + 7;
    if (distanceSq(orb, kite) < reach * reach) {
      burst(engine, orb.x, orb.y, "#ffd7a1", 12, 130);
      engine.score += 10 * engine.combo;
      engine.combo = Math.min(9, engine.combo + 1);
      engine.comboTimer = 2.7;
      engine.flash = Math.max(engine.flash, 0.12);
      engine.orbs.splice(index, 1);
      onHudTick();
    } else if (orb.x < -70) {
      engine.orbs.splice(index, 1);
    }
  }

  for (let index = engine.rings.length - 1; index >= 0; index -= 1) {
    const ring = engine.rings[index];
    ring.x -= ringDrift * dt;
    ring.y += Math.sin(engine.ambient * 1.2 + ring.phase) * 9 * dt;
    const opening = Math.max(12, ring.r * 0.72 - kiteRadius * 0.25);
    if (distanceSq(ring, kite) < opening * opening) {
      burst(engine, ring.x, ring.y, "#ffe6bd", 22, 175);
      engine.score += 45 * engine.combo;
      engine.combo = Math.min(9, engine.combo + 2);
      engine.comboTimer = 3.2;
      engine.flash = Math.max(engine.flash, 0.22);
      engine.rings.splice(index, 1);
      onHudTick();
    } else if (ring.x < -90) {
      engine.rings.splice(index, 1);
    }
  }

  for (let index = engine.storms.length - 1; index >= 0; index -= 1) {
    const storm = engine.storms[index];
    storm.x -= stormDrift * dt;
    storm.y += Math.sin(engine.ambient * 1.1 + storm.phase) * 13 * dt;
    if (storm.x < -110) {
      engine.storms.splice(index, 1);
      continue;
    }
    if (engine.invulnerable > 0) continue;
    const reach = kiteRadius + storm.r * 0.72;
    if (distanceSq(storm, kite) < reach * reach) {
      burst(engine, kite.x, kite.y, "#e88a9a", 26, 210);
      engine.lives -= 1;
      engine.invulnerable = 1.8;
      engine.combo = 1;
      engine.comboTimer = 0;
      engine.shake = 12;
      engine.flash = 0.4;
      onHudTick();
      if (engine.lives <= 0) {
        onFinish("crashed");
        return;
      }
    }
  }

  engine.timers.orb -= dt;
  engine.timers.ring -= dt;
  engine.timers.storm -= dt;

  if (engine.timers.orb <= 0) {
    spawnOrbs(engine);
    engine.timers.orb = randomBetween(0.85, 1.5);
  }
  if (engine.timers.ring <= 0) {
    spawnRing(engine);
    engine.timers.ring = randomBetween(5.5, 8.5);
  }
  if (engine.timers.storm <= 0) {
    spawnStorm(engine);
    engine.timers.storm = Math.max(1.6, randomBetween(2.7, 4.2) - engine.elapsed * 0.016);
  }

  engine.hudClock += dt;
  if (engine.hudClock >= 0.1) {
    engine.hudClock = 0;
    onHudTick();
  }

  if (engine.elapsed >= ROUND_SECONDS) {
    engine.elapsed = ROUND_SECONDS;
    onFinish("time");
  }
}

function drawCloud(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number,
  palette: Palette,
  alpha: number,
): void {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = palette.cloud;
  ctx.beginPath();
  ctx.ellipse(x, y, 48 * scale, 17 * scale, 0, 0, Math.PI * 2);
  ctx.ellipse(x - 28 * scale, y + 6 * scale, 31 * scale, 13 * scale, 0, 0, Math.PI * 2);
  ctx.ellipse(x + 27 * scale, y + 4 * scale, 36 * scale, 14 * scale, 0, 0, Math.PI * 2);
  ctx.ellipse(x + 3 * scale, y - 10 * scale, 27 * scale, 18 * scale, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = alpha * 0.45;
  ctx.fillStyle = palette.cloudShadow;
  ctx.beginPath();
  ctx.ellipse(x, y + 9 * scale, 42 * scale, 8 * scale, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawHillLayer(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  baseY: number,
  amplitude: number,
  step: number,
  shift: number,
  color: string,
): void {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(-60, h + 20);
  ctx.lineTo(-60, baseY);
  for (let x = -60; x <= w + step; x += step) {
    const peak = baseY - amplitude * (0.68 + 0.32 * Math.sin((x + shift) * 0.012));
    ctx.quadraticCurveTo(x + step / 2, peak, x + step, baseY);
  }
  ctx.lineTo(w + 80, h + 20);
  ctx.closePath();
  ctx.fill();
}

function drawPetals(ctx: CanvasRenderingContext2D, engine: Engine, palette: Palette): void {
  for (const petal of engine.petals) {
    ctx.save();
    ctx.translate(petal.x, petal.y);
    ctx.rotate(petal.rot);
    ctx.globalAlpha = 0.58;
    ctx.fillStyle = palette.petals[petal.colorIndex % palette.petals.length];
    ctx.beginPath();
    ctx.moveTo(0, -petal.size);
    ctx.quadraticCurveTo(petal.size * 0.9, 0, 0, petal.size);
    ctx.quadraticCurveTo(-petal.size * 0.9, 0, 0, -petal.size);
    ctx.fill();
    ctx.restore();
  }
}

function drawOrbs(ctx: CanvasRenderingContext2D, engine: Engine, palette: Palette): void {
  for (const orb of engine.orbs) {
    const pulse = 0.5 + 0.5 * Math.sin(engine.ambient * 3.2 + orb.phase);
    ctx.save();
    const glow = ctx.createRadialGradient(orb.x, orb.y, 1, orb.x, orb.y, orb.r * 3.4);
    glow.addColorStop(0, palette.orbCore);
    glow.addColorStop(0.35, palette.orb);
    glow.addColorStop(1, "rgba(255, 178, 122, 0)");
    ctx.globalAlpha = 0.72 + pulse * 0.25;
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(orb.x, orb.y, orb.r * 3.4, 0, Math.PI * 2);
    ctx.fill();

    ctx.globalAlpha = 0.92;
    ctx.strokeStyle = palette.orb;
    ctx.lineWidth = 2.2;
    ctx.lineCap = "round";
    ctx.shadowBlur = 14;
    ctx.shadowColor = palette.orb;
    ctx.beginPath();
    ctx.moveTo(orb.x - 24, orb.y + 10);
    ctx.bezierCurveTo(
      orb.x - 12,
      orb.y - 6 + pulse * 4,
      orb.x + 8,
      orb.y + 20 - pulse * 4,
      orb.x + 25,
      orb.y + 3,
    );
    ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.fillStyle = palette.orbCore;
    ctx.beginPath();
    ctx.arc(orb.x, orb.y, orb.r * (0.68 + pulse * 0.08), 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

function drawRings(ctx: CanvasRenderingContext2D, engine: Engine, palette: Palette): void {
  for (const ring of engine.rings) {
    const pulse = 1 + Math.sin(engine.ambient * 2.6 + ring.phase) * 0.045;
    ctx.save();
    ctx.translate(ring.x, ring.y);
    ctx.rotate(ring.rotation);
    ctx.scale(pulse, pulse);
    ctx.shadowBlur = 24;
    ctx.shadowColor = palette.ring;
    ctx.strokeStyle = palette.ring;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.ellipse(0, 0, ring.r, ring.r * 0.72, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.globalAlpha = 0.7;
    ctx.strokeStyle = palette.orbCore;
    ctx.lineWidth = 1.5;
    ctx.setLineDash([6, 10]);
    ctx.beginPath();
    ctx.ellipse(0, 0, ring.r - 7, (ring.r - 7) * 0.72, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  }
}

function drawStorms(ctx: CanvasRenderingContext2D, engine: Engine, palette: Palette): void {
  for (const storm of engine.storms) {
    const r = storm.r;
    ctx.save();
    ctx.translate(storm.x, storm.y);
    ctx.rotate(Math.sin(engine.ambient * 1.4 + storm.phase) * 0.09);
    ctx.shadowBlur = 24;
    ctx.shadowColor = palette.storm;
    ctx.fillStyle = palette.storm;
    ctx.beginPath();
    ctx.ellipse(0, 2, r * 1.55, r * 0.65, 0, 0, Math.PI * 2);
    ctx.ellipse(-r * 0.72, r * 0.18, r * 0.78, r * 0.5, 0, 0, Math.PI * 2);
    ctx.ellipse(r * 0.68, r * 0.15, r * 0.85, r * 0.55, 0, 0, Math.PI * 2);
    ctx.ellipse(0, -r * 0.42, r * 0.9, r * 0.7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.fillStyle = palette.stormCore;
    ctx.globalAlpha = 0.65;
    for (let index = 0; index < 5; index += 1) {
      const x = -r * 1.1 + index * (r * 0.55);
      ctx.beginPath();
      ctx.moveTo(x, r * 0.45);
      ctx.lineTo(x + r * 0.26, r * 1.18);
      ctx.lineTo(x + r * 0.52, r * 0.45);
      ctx.closePath();
      ctx.fill();
    }
    ctx.globalAlpha = 0.8;
    ctx.strokeStyle = palette.ring;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(r * 0.18, r * 0.62);
    ctx.lineTo(-r * 0.05, r * 1.02);
    ctx.lineTo(r * 0.18, r * 1.02);
    ctx.lineTo(-r * 0.08, r * 1.42);
    ctx.stroke();
    ctx.restore();
  }
}

function drawKite(ctx: CanvasRenderingContext2D, engine: Engine, palette: Palette): void {
  const { kite } = engine;
  const size = clamp(engine.view.w * 0.035, 22, 32);
  ctx.save();
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  for (let index = 0; index < kite.tail.length - 1; index += 1) {
    const point = kite.tail[index];
    const next = kite.tail[index + 1];
    ctx.globalAlpha = engine.invulnerable > 0 && Math.floor(engine.ambient * 12) % 2 === 0 ? 0.35 : 0.9;
    ctx.strokeStyle = index % 2 === 0 ? palette.kiteB : palette.orb;
    ctx.lineWidth = 2.4;
    ctx.shadowBlur = 7;
    ctx.shadowColor = palette.orb;
    ctx.beginPath();
    ctx.moveTo(point.x, point.y);
    ctx.lineTo(next.x, next.y);
    ctx.stroke();

    if (index % 3 === 0) {
      ctx.save();
      ctx.translate(point.x, point.y);
      ctx.rotate(index * 0.5 + engine.ambient * 0.6);
      ctx.fillStyle = index % 2 === 0 ? palette.orb : palette.kiteB;
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.moveTo(0, -5);
      ctx.lineTo(5, 0);
      ctx.lineTo(0, 5);
      ctx.lineTo(-5, 0);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
  }

  ctx.globalAlpha = engine.invulnerable > 0 && Math.floor(engine.ambient * 12) % 2 === 0 ? 0.45 : 1;
  ctx.translate(kite.x, kite.y);
  ctx.rotate(kite.angle);
  const body = ctx.createLinearGradient(-size, -size, size, size);
  body.addColorStop(0, palette.kiteA);
  body.addColorStop(0.55, palette.kiteB);
  body.addColorStop(1, palette.hillBack);
  ctx.shadowBlur = 24;
  ctx.shadowColor = palette.orb;
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.moveTo(0, -size * 1.25);
  ctx.lineTo(size, 0);
  ctx.lineTo(0, size * 1.25);
  ctx.lineTo(-size, 0);
  ctx.closePath();
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = palette.ink;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.globalAlpha *= 0.72;
  ctx.strokeStyle = palette.orbCore;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(0, -size * 1.18);
  ctx.lineTo(0, size * 1.18);
  ctx.moveTo(-size * 0.92, 0);
  ctx.lineTo(size * 0.92, 0);
  ctx.stroke();
  ctx.restore();
}

function drawParticles(ctx: CanvasRenderingContext2D, engine: Engine): void {
  for (const particle of engine.particles) {
    const alpha = clamp(particle.life / particle.maxLife, 0, 1);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = particle.color;
    ctx.shadowBlur = 10;
    ctx.shadowColor = particle.color;
    ctx.beginPath();
    ctx.arc(particle.x, particle.y, particle.size * alpha, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

function drawScene(
  ctx: CanvasRenderingContext2D,
  engine: Engine,
  palette: Palette,
  reducedMotion: boolean,
): void {
  const { w, h } = engine.view;
  if (w <= 1 || h <= 1) return;

  ctx.clearRect(0, 0, w, h);
  ctx.save();
  if (!reducedMotion && engine.shake > 0) {
    ctx.translate((Math.random() - 0.5) * engine.shake, (Math.random() - 0.5) * engine.shake);
  }

  const sky = ctx.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, palette.skyTop);
  sky.addColorStop(0.52, palette.skyMid);
  sky.addColorStop(1, palette.skyBottom);
  ctx.fillStyle = sky;
  ctx.fillRect(-30, -30, w + 60, h + 60);

  const sunX = w * 0.78;
  const sunY = h * 0.2;
  const sunRadius = clamp(Math.min(w, h) * 0.072, 26, 58);
  const sunGlow = ctx.createRadialGradient(sunX, sunY, sunRadius * 0.2, sunX, sunY, sunRadius * 3.4);
  sunGlow.addColorStop(0, palette.sunGlow);
  sunGlow.addColorStop(1, "rgba(255, 178, 122, 0)");
  ctx.fillStyle = sunGlow;
  ctx.beginPath();
  ctx.arc(sunX, sunY, sunRadius * 3.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowBlur = 28;
  ctx.shadowColor = palette.sun;
  ctx.fillStyle = palette.sun;
  ctx.globalAlpha = 0.92;
  ctx.beginPath();
  ctx.arc(sunX, sunY, sunRadius, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.globalAlpha = 1;

  if (!reducedMotion) {
    ctx.save();
    ctx.strokeStyle = palette.haze;
    ctx.lineWidth = 2;
    ctx.lineCap = "round";
    for (let index = 0; index < 8; index += 1) {
      const span = w + 200;
      const drift = engine.ambient * (16 + index * 2) * (1 + engine.wind * 0.5);
      const x = (((index * 151 + drift) % span) + span) % span - 100;
      const y = h * (0.13 + index * 0.082);
      ctx.globalAlpha = 0.22 + (index % 3) * 0.06;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + 34, y - 9, x + 72, y);
      ctx.stroke();
    }
    ctx.restore();
  }

  const hillShift = reducedMotion ? 0 : engine.ambient * 5 + engine.wind * 12;
  drawHillLayer(ctx, w, h, h * 0.76, h * 0.15, Math.max(120, w / 4.5), hillShift, palette.hillBack);
  drawHillLayer(ctx, w, h, h * 0.88, h * 0.1, Math.max(150, w / 3.2), -hillShift * 0.6, palette.hillFront);

  const span = w + 260;
  for (let index = 0; index < 6; index += 1) {
    const drift = reducedMotion ? 0 : engine.ambient * (7 + index * 1.7) * (1 + engine.wind * 0.25);
    const x = (((index * span) / 6 + drift) % span + span) % span - 130;
    const y = h * (0.12 + (index % 3) * 0.085) + (reducedMotion ? 0 : Math.sin(engine.ambient * 0.3 + index) * 4);
    drawCloud(ctx, x, y, 0.7 + (index % 3) * 0.18, palette, 0.42 + (index % 2) * 0.16);
  }

  drawPetals(ctx, engine, palette);
  drawRings(ctx, engine, palette);
  drawOrbs(ctx, engine, palette);
  drawStorms(ctx, engine, palette);
  drawKite(ctx, engine, palette);
  drawParticles(ctx, engine);

  if (engine.flash > 0) {
    ctx.fillStyle = `rgba(255, 214, 178, ${clamp(engine.flash, 0, 1) * 0.16})`;
    ctx.fillRect(-30, -30, w + 60, h + 60);
  }
  ctx.restore();
}

export default function KiteFestivalPage() {
  const engineRef = useRef<Engine>(createEngine());
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const reducedMotionRef = useRef(false);
  const [hud, setHud] = useState<HudState>(() => snapshotHud(engineRef.current));
  const [isLightTheme, setIsLightTheme] = useState(false);
  const [showHowTo, setShowHowTo] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const howToTriggerRef = useRef<HTMLElement | null>(null);
  const closeHowToRef = useRef<HTMLButtonElement>(null);

  const syncHud = useCallback(() => {
    setHud(snapshotHud(engineRef.current));
  }, []);

  const finishRound = useCallback(
    (reason: FinishReason) => {
      const engine = engineRef.current;
      if (engine.phase !== "playing") return;
      engine.phase = "over";
      engine.reason = reason;
      if (engine.score > engine.highScore) {
        engine.highScore = engine.score;
        try {
          window.localStorage.setItem(STORAGE_KEY, String(engine.score));
        } catch {
          // Storage may be unavailable in private browsing; the round still completes.
        }
      }
      syncHud();
    },
    [syncHud],
  );

  const startRound = useCallback(() => {
    const engine = engineRef.current;
    resetRound(engine);
    engine.phase = "playing";
    syncHud();
  }, [syncHud]);

  const togglePause = useCallback(() => {
    const engine = engineRef.current;
    if (engine.phase === "playing") {
      engine.phase = "paused";
      engine.pointer.active = false;
    } else if (engine.phase === "paused") {
      engine.phase = "playing";
      engine.lastTime = performance.now();
    } else {
      return;
    }
    syncHud();
  }, [syncHud]);

  const toggleFullscreen = useCallback(async () => {
    const stage = stageRef.current;
    if (!stage) return;
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      } else if (typeof stage.requestFullscreen === "function") {
        await stage.requestFullscreen();
      }
    } catch {
      // Fullscreen can be blocked by the browser; the game still works inline.
    }
  }, []);

  const openHowTo = useCallback(async () => {
    howToTriggerRef.current = document.activeElement as HTMLElement | null;
    if (document.fullscreenElement) {
      try {
        await document.exitFullscreen();
      } catch {
        // Ignore and continue opening the dialog.
      }
    }
    if (engineRef.current.phase === "playing") togglePause();
    setShowHowTo(true);
  }, [togglePause]);

  const setPad = useCallback((direction: Direction, pressed: boolean) => {
    engineRef.current.pad[direction] = pressed;
  }, []);

  const padHandlers = useCallback(
    (direction: Direction) => ({
      onPointerDown: (event: ReactPointerEvent<HTMLButtonElement>) => {
        event.preventDefault();
        event.currentTarget.setPointerCapture(event.pointerId);
        setPad(direction, true);
      },
      onPointerUp: () => setPad(direction, false),
      onPointerCancel: () => setPad(direction, false),
      onPointerLeave: () => setPad(direction, false),
      onKeyDown: (event: React.KeyboardEvent<HTMLButtonElement>) => {
        if (event.key === " " || event.key === "Enter") {
          event.preventDefault();
          setPad(direction, true);
        }
      },
      onKeyUp: (event: React.KeyboardEvent<HTMLButtonElement>) => {
        if (event.key === " " || event.key === "Enter") {
          event.preventDefault();
          setPad(direction, false);
        }
      },
      onBlur: () => setPad(direction, false),
    }),
    [setPad],
  );

  const movePointer = useCallback((event: ReactPointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const engine = engineRef.current;
    engine.pointer.active = true;
    engine.pointer.x = clamp(event.clientX - rect.left, 0, rect.width);
    engine.pointer.y = clamp(event.clientY - rect.top, 0, rect.height);
    engine.pointer.type = event.pointerType;
  }, []);

  useEffect(() => {
    const engine = engineRef.current;
    try {
      const stored = window.localStorage.getItem(STORAGE_KEY);
      const parsed = Number(stored);
      if (stored && Number.isFinite(parsed) && parsed > 0) {
        engine.highScore = Math.floor(parsed);
        syncHud();
      }
    } catch {
      // High scores are optional; ignore inaccessible storage.
    }
  }, [syncHud]);

  useEffect(() => {
    const applyTheme = () => {
      const light = document.documentElement.dataset.theme === "light";
      setIsLightTheme(light);
    };
    applyTheme();
    const observer = new MutationObserver(applyTheme);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const applyMotion = () => {
      reducedMotionRef.current = motionQuery.matches;
    };
    applyMotion();
    motionQuery.addEventListener("change", applyMotion);

    return () => {
      observer.disconnect();
      motionQuery.removeEventListener("change", applyMotion);
    };
  }, []);

  useEffect(() => {
    const syncFullscreen = () => setIsFullscreen(document.fullscreenElement === stageRef.current);
    document.addEventListener("fullscreenchange", syncFullscreen);
    return () => document.removeEventListener("fullscreenchange", syncFullscreen);
  }, []);

  useEffect(() => {
    if (!showHowTo) return;
    closeHowToRef.current?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        setShowHowTo(false);
      }
    };

    window.addEventListener("keydown", onKeyDown, true);
    return () => {
      window.removeEventListener("keydown", onKeyDown, true);
      howToTriggerRef.current?.focus();
    };
  }, [showHowTo]);

  useEffect(() => {
    const directionForKey = (key: string): Direction | null => {
      switch (key.toLowerCase()) {
        case "arrowup":
        case "w":
          return "up";
        case "arrowdown":
        case "s":
          return "down";
        case "arrowleft":
        case "a":
          return "left";
        case "arrowright":
        case "d":
          return "right";
        default:
          return null;
      }
    };

    const clearInputs = () => {
      const engine = engineRef.current;
      engine.keys = { up: false, down: false, left: false, right: false };
      engine.pad = { up: false, down: false, left: false, right: false };
      engine.pointer.active = false;
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (showHowTo) return;
      const target = event.target as HTMLElement | null;
      const tag = target?.tagName;
      const isControl = tag === "BUTTON" || tag === "A" || tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT";
      const engine = engineRef.current;
      const direction = directionForKey(event.key);

      if (direction) {
        event.preventDefault();
        engine.keys[direction] = true;
        return;
      }

      if (event.key === " " || event.key === "Spacebar") {
        if (!isControl) event.preventDefault();
        if (!isControl && !event.repeat) togglePause();
        return;
      }

      if (event.key.toLowerCase() === "f" && !isControl && !event.repeat) {
        void toggleFullscreen();
        return;
      }

      if (event.key === "Escape" && !event.repeat) {
        if (document.fullscreenElement) return;
        togglePause();
        return;
      }

      if (event.key === "Enter" && !isControl && !event.repeat) {
        if (engine.phase === "ready" || engine.phase === "over") startRound();
        else if (engine.phase === "paused") togglePause();
      }
    };

    const onKeyUp = (event: KeyboardEvent) => {
      const direction = directionForKey(event.key);
      if (direction) {
        event.preventDefault();
        engineRef.current.keys[direction] = false;
      }
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    window.addEventListener("blur", clearInputs);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("blur", clearInputs);
    };
  }, [startRound, togglePause, toggleFullscreen, showHowTo]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const stage = stageRef.current;
    if (!canvas || !stage) return;
    const ctx = canvas.getContext("2d", { alpha: false });
    if (!ctx) return;

    const resize = () => {
      const rect = stage.getBoundingClientRect();
      const w = Math.max(1, rect.width);
      const h = Math.max(1, rect.height);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const engine = engineRef.current;
      engine.view.w = w;
      engine.view.h = h;
      if (!engine.seeded) {
        engine.petals = createPetals(w, h);
        engine.seeded = true;
      }
      engine.kite.x = clamp(engine.kite.x, 30, Math.max(30, w - 30));
      engine.kite.y = clamp(engine.kite.y, 48, Math.max(48, h - 34));
    };

    resize();
    const observer = typeof ResizeObserver !== "undefined" ? new ResizeObserver(resize) : null;
    observer?.observe(stage);
    window.addEventListener("resize", resize);

    let frame = 0;
    const loop = (time: number) => {
      const engine = engineRef.current;
      const dt = engine.lastTime === 0 ? 0 : (time - engine.lastTime) / 1000;
      engine.lastTime = time;

      const light = document.documentElement.dataset.theme === "light";
      const palette = light ? LIGHT_PALETTE : DARK_PALETTE;
      updateGame(engine, dt, finishRound, syncHud, reducedMotionRef.current);
      drawScene(ctx, engine, palette, reducedMotionRef.current);
      frame = window.requestAnimationFrame(loop);
    };
    frame = window.requestAnimationFrame(loop);

    return () => {
      window.cancelAnimationFrame(frame);
      observer?.disconnect();
      window.removeEventListener("resize", resize);
    };
  }, [finishRound, syncHud]);

  const timeLeft = hud.timeLeft;
  const windStrength = Math.min(1, Math.abs(hud.wind));
  const windLabel = windStrength < 0.18 ? "Calm" : windStrength < 0.55 ? "Breeze" : "Gust";
  const timerProgress = clamp(timeLeft / ROUND_SECONDS, 0, 1);
  const overlayTitle =
    hud.phase === "paused"
      ? "The wind waits for you"
      : hud.reason === "crashed"
        ? "The kite met a storm"
        : hud.reason === "time"
          ? "The festival winds settle"
          : "Catch the paper wind";
  const overlayCopy =
    hud.phase === "paused"
      ? "Take a breath. Your kite, score, and remaining time are waiting right here."
      : hud.reason === "crashed"
        ? "All three ribbons are spent. Fly again and weave a cleaner path through the squalls."
        : hud.reason === "time"
          ? "Sixty seconds in the sky. Every orb and ring you caught is now part of your score."
          : "Steer a diamond kite through the drifting festival sky. Gather ribbons, thread rings, and slip past the thorn clouds before the sixty seconds fade.";

  return (
    <main
      className={`relative h-[100dvh] overflow-hidden px-4 py-4 sm:px-6 sm:py-5 ${isLightTheme ? "text-[#4a2438]" : "text-[#fff0df]"}`}
      style={SERIF}
    >
      <style>{`
        .kf-sheen { position: relative; overflow: hidden; }
        .kf-sheen::after {
          content: "";
          position: absolute;
          inset: 0;
          pointer-events: none;
          transform: translateX(-125%);
          background: linear-gradient(90deg, transparent, rgba(255,255,255,0.42), transparent);
          animation: kfSheen 6s ease-in-out infinite;
        }
        .kf-bob { animation: kfBob 7s ease-in-out infinite; }
        @keyframes kfSheen {
          0%, 65% { transform: translateX(-125%); }
          88%, 100% { transform: translateX(125%); }
        }
        @keyframes kfBob {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-5px); }
        }
        @media (prefers-reduced-motion: reduce) {
          .kf-sheen::after, .kf-bob { animation: none; }
        }
        .kf-stage:fullscreen,
        .kf-stage:-webkit-full-screen {
          width: 100vw !important;
          height: 100vh !important;
          max-height: none !important;
          border: 0 !important;
          border-radius: 0 !important;
        }
      `}</style>

      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 bg-[radial-gradient(circle_at_15%_10%,rgba(255,178,122,0.2),transparent_38%),radial-gradient(circle_at_85%_80%,rgba(176,106,154,0.22),transparent_42%)]"
      />

      <div className="relative z-10 mx-auto flex h-full w-full max-w-7xl flex-col gap-3">
        <header className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Link
              href="/game"
              aria-label="Back to the arcade"
              title="Back to the arcade"
              className={`inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-white/10 text-[#fff0df] backdrop-blur-md transition-all duration-200 hover:-translate-x-0.5 hover:border-[#ffb27a]/70 hover:bg-white/20 ${focusClass}`}
            >
              <ArrowLeft size={18} aria-hidden="true" />
            </Link>
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.32em] text-[#e88a9a]">Paper Winds</p>
              <h1 className="kf-bob text-2xl font-bold leading-tight drop-shadow-sm sm:text-3xl">Kite Festival</h1>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className={`${panelClass} flex items-center gap-2 py-1.5`}>
              <Trophy size={16} className="text-[#ffb27a]" aria-hidden="true" />
              <span className="text-[11px] uppercase tracking-[0.18em] opacity-80">Best</span>
              <span className="text-sm font-semibold tabular-nums">{hud.highScore.toLocaleString("en-US")}</span>
            </div>
            <button
              type="button"
              onClick={openHowTo}
              aria-label="How to play"
              title="How to play"
              className={`inline-flex h-10 cursor-pointer items-center gap-2 rounded-full border border-white/25 bg-white/10 px-3 text-xs font-semibold text-[#fff0df] backdrop-blur-md transition-all duration-200 hover:border-[#ffb27a]/70 hover:bg-white/20 sm:px-4 ${focusClass}`}
            >
              <CircleHelp size={16} aria-hidden="true" />
              <span className="hidden sm:inline">How to play</span>
            </button>
          </div>
        </header>

        <section aria-label="Kite flying game" className="relative flex min-h-0 flex-1 flex-col">
          <div
            ref={stageRef}
            className="kf-stage relative min-h-0 w-full flex-1 overflow-hidden rounded-[24px] border border-white/20 bg-[#4a2438]/40 shadow-2xl shadow-[#2b1328]/30"
          >
            <canvas
              ref={canvasRef}
              tabIndex={0}
              role="img"
              aria-label="Kite flying field. Steer with arrow keys, WASD, a pointer, or the on-screen pad."
              className={`absolute inset-0 block h-full w-full cursor-crosshair touch-none ${focusClass}`}
              onPointerDown={(event) => {
                event.currentTarget.setPointerCapture(event.pointerId);
                movePointer(event);
              }}
              onPointerMove={movePointer}
              onPointerUp={(event) => {
                if (event.pointerType !== "mouse") {
                  engineRef.current.pointer.active = false;
                }
              }}
              onPointerCancel={() => {
                engineRef.current.pointer.active = false;
              }}
              onPointerLeave={() => {
                engineRef.current.pointer.active = false;
              }}
            />

            <div className="pointer-events-none absolute inset-x-0 top-0 z-10 flex flex-wrap items-start justify-between gap-2 p-3 sm:p-4">
              <div className="flex flex-wrap items-center gap-2">
                <div className={`${panelClass} min-w-[92px]`}>
                  <p className="text-[10px] uppercase tracking-[0.22em] text-[#ffb27a]/90">Score</p>
                  <p className="text-lg font-bold leading-tight tabular-nums">{hud.score.toLocaleString("en-US")}</p>
                </div>
                <div className={`${panelClass} flex items-center gap-2`}>
                  <Zap size={16} className="text-[#ffb27a]" aria-hidden="true" />
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.2em] opacity-80">Combo</p>
                    <p className="text-base font-bold leading-tight tabular-nums">x{hud.combo}</p>
                  </div>
                </div>
              </div>

              <div className="pointer-events-auto flex flex-wrap items-center gap-2">
                <div className={`${panelClass} flex items-center gap-1.5`} aria-label={`${hud.lives} lives remaining`}>
                  {[0, 1, 2].map((index) => (
                    <Heart
                      key={index}
                      size={16}
                      aria-hidden="true"
                      className={index < hud.lives ? "text-[#e88a9a]" : "text-white/25"}
                      fill={index < hud.lives ? "#e88a9a" : "none"}
                    />
                  ))}
                </div>
                <div className={`${panelClass} flex items-center gap-2`} role="timer" aria-label={`${Math.ceil(timeLeft)} seconds left`}>
                  <div className="relative h-9 w-9">
                    <svg viewBox="0 0 36 36" className="absolute inset-0 h-full w-full -rotate-90" aria-hidden="true">
                      <circle cx="18" cy="18" r="15" fill="none" stroke="rgba(255,255,255,0.18)" strokeWidth="3" />
                      <circle
                        cx="18"
                        cy="18"
                        r="15"
                        fill="none"
                        stroke="#ffb27a"
                        strokeWidth="3"
                        strokeLinecap="round"
                        strokeDasharray={`${timerProgress * 94.25} 94.25`}
                      />
                    </svg>
                    <span className="absolute inset-0 flex items-center justify-center text-[11px] font-bold tabular-nums">
                      {Math.ceil(timeLeft)}
                    </span>
                  </div>
                  <Clock3 size={14} className="text-[#ffb27a]" aria-hidden="true" />
                </div>
                <div className={`${panelClass} flex items-center gap-2`} aria-label={`Wind ${windLabel.toLowerCase()}`}>
                  <Wind size={15} className="text-[#ffd7a1]" aria-hidden="true" />
                  <ArrowRight
                    size={18}
                    aria-hidden="true"
                    className="text-[#ffb27a] transition-transform duration-300"
                    style={{ transform: `rotate(${hud.wind < -0.04 ? 180 : 0}deg)`, opacity: 0.35 + windStrength * 0.65 }}
                  />
                  <div className="hidden sm:block">
                    <p className="text-[10px] uppercase tracking-[0.2em] opacity-80">Wind</p>
                    <p className="text-xs font-semibold leading-tight">{windLabel}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={toggleFullscreen}
                  aria-label={isFullscreen ? "Exit fullscreen" : "Enter fullscreen"}
                  title={isFullscreen ? "Exit fullscreen" : "Enter fullscreen (F)"}
                  className={`inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-white/25 bg-white/10 text-[#fff0df] backdrop-blur-md transition-all duration-200 hover:border-[#ffb27a]/70 hover:bg-white/20 ${focusClass}`}
                >
                  {isFullscreen ? (
                    <Minimize2 size={17} aria-hidden="true" />
                  ) : (
                    <Maximize2 size={17} aria-hidden="true" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={togglePause}
                  disabled={hud.phase !== "playing" && hud.phase !== "paused"}
                  aria-label={hud.phase === "paused" ? "Resume game" : "Pause game"}
                  title={hud.phase === "paused" ? "Resume game" : "Pause game"}
                  className={`inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-white/25 bg-white/10 text-[#fff0df] backdrop-blur-md transition-all duration-200 hover:border-[#ffb27a]/70 hover:bg-white/20 disabled:cursor-not-allowed disabled:opacity-40 ${focusClass}`}
                >
                  {hud.phase === "paused" ? (
                    <Play size={17} aria-hidden="true" />
                  ) : (
                    <Pause size={17} aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>

            <div className="pointer-events-auto absolute bottom-3 right-3 z-10 grid grid-cols-3 gap-1 rounded-2xl border border-white/20 bg-[#4a2438]/40 p-1.5 backdrop-blur-md sm:bottom-4 sm:right-4">
              <span />
              <button
                type="button"
                aria-label="Steer up"
                title="Steer up"
                className={`flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl bg-white/10 text-[#fff0df] transition-all duration-150 hover:bg-[#ffb27a]/30 active:scale-90 sm:h-10 sm:w-10 ${focusClass}`}
                {...padHandlers("up")}
              >
                <ArrowUp size={17} aria-hidden="true" />
              </button>
              <span />
              <button
                type="button"
                aria-label="Steer left"
                title="Steer left"
                className={`flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl bg-white/10 text-[#fff0df] transition-all duration-150 hover:bg-[#ffb27a]/30 active:scale-90 sm:h-10 sm:w-10 ${focusClass}`}
                {...padHandlers("left")}
              >
                <ArrowLeft size={17} aria-hidden="true" />
              </button>
              <button
                type="button"
                aria-label="Steer down"
                title="Steer down"
                className={`flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl bg-white/10 text-[#fff0df] transition-all duration-150 hover:bg-[#ffb27a]/30 active:scale-90 sm:h-10 sm:w-10 ${focusClass}`}
                {...padHandlers("down")}
              >
                <ArrowDown size={17} aria-hidden="true" />
              </button>
              <button
                type="button"
                aria-label="Steer right"
                title="Steer right"
                className={`flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl bg-white/10 text-[#fff0df] transition-all duration-150 hover:bg-[#ffb27a]/30 active:scale-90 sm:h-10 sm:w-10 ${focusClass}`}
                {...padHandlers("right")}
              >
                <ArrowRight size={17} aria-hidden="true" />
              </button>
            </div>

            {hud.phase !== "playing" && (
              <div className="absolute inset-0 z-20 flex items-center justify-center p-4">
                <div
                  aria-live="polite"
                  className="w-full max-w-md rounded-3xl border border-white/25 bg-[#4a2438]/70 p-6 text-center text-[#fff0df] shadow-2xl shadow-[#2b1328]/40 backdrop-blur-xl sm:p-7"
                >
                  <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-[#ffb27a] to-[#e88a9a] text-[#4a2438] shadow-lg shadow-[#b06a9a]/30">
                    {hud.phase === "paused" ? (
                      <Wind size={21} aria-hidden="true" />
                    ) : hud.phase === "over" ? (
                      <Trophy size={21} aria-hidden="true" />
                    ) : (
                      <Sparkles size={21} aria-hidden="true" />
                    )}
                  </div>
                  <h2 className="text-2xl font-bold leading-tight text-[#ffe7c7] drop-shadow-sm sm:text-[28px]">{overlayTitle}</h2>
                  <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-[#fff0df]/85">{overlayCopy}</p>

                  {hud.phase === "over" && (
                    <div className="mx-auto mt-4 flex w-fit items-center gap-5 rounded-2xl border border-white/15 bg-white/10 px-5 py-2.5">
                      <div>
                        <p className="text-[10px] uppercase tracking-[0.2em] text-[#ffb27a]/90">Score</p>
                        <p className="text-lg font-bold tabular-nums">{hud.score.toLocaleString("en-US")}</p>
                      </div>
                      <div className="h-8 w-px bg-white/20" />
                      <div>
                        <p className="text-[10px] uppercase tracking-[0.2em] text-[#ffb27a]/90">Best</p>
                        <p className="text-lg font-bold tabular-nums">{hud.highScore.toLocaleString("en-US")}</p>
                      </div>
                    </div>
                  )}

                  <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
                    <button
                      type="button"
                      onClick={hud.phase === "paused" ? togglePause : startRound}
                      className={`${primaryButtonClass} ${focusClass}`}
                    >
                      {hud.phase === "paused" ? <Play size={16} aria-hidden="true" /> : <RotateCcw size={16} aria-hidden="true" />}
                      {hud.phase === "paused" ? "Resume" : hud.phase === "over" ? "Fly again" : "Start flying"}
                    </button>
                    {hud.phase === "ready" && (
                      <button type="button" onClick={openHowTo} className={`${secondaryButtonClass} ${focusClass}`}>
                        <CircleHelp size={15} aria-hidden="true" />
                        How to play
                      </button>
                    )}
                    {hud.phase === "paused" && (
                      <button type="button" onClick={startRound} className={`${secondaryButtonClass} ${focusClass}`}>
                        <RotateCcw size={15} aria-hidden="true" />
                        Restart
                      </button>
                    )}
                    {hud.phase === "over" && (
                      <Link href="/game" className={`${secondaryButtonClass} ${focusClass}`}>
                        <ArrowLeft size={15} aria-hidden="true" />
                        Arcade
                      </Link>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>

        </section>
      </div>

      {showHowTo && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-[#1b0c1c]/70 p-4 backdrop-blur-sm"
          onClick={() => setShowHowTo(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="kf-how-title"
            onClick={(event) => event.stopPropagation()}
            className="max-h-[90dvh] w-full max-w-3xl overflow-y-auto rounded-[28px] border border-white/20 bg-[#2b1328]/95 p-5 text-[#fff0df] shadow-2xl shadow-black/50 backdrop-blur-xl sm:p-7"
          >
            <div className="mb-5 flex items-start justify-between gap-4">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.3em] text-[#e88a9a]">Paper winds</p>
                <h2 id="kf-how-title" className="mt-1 text-2xl font-bold sm:text-3xl">
                  How to play
                </h2>
                <p className="mt-1 text-xs text-[#fff0df]/60">Three simple winds. Press Esc or tap outside to close.</p>
              </div>
              <button
                ref={closeHowToRef}
                type="button"
                onClick={() => setShowHowTo(false)}
                aria-label="Close how to play"
                title="Close"
                className={`inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-white/10 text-[#fff0df] transition-all hover:border-[#ffb27a]/70 hover:bg-white/20 ${focusClass}`}
              >
                <X size={18} aria-hidden="true" />
              </button>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              <article className="rounded-2xl border border-white/15 bg-gradient-to-br from-[#ffb27a]/20 via-[#e88a9a]/10 to-transparent p-4">
                <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-xl bg-[#ffb27a]/25 text-[#ffb27a]">
                  <Keyboard size={18} aria-hidden="true" />
                </div>
                <h3 className="text-base font-bold">Steer the silk</h3>
                <p className="mt-1 text-sm leading-relaxed text-[#fff0df]/75">
                  Use arrow keys, WASD, a pointer, or the on-screen pad. The kite carries momentum and drifts with the wind.
                </p>
              </article>
              <article className="rounded-2xl border border-white/15 bg-gradient-to-br from-[#e88a9a]/20 via-[#b06a9a]/10 to-transparent p-4">
                <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-xl bg-[#e88a9a]/25 text-[#ffd0d8]">
                  <MousePointer2 size={18} aria-hidden="true" />
                </div>
                <h3 className="text-base font-bold">Gather the wind</h3>
                <p className="mt-1 text-sm leading-relaxed text-[#fff0df]/75">
                  Collect glowing ribbons and glide through rings. Quick pickups build a combo multiplier before it fades.
                </p>
              </article>
              <article className="rounded-2xl border border-white/15 bg-gradient-to-br from-[#b06a9a]/20 via-[#6a4a8a]/10 to-transparent p-4">
                <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-xl bg-[#b06a9a]/25 text-[#f2c9e0]">
                  <CloudLightning size={18} aria-hidden="true" />
                </div>
                <h3 className="text-base font-bold">Dodge the squalls</h3>
                <p className="mt-1 text-sm leading-relaxed text-[#fff0df]/75">
                  Thorn clouds cost one of three lives. Survive sixty seconds and chase the high score saved on this device.
                </p>
              </article>
            </div>

            <div className="mt-4 rounded-2xl border border-white/15 bg-white/5 px-4 py-3">
              <p className="flex items-start gap-2 text-xs leading-relaxed text-[#fff0df]/75">
                <Target size={15} className="mt-0.5 shrink-0 text-[#ffb27a]" aria-hidden="true" />
                Rings are worth 45 points. Orbs start at 10 points and multiply with your combo. Space pauses, F toggles
                fullscreen, and Esc pauses or exits fullscreen.
              </p>
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setShowHowTo(false)}
                className={`${primaryButtonClass} ${focusClass}`}
              >
                <Play size={15} aria-hidden="true" />
                Got it
              </button>
              <Link href="/game" className={`${secondaryButtonClass} ${focusClass}`}>
                <ArrowLeft size={14} aria-hidden="true" />
                Back to arcade
              </Link>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
