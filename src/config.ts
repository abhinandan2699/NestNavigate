export const GAME_CONFIG = {
  listingPrice: 400_000,
  playerPreApprovalCeiling: 450_000,
  playerCashOnHand: 30_000,
  appraisedValue: 410_000,
  requiredDownPaymentPct: 0.10,
  raiseIncrement: 5_000,
  maxRounds: 8,
  roundTimerSeconds: 20,
  rivals: [
    { name: 'Buyer A', aggressiveness: 0.85 },
    { name: 'Buyer B', aggressiveness: 0.75 },
  ],
} as const;
