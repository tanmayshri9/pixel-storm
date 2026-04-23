class Enemy {
  constructor(x, y, typeName, isBoss) {
    const def = ENEMY_TYPES[typeName];
    this.x = x;
    this.y = y;
    this.typeName = typeName;
    this.speed = def.speed;
    this.hp = isBoss ? def.hp * 3 : def.hp;
    this.maxHp = this.hp;
    this.baseScore = def.score;
    this.size = isBoss ? def.size + 2 : def.size;
    this.color = def.color;
    this.isBoss = isBoss || false;
    this.angle = 0;
    this._dead = false;
    this.radius = this.size * TILE * 1.4;
    this._frame = 0;
  }

  update(playerX, playerY) {
    this.angle = angleTo(this.x, this.y, playerX, playerY);
    this.x += Math.cos(this.angle) * this.speed;
    this.y += Math.sin(this.angle) * this.speed;
    this._frame++;
  }

  takeDamage(amount) {
    this.hp -= amount;
    if (this.hp <= 0) this.hp = 0;
  }

  die(particles, audio) {
    const palette = this.typeName === 'DASHER' ? COLORS.PARTICLE_PURPLE : COLORS.PARTICLE_FIRE;
    particles.spawnExplosion(this.x, this.y, this.isBoss ? 40 : 22, palette);
    audio.enemyDie();
    this._dead = true;
  }

  get dead() { return this._dead; }

  _drawHpBar(ctx) {
    const w = this.size * TILE * 2.5;
    const y = -this.size * TILE - TILE * 3;
    ctx.fillStyle = COLORS.HUD_BAR_BG;
    ctx.fillRect(-w / 2, y, w, TILE);
    const ratio = this.hp / this.maxHp;
    const barColor = ratio > 0.5 ? COLORS.HP_HIGH : ratio > 0.25 ? COLORS.HP_MED : COLORS.HP_LOW;
    ctx.fillStyle = barColor;
    ctx.fillRect(-w / 2, y, w * ratio, TILE);
  }

  draw(ctx) {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.angle);
    this._drawShape(ctx);
    ctx.restore();
    // HP bar drawn in world space (no rotation)
    if (this.isBoss || this.typeName === 'BRUTE') {
      ctx.save();
      ctx.translate(this.x, this.y);
      this._drawHpBar(ctx);
      ctx.restore();
    }
  }

  _drawShape(ctx) {
    // Overridden by subclasses
  }
}

// ─── Drone ───────────────────────────────────────────────────────────────────
class EnemyDrone extends Enemy {
  constructor(x, y) {
    super(x, y, 'DRONE', false);
    this._pulseTimer = Math.random() * Math.PI * 2;
  }

  update(px, py) {
    super.update(px, py);
    this._pulseTimer += 0.12;
  }

  _drawShape(ctx) {
    const T = TILE;
    const s = this.size;
    const pulse = 0.85 + Math.sin(this._pulseTimer) * 0.15;

    // Shadow
    ctx.fillStyle = 'rgba(255,68,68,0.2)';
    ctx.beginPath();
    ctx.ellipse(0, 0, T * s * 2 * pulse, T * s * 1 * pulse, 0, 0, Math.PI * 2);
    ctx.fill();

    // Diamond body
    ctx.fillStyle = this.color;
    ctx.beginPath();
    ctx.moveTo(0, -T * s * 2);
    ctx.lineTo(T * s * 1.5, 0);
    ctx.lineTo(0, T * s * 2);
    ctx.lineTo(-T * s * 1.5, 0);
    ctx.closePath();
    ctx.fill();

    // Inner glow
    ctx.fillStyle = '#ff8888';
    ctx.beginPath();
    ctx.moveTo(0, -T * s);
    ctx.lineTo(T * s * 0.7, 0);
    ctx.lineTo(0, T * s);
    ctx.lineTo(-T * s * 0.7, 0);
    ctx.closePath();
    ctx.fill();

    // Eye
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(-T * 0.5, -T * 0.5, T, T);
    ctx.fillStyle = '#ff0000';
    ctx.fillRect(-T * 0.25, -T * 0.25, T * 0.5, T * 0.5);
  }
}

// ─── Brute ───────────────────────────────────────────────────────────────────
class EnemyBrute extends Enemy {
  constructor(x, y, isBoss) {
    super(x, y, 'BRUTE', isBoss);
    this._stepTimer = 0;
    this._step = 0;
  }

  update(px, py) {
    super.update(px, py);
    this._stepTimer++;
    if (this._stepTimer % 20 === 0) this._step = (this._step + 1) % 2;
  }

  _drawShape(ctx) {
    const T = TILE;
    const s = this.size;
    const shake = this._step === 0 ? 0 : 1;
    const bossColor = this.isBoss ? '#dd5500' : this.color;

    // Shadow
    ctx.fillStyle = 'rgba(255,136,0,0.25)';
    ctx.beginPath();
    ctx.ellipse(shake, T * s, T * s * 3, T * s * 1.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Main body
    ctx.fillStyle = bossColor;
    ctx.fillRect(-T * s, -T * s, T * s * 2, T * s * 2);

    // Armor border
    ctx.fillStyle = this.isBoss ? '#992200' : '#994400';
    ctx.fillRect(-T * s, -T * s, T * s * 2, T * 0.8);
    ctx.fillRect(-T * s,  T * s - T * 0.8, T * s * 2, T * 0.8);
    ctx.fillRect(-T * s, -T * s, T * 0.8, T * s * 2);
    ctx.fillRect( T * s - T * 0.8, -T * s, T * 0.8, T * s * 2);

    // Eyes
    ctx.fillStyle = '#ffee00';
    const eyeY = -T * s * 0.3;
    const eyeSize = this.isBoss ? T * 1.2 : T;
    ctx.fillRect(-T * s * 0.6 - eyeSize / 2, eyeY, eyeSize, eyeSize);
    ctx.fillRect( T * s * 0.6 - eyeSize / 2, eyeY, eyeSize, eyeSize);

    // Boss crown
    if (this.isBoss) {
      ctx.fillStyle = '#ffcc00';
      for (let i = 0; i < 3; i++) {
        ctx.fillRect(-T * s + i * T * s * 0.9, -T * s - T * 1.5, T * 0.8, T * 1.5);
      }
    }
  }
}

// ─── Dasher ──────────────────────────────────────────────────────────────────
class EnemyDasher extends Enemy {
  constructor(x, y) {
    super(x, y, 'DASHER', false);
    this.dashTimer = 60 + Math.random() * 60;
    this.dashCooldown = 120;
    this.dashDuration = 18;
    this.dashFrames = 0;
    this.isDashing = false;
    this._trail = [];
  }

  update(px, py) {
    this._frame++;
    this.angle = angleTo(this.x, this.y, px, py);

    this.dashTimer--;
    if (this.dashTimer <= 0 && !this.isDashing) {
      this.isDashing = true;
      this.dashFrames = this.dashDuration;
      this.dashTimer = this.dashCooldown;
    }

    const currentSpeed = this.isDashing ? this.speed * 3.5 : this.speed * 0.7;
    this.x += Math.cos(this.angle) * currentSpeed;
    this.y += Math.sin(this.angle) * currentSpeed;

    if (this.isDashing) {
      this._trail.push({ x: this.x, y: this.y });
      if (this._trail.length > 6) this._trail.shift();
      this.dashFrames--;
      if (this.dashFrames <= 0) this.isDashing = false;
    } else {
      this._trail = [];
    }
  }

  draw(ctx) {
    // Draw dash trail
    if (this.isDashing) {
      this._trail.forEach((p, i) => {
        const alpha = (i / this._trail.length) * 0.35;
        ctx.globalAlpha = alpha;
        ctx.fillStyle = this.color;
        const s = TILE * this.size * (i / this._trail.length);
        ctx.fillRect(p.x - s, p.y - s, s * 2, s * 2);
      });
      ctx.globalAlpha = 1;
    }
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.angle);
    this._drawShape(ctx);
    ctx.restore();
  }

  _drawShape(ctx) {
    const T = TILE;
    const s = this.size;
    const glowAlpha = this.isDashing ? 0.7 : 0.3;

    // Glow
    ctx.fillStyle = `rgba(204,0,255,${glowAlpha})`;
    ctx.beginPath();
    ctx.ellipse(0, 0, T * s * 1.8, T * s * 4, 0, 0, Math.PI * 2);
    ctx.fill();

    // Body (elongated)
    ctx.fillStyle = this.color;
    ctx.fillRect(-T * s * 0.5, -T * s * 2.5, T * s, T * s * 5);

    // Fins
    ctx.fillStyle = '#aa00dd';
    ctx.beginPath();
    ctx.moveTo(-T * s * 0.5, -T * s);
    ctx.lineTo(-T * s * 2.5, -T * s * 2);
    ctx.lineTo(-T * s * 0.5,  T * s * 0.5);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(T * s * 0.5, -T * s);
    ctx.lineTo(T * s * 2.5, -T * s * 2);
    ctx.lineTo(T * s * 0.5,  T * s * 0.5);
    ctx.closePath();
    ctx.fill();

    // Engine glow (back)
    const exhaustColor = this.isDashing ? '#ff66ff' : '#660088';
    ctx.fillStyle = exhaustColor;
    ctx.fillRect(-T * s * 0.4, T * s * 2, T * s * 0.8, T * s * 1);
  }
}
