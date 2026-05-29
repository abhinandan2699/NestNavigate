# progress.md — The Offer

## Current status

🟢 **Phase 3b complete — ready for Phase 4 (ResultScreen)**

---

## Phases

### Phase 1 — Scaffold & Config ✅
- [x] `npm create vite@latest . -- --template react-ts`
- [x] Install Tailwind CSS v4 (`@tailwindcss/vite` plugin)
- [x] `npm install phaser`
- [x] Add `optimizeDeps: { exclude: ['phaser'] }` to `vite.config.ts`
- [x] Create `src/config.ts` with all `GAME_CONFIG` constants
- [x] Create `src/types.ts` with core interfaces (see below)
- [x] Create empty screen files: `StartScreen.tsx`, `GameScreen.tsx`, `ResultScreen.tsx`
- [x] Create empty `src/phaser/` directory with `game.ts` and `scenes/BiddingScene.ts`
- [x] Wire up screen router in `App.tsx` using a `screen` state string
- [x] Confirm blank app runs on `npm run dev`

### Phase 2 — StartScreen ✅
- [x] Game title + one-line premise displayed
- [x] Show player's starting stats: pre-approval ceiling, cash on hand
- [x] "Start Game" button transitions to GameScreen
- [x] Keep it short — 2–3 sentences of context max

### Phase 3 — Core Game Loop (GameScreen) ✅
- [x] Build `useGameEngine.ts` hook — owns all round state (useReducer state machine)
- [x] `Timer.tsx` — countdown per round, auto-hold on expiry
- [x] `RivalFeed.tsx` — displays scripted rival bids as they come in
- [x] `BidPanel.tsx` — player actions: Raise / Hold / Walk Away / Waive toggle
- [x] Rival logic in `src/utils/rivals.ts` — escalating, probabilistic
- [x] Round advances correctly: rival bids → timer → player action → next round
- [x] Game ends on: all rivals drop out / player walks / maxRounds hit
- [x] Transitions to ResultScreen with final game state

### Phase 3b — Phaser Canvas Layer ✅
- [x] `src/phaser/game.ts` — factory with FIT scale (800×280), bridge via registry preBoot
- [x] `src/phaser/scenes/BiddingScene.ts` — full visual scene
- [x] `src/components/PhaserCanvas.tsx` — mounts Phaser, destroys on unmount
- [x] EventBridge: `Phaser.Events.EventEmitter` stable ref in GameScreen
- [x] React → Phaser: `round:start`, `rival:raised`, `player:raised`, `rival:droppedOut`, `game:end`
- [x] Phaser → React: not needed (timer lives in React; no upward events required yet)
- [x] `BiddingScene` visuals:
  - [x] Static house + neighborhood background (sky, ground, clouds, stars)
  - [x] Rival avatars — fade to grey when dropped out
  - [x] Bid number pop animation on rival:raised and player:raised
  - [x] Confetti burst (28 pieces) on win
  - [x] Screen shake on rival:raised; green/amber camera flash on game:end
- [x] No Phaser state leaks — BiddingScene is visuals only

### Phase 4 — ResultScreen (the teaching moment)
- [ ] Reveal `appraisedValue` — make it feel like a reveal, not just a number
- [ ] Calculate and display `gap = winningPrice - appraisedValue` (if positive)
- [ ] Show cash math: gap + down payment vs cash on hand
- [ ] Branch UI clearly:
  - Walk away → "You kept your powder dry."
  - Won, no gap → Clean win
  - Won, gap, contingency held → Survived
  - Won, gap, waived, covered → Risky but closed
  - Won, gap, waived, can't cover → **Teaching moment — "You won. You can't close."**
- [ ] `ScoreSummary.tsx` — score + 1-sentence explanation of outcome
- [ ] "Play Again" restarts to StartScreen

### Phase 5 — Polish & Responsiveness
- [ ] Works cleanly on a laptop browser (1024px+)
- [ ] Mobile-friendly (not required but nice)
- [ ] Clear visual hierarchy — player never confused about what to do next
- [ ] Waive toggle state is always visible and clearly labeled
- [ ] Rival drop-out events are communicated (e.g. "Buyer A has dropped out")

### Phase 6 — README & Deployment
- [ ] Write README (game concept 150–300 words, how to run, tech choices, what's next, known issues)
- [ ] Deploy to Vercel
- [ ] Confirm public URL works without login
- [ ] Submit GitHub repo URL + deployed URL to saransh@nestnavigate.com

---

## Core TypeScript interfaces (draft — refine in `src/types.ts`)

```ts
type Screen = 'start' | 'game' | 'result';

type PlayerAction = 'raise' | 'hold' | 'walk' | 'waive-toggle';

interface Rival {
  name: string;
  aggressiveness: number; // 0–1
  currentBid: number;
  droppedOut: boolean;
}

interface RoundEvent {
  round: number;
  rivalBids: { rival: Rival; bid: number }[];
  playerAction: PlayerAction;
  playerBid: number;
}

interface GameResult {
  outcome: 'walked' | 'won';
  winningPrice: number;
  appraisalGap: number;       // max(0, winningPrice - appraisedValue)
  appraisalWaived: boolean;
  cashRemaining: number;      // cashOnHand - gap - downPayment (if won)
  canClose: boolean;
  score: number;
}
```

---

## Decisions log

| Date | Decision | Reason |
|------|----------|--------|
| — | No routing library | `screen` string state in App.tsx is sufficient for 3 screens |
| — | No Zustand/Jotai | `useGameEngine` hook + prop drilling is enough for this scope |
| — | Rivals are scripted, not AI | Keeps the game fair and predictable; complexity isn't the point |
| — | `appraisedValue` hidden until ResultScreen | The reveal IS the teaching moment — don't leak it early |
| — | Phaser handles visuals only, React owns state | Prevents logic duplication and keeps the EventBridge clean |
| — | EventBridge via Phaser.Events.EventEmitter | Lightweight, no extra dependencies, Phaser already ships it |

---

## Known issues / edge cases to handle later

- Timer running out without player action (treat as Hold)
- Player raises above `playerPreApprovalCeiling` (block it / warn)
- All rivals drop out on round 1 (handle gracefully)
- Player tries to raise when already at ceiling
- Phaser instance not destroyed on hot reload (dev only — `game.destroy(true)` in useEffect cleanup)

---

## What's NOT being built (scope cuts)

- No backend
- No user accounts or persistence
- No sound effects
- No mobile-specific layout (laptop browser is the target)