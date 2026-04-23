const CANVAS_WIDTH  = 800;
const CANVAS_HEIGHT = 600;
const TILE = 4;

const COLORS = {
  BG:           '#0d0d1a',
  BG_GRID:      '#111128',
  PLAYER:       '#00e5ff',
  PLAYER_DARK:  '#0099bb',
  PLAYER_GUN:   '#ffffff',
  BULLET:       '#ffeb3b',
  BULLET_TRAIL: 'rgba(255,235,59,0.3)',
  HUD_TEXT:     '#00e5ff',
  HUD_BAR_BG:   '#222244',
  HP_HIGH:      '#00e676',
  HP_MED:       '#ffee58',
  HP_LOW:       '#ff1744',
  ENEMY_DRONE:  '#ff4444',
  ENEMY_BRUTE:  '#ff8800',
  ENEMY_DASHER: '#cc00ff',
  PARTICLE_FIRE:  ['#ff4500','#ff8c00','#ffd700','#ffffff'],
  PARTICLE_SPARK: ['#00e5ff','#ffffff','#a0cfff','#ffeb3b'],
  PARTICLE_PURPLE:['#cc00ff','#ff66ff','#ffffff','#aa00ee'],
};

const PLAYER_SPEED     = 3;
const PLAYER_MAX_HP    = 100;
const PLAYER_FIRE_RATE = 180;  // ms between shots
const PLAYER_START_AMMO = 30;

const BULLET_SPEED    = 9;
const BULLET_DAMAGE   = 25;
const BULLET_LIFETIME = 80;  // frames

const ENEMY_TYPES = {
  DRONE:  { speed: 1.4, hp: 30,  score: 10, size: 2, color: COLORS.ENEMY_DRONE  },
  BRUTE:  { speed: 0.8, hp: 100, score: 30, size: 4, color: COLORS.ENEMY_BRUTE  },
  DASHER: { speed: 1.8, hp: 20,  score: 20, size: 2, color: COLORS.ENEMY_DASHER },
};

const LEVELS = [
  { enemies: [{type:'DRONE', count:8}],                                               spawnInterval:2000, scoreMulti:1.0 },
  { enemies: [{type:'DRONE', count:12}, {type:'BRUTE', count:1}],                     spawnInterval:1600, scoreMulti:1.2 },
  { enemies: [{type:'DRONE', count:10}, {type:'BRUTE', count:2}, {type:'DASHER', count:4}],  spawnInterval:1400, scoreMulti:1.5 },
  { enemies: [{type:'DRONE', count:15}, {type:'BRUTE', count:3}, {type:'DASHER', count:6}],  spawnInterval:1000, scoreMulti:2.0 },
  { enemies: [{type:'DRONE', count:20}, {type:'BRUTE', count:1, boss:true}, {type:'DASHER', count:8}], spawnInterval:800, scoreMulti:3.0 },
];
