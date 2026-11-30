// file: app/game/SunnyScoop/page.tsx

"use client";

import Link from "next/link";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import {
  ArrowLeft,
  ArrowRight,
  Maximize2,
  Minimize2,
  Moon,
  Newspaper,
  Printer,
  RotateCcw,
  Star,
  Sun,
  Volume2,
  VolumeX,
} from "lucide-react";

/* ------------------------------------------------------------------ */
/* Data                                                                */
/* ------------------------------------------------------------------ */

type Stage = "welcome" | "playing" | "complete";
type ReporterId = "barnaby" | "zippy" | "silly";
type Choice = "real" | "silly";
type Mood = "idle" | "hint" | "cheer";

interface Reporter {
  id: ReporterId;
  name: string;
  role: string;
  emoji: string;
  accent: string;
}

interface Story {
  id: string;
  reporter: ReporterId;
  headline: string;
  emoji: string;
  extras: string[];
  scene: string;
  isReal: boolean;
  hint: string;
}

interface Feedback {
  kind: "correct";
  stamp: "front" | "joke";
  message: string;
}

interface Reward {
  stars: number;
  emoji: string;
  label: string;
}

interface Palette {
  bg: string;
  surface: string;
  ink: string;
  muted: string;
  border: string;
  soft: string;
  paper: string;
  sky: string;
  shadow: string;
  sceneVeil: string;
}

interface Accent {
  orange: string;
  orangeDeep: string;
  teal: string;
  tealDeep: string;
  coral: string;
  purple: string;
  purpleDeep: string;
  gold: string;
  goldDeep: string;
  onAccent: string;
}

interface ConfettiPiece {
  id: number;
  left: number;
  delay: number;
  duration: number;
  drift: number;
  spin: number;
  size: number;
  color: string;
  round: boolean;
}

const REPORTERS: Record<ReporterId, Reporter> = {
  barnaby: {
    id: "barnaby",
    name: "Barnaby Bear",
    role: "Weather Reporter",
    emoji: "🐻",
    accent: "#3f8efc",
  },
  zippy: {
    id: "zippy",
    name: "Zippy Squirrel",
    role: "Sports & Fun Reporter",
    emoji: "🐿️",
    accent: "#ff9f1c",
  },
  silly: {
    id: "silly",
    name: "Silly Fox",
    role: "Giggle Trickster",
    emoji: "🦊",
    accent: "#9b5de5",
  },
};

const REPORTER_LIST: Reporter[] = [
  REPORTERS.barnaby,
  REPORTERS.zippy,
  REPORTERS.silly,
];

const STORIES: Story[] = [
  /* Barnaby Bear — real weather stories */
  {
    id: "rainbow-park",
    reporter: "barnaby",
    headline: "Rainbow over the park!",
    emoji: "🌈",
    extras: ["☀️", "🌧️"],
    scene: "linear-gradient(160deg, #bfe9ff 0%, #ffe6f0 100%)",
    isReal: true,
    hint: "Barnaby saw it after the rain. Rainbows really do happen in Sunny Town!",
  },
  {
    id: "puddle-day",
    reporter: "barnaby",
    headline: "Puddle-jumping day!",
    emoji: "🌧️",
    extras: ["☔", "💧"],
    scene: "linear-gradient(160deg, #d9e7f7 0%, #eef7ff 100%)",
    isReal: true,
    hint: "Rain and puddles are real weather. Splash away!",
  },
  {
    id: "first-snow",
    reporter: "barnaby",
    headline: "First snow of winter!",
    emoji: "❄️",
    extras: ["⛄", "🧤"],
    scene: "linear-gradient(160deg, #e8f4ff 0%, #ffffff 100%)",
    isReal: true,
    hint: "Snow really falls in winter. Brrr — time for mittens!",
  },
  {
    id: "sunny-picnic",
    reporter: "barnaby",
    headline: "Sunny picnic in the park!",
    emoji: "☀️",
    extras: ["🧺", "🍎"],
    scene: "linear-gradient(160deg, #fff3b0 0%, #ffe0a3 100%)",
    isReal: true,
    hint: "Warm sunshine and picnics really happen. Yum!",
  },
  {
    id: "windy-kites",
    reporter: "barnaby",
    headline: "Windy kite-flying day!",
    emoji: "🪁",
    extras: ["💨", "☁️"],
    scene: "linear-gradient(160deg, #d7f2ff 0%, #e9e0ff 100%)",
    isReal: true,
    hint: "Wind can lift a kite for real. Whoosh!",
  },
  /* Zippy Squirrel — real town and sports stories */
  {
    id: "puppy-race",
    reporter: "zippy",
    headline: "Big puppy race today!",
    emoji: "🐶",
    extras: ["🏁", "🐕"],
    scene: "linear-gradient(160deg, #ffe8c8 0%, #ffd7a8 100%)",
    isReal: true,
    hint: "Puppies really race at the park. Go, puppies, go!",
  },
  {
    id: "soccer-noon",
    reporter: "zippy",
    headline: "Soccer game at noon!",
    emoji: "⚽",
    extras: ["🥅", "👟"],
    scene: "linear-gradient(160deg, #d9ffe6 0%, #c7f9d8 100%)",
    isReal: true,
    hint: "Soccer games really happen. Kick!",
  },
  {
    id: "library-hour",
    reporter: "zippy",
    headline: "Library story hour!",
    emoji: "📚",
    extras: ["🧸", "✨"],
    scene: "linear-gradient(160deg, #fff0d1 0%, #ffe3f1 100%)",
    isReal: true,
    hint: "Story hour at the library is real. Shhh... it's cozy!",
  },
  {
    id: "bake-sale",
    reporter: "zippy",
    headline: "Bake sale on Main Street!",
    emoji: "🧁",
    extras: ["🍪", "🥧"],
    scene: "linear-gradient(160deg, #ffe8e0 0%, #fff3c4 100%)",
    isReal: true,
    hint: "Bake sales are real, and the cupcakes are delicious!",
  },
  {
    id: "tree-planting",
    reporter: "zippy",
    headline: "Tree-planting day!",
    emoji: "🌳",
    extras: ["🌱", "🪴"],
    scene: "linear-gradient(160deg, #dcf7d8 0%, #eefbe8 100%)",
    isReal: true,
    hint: "People really plant trees to make Sunny Town greener.",
  },
  /* Silly Fox — pretend stories */
  {
    id: "elephant-moon",
    reporter: "silly",
    headline: "Elephant skateboards to the moon!",
    emoji: "🐘",
    extras: ["🛹", "🌙"],
    scene: "linear-gradient(160deg, #e9dcff 0%, #d7e9ff 100%)",
    isReal: false,
    hint: "Elephants cannot skateboard to the moon. That is a Silly Fox trick!",
  },
  {
    id: "pancake-opera",
    reporter: "silly",
    headline: "Pancakes sing opera!",
    emoji: "🥞",
    extras: ["🎤", "🎶"],
    scene: "linear-gradient(160deg, #fff1cf 0%, #ffe0e0 100%)",
    isReal: false,
    hint: "Pancakes cannot sing! Silly Fox is being silly again.",
  },
  {
    id: "candy-cat",
    reporter: "silly",
    headline: "Cat's candy-cane tail!",
    emoji: "🐱",
    extras: ["🍬", "🦴"],
    scene: "linear-gradient(160deg, #ffe4f0 0%, #fff0d1 100%)",
    isReal: false,
    hint: "Tails do not turn into candy canes. That is pretend!",
  },
  {
    id: "fish-bikes",
    reporter: "silly",
    headline: "Fish ride bikes to school!",
    emoji: "🐟",
    extras: ["🚲", "🎒"],
    scene: "linear-gradient(160deg, #d8f4ff 0%, #dbfbe9 100%)",
    isReal: false,
    hint: "Fish need water, not bicycles! Silly Fox made that up.",
  },
  {
    id: "dragon-lemonade",
    reporter: "silly",
    headline: "Dragon opens lemonade stand!",
    emoji: "🐉",
    extras: ["🍋", "🥤"],
    scene: "linear-gradient(160deg, #e2ffe8 0%, #fff3c4 100%)",
    isReal: false,
    hint: "Dragons are pretend, so that story is pretend too!",
  },
  {
    id: "cotton-clouds",
    reporter: "silly",
    headline: "Clouds made of cotton candy!",
    emoji: "☁️",
    extras: ["🍭", "✨"],
    scene: "linear-gradient(160deg, #e9f0ff 0%, #ffe6f5 100%)",
    isReal: false,
    hint: "Clouds are made of tiny water drops, not candy floss!",
  },
  {
    id: "zebra-polka",
    reporter: "silly",
    headline: "Zebra paints polka dots!",
    emoji: "🦓",
    extras: ["🎨", "☀️"],
    scene: "linear-gradient(160deg, #ffe9c8 0%, #ffe0e0 100%)",
    isReal: false,
    hint: "The sun is far too hot for paint. That is pretend!",
  },
  {
    id: "robot-garden",
    reporter: "silly",
    headline: "Robot grows spaghetti garden!",
    emoji: "🤖",
    extras: ["🍝", "🌱"],
    scene: "linear-gradient(160deg, #e0f7ff 0%, #e8ffe4 100%)",
    isReal: false,
    hint: "Spaghetti comes from pasta, not a robot garden. Silly!",
  },
];

const FIRST_EDITION_IDS = ["rainbow-park", "puppy-race", "elephant-moon"];

const REWARDS: Reward[] = [
  { stars: 6, emoji: "🎩", label: "Party Hat" },
  { stars: 12, emoji: "🎀", label: "Bow Tie" },
  { stars: 24, emoji: "🦸", label: "Super Cape" },
  { stars: 40, emoji: "👑", label: "Golden Crown" },
];

const REAL_PRAISE = [
  "Real news! Super scoop!",
  "Yes! That belongs on the front page!",
  "Wow, you know your news!",
];

const SILLY_PRAISE = [
  "You spotted Silly Fox!",
  "Giggle caught! Silly Fox ran away!",
  "Silly trick caught. Nice work!",
];

const STORAGE = {
  stars: "sunny-scoop-stars",
  sound: "sunny-scoop-sound",
  mode: "sunny-scoop-mode",
};

const CONFETTI_COLORS = ["#ff9f1c", "#2ec4b6", "#ff6b6b", "#9b5de5", "#ffd166"];

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

function shuffle<T>(items: T[]): T[] {
  const copy = [...items];
  for (let index = copy.length - 1; index > 0; index -= 1) {
    const swap = Math.floor(Math.random() * (index + 1));
    [copy[index], copy[swap]] = [copy[swap], copy[index]];
  }
  return copy;
}

function storiesById(ids: string[]): Story[] {
  return ids
    .map((id) => STORIES.find((story) => story.id === id))
    .filter((story): story is Story => Boolean(story));
}

// Edition 0 is fixed so the server and browser render the same first story.
// Later editions mix one or two Silly Fox stories with real reporting.
function createEdition(index: number): Story[] {
  if (index === 0) return storiesById(FIRST_EDITION_IDS);

  const sillyCount = Math.random() < 0.5 ? 1 : 2;
  const realPool = shuffle(STORIES.filter((story) => story.isReal));
  const sillyPool = shuffle(STORIES.filter((story) => !story.isReal));

  return shuffle([
    ...realPool.slice(0, 3 - sillyCount),
    ...sillyPool.slice(0, sillyCount),
  ]);
}

function reporterFor(story: Story): Reporter {
  return REPORTERS[story.reporter];
}

function formatStamp(story: Story): string {
  return story.isReal ? "Front Page!" : "Joke Box!";
}

/* ------------------------------------------------------------------ */
/* Small presentational pieces                                         */
/* ------------------------------------------------------------------ */

function PipBubble({
  message,
  mood,
  hat,
  palette,
  accent,
  className = "",
}: {
  message: string;
  mood: Mood;
  hat: string | null;
  palette: Palette;
  accent: Accent;
  className?: string;
}) {
  const owlAnimation =
    mood === "cheer"
      ? "animate-[sunny-dance_750ms_ease-in-out_infinite]"
      : mood === "hint"
        ? "animate-[sunny-wiggle_1.6s_ease-in-out_infinite]"
        : "animate-[sunny-blink_5s_ease-in-out_infinite]";

  return (
    <div
      className={`rounded-[24px] border-2 p-4 ${className}`}
      style={{ backgroundColor: palette.surface, borderColor: palette.border }}
    >
      <div className="flex items-start gap-3">
        <div className="relative shrink-0" aria-hidden="true">
          <span className={`block text-4xl leading-none ${owlAnimation}`}>🦉</span>
          {hat && <span className="absolute -right-2 -top-1 text-xl">{hat}</span>}
        </div>
        <div className="min-w-0">
          <p
            className="text-[10px] font-extrabold uppercase tracking-[0.22em]"
            style={{ color: accent.teal }}
          >
            Pip the Owl
          </p>
          <p
            role="status"
            aria-live="polite"
            className="mt-1 text-sm font-bold leading-relaxed"
            style={{ color: palette.ink }}
          >
            {message}
          </p>
        </div>
      </div>
    </div>
  );
}

function RewardCard({
  stars,
  nextReward,
  progress,
  palette,
  accent,
  className = "",
}: {
  stars: number;
  nextReward: Reward | null;
  progress: number;
  palette: Palette;
  accent: Accent;
  className?: string;
}) {
  return (
    <div
      className={`rounded-[24px] border-2 p-4 ${className}`}
      style={{ backgroundColor: palette.surface, borderColor: palette.border }}
    >
      <div className="flex items-center justify-between gap-2">
        <p
          className="text-[10px] font-extrabold uppercase tracking-[0.22em]"
          style={{ color: palette.muted }}
        >
          Gold stars
        </p>
        <span className="flex items-center gap-1 text-lg font-black">
          <Star size={17} aria-hidden="true" style={{ color: accent.orange }} />
          {stars}
        </span>
      </div>

      <div
        className="mt-2 h-3 overflow-hidden rounded-full"
        style={{ backgroundColor: palette.soft }}
        aria-hidden="true"
      >
        <div
          className="h-full rounded-full transition-all duration-500"
          style={{ width: `${progress}%`, backgroundColor: accent.gold }}
        />
      </div>

      <p className="mt-1.5 text-[10px] font-bold leading-snug" style={{ color: palette.muted }}>
        {nextReward
          ? `${nextReward.stars - stars} more ⭐ for a ${nextReward.emoji} ${nextReward.label}`
          : "Every reward unlocked — you are a star reporter!"}
      </p>

      <div className="mt-2 flex flex-wrap gap-1.5" aria-hidden="true">
        {REWARDS.map((reward) => (
          <span
            key={reward.label}
            title={`${reward.label} at ${reward.stars} stars`}
            className={`text-xl transition-all ${
              stars >= reward.stars ? "opacity-100" : "opacity-25 grayscale"
            }`}
          >
            {reward.emoji}
          </span>
        ))}
      </div>
    </div>
  );
}

function ConfettiLayer({ pieces }: { pieces: ConfettiPiece[] }) {
  if (pieces.length === 0) return null;
  return (
    <div
      className="pointer-events-none fixed inset-0 z-[70] overflow-hidden"
      aria-hidden="true"
    >
      {pieces.map((piece) => (
        <span
          key={piece.id}
          className="absolute top-0 block"
          style={
            {
              left: `${piece.left}%`,
              width: piece.size,
              height: piece.size * 0.62,
              backgroundColor: piece.color,
              borderRadius: piece.round ? 999 : 2,
              animation: `sunny-confetti ${piece.duration}ms linear ${piece.delay}ms forwards`,
              "--sunny-drift": `${piece.drift}px`,
              "--sunny-spin": `${piece.spin}deg`,
            } as CSSProperties
          }
        />
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */

export default function SunnyScoopPage() {
  const pageRef = useRef<HTMLElement | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const confettiTimerRef = useRef<number | null>(null);

  const [hydrated, setHydrated] = useState(false);
  const [stage, setStage] = useState<Stage>("welcome");
  const [editionNumber, setEditionNumber] = useState(0);
  const [edition, setEdition] = useState<Story[]>(() => createEdition(0));
  const [round, setRound] = useState(0);
  const [results, setResults] = useState<Story[]>([]);
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [hint, setHint] = useState<string | null>(null);
  const [stars, setStars] = useState(0);
  const [printed, setPrinted] = useState(false);
  const [celebrate, setCelebrate] = useState(false);
  const [confetti, setConfetti] = useState<ConfettiPiece[]>([]);
  const [soundOn, setSoundOn] = useState(true);
  const [isCozy, setIsCozy] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [fullscreenSupported, setFullscreenSupported] = useState(false);

  const story = stage === "playing" ? edition[round] : undefined;

  /* ---------------------------- palette ---------------------------- */

  const palette: Palette = isCozy
    ? {
        bg: "#1f1b3a",
        surface: "#2b2650",
        ink: "#f7f2ff",
        muted: "#beb5dc",
        border: "#4a4179",
        soft: "#241f45",
        paper: "#332d5c",
        sky: "linear-gradient(160deg, #241f45 0%, #332d5c 55%, #4a4179 100%)",
        shadow: "rgba(0, 0, 0, 0.5)",
        sceneVeil:
          "linear-gradient(rgba(31, 27, 58, 0.42), rgba(31, 27, 58, 0.52))",
      }
    : {
        bg: "#fff9ec",
        surface: "#ffffff",
        ink: "#2b2d42",
        muted: "#6b6579",
        border: "#f2dfb8",
        soft: "#fff3d6",
        paper: "#fffdf7",
        sky: "linear-gradient(160deg, #bfe9ff 0%, #ffe9c8 60%, #fff9ec 100%)",
        shadow: "rgba(146, 109, 46, 0.18)",
        sceneVeil: "linear-gradient(rgba(255, 249, 236, 0), rgba(255, 249, 236, 0))",
      };

  const accent: Accent = isCozy
    ? {
        orange: "#ffb347",
        orangeDeep: "#c9862a",
        teal: "#4be0d0",
        tealDeep: "#239a8e",
        coral: "#ff8b8b",
        purple: "#b98bff",
        purpleDeep: "#7a4bc4",
        gold: "#ffe08a",
        goldDeep: "#c9a63e",
        onAccent: "#231a38",
      }
    : {
        orange: "#ff9f1c",
        orangeDeep: "#d97f00",
        teal: "#2ec4b6",
        tealDeep: "#1d8f85",
        coral: "#ff6b6b",
        purple: "#9b5de5",
        purpleDeep: "#6b3aa8",
        gold: "#ffd166",
        goldDeep: "#e6b833",
        onAccent: "#2b2d42",
      };

  const unlockedRewards = REWARDS.filter((reward) => stars >= reward.stars);
  const pipHat =
    unlockedRewards.length > 0 ? unlockedRewards[unlockedRewards.length - 1].emoji : null;
  const nextReward = REWARDS.find((reward) => stars < reward.stars) ?? null;
  const previousThreshold =
    [...REWARDS].reverse().find((reward) => stars >= reward.stars)?.stars ?? 0;
  const rewardProgress = nextReward
    ? Math.min(
        100,
        Math.round(
          ((stars - previousThreshold) / (nextReward.stars - previousThreshold)) * 100,
        ),
      )
    : 100;

  /* ----------------------------- sound ----------------------------- */

  const speakNow = useCallback((text: string) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    try {
      const synth = window.speechSynthesis;
      synth.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = "en-US";
      utterance.rate = 0.92;
      utterance.pitch = 1.12;
      const voices = synth.getVoices();
      const preferred =
        voices.find(
          (voice) =>
            /^en/i.test(voice.lang) &&
            /female|samantha|karen|zira|google us english/i.test(voice.name),
        ) ?? voices.find((voice) => /^en/i.test(voice.lang));
      if (preferred) utterance.voice = preferred;
      synth.speak(utterance);
    } catch {
      /* Speech is optional; the game keeps working without it. */
    }
  }, []);

  const speak = useCallback(
    (text: string) => {
      if (soundOn) speakNow(text);
    },
    [soundOn, speakNow],
  );

  const playChime = useCallback(
    (kind: "correct" | "hint" | "print") => {
      if (!soundOn || typeof window === "undefined") return;
      try {
        const AudioCtor =
          window.AudioContext ??
          (window as unknown as { webkitAudioContext?: typeof AudioContext })
            .webkitAudioContext;
        if (!AudioCtor) return;
        const ctx = audioCtxRef.current ?? new AudioCtor();
        audioCtxRef.current = ctx;
        if (ctx.state === "suspended") void ctx.resume();

        const notes =
          kind === "print"
            ? [523.25, 659.25, 783.99, 1046.5]
            : kind === "correct"
              ? [523.25, 659.25, 783.99]
              : [392, 329.63];

        notes.forEach((frequency, index) => {
          const start = ctx.currentTime + index * 0.09;
          const oscillator = ctx.createOscillator();
          const gain = ctx.createGain();
          oscillator.type = kind === "hint" ? "sine" : "triangle";
          oscillator.frequency.setValueAtTime(frequency, start);
          gain.gain.setValueAtTime(0.0001, start);
          gain.gain.exponentialRampToValueAtTime(kind === "hint" ? 0.1 : 0.16, start + 0.02);
          gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.24);
          oscillator.connect(gain);
          gain.connect(ctx.destination);
          oscillator.start(start);
          oscillator.stop(start + 0.26);
        });
      } catch {
        /* Audio is optional. */
      }
    },
    [soundOn],
  );

  /* ------------------------- saved settings ------------------------ */

  useEffect(() => {
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const applyMotion = () => setReducedMotion(motionQuery.matches);
    applyMotion();
    motionQuery.addEventListener("change", applyMotion);

    try {
      const savedStars = Number(window.localStorage.getItem(STORAGE.stars));
      if (Number.isFinite(savedStars) && savedStars > 0) {
        setStars(Math.floor(savedStars));
      }
      const savedSound = window.localStorage.getItem(STORAGE.sound);
      if (savedSound === "off") setSoundOn(false);
      if (window.localStorage.getItem(STORAGE.mode) === "cozy") setIsCozy(true);
    } catch {
      /* Private mode may block storage; defaults still work. */
    }

    setHydrated(true);
    return () => motionQuery.removeEventListener("change", applyMotion);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE.stars, String(stars));
    } catch {
      /* Ignore unavailable storage. */
    }
  }, [hydrated, stars]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE.sound, soundOn ? "on" : "off");
    } catch {
      /* Ignore unavailable storage. */
    }
  }, [hydrated, soundOn]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE.mode, isCozy ? "cozy" : "sunny");
    } catch {
      /* Ignore unavailable storage. */
    }
  }, [hydrated, isCozy]);

  /* --------------------------- fullscreen -------------------------- */

  useEffect(() => {
    setFullscreenSupported(
      Boolean(document.fullscreenEnabled && pageRef.current?.requestFullscreen),
    );
    const sync = () => setIsFullscreen(document.fullscreenElement === pageRef.current);
    document.addEventListener("fullscreenchange", sync);
    return () => document.removeEventListener("fullscreenchange", sync);
  }, []);

  const toggleFullscreen = async () => {
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      } else {
        await pageRef.current?.requestFullscreen();
      }
    } catch {
      /* Fullscreen may be blocked by the browser. */
    }
  };

  /* ---------------------------- cleanup ---------------------------- */

  useEffect(() => {
    return () => {
      if (confettiTimerRef.current !== null) {
        window.clearTimeout(confettiTimerRef.current);
      }
      try {
        window.speechSynthesis?.cancel();
      } catch {
        /* Ignore. */
      }
      void audioCtxRef.current?.close().catch(() => {
        /* Ignore. */
      });
    };
  }, []);

  useEffect(() => {
    if (!soundOn) {
      try {
        window.speechSynthesis?.cancel();
      } catch {
        /* Ignore. */
      }
    }
  }, [soundOn]);

  /* ---------------------------- gameplay --------------------------- */

  const speakStory = useCallback(
    (nextStory: Story) => {
      const reporter = reporterFor(nextStory);
      speak(`${reporter.name} says: ${nextStory.headline}`);
    },
    [speak],
  );

  const beginEdition = useCallback(
    (index: number) => {
      const nextEdition = createEdition(index);
      setEdition(nextEdition);
      setEditionNumber(index);
      setRound(0);
      setResults([]);
      setFeedback(null);
      setHint(null);
      setPrinted(false);
      setCelebrate(false);
      setConfetti([]);
      setStage("playing");
      if (confettiTimerRef.current !== null) {
        window.clearTimeout(confettiTimerRef.current);
        confettiTimerRef.current = null;
      }

      const first = nextEdition[0];
      if (first) {
        const reporter = reporterFor(first);
        speak(
          `Hi, little reporter! I'm Pip the Owl. ${reporter.name} says: ${first.headline}`,
        );
      }
    },
    [speak],
  );

  const choose = (choice: Choice) => {
    if (stage !== "playing" || feedback !== null || !story) return;

    const pickedReal = choice === "real";
    if (pickedReal === story.isReal) {
      const stamp = story.isReal ? "front" : "joke";
      const message = story.isReal
        ? REAL_PRAISE[round % REAL_PRAISE.length]
        : SILLY_PRAISE[round % SILLY_PRAISE.length];

      setFeedback({ kind: "correct", stamp, message });
      setHint(null);
      setResults((previous) => [...previous, story]);
      setStars((current) => current + 1);
      playChime("correct");
      speak(story.isReal ? "Yes! Real news on the front page." : "You caught Silly Fox!");
      return;
    }

    setHint(story.hint);
    playChime("hint");
    speak(story.hint);
  };

  const goNext = () => {
    if (!feedback) return;

    if (round + 1 >= edition.length) {
      setFeedback(null);
      setHint(null);
      setStage("complete");
      speak("Your newspaper is ready! Tap the big print newspaper button.");
      return;
    }

    const nextRound = round + 1;
    const nextStory = edition[nextRound];
    setRound(nextRound);
    setFeedback(null);
    setHint(null);
    if (nextStory) speakStory(nextStory);
  };

  const printNewspaper = () => {
    if (printed) return;

    setPrinted(true);
    setStars((current) => current + 3);
    playChime("print");

    const pieces = reducedMotion
      ? []
      : Array.from({ length: 64 }, (_, index): ConfettiPiece => ({
          id: index,
          left: Math.random() * 100,
          delay: Math.random() * 650,
          duration: 2300 + Math.random() * 1800,
          drift: (Math.random() - 0.5) * 220,
          spin:
            (Math.random() > 0.5 ? 1 : -1) * (360 + Math.random() * 540),
          size: 7 + Math.random() * 9,
          color: CONFETTI_COLORS[index % CONFETTI_COLORS.length],
          round: Math.random() > 0.5,
        }));

    setConfetti(pieces);
    setCelebrate(true);

    if (confettiTimerRef.current !== null) {
      window.clearTimeout(confettiTimerRef.current);
    }
    confettiTimerRef.current = window.setTimeout(() => {
      setCelebrate(false);
    }, 5200);

    speak(
      "Extra! Extra! Your Sunny Town Scoop is printed. You earned three gold stars. Pip is so proud of you!",
    );
  };

  const startNewEdition = () => {
    beginEdition(editionNumber + 1);
  };

  const toggleSound = () => {
    const next = !soundOn;
    setSoundOn(next);
    if (!next) {
      try {
        window.speechSynthesis?.cancel();
      } catch {
        /* Ignore. */
      }
      return;
    }
    if (stage === "playing" && story) {
      const reporter = reporterFor(story);
      speakNow(`${reporter.name} says: ${story.headline}`);
    }
  };

  const toggleMode = () => {
    setIsCozy((current) => !current);
  };

  /* ------------------------------ copy ----------------------------- */

  const pipMessage =
    stage === "playing"
      ? hint ??
        (feedback?.kind === "correct"
          ? feedback.message
          : "Tap the speaker to hear the story. Is it real and fun news, or a Silly Fox trick?")
      : stage === "complete"
        ? printed
          ? "You did it! Extra, extra! I am doing my happy owl dance for you."
          : "All three stories are stamped! Tap the big orange Print Newspaper button."
        : "Hi! I'm Pip the Owl. Let's make today's Sunny Town Scoop together.";

  const pipMood: Mood =
    hint !== null
      ? "hint"
      : feedback?.kind === "correct" || (stage === "complete" && printed)
        ? "cheer"
        : stage === "complete"
          ? "hint"
          : "idle";

  const stampColor = feedback?.stamp === "joke" ? accent.purple : accent.teal;
  const stampLabel =
    feedback?.stamp === "joke" ? "Joke Box!" : "Front Page!";

  const controlClass =
    "inline-flex min-h-11 cursor-pointer touch-manipulation items-center justify-center gap-1.5 rounded-2xl border-2 border-b-4 px-3 text-xs font-extrabold uppercase tracking-wide transition-all hover:brightness-105 active:translate-y-0.5 active:border-b-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff9f1c] focus-visible:ring-offset-2";
  const controlStyle: CSSProperties = {
    backgroundColor: palette.surface,
    borderColor: palette.border,
    color: palette.ink,
  };

  const primaryClass =
    "inline-flex min-h-[60px] cursor-pointer touch-manipulation items-center justify-center gap-2 rounded-[22px] border-2 border-b-[6px] px-5 text-base font-black uppercase tracking-wide transition-all hover:brightness-105 active:translate-y-1 active:border-b-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff9f1c] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60";

  const sceneStyle = (storyScene: string): CSSProperties => ({
    backgroundImage: isCozy ? `${palette.sceneVeil}, ${storyScene}` : storyScene,
  });

  return (
    <main
      ref={pageRef}
      className={`relative w-full overflow-x-hidden font-sans px-3 pb-10 sm:px-5 ${
        isFullscreen
          ? "h-[100dvh] min-h-[100dvh] overflow-y-auto pt-3 sm:pt-4"
          : "min-h-[100dvh] pt-16 sm:pt-20"
      }`}
      style={{ backgroundColor: palette.bg, color: palette.ink }}
    >
      <ConfettiLayer pieces={celebrate ? confetti : []} />

      {/* Ambient background */}
      <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden" aria-hidden="true">
        <div
          className="absolute -left-24 -top-20 h-72 w-72 rounded-full blur-3xl"
          style={{ backgroundColor: `${accent.orange}24` }}
        />
        <div
          className="absolute -right-20 top-1/3 h-80 w-80 rounded-full blur-3xl"
          style={{ backgroundColor: `${accent.teal}22` }}
        />
        <div
          className="absolute bottom-0 left-1/3 h-64 w-64 rounded-full blur-3xl"
          style={{ backgroundColor: `${accent.purple}1f` }}
        />
      </div>

      <div className="relative z-10 mx-auto flex w-full max-w-6xl flex-col gap-4">
        {/* ------------------------- Utility bar ------------------------- */}
        <header className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2">
            <Link
              href="/game"
              aria-label="Back to game menu"
              title="Back to game menu"
              className={controlClass}
              style={controlStyle}
            >
              <ArrowLeft size={18} aria-hidden="true" />
              <span className="hidden sm:inline">Menu</span>
            </Link>
            <div className="min-w-0">
              <p
                className="text-[10px] font-extrabold uppercase tracking-[0.24em]"
                style={{ color: palette.muted }}
              >
                Little Reporter
              </p>
              <h1 className="truncate text-xl font-black leading-tight tracking-tight sm:text-2xl">
                Sunny Scoop
              </h1>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={toggleSound}
              aria-pressed={soundOn}
              aria-label={soundOn ? "Turn sound and read-aloud off" : "Turn sound and read-aloud on"}
              title={soundOn ? "Sound is on" : "Sound is off"}
              className={controlClass}
              style={{
                ...controlStyle,
                borderColor: soundOn ? `${accent.teal}99` : palette.border,
              }}
            >
              {soundOn ? (
                <Volume2 size={18} aria-hidden="true" />
              ) : (
                <VolumeX size={18} aria-hidden="true" />
              )}
              <span className="hidden md:inline">{soundOn ? "Sound on" : "Muted"}</span>
            </button>

            <div
              role="status"
              aria-live="polite"
              aria-label={`${stars} gold stars`}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-2xl border-2 border-b-4 px-3 text-base font-black"
              style={{
                backgroundColor: accent.gold,
                borderColor: accent.goldDeep,
                color: "#3a2b00",
              }}
            >
              <Star size={18} aria-hidden="true" />
              <span>{stars}</span>
            </div>

            <button
              type="button"
              onClick={toggleMode}
              aria-pressed={isCozy}
              aria-label={isCozy ? "Switch to Sunny Day mode" : "Switch to Cozy Bedtime mode"}
              title={isCozy ? "Sunny Day mode" : "Cozy Bedtime mode"}
              className={controlClass}
              style={controlStyle}
            >
              {isCozy ? <Sun size={18} aria-hidden="true" /> : <Moon size={18} aria-hidden="true" />}
              <span className="hidden md:inline">{isCozy ? "Sunny" : "Cozy"}</span>
            </button>

            {fullscreenSupported && (
              <button
                type="button"
                onClick={toggleFullscreen}
                aria-label={isFullscreen ? "Exit fullscreen" : "Enter fullscreen"}
                title={isFullscreen ? "Exit fullscreen" : "Enter fullscreen"}
                className={`${controlClass} w-11 px-0`}
                style={controlStyle}
              >
                {isFullscreen ? (
                  <Minimize2 size={18} aria-hidden="true" />
                ) : (
                  <Maximize2 size={18} aria-hidden="true" />
                )}
              </button>
            )}
          </div>
        </header>

        {/* --------------------------- Welcome --------------------------- */}
        {stage === "welcome" && (
          <section aria-labelledby="sunny-welcome-title" className="flex flex-col gap-4">
            <div
              className="relative overflow-hidden rounded-[28px] border-2 p-5 shadow-2xl sm:p-8"
              style={{
                background: palette.sky,
                borderColor: palette.border,
                boxShadow: `0 24px 60px -34px ${palette.shadow}`,
              }}
            >
              <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
                <div className="absolute -right-5 -top-8 animate-[sunny-sun_22s_linear_infinite] text-8xl opacity-90">
                  {isCozy ? "🌙" : "☀️"}
                </div>
                <div className="absolute left-5 top-8 animate-[sunny-float_5s_ease-in-out_infinite] text-4xl opacity-80">
                  ☁️
                </div>
                <div className="absolute bottom-6 right-1/4 animate-[sunny-float_7s_ease-in-out_infinite] text-3xl opacity-70">
                  ☁️
                </div>
                {isCozy && (
                  <div className="absolute right-24 top-16 animate-[sunny-blink_4s_ease-in-out_infinite] text-xl opacity-80">
                    ⭐
                  </div>
                )}
              </div>

              <div className="relative z-10 flex flex-col items-center gap-4 text-center sm:flex-row sm:items-center sm:text-left">
                <div className="relative shrink-0" aria-hidden="true">
                  <div className="animate-[sunny-float_3.6s_ease-in-out_infinite] text-[86px] leading-none drop-shadow-lg">
                    🦉
                  </div>
                  {pipHat && (
                    <span className="absolute -right-1 -top-1 text-3xl">{pipHat}</span>
                  )}
                </div>
                <div className="min-w-0">
                  <p
                    className="text-[10px] font-extrabold uppercase tracking-[0.28em]"
                    style={{ color: accent.orangeDeep }}
                  >
                    Sunny Town Picture Newspaper
                  </p>
                  <h2
                    id="sunny-welcome-title"
                    className="mt-1 text-3xl font-black leading-tight tracking-tight sm:text-4xl"
                  >
                    Welcome, little reporter!
                  </h2>
                  <p className="mt-2 max-w-2xl text-base font-bold leading-relaxed sm:text-lg">
                    I&apos;m Pip the Owl. Three picture stories are waiting. Listen to each one,
                    then tell me: is it <span style={{ color: accent.tealDeep }}>real news</span>{" "}
                    or a <span style={{ color: accent.purpleDeep }}>Silly Fox trick</span>?
                  </p>
                  <p className="mt-1 text-xs font-bold" style={{ color: palette.muted }}>
                    No timer · No losing · Just giggles and gold stars
                  </p>
                </div>
              </div>

              <div className="relative z-10 mt-5 grid gap-2 sm:grid-cols-3">
                {[
                  { emoji: "👀", title: "1. See & hear", detail: "A big picture story pops up." },
                  { emoji: "✓", title: "2. Choose a stamp", detail: "Real news or Silly Fox?" },
                  { emoji: "🎉", title: "3. Print & cheer", detail: "Confetti and gold stars!" },
                ].map((step) => (
                  <div
                    key={step.title}
                    className="rounded-2xl border-2 px-3 py-2.5"
                    style={{
                      backgroundColor: `${palette.surface}b8`,
                      borderColor: palette.border,
                    }}
                  >
                    <p className="text-sm font-black">
                      <span className="mr-1.5" aria-hidden="true">
                        {step.emoji}
                      </span>
                      {step.title}
                    </p>
                    <p className="mt-0.5 text-[11px] font-bold" style={{ color: palette.muted }}>
                      {step.detail}
                    </p>
                  </div>
                ))}
              </div>

              <div className="relative z-10 mt-5 flex justify-center sm:justify-start">
                <button
                  type="button"
                  onClick={() => beginEdition(0)}
                  className={`${primaryClass} w-full sm:w-auto`}
                  style={{
                    backgroundColor: accent.orange,
                    borderColor: accent.orangeDeep,
                    color: accent.onAccent,
                  }}
                >
                  <Newspaper size={21} aria-hidden="true" />
                  Start my newspaper!
                </button>
              </div>
            </div>

            <div className="grid gap-3 md:grid-cols-2">
              <div
                className="rounded-[24px] border-2 p-4 sm:p-5"
                style={{ backgroundColor: palette.surface, borderColor: palette.border }}
              >
                <p
                  className="text-[10px] font-extrabold uppercase tracking-[0.22em]"
                  style={{ color: palette.muted }}
                >
                  Meet your newsroom pals
                </p>
                <div className="mt-3 grid gap-2 sm:grid-cols-3">
                  {REPORTER_LIST.map((reporter) => (
                    <div
                      key={reporter.id}
                      className="flex items-center gap-2 rounded-2xl border-2 p-2"
                      style={{
                        backgroundColor: `${reporter.accent}14`,
                        borderColor: `${reporter.accent}55`,
                      }}
                    >
                      <span className="text-3xl" aria-hidden="true">
                        {reporter.emoji}
                      </span>
                      <div className="min-w-0">
                        <p className="text-xs font-black leading-tight">{reporter.name}</p>
                        <p
                          className="text-[9px] font-bold uppercase leading-tight tracking-wider"
                          style={{ color: palette.muted }}
                        >
                          {reporter.role}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <RewardCard
                stars={stars}
                nextReward={nextReward}
                progress={rewardProgress}
                palette={palette}
                accent={accent}
              />
            </div>
          </section>
        )}

        {/* --------------------------- Playing --------------------------- */}
        {stage === "playing" && story && (
          <section
            aria-label={`Story ${round + 1} of ${edition.length}`}
            className="grid gap-3 lg:grid-cols-[minmax(0,240px)_minmax(0,1fr)_minmax(0,270px)] lg:items-start lg:gap-4"
          >
            <aside className="hidden flex-col gap-3 lg:flex">
              <PipBubble
                message={pipMessage}
                mood={pipMood}
                hat={pipHat}
                palette={palette}
                accent={accent}
              />
              <div
                className="rounded-[24px] border-2 p-3 text-xs font-bold"
                style={{ backgroundColor: palette.surface, borderColor: palette.border }}
              >
                <p className="flex items-center gap-2">
                  <span
                    className="inline-block h-3 w-3 rounded-full"
                    style={{ backgroundColor: accent.teal }}
                    aria-hidden="true"
                  />
                  Real &amp; fun news → Front Page
                </p>
                <p className="mt-2 flex items-center gap-2">
                  <span
                    className="inline-block h-3 w-3 rounded-full"
                    style={{ backgroundColor: accent.purple }}
                    aria-hidden="true"
                  />
                  Silly Fox trick → Joke Box
                </p>
              </div>
            </aside>

            <div className="flex min-w-0 flex-col gap-3">
              {/* Mobile newspaper strip */}
              <div className="lg:hidden">
                <div
                  className="rounded-2xl border-2 px-3 py-2"
                  style={{ backgroundColor: palette.surface, borderColor: palette.border }}
                >
                  <div className="flex items-center justify-between gap-2">
                    <p
                      className="text-[9px] font-extrabold uppercase tracking-[0.2em]"
                      style={{ color: palette.muted }}
                    >
                      Sunny Town Scoop · {results.length}/{edition.length} stamped
                    </p>
                    <span className="text-lg" aria-hidden="true">
                      📰
                    </span>
                  </div>
                  <div className="mt-1.5 grid grid-cols-3 gap-1.5">
                    {edition.map((slot, index) => {
                      const filled = results[index];
                      return (
                        <div
                          key={`${slot.id}-mobile-slot`}
                          className="flex min-w-0 items-center gap-1 rounded-lg border-2 px-1.5 py-1"
                          style={{
                            borderStyle: filled ? "solid" : "dashed",
                            borderColor: filled
                              ? filled.isReal
                                ? accent.teal
                                : accent.purple
                              : palette.border,
                            backgroundColor: filled ? `${palette.soft}` : "transparent",
                          }}
                        >
                          <span className="text-lg" aria-hidden="true">
                            {filled ? filled.emoji : index + 1}
                          </span>
                          <span className="min-w-0 truncate text-[9px] font-extrabold">
                            {filled ? (filled.isReal ? "Front ✓" : "Silly 😄") : "Empty"}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Story card */}
              <div
                key={story.id}
                className="animate-[sunny-pop_480ms_ease-out] overflow-hidden rounded-[28px] border-2"
                style={{
                  backgroundColor: palette.surface,
                  borderColor: palette.border,
                  boxShadow: `0 22px 50px -30px ${palette.shadow}`,
                }}
              >
                <div
                  className="relative flex aspect-[4/3] items-center justify-center overflow-hidden sm:aspect-[16/9]"
                  style={sceneStyle(story.scene)}
                >
                  <div
                    className="absolute left-1/2 top-1/2 h-44 w-44 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/40 blur-2xl sm:h-60 sm:w-60"
                    aria-hidden="true"
                  />
                  <span
                    className="relative z-10 animate-[sunny-float_4s_ease-in-out_infinite] text-[94px] drop-shadow-xl sm:text-[124px]"
                    aria-hidden="true"
                  >
                    {story.emoji}
                  </span>
                  {story.extras.map((extra, index) => (
                    <span
                      key={`${story.id}-extra-${index}`}
                      aria-hidden="true"
                      className={`absolute text-3xl opacity-90 sm:text-4xl ${
                        index === 0
                          ? "left-[8%] top-[16%]"
                          : "bottom-[14%] right-[9%]"
                      }`}
                      style={{
                        animation: `sunny-float ${4.4 + index}s ease-in-out infinite`,
                      }}
                    >
                      {extra}
                    </span>
                  ))}

                  <div
                    className="absolute left-2.5 top-2.5 z-20 flex items-center gap-1.5 rounded-full px-2.5 py-1.5 sm:left-3 sm:top-3"
                    style={{ backgroundColor: "rgba(255, 253, 247, 0.94)", color: "#2b2d42" }}
                  >
                    <span className="text-lg leading-none" aria-hidden="true">
                      {reporterFor(story).emoji}
                    </span>
                    <span className="text-[10px] font-black uppercase tracking-wider">
                      {reporterFor(story).name}
                    </span>
                  </div>

                  <div
                    className="absolute right-2.5 top-2.5 z-20 rounded-full px-2.5 py-1.5 text-[10px] font-black uppercase tracking-wider sm:right-3 sm:top-3"
                    style={{ backgroundColor: "rgba(43, 45, 66, 0.8)", color: "#ffffff" }}
                  >
                    Story {round + 1}/{edition.length}
                  </div>

                  {feedback?.kind === "correct" && (
                    <div className="absolute inset-0 z-30 flex items-center justify-center bg-black/25 p-4">
                      <span
                        className="animate-[sunny-stamp_480ms_ease-out] rounded-2xl border-4 px-5 py-2 text-2xl font-black uppercase tracking-wider shadow-xl sm:text-3xl"
                        style={{
                          borderColor: stampColor,
                          color: stampColor,
                          backgroundColor: "#fffdf7",
                        }}
                      >
                        {stampLabel}
                      </span>
                    </div>
                  )}
                </div>

                <div className="p-4 sm:p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p
                        className="text-[10px] font-extrabold uppercase tracking-[0.2em]"
                        style={{ color: palette.muted }}
                      >
                        {reporterFor(story).role}
                      </p>
                      <h2 className="mt-1 text-2xl font-black leading-tight tracking-tight sm:text-3xl">
                        {story.headline}
                      </h2>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        const reporter = reporterFor(story);
                        speak(
                          `${reporter.name} says: ${story.headline}. Is it real news or a Silly Fox trick?`,
                        );
                      }}
                      aria-label="Read the story out loud"
                      title="Read the story out loud"
                      className={`${controlClass} w-12 shrink-0 px-0`}
                      style={{
                        ...controlStyle,
                        borderColor: `${accent.orange}88`,
                        backgroundColor: `${accent.orange}1f`,
                      }}
                    >
                      <Volume2 size={20} aria-hidden="true" />
                    </button>
                  </div>
                  <p className="mt-2 text-xs font-bold" style={{ color: palette.muted }}>
                    Look at the picture, then choose a stamp below.
                  </p>
                </div>
              </div>

              {/* Mobile Pip bubble */}
              <div className="lg:hidden">
                <PipBubble
                  message={pipMessage}
                  mood={pipMood}
                  hat={pipHat}
                  palette={palette}
                  accent={accent}
                />
              </div>

              {/* Actions / correct feedback */}
              {feedback?.kind === "correct" ? (
                <div
                  className="flex flex-wrap items-center justify-between gap-3 rounded-[24px] border-2 p-3 sm:p-4"
                  style={{
                    backgroundColor: `${accent.gold}26`,
                    borderColor: `${accent.goldDeep}66`,
                  }}
                >
                  <div className="min-w-0">
                    <p
                      className="text-[10px] font-extrabold uppercase tracking-[0.2em]"
                      style={{ color: accent.orangeDeep }}
                    >
                      Gold star earned! +1 ⭐
                    </p>
                    <p className="mt-0.5 text-base font-black sm:text-lg">
                      {feedback.stamp === "front"
                        ? "Real news on the front page!"
                        : "Silly Fox caught!"}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={goNext}
                    className={`${primaryClass} w-full sm:w-auto`}
                    style={{
                      backgroundColor: accent.orange,
                      borderColor: accent.orangeDeep,
                      color: accent.onAccent,
                    }}
                  >
                    {round + 1 >= edition.length ? (
                      <>
                        Print my newspaper
                        <Newspaper size={19} aria-hidden="true" />
                      </>
                    ) : (
                      <>
                        Next story
                        <ArrowRight size={19} aria-hidden="true" />
                      </>
                    )}
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
                  <button
                    type="button"
                    onClick={() => choose("real")}
                    aria-label="This is real and fun news — send it to the front page"
                    className={`${primaryClass} min-h-[78px] flex-col gap-0 px-2 text-center sm:min-h-[86px]`}
                    style={{
                      backgroundColor: accent.teal,
                      borderColor: accent.tealDeep,
                      color: accent.onAccent,
                    }}
                  >
                    <span className="text-2xl leading-none" aria-hidden="true">
                      ✓
                    </span>
                    <span className="text-sm leading-tight sm:text-base">Real News</span>
                    <span className="text-[9px] font-extrabold uppercase tracking-wider opacity-80">
                      Front Page
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => choose("silly")}
                    aria-label="This is a Silly Fox trick — send it to the joke box"
                    className={`${primaryClass} min-h-[78px] flex-col gap-0 px-2 text-center sm:min-h-[86px]`}
                    style={{
                      backgroundColor: accent.purple,
                      borderColor: accent.purpleDeep,
                      color: accent.onAccent,
                    }}
                  >
                    <span className="text-2xl leading-none" aria-hidden="true">
                      😄
                    </span>
                    <span className="text-sm leading-tight sm:text-base">Silly Fox!</span>
                    <span className="text-[9px] font-extrabold uppercase tracking-wider opacity-80">
                      Joke Box
                    </span>
                  </button>
                </div>
              )}
            </div>

            {/* Desktop newspaper preview */}
            <aside className="hidden flex-col gap-3 lg:flex">
              <div
                className="rounded-[24px] border-2 p-3"
                style={{ backgroundColor: palette.surface, borderColor: palette.border }}
              >
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p
                      className="text-[9px] font-extrabold uppercase tracking-[0.2em]"
                      style={{ color: palette.muted }}
                    >
                      Today&apos;s paper
                    </p>
                    <p className="text-sm font-black leading-tight">Sunny Town Scoop</p>
                  </div>
                  <span className="text-2xl" aria-hidden="true">
                    📰
                  </span>
                </div>

                <div className="mt-3 flex flex-col gap-2">
                  {edition.map((slot, index) => {
                    const filled = results[index];
                    return (
                      <div
                        key={`${slot.id}-desktop-slot`}
                        className="flex min-w-0 items-center gap-2 rounded-2xl border-2 p-2"
                        style={{
                          borderStyle: filled ? "solid" : "dashed",
                          borderColor: filled
                            ? filled.isReal
                              ? accent.teal
                              : accent.purple
                            : palette.border,
                          backgroundColor: filled ? `${accent.gold}14` : "transparent",
                        }}
                      >
                        <span
                          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-2xl"
                          style={{ ...sceneStyle(slot.scene) }}
                          aria-hidden="true"
                        >
                          {filled ? filled.emoji : index + 1}
                        </span>
                        <div className="min-w-0">
                          <p className="line-clamp-2 text-[11px] font-extrabold leading-tight">
                            {filled ? filled.headline : "Empty slot"}
                          </p>
                          {filled && (
                            <p
                              className="text-[9px] font-black uppercase tracking-wider"
                              style={{
                                color: filled.isReal ? accent.tealDeep : accent.purpleDeep,
                              }}
                            >
                              {filled.isReal ? "✓ Front Page" : "😄 Joke Box"}
                            </p>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>

                <p
                  className="mt-2.5 text-center text-[10px] font-bold"
                  style={{ color: palette.muted }}
                >
                  Fill all 3 slots to print!
                </p>
              </div>

              <RewardCard
                stars={stars}
                nextReward={nextReward}
                progress={rewardProgress}
                palette={palette}
                accent={accent}
              />
            </aside>
          </section>
        )}

        {/* -------------------------- Complete -------------------------- */}
        {stage === "complete" && (
          <section
            aria-labelledby="sunny-newspaper-title"
            className="flex flex-col gap-4"
          >
            {printed && (
              <div
                className="animate-[sunny-pop_500ms_ease-out] rounded-[24px] border-2 px-4 py-3 text-center"
                style={{
                  backgroundColor: `${accent.gold}2e`,
                  borderColor: `${accent.goldDeep}88`,
                }}
              >
                <p className="text-lg font-black sm:text-xl">
                  🎉 Extra! Extra! Your newspaper is printed! 🎉
                </p>
                <p className="mt-0.5 text-xs font-bold" style={{ color: palette.muted }}>
                  You earned 3 gold stars. Pip is doing a happy owl dance!
                </p>
              </div>
            )}

            <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_minmax(0,300px)] lg:items-start lg:gap-4">
              <div className="order-2 lg:order-1">
                <article
                  className="rounded-[28px] border-4 p-4 shadow-2xl sm:p-6"
                  style={{
                    backgroundColor: palette.paper,
                    borderColor: palette.border,
                    boxShadow: `0 26px 60px -34px ${palette.shadow}`,
                  }}
                >
                  <div className="border-b-2 border-dashed pb-3 text-center" style={{ borderColor: palette.border }}>
                    <div className="text-3xl" aria-hidden="true">
                      {isCozy ? "🌙" : "☀️"}
                    </div>
                    <h2
                      id="sunny-newspaper-title"
                      className="mt-1 text-2xl font-black uppercase leading-tight tracking-tight sm:text-4xl"
                    >
                      The Sunny Town Scoop
                    </h2>
                    <p
                      className="mt-1 text-[9px] font-extrabold uppercase tracking-[0.3em] sm:text-[10px]"
                      style={{ color: palette.muted }}
                    >
                      Picture Newspaper · Edition No. {editionNumber + 1}
                    </p>
                  </div>

                  <div className="mt-3 grid grid-cols-3 gap-1.5 sm:gap-3">
                    {results.map((item) => {
                      const reporter = reporterFor(item);
                      return (
                        <div
                          key={`paper-${item.id}`}
                          className="overflow-hidden rounded-xl border-2 sm:rounded-2xl"
                          style={{ borderColor: palette.border }}
                        >
                          <div
                            className="flex aspect-square items-center justify-center text-4xl sm:text-5xl"
                            style={sceneStyle(item.scene)}
                            aria-hidden="true"
                          >
                            {item.emoji}
                          </div>
                          <div className="p-1.5 sm:p-2.5">
                            <p className="text-[10px] font-black leading-snug sm:text-xs">
                              {item.headline}
                            </p>
                            <p
                              className="mt-0.5 truncate text-[8px] font-bold uppercase tracking-wider sm:text-[9px]"
                              style={{ color: palette.muted }}
                            >
                              {reporter.emoji} {reporter.name}
                            </p>
                            <span
                              className="mt-1 inline-flex rounded-full px-1.5 py-0.5 text-[8px] font-black uppercase tracking-wider sm:text-[9px]"
                              style={{
                                backgroundColor: item.isReal
                                  ? `${accent.teal}33`
                                  : `${accent.purple}33`,
                                color: item.isReal ? accent.tealDeep : accent.purpleDeep,
                              }}
                            >
                              {formatStamp(item)}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                    <p
                      className="text-[9px] font-extrabold uppercase tracking-[0.16em]"
                      style={{ color: palette.muted }}
                    >
                      Reported by Barnaby · Zippy · Pip the Owl
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        const summary = results
                          .map(
                            (item) =>
                              `${item.headline}. ${item.isReal ? "Front page" : "Joke box"}.`,
                          )
                          .join(" ");
                        speak(`The Sunny Town Scoop. Edition ${editionNumber + 1}. ${summary}`);
                      }}
                      aria-label="Read the newspaper out loud"
                      title="Read the newspaper out loud"
                      className={`${controlClass} w-10 px-0`}
                      style={controlStyle}
                    >
                      <Volume2 size={17} aria-hidden="true" />
                    </button>
                  </div>
                </article>
              </div>

              <aside className="order-1 flex flex-col gap-3 lg:order-2">
                <PipBubble
                  message={pipMessage}
                  mood={pipMood}
                  hat={pipHat}
                  palette={palette}
                  accent={accent}
                />

                {!printed ? (
                  <div
                    className="rounded-[24px] border-2 p-4 text-center"
                    style={{
                      backgroundColor: palette.surface,
                      borderColor: palette.border,
                    }}
                  >
                    <p className="text-sm font-black">All 3 stories are stamped!</p>
                    <p className="mt-1 text-xs font-bold" style={{ color: palette.muted }}>
                      Tap the big orange button to print your paper.
                    </p>
                    <button
                      type="button"
                      onClick={printNewspaper}
                      className={`${primaryClass} mt-3 w-full`}
                      style={{
                        backgroundColor: accent.orange,
                        borderColor: accent.orangeDeep,
                        color: accent.onAccent,
                      }}
                    >
                      <Printer size={21} aria-hidden="true" />
                      Print Newspaper!
                    </button>
                  </div>
                ) : (
                  <div
                    className="animate-[sunny-pop_500ms_ease-out] rounded-[24px] border-2 p-4 text-center"
                    style={{
                      backgroundColor: `${accent.gold}26`,
                      borderColor: `${accent.goldDeep}77`,
                    }}
                  >
                    <p className="text-3xl" aria-hidden="true">
                      🎉🦉🎉
                    </p>
                    <p className="mt-1 text-lg font-black">Extra! Extra!</p>
                    <p className="mt-1 text-xs font-bold" style={{ color: palette.muted }}>
                      You earned 3 gold stars. You have {stars} ⭐ now!
                    </p>
                    <button
                      type="button"
                      onClick={startNewEdition}
                      className={`${primaryClass} mt-3 w-full`}
                      style={{
                        backgroundColor: accent.orange,
                        borderColor: accent.orangeDeep,
                        color: accent.onAccent,
                      }}
                    >
                      <RotateCcw size={19} aria-hidden="true" />
                      Make another newspaper
                    </button>
                    <Link
                      href="/game"
                      className={`${primaryClass} mt-2 w-full`}
                      style={{
                        backgroundColor: palette.surface,
                        borderColor: palette.border,
                        color: palette.ink,
                      }}
                    >
                      <ArrowLeft size={19} aria-hidden="true" />
                      Back to menu
                    </Link>
                  </div>
                )}

                <RewardCard
                  stars={stars}
                  nextReward={nextReward}
                  progress={rewardProgress}
                  palette={palette}
                  accent={accent}
                />
              </aside>
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
