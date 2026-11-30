---
version: "1.0"
name: "SUNNY SCOOP — little reporter"
description: "A cheerful, character-driven Next.js newsroom game designed for kids ages 5–10, featuring friendly animal reporters, big visual cards, audio read-aloud, and joyful rewards."
colors:
  primary: "#ff9f1c"
  secondary: "#2ec4b6"
  tertiary: "#ff6b6b"
  background: "#fff9ec"
  surface: "#ffffff"
  text: "#2b2d42"
typography:
  h1:
    fontFamily: "Fredoka, Nunito, system-ui, sans-serif"
    fontSize: 2.5rem
    fontWeight: 700
  body-md:
    fontFamily: "Nunito, system-ui, sans-serif"
    fontSize: 1.125rem
    fontWeight: 600
rounded:
  sm: 12px
  md: 20px
  lg: 28px
spacing:
  sm: 1rem
  md: 1.75rem
  lg: 3rem
---

## Overview

**SUNNY SCOOP — little reporter** is a joyful, stress-free newsroom adventure made specifically for children ages **5 to 10**. Instead of complicated text or scary countdown timers, kids team up with cute animal reporters to build the daily **Sunny Town Picture Newspaper**.

- **Target Audience:** Kids ages 5–10 (pre-readers and early readers)
- **Density:** 3/10 (Big, uncluttered buttons and large illustrations)
- **Variance:** 5/10 (Playful cards with consistent, easy-to-learn layouts)
- **Motion:** 7/10 — Bouncy, expressive, and rewarding

- **Style:** Storybook Interactive / Kids Edutainment
- **Keywords:** kids game, characters, animals, newspaper, matching, stickers, audio-friendly
- **Era:** Modern Playful UI
- **Light/Dark:** ✓ Sunny Day (Default) / ✓ Cozy Bedtime Mode

## Meet the Characters (Guides & Reporters)

Characters do the talking so kids immediately understand how to play without needing long instructions:

1. **Pip the Owl (Chief Editor & Helper)**
   - Sits in the corner of the screen with big expressive eyes.
   - Gives gentle visual hints if a child pauses, waves hello, and dances when a newspaper is finished.
2. **Barnaby Bear (Weather Reporter)**
   - Brings sunny, rainy, and snowy picture stories (e.g., *"Rainbow over the park!"*).
3. **Zippy Squirrel (Sports & Fun Reporter)**
   - Brings playful town events (e.g., *"Big puppy race today!"*).
4. **Silly Fox (The Giggle Trickster)**
   - Sneaks in funny, obviously pretend stories (e.g., *"Purple elephant rides a skateboard to the moon!"*). Kids love spotting Silly Fox and tapping the **Silly!** button to make him giggle and run away.

## How to Play (Simple 3-Step Loop)

1. **See & Hear the Story:** An animal reporter pops up holding a big picture card with a short 3–5 word headline. A big **Speaker Button** reads the headline out loud for younger kids (ages 5–6).
2. **Choose the Stamp:**
   - **Real & Fun News** → Tap the big green **Front Page! (✓)** button to put it in the newspaper.
   - **Silly Fox Trick** → Tap the purple **Silly Giggle! (😄)** button to send it to the Joke Box.
3. **Print & Celebrate:** After 3 stories, kids tap the big bouncy **PRINT NEWSPAPER!** button. Confetti bursts, Pip the Owl cheers, and kids earn **Gold Stars** to unlock fun hats and stickers for their animal friends.

## Colors

### Sunny Day Palette (Default)
- **#fff9ec** — Warm Cream Storybook Background
- **#ffffff** — Crisp Picture Card & Newspaper Surface
- **#2b2d42** — Soft Charcoal Ink (Easier on young eyes than pure black)
- **#ff9f1c** — Sunny Orange (Primary Action / Print Button)
- **#2ec4b6** — Happy Teal (Real News / Correct Choice)
- **#ff6b6b** — Coral Red (Fun Accents & Hearts)
- **#9b5de5** — Playful Purple (Silly Fox Button)
- **#ffd166** — Star Gold (Rewards & Badges)

## Typography

- **Fredoka** — Chunky, rounded, friendly headings and big buttons.
- **Nunito** — Clean, highly legible rounded letters (great for early readers distinguishing `a`, `g`, `b`, and `d`).

## Layout & Responsiveness

- **Features:** Flexbox, CSS Grid, Chunky 3D-style Tactile Buttons (`border-b-4`), Large Touch Targets (`min-h-[56px]`), Drag-or-Tap Interaction, Web Speech API (Read-Aloud).
- **Top Utility Bar (Kid-Safe):**
  - **Back Button (`←`):** Big, clear icon button to return to the home screen.
  - **Sound / Read-Aloud Toggle:** Turns voice narration and playful sound effects on/off.
  - **Star Counter:** Shows collected Gold Stars.
  - **Fullscreen Toggle:** Keeps kids focused without accidental browser taps.
- **Mobile & Tablet (`< 1024px`):**
  - Optimized for iPads and phones with thumb-friendly bottom action buttons (`Front Page ✓` and `Silly 😄`) and a large central story card.
- **Desktop (`> 1024px`):**
  - Centered storybook stage with Pip the Owl on the left and the growing 3-slot Newspaper preview on the right.

## Effects & Motion

- **Bouncy Spring Animations:** Cards pop in with a soft bounce; buttons squish down (`active:translate-y-1`) like real toys.
- **Character Reactions:** Pip the Owl blinks, claps, and jumps on correct answers; gently tilts head with a friendly hint on mistakes (no harsh red "X" or buzzer sounds!).
- **Confetti & Stamp Splash:** Tactile ink-stamp effect when a story lands on the newspaper, plus celebratory confetti when the edition is printed.

## Next.js Technical Notes

- **Framework:** Next.js (App Router) with React `"use client"` interactive game stage.
- **Styling:** Tailwind CSS with custom rounded tokens and bouncy keyframe animations.
- **Audio & Accessibility:** Uses browser `window.speechSynthesis` (or pre-recorded friendly voice clips) so 5-year-olds can play independently without needing to read.
- **No-Fail Design:** Zero game-over screens and no stressful timers—kids learn through curiosity, laughter, and positive reinforcement.

## Use Case

Next.js Educational Kids Games, Early Literacy & Critical Thinking Apps, Tablet-Friendly Classroom Activities.