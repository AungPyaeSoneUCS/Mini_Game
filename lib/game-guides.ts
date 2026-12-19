export interface GuideStep {
  label: string;
  detail: string;
}

export interface GameGuide {
  title: string;
  tagline: string;
  objective: string;
  controls: GuideStep[];
  tips: string[];
}

const GUIDES: Record<string, GameGuide> = {
  "/game": {
    title: "Game Arcade",
    tagline: "Pick your next obsession",
    objective: "Browse the collection, search by name or genre, filter by category, and launch any game.",
    controls: [
      { label: "Search", detail: "Type in the search box to filter games by name, genre or vibe." },
      { label: "Filter", detail: "Tap a category chip to show only that kind of game." },
      { label: "Launch", detail: "Click or tap a game card to open it." },
    ],
    tips: ["Ask the Game AI Bot for a recommendation if you cannot decide."],
  },
  "/game/AIChat": {
    title: "Game AI Bot",
    tagline: "Your arcade assistant",
    objective: "Ask about any game's rules, controls, tips, or ask for a recommendation.",
    controls: [
      { label: "Ask", detail: "Type a question and press Enter or the send button." },
      { label: "Quick prompts", detail: "Tap one of the suggested questions to get started fast." },
    ],
    tips: ["Try “How to play Snake?” or “Recommend a puzzle game.”"],
  },
  "/game/DeadlineDesk": {
    title: "Deadline Desk",
    tagline: "Newsroom rush",
    objective:
      "Sort incoming wire stories onto the correct desk before the print deadline. File accurate copy to build a streak, protect the front page, and beat your best edition.",
    controls: [
      { label: "File a story", detail: "Drag the top wire card into a desk, click or tap a desk, or press 1, 2, or 3." },
      { label: "1 · Front Page", detail: "Verified breaking and national stories belong on the front page." },
      { label: "2 · City Desk", detail: "Local metro stories from the city tipline belong here." },
      { label: "3 · Spike", detail: "Unverified tips, hoaxes, and non-stories get spiked." },
      { label: "Pause", detail: "Press P or Space. Enter starts a new shift. F toggles fullscreen." },
    ],
    tips: [
      "A correct placement adds to your streak; a wrong desk costs one edition integrity mark and resets the streak.",
      "Three wrong placements end the shift early. The deadline clock keeps running even while you think.",
      "Read the source tag quickly: NATIONAL goes front, CITY goes local, UNVERIFIED goes to the spike.",
    ],
  },
  "/game/EndlessRunner": {
    title: "Endless Runner",
    tagline: "Endless arcade sprint",
    objective: "Dodge obstacles, survive as long as possible, and beat your high score. Each cleared obstacle earns 10 points.",
    controls: [
      { label: "Jump", detail: "Space or ↑. Tap the left half of the arena on mobile." },
      { label: "Double jump", detail: "Press Space or ↑ again while airborne." },
      { label: "Duck", detail: "Hold ↓ or S, or hold the on-screen DUCK button, to slip under floating obstacles." },
      { label: "Air-walk", detail: "Hold Space + → (or tap and hold the right half of the arena) to glide briefly." },
      { label: "Fullscreen", detail: "Press F or use the fullscreen button in the header." },
    ],
    tips: [
      "Easy starts at 0.8× speed, Normal at 1.0×, and Hard at 1.5×. Spawns and acceleration scale with it.",
      "Use the Customize and Difficulty buttons up top to change your runner color and speed preset.",
      "Day and night modes only change the art — the hitboxes stay fair.",
    ],
  },
  "/game/FullStackFlash": {
    title: "Full Stack Flash",
    tagline: "Learn to code, one question at a time",
    objective:
      "Pick a coding category, choose Easy, Normal, or Hard, and answer random questions. There is no timer — learn at your own pace and score points for each correct answer.",
    controls: [
      { label: "Choose category", detail: "Pick from 10 categories: Web Foundations, HTML, CSS, JavaScript, React, Node.js, Python, Flask, C++, or Full Stack." },
      { label: "Choose mode", detail: "Easy = 10 questions (10 pts each), Normal = 15 (15 pts), Hard = 20 (20 pts)." },
      { label: "Answer", detail: "Click or tap one of the four answer buttons. You’ll see the correct answer, explanation, and points after each question." },
      { label: "Themes & day/night", detail: "Switch between Space, Ocean, Candy, and Forest themes, and toggle Day/Night mode." },
    ],
    tips: [
      "Each category has up to 450 questions and rounds are randomly picked.",
      "No timer — focus on understanding. Your score is shown after every question.",
      "Theme and day/night settings are saved for your next visit.",
    ],
  },
  "/game/Game2048": {
    title: "2048",
    tagline: "Merge your way to 2048",
    objective: "Slide numbered tiles so matching values merge. Reach the 2048 tile to win.",
    controls: [
      { label: "Keyboard", detail: "Use the arrow keys or WASD to slide the whole board." },
      { label: "Mobile", detail: "Swipe across the board in the direction you want to move." },
      { label: "Restart", detail: "Use the restart button when the board is full." },
    ],
    tips: ["Keep your largest tile in a corner for more room to merge."],
  },
  "/game/GuessPuzzle": {
    title: "Life Hacker",
    tagline: "Solve the hinted word",
    objective: "Guess the everyday-life word from its hint before you run out of mistakes. Six wrong letters ends the run.",
    controls: [
      { label: "Guess", detail: "Press A–Z on your keyboard or tap the on-screen letters." },
      { label: "Continue", detail: "Press Enter or Space to advance after a win or game over." },
    ],
    tips: ["Levels are grouped into ten tiers of increasing difficulty."],
  },
  "/game/ImageSlider": {
    title: "Image Slider",
    tagline: "Tile slide 3×3",
    objective:
      "Choose a picture, then slide the eight tiles back into place to rebuild it. Every shuffle is checked for an even inversion count, so each puzzle is guaranteed solvable.",
    controls: [
      { label: "Slide", detail: "Click or tap a tile next to the empty slot, swipe the board, or use the arrow keys / WASD." },
      { label: "Preview", detail: "Toggle Preview (or press P) to peek at the finished picture." },
      { label: "Numbers", detail: "Toggle Numbers to show 1–8 badges on the tiles for easier planning." },
      { label: "Shuffle", detail: "Use Shuffle to restart the same picture with a fresh solvable board." },
      { label: "Fullscreen", detail: "Use the fullscreen button in the top bar." },
    ],
    tips: [
      "Solve the top row first, then the middle row, and finish the last two rows together.",
      "Upload a photo with a clear subject — busy pictures are much harder to match.",
    ],
  },
  "/game/KiteFestival": {
    title: "Kite Festival",
    tagline: "Paper winds",
    objective: "Steer a kite through a 60-second festival sky. Collect ribbons and rings, avoid thorn clouds, and keep all three lives.",
    controls: [
      { label: "Steer", detail: "Arrow keys or WASD, move the pointer, or use the on-screen pad." },
      { label: "Pause", detail: "Space pauses or resumes; Esc pauses when not in fullscreen." },
      { label: "Fullscreen", detail: "Press F or use the fullscreen button in the HUD." },
    ],
    tips: ["Rings are worth 45 points; quick pickups build a combo multiplier."],
  },
  "/game/MemoryMatch": {
    title: "Memory Match",
    tagline: "Find every pair",
    objective: "Flip cards two at a time and find all 8 pairs in as few moves as possible.",
    controls: [
      { label: "Flip", detail: "Click or tap a card to reveal it." },
      { label: "Restart", detail: "Use the start or restart button to play again." },
    ],
    tips: ["Remember card positions — fewer moves and less time mean a higher score."],
  },
  "/game/MyanmarTyping": {
    title: "Myanmar Typing",
    tagline: "Speed and accuracy",
    objective: "Type the displayed Myanmar Unicode text as accurately and quickly as possible to improve your WPM.",
    controls: [
      { label: "Type", detail: "Click the text area and type the shown passage into the input." },
      { label: "Reset / Skip", detail: "Use the reset and skip buttons to change the passage." },
    ],
    tips: ["Accuracy matters as much as raw speed — watch the live accuracy stat."],
  },
  "/game/NeonBreakout": {
    title: "Breakout",
    tagline: "Clear 150 neon walls",
    objective: "Bounce the ball with your paddle, break every brick, and climb through 150 increasingly difficult levels without running out of lives.",
    controls: [
      { label: "Move", detail: "Use ← / → or A / D, or drag your mouse or finger across the arena." },
      { label: "Launch", detail: "Press Space or click / tap the arena to launch the ball." },
      { label: "Pause", detail: "Press P or the pause button to stop and resume." },
      { label: "Fullscreen", detail: "Use the fullscreen button for a larger play area on desktop and mobile." },
    ],
    tips: [
      "Catch falling power-ups: W widens the paddle, M adds balls, S slows the ball, F makes it burn through bricks, and + grants an extra life.",
      "Hit the ball near the paddle edge to steer it into untouched brick clusters.",
      "Later levels use denser patterns and multi-hit bricks — clear the weakest columns first to keep the ball moving.",
    ],
  },
  "/game/NeonOutpost": {
    title: "Outpost",
    tagline: "Survive and escape",
    objective: "Survive raids every 5 turns and build an escape ship with 100 metal and 50 power.",
    controls: [
      { label: "Actions", detail: "Click or tap Gather Metal, Recharge Core, Build Defense, Repair Base, or Build Ship." },
      { label: "Turns", detail: "Each action spends a turn; raids hit every fifth turn." },
    ],
    tips: ["Keep the core charged, or a raid will end the run."],
  },
  "/game/NeonPong": {
    title: "Pong",
    tagline: "First to five",
    objective: "Bounce the ball past your opponent and be the first to score 5 points.",
    controls: [
      { label: "Move", detail: "Use ← / → or A / D, or drag your mouse or finger on the arena." },
      { label: "Start", detail: "Press Space or tap the arena to serve." },
    ],
    tips: ["Watch the ball's angle early so you can position the paddle in time."],
  },
  "/game/NeonSnake": {
    title: "Snake",
    tagline: "Grow and survive",
    objective: "Eat food to grow and score points. Avoid the walls and your own tail.",
    controls: [
      { label: "Steer", detail: "Arrow keys or WASD, swipe the arena, or use the mobile D-pad." },
      { label: "Start", detail: "Press Space or use the start button." },
      { label: "Fullscreen", detail: "Use the fullscreen button in the header." },
    ],
    tips: [
      "Easy runs slow with 5 points per food; Hard runs fast with 20 points per food.",
      "Change the speed preset with the Difficulty button at the top.",
    ],
  },
  "/game/NeonTicTacToe": {
    title: "Tic-Tac-Toe",
    tagline: "Three in a row",
    objective: "Get three of your marks in a row before your opponent does.",
    controls: [
      { label: "Mode", detail: "Choose VS SYSTEM to play the AI or LOCAL CO-OP for two players." },
      { label: "Place", detail: "Click or tap an empty cell to place your mark." },
    ],
    tips: ["In local co-op both players share the same device."],
  },
  "/game/QR": {
    title: "QR Generator",
    tagline: "Style it · Frame it · Export it",
    objective: "Turn a link or text into a styled QR code and download it in your preferred format.",
    controls: [
      { label: "Content", detail: "Type or paste a URL or any text into the text area." },
      { label: "Style", detail: "Adjust colors, border style, thickness, corners, size, and error correction." },
      { label: "Export", detail: "Choose a format and use the download button." },
    ],
    tips: ["Higher error correction keeps the code scannable when heavily styled."],
  },
  "/game/SimonSays": {
    title: "Simon Says",
    tagline: "Watch · Repeat · Survive",
    objective: "Watch the flashing sequence and repeat it by tapping the pads in the same order.",
    controls: [
      { label: "Start", detail: "Use the start or restart button." },
      { label: "Repeat", detail: "Tap the four pads only after the pattern finishes playing." },
    ],
    tips: ["The sequence grows by one step every successful round."],
  },
  "/game/SlidingTilePuzzle": {
    title: "Sliding Tile Puzzle",
    tagline: "Sequence repair",
    objective: "Slide tiles until numbers 1–8 are in order with the blank space in the bottom-right corner.",
    controls: [
      { label: "Slide", detail: "Click or tap a tile next to the empty space to move it." },
    ],
    tips: ["Plan a few moves ahead — random sliding makes the puzzle much harder."],
  },
  "/game/SunnyScoop": {
    title: "Sunny Scoop",
    tagline: "Little reporter newsroom",
    objective:
      "Read three picture stories with Pip the Owl, decide whether each one is real news or a Silly Fox trick, then print the Sunny Town Scoop and collect gold stars.",
    controls: [
      {
        label: "Read aloud",
        detail:
          "Tap the speaker on the story card to hear the headline, or use the Sound button to turn voice and sound effects on or off.",
      },
      {
        label: "Real News",
        detail:
          "Tap the big teal ✓ button to stamp a real story onto the front page.",
      },
      {
        label: "Silly Fox",
        detail:
          "Tap the big purple 😄 button to catch a pretend story and send it to the joke box.",
      },
      {
        label: "Print",
        detail:
          "After three stories, tap PRINT NEWSPAPER for confetti, a happy owl dance, and 3 gold stars.",
      },
      {
        label: "Comfort",
        detail:
          "Sunny/Cozy switches between the bright daytime palette and a calm bedtime palette. The fullscreen button keeps kids focused.",
      },
    ],
    tips: [
      "Wrong taps never end the game — Pip gives a gentle hint so you can try again.",
      "Silly Fox makes up impossible stories; Barnaby and Zippy report things that really happen.",
      "Gold stars are saved on this device, and more stars unlock fun hats and stickers for the animal reporters.",
    ],
  },
  "/game/SysBreach": {
    title: "Sys Breach",
    tagline: "Deckbuilding roguelike",
    objective: "Manage energy and block to survive five layers of ICE and breach the system.",
    controls: [
      { label: "Cards", detail: "Click or tap a card to spend energy and play DDOS, FIREWALL, DATA_SPIKE, PROXY_SHIELD, or SYS_REBOOT." },
      { label: "End turn", detail: "Finish your actions with the End Turn button." },
      { label: "Fullscreen", detail: "Use the fullscreen button in the top navigation." },
    ],
    tips: ["Build block before the big hits land, and watch your energy each turn."],
  },
};

const FALLBACK: GameGuide = {
  title: "Game Hub",
  tagline: "Pick your next obsession",
  objective: "Explore the arcade and open any game from the menu.",
  controls: [{ label: "Play", detail: "Click or tap a game card in the arcade menu." }],
  tips: ["Use the Game AI Bot if you need rules or a recommendation."],
};

// Every page under /game has a guide, so the guide keys double as the route list.
export const GAME_ROUTES: readonly string[] = Object.keys(GUIDES);

export function getGuide(pathname: string): GameGuide {
  return GUIDES[pathname] ?? FALLBACK;
}
