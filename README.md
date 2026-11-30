# Game Hub

A Next.js App Router project containing a menu of browser games and utility pages.

**Owner:** [AungPyaeSoneUCS](https://github.com/AungPyaeSoneUCS)

## Getting started

```bash
npm install
npm run dev
```

Open [http://localhost:3000/game](http://localhost:3000/game).

The root route (`/`) redirects to the game menu.

## Available routes

| Route | Page |
| --- | --- |
| `/game` | Game menu |
| `/game/DeadlineDesk` | Deadline Desk — Newsroom Rush |
| `/game/KiteFestival` | Kite Festival — Paper Winds |
| `/game/EndlessRunner` | Endless Runner |
| `/game/Game2048` | 2048 |
| `/game/SimonSays` | Simon Says |
| `/game/FullStackFlash` | Full-Stack Flash |
| `/game/ImageSlider` | Image Slider |
| `/game/GuessPuzzle` | Life Hacker |
| `/game/MemoryMatch` | Memory Match |
| `/game/MyanmarTyping` | Myanmar Typing |
| `/game/NeonBreakout` | Breakout |
| `/game/NeonOutpost` | Outpost |
| `/game/NeonPong` | Pong |
| `/game/NeonSnake` | Snake |
| `/game/NeonTicTacToe` | Tic-Tac-Toe |
| `/game/SlidingTilePuzzle` | Sliding Puzzle |
| `/game/SunnyScoop` | Sunny Scoop — Little Reporter |
| `/game/SysBreach` | Sys Breach |
| `/game/AIChat` | Game AI Bot (asks/answers questions about every game) |
| `/game/QR` | QR Generator |

## Top controls, day / night mode, and How to play

Every page has a fixed top-right control cluster with the day/night toggle. The choice is saved in `localStorage` and applied before first paint. Every game also shows a **Back to game menu** button in that cluster, in addition to its in-page arcade link. The Kite Festival and Endless Runner canvases follow the active palette; the other games keep their arcade artwork.

On every `/game*` page (including the game menu, AI Bot, and QR Generator), the cluster also has a separate **How to play** button beside the theme toggle. It opens a responsive, route-specific guide with the objective, controls, and tips. It closes with **Got it**, the X button, Esc, or an outside click; pressing `?` also opens it. Opening the guide pauses an active Endless Runner, Kite Festival, or Deadline Desk session and resumes it on close.

Settings are split into their own buttons instead of being buried on start screens:

- **Customize** (Endless Runner only): six runner colors with a live preview, saved in `localStorage`.
- **Difficulty** (Endless Runner and Snake): Easy / Normal / Hard. Endless Runner scales starting speed, spawns, and acceleration by 0.8× / 1.0× / 1.5×.

Endless Runner keeps its high score in `localStorage`. Kite Festival fills the available screen and supports fullscreen via the HUD button or the `F` key.

## Deadline Desk

`/game/DeadlineDesk` is a 75-second newsroom sorting game. Wire cards arrive one at a time; drag them into **Front Page**, **City Desk**, or **Spike**, or press `1` / `2` / `3`. Correct calls build a streak and score, while three bad calls end the edition early. The desk supports click/tap assignment, keyboard shortcuts, drag-and-drop, fullscreen, and a saved best score in `localStorage`. The newsprint visual style uses CSS Grid, paper grain, tactile card shadows, a breaking-news ticker, and publish/kill stamp animations.

## PWA

The app is installable as a PWA. It includes:

- `public/manifest.webmanifest` with app name, owner link, theme colors, and 192/512 px icons
- `public/sw.js` for offline caching of the app shell
- A floating download icon (bottom-left) that appears when the browser supports installation; on iOS it reveals a short "Add to Home Screen" hint when tapped

Service worker registration only happens in production builds.

## Mobile

Game pages show a dismissible landscape hint on portrait phones for a bigger play area. Portrait play still works — the hint can be closed and remembered.

## Scripts

- `npm run dev` — start the development server
- `npm run build` — production build
- `npm start` — serve the production build
- `npm run typecheck` — run TypeScript checks
- `npm run icons` — regenerate PWA icons in `public/`
