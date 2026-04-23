class Particle {
  constructor(x, y, vx, vy, color, life, size) {
    this.x = x;
    this.y = y;
    this.vx = vx;
    this.vy = vy;
    this.color = color;
    this.life = life;
    this.maxLife = life;
    this.size = size;
  }

  update() {
    this.x  += this.vx;
    this.y  += this.vy;
    this.vy += 0.04;  // gravity
    this.vx *= 0.97;  // friction
    this.life--;
  }

  draw(ctx) {
    const ratio = this.life / this.maxLife;
    ctx.globalAlpha = ratio;
    ctx.fillStyle = this.color;
    const s = this.size * ratio;
    ctx.fillRect(this.x - s / 2, this.y - s / 2, s, s);
    ctx.globalAlpha = 1;
  }

  get dead() {
    return this.life <= 0;
  }
}

class ParticleSystem {
  constructor() {
    this.particles = [];
    this.MAX = 250;
  }

  spawnExplosion(x, y, count, colorPalette) {
    for (let i = 0; i < count; i++) {
      if (this.particles.length >= this.MAX) break;
      const angle = Math.random() * Math.PI * 2;
      const speed = 1 + Math.random() * 4.5;
      const color = colorPalette[Math.floor(Math.random() * colorPalette.length)];
      const life  = 20 + Math.floor(Math.random() * 30);
      const size  = 3 + Math.random() * 5;
      this.particles.push(new Particle(
        x, y,
        Math.cos(angle) * speed,
        Math.sin(angle) * speed,
        color, life, size
      ));
    }
  }

  spawnMuzzleFlash(x, y, angle, count) {
    count = count || 5;
    for (let i = 0; i < count; i++) {
      if (this.particles.length >= this.MAX) break;
      const spread = (Math.random() - 0.5) * 0.6;
      const a = angle + spread;
      const speed = 2 + Math.random() * 3;
      const color = Math.random() > 0.5 ? '#ffeb3b' : '#ffffff';
      this.particles.push(new Particle(
        x, y,
        Math.cos(a) * speed,
        Math.sin(a) * speed,
        color,
        8 + Math.floor(Math.random() * 8),
        2 + Math.random() * 3
      ));
    }
  }

  update() {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      this.particles[i].update();
      if (this.particles[i].dead) this.particles.splice(i, 1);
    }
  }

  draw(ctx) {
    this.particles.forEach(p => p.draw(ctx));
  }
}
