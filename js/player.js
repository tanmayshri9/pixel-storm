class Player {
  constructor(x, y, input, audio, particles) {
    this.x = x;
    this.y = y;
    this.input = input;
    this.audio = audio;
    this.particles = particles;

    this.angle = 0;
    this.hp = PLAYER_MAX_HP;
    this.maxHp = PLAYER_MAX_HP;
    this.ammo = PLAYER_START_AMMO;
    this.fireCooldown = 0;
    this.invincible = 0;
    this.bullets = [];
    this.radius = 12;
    this._walkFrame = 0;
    this._walkTimer = 0;
  }

  update(dt) {
    // Movement
    let dx = 0, dy = 0;
    if (this.input.keys['ArrowLeft']  || this.input.keys['a']) dx -= 1;
    if (this.input.keys['ArrowRight'] || this.input.keys['d']) dx += 1;
    if (this.input.keys['ArrowUp']    || this.input.keys['w']) dy -= 1;
    if (this.input.keys['ArrowDown']  || this.input.keys['s']) dy += 1;

    if (dx !== 0 && dy !== 0) {
      dx *= 0.7071;
      dy *= 0.7071;
    }

    this.x += dx * PLAYER_SPEED;
    this.y += dy * PLAYER_SPEED;

    // Walk animation
    if (dx !== 0 || dy !== 0) {
      this._walkTimer += dt;
      if (this._walkTimer > 120) {
        this._walkTimer = 0;
        this._walkFrame = (this._walkFrame + 1) % 2;
      }
    }

    // Clamp to canvas
    this.x = clamp(this.x, 20, CANVAS_WIDTH  - 20);
    this.y = clamp(this.y, 20, CANVAS_HEIGHT - 20);

    // Aim toward mouse
    this.angle = angleTo(this.x, this.y, this.input.mouseX, this.input.mouseY);

    // Shooting
    this.fireCooldown -= dt;
    if ((this.input.mouseDown) && this.fireCooldown <= 0 && this.ammo > 0) {
      const tip = this.getGunTip();
      this.bullets.push(new Bullet(tip.x, tip.y, this.angle, BULLET_DAMAGE, BULLET_SPEED));
      this.particles.spawnMuzzleFlash(tip.x, tip.y, this.angle);
      this.audio.shoot();
      this.fireCooldown = PLAYER_FIRE_RATE;
      this.ammo--;
    }

    // Update bullets
    for (let i = this.bullets.length - 1; i >= 0; i--) {
      this.bullets[i].update();
      if (this.bullets[i].dead) this.bullets.splice(i, 1);
    }

    if (this.invincible > 0) this.invincible--;
  }

  takeDamage(amount) {
    if (this.invincible > 0) return;
    this.hp -= amount;
    this.invincible = 60;
    this.audio.playerHit();
    this.particles.spawnExplosion(this.x, this.y, 8, COLORS.PARTICLE_SPARK);
  }

  getGunTip() {
    const dist = TILE * 3.5;
    return {
      x: this.x + Math.cos(this.angle) * dist,
      y: this.y + Math.sin(this.angle) * dist,
    };
  }

  get dead() {
    return this.hp <= 0;
  }

  draw(ctx) {
    // Blink during invincibility
    if (this.invincible > 0 && Math.floor(this.invincible / 4) % 2 === 0) return;

    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.angle);

    const T = TILE;
    const legOffset = this._walkFrame === 0 ? 0 : T * 0.5;

    // Shadow
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.beginPath();
    ctx.ellipse(2, 4, T * 2.5, T * 1.2, 0, 0, Math.PI * 2);
    ctx.fill();

    // Legs
    ctx.fillStyle = COLORS.PLAYER_DARK;
    ctx.fillRect(-T * 1.5, T * 1.5 + legOffset,        T * 1.2, T * 2);  // left leg
    ctx.fillRect( T * 0.3, T * 1.5 + (T * 0.5 - legOffset), T * 1.2, T * 2);  // right leg

    // Body
    ctx.fillStyle = COLORS.PLAYER;
    ctx.fillRect(-T * 2, -T * 2, T * 4, T * 3.5);

    // Chest highlight
    ctx.fillStyle = '#66f5ff';
    ctx.fillRect(-T * 1.5, -T * 1.8, T * 1.2, T * 1);

    // Head
    ctx.fillStyle = COLORS.PLAYER;
    ctx.fillRect(-T * 1.2, -T * 3.5, T * 2.4, T * 1.8);

    // Visor / eyes
    ctx.fillStyle = '#001a33';
    ctx.fillRect(-T * 0.9, -T * 3.2, T * 1.8, T * 0.8);
    ctx.fillStyle = '#00ffff';
    ctx.fillRect(-T * 0.7, -T * 3.1, T * 0.5, T * 0.6);
    ctx.fillRect( T * 0.2, -T * 3.1, T * 0.5, T * 0.6);

    // Gun arm
    ctx.fillStyle = COLORS.PLAYER_DARK;
    ctx.fillRect(T * 1.5, -T * 0.8, T * 1.2, T * 1.6);

    // Gun barrel
    ctx.fillStyle = COLORS.PLAYER_GUN;
    ctx.fillRect(T * 2,   -T * 0.4, T * 2.5, T * 0.8);

    // Gun tip flash
    ctx.fillStyle = '#ffeb3b';
    ctx.fillRect(T * 4.3, -T * 0.3, T * 0.5, T * 0.6);

    ctx.restore();
  }
}
