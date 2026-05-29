# CLAUDE.md — The Offer

## What this project is

A frontend-only React mini game for Nest Navigate's take-home assignment. It simulates a real estate bidding war to teach first-time homebuyers **one concept only: the appraisal gap.**

No backend. No database. No auth. No external API calls. All state lives in the browser.

---

## The single lesson — do not dilute this

> A buyer can win the bidding war and still lose financially, because lenders only finance up to the home's **appraised value**. Outbidding the market means covering the gap in cash — which can exceed the player's savings. Walking away is sometimes the winning move.

Every feature decision should sharpen this takeaway. If a feature doesn't serve it, cut it.

---

## Tech stack

| Layer | Choice |
|---|---|
| Framework | React 18 + Vite |
| Language | TypeScript |
| Styling | Tailwind CSS |
| State | React `useState` / `useReducer` — no Redux, no Zustand unless it becomes clearly necessary |
| Game canvas | Phaser 3 (mounted inside a React component) |
| Deployment | Vercel |

---

## Source structure

```
src/
  config.ts          ← ALL tunable game constants live here and ONLY here
  types.ts           ← Shared TypeScript interfaces
  App.tsx            ← Screen router (StartScreen → GameScreen → ResultScreen)
  screens/
    StartScreen.tsx  ← Game intro + rules
    GameScreen.tsx   ← Core game loop — mounts PhaserCanvas + React HUD overlay
    ResultScreen.tsx ← Appraisal reveal + scoring
  components/
    BidPanel.tsx     ← Player's action levers (Raise / Hold / Walk / Waive toggle)
    RivalFeed.tsx    ← Scripted rival bid log
    Timer.tsx        ← Round countdown
    ScoreSummary.tsx ← Final score breakdown
    PhaserCanvas.tsx ← Mounts the Phaser game instance, bridges events to React
  phaser/
    game.ts          ← Phaser.Game factory — call once, destroy on unmount
    scenes/
      BiddingScene.ts ← Main scene: neighborhood/house visuals, rival activity,
                        timer bar, bid feedback (particles, shake, etc.)
  hooks/
    useGameEngine.ts ← Core game loop logic, round management, rival escalation
  utils/
    scoring.ts       ← Score calculation logic
    rivals.ts        ← Scripted rival bid generation
```

---

## Phaser + React architecture

**The golden rule: React owns state. Phaser owns visuals.**

Never store game logic inside Phaser scenes. Scenes are a rendering layer only.

```
React (App.tsx / useGameEngine)
  ├── owns: playerBid, rivals[], round, appraisalWaived, gameResult
  ├── passes events DOWN to Phaser via an EventBridge (EventEmitter or ref)
  └── receives events UP from Phaser (e.g. timer expired, animation done)

Phaser (BiddingScene)
  ├── renders: house, neighborhood, rival avatars, timer bar, bid numbers
  ├── plays: particle bursts on outbid, screen shake on rival aggression
  └── NEVER calls setState directly — always fires events upward
```

### EventBridge pattern

Use a shared `Phaser.Events.EventEmitter` instance (or a simple custom emitter) passed into the Phaser scene via `scene.data` or the game's registry:

```ts
// Emit from React → Phaser
bridge.emit('round:start', { round, rivalBids, playerBid });
bridge.emit('rival:raised', { name, newBid });
bridge.emit('game:end', { outcome });

// Emit from Phaser → React (e.g. timer expired)
bridge.emit('timer:expired');
bridge.emit('animation:complete');
```

### Mounting pattern in `PhaserCanvas.tsx`

```tsx
useEffect(() => {
  const game = createPhaserGame(containerRef.current!, bridge);
  return () => game.destroy(true); // clean up on unmount
}, []);
```

Always destroy the Phaser instance on React unmount to avoid memory leaks and duplicate canvases on hot reload.

### Vite + Phaser gotcha

Phaser uses global browser APIs. Add this to `vite.config.ts` if you hit build errors:

```ts
optimizeDeps: { exclude: ['phaser'] }
```

### Install

```bash
npm install phaser
```

No type package needed — Phaser 3 ships its own types.

---

## The one config file — `src/config.ts`

All tunable values go here. Never hardcode game constants anywhere else.

```ts
export const GAME_CONFIG = {
  listingPrice: 400_000,
  playerPreApprovalCeiling: 450_000,
  playerCashOnHand: 30_000,
  appraisedValue: 410_000,        // hidden until end — this is the trap
  requiredDownPaymentPct: 0.10,   // 10% of winning price
  raiseIncrement: 5_000,          // default bump amount
  maxRounds: 8,
  roundTimerSeconds: 20,
  rivals: [
    { name: "Buyer A", aggressiveness: 0.7 },
    { name: "Buyer B", aggressiveness: 0.5 },
  ],
};
```

---

## Game loop (exact spec)

1. Round opens with a countdown timer (`roundTimerSeconds`).
2. A rival posts a scripted, escalating bid (mild randomness — keep it fair and predictable).
3. Player picks **one** action:
   - **Raise** — bump current offer by `raiseIncrement`
   - **Hold** — stay at current offer
   - **Walk Away** — exit the bidding war
   - **Waive appraisal-gap coverage** — a toggle that makes the offer attractive to sellers but removes the safety net
4. Rounds continue until all rivals drop out (player wins), player walks, or `maxRounds` is hit.

---

## End resolution logic

```
if (player walked away):
  → "You kept your powder dry." Framed as legitimate / sometimes-smart.

if (player won):
  → reveal appraisedValue
  → gap = max(0, winningPrice - appraisedValue)

  if (gap > 0 && appraisalWaived):
    cashNeeded = gap + (winningPrice * requiredDownPaymentPct)
    if (cashNeeded > playerCashOnHand):
      → FINANCIAL LOSS — "You won the house. You can't close it."  ← CORE TEACHING MOMENT
    else:
      → Costly win — survived but cash-poor

  if (!appraisalWaived):
    → Contingency applies — can renegotiate or exit cleanly
    → But note: waiving is what makes offers competitive — surface this tension
```

---

## Scoring

Reward **discipline**, not just winning.

| Outcome | Score signal |
|---|---|
| Won at or below appraised value, cash intact | Best outcome |
| Won above appraised, contingency protected | Survived — but costly |
| Won above appraised, waived, covered gap | Risky — note cash burn |
| Won above appraised, waived, can't close | Financial loss — teaching moment |
| Walked away | Valid — "powder dry" framing |

---

## Rival bidding rules (keep it simple)

- Each rival has an `aggressiveness` (0–1).
- Each round, a rival either raises (probability = aggressiveness) or drops out.
- Raise amount: `raiseIncrement * (0.8 + Math.random() * 0.6)` — mild variance.
- Rivals never exceed their own pre-approval ceiling (hardcode per rival or derive from aggressiveness).
- Once a rival drops out they are gone for the rest of the game.

---

## Screen flow

```
StartScreen → GameScreen → ResultScreen → (restart → StartScreen)
```

No routing library needed. A simple `screen` state string in `App.tsx` is sufficient.

---

## What NOT to build

- No backend, server, or API of any kind
- No Redux or heavy state libraries
- No feature that doesn't directly serve the appraisal-gap lesson
- No game logic inside Phaser scenes — Phaser renders, React governs state
- Do not reveal `appraisedValue` until the ResultScreen

---

## Dev commands

```bash
npm install
npm run dev      # local dev server
npm run build    # production build
npm run preview  # preview production build locally
```

---

## Deployment

Target: **Vercel**. Zero-config for Vite React apps.
The deployed URL must be publicly accessible without login.