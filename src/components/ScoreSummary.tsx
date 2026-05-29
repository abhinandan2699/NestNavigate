import { useEffect, useState } from 'react';

interface Props {
  score: number;
  label: string;
  sublabel: string;
  color: 'blue' | 'indigo' | 'amber' | 'red' | 'slate';
}

const colorMap = {
  blue:   { text: 'text-blue-600',   ring: '#3b82f6', track: '#dbeafe' },
  indigo: { text: 'text-indigo-600', ring: '#6366f1', track: '#e0e7ff' },
  amber:  { text: 'text-amber-500',  ring: '#f59e0b', track: '#fef3c7' },
  red:    { text: 'text-red-500',    ring: '#ef4444', track: '#fee2e2' },
  slate:  { text: 'text-slate-500',  ring: '#94a3b8', track: '#f1f5f9' },
};

export default function ScoreSummary({ score, label, sublabel, color }: Props) {
  const [displayed, setDisplayed] = useState(0);
  const { text, ring, track } = colorMap[color];

  useEffect(() => {
    if (score === 0) return;
    const step = Math.ceil(score / 40);
    const interval = setInterval(() => {
      setDisplayed(prev => {
        const next = prev + step;
        if (next >= score) { clearInterval(interval); return score; }
        return next;
      });
    }, 30);
    return () => clearInterval(interval);
  }, [score]);

  const circumference = 2 * Math.PI * 44;
  const filled = circumference * (1 - displayed / 100);

  return (
    <div className="flex flex-col items-center gap-3 py-2">
      <div className="relative w-28 h-28">
        <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
          <circle cx="50" cy="50" r="44" fill="none" stroke={track} strokeWidth="8" />
          <circle
            cx="50" cy="50" r="44"
            fill="none"
            stroke={ring}
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={filled}
            style={{ transition: 'stroke-dashoffset 0.03s linear' }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className={`text-3xl font-black ${text}`}>{displayed}</span>
          <span className="text-xs text-slate-400 font-semibold">/100</span>
        </div>
      </div>
      <div className="text-center">
        <p className={`text-sm font-black ${text}`}>{label}</p>
        <p className="text-xs text-slate-400 mt-0.5 max-w-[220px] font-medium">{sublabel}</p>
      </div>
    </div>
  );
}
