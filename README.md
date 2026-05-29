# The Offer — A Bidding War Mini Game

## Game Concept

First-time homebuyers are rarely warned about the appraisal gap — the hidden financial trap that can turn a winning bid into a closing-day disaster.

**The Offer** puts players in the seat of a first-time buyer competing in a live bidding war for a home listed at $400,000. Two rival buyers are also in the mix, each with their own aggression level, and the pressure ratchets up round by round. Players have four moves: **Raise** (bump your offer by $5,000), **Hold** (stay put and call the rivals' bluff), **Walk Away** (exit with your savings intact), or **Waive Appraisal Gap Coverage** (a toggle that makes your offer more attractive to the seller — but removes your financial safety net).

The mechanic is native to the concept: the very tension of a live auction — "should I go higher?" — *is* the lesson. Players don't read about overbidding; they do it themselves. Then, at the end, the appraised value is revealed. If they won above appraisal and waived the contingency, the game calculates whether their cash on hand can actually cover the gap plus the down payment. If it can't, they've won the house and lost the deal.

**Learning outcome:** A player finishes understanding that winning the bid is not the same as winning the house — and that the appraisal gap waiver is a double-edged sword that can leave you unable to close.

**Why it's fun:** The escalating pressure, rival taunts in the feed, and the countdown timer create genuine anxiety. Walking away feels like a real decision, not a forfeit. And the reveal at the end lands like a gut punch — which is exactly when learning sticks.

---

## How to Run Locally

```bash
npm install
npm run dev      # starts local dev server at http://localhost:5173
npm run build    # production build
npm run preview  # preview production build locally
```

---

## Tech Choices

| Tool | Reason |
|---|---|
| **React 18 + Vite** | Fast dev loop, zero-config, first-class TypeScript |
| **TypeScript** | Catches prop/state shape bugs early; game logic benefits from explicit types |
| **Tailwind CSS** | Utility-first keeps component files lean; no separate stylesheet to maintain |
| **Phaser 3** | Handles the canvas layer — neighborhood visuals, timer bar, particle feedback on bid events. React owns all state; Phaser only renders. Bridged via a shared `EventEmitter`. |
| **React `useState` / `useReducer`** | Game state is straightforward enough that a dedicated store would be overkill |

---

## What I'd Do With More Time

- **Phaser scene polish:** The neighborhood/house sprites are placeholder shapes. Given more time I'd add a proper tilemap, animated rival avatars, and confetti/particle bursts tied to bid events.
- **Sound design:** A subtle auction-house ambience and distinct audio cues for "outbid" and "rival drops out" would meaningfully raise tension.
- **Difficulty curve:** Right now rivals have fixed aggressiveness. A multi-property progression where rivals get harder and appraisal gaps get wider would deepen the lesson.
- **Accessibility:** Keyboard navigation and screen-reader labels for the bid panel are missing.
- **Mobile layout:** The HUD overlay and Phaser canvas need responsive breakpoints below 768px.

---

## Known Issues

- Hot-reload sometimes mounts a second Phaser canvas instance in dev mode. Hard-refresh (`Cmd+Shift+R`) clears it. The `useEffect` cleanup destroys the instance on unmount, but Vite's HMR can outrace it.
- If the timer expires with no player action, the round auto-advances with "Hold" — this is intentional but not surfaced to the player yet.
- Waiving the appraisal gap after already raising above appraised value doesn't retroactively warn the player mid-game; the consequence only surfaces at the result screen.
