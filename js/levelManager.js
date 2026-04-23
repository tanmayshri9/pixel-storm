class LevelManager {
  constructor() {
    this.currentLevel = 1;
    this.totalLevels = LEVELS.length;
    this.spawnQueue = [];
    this.spawnTimer = 0;
    this.scoreMulti = 1;
  }

  startLevel(levelIndex) {
    const def = LEVELS[levelIndex];
    this.scoreMulti = def.scoreMulti;
    this.spawnQueue = [];

    let delay = 800;
    def.enemies.forEach(group => {
      for (let i = 0; i < group.count; i++) {
        this.spawnQueue.push({
          type: group.type,
          isBoss: group.boss && i === 0,  // only first spawn of a boss group is the boss
          delay: delay + Math.random() * 300,
        });
        delay += def.spawnInterval + (Math.random() - 0.5) * 400;
      }
    });

    // Shuffle to intermix enemy types
    for (let i = this.spawnQueue.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [this.spawnQueue[i], this.spawnQueue[j]] = [this.spawnQueue[j], this.spawnQueue[i]];
    }

    this.spawnTimer = this.spawnQueue[0] ? this.spawnQueue[0].delay : 0;
  }

  update(dt, enemies) {
    if (this.spawnQueue.length === 0) return;

    this.spawnTimer -= dt;
    if (this.spawnTimer <= 0) {
      const entry = this.spawnQueue.shift();
      const pos = randomEdgePoint(CANVAS_WIDTH, CANVAS_HEIGHT, 20);

      let enemy;
      switch (entry.type) {
        case 'DRONE':  enemy = new EnemyDrone(pos.x, pos.y);              break;
        case 'BRUTE':  enemy = new EnemyBrute(pos.x, pos.y, entry.isBoss); break;
        case 'DASHER': enemy = new EnemyDasher(pos.x, pos.y);             break;
      }
      if (enemy) enemies.push(enemy);

      if (this.spawnQueue.length > 0) {
        this.spawnTimer = this.spawnQueue[0].delay;
      }
    }
  }

  isLevelComplete(enemies) {
    return this.spawnQueue.length === 0 && enemies.length === 0;
  }

  get allLevelsComplete() {
    return this.currentLevel > this.totalLevels;
  }

  nextLevel(player) {
    this.currentLevel++;
    if (player) {
      player.ammo = PLAYER_START_AMMO;
      player.hp   = clamp(player.hp + 30, 0, player.maxHp);
    }
  }
}
