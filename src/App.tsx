import { useState } from 'react';
import type { Screen, GameResult } from './types';
import StartScreen from './screens/StartScreen';
import GameScreen from './screens/GameScreen';
import ResultScreen from './screens/ResultScreen';

export default function App() {
  const [screen, setScreen] = useState<Screen>('start');
  const [result, setResult] = useState<GameResult | null>(null);

  if (screen === 'start') return <StartScreen onStart={() => setScreen('game')} />;
  if (screen === 'game') return <GameScreen onEnd={(r) => { setResult(r); setScreen('result'); }} onHome={() => setScreen('start')} />;
  if (screen === 'result' && result) return <ResultScreen result={result} onRestart={() => setScreen('start')} onHome={() => setScreen('start')} />;
  return null;
}
