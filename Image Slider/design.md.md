---
version: "1.0"
name: "TILE SLIDE 3×3 — image puzzle"
description: "Interactive 3×3 Sliding Tile Image Puzzle built with Next.js, featuring pre-game image selection, Day/Night themes, fullscreen mode, and full cross-device responsiveness."
colors:
  primary: "#3b82f6"
  secondary: "#8b5cf6"
  tertiary: "#10b981"
  light:
    background: "#f8fafc"
    surface: "#ffffff"
    text: "#0f172a"
    border: "#e2e8f0"
  dark:
    background: "#0f172a"
    surface: "#1e293b"
    text: "#f8fafc"
    border: "#334155"
typography:
  h1:
    fontFamily: "Plus Jakarta Sans, system-ui, sans-serif"
    fontSize: 2rem
    fontWeight: 700
  body-md:
    fontFamily: "Inter, system-ui, sans-serif"
    fontSize: 1rem
    fontWeight: 400
  mono:
    fontFamily: "JetBrains Mono, monospace"
    fontSize: 0.95rem
    fontWeight: 600
rounded:
  sm: 6px
  md: 12px
  lg: 20px
spacing:
  sm: 0.75rem
  md: 1.5rem
  lg: 3rem
---

## Overview

**TILE SLIDE 3×3 — image puzzle** is an upgraded Next.js evolution of the earlier Sliding Tile Puzzle (`https://titanedu.vercel.app/game/SlidingTilePuzzle`). Players pick an image (from curated presets or their own uploaded photo) before starting, then slide tiles across a 3×3 grid to reconstruct the original picture.

- **Density:** 5/10 (Clean, distraction-free game board)
- **Variance:** 4/10 (Consistent card and tile geometry)
- **Motion:** 6/10 — Smooth & Tactile
- **Style:** Interactive/Game, Modern Minimalist
- **Keywords:** sliding puzzle, 3x3 grid, image picker, responsive, fullscreen, dark mode
- **Era:** 2020s Contemporary
- **Light/Dark:** ✓ Light (Day) / ✓ Dark (Night)

---

## Colors

### Day Mode (Light)
- **#f8fafc** — Canvas Background
- **#ffffff** — Board Frame & Cards
- **#0f172a** — Primary Ink / Text
- **#e2e8f0** — Subtle Tile & Card Borders
- **#3b82f6** — Primary Action (Start / Active Tile)

### Night Mode (Dark)
- **#0f172a** — Deep Slate Background
- **#1e293b** — Elevated Board Frame & Cards
- **#f8fafc** — Crisp Light Text
- **#334155** — Subtle Dark Borders
- **#60a5fa** — Primary Action (High-Contrast Blue)

### Accents (Shared)
- **#8b5cf6** — Secondary Accent (Preview / Hint)
- **#10b981** — Win State & Solved Tile Indicator
- **#f59e0b** — Move Counter / Timer Highlight

---

## Typography

- **Plus Jakarta Sans** — Game Title, Screen Headings, Win Banner
- **Inter** — Buttons, Image Picker Labels, Instructions
- **JetBrains Mono** — Live Move Counter & Elapsed Timer (`00:00`)

---

## Core Screens & UI Controls

### 1. Persistent Top Utility Bar
Always accessible at the top of the viewport (and adapts cleanly in fullscreen mode):
- **Left — Back Button (`← Back`):**
  - During gameplay: Returns to the Image Selection screen (with a quick confirmation if a game is in progress) or navigates back via Next.js `router.back()` when on the selection screen.
- **Center — Game Title / Compact Stats:** Displays title on setup screen, or compact Move Count + Timer during gameplay on mobile.
- **Right — Utility Controls:**
  - **Day / Night Toggle:** Sun/Moon icon button switching between Light and Dark themes (persisted in `localStorage`).
  - **Fullscreen Toggle:** Expand/Compress icon using the browser Fullscreen API (`requestFullscreen` / `exitFullscreen`), gracefully hidden on unsupported mobile browsers (e.g., iOS Safari).

### 2. Pre-Game Screen: Choose Image
- **Preset Gallery Grid:** Responsive grid of 6–8 curated square images (nature, architecture, abstract art, etc.) with crisp hover/active rings.
- **Custom Image Upload:** Optional "Upload Your Own Image" card that crops/fits any user photo to a `1:1` aspect ratio client-side.
- **Start Game CTA:** Prominent primary button (`Start 3×3 Puzzle`) enabled once an image is selected.

### 3. Active Gameplay Screen: 3×3 Sliding Board
- **3×3 Square Grid (`aspect-square`):** 8 image tiles + 1 empty slot. Each tile renders its corresponding `background-position` slice of the chosen image.
- **HUD Strip:** Move counter, Timer, **Preview** button (hold or toggle to peek at the full reference image), **Show Numbers** toggle (optional 1–8 corner badges for accessibility), and **Restart / Shuffle** button.
- **Victory Overlay:** Glassmorphic modal displaying final time, total moves, full completed image without gaps, and `Play Again` / `Choose New Image` actions.

---

## Layout & Responsiveness

- **Features:** CSS Grid (`grid-cols-3`), Flexbox, `aspect-square` container scaling, Backdrop Filter, CSS Transitions & Transforms, Touch Swipe + Tap Support.
- **Mobile (`< 640px`):**
  - Single-column vertical stack; board scales to `min(92vw, 55vh)` so the HUD and top bar remain visible without scrolling.
  - Large touch targets (`min-h-[44px]`) for Back, Theme, Fullscreen, and Shuffle buttons.
  - Supports both **tap-to-slide** and **touch swipe** gestures on tiles adjacent to the empty space.
- **Tablet (`640px – 1024px`):**
  - Centered board (`max-w-[440px]`) with a horizontal HUD bar directly above.
  - 3-column image picker grid.
- **Desktop (`> 1024px`) & Fullscreen Mode:**
  - Centered two-column or focused stage layout: `480px–560px` puzzle board alongside a compact side panel showing the reference thumbnail, stats, and controls.
  - In Fullscreen mode, the background centers the board vertically (`100dvh`) with zero page overflow.

---

## Effects & Motion

- **Tile Slide Transition:** Smooth `150ms–200ms cubic-bezier(0.22, 1, 0.36, 1)` transform when swapping a tile into the empty slot.
- **Theme Transition:** Smooth `200ms` color/background transition when toggling Day/Night mode.
- **Glass Effect:** Subtle `backdrop-blur-md` on the victory overlay and floating reference preview.
- **Hover / Active States:** Slight scale feedback (`scale-[0.98]`) on movable tiles; subtle highlight ring on keyboard focus.
- **Accessibility:** Keyboard arrow-key navigation (`ArrowUp`, `ArrowDown`, `ArrowLeft`, `ArrowRight`) to slide adjacent tiles.

---

## Next.js Technical Notes

- **Framework:** Next.js (App Router) with React `"use client"` interactive game component.
- **Styling:** Tailwind CSS with `darkMode: "class"` (or `next-themes`) for Day/Night switching.
- **Solvability Guarantee:** Shuffle algorithm must verify an **even inversion count** for the 3×3 grid so every generated puzzle is 100% solvable.
- **State Management:** Local React state (`useState` / `useEffect`) for board array (`0–8`), selected image URL, move count, timer, fullscreen status, and win detection.

---

## Use Case

Next.js Interactive/Game apps, Educational puzzle portals, Mobile-first casual web games, Portfolio showcases.