# 🎮 Game Hub

> A neon-lit collection of browser games, puzzles, and utilities — built with Next.js and playable anywhere.

<p align="center">
  <a href="https://github.com/AungPyaeSoneUCS/Mini_Game/stargazers"><img alt="GitHub stars" src="https://img.shields.io/github/stars/AungPyaeSoneUCS/Mini_Game?style=flat-square&color=06b6d4" /></a>
  <a href="https://github.com/AungPyaeSoneUCS/Mini_Game/network/members"><img alt="GitHub forks" src="https://img.shields.io/github/forks/AungPyaeSoneUCS/Mini_Game?style=flat-square&color=d946ef" /></a>
  <img alt="Next.js" src="https://img.shields.io/badge/Next.js-16-000?style=flat-square&logo=nextdotjs" />
  <img alt="React" src="https://img.shields.io/badge/React-19-087ea4?style=flat-square&logo=react" />
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-5-3178c6?style=flat-square&logo=typescript&logoColor=white" />
  <img alt="Tailwind CSS" src="https://img.shields.io/badge/Tailwind_CSS-4-38bdf8?style=flat-square&logo=tailwindcss&logoColor=white" />
  <a href="./LICENSE"><img alt="License: MIT" src="https://img.shields.io/badge/license-MIT-22c55e?style=flat-square" /></a>
</p>

<p align="center">
  <a href="https://github.com/AungPyaeSoneUCS/Mini_Game">Repository</a> ·
  <a href="https://github.com/AungPyaeSoneUCS">Author</a> ·
  <a href="#-getting-started">Getting started</a> ·
  <a href="#-license">License</a>
</p>

---

**Game Hub** is a single Next.js App Router site that bundles 20 playable experiences into one polished arcade menu — from fast-paced action and physics games to memory, typing, quiz, and strategy titles, plus an AI-style game helper and a QR code generator. Everything runs in the browser, with no backend required.

## ✨ Highlights

- 🕹️ **20 games & tools** in one searchable, category-filtered menu
- 🌗 **Day / night theme** that persists and applies before first paint (no flash)
- 📖 **Route-aware "How to play"** modal on every page — objective, controls, and tips
- 📱 **Installable PWA** with offline app-shell caching and an install prompt
- 🎯 **Saved progress** — best scores, preferences, and settings stay in `localStorage`
- ⚡ **Keyboard + touch** support, fullscreen modes, and a landscape hint on phones
- 🎨 **Neon arcade styling** with Tailwind CSS v4, gradients, and glow effects

## 🎮 Game Catalog

| Game | Category | What it is |
| --- | --- | --- |
| **Deadline Desk — Newsroom Rush** | Simulation | A 75-second newsroom sorting game. Drag wire stories to the right desk or press `1` / `2` / `3`. |
| **Kite Festival — Paper Winds** | Physics | Catch the wind, collect paper lights, and dodge storms in a warm, screen-filling kite game. |
| **Endless Runner** | Action | Jump, double-jump, and air-walk across an accelerating obstacle grid. |
| **2048** | Puzzle | Merge numbered tiles with swipes or arrow keys until 2048 glows. |
| **Simon Says** | Memory | Repeat an ever-growing sequence of glowing pads before it slips away. |
| **Full-Stack Flash** | Quiz | A no-timer coding quiz with 10 categories, random rounds, and Easy / Normal / Hard modes. |
| **Image Slider** | Puzzle | Rebuild a chosen picture by sliding its eight tiles into the empty slot. |
| **Life Hacker** | Puzzle | Decode 100 timed word puzzles based on everyday life challenges. |
| **Memory Match** | Memory | Flip glowing cards and clear every matching pair in as few moves as possible. |
| **Myanmar Typing** | Typing | Build Myanmar Unicode speed and accuracy with timed sentences. |
| **Breakout** | Action | Shatter neon brick walls across 150 levels with power-ups and lives. |
| **Outpost** | Strategy | Gather, defend, and survive the swarm in a turn-based base builder. |
| **Pong** | Action | The retro classic, rebuilt for the modern arcade. |
| **Snake** | Action | Classic snake mechanics with cyberpunk visuals and rising speed. |
| **Tic-Tac-Toe** | Strategy | Outsmart a clever opponent or challenge a friend on a glowing grid. |
| **Sliding Puzzle** | Puzzle | Slide numbered tiles back into perfect order with the fewest moves. |
| **Sunny Scoop** | Kids | A cheerful kids' newsroom: hear picture stories with Pip the Owl, stamp real or silly news, and print with confetti. |
| **Sys Breach** | Strategy | A deckbuilding roguelike where every algorithm cracks another layer of ICE. |
| **Game AI Bot** | Tool | A local, deterministic assistant that answers questions about every game on the site. |
| **QR Generator** | Tool | Turn links or text into a styled, downloadable QR code. |

## 🧱 Tech Stack

| Layer | Choice |
| --- | --- |
| Framework | [Next.js 16](https://nextjs.org/) (App Router) |
| UI | [React 19](https://react.dev/), [Tailwind CSS 4](https://tailwindcss.com/) |
| Language | [TypeScript 5](https://www.typescriptlang.org/) |
| Icons | [lucide-react](https://lucide.dev/) |
| QR codes | [qrcode.react](https://github.com/zpao/qrcode.react) |
| Offline | Custom service worker + web manifest (PWA) |

## 🚀 Getting Started

**Requirements:** Node.js 18.18+ (Node 20+ recommended) and npm.

```bash
# 1. Install dependencies
npm install

# 2. Start the dev server
npm run dev
```

Open **[http://localhost:3000/game](http://localhost:3000/game)** — the root route (`/`) redirects to the game menu.

### Production build

```bash
npm run build
npm start
```

> The service worker registers only in production builds.

### Sitemap and robots.txt

`/sitemap.xml` lists the game menu and every `/game/*` route, and `/robots.txt` allows crawling and points to the sitemap. Both use `NEXT_PUBLIC_SITE_URL` as the base URL (for example `https://my-preview.vercel.app`) and fall back to `https://titanedu.vercel.app`. The route list comes from the guides in `lib/game-guides.ts`, so a new game shows up in the sitemap once it has a guide.

## 🗂️ Project Structure

```
.
├─ app/
│  ├─ game/                 # Game menu + one folder per game/tool
│  ├─ layout.tsx            # Root layout, metadata, theme bootstrap
│  └─ globals.css
├─ components/              # Shared UI (top controls, settings, PWA, hints)
├─ lib/                     # Game data: story bank, quiz bank, guides
├─ public/                  # Icons, manifest, service worker, verification
├─ scripts/                 # PWA icon generation
└─ package.json
```

### Routes at a glance

`/game` is the hub. Individual pages live under `/game/<Name>`, for example:

```
/game/DeadlineDesk    /game/KiteFestival    /game/EndlessRunner
/game/Game2048        /game/SimonSays       /game/FullStackFlash
/game/ImageSlider     /game/GuessPuzzle     /game/MemoryMatch
/game/MyanmarTyping   /game/NeonBreakout    /game/NeonOutpost
/game/NeonPong        /game/NeonSnake       /game/NeonTicTacToe
/game/SlidingTilePuzzle  /game/SunnyScoop   /game/SysBreach
/game/AIChat          /game/QR
```

## 🌗 Controls & Settings

Every `/game*` page shares a fixed top-right control cluster:

- **Theme toggle** — dark / light, saved in `localStorage` and applied before first paint.
- **Back to game menu** — present on all game pages.
- **How to play** — opens a route-specific guide (also bound to `?`). Close with **Got it**, the ✕, `Esc`, or an outside click. Opening it pauses an active run and resumes on close.
- **Customize** *(Endless Runner)* — six runner colors with live preview.
- **Difficulty** *(Endless Runner & Snake)* — Easy / Normal / Hard.

Best scores for Endless Runner, Deadline Desk, and others are stored locally on your device.

## 📲 PWA & Mobile

- `public/manifest.webmanifest` defines the app name, theme colors, and 192/512 px icons.
- `public/sw.js` caches the app shell for offline use (production only).
- An install button appears when the browser supports it; on iOS it shows an "Add to Home Screen" hint.
- Portrait phones get a dismissible landscape hint for a bigger play area.

## 🛠️ Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Create a production build |
| `npm start` | Serve the production build |
| `npm run typecheck` | Run TypeScript checks (`tsc --noEmit`) |
| `npm run icons` | Regenerate PWA icons in `public/` |

## 🤝 Contributing

Ideas, bug reports, and pull requests are welcome!

1. Fork the repository
2. Create a branch: `git checkout -b feat/my-idea`
3. Commit your changes
4. Open a pull request

Please run `npm run typecheck` and `npm run build` before submitting.

## 📄 License

Released under the **MIT License** — free to use, modify, and distribute, with attribution. See [LICENSE](./LICENSE) for the full text.

---

<p align="center">
  Made with 💙 by <a href="https://github.com/AungPyaeSoneUCS"><strong>AungPyaeSoneUCS</strong></a>
  <br />
  <sub>© <span id="year">2026</span> AungPyaeSoneUCS · Play fair, have fun.</sub>
</p>
