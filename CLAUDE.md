# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Quick Start

**To run the game locally:**
```bash
# Just open in a browser
open index.html
```

No build process, bundler, or dependencies needed. The game runs entirely in the browser with vanilla HTML5 Canvas and JavaScript.

**Live online:**
Game is deployed to GitHub Pages at `https://tanmayshri9.github.io/pixel-storm/`

## Project Structure

```
ClaudeCodeTest/
├── index.html              # Canvas mount, loads all scripts
├── js/
│   ├── constants.js        # Game config (colors, speeds, enemy types, levels)
│   ├── utils.js            # Math helpers (distance, angle, clamp, lerp, etc)
│   ├── audio.js            # AudioManager - Web Audio API synth sounds
│   ├── input.js            # InputManager - keyboard & mouse state
│   ├── particles.js        # Particle system for explosions & effects
│   ├── bullet.js           # Bullet entity
│   ├── player.js           # Player class (movement, aiming, shooting)
│   ├── enemy.js            # Enemy hierarchy (Drone, Brute, Dasher)
│   ├── levelManager.js     # Wave/level definitions and spawn queue
│   ├── game.js             # Core game loop, state machine, collisions, rendering
│   └── main.js             # Bootstrap entry point
```

Script load order in `index.html` matters: constants → utils → managers → entities → orchestrators → main.

## Architecture Overview

### Game Loop (game.js)
- **Main loop:** `requestAnimationFrame` at ~60fps with delta-time capping (max 50ms to prevent spiral-of-death)
- **Update phase:** State-based dispatch to `updateMenu/Playing/LevelComplete/GameOver/Victory`
- **Render phase:** State-based dispatch to `renderMenu/Playing/LevelComplete/GameOver/Victory`
- Uses **state machine** pattern: `MENU → PLAYING → LEVEL_COMPLETE → PLAYING (next level) → VICTORY` or `PLAYING → GAME_OVER → MENU`

### Rendering Pipeline (game.js `renderPlaying`)
1. **Layer 1 - Background:** Dark fill + subtle grid lines
2. **Layer 2 - Game entities:** Enemies, bullets, player (drawn in that order)
3. **Layer 3 - Particles:** Explosions, trails (drawn on top of entities)
4. **Layer 4 - HUD:** HP bar, score, level, ammo (always on top, canvas-space)

All entities use `ctx.save() / translate / rotate / draw / restore()` for local coordinate transforms.

### Input Handling (input.js)
Single source of truth for input state. Game reads from `InputManager` each frame, not event-driven:
- `keys` object tracks which arrow keys are held
- `mouseX/mouseY` (canvas-relative coordinates, scaled for CSS scaling)
- `mouseDown` / `mouseClicked` (the latter is consumed once per frame)

### Collision Detection (game.js `resolveCollisions`)
**Circle-circle checks:**
- **Bullets vs Enemies:** O(bullets × enemies), one bullet hits one enemy then dies
- **Enemies vs Player:** O(enemies), damage scales with enemy speed
- Hitbox radii defined in each entity class (player: 12px, drone: 12px, brute: 24px, dasher: 8px)

### Entity Updates
Each entity has an `update()` method called from `updatePlaying`:
- **Player:** Reads input, updates position, rotates to face mouse, handles firing
- **Enemy:** Moves toward player, updates internal timers (drones pulse, dashers dash)
- **Bullet:** Moves, maintains trail array, checks lifetime
- **Particle:** Moves with gravity, fades out

## Core Systems

### Player (player.js)
- **Movement:** Arrow keys, diagonal normalized to 0.7071
- **Aiming:** Rotates gun to face mouse cursor (uses `angleTo` utility)
- **Firing:** Hold/click to fire; `fireCooldown` tracks reload; ammo limited (starts at 30)
- **Invincibility frames:** 60 frames (1s) of blinking after taking damage
- **Draw:** Procedural pixel-art (cyan body, white gun barrel, rotating based on angle)

### Enemies (enemy.js)
**Hierarchy:** `Enemy` base class → `EnemyDrone`, `EnemyBrute`, `EnemyDasher`

| Type   | HP  | Speed | Score | Behavior                      |
|--------|-----|-------|-------|-------------------------------|
| Drone  | 30  | 1.4   | 10    | Straight charge, pulsing glow |
| Brute  | 100 | 0.8   | 30    | Slow tank, shows HP bar       |
| Dasher | 20  | 1.8   | 20    | Speed bursts (dash cycle)     |

**Boss variant:** Level 5 Brute has 3× HP, larger size, darker color.

### Level System (levelManager.js + constants.js)
**5 levels defined in `constants.js` LEVELS array:**
1. Level 1: 8 Drones (spawn: 2000ms)
2. Level 2: 12 Drones + 1 Brute (spawn: 1600ms)
3. Level 3: 10 Drones + 2 Brutes + 4 Dashers (spawn: 1400ms)
4. Level 4: 15 Drones + 3 Brutes + 6 Dashers (spawn: 1000ms)
5. Level 5: 20 Drones + 1 Boss Brute + 8 Dashers (spawn: 800ms)

**Spawn queue:** Built at level start, each enemy has a delay, queue is shuffled to intermix types. Enemy spawns from a random edge point.

**Between levels:** Player heals +30 HP, ammo refills to 30, score multiplier increases (1x → 3x by level 5).

### Audio (audio.js)
All sounds synthesized via Web Audio API (no audio files). `AudioContext` created lazily on first input (browser security requirement).

**Sounds:**
- `shoot()` — square wave 880→440Hz, 80ms
- `enemyDie()` — noise burst + lowpass sweep
- `playerHit()` — sawtooth chord spike
- `levelUp()` — ascending 4-note arp (C5→E5→G5→C6)
- `gameOver()` — descending chromatic
- `victory()` — ascending arp (C5→G6)

### Particles (particles.js)
**System:** Maintains pool of up to 250 active particles. Each particle has position, velocity, color, life, size.

**Gravity & friction:** Particles fall and slow down (velocity *= 0.97 each frame, vy += 0.04 gravity).

**Spawn functions:**
- `spawnExplosion(x, y, count, colorPalette)` — radial burst
- `spawnMuzzleFlash(x, y, angle, count)` — cone in bullet direction

## How to Extend

### Add a New Enemy Type
1. Define in `ENEMY_TYPES` in `constants.js` (speed, hp, score, size, color)
2. Create subclass in `enemy.js` extending `Enemy`
3. Override `_drawShape(ctx)` for custom visuals
4. Add to level definitions in `constants.js` LEVELS array
5. Instantiate in `levelManager.js` `update()` method (add case to switch)

### Add a New Level
1. Add entry to `LEVELS` array in `constants.js` with enemy composition and spawn interval
2. Increment `totalLevels` in `LevelManager` constructor
3. Tune `scoreMulti` for difficulty progression

### Modify Game Visuals
- **Colors:** Edit `COLORS` object in `constants.js`
- **Entity drawing:** Edit `_drawShape()` or `draw()` in player/enemy/bullet classes
- **HUD rendering:** Edit `renderHUD()` in `game.js`
- **Background grid:** Controlled in `renderBackground()` in `game.js`

### Add Sound Effects
1. Add method to `AudioManager` in `audio.js` using `_playTone()`, `_playFreqSweep()`, or `_playNoise()` helpers
2. Call from appropriate entity or game state (e.g., `audio.mySound()`)

### Adjust Difficulty
- **Player:** `PLAYER_SPEED`, `PLAYER_FIRE_RATE`, `PLAYER_START_AMMO` in `constants.js`
- **Enemies:** Modify ENEMY_TYPES speeds/hp or spawn intervals in LEVELS
- **Collision damage:** Edit damage calculation in `resolveCollisions()` in `game.js`

## Key Implementation Details

### Pixel-Art Drawing
All sprites drawn programmatically using `ctx.fillRect()` at multiples of `TILE` (4px). Each entity rotates its local coordinate space with `ctx.rotate()`.

**Player:** 16×16 cyan block with head, gun barrel, legs (animates walk cycles).
**Drone:** Diamond shape (rotated square) with pulsing glow.
**Brute:** Large blocky square with armor plates and HP bar above.
**Dasher:** Elongated purple rectangle with fins and dash trail.

### Game State Transitions
```
MENU       → mouseClicked on Play button      → PLAYING
PLAYING    → levelMgr.isLevelComplete()       → LEVEL_COMPLETE or VICTORY
PLAYING    → player.hp <= 0                   → GAME_OVER
LEVEL_COMPLETE → 2.5s elapsed or mouseClicked → PLAYING (next level)
GAME_OVER  → mouseClicked                     → MENU
VICTORY    → mouseClicked                     → MENU
```

### Common Bugs & Pitfalls
- **Diagonal speed:** Player movement normalizes diagonal to 0.7071 to prevent faster diagonal movement
- **Collision early-exit:** Bullets only hit ONE enemy per frame (break after match), prevents one bullet multi-kill
- **i-frames:** Player invincible for 60 frames after taking damage (prevent instant chain-death)
- **Delta-time capping:** Game loop caps dt at 50ms to prevent spiral-of-death if tab loses focus

## Deployment

**GitHub Pages:**
Push to `origin/master`, Pages auto-deploys on push. Live at `https://tanmayshri9.github.io/pixel-storm/`.

**Testing locally:**
Open `index.html` directly in browser or serve via `python -m http.server` to test on other devices on same network.
