// file: app/game/AIChat/page.tsx

"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowUpRight,
  Bot,
  ChevronDown,
  ChevronUp,
  Gamepad2,
  Search,
  Send,
  Sparkles,
  X,
} from "lucide-react";

/* ------------------------------------------------------------------ */
/* Local knowledge base — no network, fully deterministic              */
/* ------------------------------------------------------------------ */

type GameCategory =
  | "Kids"
  | "Action"
  | "Puzzle"
  | "Memory"
  | "Strategy"
  | "Simulation"
  | "Quiz"
  | "Typing"
  | "Utility"
  | "Chat";

interface GameInfo {
  id: string;
  name: string;
  path: string;
  category: GameCategory;
  description: string;
  howToPlay: string;
  tip: string;
  keywords: string[];
}

const GAMES: GameInfo[] = [
  {
    id: "deadline-desk",
    name: "Deadline Desk",
    path: "/game/DeadlineDesk",
    category: "Simulation",
    description:
      "A 75-second newsroom sorting game: read the wire, file each story to the right desk, and protect the front page before the presses roll.",
    howToPlay:
      "Drag the top story into Front Page, City Desk, or Spike, or press 1, 2, or 3. National and breaking wire copy goes to the front, city-tipline stories go local, and unverified tips get spiked. A correct call builds your streak; three wrong calls end the shift.",
    tip: "Read the source tag before the headline — NATIONAL, CITY, and UNVERIFIED are the fastest clues, and the clock keeps running while you decide.",
    keywords: [
      "deadline desk",
      "deadline",
      "newsroom",
      "newsroom rush",
      "newspaper",
      "editor",
      "editorial",
      "wire desk",
      "sort stories",
      "breaking news",
    ],
  },
  {
    id: "sunny-scoop",
    name: "Sunny Scoop",
    path: "/game/SunnyScoop",
    category: "Kids",
    description:
      "A cheerful newsroom game for ages 5–10: listen to picture stories with Pip the Owl, then stamp each one as real news or a Silly Fox trick.",
    howToPlay:
      "Tap Start my newspaper. Each round shows one big picture story from Barnaby Bear, Zippy Squirrel, or Silly Fox. Tap the speaker to hear the headline, then choose Real News to send it to the front page or Silly Fox to send it to the joke box. A wrong tap gives a gentle Pip hint and another try. After three stories, tap Print Newspaper for confetti and gold stars.",
    tip: "Silly Fox's stories are always pretend — if an elephant skateboards to the moon, tap Silly! Barnaby and Zippy report real things that happen in Sunny Town.",
    keywords: [
      "sunny scoop",
      "sunny",
      "scoop",
      "kids game",
      "kids news",
      "children game",
      "pip the owl",
      "pip",
      "silly fox",
      "barnaby bear",
      "zippy squirrel",
      "picture newspaper",
      "newsroom game",
      "real or fake",
      "real news",
      "pretend",
      "ကလေးဂိမ်း",
    ],
  },
  {
    id: "endless-runner",
    name: "Endless Runner",
    path: "/game/EndlessRunner",
    category: "Action",
    description:
      "A fast side-scrolling runner: jump over obstacles on a scrolling grid as the speed keeps climbing.",
    howToPlay:
      "Press Space or the Up arrow to jump, and press again for a double jump. Hold Space/Up together with the Right arrow to air-walk over wide gaps while your short fuel meter lasts. The further you run, the faster obstacles arrive.",
    tip: "Tap jump early and keep the double jump as a safety net — air-walk fuel refills when you land, so save it for the widest gaps.",
    keywords: [
      "endless runner",
      "runner",
      "endless run",
      "jump game",
      "platformer",
      "parkour",
      "obstacle course",
      "double jump",
      "air walk",
    ],
  },
  {
    id: "game-2048",
    name: "2048",
    path: "/game/Game2048",
    category: "Puzzle",
    description:
      "Merge numbered tiles on a 4×4 board until you build the glowing 2048 tile.",
    howToPlay:
      "Use the arrow keys, WASD, or swipe on touch to slide every tile at once. Matching numbers merge into their sum and a new 2 or 4 appears after each move. Reach 2048 to win; your best score is saved on this device.",
    tip: "Keep your largest tile pinned in one corner and build the rest of the board around it — never break that corner's row or column.",
    keywords: [
      "2048",
      "game 2048",
      "2048 game",
      "merge tiles",
      "merge game",
      "number merge",
    ],
  },
  {
    id: "simon-says",
    name: "Simon Says",
    path: "/game/SimonSays",
    category: "Memory",
    description:
      "Watch a glowing color sequence, then repeat it perfectly as the rounds grow longer.",
    howToPlay:
      "Press Start, watch the four pads flash (green, red, yellow, blue), then click them in the same order. Every correct round adds one step to the sequence; a single wrong pad ends the run. Your best streak is saved locally.",
    tip: "Whisper the color names as they flash and group long sequences into small chunks — that beats trying to memorize the whole pattern at once.",
    keywords: [
      "simon says",
      "simon",
      "sequence game",
      "memory lights",
      "color sequence",
      "light sequence",
      "ဆီမွန်",
    ],
  },
  {
    id: "full-stack-flash",
    name: "Full-Stack Flash",
    path: "/game/FullStackFlash",
    category: "Quiz",
    description:
      "A no-timer coding quiz for ages 10–16 with 10 categories (Web Foundations, HTML, CSS, JavaScript, React, Node.js, Python, Flask, C++, Full Stack), each with up to 450 random questions.",
    howToPlay:
      "Pick a category and difficulty (Easy 10 questions, Normal 15, Hard 20), then answer random multiple-choice questions. There is no timer. After each answer you see whether you were correct, points earned, and an explanation. Finish the round to see your total score and accuracy.",
    tip: "Start with Easy in a category you know, then try Hard for deeper concepts. Switch themes (Space/Ocean/Candy/Forest) and Day/Night mode to make it comfortable to play.",
    keywords: [
      "full stack flash",
      "fullstack flash",
      "full-stack flash",
      "quiz",
      "trivia",
      "web dev quiz",
      "technical quiz",
      "questions",
      "html quiz",
      "css quiz",
      "javascript quiz",
      "react quiz",
      "node quiz",
      "python quiz",
      "flask quiz",
      "c++ quiz",
      "web foundations",
      "no timer quiz",
      "easy normal hard",
      "day night mode",
      "coding quiz",
    ],
  },
  {
    id: "image-slider",
    name: "Image Slider",
    path: "/game/ImageSlider",
    category: "Puzzle",
    description:
      "A 3×3 sliding image puzzle — choose a preset or upload your own photo, then rebuild the picture tile by tile.",
    howToPlay:
      "Pick a preset image or upload a photo, then press Start 3×3 Puzzle. Click or tap a tile beside the empty slot, swipe the board, or use the arrow keys to slide tiles. Rebuild the picture to win; preview the reference with Preview or P, and toggle Numbers for 1–8 badges.",
    tip: "Solve the top row first, then the middle row, and finish the last two rows together — and upload a photo with a clear subject so matching is easier.",
    keywords: [
      "image slider",
      "image slide",
      "image puzzle",
      "picture puzzle",
      "photo puzzle",
      "tile slide",
      "sliding image",
      "upload photo",
    ],
  },
  {
    id: "guess-puzzle",
    name: "Life Hacker",
    path: "/game/GuessPuzzle",
    category: "Puzzle",
    description:
      "Decode everyday-life word puzzles across 100 timed levels and 10 difficulty tiers.",
    howToPlay:
      "Read the hint, type the word it describes, and submit before the timer runs out. Levels get longer and trickier in ten tiers, from three-letter objects to long daily-life terms.",
    tip: "Count the blanks first — the letter count plus the hint usually narrows the answer to one word before you start guessing.",
    keywords: [
      "guess puzzle",
      "life hacker",
      "lifehacker",
      "guess the word",
      "word puzzle",
      "decode",
      "riddle",
      "word guessing",
      "daily challenges",
    ],
  },
  {
    id: "memory-match",
    name: "Memory Match",
    path: "/game/MemoryMatch",
    category: "Memory",
    description:
      "Flip cards to pair eight matching cyber icons before the clock runs out.",
    howToPlay:
      "Click or tap two cards to reveal them. Matching icons stay open; anything else flips back. Clear all eight pairs with as few moves as possible — moves, time, and score are all tracked.",
    tip: "Remember each card's exact grid position, not just its icon — that is what cuts out repeat turns.",
    keywords: [
      "memory match",
      "matching game",
      "memory",
      "match cards",
      "card flip",
      "flip cards",
      "concentration",
      "pairs game",
      "မှတ်ဉာဏ်",
    ],
  },
  {
    id: "myanmar-typing",
    name: "Myanmar Typing",
    path: "/game/MyanmarTyping",
    category: "Typing",
    description:
      "Practice Myanmar Unicode typing with timed sentences scored for speed and accuracy.",
    howToPlay:
      "Type the displayed Myanmar sentence into the input box exactly as shown. Mistakes reduce accuracy while fast, correct typing raises your words-per-minute score.",
    tip: "Use a proper Myanmar Unicode keyboard layout and chase a steady rhythm — accuracy first, speed follows naturally.",
    keywords: [
      "myanmar typing",
      "typing",
      "type game",
      "typing test",
      "unicode typing",
      "keyboard game",
      "မြန်မာစာ",
      "စာတိုက်ခြင်း",
    ],
  },
  {
    id: "neon-breakout",
    name: "Breakout",
    path: "/game/NeonBreakout",
    category: "Action",
    description:
      "Bounce a ball with your paddle to shatter neon brick walls across 150 levels, collecting falling power-ups.",
    howToPlay:
      "Move the paddle with the Left/Right arrows, A/D, your mouse, or touch and press Space or click to launch. Clear every brick to advance through 150 levels that grow faster and denser. Catch dropping power-ups for a wide paddle (W), multi-ball (M), slow ball (S), fire ball (F), or an extra life (+). You have 3 lives (up to 5), can pause with P, and can enter fullscreen for a bigger field.",
    tip: "Strike the ball with the edge of the paddle to change its angle, and grab the fire-ball power-up to carve straight through multi-hit bricks.",
    keywords: [
      "breakout",
      "breakout game",
      "brick breaker",
      "bricks",
      "paddle ball",
      "firewall blocks",
      "power ups",
      "150 levels",
    ],
  },
  {
    id: "neon-outpost",
    name: "Outpost",
    path: "/game/NeonOutpost",
    category: "Strategy",
    description:
      "A turn-based base builder: gather, defend, and survive alien raids until your escape ship is ready.",
    howToPlay:
      "Each turn choose one action: Gather Metal, Recharge Core, Build Defense, Repair Base, or Build Ship. Every action advances the clock and aliens raid every fifth turn. Build the escape ship with 100 metal and 50 power to win.",
    tip: "Recharge when power runs low, then build defenses before turn five — the first raid hits hard with an empty perimeter.",
    keywords: [
      "outpost game",
      "outpost",
      "base building",
      "base builder",
      "alien swarm",
      "survival base",
      "turn-based base",
    ],
  },
  {
    id: "neon-pong",
    name: "Pong",
    path: "/game/NeonPong",
    category: "Action",
    description:
      "A retro paddle duel against a tracking AI — first to five points wins.",
    howToPlay:
      "Move your paddle with the arrow keys, A/D, mouse, or touch and return the ball past the AI paddle. Score five points before the computer does; each volley speeds the ball up.",
    tip: "Aim returns at the corners and vary where the ball hits your paddle — the AI tracks the ball, so sharp angles buy you points.",
    keywords: [
      "pong",
      "pong game",
      "retro pong",
      "paddle duel",
      "vs computer",
    ],
  },
  {
    id: "neon-snake",
    name: "Snake",
    path: "/game/NeonSnake",
    category: "Action",
    description:
      "Classic grid snake with cyberpunk visuals and three difficulty levels.",
    howToPlay:
      "Steer with the arrow keys, WASD, or a swipe. Eat the glowing food to grow and score; hitting a wall or your own tail ends the game. Pick Easy, Normal, or Hard before you start.",
    tip: "Queue your next turn early and keep a two-square buffer around your own tail — most deaths come from turning into yourself.",
    keywords: [
      "snake",
      "classic snake",
      "snake game",
      "grid snake",
      "စနိတ်း",
    ],
  },
  {
    id: "neon-ttt",
    name: "Tic-Tac-Toe",
    path: "/game/NeonTicTacToe",
    category: "Strategy",
    description:
      "Glowing 3-in-a-row duel — play a friend or challenge a smart AI opponent.",
    howToPlay:
      "Choose Player vs Player or Player vs AI, then click empty cells to place X or O. Get three in a row horizontally, vertically, or diagonally to win; a full board is a draw. Scores are kept during the session.",
    tip: "Against the AI, take the center first if you can — it wins or blocks immediately, so you need to create two threats at once to beat it.",
    keywords: [
      "tic tac toe",
      "tic-tac-toe",
      "tictactoe",
      "ttt",
      "noughts and crosses",
      "xo game",
      "ai opponent",
    ],
  },
  {
    id: "sliding-tile",
    name: "Sliding Puzzle",
    path: "/game/SlidingTilePuzzle",
    category: "Puzzle",
    description:
      "A solvable 3×3 sliding puzzle — put the numbered tiles back in perfect order.",
    howToPlay:
      "Click or tap any tile beside the empty space to slide it in. Arrange tiles 1 through 8 with the blank in the bottom-right corner. The shuffle is built from legal moves, so every board is guaranteed solvable.",
    tip: "Solve the top row first, then the middle row, and finish the last two rows together — random tile shuffling costs dozens of extra moves.",
    keywords: [
      "sliding tile",
      "sliding puzzle",
      "tile puzzle",
      "3x3 puzzle",
      "slide puzzle",
      "number slide",
      "8 puzzle",
    ],
  },
  {
    id: "sys-breach",
    name: "Sys Breach",
    path: "/game/SysBreach",
    category: "Strategy",
    description:
      "A cyberpunk deckbuilder roguelike: play combat cards to crack five layers of ICE.",
    howToPlay:
      "Each turn you get 3 energy and a hand of cards. Click DDOS for damage, FIREWALL for block, DATA_SPIKE for heavy damage, PROXY_SHIELD, or SYS_REBOOT to heal, then end your turn so the enemy can act. Clear all five floors to win.",
    tip: "Watch the enemy's telegraphed intent before spending energy — hold a FIREWALL for big attacks and save SYS_REBOOT for after a bad hit.",
    keywords: [
      "sys breach",
      "system breach",
      "deckbuilder",
      "deck builder",
      "roguelike",
      "card game",
      "hack game",
      "cyber deck",
      "ice",
    ],
  },
  {
    id: "ai-chat",
    name: "Game AI Bot",
    path: "/game/AIChat",
    category: "Chat",
    description:
      "This chat assistant — it answers questions about every game and tool on the site.",
    howToPlay:
      "Type a question such as “How to play Snake?” or “Recommend a puzzle game”, or use the quick prompts and browse list above. The bot runs entirely in your browser with no network calls.",
    tip: "Ask in plain English or with the Burmese keyword examples shown in the prompt chips — both are understood.",
    keywords: [
      "game ai bot",
      "ai chat",
      "chat bot",
      "chatbot",
      "this bot",
      "assistant",
      "help bot",
      "ai bot",
      "ဘော့တ်",
    ],
  },
  {
    id: "qr-generator",
    name: "QR Generator",
    path: "/game/QR",
    category: "Utility",
    description:
      "Create and customize QR codes for text or links, then export them in several formats.",
    howToPlay:
      "Enter a URL or text, pick foreground and background colors, a border style, corner style, and error-correction level, then download the result as PNG, JPG, SVG, or WEBP.",
    tip: "Keep the foreground much darker than the background and use error level H — scanners read high-contrast codes most reliably.",
    keywords: ["qr", "qr generator", "qr code", "qrcode", "barcode", "scan code", "ကုဒ်"],
  },
  {
    id: "kite-festival",
    name: "Kite Festival",
    path: "/game/KiteFestival",
    category: "Action",
    description:
      "Fly a diamond kite through a drifting 60-second festival sky, collecting orbs and rings while dodging storms.",
    howToPlay:
      "Steer with arrow keys, WASD, the pointer, or the on-screen pad; Space pauses. Collect glowing orbs (10 points times your combo) and thread rings (45 points), and avoid thorn clouds — each hit costs one of three lives. Survive the 60-second round to bank your score.",
    tip: "Chain orbs quickly to build the combo multiplier before it fades, and watch the wind indicator — gusts push your kite off line.",
    keywords: [
      "kite festival",
      "kite",
      "kite flying",
      "paper winds",
      "festival game",
      "fly a kite",
      "လေလွှင့်ပွဲ",
    ],
  },
];

/* ------------------------------------------------------------------ */
/* Deterministic language understanding                                 */
/* ------------------------------------------------------------------ */

interface GameLink {
  label: string;
  path: string;
}

interface BotReply {
  text: string;
  links: GameLink[];
}

interface RankedGame {
  game: GameInfo;
  score: number;
}

const CATEGORY_HINTS: Record<GameCategory, string[]> = {
  Kids: ["kids", "children", "child", "preschool", "family", "toddler", "young"],
  Action: ["action", "arcade", "reflex", "reaction", "fast-paced", "fast paced"],
  Puzzle: ["puzzle", "brain", "logic", "merge", "word game", "number game"],
  Memory: ["memory", "remember", "recall", "sequence", "matching"],
  Strategy: ["strategy", "strategic", "turn-based", "tactical", "deck", "planning"],
  Simulation: ["simulation", "sim", "newsroom", "sorting", "sorting game", "decision"],
  Quiz: ["quiz", "trivia", "knowledge", "questions", "web dev"],
  Typing: ["typing", "keyboard", "speed", "unicode"],
  Utility: ["utility", "tool", "generator", "export", "scanner"],
  Chat: ["chat", "bot", "assistant"],
};

const QUICK_PROMPTS = [
  "Which games are available?",
  "How to play Deadline Desk?",
  "How to play Snake?",
  "Recommend a puzzle game",
  "Give me a tip for 2048",
  "What is Kite Festival?",
  "Game with AI opponent",
  "ဂိမ်းတွေ ဘာတွေရှိလဲ? (list games)",
];

const WELCOME_TEXT =
  "Hi! I'm Game AI Bot. I know every game and tool on this site — I can describe any of them, explain the controls, recommend one by category, or hand you a pro tip. Ask me below, or use Browse games to explore the full arcade.";

function normalize(value: string): string {
  return value
    .toLowerCase()
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/\s+/g, " ")
    .trim();
}

function hasAny(query: string, words: string[]): boolean {
  return words.some((word) => query.includes(word));
}

function rankGames(query: string): RankedGame[] {
  return GAMES.map((game) => {
    let score = 0;
    for (const keyword of game.keywords) {
      if (query.includes(keyword)) score += keyword.length + 4;
    }
    return { game, score };
  })
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score);
}

function detectCategory(query: string): GameCategory | null {
  let best: { category: GameCategory; score: number } | null = null;
  for (const [category, words] of Object.entries(CATEGORY_HINTS) as Array<
    [GameCategory, string[]]
  >) {
    const score = words.reduce(
      (total, word) => total + (query.includes(word) ? word.length : 0),
      0,
    );
    if (score > 0 && (best === null || score > best.score)) {
      best = { category, score };
    }
  }
  return best === null ? null : best.category;
}

function toLink(game: GameInfo, label?: string): GameLink {
  return { label: label ?? game.name, path: game.path };
}

function findGame(id: string): GameInfo {
  return GAMES.find((game) => game.id === id) ?? GAMES[0];
}

function respondList(): BotReply {
  const order: GameCategory[] = [
    "Kids",
    "Action",
    "Puzzle",
    "Memory",
    "Strategy",
    "Simulation",
    "Quiz",
    "Typing",
    "Utility",
    "Chat",
  ];
  const lines = order
    .map((category) => {
      const names = GAMES.filter((game) => game.category === category)
        .map((game) => game.name)
        .sort((left, right) => left.localeCompare(right));
      return names.length > 0 ? `${category.toUpperCase()} — ${names.join(", ")}` : "";
    })
    .filter((line) => line.length > 0);
  const sortedGames = [...GAMES].sort((left, right) => left.name.localeCompare(right.name));

  return {
    text: `I know ${GAMES.length} games and tools on this site:\n\n${lines.join(
      "\n",
    )}\n\nTap a link below to jump straight in, or ask me how any of them play.`,
    links: sortedGames.map((game) => toLink(game)),
  };
}

function respondInfo(game: GameInfo): BotReply {
  return {
    text: `${game.name} — ${game.description}\n\nHow to play: ${game.howToPlay}\n\nPro tip: ${game.tip}\n\nOpen it with the link below.`,
    links: [toLink(game, `Play ${game.name}`)],
  };
}

function respondHowTo(game: GameInfo | null): BotReply {
  if (game === null) {
    return {
      text: "Which game's controls do you want? Tell me the name — for example “How to play Snake?” — or pick one below.",
      links: [
        toLink(findGame("neon-snake"), "Snake"),
        toLink(findGame("kite-festival"), "Kite Festival"),
        toLink(findGame("game-2048"), "2048"),
      ],
    };
  }
  return {
    text: `Here's how to play ${game.name}:\n\n${game.howToPlay}\n\nPro tip: ${game.tip}`,
    links: [toLink(game, `Open ${game.name}`)],
  };
}

function respondTip(game: GameInfo | null): BotReply {
  if (game === null) {
    return {
      text: "Which game's tip do you want? Try “Give me a tip for 2048” or “Tip for Kite Festival”.",
      links: [
        toLink(findGame("game-2048"), "2048"),
        toLink(findGame("neon-snake"), "Snake"),
      ],
    };
  }
  return {
    text: `Pro tip for ${game.name}:\n${game.tip}\n\nWant the full rules too? Ask “How to play ${game.name}”.`,
    links: [toLink(game, `Open ${game.name}`)],
  };
}

function respondRecommend(query: string, ranked: RankedGame[]): BotReply {
  const category = detectCategory(query);
  let pool =
    category === null || category === "Chat"
      ? []
      : GAMES.filter((game) => game.category === category);

  if (pool.length === 0 && ranked.length > 0) pool = [ranked[0].game];
  if (pool.length === 0) {
    pool = GAMES.filter((game) =>
      ["game-2048", "neon-snake", "kite-festival"].includes(game.id),
    );
  }

  const pick = pool[query.length % pool.length];
  const others = pool.filter((game) => game.id !== pick.id);
  const prefix = category === null ? "" : `${category.toLowerCase()} `;

  return {
    text: `For a ${prefix}pick, I'd start with ${pick.name}: ${pick.description}\n\nWhy it works: ${pick.tip}${
      others.length > 0
        ? `\n\nOther options: ${others.map((game) => game.name).join(", ")}.`
        : ""
    }`,
    links: pool.map((game) => toLink(game)),
  };
}

function respondAiOpponent(): BotReply {
  return {
    text: "Looking for an AI opponent?\n\n• Tic-Tac-Toe — choose Player vs AI and face a smart opponent that wins, blocks, and takes the center.\n• Pong — rally against a paddle AI that tracks the ball; first to five points wins.\n\nBoth run entirely in your browser.",
    links: [
      toLink(findGame("neon-ttt"), "Play Tic-Tac-Toe"),
      toLink(findGame("neon-pong"), "Play Pong"),
    ],
  };
}

function respondIntro(): BotReply {
  return {
    text: `I'm Game AI Bot, your guide to this arcade. I can describe any game, explain its controls, recommend something by category, or share a pro tip — in English or with common Burmese keywords. I work locally in your browser, with no login and no network calls.\n\nTry a quick prompt, or browse all ${GAMES.length} games.`,
    links: [{ label: "Open the arcade", path: "/game" }],
  };
}

function respondFallback(): BotReply {
  return {
    text: "I'm the Game AI Bot, so I'm best at questions about this site's games rather than general topics.\n\nTry asking:\n• Which games are available?\n• How to play Snake?\n• Recommend a puzzle game\n• What is Kite Festival?\n\nBurmese keyword examples are in the prompt chips below — those work too.",
    links: [{ label: "Browse the arcade", path: "/game" }],
  };
}

function getBotReply(raw: string): BotReply {
  const query = normalize(raw);
  if (query.length === 0) return respondFallback();

  if (
    hasAny(query, [
      "ai opponent",
      "against the ai",
      "vs ai",
      "play against",
      "computer opponent",
      "bot opponent",
      "ai player",
    ])
  ) {
    return respondAiOpponent();
  }

  const ranked = rankGames(query);
  const top = ranked.length > 0 ? ranked[0].game : null;

  if (
    hasAny(query, [
      "အကြံပြုချက်",
      "pro tip",
      "tip for",
      "tips for",
      "give me a tip",
      "any tips",
      "hint for",
      "hint",
    ])
  ) {
    return respondTip(top);
  }

  if (
    hasAny(query, [
      "recommend",
      "suggest",
      "which should i play",
      "what should i play",
      "best game",
      "အကြံပြု",
      "ရွေးပေး",
    ])
  ) {
    return respondRecommend(query, ranked);
  }

  if (
    hasAny(query, [
      "how to play",
      "how do you play",
      "how do i play",
      "controls",
      "instructions",
      "rules",
      "ကစားနည်း",
      "ဘယ်လိုကစား",
    ])
  ) {
    return respondHowTo(top);
  }

  if (
    hasAny(query, [
      "available",
      "which games",
      "what games",
      "list of games",
      "all games",
      "game list",
      "menu",
      "arcade",
      "catalog",
      "ဂိမ်းတွေ",
      "ဘာတွေရှိ",
      "ရှိတဲ့ဂိမ်း",
    ])
  ) {
    return respondList();
  }

  if (
    hasAny(query, [
      "who are you",
      "what can you do",
      "about this bot",
      "your name",
      "who r u",
      "ဘယ်သူလဲ",
    ])
  ) {
    return respondIntro();
  }

  if (
    hasAny(query, [
      "what is",
      "what's",
      "tell me about",
      "about ",
      "information",
      "details",
      "ကိုးကား",
      "အကြောင်း",
    ])
  ) {
    return top === null ? respondHowTo(null) : respondInfo(top);
  }

  return top === null ? respondFallback() : respondInfo(top);
}

/* ------------------------------------------------------------------ */
/* Chat UI                                                             */
/* ------------------------------------------------------------------ */

interface ChatMessage {
  id: string;
  sender: "user" | "bot";
  text: string;
  links?: GameLink[];
}

const FOCUS_RING =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950";

const SCROLL_STYLE =
  "[&::-webkit-scrollbar]:h-1.5 [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-slate-700";

const INITIAL_MESSAGES: ChatMessage[] = [
  { id: "welcome", sender: "bot", text: WELCOME_TEXT },
];

export default function AIChatPage() {
  const [messages, setMessages] = useState<ChatMessage[]>(INITIAL_MESSAGES);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [browseOpen, setBrowseOpen] = useState(false);
  const [search, setSearch] = useState("");

  const idCounter = useRef(0);
  const replyTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const nextId = useCallback(() => `msg-${++idCounter.current}`, []);

  useEffect(() => {
    return () => {
      if (replyTimer.current !== null) clearTimeout(replyTimer.current);
    };
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, isTyping]);

  const filteredGames = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (query.length === 0) return GAMES;
    return GAMES.filter((game) =>
      [game.name, game.path, game.category, game.description, ...game.keywords].some(
        (field) => field.toLowerCase().includes(query),
      ),
    );
  }, [search]);

  const handleSend = useCallback(
    (raw: string) => {
      const text = raw.trim();
      if (text.length === 0 || isTyping) return;

      setMessages((previous) => [
        ...previous,
        { id: nextId(), sender: "user", text },
      ]);
      setInput("");
      setIsTyping(true);

      if (replyTimer.current !== null) clearTimeout(replyTimer.current);
      replyTimer.current = setTimeout(() => {
        replyTimer.current = null;
        setMessages((previous) => [
          ...previous,
          { id: nextId(), sender: "bot", ...getBotReply(text) },
        ]);
        setIsTyping(false);
      }, 600);
    },
    [isTyping, nextId],
  );

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    handleSend(input);
  };

  return (
    <div className="relative flex h-[100dvh] w-full flex-col overflow-hidden bg-slate-950 font-sans text-slate-100 selection:bg-cyan-500/30">
      {/* Soft decorative glows — no hardcoded background colors */}
      <div className="pointer-events-none absolute inset-0 z-0" aria-hidden="true">
        <div className="absolute -left-32 -top-40 h-80 w-80 rounded-full bg-cyan-500/10 blur-3xl" />
        <div className="absolute -bottom-40 -right-32 h-80 w-80 rounded-full bg-fuchsia-500/10 blur-3xl" />
      </div>

      <div className="relative z-10 mx-auto flex h-full w-full max-w-4xl flex-col gap-3 p-2 pt-16 sm:gap-4 sm:p-4 sm:pt-20">
        {/* Header */}
        <header className="shrink-0 rounded-2xl border border-slate-800 bg-slate-900/70 p-3 shadow-lg backdrop-blur-md sm:p-4">
          <div className="flex items-center justify-between gap-3">
            <Link
              href="/game"
              aria-label="Back to the arcade"
              className={`group inline-flex shrink-0 items-center gap-2 rounded-lg px-1 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400 transition-colors hover:text-cyan-300 sm:text-xs ${FOCUS_RING}`}
            >
              <ArrowLeft size={16} aria-hidden="true" className="transition-transform group-hover:-translate-x-1" />
              <span className="hidden sm:inline">Back to arcade</span>
              <span className="sm:hidden">Arcade</span>
            </Link>

            <div className="flex min-w-0 items-center gap-3">
              <div className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-cyan-500/40 bg-slate-950 text-cyan-300 shadow-[0_0_18px_rgba(6,182,212,0.25)]">
                <Bot size={20} aria-hidden="true" />
                <Sparkles
                  size={12}
                  aria-hidden="true"
                  className="absolute -right-1 -top-1 text-fuchsia-300"
                />
              </div>
              <div className="min-w-0">
                <h1 className="truncate bg-gradient-to-r from-cyan-300 via-emerald-300 to-fuchsia-300 bg-clip-text text-xl font-black tracking-tight text-transparent sm:text-2xl">
                  Game AI Bot
                </h1>
                <div className="mt-0.5 inline-flex items-center gap-1.5 rounded-full border border-slate-800 bg-slate-950/60 px-2 py-0.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.8)]" />
                  <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-400">
                    Online · knows {GAMES.length} games
                  </span>
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* Chat panel */}
        <div className="flex min-h-0 flex-1 flex-col rounded-3xl border border-slate-800 bg-slate-950/70 p-3 shadow-2xl backdrop-blur-sm sm:p-5">
          <div
            role="log"
            aria-live="polite"
            aria-label="Conversation with Game AI Bot"
            className={`min-h-0 flex-1 space-y-4 overflow-y-auto pr-1 ${SCROLL_STYLE}`}
          >
            {messages.length === 0 ? (
              <div className="flex h-full items-center justify-center text-sm text-slate-500">
                No messages yet. Ask a question to get started.
              </div>
            ) : (
              messages.map((message) => (
                <div
                  key={message.id}
                  className={`flex w-full ${
                    message.sender === "user" ? "justify-end" : "justify-start"
                  }`}
                >
                  <div
                    className={`max-w-[90%] rounded-2xl p-3 text-sm leading-relaxed sm:max-w-[80%] sm:p-4 sm:text-base ${
                      message.sender === "user"
                        ? "rounded-br-none border border-cyan-500/40 bg-cyan-500/15 text-cyan-50"
                        : "rounded-bl-none border border-slate-700 bg-slate-800/70 text-slate-200"
                    }`}
                  >
                    {message.sender === "bot" && (
                      <div className="mb-2 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-emerald-300">
                        <Sparkles size={12} aria-hidden="true" />
                        Game AI Bot
                      </div>
                    )}
                    <p className="whitespace-pre-line">{message.text}</p>
                    {message.links !== undefined && message.links.length > 0 && (
                      <div className="mt-3 flex flex-wrap gap-2">
                        {message.links.map((link) => (
                          <Link
                            key={`${link.path}-${link.label}`}
                            href={link.path}
                            className={`inline-flex items-center gap-1 rounded-full border border-cyan-500/30 bg-slate-950/60 px-2.5 py-1 text-[11px] font-semibold text-cyan-300 transition-colors hover:border-cyan-300 hover:bg-cyan-500/10 ${FOCUS_RING}`}
                          >
                            {link.label}
                            <ArrowUpRight size={12} aria-hidden="true" />
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))
            )}

            {isTyping && (
              <div className="flex w-full justify-start animate-in fade-in duration-300">
                <div className="flex items-center gap-1.5 rounded-2xl rounded-bl-none border border-slate-700 bg-slate-800/70 px-4 py-3">
                  <span className="sr-only">Game AI Bot is typing</span>
                  {[0, 1, 2].map((index) => (
                    <span
                      key={index}
                      className="h-2 w-2 animate-bounce rounded-full bg-emerald-400"
                      style={{ animationDelay: `${index * 150}ms` }}
                    />
                  ))}
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Composer */}
          <div className="mt-3 shrink-0 space-y-3 border-t border-slate-800/70 pt-3">
            {/* Quick prompts */}
            <div
              role="group"
              aria-label="Suggested questions"
              className={`flex gap-2 overflow-x-auto pb-1 ${SCROLL_STYLE}`}
            >
              {QUICK_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => handleSend(prompt)}
                  disabled={isTyping}
                  className={`shrink-0 rounded-full border border-slate-700 bg-slate-900/80 px-3 py-1.5 text-xs text-slate-300 transition-colors hover:border-cyan-400/60 hover:bg-cyan-500/10 hover:text-cyan-200 disabled:cursor-not-allowed disabled:opacity-50 sm:text-sm ${FOCUS_RING}`}
                >
                  {prompt}
                </button>
              ))}
            </div>

            {/* Browse toggle */}
            <button
              type="button"
              onClick={() => setBrowseOpen((open) => !open)}
              aria-expanded={browseOpen}
              className={`inline-flex items-center gap-2 rounded-full border border-slate-700 bg-slate-900/80 px-3 py-1.5 text-xs font-semibold text-slate-300 transition-colors hover:border-fuchsia-400/60 hover:text-fuchsia-200 sm:text-sm ${FOCUS_RING}`}
            >
              <Gamepad2 size={15} aria-hidden="true" />
              Browse games
              <span className="rounded-full bg-slate-800 px-1.5 py-0.5 text-[10px] text-slate-400">
                {GAMES.length}
              </span>
              {browseOpen ? (
                <ChevronUp size={14} aria-hidden="true" />
              ) : (
                <ChevronDown size={14} aria-hidden="true" />
              )}
            </button>

            {/* Searchable game list */}
            {browseOpen && (
              <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-3 backdrop-blur-md">
                <div className="flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-950/60 px-3 py-2 transition-colors focus-within:border-cyan-400">
                  <Search size={15} aria-hidden="true" className="shrink-0 text-slate-500" />
                  <label htmlFor="game-search" className="sr-only">
                    Search games
                  </label>
                  <input
                    id="game-search"
                    type="search"
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder="Search games by name or keyword..."
                    autoComplete="off"
                    className="min-w-0 flex-1 bg-transparent text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none sm:text-sm"
                  />
                  {search.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setSearch("")}
                      aria-label="Clear game search"
                      className={`rounded-md p-0.5 text-slate-400 hover:text-slate-100 ${FOCUS_RING}`}
                    >
                      <X size={14} aria-hidden="true" />
                    </button>
                  )}
                </div>

                {filteredGames.length === 0 ? (
                  <p className="px-1 py-4 text-center text-xs text-slate-500 sm:text-sm">
                    No games match “{search}”. Try another name or keyword.
                  </p>
                ) : (
                  <div
                    className={`mt-3 grid max-h-40 grid-cols-2 gap-2 overflow-y-auto sm:max-h-52 sm:grid-cols-3 lg:grid-cols-4 ${SCROLL_STYLE}`}
                  >
                    {filteredGames.map((game) => (
                      <button
                        key={game.id}
                        type="button"
                        onClick={() => handleSend(`Tell me about ${game.name}`)}
                        disabled={isTyping}
                        className={`flex min-w-0 flex-col items-start rounded-xl border border-slate-800 bg-slate-950/60 px-3 py-2 text-left transition-colors hover:border-cyan-400/50 hover:bg-cyan-500/10 disabled:cursor-not-allowed disabled:opacity-50 ${FOCUS_RING}`}
                      >
                        <span className="w-full truncate text-xs font-semibold text-slate-200 sm:text-sm">
                          {game.name}
                        </span>
                        <span className="text-[10px] uppercase tracking-widest text-slate-500">
                          {game.category}
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Input */}
            <form
              onSubmit={handleSubmit}
              className="flex items-center gap-2 rounded-full border border-slate-700 bg-slate-900/80 p-1.5 shadow-lg backdrop-blur-md transition-colors focus-within:border-cyan-400"
            >
              <label htmlFor="bot-input" className="sr-only">
                Ask the Game AI Bot a question
              </label>
              <input
                id="bot-input"
                type="text"
                value={input}
                onChange={(event) => setInput(event.target.value)}
                disabled={isTyping}
                placeholder="Ask about a game, controls, or tips..."
                autoComplete="off"
                className="min-w-0 flex-1 bg-transparent px-3 py-1.5 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none disabled:opacity-50 sm:text-base"
              />
              <button
                type="submit"
                disabled={input.trim().length === 0 || isTyping}
                aria-label="Send message"
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-cyan-500 text-slate-950 transition-colors hover:bg-cyan-300 disabled:cursor-not-allowed disabled:opacity-50 sm:h-10 sm:w-10 ${FOCUS_RING}`}
              >
                <Send size={17} aria-hidden="true" />
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
