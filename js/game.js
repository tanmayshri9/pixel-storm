class Game {
  constructor() {
    this.canvas  = document.getElementById('canvas');
    this.ctx     = this.canvas.getContext('2d');
    this.audio   = new AudioManager();
    this.input   = new InputManager(this.canvas);
    this.input.setAudio(this.audio);
    this.particles = new ParticleSystem();
    this.levelMgr  = new LevelManager();

    this.state  = 'MENU';
    this.score  = 0;
    this.player = null;
    this.enemies = [];
    this.levelCompleteTimer = 0;
    this._menuParticleTimer = 0;
    this._flashTimer = 0;

    this.loop = this.loop.bind(this);
    this.lastTime = 0;
  }

  init() {
    this.player  = new Player(CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2, this.input, this.audio, this.particles);
    this.enemies = [];
    this.score   = 0;
    this.levelMgr.currentLevel = 1;
    this.levelMgr.startLevel(0);
    this.particles.particles = [];
  }

  start() {
    requestAnimationFrame(this.loop);
  }

  loop(timestamp) {
    const dt = Math.min(timestamp - this.lastTime, 50);
    this.lastTime = timestamp;
    this.update(dt);
    this.render();
    requestAnimationFrame(this.loop);
  }

  // ── Update ──────────────────────────────────────────────────────────────────

  update(dt) {
    this._flashTimer += dt;
    switch (this.state) {
      case 'MENU':           this.updateMenu(dt);          break;
      case 'PLAYING':        this.updatePlaying(dt);       break;
      case 'LEVEL_COMPLETE': this.updateLevelComplete(dt); break;
      case 'GAME_OVER':      this.updateGameOver();        break;
      case 'VICTORY':        this.updateVictory();         break;
    }
    this.input.consumeClick();
  }

  updateMenu(dt) {
    this._menuParticleTimer -= dt;
    if (this._menuParticleTimer <= 0) {
      this._menuParticleTimer = 300 + Math.random() * 400;
      const x = Math.random() * CANVAS_WIDTH;
      const y = Math.random() * CANVAS_HEIGHT;
      this.particles.spawnExplosion(x, y, 6, COLORS.PARTICLE_SPARK);
    }
    this.particles.update();

    if (this.input.mouseClicked) {
      const btnX = CANVAS_WIDTH / 2 - 120;
      const btnY = CANVAS_HEIGHT / 2 + 30;
      const mx = this.input.mouseX, my = this.input.mouseY;
      if (mx >= btnX && mx <= btnX + 240 && my >= btnY && my <= btnY + 50) {
        this.init();
        this.state = 'PLAYING';
      }
    }
  }

  updatePlaying(dt) {
    this.player.update(dt);
    this.levelMgr.update(dt, this.enemies);
    this.enemies.forEach(e => e.update(this.player.x, this.player.y));
    this.particles.update();
    this.resolveCollisions();

    if (this.player.dead) {
      this.state = 'GAME_OVER';
      this.audio.gameOver();
      return;
    }

    if (this.levelMgr.isLevelComplete(this.enemies)) {
      this.levelMgr.nextLevel(this.player);
      if (this.levelMgr.allLevelsComplete) {
        this.state = 'VICTORY';
        this.audio.victory();
      } else {
        this.state = 'LEVEL_COMPLETE';
        this.levelCompleteTimer = 2500;
        this.audio.levelUp();
      }
    }
  }

  updateLevelComplete(dt) {
    this.particles.update();
    this.levelCompleteTimer -= dt;
    if (this.levelCompleteTimer <= 0 || this.input.mouseClicked) {
      this.levelMgr.startLevel(this.levelMgr.currentLevel - 1);
      this.enemies = [];
      this.state = 'PLAYING';
    }
  }

  updateGameOver() {
    this.particles.update();
    if (this.input.mouseClicked) {
      this.state = 'MENU';
    }
  }

  updateVictory() {
    this.particles.update();
    if (this.input.mouseClicked) {
      this.state = 'MENU';
    }
  }

  resolveCollisions() {
    // Bullets vs Enemies
    const lm = this.levelMgr;
    for (let i = this.player.bullets.length - 1; i >= 0; i--) {
      const b = this.player.bullets[i];
      for (let j = this.enemies.length - 1; j >= 0; j--) {
        const e = this.enemies[j];
        if (dist(b.x, b.y, e.x, e.y) < e.radius + b.radius) {
          e.takeDamage(b.damage);
          b.markDead();
          if (e.hp <= 0) {
            this.score += Math.round(e.baseScore * lm.scoreMulti);
            e.die(this.particles, this.audio);
            this.enemies.splice(j, 1);
          }
          break;
        }
      }
    }
    this.player.bullets = this.player.bullets.filter(b => !b.dead);

    // Enemies vs Player
    for (const e of this.enemies) {
      if (dist(e.x, e.y, this.player.x, this.player.y) < e.radius + this.player.radius) {
        const dmg = Math.round(e.speed * 4 + 6);
        this.player.takeDamage(dmg);
      }
    }
  }

  // ── Render ──────────────────────────────────────────────────────────────────

  render() {
    switch (this.state) {
      case 'MENU':           this.renderMenu();          break;
      case 'PLAYING':        this.renderPlaying();       break;
      case 'LEVEL_COMPLETE': this.renderLevelComplete(); break;
      case 'GAME_OVER':      this.renderGameOver();      break;
      case 'VICTORY':        this.renderVictory();       break;
    }
  }

  renderBackground(dangerPulse) {
    const ctx = this.ctx;
    ctx.fillStyle = COLORS.BG;
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    // Grid
    const gridAlpha = dangerPulse
      ? 0.08 + 0.07 * Math.sin(this._flashTimer * 0.005)
      : 0.06;
    const gridColor = dangerPulse ? '#550000' : COLORS.BG_GRID;
    ctx.strokeStyle = gridColor;
    ctx.globalAlpha = gridAlpha;
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = 0; x <= CANVAS_WIDTH; x += 40) {
      ctx.moveTo(x, 0); ctx.lineTo(x, CANVAS_HEIGHT);
    }
    for (let y = 0; y <= CANVAS_HEIGHT; y += 40) {
      ctx.moveTo(0, y); ctx.lineTo(CANVAS_WIDTH, y);
    }
    ctx.stroke();
    ctx.globalAlpha = 1;
  }

  renderPlaying() {
    const danger = this.levelMgr.currentLevel === 5;
    this.renderBackground(danger);
    this.enemies.forEach(e => e.draw(this.ctx));
    this.player.bullets.forEach(b => b.draw(this.ctx));
    this.player.draw(this.ctx);
    this.particles.draw(this.ctx);
    this.renderHUD();
  }

  renderHUD() {
    const ctx = this.ctx;
    ctx.font = '10px "Press Start 2P"';

    // HP Bar
    const hpRatio = clamp(this.player.hp / this.player.maxHp, 0, 1);
    const barW = 160;
    ctx.fillStyle = COLORS.HUD_BAR_BG;
    ctx.fillRect(10, 10, barW, 16);
    const hpColor = hpRatio > 0.5 ? COLORS.HP_HIGH : hpRatio > 0.25 ? COLORS.HP_MED : COLORS.HP_LOW;
    ctx.fillStyle = hpColor;
    ctx.fillRect(10, 10, barW * hpRatio, 16);
    ctx.fillStyle = COLORS.HUD_TEXT;
    ctx.fillText('HP', 14, 22);

    // Score
    ctx.textAlign = 'center';
    ctx.fillStyle = COLORS.HUD_TEXT;
    ctx.fillText(`SCORE: ${this.score}`, CANVAS_WIDTH / 2, 24);
    ctx.textAlign = 'left';

    // Level
    ctx.textAlign = 'right';
    ctx.fillText(`LV ${this.levelMgr.currentLevel}/${this.levelMgr.totalLevels}`, CANVAS_WIDTH - 10, 24);
    ctx.textAlign = 'left';

    // Ammo (small rect icons)
    const ammoY = CANVAS_HEIGHT - 20;
    for (let i = 0; i < this.player.ammo; i++) {
      ctx.fillStyle = i < 5 ? '#ff4444' : '#ffeb3b';
      ctx.fillRect(10 + i * 9, ammoY, 6, 12);
    }
    if (this.player.ammo === 0) {
      ctx.fillStyle = '#ff4444';
      ctx.textAlign = 'left';
      ctx.fillText('NO AMMO', 10, ammoY + 10);
    }

    // Level boss warning
    if (this.levelMgr.currentLevel === 5) {
      const alpha = 0.5 + 0.5 * Math.sin(this._flashTimer * 0.006);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = '#ff0000';
      ctx.textAlign = 'center';
      ctx.font = '8px "Press Start 2P"';
      ctx.fillText('! BOSS WAVE !', CANVAS_WIDTH / 2, CANVAS_HEIGHT - 20);
      ctx.globalAlpha = 1;
      ctx.textAlign = 'left';
    }
  }

  renderMenu() {
    this.renderBackground(false);
    this.particles.draw(this.ctx);
    const ctx = this.ctx;
    const cx = CANVAS_WIDTH / 2;

    // Title glow
    ctx.save();
    ctx.shadowColor = '#00e5ff';
    ctx.shadowBlur = 20;
    ctx.fillStyle = '#00e5ff';
    ctx.font = 'bold 36px "Press Start 2P"';
    ctx.textAlign = 'center';
    ctx.fillText('PIXEL', cx, CANVAS_HEIGHT / 2 - 80);
    ctx.fillStyle = '#ff4444';
    ctx.shadowColor = '#ff4444';
    ctx.fillText('STORM', cx, CANVAS_HEIGHT / 2 - 38);
    ctx.restore();

    // Subtitle
    ctx.fillStyle = '#8888bb';
    ctx.font = '8px "Press Start 2P"';
    ctx.textAlign = 'center';
    ctx.fillText('TOP-DOWN RETRO SHOOTER', cx, CANVAS_HEIGHT / 2 + 10);

    // Play button
    const btnX = cx - 120, btnY = CANVAS_HEIGHT / 2 + 30;
    const hover = this.input.mouseX >= btnX && this.input.mouseX <= btnX + 240 &&
                  this.input.mouseY >= btnY && this.input.mouseY <= btnY + 50;
    ctx.fillStyle = hover ? '#ff6680' : '#e94560';
    ctx.fillRect(btnX, btnY, 240, 50);
    ctx.fillStyle = '#ffffff';
    ctx.font = '14px "Press Start 2P"';
    ctx.fillText('PLAY', cx, btnY + 32);

    // Controls
    ctx.fillStyle = '#556688';
    ctx.font = '7px "Press Start 2P"';
    ctx.fillText('ARROW KEYS: MOVE   MOUSE: AIM & SHOOT', cx, CANVAS_HEIGHT - 40);
    ctx.fillText('SURVIVE ALL 5 WAVES TO WIN!', cx, CANVAS_HEIGHT - 22);
    ctx.textAlign = 'left';
  }

  renderLevelComplete() {
    this.renderBackground(false);
    this.particles.draw(this.ctx);
    const ctx = this.ctx;
    const cx = CANVAS_WIDTH / 2;

    ctx.fillStyle = 'rgba(0,0,0,0.65)';
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    ctx.save();
    ctx.shadowColor = '#00e676';
    ctx.shadowBlur = 16;
    ctx.fillStyle = '#00e676';
    ctx.font = '20px "Press Start 2P"';
    ctx.textAlign = 'center';
    ctx.fillText('WAVE CLEAR!', cx, CANVAS_HEIGHT / 2 - 60);
    ctx.restore();

    ctx.fillStyle = '#ffeb3b';
    ctx.font = '12px "Press Start 2P"';
    ctx.textAlign = 'center';
    ctx.fillText(`SCORE: ${this.score}`, cx, CANVAS_HEIGHT / 2);
    ctx.fillText(`LEVEL ${this.levelMgr.currentLevel} OF ${this.levelMgr.totalLevels}`, cx, CANVAS_HEIGHT / 2 + 30);

    const blink = Math.floor(this._flashTimer / 400) % 2 === 0;
    if (blink) {
      ctx.fillStyle = '#aaaacc';
      ctx.font = '9px "Press Start 2P"';
      ctx.fillText('CLICK TO CONTINUE', cx, CANVAS_HEIGHT / 2 + 80);
    }
    ctx.textAlign = 'left';
  }

  renderGameOver() {
    this.renderBackground(false);
    this.particles.draw(this.ctx);
    const ctx = this.ctx;
    const cx = CANVAS_WIDTH / 2;

    ctx.fillStyle = 'rgba(0,0,0,0.75)';
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    ctx.save();
    ctx.shadowColor = '#ff1744';
    ctx.shadowBlur = 20;
    ctx.fillStyle = '#ff1744';
    ctx.font = '28px "Press Start 2P"';
    ctx.textAlign = 'center';
    ctx.fillText('GAME OVER', cx, CANVAS_HEIGHT / 2 - 60);
    ctx.restore();

    ctx.fillStyle = '#ffffff';
    ctx.font = '12px "Press Start 2P"';
    ctx.textAlign = 'center';
    ctx.fillText(`FINAL SCORE: ${this.score}`, cx, CANVAS_HEIGHT / 2);
    ctx.fillText(`REACHED LEVEL ${Math.min(this.levelMgr.currentLevel, this.levelMgr.totalLevels)}`, cx, CANVAS_HEIGHT / 2 + 30);

    const blink = Math.floor(this._flashTimer / 500) % 2 === 0;
    if (blink) {
      ctx.fillStyle = '#ff4444';
      ctx.font = '10px "Press Start 2P"';
      ctx.fillText('CLICK TO RETRY', cx, CANVAS_HEIGHT / 2 + 80);
    }
    ctx.textAlign = 'left';
  }

  renderVictory() {
    this.renderBackground(false);
    this.particles.draw(this.ctx);
    const ctx = this.ctx;
    const cx = CANVAS_WIDTH / 2;

    ctx.fillStyle = 'rgba(0,0,0,0.7)';
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    ctx.save();
    ctx.shadowColor = '#ffeb3b';
    ctx.shadowBlur = 25;
    ctx.fillStyle = '#ffeb3b';
    ctx.font = '26px "Press Start 2P"';
    ctx.textAlign = 'center';
    ctx.fillText('YOU WIN!', cx, CANVAS_HEIGHT / 2 - 70);
    ctx.restore();

    ctx.fillStyle = '#00e676';
    ctx.font = '10px "Press Start 2P"';
    ctx.textAlign = 'center';
    ctx.fillText('ALL WAVES DEFEATED', cx, CANVAS_HEIGHT / 2 - 30);

    ctx.fillStyle = '#ffffff';
    ctx.font = '12px "Press Start 2P"';
    ctx.fillText(`FINAL SCORE: ${this.score}`, cx, CANVAS_HEIGHT / 2 + 10);

    const blink = Math.floor(this._flashTimer / 500) % 2 === 0;
    if (blink) {
      ctx.fillStyle = '#ffeb3b';
      ctx.font = '9px "Press Start 2P"';
      ctx.fillText('CLICK TO RETURN TO MENU', cx, CANVAS_HEIGHT / 2 + 70);
    }
    ctx.textAlign = 'left';
  }
}
