import { GAME_CONFIG } from '../config';

interface Props {
  timeLeft: number;
}

export default function Timer({ timeLeft }: Props) {
  const pct = (timeLeft / GAME_CONFIG.roundTimerSeconds) * 100;
  const urgent = timeLeft <= 5;

  return (
    <div className="flex flex-col items-center gap-2">
      <p className="text-xs text-slate-400 uppercase tracking-widest font-bold">Time to decide</p>
      <div className={`text-5xl font-black tabular-nums transition-colors duration-300 ${
        urgent ? 'text-red-500 animate-pulse' : 'text-[#1e3a5f]'
      }`}>
        {timeLeft}
        <span className="text-2xl font-bold text-slate-300">s</span>
      </div>
      <div className={`w-full h-3 rounded-full overflow-hidden bg-blue-100 ${urgent ? 'shadow-sm shadow-red-300' : ''}`}>
        <div
          className={`h-full rounded-full transition-all duration-1000 ease-linear ${
            urgent
              ? 'bg-gradient-to-r from-red-500 to-red-400'
              : 'bg-gradient-to-r from-blue-600 to-blue-400'
          }`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
