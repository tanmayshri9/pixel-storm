class Bullet {
  constructor(x, y, angle, damage, speed) {
    this.x = x;
    this.y = y;
    this.vx = Math.cos(angle) * speed;
    this.vy = Math.sin(angle) * speed;
    this.damage = damage;
    this.lifetime = BULLET_LIFETIME;
    this._dead = false;
    this.radius = 3;
    // Store trail positions
    this.trail = [];
  }

  update() {
    this.trail.push({ x: this.x, y: this.y });
    if (this.trail.length > 4) this.trail.shift();
    this.x += this.vx;
    this.y += this.vy;
    this.lifetime--;
    if (this.lifetime <= 0 ||
        this.x < -10 || this.x > CANVAS_WIDTH + 10 ||
        this.y < -10 || this.y > CANVAS_HEIGHT + 10) {
      this._dead = true;
    }
  }

  draw(ctx) {
    // Draw trail
    this.trail.forEach((p, i) => {
      const alpha = (i / this.trail.length) * 0.4;
      const size  = (i / this.trail.length) * 4;
      ctx.globalAlpha = alpha;
      ctx.fillStyle = COLORS.BULLET;
      ctx.fillRect(p.x - size / 2, p.y - size / 2, size, size);
    });
    ctx.globalAlpha = 1;

    // Main bullet
    ctx.fillStyle = COLORS.BULLET;
    ctx.fillRect(this.x - 3, this.y - 3, 6, 6);
    // Bright center
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(this.x - 1, this.y - 1, 2, 2);
  }

  markDead() {
    this._dead = true;
  }

  get dead() {
    return this._dead;
  }
}
