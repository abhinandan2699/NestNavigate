import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'

// StrictMode is intentionally omitted: Phaser.Game.destroy() is deferred
// (sets pendingDestroy, executes on the next animation frame). StrictMode's
// simulate-unmount/remount creates a race between game1's deferred teardown
// and game2's initialisation that corrupts canvas contexts in development.
// The rest of the codebase has no StrictMode-specific bugs.
createRoot(document.getElementById('root')!).render(<App />)
