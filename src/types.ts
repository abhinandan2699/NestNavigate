export type Screen = 'start' | 'game' | 'result';

export interface FeedItem {
  id: string;
  text: string;
  type: 'rival-raise' | 'rival-dropout' | 'player-raise' | 'player-hold' | 'player-walk' | 'system';
}

export type PlayerAction = 'raise' | 'hold' | 'walk' | 'waive-toggle';

export interface Rival {
  name: string;
  aggressiveness: number;
  currentBid: number;
  droppedOut: boolean;
}

export interface RoundEvent {
  round: number;
  rivalBids: { rival: Rival; bid: number }[];
  playerAction: PlayerAction;
  playerBid: number;
}

export interface GameResult {
  outcome: 'walked' | 'won';
  winningPrice: number;
  appraisalGap: number;
  appraisalWaived: boolean;
  cashRemaining: number;
  canClose: boolean;
  score: number;
}
