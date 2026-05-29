import { useEffect, useRef } from 'react';
import type { FeedItem } from '../types';

interface Props {
  items: FeedItem[];
}

// Light-theme feed item colors — NestNavigate palette
const itemStyle: Record<FeedItem['type'], string> = {
  'rival-raise':   'bg-red-50 text-red-700 border border-red-200',
  'rival-dropout': 'bg-gray-50 text-gray-400 border border-gray-200 line-through',
  'player-raise':  'bg-blue-50 text-blue-700 border border-blue-200',
  'player-hold':   'bg-slate-50 text-slate-500 border border-slate-200',
  'player-walk':   'bg-amber-50 text-amber-700 border border-amber-200',
  'system':        'bg-purple-50 text-purple-700 border border-purple-200',
};

export default function RivalFeed({ items }: Props) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [items.length]);

  return (
    <div className="h-48 overflow-y-auto space-y-1 pr-1">
      {items.length === 0 && (
        <p className="text-slate-400 text-sm text-center pt-4 font-medium">Waiting for bids…</p>
      )}
      {items.map(item => (
        <div
          key={item.id}
          className={`text-sm px-3 py-1.5 rounded-lg font-semibold ${itemStyle[item.type]}`}
        >
          {item.text}
        </div>
      ))}
      <div ref={bottomRef} />
    </div>
  );
}
