# Neon Game Hub

A Next.js App Router project containing a menu of neon-themed browser games and utility pages.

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
| `/game/KiteFestival` | Kite Festival — Paper Winds |
| `/game/EndlessRunner` | Endless Runner |
| `/game/Game2048` | Neon 2048 |
| `/game/SimonSays` | Simon Says |
| `/game/FullStackFlash` | Full-Stack Flash |
| `/game/GuessPuzzle` | Life Hacker |
| `/game/MemoryMatch` | Neon Match |
| `/game/MyanmarTyping` | Myanmar Typing |
| `/game/NeonBreakout` | Neon Breakout |
| `/game/NeonOutpost` | Neon Outpost |
| `/game/NeonPong` | Neon Pong |
| `/game/NeonSnake` | Neon Snake |
| `/game/NeonTicTacToe` | Neon Tic-Tac-Toe |
| `/game/SlidingTilePuzzle` | Sliding Puzzle |
| `/game/SysBreach` | Sys Breach |
| `/game/AIChat` | Game AI Bot (asks/answers questions about every game) |
| `/game/QR` | QR Generator |

## Day / night mode

Every page supports a persistent day/night theme. Use the sun/moon button in the top-right corner — the choice is saved in `localStorage` and applied before first paint. The Kite Festival canvas follows the active palette; the other games keep their neon arena artwork.

Kite Festival fills the available screen and supports fullscreen via the HUD button or the `F` key. Its "How to play" guide opens as a dismissible dialog instead of taking up game space.

Endless Runner follows the same theme and has its own day/night HUD toggle (day = bright sky with dark terrain, night = starry sky with neon obstacles). The start screen also offers six saved runner colors, Easy/Normal/Hard speed presets (0.8× / 1.0× / 1.5×), a live runner preview, and a "How to play" dialog that pauses an active run. High score, theme, and runner color are saved in `localStorage`.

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
