import { useEffect, useRef } from 'react';
import Phaser from 'phaser';
import { createPhaserGame } from '../phaser/game';

interface Props {
  bridge: Phaser.Events.EventEmitter;
}

export default function PhaserCanvas({ bridge }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!containerRef.current) return;
    const game = createPhaserGame(containerRef.current, bridge);
    return () => {
      // Clear bridge listeners BEFORE destroy so stale scene handlers can't fire
      // on a null canvas during or after game.destroy(). React guarantees this
      // cleanup runs before the next mount's effect (where game2 registers fresh
      // listeners), so removeAllListeners() here can never clobber game2.
      bridge.removeAllListeners();
      game.destroy(true);
    };
  }, []); // bridge is a stable useRef value — intentionally omitted from deps

  return <div ref={containerRef} className="w-full" style={{ height: '400px' }} />;
}
