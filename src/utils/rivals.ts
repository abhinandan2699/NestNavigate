import { GAME_CONFIG } from '../config';
import type { Rival } from '../types';

function getRivalCeiling(aggressiveness: number): number {
  return GAME_CONFIG.listingPrice + aggressiveness * 55_000;
}

export function initRivals(): Rival[] {
  return GAME_CONFIG.rivals.map(r => ({
    name: r.name,
    aggressiveness: r.aggressiveness,
    currentBid: GAME_CONFIG.listingPrice,
    droppedOut: false,
  }));
}

/** Compute one rival's bid decision for this round.
 *  highestBid = the current market high (all active bids including player's). */
export function computeRivalBid(
  rival: Rival,
  highestBid: number,
): { droppedOut: boolean; newBid?: number } {
  if (rival.droppedOut) return { droppedOut: true };

  const willRaise = Math.random() < rival.aggressiveness;
  if (!willRaise) return { droppedOut: true };

  const raiseAmount = GAME_CONFIG.raiseIncrement * (0.8 + Math.random() * 0.6);
  const newBid = Math.max(highestBid, rival.currentBid) + Math.round(raiseAmount / 1_000) * 1_000;

  if (newBid > getRivalCeiling(rival.aggressiveness)) {
    return { droppedOut: true };
  }

  return { droppedOut: false, newBid };
}
