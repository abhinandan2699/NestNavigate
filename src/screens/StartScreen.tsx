import { GAME_CONFIG } from '../config';

const fmt = (n: number) =>
  n.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });

interface Props {
  onStart: () => void;
}

export default function StartScreen({ onStart }: Props) {
  return (
    <div className="min-h-screen bg-[#f8faff] flex flex-col items-center justify-center px-6">

      {/* Nav-style header */}
      <div className="absolute top-0 left-0 right-0 flex items-center px-6 py-4 border-b border-blue-100 bg-white/80 backdrop-blur-sm">
        <div className="flex items-center gap-2">
          {/* Blue bird logo mark */}
          <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
            <ellipse cx="18" cy="13" rx="10" ry="8" fill="#3b82f6" />
            <ellipse cx="10" cy="15" rx="6" ry="5" fill="#3b82f6" />
            <polygon points="4,14 0,18 8,16" fill="#3b82f6" />
            <circle cx="22" cy="11" r="1.5" fill="white" />
            <ellipse cx="14" cy="23" rx="7" ry="3" fill="#f59e0b" />
          </svg>
          <span className="text-[#1e3a5f] font-black text-lg tracking-tight">Nest Navigate</span>
        </div>
        <div className="ml-auto text-xs text-blue-400 font-semibold uppercase tracking-wider">Mini Game</div>
      </div>

      <div className="max-w-md w-full text-center space-y-7 mt-16">

        {/* Hero */}
        <div className="space-y-3">
          <div className="inline-flex items-center gap-2 bg-blue-50 text-blue-600 text-xs font-bold px-3 py-1.5 rounded-full border border-blue-200 uppercase tracking-wider">
            <span>🏠</span> Bidding War Simulator
          </div>
          <h1 className="text-5xl font-black text-[#1e3a5f] leading-tight tracking-tight">
            The Offer
          </h1>
          <p className="text-lg text-slate-600 leading-snug font-medium">
            Win the house — if you can afford to close.
          </p>
        </div>

        {/* Hook */}
        <p className="text-slate-500 text-sm leading-relaxed text-left bg-amber-50 border border-amber-200 rounded-xl px-4 py-3">
          ⚠️ Your lender only finances up to the home's{' '}
          <span className="text-[#1e3a5f] font-bold">appraised value</span>. Bid too high and you'll
          owe the difference in cash — money you might not have. This is the appraisal gap trap.
        </p>

        {/* Stats card */}
        <div className="bg-white rounded-2xl border border-blue-100 shadow-sm p-5 grid grid-cols-2 gap-4 text-left">
          <div>
            <p className="text-xs text-slate-400 uppercase tracking-wider font-semibold mb-1">
              Pre-approval ceiling
            </p>
            <p className="text-xl font-black text-blue-600">
              {fmt(GAME_CONFIG.playerPreApprovalCeiling)}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-400 uppercase tracking-wider font-semibold mb-1">
              Cash on hand
            </p>
            <p className="text-xl font-black text-amber-500">
              {fmt(GAME_CONFIG.playerCashOnHand)}
            </p>
          </div>
          <div className="col-span-2 border-t border-blue-50 pt-3">
            <p className="text-xs text-slate-400 uppercase tracking-wider font-semibold mb-1">
              Listing price
            </p>
            <p className="text-xl font-black text-[#1e3a5f]">{fmt(GAME_CONFIG.listingPrice)}</p>
          </div>
        </div>

        {/* CTA */}
        <button
          onClick={onStart}
          className="w-full py-4 bg-gradient-to-b from-blue-500 to-blue-700 hover:from-blue-400 hover:to-blue-600 active:scale-95 text-white font-black text-lg rounded-2xl transition-all duration-150 shadow-lg shadow-blue-200 hover:shadow-blue-300 cursor-pointer"
        >
          Enter the Bidding War 🏡
        </button>

        <p className="text-xs text-slate-400">
          2 rival buyers · {GAME_CONFIG.maxRounds} rounds · {GAME_CONFIG.roundTimerSeconds}s per round
        </p>
      </div>
    </div>
  );
}
