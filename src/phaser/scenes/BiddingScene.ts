import Phaser from 'phaser';

// ---------------------------------------------------------------------------
// BiddingScene — visuals only. All game logic lives in React/useGameEngine.
// Daytime neighborhood aesthetic matching NestNavigate brand:
//   bright sky, lush grass, cream house with navy roof, brand-blue avatars.
// ---------------------------------------------------------------------------

interface AvatarObjects {
  glowRing: Phaser.GameObjects.Arc;
  outerCircle: Phaser.GameObjects.Arc;
  circle: Phaser.GameObjects.Arc;
  letter: Phaser.GameObjects.Text;
  label: Phaser.GameObjects.Text;
  bidText: Phaser.GameObjects.Text;
  leadBadge: Phaser.GameObjects.Text;
  glowTween: Phaser.Tweens.Tween | null;
}

// NestNavigate brand palette (Phaser hex)
const BRAND_BLUE       = 0x3b82f6; // blue-500 — bird color
const BRAND_BLUE_DARK  = 0x1d4ed8; // blue-700 — glow/hover
const BRAND_BLUE_LIGHT = 0x93c5fd; // blue-300 — glow ring
const BRAND_GOLD       = 0xf59e0b; // amber-500 — nest/key color
const BRAND_GOLD_LIGHT = 0xfcd34d; // amber-300 — player glow ring
const NAVY             = 0x1e3a5f; // dark navy — roof, door

export class BiddingScene extends Phaser.Scene {
  private bridge!: Phaser.Events.EventEmitter;
  private avatars = new Map<string, AvatarObjects>();
  private roundText!: Phaser.GameObjects.Text;

  constructor() {
    super({ key: 'BiddingScene' });
  }

  create() {
    this.bridge = this.registry.get('bridge') as Phaser.Events.EventEmitter;
    this.drawBackground();
    this.drawHouse();
    this.drawAllAvatars();
    this.registerBridgeListeners();
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, this.unregisterBridgeListeners, this);
  }

  // ---------------------------------------------------------------------------
  // Bridge wiring
  // ---------------------------------------------------------------------------

  private registerBridgeListeners() {
    this.bridge.on('round:start',      this.onRoundStart,      this);
    this.bridge.on('rival:raised',     this.onRivalRaised,     this);
    this.bridge.on('player:raised',    this.onPlayerRaised,    this);
    this.bridge.on('rival:droppedOut', this.onRivalDroppedOut, this);
    this.bridge.on('game:end',         this.onGameEnd,         this);
    this.bridge.on('leader:changed',   this.onLeaderChanged,   this);
  }

  private unregisterBridgeListeners() {
    this.bridge.off('round:start',      this.onRoundStart,      this);
    this.bridge.off('rival:raised',     this.onRivalRaised,     this);
    this.bridge.off('player:raised',    this.onPlayerRaised,    this);
    this.bridge.off('rival:droppedOut', this.onRivalDroppedOut, this);
    this.bridge.off('game:end',         this.onGameEnd,         this);
    this.bridge.off('leader:changed',   this.onLeaderChanged,   this);
  }

  private isSceneRunning(): boolean {
    return this.sys?.settings?.status === 5;
  }

  // ---------------------------------------------------------------------------
  // Bridge handlers
  // ---------------------------------------------------------------------------

  private onRoundStart({ round }: { round: number }) {
    if (!this.isSceneRunning()) return;
    this.roundText?.setText(`Round ${round}`);
  }

  private onRivalRaised({ name, newBid }: { name: string; newBid: number }) {
    if (!this.isSceneRunning()) return;
    const av = this.avatars.get(name);
    if (!av) return;

    av.bidText.setText(`$${Math.round(newBid / 1_000)}k`);
    this.tweens.add({
      targets: [av.circle, av.outerCircle, av.letter],
      y: '-=14',
      duration: 110,
      ease: 'Power2',
      yoyo: true,
    });
    this.floatText(av.circle.x, av.circle.y - 55, `$${Math.round(newBid / 1_000)}k`, '#dc2626');
    this.cameras.main.shake(150, 0.0018);
  }

  private onPlayerRaised({ newBid }: { newBid: number }) {
    if (!this.isSceneRunning()) return;
    const av = this.avatars.get('player');
    if (!av) return;

    av.bidText.setText(`$${Math.round(newBid / 1_000)}k`);
    this.floatText(av.circle.x, av.circle.y - 55, `$${Math.round(newBid / 1_000)}k`, '#1d4ed8');
    this.tweens.add({
      targets: [av.circle, av.outerCircle, av.letter],
      y: '-=10',
      duration: 90,
      ease: 'Power2',
      yoyo: true,
    });
  }

  private onRivalDroppedOut({ name }: { name: string }) {
    if (!this.isSceneRunning()) return;
    const av = this.avatars.get(name);
    if (!av) return;

    if (av.glowTween) { av.glowTween.stop(); av.glowTween = null; }

    av.glowRing.setStrokeStyle(3, 0xd1d5db);
    av.circle.setFillStyle(0xd1d5db);
    av.outerCircle.setFillStyle(0xe5e7eb);
    av.letter.setColor('#9ca3af');
    av.label.setColor('#9ca3af');
    av.bidText.setColor('#9ca3af').setText('out');
    av.leadBadge.setVisible(false);

    this.tweens.add({
      targets: [av.glowRing, av.circle, av.outerCircle, av.letter, av.label, av.bidText],
      alpha: 0.4,
      duration: 700,
    });

    this.floatText(av.circle.x, av.circle.y - 50, 'dropped out', '#6b7280', '10px');
  }

  private onLeaderChanged({ who }: { who: string }) {
    if (!this.isSceneRunning()) return;
    this.setLeader(who);
  }

  private onGameEnd({ outcome }: { outcome: string }) {
    if (!this.isSceneRunning()) return;
    if (outcome === 'won') {
      this.cameras.main.flash(500, 59, 130, 246, true); // blue-500 flash
      this.spawnConfetti();
    } else {
      this.cameras.main.flash(350, 245, 158, 11, true); // amber flash
    }
  }

  // ---------------------------------------------------------------------------
  // Leader glow
  // ---------------------------------------------------------------------------

  private setLeader(who: string) {
    this.avatars.forEach((av) => {
      if (av.glowTween) { av.glowTween.stop(); av.glowTween = null; }
      if (av.circle.alpha < 0.5) return;
      av.glowRing.setAlpha(0.15);
      av.leadBadge.setVisible(false);
    });

    const av = this.avatars.get(who);
    if (!av || av.circle.alpha < 0.5) return;

    av.glowRing.setStrokeStyle(6, BRAND_BLUE_DARK);
    av.glowRing.setAlpha(0.9);

    av.glowTween = this.tweens.add({
      targets: av.glowRing,
      alpha: { from: 0.4, to: 1.0 },
      duration: 560,
      ease: 'Sine.easeInOut',
      yoyo: true,
      repeat: -1,
    });

    this.tweens.add({
      targets: [av.circle, av.outerCircle, av.letter],
      scaleX: 1.12,
      scaleY: 1.12,
      duration: 130,
      ease: 'Power2',
      yoyo: true,
    });

    av.leadBadge.setVisible(true);
  }

  // ---------------------------------------------------------------------------
  // Scene construction — bright daytime neighborhood
  // ---------------------------------------------------------------------------

  private drawBackground() {
    const { width: W, height: H } = this.scale;
    const groundY = H * 0.90;

    const g = this.add.graphics();

    // Sky — bright blue, lighter at top
    g.fillStyle(0xbde3f5, 1);
    g.fillRect(0, 0, W, groundY);

    // Sky gradient feel — slightly deeper blue band lower in sky
    g.fillStyle(0x87ceeb, 0.4);
    g.fillRect(0, groundY * 0.5, W, groundY * 0.5);

    // Warm sun glow in top-left
    g.fillStyle(0xfef9c3, 0.5);
    g.fillCircle(W * 0.1, H * 0.12, 38);
    g.fillStyle(0xfef08a, 0.8);
    g.fillCircle(W * 0.1, H * 0.12, 22);

    // Lush green ground
    g.fillStyle(0x4ade80, 1);
    g.fillRect(0, groundY, W, H - groundY);

    // Slightly darker grass strip at the very edge
    g.fillStyle(0x22c55e, 1);
    g.fillRect(0, groundY, W, 3);

    // Fluffy white clouds
    this.drawCloud(W * 0.30, H * 0.14, 1.0);
    this.drawCloud(W * 0.68, H * 0.09, 0.9);
    this.drawCloud(W * 0.85, H * 0.18, 0.75);

    // Round label — dark navy text on bright sky
    this.roundText = this.add.text(14, 12, 'Round 1', {
      fontSize: '13px',
      fontStyle: 'bold',
      color: '#1e3a5f',
      fontFamily: 'Nunito, system-ui, sans-serif',
    });

    // LIVE dot + label
    const liveLabel = this.add.text(W - 12, 17, 'LIVE', {
      fontSize: '10px',
      fontStyle: 'bold',
      color: '#ef4444',
      fontFamily: 'Nunito, system-ui, sans-serif',
    }).setOrigin(1, 0.5);

    const liveDot = this.add.circle(W - liveLabel.width - 18, 17, 5, 0xef4444);
    this.tweens.add({
      targets: liveDot,
      alpha: { from: 0.3, to: 1.0 },
      duration: 680,
      ease: 'Sine.easeInOut',
      yoyo: true,
      repeat: -1,
    });
  }

  private drawCloud(x: number, y: number, scale = 1.0) {
    const g = this.add.graphics();
    const s = scale;
    g.fillStyle(0xffffff, 0.92);
    g.fillEllipse(x, y, 90 * s, 30 * s);
    g.fillEllipse(x + 28 * s, y - 13 * s, 64 * s, 28 * s);
    g.fillEllipse(x - 24 * s, y - 8 * s, 56 * s, 22 * s);
    g.fillEllipse(x + 8 * s, y - 20 * s, 42 * s, 22 * s);
  }

  private drawHouse() {
    const { width: W, height: H } = this.scale;
    const groundY = H * 0.90;
    const cx = W / 2;
    const houseH = 80;
    const houseW = 88;

    const g = this.add.graphics();

    // House body — cream/white walls like the hero image
    g.fillStyle(0xfaf8f3, 1);
    g.lineStyle(2, 0xe2d9c8, 1);
    g.fillRect(cx - houseW / 2, groundY - houseH, houseW, houseH);
    g.strokeRect(cx - houseW / 2, groundY - houseH, houseW, houseH);

    // Roof — dark navy (matching hero image exactly)
    g.fillStyle(NAVY, 1);
    g.fillTriangle(
      cx,                     groundY - houseH - 42,
      cx - houseW / 2 - 10,  groundY - houseH,
      cx + houseW / 2 + 10,  groundY - houseH,
    );

    // Roof ridge highlight
    g.lineStyle(2, 0x2d5a8e, 1);
    g.lineBetween(cx - houseW / 2 - 10, groundY - houseH, cx + houseW / 2 + 10, groundY - houseH);

    // Door — dark navy
    g.fillStyle(NAVY, 1);
    g.fillRect(cx - 10, groundY - 38, 20, 38);
    g.lineStyle(1, 0x2d5a8e, 1);
    g.strokeRect(cx - 10, groundY - 38, 20, 38);

    // Door knob
    g.fillStyle(0xf59e0b, 1);
    g.fillCircle(cx + 6, groundY - 20, 2.5);

    // Windows — brand blue tint
    g.fillStyle(0x93c5fd, 0.6);
    g.fillRect(cx - 36, groundY - houseH + 14, 18, 16);
    g.fillRect(cx + 18, groundY - houseH + 14, 18, 16);
    g.lineStyle(1.5, NAVY, 0.5);
    g.strokeRect(cx - 36, groundY - houseH + 14, 18, 16);
    g.strokeRect(cx + 18, groundY - houseH + 14, 18, 16);

    // Window cross bars
    g.lineStyle(1, NAVY, 0.3);
    g.lineBetween(cx - 36 + 9, groundY - houseH + 14, cx - 36 + 9, groundY - houseH + 30);
    g.lineBetween(cx - 36, groundY - houseH + 22, cx - 36 + 18, groundY - houseH + 22);
    g.lineBetween(cx + 18 + 9, groundY - houseH + 14, cx + 18 + 9, groundY - houseH + 30);
    g.lineBetween(cx + 18, groundY - houseH + 22, cx + 18 + 18, groundY - houseH + 22);

    // Chimney
    g.fillStyle(0xd97706, 1);
    g.fillRect(cx + 20, groundY - houseH - 50, 12, 20);
    g.lineStyle(1, NAVY, 0.4);
    g.strokeRect(cx + 20, groundY - houseH - 50, 12, 20);

    // FOR SALE sign — amber gold
    const signX = cx - houseW / 2 - 28;
    g.fillStyle(0xfef3c7, 1);
    g.fillRect(signX, groundY - 32, 26, 14);
    g.lineStyle(1.5, 0xf59e0b, 1);
    g.strokeRect(signX, groundY - 32, 26, 14);
    g.fillStyle(0x78350f, 1);
    g.fillRect(signX + 12, groundY - 18, 2, 18);

    this.add.text(signX + 13, groundY - 29, 'FOR SALE', {
      fontSize: '5px',
      fontStyle: 'bold',
      color: '#92400e',
      fontFamily: 'Nunito, system-ui, sans-serif',
    }).setOrigin(0.5, 0.5);

    // Front path
    g.fillStyle(0xe2d9c8, 1);
    g.fillRect(cx - 8, groundY, 16, 6);
  }

  private drawAllAvatars() {
    const { width: W, height: H } = this.scale;
    // Rival avatars — NestNavigate blue (like the bird mascot)
    this.createAvatar('Buyer A', W * 0.18, H * 0.46, BRAND_BLUE, BRAND_BLUE_LIGHT, 'A',   false);
    this.createAvatar('Buyer B', W * 0.82, H * 0.46, BRAND_BLUE, BRAND_BLUE_LIGHT, 'B',   false);
    // Player avatar — brand gold (like the nest/key)
    this.createAvatar('player',  W / 2,    H * 0.77, BRAND_GOLD, BRAND_GOLD_LIGHT, 'YOU', true);
  }

  private createAvatar(
    key: string,
    x: number,
    y: number,
    fillColor: number,
    glowColor: number,
    letterText: string,
    isPlayer: boolean,
  ) {
    const r = isPlayer ? 30 : 26;

    // Glow ring (behind everything, transparent fill)
    const glowRing = this.add.arc(x, y, r + 13, 0, 360, false);
    glowRing.setStrokeStyle(4, glowColor);
    glowRing.setFillStyle(0, 0);
    glowRing.setAlpha(0.15);

    // Soft outer halo
    const outerCircle = this.add.circle(x, y, r + 5, fillColor, 0.18);
    // Main circle
    const circle = this.add.circle(x, y, r, fillColor);

    // Letter — white text inside circle
    const letter = this.add.text(x, y, letterText, {
      fontSize: isPlayer ? '12px' : '16px',
      fontStyle: 'bold',
      color: '#ffffff',
      fontFamily: 'Nunito, system-ui, sans-serif',
    }).setOrigin(0.5);

    // Name label below
    const displayName = isPlayer ? 'YOU' : key;
    const labelColor  = isPlayer ? '#92400e' : '#1e3a5f'; // gold text for player, navy for rivals
    const label = this.add.text(x, y + r + 10, displayName, {
      fontSize: '10px',
      fontStyle: 'bold',
      color: labelColor,
      fontFamily: 'Nunito, system-ui, sans-serif',
    }).setOrigin(0.5);

    // Bid text
    const bidColor = isPlayer ? '#92400e' : '#1d4ed8';
    const bidText = this.add.text(x, y + r + 23, '$400k', {
      fontSize: '12px',
      fontStyle: 'bold',
      color: bidColor,
      fontFamily: 'Nunito, system-ui, sans-serif',
    }).setOrigin(0.5);

    // Lead badge — navy text above avatar
    const leadBadge = this.add.text(x, y - r - 18, '👑 LEADING', {
      fontSize: '10px',
      fontStyle: 'bold',
      color: '#1e3a5f',
      fontFamily: 'Nunito, system-ui, sans-serif',
    }).setOrigin(0.5).setVisible(false);

    this.avatars.set(key, { glowRing, outerCircle, circle, letter, label, bidText, leadBadge, glowTween: null });
  }

  // ---------------------------------------------------------------------------
  // Helpers
  // ---------------------------------------------------------------------------

  private floatText(x: number, y: number, text: string, color: string, fontSize = '14px') {
    const t = this.add.text(x, y, text, {
      fontSize,
      fontStyle: 'bold',
      color,
      fontFamily: 'Nunito, system-ui, sans-serif',
      stroke: '#ffffff',
      strokeThickness: 3,
    }).setOrigin(0.5);

    this.tweens.add({
      targets: t,
      y: y - 40,
      alpha: 0,
      duration: 1100,
      ease: 'Cubic.easeOut',
      onComplete: () => t.destroy(),
    });
  }

  private spawnConfetti() {
    const { width: W, height: H } = this.scale;
    // NestNavigate brand colors in confetti
    const colors = [0x3b82f6, 0xf59e0b, 0x22c55e, 0xef4444, 0xa855f7, 0xfbbf24, 0x06b6d4];

    for (let i = 0; i < 40; i++) {
      const x = Phaser.Math.Between(W * 0.05, W * 0.95);
      const size = Phaser.Math.Between(5, 10);
      const piece = this.add.rectangle(x, H * 0.2, size, size, colors[i % colors.length]);

      this.tweens.add({
        targets: piece,
        x: x + Phaser.Math.Between(-180, 180),
        y: H + 20,
        angle: Phaser.Math.Between(-360, 360),
        alpha: 0,
        duration: Phaser.Math.Between(900, 2400),
        ease: 'Power1',
        delay: Phaser.Math.Between(0, 600),
        onComplete: () => piece.destroy(),
      });
    }
  }
}
