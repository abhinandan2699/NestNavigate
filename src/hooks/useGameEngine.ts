import { useReducer, useEffect, useRef } from 'react';
import { GAME_CONFIG } from '../config';
import type { Rival, FeedItem, GameResult } from '../types';
import { initRivals, computeRivalBid } from '../utils/rivals';
import { resolveGame } from '../utils/scoring';

const fmt = (n: number) =>
  n.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });

export const INACTIVITY_LIMIT = 10; // seconds with no new bid → SOLD

// ---------------------------------------------------------------------------
// State
// ---------------------------------------------------------------------------

interface EngineState {
  phase:               'playing' | 'ending';
  playerBid:           number;
  appraisalWaived:     boolean;
  rivals:              Rival[];
  feed:                FeedItem[];
  inactivityTimer:     number;   // counts down from INACTIVITY_LIMIT; resets on any bid
  started:             boolean;  // false until the first bid of any kind
  tickCount:           number;   // increments every TIMER_TICK — used as timer-effect dep
  bidCount:            number;   // for unique feed item IDs
  pendingResult:       GameResult | null;
  // seconds until each rival's next bid; null = rival won't bid this cycle
  rivalBidCountdown:   (number | null)[];
}

type EngineAction =
  | { type: 'PLAYER_RAISE' }
  | { type: 'PLAYER_WALK' }
  | { type: 'WAIVE_TOGGLE' }
  | { type: 'TIMER_TICK' };

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function randomRivalDelay(): number {
  return Math.floor(Math.random() * 7) + 2; // 2–8 s after a bid
}

function highestActiveBid(playerBid: number, rivals: Rival[]): number {
  return Math.max(playerBid, ...rivals.filter(r => !r.droppedOut).map(r => r.currentBid), 0);
}

/**
 * After any bid lands, schedule each un-scheduled rival who is now behind.
 * Rivals already scheduled keep their existing countdown.
 * Rivals who just bid (now leading) clear their schedule.
 */
function scheduleAfterBid(
  rivals: Rival[],
  existing: (number | null)[],
  newHighest: number,
): (number | null)[] {
  return rivals.map((rival, i) => {
    if (rival.droppedOut)              return null;
    if (rival.currentBid >= newHighest) return null;          // leading — no need to respond
    if (existing[i] !== null)          return existing[i];   // already queued — keep it
    return randomRivalDelay();                                // newly behind — schedule
  });
}

/**
 * Decrement all rival countdowns and fire any that reach 0.
 * Returns the updated rivals, feed, countdowns, and whether any rival actually bid.
 */
function processRivalBids(state: EngineState): {
  rivals:    Rival[];
  feed:      FeedItem[];
  countdowns:(number | null)[];
  anyBid:    boolean;
  bidCount:  number;
} {
  const rivals    = [...state.rivals];
  let   feed      = state.feed;
  let   bidCount  = state.bidCount;
  let   anyBid    = false;

  // Decrement all first
  const countdowns = state.rivalBidCountdown.map(c => (c === null ? null : c - 1));

  // Fire those that hit 0
  countdowns.forEach((c, i) => {
    if (c !== 0) return;
    const rival  = rivals[i];
    if (rival.droppedOut) { countdowns[i] = null; return; }

    const highest = highestActiveBid(state.playerBid, rivals); // uses in-progress rivals array
    const result  = computeRivalBid(rival, highest);

    if (result.droppedOut) {
      rivals[i] = { ...rival, droppedOut: true };
      feed = [...feed, {
        id:   `rival-out-${bidCount++}`,
        text: `${rival.name} dropped out`,
        type: 'rival-dropout' as const,
      }];
    } else {
      rivals[i] = { ...rival, currentBid: result.newBid! };
      feed = [...feed, {
        id:   `rival-raise-${bidCount++}`,
        text: `${rival.name} bid ${fmt(result.newBid!)}`,
        type: 'rival-raise' as const,
      }];
      anyBid = true;
    }
    countdowns[i] = null;
  });

  return { rivals, feed, countdowns, anyBid, bidCount };
}

function endGame(state: EngineState): EngineState {
  const topRival = Math.max(0, ...state.rivals.filter(r => !r.droppedOut).map(r => r.currentBid));
  const outcome  = state.playerBid >= topRival ? 'won' : 'walked';
  return {
    ...state,
    phase:         'ending',
    pendingResult: resolveGame(outcome, state.playerBid, state.appraisalWaived),
  };
}

// ---------------------------------------------------------------------------
// Reducer
// ---------------------------------------------------------------------------

function reducer(state: EngineState, action: EngineAction): EngineState {
  if (state.phase === 'ending') return state;

  switch (action.type) {

    case 'TIMER_TICK': {
      // 1. Process rival bids scheduled for this second
      const { rivals, feed, countdowns, anyBid, bidCount } = processRivalBids(state);

      // 2. Update inactivity timer and rival schedules
      let inactivityTimer = state.inactivityTimer;
      let started         = state.started;
      let newCountdowns   = countdowns;

      if (anyBid) {
        const top = highestActiveBid(state.playerBid, rivals);
        newCountdowns   = scheduleAfterBid(rivals, countdowns, top);
        inactivityTimer = INACTIVITY_LIMIT;
        started         = true;
      } else if (started) {
        inactivityTimer -= 1;
      }

      const next: EngineState = {
        ...state,
        rivals,
        feed,
        rivalBidCountdown: newCountdowns,
        inactivityTimer,
        started,
        tickCount: state.tickCount + 1,
        bidCount,
      };

      // 3. End conditions
      if (started && inactivityTimer <= 0) return endGame(next);
      if (rivals.every(r => r.droppedOut))  return endGame(next);

      return next;
    }

    case 'PLAYER_RAISE': {
      const activeBids = state.rivals.filter(r => !r.droppedOut).map(r => r.currentBid);
      const highest    = Math.max(state.playerBid, ...activeBids, 0);
      const nextBid    = highest + GAME_CONFIG.raiseIncrement;
      if (nextBid > GAME_CONFIG.playerPreApprovalCeiling) return state;

      const bidCount   = state.bidCount + 1;
      const newHighest = Math.max(nextBid, ...activeBids, 0);
      const countdowns = scheduleAfterBid(state.rivals, state.rivalBidCountdown, newHighest);

      return {
        ...state,
        playerBid:          nextBid,
        feed: [...state.feed, {
          id:   `player-raise-${bidCount}`,
          text: `You raised to ${fmt(nextBid)}`,
          type: 'player-raise' as const,
        }],
        inactivityTimer:    INACTIVITY_LIMIT,
        started:            true,
        bidCount,
        rivalBidCountdown:  countdowns,
      };
    }

    case 'PLAYER_WALK': {
      return {
        ...state,
        feed: [...state.feed, {
          id:   `player-walk-${state.bidCount}`,
          text: 'You walked away',
          type: 'player-walk' as const,
        }],
        phase:         'ending',
        pendingResult: resolveGame('walked', state.playerBid, state.appraisalWaived),
      };
    }

    case 'WAIVE_TOGGLE': {
      const newWaived = !state.appraisalWaived;
      return {
        ...state,
        appraisalWaived: newWaived,
        feed: [...state.feed, {
          id:   `waive-${state.bidCount}-${state.inactivityTimer}`,
          text: newWaived
            ? 'You waived your appraisal gap contingency'
            : 'You reinstated your appraisal contingency',
          type: 'system',
        }],
      };
    }

    default:
      return state;
  }
}

// ---------------------------------------------------------------------------
// Initial state — rivals open within 2–6 s, player starts at listing price
// ---------------------------------------------------------------------------

function makeInitialState(): EngineState {
  const rivals = initRivals();
  return {
    phase:             'playing',
    playerBid:         GAME_CONFIG.listingPrice,
    appraisalWaived:   false,
    rivals,
    feed:              [],
    inactivityTimer:   INACTIVITY_LIMIT,
    started:           false,
    tickCount:         0,
    bidCount:          0,
    pendingResult:     null,
    rivalBidCountdown: rivals.map(() => Math.floor(Math.random() * 5) + 2),
  };
}

// ---------------------------------------------------------------------------
// Hook
// ---------------------------------------------------------------------------

export function useGameEngine(onEnd: (result: GameResult) => void) {
  const [state, dispatch] = useReducer(reducer, null, makeInitialState);
  const onEndRef = useRef(onEnd);
  useEffect(() => { onEndRef.current = onEnd; });

  // One tick per second. tickCount changes every TIMER_TICK so this is stable.
  useEffect(() => {
    if (state.phase !== 'playing') return;
    const id = window.setTimeout(() => dispatch({ type: 'TIMER_TICK' }), 1000);
    return () => clearTimeout(id);
  }, [state.tickCount, state.phase]);

  useEffect(() => {
    if (state.phase !== 'ending' || !state.pendingResult) return;
    const result = state.pendingResult;
    const t = window.setTimeout(() => onEndRef.current(result), 1000);
    return () => clearTimeout(t);
  }, [state.phase, state.pendingResult]);

  const activeRivals    = state.rivals.filter(r => !r.droppedOut);
  const highestRivalBid = activeRivals.length > 0
    ? Math.max(...activeRivals.map(r => r.currentBid))
    : 0;
  const isLeading = state.playerBid >= highestRivalBid || activeRivals.length === 0;

  return {
    phase:            state.phase,
    playerBid:        state.playerBid,
    appraisalWaived:  state.appraisalWaived,
    rivals:           state.rivals,
    feed:             state.feed,
    inactivityTimer:  state.inactivityTimer,
    started:          state.started,
    highestRivalBid,
    activeRivalCount: activeRivals.length,
    isLeading,
    // Can only raise if a rival is at or above the player's current bid.
    canRaise: state.phase === 'playing' &&
              state.playerBid <= highestRivalBid &&
              Math.max(state.playerBid, highestRivalBid) + GAME_CONFIG.raiseIncrement
                <= GAME_CONFIG.playerPreApprovalCeiling,
    handleRaise:       () => dispatch({ type: 'PLAYER_RAISE' }),
    handleWalk:        () => dispatch({ type: 'PLAYER_WALK' }),
    handleWaiveToggle: () => dispatch({ type: 'WAIVE_TOGGLE' }),
  };
}
