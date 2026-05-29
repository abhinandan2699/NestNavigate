import type { GameResult } from '../types';
import { GAME_CONFIG } from '../config';
import ScoreSummary from '../components/ScoreSummary';

interface Props {
  result: GameResult;
  onRestart: () => void;
  onHome: () => void;
}

const fmt = (n: number) =>
  n.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });

type Branch = 'walked' | 'clean-win' | 'contingency' | 'risky-close' | 'cant-close';

function getBranch(r: GameResult): Branch {
  if (r.outcome === 'walked') return 'walked';
  if (r.appraisalGap === 0) return 'clean-win';
  if (!r.appraisalWaived) return 'contingency';
  if (r.canClose) return 'risky-close';
  return 'cant-close';
}

const BRANCH_CONFIG = {
  walked: {
    icon: '💧',
    headline: 'You kept your powder dry.',
    detail: 'Smart move. Walking away preserves your cash and your options. Another home will come.',
    cardClass: 'bg-white border-slate-200',
    badgeClass: 'bg-slate-100 text-slate-600 border-slate-200',
    badgeText: 'Walked Away',
    ambientBg: '#f8faff',
    color: 'slate' as const,
  },
  'clean-win': {
    icon: '🏆',
    headline: 'Clean win. No gap to cover.',
    detail: 'You won at or below appraised value. The lender is happy, your cash is intact. This is the dream outcome.',
    cardClass: 'bg-blue-50 border-blue-200',
    badgeClass: 'bg-blue-100 text-blue-700 border-blue-200',
    badgeText: 'Best Outcome',
    ambientBg: '#eff6ff',
    color: 'blue' as const,
  },
  contingency: {
    icon: '🛡',
    headline: "You're protected. Time to renegotiate.",
    detail: "Your appraisal contingency held. The lender won't finance above appraised value — you can renegotiate the price down, or exit cleanly.",
    cardClass: 'bg-indigo-50 border-indigo-200',
    badgeClass: 'bg-indigo-100 text-indigo-700 border-indigo-200',
    badgeText: 'Protected',
    ambientBg: '#eef2ff',
    color: 'indigo' as const,
  },
  'risky-close': {
    icon: '⚠️',
    headline: 'You closed it — but barely.',
    detail: 'You waived the contingency and had just enough cash to cover the gap. It worked, but your savings took a hit.',
    cardClass: 'bg-amber-50 border-amber-200',
    badgeClass: 'bg-amber-100 text-amber-700 border-amber-200',
    badgeText: 'Risky Close',
    ambientBg: '#fffbeb',
    color: 'amber' as const,
  },
  'cant-close': {
    icon: '🚨',
    headline: "You won. You can't close.",
    detail: "You waived appraisal coverage and bid above what the lender will finance. You don't have the cash to cover the gap. The deal falls apart at closing.",
    cardClass: 'bg-red-50 border-red-200',
    badgeClass: 'bg-red-100 text-red-700 border-red-200',
    badgeText: 'Can\'t Close',
    ambientBg: '#fff1f2',
    color: 'red' as const,
  },
};

const SCORE_LABELS: Record<Branch, { label: string; sublabel: string }> = {
  walked:         { label: 'Powder Dry',     sublabel: 'Lived to bid another day' },
  'clean-win':    { label: 'Perfect Play',   sublabel: 'Won without paying above market' },
  contingency:    { label: 'Well Protected', sublabel: 'Contingency gave you an exit' },
  'risky-close':  { label: 'Survived',       sublabel: 'Closed it, but cash cushion is gone' },
  'cant-close':   { label: 'Overbid',        sublabel: 'Won the war, lost the deal' },
};

export default function ResultScreen({ result, onRestart, onHome }: Props) {
  const branch = getBranch(result);
  const cfg = BRANCH_CONFIG[branch];
  const scoreCfg = SCORE_LABELS[branch];

  const won = result.outcome === 'won';
  const hasGap = won && result.appraisalGap > 0;

  return (
    <div className="min-h-screen pb-12" style={{ backgroundColor: cfg.ambientBg }}>

      {/* Nav header */}
      <div className="flex items-center px-4 py-3 bg-white border-b border-blue-100 shadow-sm">
        <button
          onClick={onHome}
          className="flex items-center gap-2 hover:opacity-75 transition-opacity duration-150 cursor-pointer"
          style={{ background: 'none', border: 'none', padding: 0 }}
        >
          <svg width="24" height="24" viewBox="0 0 32 32" fill="none">
            <ellipse cx="18" cy="13" rx="10" ry="8" fill="#3b82f6" />
            <ellipse cx="10" cy="15" rx="6" ry="5" fill="#3b82f6" />
            <polygon points="4,14 0,18 8,16" fill="#3b82f6" />
            <circle cx="22" cy="11" r="1.5" fill="white" />
            <ellipse cx="14" cy="23" rx="7" ry="3" fill="#f59e0b" />
          </svg>
          <span className="text-[#1e3a5f] font-black text-base tracking-tight">Nest Navigate</span>
        </button>
        <div className="ml-auto text-xs text-slate-400 font-semibold">The Offer — Results</div>
      </div>

      <div className="max-w-md mx-auto px-4 pt-7 space-y-5">

        {/* Outcome header */}
        <div className="text-center space-y-2">
          <span className={`inline-flex items-center text-xs font-bold px-3 py-1 rounded-full border uppercase tracking-wider ${cfg.badgeClass}`}>
            {cfg.badgeText}
          </span>
          <div className="text-5xl mt-1">{cfg.icon}</div>
          <h1 className="text-2xl font-black text-[#1e3a5f] leading-tight mt-2">{cfg.headline}</h1>
          <p className="text-sm text-slate-500 leading-relaxed font-medium">{cfg.detail}</p>
        </div>

        {/* Numbers card (won only) */}
        {won && (
          <div
            className={`rounded-2xl border p-5 space-y-3 ${cfg.cardClass}`}
            style={{ animation: 'fadeSlideIn 0.5s ease 0.2s both' }}
          >
            <p className="text-xs text-slate-400 uppercase tracking-wider font-black">The Numbers</p>

            <div className="space-y-2.5 text-sm">
              <Row label="Winning price"  value={fmt(result.winningPrice)}          valueClass="text-[#1e3a5f] font-black" />
              <Row
                label="Appraised at"
                value={fmt(GAME_CONFIG.appraisedValue)}
                valueClass="text-slate-600 font-bold"
                sublabel="Hidden until now — what the lender uses to calculate your loan"
              />

              {hasGap && (
                <>
                  <div className="border-t border-slate-200 pt-2.5" />
                  <Row
                    label="Appraisal gap"
                    value={`+${fmt(result.appraisalGap)}`}
                    valueClass="text-red-600 font-black"
                    sublabel={
                      result.appraisalWaived
                        ? 'You waived coverage — this must come from your cash'
                        : 'Your contingency lets you renegotiate or exit'
                    }
                  />
                </>
              )}

              {hasGap && result.appraisalWaived && (
                <>
                  <Row label="Cash on hand"  value={fmt(GAME_CONFIG.playerCashOnHand)} valueClass="text-slate-600 font-bold" />
                  <Row label="Cash used (gap)" value={`−${fmt(result.appraisalGap)}`}    valueClass="text-red-500 font-bold" />
                  <div className="border-t border-slate-200 pt-2.5" />
                  <Row
                    label="Cash remaining"
                    value={fmt(result.cashRemaining)}
                    valueClass={result.cashRemaining >= 0 ? 'text-blue-600 font-black' : 'text-red-600 font-black'}
                    sublabel={
                      result.cashRemaining < 0
                        ? `You're ${fmt(Math.abs(result.cashRemaining))} short — the deal collapses`
                        : undefined
                    }
                  />
                </>
              )}
            </div>
          </div>
        )}

        {/* Teaching callout — cant-close */}
        {branch === 'cant-close' && (
          <div className="bg-red-50 border border-red-200 rounded-2xl p-4 text-sm text-red-700 leading-relaxed">
            <p className="font-black text-red-600 mb-1.5">Why this happens</p>
            Lenders only finance up to the appraised value ({fmt(GAME_CONFIG.appraisedValue)}). You bid{' '}
            {fmt(result.winningPrice)}, so the gap of {fmt(result.appraisalGap)} must come from cash.
            By waiving the contingency, you gave up your right to exit — but you don't have enough cash to close.
            <span className="block mt-2 font-black text-red-600">You won the bidding war. You lost the house.</span>
          </div>
        )}

        {/* Score */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4">
          <ScoreSummary
            score={result.score}
            label={scoreCfg.label}
            sublabel={scoreCfg.sublabel}
            color={cfg.color}
          />
        </div>

        {/* Play again */}
        <button
          onClick={onRestart}
          className="w-full py-4 bg-gradient-to-b from-blue-500 to-blue-700 hover:from-blue-400 hover:to-blue-600 active:scale-95 text-white font-black rounded-2xl transition-all duration-150 shadow-lg shadow-blue-200 hover:shadow-blue-300 hover:scale-[1.02] text-base tracking-wide cursor-pointer"
        >
          Play Again 🏡
        </button>

      </div>
    </div>
  );
}

function Row({
  label,
  value,
  valueClass,
  sublabel,
}: {
  label: string;
  value: string;
  valueClass: string;
  sublabel?: string;
}) {
  return (
    <div>
      <div className="flex justify-between items-baseline gap-4">
        <span className="text-slate-500 font-semibold">{label}</span>
        <span className={valueClass}>{value}</span>
      </div>
      {sublabel && <p className="text-xs text-slate-400 mt-0.5 font-medium">{sublabel}</p>}
    </div>
  );
}
