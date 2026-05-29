import { GAME_CONFIG } from '../config';
import type { GameResult } from '../types';

// cashNeeded is just the appraisal gap: the lender covers up to appraised value,
// the buyer must cover any excess in cash. The down payment is assumed handled
// by the pre-approval loan structure.
export function resolveGame(
  outcome: 'walked' | 'won',
  winningPrice: number,
  appraisalWaived: boolean,
): GameResult {
  if (outcome === 'walked') {
    return {
      outcome: 'walked',
      winningPrice: 0,
      appraisalGap: 0,
      appraisalWaived: false,
      cashRemaining: GAME_CONFIG.playerCashOnHand,
      canClose: true,
      score: 60,
    };
  }

  const gap = Math.max(0, winningPrice - GAME_CONFIG.appraisedValue);
  const cashRemaining = GAME_CONFIG.playerCashOnHand - gap;
  const canClose = cashRemaining >= 0;

  let score: number;
  if (winningPrice <= GAME_CONFIG.appraisedValue) {
    score = 100;
  } else if (!appraisalWaived) {
    score = 75;
  } else if (canClose) {
    score = 50;
  } else {
    score = 10;
  }

  return {
    outcome: 'won',
    winningPrice,
    appraisalGap: gap,
    appraisalWaived,
    cashRemaining,
    canClose,
    score,
  };
}
