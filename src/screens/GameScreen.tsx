import { useEffect, useRef, useState } from 'react';
import type { GameResult } from '../types';
import { useGameEngine, INACTIVITY_LIMIT } from '../hooks/useGameEngine';
import { GAME_CONFIG } from '../config';

interface Props {
  onEnd: (result: GameResult) => void;
  onHome: () => void;
}

// NestNavigate brand tokens
const NN = {
  navy:          '#192141',
  blue600:       '#1C2F86',
  blue500:       '#2A65D0',
  blue400:       '#3D5FE0',
  blue200:       '#BDC9FF',
  blue100:       '#EEF3FF',
  pageBg:        '#F8FAFF',
  gold:          '#F5A623',
  goldDark:      '#A86A0E',
  goldSoft:      '#FFF8EC',
  green:         '#3CC47C',
  error:         '#E55A4B',
  textDark:      '#192141',
  textBody:      '#475569',
  textMuted:     '#94A3B8',
  border:        '#E2E8F0',
  shadowPrimary: '0 8px 20px rgba(42,101,208,0.28)',
  shadowSm:      '0 4px 12px rgba(25,33,65,0.08)',
} as const;

const fmt = (n: number) =>
  n.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });

const fontBody    = "'Onest', 'Roboto', system-ui, sans-serif";
const fontPlayful = "'Quicksand', 'Onest', sans-serif";

export default function GameScreen({ onEnd, onHome }: Props) {
  const engine   = useGameEngine(onEnd);
  const isEnding = engine.phase === 'ending';

  // ── Shake on any new rival raise ────────────────────────────────────────────
  const [shaking, setShaking] = useState(false);
  const prevHighRef = useRef(engine.highestRivalBid);

  useEffect(() => {
    if (engine.highestRivalBid > prevHighRef.current) {
      setShaking(true);
      setTimeout(() => setShaking(false), 420);
    }
    prevHighRef.current = engine.highestRivalBid;
  }, [engine.highestRivalBid]);

  // ── Leaderboard: sort by bid desc; dropped-out players sink ─────────────────
  const leaderboard = [
    {
      key: 'Buyer A', name: 'Buyer A',
      bid: engine.rivals[0]?.currentBid ?? GAME_CONFIG.listingPrice,
      out: engine.rivals[0]?.droppedOut ?? false,
      isPlayer: false,
    },
    {
      key: 'Buyer B', name: 'Buyer B',
      bid: engine.rivals[1]?.currentBid ?? GAME_CONFIG.listingPrice,
      out: engine.rivals[1]?.droppedOut ?? false,
      isPlayer: false,
    },
    { key: 'player', name: 'YOU', bid: engine.playerBid, out: false, isPlayer: true },
  ].sort((a, b) => {
    if (a.out !== b.out) return a.out ? 1 : -1;
    return b.bid - a.bid;
  });

  // The current leader (highest non-out entry)
  const leaderId = leaderboard.find(e => !e.out)?.key ?? '';

  const timerPct  = (engine.inactivityTimer / INACTIVITY_LIMIT) * 100;
  const isUrgent  = engine.started && engine.inactivityTimer <= 4;

  return (
    <div
      className="h-screen overflow-hidden flex flex-col select-none"
      style={{ fontFamily: fontBody, background: NN.pageBg }}
    >
      {/* ── Header ───────────────────────────────────────────────────────────── */}
      <header
        className="flex-shrink-0 flex items-center px-5 z-20"
        style={{ height: 52, background: 'white', borderBottom: `1px solid ${NN.border}`, boxShadow: NN.shadowSm, borderRadius: '0 0 16px 16px' }}
      >
        <button
          onClick={onHome}
          className="flex items-center gap-2 hover:opacity-75 transition-opacity duration-150 cursor-pointer"
          style={{ background: 'none', border: 'none', padding: 0 }}
        >
          <svg width="26" height="26" viewBox="0 0 32 32" fill="none">
            <ellipse cx="18" cy="13" rx="10" ry="8"  fill={NN.blue400} />
            <ellipse cx="10" cy="15" rx="6"  ry="5"  fill={NN.blue400} />
            <polygon points="4,14 0,18 8,16"          fill={NN.blue400} />
            <circle  cx="22" cy="11" r="1.5"          fill="white" />
            <ellipse cx="14" cy="23" rx="7"  ry="3"  fill={NN.gold} />
          </svg>
          <span className="font-extrabold text-base tracking-tight"
                style={{ fontFamily: fontPlayful, color: NN.navy, letterSpacing: '-0.02em' }}>
            Nest Navigate
          </span>
        </button>
        <span className="absolute left-1/2 -translate-x-1/2 font-bold text-sm tracking-wide"
              style={{ color: NN.textBody }}>
          The Offer
        </span>
      </header>

      {/* ── INACTIVITY COUNTDOWN BANNER ───────────────────────────────────────── */}
      <div
        className="flex-shrink-0 flex items-center gap-4 px-5 z-10 transition-colors duration-300"
        style={{
          height: 58,
          background: !engine.started
            ? NN.blue100
            : isUrgent ? '#FFF0EF' : NN.blue100,
          borderBottom: `1px solid ${isUrgent ? 'rgba(229,90,75,0.3)' : NN.blue200}`,
          borderRadius: '0 0 20px 20px',
          boxShadow: '0 4px 16px rgba(25,33,65,0.07)',
          margin: '0 12px',
        }}
      >
        {!engine.started ? (
          /* Pre-auction: waiting for first bid */
          <>
            <span style={{ fontSize: 22, lineHeight: 1 }}>🏠</span>
            <span className="font-bold animate-pulse" style={{ fontSize: 13, color: NN.blue500 }}>
              Auction starting — place your bid or wait for rivals…
            </span>
          </>
        ) : (
          /* Auction live: show inactivity countdown */
          <>
            <div className="flex items-end gap-1 flex-shrink-0">
              <span style={{ fontSize: 22, lineHeight: 1 }}>🔨</span>
              <span
                className={isUrgent ? 'animate-pulse' : ''}
                style={{
                  fontFamily: fontPlayful, fontSize: 42, fontWeight: 800, lineHeight: 1,
                  color: isUrgent ? NN.error : NN.navy,
                }}
              >
                {engine.inactivityTimer}
              </span>
              <span className="font-bold mb-1" style={{ fontSize: 17, color: isUrgent ? NN.error : NN.textMuted }}>
                s
              </span>
            </div>

            <span className="font-bold uppercase tracking-widest flex-shrink-0"
                  style={{ fontSize: 9, color: isUrgent ? NN.error : NN.textMuted }}>
              {isUrgent ? '⚡ Going once…' : 'to SOLD'}
            </span>

            <div className="flex-1 rounded-full overflow-hidden"
                 style={{ height: 10, background: isUrgent ? 'rgba(229,90,75,0.15)' : NN.blue200 }}>
              <div
                className="h-full rounded-full transition-all duration-1000 ease-linear"
                style={{
                  width: `${timerPct}%`,
                  background: isUrgent
                    ? `linear-gradient(90deg, ${NN.error}, #DC2626)`
                    : `linear-gradient(90deg, ${NN.blue400}, ${NN.blue600})`,
                }}
              />
            </div>
          </>
        )}
      </div>

      {/* ── MAIN ROW ──────────────────────────────────────────────────────────── */}
      <div className="flex-1 flex overflow-hidden" style={{ padding: '0 10px', gap: 0 }}>

        {/* ── LEFT: LIVE OFFERS ──────────────────────────────────────────────── */}
        <div className="flex-shrink-0 flex flex-col overflow-hidden"
             style={{ width: 208, background: 'white', border: `1px solid ${NN.border}`, borderRadius: 24, boxShadow: '0 4px 24px rgba(25,33,65,0.09)', margin: '10px 0', overflow: 'hidden' }}>
          <div className="flex-shrink-0 flex items-center gap-2 px-4 py-3"
               style={{ borderBottom: `1px solid ${NN.border}` }}>
            <div className="w-2 h-2 rounded-full"
                 style={{ background: NN.green, boxShadow: `0 0 6px ${NN.green}88` }} />
            <span className="font-bold uppercase tracking-widest" style={{ fontSize: 10, color: NN.textMuted }}>
              Live Offers
            </span>
          </div>

          {/* Animated leaderboard — fixed DOM order, animated top position */}
          <AnimatedLeaderboard
            leaderboard={leaderboard}
            leaderId={leaderId}
            appraisalWaived={engine.appraisalWaived}
          />

          {/* Status strip */}
          <div className="flex-shrink-0 px-3 py-3" style={{ borderTop: `1px solid ${NN.border}` }}>
            <div className="w-full py-2 text-center font-bold"
                 style={{
                   fontSize: 11, borderRadius: 999,
                   background: engine.activeRivalCount === 0 || engine.isLeading
                     ? NN.blue100 : 'rgba(229,90,75,0.07)',
                   color: engine.activeRivalCount === 0 || engine.isLeading ? NN.blue500 : NN.error,
                   border: `1.5px solid ${engine.activeRivalCount === 0 || engine.isLeading ? NN.blue200 : 'rgba(229,90,75,0.22)'}`,
                 }}>
              {engine.activeRivalCount === 0 ? '🏆 You won the bid!'
                : engine.isLeading ? "👑 You're leading" : "⚠ You're behind"}
            </div>
          </div>
        </div>

        {/* ── CENTER: HOUSE IMAGE + CONTROL PANEL ───────────────────────────── */}
        <div className={`flex-1 flex flex-col overflow-hidden ${shaking ? 'animate-game-shake' : ''}`}
             style={{ margin: '10px 8px', borderRadius: 28, overflow: 'hidden', border: `1px solid ${NN.border}`, boxShadow: '0 4px 32px rgba(25,33,65,0.1)' }}>

          {/* House image */}
          <div
            className="flex-1"
            style={{
              backgroundImage:    'url(/house-bg.png)',
              backgroundSize:     'contain',
              backgroundRepeat:   'no-repeat',
              backgroundPosition: 'center center',
              backgroundColor:    '#87CEEB',
            }}
          />

          {/* Control panel */}
          <div
            className="flex-shrink-0 flex flex-col"
            style={{ background: 'white', borderTop: `1px solid ${NN.border}`, padding: '14px 20px 14px', boxShadow: '0 -6px 28px rgba(25,33,65,0.09)', borderRadius: '28px 28px 0 0' }}
          >
            {/* Offer row */}
            <div className="flex items-end gap-3 mb-3">
              <div className="flex flex-col leading-none">
                <span className="font-bold uppercase tracking-widest mb-1"
                      style={{ fontSize: 9, color: NN.textMuted }}>
                  Your Offer
                </span>
                <span key={engine.playerBid} className="font-extrabold animate-bid-pop"
                      style={{ fontFamily: fontPlayful, fontSize: 28, color: NN.navy }}>
                  {fmt(engine.playerBid)}
                </span>
              </div>

              {engine.activeRivalCount > 0 && (
                <>
                  <div className="mb-1.5 w-1 h-1 rounded-full flex-shrink-0" style={{ background: NN.border }} />
                  <div className="flex flex-col leading-none mb-1">
                    <span className="font-bold uppercase tracking-widest mb-1"
                          style={{ fontSize: 9, color: NN.textMuted }}>
                      Top Rival
                    </span>
                    <span className="font-bold tabular-nums"
                          style={{ fontFamily: fontPlayful, fontSize: 18, color: NN.textBody }}>
                      {fmt(engine.highestRivalBid)}
                    </span>
                  </div>
                </>
              )}
            </div>

            {/* Action buttons — 2 columns (no HOLD) */}
            <div className="grid grid-cols-2 gap-2 mb-2">
              <button
                onClick={engine.handleRaise}
                disabled={isEnding || !engine.canRaise}
                className="py-3 font-extrabold text-sm text-white transition-all duration-150 cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed active:scale-95"
                style={{
                  fontFamily: fontPlayful, borderRadius: 40,
                  background: `linear-gradient(135deg, ${NN.blue400}, ${NN.blue600})`,
                  boxShadow: engine.canRaise ? NN.shadowPrimary : 'none',
                  border: 'none',
                }}
                title={!engine.canRaise
                  ? engine.playerBid > engine.highestRivalBid
                    ? "You're the highest bidder — wait for a rival to respond"
                    : `At pre-approval ceiling (${fmt(GAME_CONFIG.playerPreApprovalCeiling)})`
                  : undefined}
              >
                🚀 RAISE
                <br />
                <span style={{ fontSize: 11, opacity: 0.85, fontWeight: 600 }}>
                  +{fmt(GAME_CONFIG.raiseIncrement)}
                </span>
              </button>

              <button
                onClick={engine.handleWalk}
                disabled={isEnding}
                className="py-3 font-extrabold text-sm transition-all duration-150 cursor-pointer disabled:opacity-30 active:scale-95"
                style={{
                  fontFamily: fontPlayful, borderRadius: 40,
                  background: '#FFF0EF', border: `1.5px solid rgba(229,90,75,0.35)`,
                  color: NN.error, boxShadow: 'none',
                }}
              >
                🚶 WALK AWAY
              </button>
            </div>

            {/* Waive toggle — visually equal to Raise / Walk Away */}
            <div style={{ borderTop: `1px solid ${NN.border}`, paddingTop: 10, marginTop: 2 }}>
              <span className="font-bold uppercase tracking-widest block mb-2"
                    style={{ fontSize: 9, color: NN.textMuted, textAlign: 'center' }}>
                Appraisal Gap Coverage
              </span>
              <button
                onClick={engine.handleWaiveToggle}
                disabled={isEnding}
                className="w-full py-3 font-extrabold transition-all duration-200 cursor-pointer disabled:opacity-40 active:scale-95"
                style={{
                  fontFamily: fontPlayful, fontSize: 13, borderRadius: 40,
                  ...(engine.appraisalWaived ? {
                    background: 'rgba(229,90,75,0.09)',
                    border: `2px solid rgba(229,90,75,0.45)`,
                    color: NN.error,
                    boxShadow: '0 0 0 3px rgba(229,90,75,0.1)',
                  } : {
                    background: 'rgba(60,196,124,0.1)',
                    border: `2px solid rgba(60,196,124,0.55)`,
                    color: '#166534',
                    boxShadow: '0 0 0 3px rgba(60,196,124,0.08)',
                  }),
                }}
              >
                {engine.appraisalWaived ? '⚠️  WAIVED' : '🛡  PROTECTED'}
                <br />
                <span style={{ fontSize: 10, fontWeight: 600, opacity: 0.75 }}>
                  {engine.appraisalWaived ? 'tap to reinstate protection' : 'tap to waive & compete harder'}
                </span>
              </button>
            </div>

            {isEnding && (
              <p className="text-center font-semibold mt-2 animate-pulse"
                 style={{ fontSize: 11, color: NN.textMuted }}>
                Resolving outcome…
              </p>
            )}
          </div>
        </div>

        {/* ── RIGHT: BID HISTORY ──────────────────────────────────────────────── */}
        <div className="flex-shrink-0 flex flex-col overflow-hidden"
             style={{ width: 208, background: 'white', border: `1px solid ${NN.border}`, borderRadius: 24, boxShadow: '0 4px 24px rgba(25,33,65,0.09)', margin: '10px 0', overflow: 'hidden' }}>
          <div className="flex-shrink-0 flex items-center gap-2 px-4 py-3"
               style={{ borderBottom: `1px solid ${NN.border}` }}>
            <div className="w-2 h-2 rounded-full animate-pulse flex-shrink-0"
                 style={{ background: NN.blue400, boxShadow: `0 0 6px ${NN.blue400}88` }} />
            <span className="font-bold uppercase tracking-widest" style={{ fontSize: 10, color: NN.textMuted }}>
              Bid History
            </span>
          </div>

          <div className="flex-1 overflow-y-auto flex flex-col gap-1.5 p-3">
            {engine.feed.length === 0 ? (
              <p className="text-center mt-6 font-semibold" style={{ fontSize: 11, color: NN.textMuted }}>
                No bids yet
              </p>
            ) : (
              [...engine.feed].reverse().map(item => (
                <div key={item.id} className="px-3 py-2 font-semibold leading-tight"
                     style={{ fontSize: 10, borderRadius: 14, ...feedItemStyle(item.type) }}>
                  {item.text}
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Animated leaderboard
// ---------------------------------------------------------------------------

const CARD_H  = 82;   // px — card height
const CARD_G  = 8;    // px — gap between cards
const SLOT    = CARD_H + CARD_G;
const L_PAD   = 12;   // px — side/top padding inside the container

// Fixed DOM order — keys never reorder in the DOM; only `top` transitions.
const DOM_ORDER = ['Buyer A', 'Buyer B', 'player'];

interface LBEntry {
  key: string; name: string; bid: number; out: boolean; isPlayer: boolean;
}

function AnimatedLeaderboard({
  leaderboard, leaderId, appraisalWaived,
}: {
  leaderboard: LBEntry[];
  leaderId: string;
  appraisalWaived: boolean;
}) {
  // Map key → current visual rank (0 = top)
  const rankOf: Record<string, number> = {};
  leaderboard.forEach((e, i) => { rankOf[e.key] = i; });

  // Map key → entry data
  const dataOf: Record<string, LBEntry> = {};
  leaderboard.forEach(e => { dataOf[e.key] = e; });

  const containerH = DOM_ORDER.length * CARD_H + (DOM_ORDER.length - 1) * CARD_G + L_PAD * 2;

  return (
    <div style={{ position: 'relative', height: containerH, flexShrink: 0 }}>
      {DOM_ORDER.map(key => {
        const entry = dataOf[key];
        if (!entry) return null;

        const rank     = rankOf[key] ?? 0;
        const isLeader = key === leaderId && !entry.out;
        const isYou    = entry.isPlayer;

        return (
          <div
            key={key}
            style={{
              position:   'absolute',
              left:        L_PAD,
              right:       L_PAD,
              top:         L_PAD + rank * SLOT,
              height:      CARD_H,
              // Springy animation when rank changes
              transition:  'top 0.5s cubic-bezier(0.34, 1.56, 0.64, 1), opacity 0.3s ease, border-color 0.3s ease, background 0.3s ease',
              borderRadius: 22,
              padding:     '10px 12px',
              boxSizing:   'border-box',
              display:     'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              gap:          4,
              background: entry.out
                ? '#F8F9FB'
                : isLeader ? (isYou ? NN.goldSoft : NN.blue100)
                : isYou   ? 'rgba(245,166,35,0.05)' : 'white',
              border: `1.5px solid ${
                entry.out ? NN.border
                : isLeader ? (isYou ? NN.gold : NN.blue400)
                : NN.border
              }`,
              boxShadow: isLeader && !entry.out ? NN.shadowSm : 'none',
              opacity: entry.out ? 0.5 : 1,
            }}
          >
            {/* Name row */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              {isLeader ? (
                <span className="animate-bounce" style={{ fontSize: 14, lineHeight: 1, flexShrink: 0 }}>👑</span>
              ) : (
                <span style={{
                  width: 16, height: 16, borderRadius: '50%',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 9, fontWeight: 800, flexShrink: 0,
                  background: entry.out ? NN.border : isYou ? NN.goldSoft : NN.blue100,
                  color: entry.out ? NN.textMuted : isYou ? NN.goldDark : NN.blue500,
                }}>
                  {rank + 1}
                </span>
              )}

              <span style={{
                fontSize: 12, fontFamily: fontPlayful, fontWeight: 700,
                flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                color: entry.out ? NN.textMuted : isYou ? NN.goldDark : NN.textDark,
                textDecoration: entry.out ? 'line-through' : 'none',
              }}>
                {entry.name}
              </span>

              {entry.out && (
                <span style={{
                  fontSize: 8, fontWeight: 700, flexShrink: 0,
                  borderRadius: 999, padding: '2px 6px',
                  background: '#FFF0EF', color: NN.error,
                  border: '1px solid rgba(229,90,75,0.28)',
                }}>OUT</span>
              )}

              {isYou && !entry.out && (
                <span style={{
                  fontSize: 8, fontWeight: 700, flexShrink: 0,
                  borderRadius: 999, padding: '2px 6px',
                  background: NN.goldSoft, color: NN.goldDark,
                  border: '1px solid rgba(245,166,35,0.35)',
                }}>YOU</span>
              )}
            </div>

            {/* Bid */}
            <span style={{
              fontSize: 15, fontFamily: fontPlayful, fontWeight: 800,
              color: entry.out ? NN.textMuted
                : isLeader ? (isYou ? NN.goldDark : NN.blue500)
                : NN.textDark,
              textDecoration: entry.out ? 'line-through' : 'none',
            }}>
              {entry.bid.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 })}
            </span>

            {isYou && appraisalWaived && !entry.out && (
              <span style={{
                fontSize: 9, fontWeight: 600, borderRadius: 6, padding: '1px 6px',
                background: 'rgba(245,200,66,0.15)', color: '#92400E',
              }}>⚠ Gap waived</span>
            )}
          </div>
        );
      })}
    </div>
  );
}

function feedItemStyle(type: string): React.CSSProperties {
  switch (type) {
    case 'rival-raise':   return { background: '#FFF0EF', color: '#C0392B',  border: '1px solid rgba(229,90,75,0.22)' };
    case 'rival-dropout': return { background: '#F8F9FB', color: '#94A3B8',  border: '1px solid #E2E8F0' };
    case 'player-raise':  return { background: '#EEF3FF', color: '#2A65D0',  border: '1px solid rgba(61,95,224,0.22)' };
    case 'player-walk':   return { background: '#FFF8EC', color: '#A86A0E',  border: '1px solid rgba(245,166,35,0.28)' };
    case 'system':        return { background: '#FFF8EC', color: '#92400E',  border: '1px solid rgba(245,200,66,0.32)' };
    default:              return { background: '#F8F9FB', color: '#94A3B8',  border: '1px solid #E2E8F0' };
  }
}
