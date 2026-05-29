import Phaser from 'phaser';
import { BiddingScene } from './scenes/BiddingScene';

export function createPhaserGame(
  container: HTMLElement,
  bridge: Phaser.Events.EventEmitter,
): Phaser.Game {
  return new Phaser.Game({
    type: Phaser.AUTO,
    parent: container,
    backgroundColor: '#bde3f5',
    scene: [BiddingScene],
    scale: {
      mode: Phaser.Scale.FIT,
      autoCenter: Phaser.Scale.CENTER_BOTH,
      width: 800,
      height: 400,
    },
    callbacks: {
      preBoot: (game) => {
        game.registry.set('bridge', bridge);
      },
    },
  });
}
