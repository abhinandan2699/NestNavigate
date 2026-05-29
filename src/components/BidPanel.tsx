import { GAME_CONFIG } from '../config';

interface Props {
  playerBid: number;
  appraisalWaived: boolean;
  canRaise: boolean;
  disabled: boolean;
  onRaise: () => void;
  onHold: () => void;
  onWalk: () => void;
  onWaiveToggle: () => void;
}

const fmt = (n: number) =>
  n.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });

export default function BidPanel({
  playerBid,
  appraisalWaived,
  canRaise,
  disabled,
  onRaise,
  onHold,
  onWalk,
  onWaiveToggle,
}: Props) {
  return (
    <div className="space-y-3">
      {/* Waive toggle */}
      <button
        onClick={onWaiveToggle}
        disabled={disabled}
        className={`w-full py-3 px-4 rounded-xl text-sm font-bold transition-all duration-300 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed border-2 ${
          appraisalWaived
            ? 'bg-amber-50 border-amber-400 text-amber-700 ring-2 ring-amber-300/50 shadow-sm shadow-amber-100'
            : 'bg-white border-slate-200 text-slate-500 hover:border-slate-300 hover:bg-slate-50'
        }`}
      >
        {appraisalWaived
          ? '⚠️  Appraisal Gap Coverage: WAIVED'
          : '🛡  Appraisal Gap Coverage: Protected'}
      </button>

      {/* Action buttons */}
      <div className="grid grid-cols-3 gap-2.5">
        {/* Raise — NestNavigate blue */}
        <button
          onClick={onRaise}
          disabled={disabled || !canRaise}
          title={!canRaise ? `At pre-approval ceiling of ${fmt(GAME_CONFIG.playerPreApprovalCeiling)}` : undefined}
          className="py-4 bg-gradient-to-b from-blue-500 to-blue-700 hover:from-blue-400 hover:to-blue-600 active:from-blue-600 active:to-blue-800 text-white font-black rounded-xl transition-all duration-150 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed shadow-md shadow-blue-200 hover:shadow-blue-300 hover:scale-105 active:scale-95 text-sm"
        >
          Raise<br />
          <span className="text-xs font-semibold opacity-80">+{fmt(GAME_CONFIG.raiseIncrement)}</span>
        </button>

        {/* Hold — neutral */}
        <button
          onClick={onHold}
          disabled={disabled}
          className="py-4 bg-white hover:bg-slate-50 active:bg-slate-100 text-[#1e3a5f] font-bold rounded-xl transition-all duration-150 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed border-2 border-slate-200 hover:border-slate-300 shadow-sm hover:scale-105 active:scale-95 text-sm"
        >
          Hold
        </button>

        {/* Walk Away */}
        <button
          onClick={onWalk}
          disabled={disabled}
          className="py-4 bg-white hover:bg-red-50 active:bg-red-100 text-red-500 hover:text-red-600 font-bold rounded-xl transition-all duration-150 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed border-2 border-red-200 hover:border-red-300 shadow-sm hover:scale-105 active:scale-95 text-sm"
        >
          Walk<br />
          <span className="text-xs font-semibold opacity-80">Away</span>
        </button>
      </div>

      <p className="text-xs text-slate-400 text-center font-medium">
        Your offer: <span className="text-[#1e3a5f] font-bold">{fmt(playerBid)}</span>
        {appraisalWaived && <span className="text-amber-500 ml-1">· contingency waived</span>}
      </p>
    </div>
  );
}
