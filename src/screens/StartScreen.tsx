import { GAME_CONFIG } from '../config';
import { INACTIVITY_LIMIT } from '../hooks/useGameEngine';

const fmt = (n: number) =>
  n.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });

const NN = {
  navy:     '#0F1F45',
  blue600:  '#1C2F86',
  blue500:  '#2A65D0',
  blue400:  '#3D5FE0',
  blue200:  '#BDC9FF',
  blue100:  '#EEF3FF',
  pageBg:   '#F8FAFF',
  gold:     '#F5A623',
  goldDark: '#A86A0E',
  goldSoft: '#FFF8EC',
  green:    '#22C55E',
  greenSoft:'#F0FDF4',
  error:    '#E55A4B',
  border:   '#E2E8F0',
  textBody: '#475569',
  textMuted:'#94A3B8',
} as const;

const fontDisplay = "'Quicksand', 'Onest', sans-serif";
const fontBody    = "'Onest', 'Roboto', system-ui, sans-serif";

interface Props { onStart: () => void; }

// ── Step colors matching the reference site ───────────────────────────────────
const STEP_COLORS = [
  { bg: '#EEF3FF', icon: NN.blue400 },   // blue
  { bg: '#FFF8EC', icon: '#D97706' },    // amber
  { bg: '#F0FDF4', icon: '#16A34A' },    // green
  { bg: '#F5F0FF', icon: '#7C3AED' },    // purple
];

export default function StartScreen({ onStart }: Props) {
  return (
    <div style={{ minHeight: '100vh', background: NN.pageBg, fontFamily: fontBody, color: NN.navy }}>

      {/* ── Sticky Nav ──────────────────────────────────────────────────────── */}
      <header style={{
        position: 'sticky', top: 0, zIndex: 50,
        display: 'flex', alignItems: 'center',
        padding: '0 40px', height: 64,
        background: 'rgba(255,255,255,0.96)', backdropFilter: 'blur(12px)',
        borderBottom: `1px solid ${NN.border}`,
        boxShadow: '0 1px 12px rgba(15,31,69,0.06)',
      }}>
        {/* Logo */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
            <ellipse cx="18" cy="13" rx="10" ry="8" fill={NN.blue400} />
            <ellipse cx="10" cy="15" rx="6"  ry="5" fill={NN.blue400} />
            <polygon points="4,14 0,18 8,16"         fill={NN.blue400} />
            <circle  cx="22" cy="11" r="1.5"         fill="white" />
            <ellipse cx="14" cy="23" rx="7"  ry="3"  fill={NN.gold} />
          </svg>
          <span style={{ fontFamily: fontDisplay, fontWeight: 800, fontSize: 18, color: NN.navy, letterSpacing: '-0.02em' }}>
            NestNavigate
          </span>
        </div>

        {/* Nav links */}
        <nav style={{ display: 'flex', alignItems: 'center', gap: 32, marginLeft: 48 }}>
          {['How It Works', 'Key Concepts', 'Scoring'].map(label => (
            <a key={label} href={`#${label.toLowerCase().replace(/ /g, '-')}`}
               style={{ fontSize: 14, fontWeight: 600, color: NN.textBody, textDecoration: 'none' }}
               onMouseEnter={e => (e.target as HTMLAnchorElement).style.color = NN.blue500}
               onMouseLeave={e => (e.target as HTMLAnchorElement).style.color = NN.textBody}>
              {label}
            </a>
          ))}
        </nav>

        {/* CTA */}
        <button
          onClick={onStart}
          style={{
            marginLeft: 'auto', fontFamily: fontDisplay, fontWeight: 700,
            fontSize: 14, color: 'white', cursor: 'pointer', border: 'none',
            background: NN.blue500, borderRadius: 999,
            padding: '10px 24px', boxShadow: '0 4px 14px rgba(42,101,208,0.3)',
            transition: 'background 0.15s',
          }}
          onMouseEnter={e => ((e.target as HTMLButtonElement).style.background = NN.blue600)}
          onMouseLeave={e => ((e.target as HTMLButtonElement).style.background = NN.blue500)}
        >
          Get Started
        </button>
      </header>

      {/* ── Hero ────────────────────────────────────────────────────────────── */}
      <section style={{
        textAlign: 'center',
        padding: '88px 24px 80px',
        background: 'linear-gradient(180deg, #EEF3FF 0%, #F8FAFF 100%)',
        borderBottom: `1px solid ${NN.border}`,
      }}>
        <span style={{
          display: 'inline-block',
          fontSize: 11, fontWeight: 700, letterSpacing: '0.1em',
          textTransform: 'uppercase', color: NN.blue500,
          marginBottom: 20,
        }}>
          Real Estate Bidding War Simulator
        </span>

        <h1 style={{
          fontFamily: fontDisplay, fontSize: 60, fontWeight: 900,
          color: NN.navy, letterSpacing: '-0.03em', lineHeight: 1.08,
          marginBottom: 20, maxWidth: 640, margin: '0 auto 20px',
        }}>
          Win the bid.<br />Can you close it?
        </h1>

        <p style={{
          fontSize: 18, color: NN.textBody, lineHeight: 1.7,
          maxWidth: 500, margin: '0 auto 36px', fontWeight: 400,
        }}>
          Step into a real estate bidding war. Outbid two rival buyers —
          then face the moment every first-time buyer dreads: the appraisal reveal.
        </p>

        <button
          onClick={onStart}
          style={{
            fontFamily: fontDisplay, fontSize: 17, fontWeight: 800,
            color: 'white', cursor: 'pointer', border: 'none',
            background: NN.blue500, borderRadius: 999,
            padding: '18px 52px',
            boxShadow: '0 8px 28px rgba(42,101,208,0.32)',
            transition: 'transform 0.15s, box-shadow 0.15s',
          }}
          onMouseEnter={e => { const b = e.target as HTMLButtonElement; b.style.transform = 'scale(1.04)'; b.style.boxShadow = '0 12px 36px rgba(42,101,208,0.42)'; }}
          onMouseLeave={e => { const b = e.target as HTMLButtonElement; b.style.transform = 'scale(1)'; b.style.boxShadow = '0 8px 28px rgba(42,101,208,0.32)'; }}
        >
          Enter the Bidding War 🏡
        </button>

        <p style={{ marginTop: 14, fontSize: 12, color: NN.textMuted }}>
          {GAME_CONFIG.rivals.length} rival buyers · {INACTIVITY_LIMIT}s inactivity timer · free to play
        </p>
      </section>

      {/* ── Your Situation ──────────────────────────────────────────────────── */}
      <section style={{ padding: '72px 40px', background: 'white', borderBottom: `1px solid ${NN.border}` }}>
        <div style={{ maxWidth: 960, margin: '0 auto' }}>
          <SectionLabel text="Your Situation" />
          <SectionHeading>Know your numbers before you bid</SectionHeading>
          <p style={{ textAlign: 'center', fontSize: 15, color: NN.textBody, maxWidth: 520, margin: '0 auto 48px', lineHeight: 1.7 }}>
            These are your financial constraints going into the auction. Every decision you make must stay within these limits.
          </p>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16 }}>
            {[
              { label: 'Listing Price',          value: fmt(GAME_CONFIG.listingPrice),           sub: 'What the seller is asking',                             color: NN.navy,    bg: NN.pageBg,   border: NN.border },
              { label: 'Pre-Approval Ceiling',   value: fmt(GAME_CONFIG.playerPreApprovalCeiling), sub: "Max your lender will finance — you can't bid above this", color: NN.blue500, bg: NN.blue100,  border: NN.blue200 },
              { label: 'Cash On Hand',            value: fmt(GAME_CONFIG.playerCashOnHand),       sub: 'Must cover any appraisal gap if you waive coverage',    color: '#D97706',  bg: '#FFF8EC',   border: '#FDE68A' },
              { label: 'Inactivity Timer',        value: `${INACTIVITY_LIMIT}s`,                  sub: 'No new bid in this window → auction closes',            color: '#16A34A',  bg: '#F0FDF4',   border: '#BBF7D0' },
            ].map(card => (
              <div key={card.label} style={{
                background: card.bg, borderRadius: 20, padding: '24px 22px',
                border: `1.5px solid ${card.border}`,
              }}>
                <p style={{ fontSize: 11, fontWeight: 700, color: NN.textMuted, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 10 }}>
                  {card.label}
                </p>
                <p style={{ fontFamily: fontDisplay, fontWeight: 800, fontSize: 24, color: card.color, marginBottom: 8 }}>
                  {card.value}
                </p>
                <p style={{ fontSize: 12, color: NN.textMuted, lineHeight: 1.5 }}>{card.sub}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── How It Works ────────────────────────────────────────────────────── */}
      <section id="how-it-works" style={{ padding: '80px 40px', background: NN.pageBg, borderBottom: `1px solid ${NN.border}` }}>
        <div style={{ maxWidth: 960, margin: '0 auto' }}>
          <SectionLabel text="How It Works" />
          <SectionHeading>A smarter way to learn the appraisal gap</SectionHeading>
          <p style={{ textAlign: 'center', fontSize: 15, color: NN.textBody, maxWidth: 480, margin: '0 auto 64px', lineHeight: 1.7 }}>
            Four stages. Real pressure. One lesson that most first-time buyers learn the hard way.
          </p>

          {/* 4-step row with dashed connectors */}
          <div style={{ display: 'flex', alignItems: 'flex-start' }}>
            {[
              {
                icon: <PinIcon color={STEP_COLORS[0].icon} />,
                title: 'Rivals open bidding',
                body: `Buyer A and Buyer B start placing escalating bids automatically. A ${INACTIVITY_LIMIT}s inactivity timer resets on every new bid.`,
              },
              {
                icon: <SlidersIcon color={STEP_COLORS[1].icon} />,
                title: 'Choose your action',
                body: 'Raise $5k above the current top bid, walk away, or toggle your appraisal gap coverage. Each choice has a consequence.',
              },
              {
                icon: <CheckIcon color={STEP_COLORS[2].icon} />,
                title: 'Outlast the rivals',
                body: 'Rivals fold probabilistically — based on aggressiveness, not just price. Win the auction by being last bidder standing.',
              },
              {
                icon: <SearchIcon color={STEP_COLORS[3].icon} />,
                title: 'Face the appraisal',
                body: 'The hidden appraised value is revealed. If you bid above it and waived coverage, you must cover the gap in cash.',
              },
            ].map((step, i) => (
              <div key={i} style={{ display: 'flex', flex: 1, alignItems: 'flex-start' }}>
                {/* Step content */}
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
                  {/* Circle */}
                  <div style={{
                    width: 72, height: 72, borderRadius: '50%',
                    background: STEP_COLORS[i].bg,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    marginBottom: 20,
                    boxShadow: `0 4px 16px ${STEP_COLORS[i].icon}22`,
                  }}>
                    {step.icon}
                  </div>
                  <p style={{ fontFamily: fontDisplay, fontWeight: 800, fontSize: 15, color: NN.navy, marginBottom: 8 }}>
                    {i + 1}. {step.title}
                  </p>
                  <p style={{ fontSize: 13, color: NN.textBody, lineHeight: 1.65, maxWidth: 190 }}>
                    {step.body}
                  </p>
                </div>

                {/* Dashed connector */}
                {i < 3 && (
                  <div style={{
                    width: 64, flexShrink: 0,
                    borderTop: '2px dashed #CBD5E1',
                    marginTop: 36,
                  }} />
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Your Actions ────────────────────────────────────────────────────── */}
      <section style={{ padding: '80px 40px', background: 'white', borderBottom: `1px solid ${NN.border}` }}>
        <div style={{ maxWidth: 960, margin: '0 auto' }}>
          <SectionLabel text="Your Actions" />
          <SectionHeading>What you can do each round</SectionHeading>
          <p style={{ textAlign: 'center', fontSize: 15, color: NN.textBody, maxWidth: 480, margin: '0 auto 48px', lineHeight: 1.7 }}>
            You have three levers. Use them wisely — or live with the consequences at closing.
          </p>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 16 }}>
            {[
              {
                icon: '🚀', title: 'Raise', badge: `+${fmt(GAME_CONFIG.raiseIncrement)} above top bid`,
                body: `Jumps your offer to the current highest bid + $5,000. Only available when a rival is at or above your price. Hard cap at your pre-approval ceiling of ${fmt(GAME_CONFIG.playerPreApprovalCeiling)}.`,
                color: NN.blue500, bg: NN.blue100, border: NN.blue200,
              },
              {
                icon: '🚶', title: 'Walk Away', badge: 'Exit the auction',
                body: 'Sometimes the smartest move. Walking preserves your cash and keeps your options open. The game frames it as "keeping your powder dry" — a legitimate outcome.',
                color: NN.error, bg: '#FFF0EF', border: 'rgba(229,90,75,0.3)',
              },
              {
                icon: '🛡', title: 'Gap Coverage: On', badge: 'Default — you\'re protected',
                body: 'Your offer includes an appraisal contingency. If the home appraises below your bid, you can renegotiate or exit the deal without penalty.',
                color: '#16A34A', bg: '#F0FDF4', border: '#BBF7D0',
              },
              {
                icon: '⚠️', title: 'Waive Gap Coverage', badge: 'Risky — makes offer stronger',
                body: 'Sellers love offers with no contingency — it signals commitment. But if the home appraises low, you\'re on the hook to cover the gap from your own cash.',
                color: '#D97706', bg: '#FFF8EC', border: '#FDE68A',
              },
            ].map(card => (
              <div key={card.title} style={{
                background: card.bg, borderRadius: 20, padding: '24px 24px',
                border: `1.5px solid ${card.border}`,
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
                  <span style={{ fontSize: 24 }}>{card.icon}</span>
                  <div>
                    <p style={{ fontFamily: fontDisplay, fontWeight: 800, fontSize: 15, color: card.color }}>{card.title}</p>
                    <p style={{ fontSize: 11, fontWeight: 600, color: NN.textMuted, marginTop: 1 }}>{card.badge}</p>
                  </div>
                </div>
                <p style={{ fontSize: 13, color: NN.textBody, lineHeight: 1.65 }}>{card.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Key Concepts ────────────────────────────────────────────────────── */}
      <section id="key-concepts" style={{ padding: '80px 40px', background: NN.pageBg, borderBottom: `1px solid ${NN.border}` }}>
        <div style={{ maxWidth: 960, margin: '0 auto' }}>
          <SectionLabel text="Key Concepts" />
          <SectionHeading>What first-time buyers need to understand</SectionHeading>
          <p style={{ textAlign: 'center', fontSize: 15, color: NN.textBody, maxWidth: 520, margin: '0 auto 48px', lineHeight: 1.7 }}>
            The game teaches one core lesson. These are the building blocks behind it.
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {[
              {
                icon: '🏦', term: 'Appraised Value',
                body: 'An independent appraiser hired by your lender estimates what the home is actually worth — based on comparable sales in the area, not what you bid. The appraised value in this game is hidden until the auction closes. It may land above or below your winning bid.',
                highlight: 'Lenders only finance up to the appraised value — not your winning bid.',
                hColor: NN.blue500, hBg: NN.blue100,
              },
              {
                icon: '📉', term: 'The Appraisal Gap',
                body: `If you win at $440,000 but the home appraises at $410,000, the $30,000 difference is the appraisal gap. Your lender won't cover it — that money has to come from you. In this game your cash on hand is ${fmt(GAME_CONFIG.playerCashOnHand)}. That's your entire buffer.`,
                highlight: 'Gap = Winning Bid − Appraised Value. You pay this from cash on hand.',
                hColor: NN.error, hBg: '#FFF0EF',
              },
              {
                icon: '🛡️', term: 'Appraisal Gap Coverage (Contingency)',
                body: 'A clause in your offer that lets you renegotiate or back out if the home appraises below your bid. It\'s a safety net — but sellers in competitive markets prefer offers without it, since contingencies create uncertainty and can delay the deal for weeks.',
                highlight: 'Waiving contingency = stronger offer for the seller. Waiving = no safety net for you. That tension is the game.',
                hColor: '#D97706', hBg: '#FFF8EC',
              },
            ].map(c => (
              <div key={c.term} style={{
                display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 32,
                background: 'white', borderRadius: 24, padding: '32px 36px',
                border: `1.5px solid ${NN.border}`,
                alignItems: 'center',
              }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
                    <span style={{ fontSize: 24 }}>{c.icon}</span>
                    <h3 style={{ fontFamily: fontDisplay, fontWeight: 800, fontSize: 17, color: NN.navy }}>{c.term}</h3>
                  </div>
                  <p style={{ fontSize: 14, color: NN.textBody, lineHeight: 1.75 }}>{c.body}</p>
                </div>
                <div style={{
                  background: c.hBg,
                  borderLeft: `4px solid ${c.hColor}`,
                  borderRadius: '0 16px 16px 0',
                  padding: '20px 24px',
                }}>
                  <p style={{ fontSize: 15, fontWeight: 700, color: c.hColor, lineHeight: 1.6 }}>{c.highlight}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Scoring ─────────────────────────────────────────────────────────── */}
      <section id="scoring" style={{ padding: '80px 40px', background: 'white', borderBottom: `1px solid ${NN.border}` }}>
        <div style={{ maxWidth: 960, margin: '0 auto' }}>
          <SectionLabel text="How You're Scored" />
          <SectionHeading>Discipline beats aggression</SectionHeading>
          <p style={{ textAlign: 'center', fontSize: 15, color: NN.textBody, maxWidth: 480, margin: '0 auto 48px', lineHeight: 1.7 }}>
            The score rewards financial discipline — not just winning. Walking away can outscore a reckless close.
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, maxWidth: 680, margin: '0 auto' }}>
            {[
              { score: 100, emoji: '⭐⭐⭐', label: 'Won at or below appraised value',        sub: 'No gap — lender covers everything, cash intact',         scoreColor: NN.blue500, scoreBg: NN.blue100, scoreBorder: NN.blue200 },
              { score: 75,  emoji: '⭐⭐',   label: 'Won above appraised, kept contingency', sub: 'Protected — renegotiate or exit cleanly',                scoreColor: '#7C3AED',  scoreBg: '#F5F0FF',  scoreBorder: '#DDD6FE' },
              { score: 60,  emoji: '🏳️',   label: 'Walked away',                           sub: 'Kept your powder dry — valid and sometimes the smartest play', scoreColor: '#16A34A', scoreBg: '#F0FDF4', scoreBorder: '#BBF7D0' },
              { score: 50,  emoji: '⭐',    label: 'Won above appraised, waived, covered gap', sub: 'Closed it — but your cash cushion is gone',            scoreColor: '#D97706',  scoreBg: '#FFF8EC',  scoreBorder: '#FDE68A' },
              { score: 10,  emoji: '❌',    label: "Won but cash can't cover the gap",      sub: "Deal falls apart at closing — the core teaching moment",  scoreColor: NN.error,   scoreBg: '#FFF0EF',  scoreBorder: 'rgba(229,90,75,0.3)' },
            ].map(row => (
              <div key={row.label} style={{
                display: 'flex', alignItems: 'center', gap: 16,
                background: NN.pageBg, border: `1.5px solid ${NN.border}`,
                borderRadius: 16, padding: '16px 20px',
              }}>
                <span style={{ fontSize: 22, flexShrink: 0, width: 72, textAlign: 'center' }}>{row.emoji}</span>
                <div style={{ flex: 1 }}>
                  <p style={{ fontWeight: 700, fontSize: 14, color: NN.navy }}>{row.label}</p>
                  <p style={{ fontSize: 12, color: NN.textMuted, marginTop: 2 }}>{row.sub}</p>
                </div>
                <span style={{
                  flexShrink: 0, fontSize: 13, fontWeight: 800,
                  color: row.scoreColor, background: row.scoreBg,
                  border: `1.5px solid ${row.scoreBorder}`,
                  borderRadius: 999, padding: '4px 14px',
                }}>
                  {row.score} pts
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Bottom CTA ──────────────────────────────────────────────────────── */}
      <section style={{
        padding: '88px 40px',
        background: `linear-gradient(135deg, ${NN.blue600} 0%, ${NN.blue400} 100%)`,
        textAlign: 'center',
      }}>
        <h2 style={{
          fontFamily: fontDisplay, fontWeight: 900, fontSize: 42,
          color: 'white', letterSpacing: '-0.02em', marginBottom: 16,
        }}>
          Ready to test your instincts?
        </h2>
        <p style={{ fontSize: 16, color: 'rgba(255,255,255,0.8)', marginBottom: 36, lineHeight: 1.6 }}>
          Most first-time buyers only learn the appraisal gap after it costs them.<br />
          Learn it here — before it matters.
        </p>
        <button
          onClick={onStart}
          style={{
            fontFamily: fontDisplay, fontSize: 18, fontWeight: 800,
            color: NN.blue600, cursor: 'pointer', border: 'none',
            background: 'white', borderRadius: 999,
            padding: '18px 56px',
            boxShadow: '0 8px 32px rgba(0,0,0,0.15)',
            transition: 'transform 0.15s, box-shadow 0.15s',
          }}
          onMouseEnter={e => { const b = e.target as HTMLButtonElement; b.style.transform = 'scale(1.04)'; }}
          onMouseLeave={e => { const b = e.target as HTMLButtonElement; b.style.transform = 'scale(1)'; }}
        >
          Enter the Bidding War 🏡
        </button>
        <p style={{ marginTop: 16, fontSize: 12, color: 'rgba(255,255,255,0.55)' }}>
          Free · No signup · {GAME_CONFIG.rivals.length} rival buyers · {INACTIVITY_LIMIT}s timer
        </p>
      </section>

    </div>
  );
}

// ── Layout primitives ─────────────────────────────────────────────────────────

function SectionLabel({ text }: { text: string }) {
  return (
    <p style={{
      textAlign: 'center', fontSize: 12, fontWeight: 700,
      letterSpacing: '0.1em', textTransform: 'uppercase',
      color: '#2A65D0', marginBottom: 12,
    }}>
      {text}
    </p>
  );
}

function SectionHeading({ children }: { children: React.ReactNode }) {
  return (
    <h2 style={{
      fontFamily: "'Quicksand', 'Onest', sans-serif",
      fontWeight: 900, fontSize: 36, color: '#0F1F45',
      letterSpacing: '-0.025em', lineHeight: 1.15,
      textAlign: 'center', marginBottom: 16,
    }}>
      {children}
    </h2>
  );
}

// ── Step icons (SVG, matching the reference site's icon style) ────────────────

function PinIcon({ color }: { color: string }) {
  return (
    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 10c0 7-9 13-9 13S3 17 3 10a9 9 0 1 1 18 0z" />
      <circle cx="12" cy="10" r="3" />
    </svg>
  );
}

function SlidersIcon({ color }: { color: string }) {
  return (
    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="4" y1="6" x2="20" y2="6" />
      <line x1="4" y1="12" x2="20" y2="12" />
      <line x1="4" y1="18" x2="20" y2="18" />
      <circle cx="8" cy="6" r="2" fill={color} stroke="none" />
      <circle cx="16" cy="12" r="2" fill={color} stroke="none" />
      <circle cx="10" cy="18" r="2" fill={color} stroke="none" />
    </svg>
  );
}

function CheckIcon({ color }: { color: string }) {
  return (
    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="9" />
      <polyline points="8.5 12.5 11 15 16 9.5" />
    </svg>
  );
}

function SearchIcon({ color }: { color: string }) {
  return (
    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="11" cy="11" r="7" />
      <line x1="21" y1="21" x2="16.65" y2="16.65" />
      <line x1="11" y1="8" x2="11" y2="14" />
      <line x1="8" y1="11" x2="14" y2="11" />
    </svg>
  );
}
