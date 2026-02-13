window.initGame = function() {
// ============================================
// SELEN'S QUEST - A Valentine's Day Game 💕
// ============================================

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const W = 400, H = 250;

// Game state
let gameState = 'title'; // title, charSelect, story, playing, levelComplete, gameOver, ending
let currentLevel = 0;
let selectedChar = 'selen'; // 'selen' or 'halil'
let lives = 5;
let score = 0;
let cameraX = 0;
let storyTimer = 0;
let endingTimer = 0;
let deathTimer = 0;
let flashTimer = 0;
let shakeTimer = 0;
let particles = [];
let floatingTexts = [];
let transitionAlpha = 0;
let transitioning = false;
let transitionCallback = null;

// Input
const keys = {};
window.addEventListener('keydown', e => { keys[e.code] = true; if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code)) e.preventDefault(); });
window.addEventListener('keyup', e => { keys[e.code] = false; });

let mobileLeft = false, mobileRight = false, mobileJump = false;

// Mobile control buttons
const btnLeft = document.getElementById('btnLeft');
const btnRight = document.getElementById('btnRight');
const btnJump = document.getElementById('btnJump');

function setupBtn(btn, onDown, onUp) {
  btn.addEventListener('touchstart', e => { e.preventDefault(); onDown(); btn.classList.add('active'); });
  btn.addEventListener('touchend', e => { e.preventDefault(); onUp(); btn.classList.remove('active'); });
  btn.addEventListener('touchcancel', e => { onUp(); btn.classList.remove('active'); });
  btn.addEventListener('mousedown', e => { e.preventDefault(); onDown(); btn.classList.add('active'); });
  btn.addEventListener('mouseup', e => { onUp(); btn.classList.remove('active'); });
  btn.addEventListener('mouseleave', e => { onUp(); btn.classList.remove('active'); });
}
setupBtn(btnLeft, () => { mobileLeft = true; }, () => { mobileLeft = false; });
setupBtn(btnRight, () => { mobileRight = true; }, () => { mobileRight = false; });
setupBtn(btnJump, () => { mobileJump = true; }, () => { mobileJump = false; });

// Click/touch to advance screens
canvas.addEventListener('click', e => handleCanvasClick(e));
canvas.addEventListener('touchstart', e => { e.preventDefault(); handleCanvasClick(e); });

function handleCanvasClick(e) {
  if (gameState === 'charSelect') {
    // Get click position relative to canvas
    const rect = canvas.getBoundingClientRect();
    const scaleX = W / rect.width;
    const scaleY = H / rect.height;
    let clickX, clickY;

    if (e.touches && e.touches.length > 0) {
      clickX = (e.touches[0].clientX - rect.left) * scaleX;
      clickY = (e.touches[0].clientY - rect.top) * scaleY;
    } else {
      clickX = (e.clientX - rect.left) * scaleX;
      clickY = (e.clientY - rect.top) * scaleY;
    }

    // Check if clicked on Selen (left side)
    if (clickX < W / 2 && clickY > 80 && clickY < 180) {
      selectedChar = 'selen';
      startTransition(() => { gameState = 'story'; storyTimer = 0; });
    }
    // Check if clicked on Halil (right side)
    else if (clickX >= W / 2 && clickY > 80 && clickY < 180) {
      selectedChar = 'halil';
      startTransition(() => { gameState = 'story'; storyTimer = 0; });
    }
    return;
  }
  handleClick(e);
}

function handleClick(e) {
  if (gameState === 'title') { startTransition(() => { gameState = 'charSelect'; }); }
  else if (gameState === 'charSelect') {
    // Character selection handled by click position
    return;
  }
  else if (gameState === 'story') { startTransition(() => { gameState = 'playing'; initLevel(currentLevel); }); }
  else if (gameState === 'levelComplete') { 
    currentLevel++;
    if (currentLevel >= levels.length) {
      startTransition(() => { gameState = 'ending'; endingTimer = 0; });
    } else {
      startTransition(() => { gameState = 'story'; storyTimer = 0; });
    }
  }
  else if (gameState === 'gameOver') { 
    lives = 5; currentLevel = 0; score = 0;
    startTransition(() => { gameState = 'title'; });
  }
  else if (gameState === 'ending') {
    if (endingTimer > 180) {
      lives = 5; currentLevel = 0; score = 0;
      startTransition(() => { gameState = 'title'; });
    }
  }
}

function startTransition(cb) {
  transitioning = true;
  transitionAlpha = 0;
  transitionCallback = cb;
}

// ============================================
// COLORS & PALETTES
// ============================================
const palettes = [
  { // Forest
    sky: '#1a4a2e', bg: '#0d2818', ground: '#2d5a1e', groundDark: '#1a3d12',
    platform: '#5a3a1e', platformLight: '#7a5a3e', accent: '#ff69b4',
    enemy: '#8b0000', text: '#ffdd44'
  },
  { // City
    sky: '#1a1a3e', bg: '#0d0d28', ground: '#4a4a5a', groundDark: '#3a3a4a',
    platform: '#5a5a6a', platformLight: '#7a7a8a', accent: '#ff69b4',
    enemy: '#cc4400', text: '#44ddff'
  },
  { // Cave
    sky: '#0a0a15', bg: '#050510', ground: '#3a2a4a', groundDark: '#2a1a3a',
    platform: '#4a3a5a', platformLight: '#6a5a7a', accent: '#ff69b4',
    enemy: '#00cc66', text: '#ff88ff'
  },
  { // Castle
    sky: '#2a1020', bg: '#150810', ground: '#5a3040', groundDark: '#4a2030',
    platform: '#6a4050', platformLight: '#8a6070', accent: '#ff69b4',
    enemy: '#ff4444', text: '#ffaa00'
  }
];

// ============================================
// LEVEL DATA
// ============================================
const levels = [
  { // Level 1 - Forest - Gırgır
    name: "Mystic Forest",
    cat: "Gırgır",
    storyText: ["Selen's cat Gırgır", "got lost in the mystic forest!", "", "She must brave the dangers", "to find her furry friend..."],
    completeText: ["Gırgır is rescued!", "Meow! 🐱", "", "But Tarçın is missing too..."],
    width: 2400,
    platforms: [
      // Ground segments with gaps
      {x:0,y:210,w:300,h:40},{x:350,y:210,w:200,h:40},{x:600,y:210,w:400,h:40},
      {x:1050,y:210,w:300,h:40},{x:1400,y:210,w:250,h:40},{x:1700,y:210,w:300,h:40},
      {x:2050,y:210,w:350,h:40},
      // Floating platforms
      {x:150,y:160,w:80,h:12},{x:300,y:130,w:80,h:12},{x:450,y:150,w:80,h:12},
      {x:650,y:140,w:100,h:12},{x:800,y:110,w:80,h:12},
      {x:1000,y:160,w:80,h:12},{x:1150,y:130,w:80,h:12},
      {x:1350,y:150,w:80,h:12},{x:1500,y:120,w:100,h:12},
      {x:1680,y:140,w:80,h:12},{x:1850,y:160,w:80,h:12},
      {x:2000,y:130,w:80,h:12},{x:2150,y:100,w:100,h:12},
    ],
    ceilingObstacles: [
      {x:200,y:0,w:40,h:70},{x:500,y:0,w:50,h:60},{x:750,y:0,w:40,h:80},
      {x:1100,y:0,w:50,h:65},{x:1500,y:0,w:40,h:75},{x:1900,y:0,w:50,h:60},
      {x:2100,y:0,w:40,h:70},
    ],
    enemies: [
      {x:400,y:194,w:16,h:16,range:80,speed:0.5},
      {x:700,y:194,w:16,h:16,range:100,speed:0.7},
      {x:1100,y:194,w:16,h:16,range:60,speed:0.6},
      {x:1500,y:194,w:16,h:16,range:80,speed:0.8},
      {x:1800,y:194,w:16,h:16,range:90,speed:0.5},
      {x:2100,y:194,w:16,h:16,range:70,speed:0.6},
    ],
    hearts: [
      {x:170,y:140},{x:320,y:110},{x:670,y:120},{x:820,y:90},
      {x:1170,y:110},{x:1520,y:100},{x:1870,y:140},{x:2170,y:80},
    ],
    catPos: {x:2300,y:190},
  },
  { // Level 2 - City - Tarçın
    name: "Crazy City",
    cat: "Tarçın",
    storyText: ["Tarçın is lost in", "the city streets!", "", "Traffic, construction, and", "crazy pigeons everywhere..."],
    completeText: ["Tarçın is rescued!", "Purrr! 🐱", "", "But where is Tuco?!"],
    width: 2600,
    platforms: [
      {x:0,y:210,w:250,h:40},{x:300,y:210,w:200,h:40},{x:560,y:210,w:300,h:40},
      {x:920,y:210,w:250,h:40},{x:1230,y:210,w:200,h:40},{x:1500,y:210,w:300,h:40},
      {x:1860,y:210,w:250,h:40},{x:2170,y:210,w:430,h:40},
      // Buildings/platforms
      {x:100,y:160,w:70,h:12},{x:250,y:130,w:70,h:12},{x:400,y:155,w:90,h:12},
      {x:580,y:125,w:70,h:12},{x:730,y:145,w:80,h:12},{x:900,y:110,w:70,h:12},
      {x:1050,y:155,w:80,h:12},{x:1200,y:130,w:70,h:12},{x:1380,y:150,w:80,h:12},
      {x:1550,y:120,w:90,h:12},{x:1700,y:145,w:70,h:12},{x:1850,y:115,w:80,h:12},
      {x:2050,y:140,w:80,h:12},{x:2200,y:110,w:100,h:12},{x:2400,y:150,w:80,h:12},
    ],
    ceilingObstacles: [
      {x:180,y:0,w:45,h:65},{x:450,y:0,w:50,h:55},{x:700,y:0,w:40,h:75},
      {x:1000,y:0,w:45,h:60},{x:1300,y:0,w:50,h:70},{x:1600,y:0,w:40,h:65},
      {x:1900,y:0,w:45,h:55},{x:2200,y:0,w:50,h:70},
    ],
    enemies: [
      {x:350,y:194,w:16,h:16,range:70,speed:0.6},
      {x:620,y:194,w:16,h:16,range:90,speed:0.8},
      {x:950,y:194,w:16,h:16,range:60,speed:0.7},
      {x:1260,y:194,w:16,h:16,range:80,speed:0.9},
      {x:1550,y:194,w:16,h:16,range:100,speed:0.6},
      {x:1900,y:194,w:16,h:16,range:70,speed:0.8},
      {x:2200,y:194,w:16,h:16,range:80,speed:0.7},
    ],
    hearts: [
      {x:120,y:140},{x:270,y:110},{x:600,y:105},{x:910,y:90},
      {x:1220,y:110},{x:1570,y:100},{x:1860,y:95},{x:2220,y:90},
    ],
    catPos: {x:2500,y:190},
  },
  { // Level 3 - Cave - Tuco
    name: "Dark Cave",
    cat: "Tuco",
    storyText: ["Tuco has fallen into", "a deep dark cave!", "", "It's dangerous to go", "through the darkness..."],
    completeText: ["Tuco is rescued!", "Hrrr! 🐱", "", "But your boyfriend is", "still trapped in the castle!"],
    width: 2800,
    platforms: [
      {x:0,y:210,w:200,h:40},{x:260,y:210,w:180,h:40},{x:500,y:210,w:250,h:40},
      {x:810,y:210,w:200,h:40},{x:1070,y:210,w:180,h:40},{x:1310,y:210,w:250,h:40},
      {x:1620,y:210,w:200,h:40},{x:1880,y:210,w:180,h:40},{x:2120,y:210,w:250,h:40},
      {x:2430,y:210,w:370,h:40},
      // Stalactite platforms
      {x:80,y:155,w:70,h:12},{x:230,y:125,w:70,h:12},{x:400,y:150,w:80,h:12},
      {x:560,y:120,w:70,h:12},{x:720,y:145,w:80,h:12},{x:870,y:110,w:70,h:12},
      {x:1030,y:150,w:70,h:12},{x:1200,y:125,w:80,h:12},{x:1370,y:145,w:70,h:12},
      {x:1530,y:115,w:80,h:12},{x:1700,y:140,w:70,h:12},{x:1850,y:110,w:70,h:12},
      {x:2020,y:150,w:80,h:12},{x:2200,y:120,w:80,h:12},{x:2400,y:100,w:100,h:12},
    ],
    ceilingObstacles: [
      {x:150,y:0,w:35,h:80},{x:380,y:0,w:40,h:70},{x:600,y:0,w:35,h:85},
      {x:830,y:0,w:40,h:75},{x:1050,y:0,w:35,h:80},{x:1350,y:0,w:40,h:70},
      {x:1600,y:0,w:35,h:85},{x:1850,y:0,w:40,h:75},{x:2100,y:0,w:35,h:80},
      {x:2350,y:0,w:40,h:65},
    ],
    enemies: [
      {x:300,y:194,w:16,h:16,range:60,speed:0.7},
      {x:550,y:194,w:16,h:16,range:80,speed:0.8},
      {x:850,y:194,w:16,h:16,range:70,speed:0.9},
      {x:1100,y:194,w:16,h:16,range:60,speed:0.7},
      {x:1400,y:194,w:16,h:16,range:80,speed:0.8},
      {x:1650,y:194,w:16,h:16,range:70,speed:0.9},
      {x:1920,y:194,w:16,h:16,range:60,speed:0.7},
      {x:2200,y:194,w:16,h:16,range:80,speed:0.8},
    ],
    hearts: [
      {x:100,y:135},{x:250,y:105},{x:580,y:100},{x:740,y:125},
      {x:1050,y:130},{x:1380,y:125},{x:1710,y:120},{x:2000,y:130},
      {x:2420,y:80},
    ],
    catPos: {x:2700,y:190},
  },
  { // Level 4 - Castle - Boyfriend (Final)
    name: "Love Castle",
    cat: "Your Love",
    storyText: ["All 3 cats are saved!", "", "But your boyfriend is", "still trapped in the castle!", "", "Final mission: Rescue him!"],
    completeText: [],
    width: 3000,
    platforms: [
      {x:0,y:210,w:200,h:40},{x:260,y:210,w:150,h:40},{x:470,y:210,w:200,h:40},
      {x:730,y:210,w:180,h:40},{x:970,y:210,w:200,h:40},{x:1230,y:210,w:150,h:40},
      {x:1440,y:210,w:200,h:40},{x:1700,y:210,w:180,h:40},{x:1940,y:210,w:200,h:40},
      {x:2200,y:210,w:150,h:40},{x:2410,y:210,w:200,h:40},{x:2670,y:210,w:330,h:40},
      // Castle platforms
      {x:80,y:155,w:70,h:12},{x:220,y:120,w:70,h:12},{x:380,y:145,w:80,h:12},
      {x:530,y:115,w:70,h:12},{x:680,y:140,w:80,h:12},{x:830,y:105,w:70,h:12},
      {x:980,y:145,w:80,h:12},{x:1130,y:120,w:70,h:12},{x:1300,y:140,w:80,h:12},
      {x:1460,y:110,w:70,h:12},{x:1620,y:145,w:80,h:12},{x:1780,y:115,w:70,h:12},
      {x:1940,y:140,w:80,h:12},{x:2100,y:105,w:70,h:12},{x:2300,y:135,w:80,h:12},
      {x:2480,y:110,w:80,h:12},{x:2650,y:80,w:100,h:12},
    ],
    ceilingObstacles: [
      {x:160,y:0,w:40,h:75},{x:400,y:0,w:45,h:65},{x:650,y:0,w:40,h:80},
      {x:900,y:0,w:45,h:70},{x:1150,y:0,w:40,h:75},{x:1400,y:0,w:45,h:65},
      {x:1650,y:0,w:40,h:80},{x:1900,y:0,w:45,h:70},{x:2150,y:0,w:40,h:75},
      {x:2400,y:0,w:45,h:65},{x:2700,y:0,w:40,h:55},
    ],
    enemies: [
      {x:300,y:194,w:16,h:16,range:60,speed:0.8},
      {x:520,y:194,w:16,h:16,range:80,speed:0.9},
      {x:780,y:194,w:16,h:16,range:70,speed:0.7},
      {x:1020,y:194,w:16,h:16,range:60,speed:0.9},
      {x:1280,y:194,w:16,h:16,range:80,speed:0.8},
      {x:1500,y:194,w:16,h:16,range:70,speed:1.0},
      {x:1750,y:194,w:16,h:16,range:60,speed:0.9},
      {x:2000,y:194,w:16,h:16,range:80,speed:0.8},
      {x:2250,y:194,w:16,h:16,range:70,speed:1.0},
      {x:2500,y:194,w:16,h:16,range:60,speed:0.9},
    ],
    hearts: [
      {x:100,y:135},{x:240,y:100},{x:540,y:95},{x:700,y:120},
      {x:990,y:125},{x:1310,y:120},{x:1630,y:125},{x:1950,y:120},
      {x:2120,y:85},{x:2500,y:90},{x:2670,y:60},
    ],
    catPos: {x:2900,y:190},
  }
];

// ============================================
// PLAYER
// ============================================
const player = {
  x: 30, y: 180, w: 14, h: 20,
  vx: 0, vy: 0,
  onGround: false,
  facing: 1,
  frame: 0,
  frameTimer: 0,
  invincible: 0,
  dead: false,
  jumps: 0,
  maxJumps: 2,
  jumpPressed: false,
};

function resetPlayer() {
  player.x = 30; player.y = 180;
  player.vx = 0; player.vy = 0;
  player.onGround = false;
  player.facing = 1; player.frame = 0;
  player.invincible = 0; player.dead = false;
  player.jumps = 0; player.jumpPressed = false;
}

// ============================================
// LEVEL STATE
// ============================================
let levelEnemies = [];
let levelHearts = [];
let levelPlatforms = [];
let levelCeiling = [];
let levelCat = null;
let catCollected = false;

function initLevel(idx) {
  const lvl = levels[idx];
  resetPlayer();
  cameraX = 0;
  catCollected = false;
  particles = [];
  floatingTexts = [];
  
  levelPlatforms = lvl.platforms.map(p => ({...p}));
  levelCeiling = lvl.ceilingObstacles.map(c => ({...c}));
  levelEnemies = lvl.enemies.map(e => ({...e, startX: e.x, dir: 1}));
  levelHearts = lvl.hearts.map(h => ({...h, collected: false, bobOffset: Math.random() * Math.PI * 2}));
  levelCat = {...lvl.catPos, rescued: false, bobOffset: 0};
}

// ============================================
// PHYSICS & COLLISION
// ============================================
const GRAVITY = 0.35;
const JUMP_FORCE = -6.5;
const MOVE_SPEED = 1.8;
const FRICTION = 0.82;

function rectCollision(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

function updatePlayer() {
  if (player.dead) return;
  
  // Input
  const left = keys['ArrowLeft'] || keys['KeyA'] || mobileLeft;
  const right = keys['ArrowRight'] || keys['KeyD'] || mobileRight;
  const jump = keys['Space'] || keys['ArrowUp'] || keys['KeyW'] || mobileJump;
  
  if (left) { player.vx -= 0.4; player.facing = -1; }
  if (right) { player.vx += 0.4; player.facing = 1; }
  
  player.vx *= FRICTION;
  if (Math.abs(player.vx) > MOVE_SPEED) player.vx = MOVE_SPEED * Math.sign(player.vx);
  if (Math.abs(player.vx) < 0.1) player.vx = 0;
  
  // Jump (double jump support)
  if (jump && !player.jumpPressed && player.jumps < player.maxJumps) {
    const force = player.jumps === 0 ? JUMP_FORCE : JUMP_FORCE * 0.85;
    player.vy = force;
    player.onGround = false;
    player.jumps++;
    player.jumpPressed = true;
    spawnParticles(player.x + player.w/2, player.y + player.h, player.jumps === 2 ? '#ff69b4' : '#fff', 4 + player.jumps * 2);
  }
  if (!jump) player.jumpPressed = false;
  
  // Gravity
  player.vy += GRAVITY;
  if (player.vy > 8) player.vy = 8;
  
  // Move X
  player.x += player.vx;
  for (const p of levelPlatforms) {
    if (rectCollision(player, p)) {
      if (player.vx > 0) player.x = p.x - player.w;
      else if (player.vx < 0) player.x = p.x + p.w;
      player.vx = 0;
    }
  }
  
  // Move Y
  player.y += player.vy;
  player.onGround = false;
  
  for (const p of levelPlatforms) {
    if (rectCollision(player, p)) {
      if (player.vy > 0) {
        player.y = p.y - player.h;
        player.vy = 0;
        player.onGround = true;
        player.jumps = 0;
      } else if (player.vy < 0) {
        player.y = p.y + p.h;
        player.vy = 0;
      }
    }
  }
  
  // Ceiling obstacles
  for (const c of levelCeiling) {
    if (rectCollision(player, c)) {
      if (player.vy < 0) {
        player.y = c.y + c.h;
        player.vy = 1;
        hurtPlayer();
      }
    }
  }
  
  // Fall off screen
  if (player.y > H + 20) {
    hurtPlayer(true);
  }
  
  // Bounds
  if (player.x < 0) player.x = 0;
  if (player.x > levels[currentLevel].width - player.w) player.x = levels[currentLevel].width - player.w;
  
  // Animation
  if (Math.abs(player.vx) > 0.3) {
    player.frameTimer++;
    if (player.frameTimer > 6) { player.frame = (player.frame + 1) % 4; player.frameTimer = 0; }
  } else {
    player.frame = 0;
  }
  
  // Invincibility
  if (player.invincible > 0) player.invincible--;
  
  // Enemies
  for (const e of levelEnemies) {
    if (rectCollision(player, {x:e.x,y:e.y,w:e.w,h:e.h})) {
      // Jump on top to kill
      if (player.vy > 0 && player.y + player.h - 4 < e.y + 4) {
        e.dead = true;
        player.vy = -4;
        score += 100;
        spawnParticles(e.x + e.w/2, e.y, '#ff4444', 8);
        floatingTexts.push({x: e.x, y: e.y - 10, text: '+100', timer: 40, color: '#ffdd44'});
      } else {
        hurtPlayer();
      }
    }
  }
  
  // Hearts
  for (const h of levelHearts) {
    if (!h.collected && rectCollision(player, {x:h.x-5,y:h.y-5,w:14,h:14})) {
      h.collected = true;
      if (lives < 8) lives++;
      score += 50;
      spawnParticles(h.x, h.y, '#ff69b4', 6);
      floatingTexts.push({x: h.x, y: h.y - 10, text: '♥', timer: 30, color: '#ff69b4'});
    }
  }
  
  // Cat/Boyfriend
  if (levelCat && !levelCat.rescued) {
    if (rectCollision(player, {x:levelCat.x-8,y:levelCat.y-8,w:24,h:24})) {
      levelCat.rescued = true;
      catCollected = true;
      spawnParticles(levelCat.x, levelCat.y, '#ff69b4', 15);
      spawnParticles(levelCat.x, levelCat.y, '#ffdd44', 15);
      score += 500;
      flashTimer = 15;
      
      setTimeout(() => {
        if (currentLevel === levels.length - 1) {
          startTransition(() => { gameState = 'ending'; endingTimer = 0; });
        } else {
          gameState = 'levelComplete';
        }
      }, 800);
    }
  }
}

function hurtPlayer(fell = false) {
  if (player.invincible > 0 || player.dead) return;
  lives--;
  shakeTimer = 10;
  
  if (lives <= 0) {
    player.dead = true;
    player.vy = -5;
    spawnParticles(player.x + player.w/2, player.y + player.h/2, '#ff69b4', 12);
    setTimeout(() => { gameState = 'gameOver'; }, 1500);
    return;
  }
  
  if (fell) {
    player.x = 30; player.y = 160;
    player.vx = 0; player.vy = 0;
    cameraX = 0;
  }
  
  player.invincible = 90;
  spawnParticles(player.x + player.w/2, player.y + player.h/2, '#ff0000', 6);
}

function updateEnemies() {
  for (const e of levelEnemies) {
    if (e.dead) continue;
    e.x += e.speed * e.dir;
    if (e.x > e.startX + e.range || e.x < e.startX - e.range) e.dir *= -1;
  }
}

function updateCamera() {
  const targetX = player.x - W / 3;
  cameraX += (targetX - cameraX) * 0.08;
  if (cameraX < 0) cameraX = 0;
  if (cameraX > levels[currentLevel].width - W) cameraX = levels[currentLevel].width - W;
}

// ============================================
// PARTICLES
// ============================================
function spawnParticles(x, y, color, count) {
  for (let i = 0; i < count; i++) {
    particles.push({
      x, y,
      vx: (Math.random() - 0.5) * 4,
      vy: (Math.random() - 0.5) * 4 - 1,
      life: 20 + Math.random() * 15,
      color, size: 1 + Math.random() * 2
    });
  }
}

function updateParticles() {
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.x += p.vx; p.y += p.vy;
    p.vy += 0.1;
    p.life--;
    if (p.life <= 0) particles.splice(i, 1);
  }
  for (let i = floatingTexts.length - 1; i >= 0; i--) {
    floatingTexts[i].y -= 0.5;
    floatingTexts[i].timer--;
    if (floatingTexts[i].timer <= 0) floatingTexts.splice(i, 1);
  }
}

// ============================================
// DRAWING
// ============================================
let globalTimer = 0;

function drawPixelChar(x, y, facing, frame, invincible) {
  if (invincible > 0 && Math.floor(invincible / 4) % 2 === 0) return;
  
  const px = Math.floor(x - cameraX);
  const py = Math.floor(y);
  
  ctx.save();
  if (facing === -1) {
    ctx.translate(px + player.w, 0);
    ctx.scale(-1, 1);
    px === px; // keep reference
    ctx.translate(0, 0);
    // Draw at 0, py
    drawCharSprite(0, py, frame);
  } else {
    drawCharSprite(px, py, frame);
  }
  ctx.restore();
}

function drawCharSprite(x, y, frame) {
  if (selectedChar === 'halil') {
    drawHalilSprite(x, y, frame);
  } else {
    drawSelenSprite(x, y, frame);
  }
}

function drawEnemy(e) {
  if (e.dead) return;
  const x = Math.floor(e.x - cameraX);
  const y = Math.floor(e.y);
  const pal = palettes[currentLevel];
  const bob = Math.sin(globalTimer * 0.1 + e.startX) * 1;
  
  // Body
  ctx.fillStyle = pal.enemy;
  ctx.fillRect(x+2, y+2+bob, 12, 10);
  ctx.fillRect(x+4, y+bob, 8, 14);
  
  // Eyes (angry)
  ctx.fillStyle = '#fff';
  ctx.fillRect(x+4, y+4+bob, 3, 3);
  ctx.fillRect(x+9, y+4+bob, 3, 3);
  ctx.fillStyle = '#000';
  ctx.fillRect(x+5, y+5+bob, 2, 2);
  ctx.fillRect(x+10, y+5+bob, 2, 2);
  
  // Angry eyebrows
  ctx.fillStyle = '#000';
  ctx.fillRect(x+3, y+3+bob, 4, 1);
  ctx.fillRect(x+9, y+3+bob, 4, 1);
  
  // Feet
  ctx.fillStyle = pal.enemy;
  const ft = Math.sin(globalTimer * 0.15 + e.startX) * 1;
  ctx.fillRect(x+3+ft, y+13+bob, 3, 3);
  ctx.fillRect(x+10-ft, y+13+bob, 3, 3);
}

function drawHeart(x, y, size) {
  ctx.fillStyle = '#ff2266';
  ctx.fillRect(x-size, y-size+1, size, size-1);
  ctx.fillRect(x+1, y-size+1, size, size-1);
  ctx.fillRect(x-size-1, y-1, size*2+3, size);
  ctx.fillRect(x-size, y+size-1, size*2+1, 1);
  ctx.fillRect(x-size+1, y+size, size*2-1, 1);
  ctx.fillRect(x, y+size+1, 1, 1);
}

function drawCat(cat, name) {
  if (cat.rescued) return;
  const x = Math.floor(cat.x - cameraX);
  const y = Math.floor(cat.y) + Math.sin(globalTimer * 0.06) * 2;

  // Determine actual rescue target name for display
  let displayName = name;
  if (name === 'Your Love') {
    displayName = selectedChar === 'selen' ? 'Halil' : 'Selen';
  }

  // Cat body
  const catColors = {
    'Gırgır': '#eeeeff',
    'Tarçın': '#ff6622',
    'Tuco': '#999999',
    'Your Love': '#ff69b4'
  };
  const color = catColors[name] || '#ffaa44';

  if (name === 'Your Love') {
    if (selectedChar === 'selen') {
      // Draw Halil (boyfriend) as rescue target - bald with beret
      ctx.fillStyle = '#ffcc00';
      ctx.fillRect(x+2, y-4, 12, 5);
      ctx.fillRect(x+0, y-2, 16, 3);
      ctx.fillRect(x+5, y-6, 6, 3);
      ctx.fillStyle = '#ddaa00';
      ctx.fillRect(x+1, y-1, 14, 1);
      ctx.fillRect(x+6, y-5, 4, 1);
      ctx.fillStyle = '#FFDAB9';
      ctx.fillRect(x+3, y+0, 10, 8);
      ctx.fillStyle = '#222';
      ctx.fillRect(x+4, y+2, 2, 2);
      ctx.fillRect(x+10, y+2, 2, 2);
      ctx.fillStyle = '#ff6b6b';
      ctx.fillRect(x+6, y+5, 4, 1);
      ctx.fillStyle = '#222';
      ctx.fillRect(x+3, y+8, 10, 8);
    } else {
      // Draw Selen (girlfriend) as rescue target
      ctx.fillStyle = '#cc2222';
      ctx.fillRect(x+1, y-4, 14, 6);
      ctx.fillStyle = '#aa1a1a';
      ctx.fillRect(x, y-1, 3, 10);
      ctx.fillRect(x+13, y-1, 3, 10);
      ctx.fillStyle = '#cc2222';
      ctx.fillRect(x-1, y-1, 2, 8);
      ctx.fillRect(x+15, y-1, 2, 8);
      ctx.fillStyle = '#FFDAB9';
      ctx.fillRect(x+3, y+2, 10, 8);
      ctx.fillStyle = '#222';
      ctx.fillRect(x+4, y+4, 2, 2);
      ctx.fillRect(x+10, y+4, 2, 2);
      ctx.fillStyle = '#ff6b6b';
      ctx.fillRect(x+6, y+7, 4, 1);
      ctx.fillStyle = '#ff4466';
      ctx.fillRect(x+3, y+10, 10, 8);
    }
    // Heart above
    ctx.save();
    const hb = Math.sin(globalTimer * 0.08) * 3;
    drawHeart(x+8, y-17+hb, 3);
    ctx.restore();

    // Name tag for rescue target
    ctx.fillStyle = '#fff';
    ctx.font = '5px "Press Start 2P"';
    ctx.textAlign = 'center';
    ctx.fillText(displayName, x+8, y-22);

    // Exclamation
    if (Math.sin(globalTimer * 0.05) > 0) {
      ctx.fillStyle = '#ffdd44';
      ctx.fillText('!', x+8, y-30);
    }
    return;
  } else {
    // Cat body
    ctx.fillStyle = color;
    ctx.fillRect(x+2, y+4, 12, 8);
    // Head
    ctx.fillRect(x+3, y, 10, 7);
    // Ears
    ctx.fillRect(x+2, y-3, 3, 4);
    ctx.fillRect(x+11, y-3, 3, 4);
    ctx.fillStyle = '#ffccaa';
    ctx.fillRect(x+3, y-2, 1, 2);
    ctx.fillRect(x+12, y-2, 1, 2);
    // Eyes
    ctx.fillStyle = '#000';
    ctx.fillRect(x+5, y+2, 2, 2);
    ctx.fillRect(x+9, y+2, 2, 2);
    // Nose
    ctx.fillStyle = '#ff6688';
    ctx.fillRect(x+7, y+4, 2, 1);
    // Tail
    const tailWag = Math.sin(globalTimer * 0.1) * 2;
    ctx.fillStyle = color;
    ctx.fillRect(x+14, y+4+tailWag, 2, 2);
    ctx.fillRect(x+16, y+2+tailWag, 2, 2);
    ctx.fillRect(x+18, y+tailWag, 2, 2);
  }
  
  // Name tag
  ctx.fillStyle = '#fff';
  ctx.font = '5px "Press Start 2P"';
  ctx.textAlign = 'center';
  ctx.fillText(name, x+8, y-8);
  
  // Exclamation
  if (Math.sin(globalTimer * 0.05) > 0) {
    ctx.fillStyle = '#ffdd44';
    ctx.fillText('!', x+8, y-15);
  }
}

function drawBackground() {
  const pal = palettes[currentLevel];
  
  // Sky gradient
  ctx.fillStyle = pal.sky;
  ctx.fillRect(0, 0, W, H);
  
  // Parallax background elements
  const bgScroll = cameraX * 0.3;
  ctx.fillStyle = pal.bg;
  
  if (currentLevel === 0) {
    // Forest trees
    for (let i = 0; i < 20; i++) {
      const tx = (i * 80 - bgScroll % 80 + 800) % 800 - 50;
      const th = 40 + (i * 17 % 30);
      ctx.fillStyle = '#0d3018';
      ctx.fillRect(tx + 12, H - 60 - th, 8, th + 20);
      ctx.fillStyle = '#1a5028';
      ctx.fillRect(tx, H - 60 - th, 32, 25);
      ctx.fillRect(tx + 4, H - 60 - th - 15, 24, 20);
      ctx.fillRect(tx + 8, H - 60 - th - 25, 16, 15);
    }
  } else if (currentLevel === 1) {
    // City buildings
    for (let i = 0; i < 15; i++) {
      const bx = (i * 60 - bgScroll % 60 + 600) % 600 - 30;
      const bh = 50 + (i * 23 % 60);
      ctx.fillStyle = '#1a1a30';
      ctx.fillRect(bx, H - 50 - bh, 35, bh + 10);
      // Windows
      ctx.fillStyle = '#44446a';
      for (let wy = 0; wy < bh - 10; wy += 12) {
        for (let wx = 4; wx < 30; wx += 10) {
          if (Math.sin(i + wx + wy) > -0.3) {
            ctx.fillStyle = (Math.random() > 0.7) ? '#ffdd44' : '#44446a';
            ctx.fillRect(bx + wx, H - 50 - bh + 5 + wy, 6, 8);
          }
        }
      }
    }
  } else if (currentLevel === 2) {
    // Cave stalactites background
    for (let i = 0; i < 25; i++) {
      const sx = (i * 50 - bgScroll % 50 + 700) % 700 - 20;
      const sh = 15 + (i * 13 % 25);
      ctx.fillStyle = '#1a1028';
      ctx.fillRect(sx, 0, 10 + (i%3)*4, sh);
      // Bottom stalagmites
      ctx.fillRect(sx + 20, H - sh - 40, 8 + (i%4)*3, sh + 10);
    }
  } else if (currentLevel === 3) {
    // Castle towers background
    for (let i = 0; i < 12; i++) {
      const cx = (i * 70 - bgScroll % 70 + 600) % 600 - 30;
      const ch = 60 + (i * 19 % 40);
      ctx.fillStyle = '#20101a';
      ctx.fillRect(cx, H - 50 - ch, 25, ch + 10);
      ctx.fillRect(cx - 5, H - 50 - ch, 35, 6);
      // Battlements
      for (let b = 0; b < 5; b++) {
        ctx.fillRect(cx - 5 + b * 8, H - 56 - ch, 5, 6);
      }
      // Window
      ctx.fillStyle = '#ff446630';
      ctx.fillRect(cx + 8, H - 40 - ch, 8, 12);
    }
  }
}

function drawPlatforms() {
  const pal = palettes[currentLevel];
  
  for (const p of levelPlatforms) {
    const x = Math.floor(p.x - cameraX);
    if (x + p.w < -10 || x > W + 10) continue;
    
    if (p.h > 20) {
      // Ground
      ctx.fillStyle = pal.ground;
      ctx.fillRect(x, p.y, p.w, p.h);
      ctx.fillStyle = pal.groundDark;
      ctx.fillRect(x, p.y + 4, p.w, p.h - 4);
      // Grass/top detail
      ctx.fillStyle = pal.ground;
      ctx.fillRect(x, p.y, p.w, 4);
      // Texture
      ctx.fillStyle = pal.groundDark;
      for (let tx = 0; tx < p.w; tx += 8) {
        if ((tx + p.x) % 16 < 8) {
          ctx.fillRect(x + tx, p.y + 8, 4, 2);
        }
      }
    } else {
      // Floating platform
      ctx.fillStyle = pal.platform;
      ctx.fillRect(x, p.y, p.w, p.h);
      ctx.fillStyle = pal.platformLight;
      ctx.fillRect(x, p.y, p.w, 3);
      ctx.fillStyle = pal.groundDark;
      ctx.fillRect(x + 2, p.y + p.h - 2, p.w - 4, 2);
    }
  }
}

function drawCeilingObstacles() {
  const pal = palettes[currentLevel];
  
  for (const c of levelCeiling) {
    const x = Math.floor(c.x - cameraX);
    if (x + c.w < -10 || x > W + 10) continue;
    
    // Spiky ceiling obstacle
    ctx.fillStyle = currentLevel === 2 ? '#3a2a4a' : '#4a3a2a';
    ctx.fillRect(x, c.y, c.w, c.h);
    
    // Spike tip
    ctx.fillStyle = '#ff4444';
    ctx.fillRect(x + c.w/2 - 2, c.h - 4, 4, 4);
    ctx.fillRect(x + c.w/2 - 1, c.h, 2, 3);
    
    // Danger stripes
    ctx.fillStyle = '#ffaa0040';
    for (let sy = 0; sy < c.h; sy += 6) {
      ctx.fillRect(x, c.y + sy, c.w, 2);
    }
  }
}

function drawHUD() {
  // Lives
  ctx.fillStyle = '#fff';
  ctx.font = '7px "Press Start 2P"';
  ctx.textAlign = 'left';
  
  for (let i = 0; i < lives; i++) {
    drawHeart(14 + i * 14, 14, 3);
  }
  
  // Score
  ctx.fillStyle = '#ffdd44';
  ctx.font = '6px "Press Start 2P"';
  ctx.textAlign = 'right';
  ctx.fillText('SCORE: ' + score, W - 8, 14);
  
  // Level name
  const pal = palettes[currentLevel];
  ctx.fillStyle = pal.text;
  ctx.font = '5px "Press Start 2P"';
  ctx.textAlign = 'center';
  ctx.fillText(levels[currentLevel].name, W/2, 12);
  
  // Cat indicator
  let catName = levels[currentLevel].cat;
  if (catName === 'Your Love') {
    catName = selectedChar === 'selen' ? 'Halil 💕' : 'Selen 💕';
  } else {
    catName = '🐱 ' + catName;
  }
  ctx.fillStyle = '#fff';
  ctx.font = '5px "Press Start 2P"';
  ctx.textAlign = 'center';
  ctx.fillText(catName, W/2, 22);
  
  // Controls guide at bottom with background
  ctx.fillStyle = 'rgba(0,0,0,0.6)';
  ctx.fillRect(0, H - 14, W, 14);
  ctx.fillStyle = '#ffffff';
  ctx.font = '5px "Press Start 2P"';
  ctx.textAlign = 'center';
  ctx.fillText('← → Move   SPACE Jump   x2 SPACE Long Jump', W/2, H - 5);
}

function drawParticles() {
  for (const p of particles) {
    const alpha = p.life / 35;
    ctx.globalAlpha = alpha;
    ctx.fillStyle = p.color;
    ctx.fillRect(Math.floor(p.x - cameraX), Math.floor(p.y), Math.ceil(p.size), Math.ceil(p.size));
  }
  ctx.globalAlpha = 1;
  
  for (const ft of floatingTexts) {
    const alpha = ft.timer / 40;
    ctx.globalAlpha = alpha;
    ctx.fillStyle = ft.color;
    ctx.font = '6px "Press Start 2P"';
    ctx.textAlign = 'center';
    ctx.fillText(ft.text, Math.floor(ft.x - cameraX), Math.floor(ft.y));
  }
  ctx.globalAlpha = 1;
}

// ============================================
// SCREENS
// ============================================
function drawTitle() {
  // Animated background
  ctx.fillStyle = '#0a0a1a';
  ctx.fillRect(0, 0, W, H);
  
  // Stars
  for (let i = 0; i < 50; i++) {
    const sx = (i * 37 + globalTimer * 0.2) % W;
    const sy = (i * 23 + Math.sin(i + globalTimer * 0.02) * 5) % (H - 40);
    ctx.fillStyle = `rgba(255,255,255,${0.3 + Math.sin(i + globalTimer * 0.05) * 0.3})`;
    ctx.fillRect(sx, sy, 1, 1);
  }
  
  // Floating hearts
  for (let i = 0; i < 8; i++) {
    const hx = (i * 50 + 20 + Math.sin(globalTimer * 0.03 + i) * 10) % W;
    const hy = (i * 35 + globalTimer * 0.3) % H;
    ctx.globalAlpha = 0.4 + Math.sin(globalTimer * 0.05 + i) * 0.2;
    drawHeart(hx, hy, 2 + (i % 3));
    ctx.globalAlpha = 1;
  }
  
  // Ground
  ctx.fillStyle = '#1a3d12';
  ctx.fillRect(0, H - 40, W, 40);
  ctx.fillStyle = '#2d5a1e';
  ctx.fillRect(0, H - 40, W, 4);
  
  // Title
  ctx.fillStyle = '#ff69b4';
  ctx.font = '16px "Press Start 2P"';
  ctx.textAlign = 'center';
  ctx.fillText("SELEN'S", W/2, 60);
  ctx.fillStyle = '#ffdd44';
  ctx.fillText("QUEST", W/2, 82);
  
  // Subtitle
  ctx.fillStyle = '#ff69b4';
  ctx.font = '6px "Press Start 2P"';
  ctx.fillText('💕 A Valentine\'s Day Adventure 💕', W/2, 105);
  
  // Selen sprite preview
  drawCharSprite(W/2 - 7, H - 60, Math.floor(globalTimer / 10) % 4);
  
  // 3 cats spread to sides
  const catData = [
    {name: 'Gırgır', color: '#eeeeff', x: 35},
    {name: 'Tarçın', color: '#ff6622', x: W - 80},
    {name: 'Tuco', color: '#999999', x: W - 40}
  ];
  for (const c of catData) {
    const cy = H - 50 + Math.sin(globalTimer * 0.06 + c.x) * 2;
    ctx.fillStyle = c.color;
    ctx.fillRect(c.x, cy+4, 9, 5);
    ctx.fillRect(c.x+1, cy, 7, 5);
    ctx.fillRect(c.x, cy-2, 2, 3);
    ctx.fillRect(c.x+7, cy-2, 2, 3);
    ctx.fillStyle = '#ffaaaa';
    ctx.fillRect(c.x+1, cy-1, 1, 1);
    ctx.fillRect(c.x+7, cy-1, 1, 1);
    ctx.fillStyle = '#000';
    ctx.fillRect(c.x+2, cy+1, 1, 1);
    ctx.fillRect(c.x+5, cy+1, 1, 1);
    ctx.fillStyle = '#ff6688';
    ctx.fillRect(c.x+4, cy+3, 1, 1);
    ctx.fillStyle = c.color;
    ctx.fillRect(c.x+1, cy+8, 2, 2);
    ctx.fillRect(c.x+6, cy+8, 2, 2);
    const tailWag = Math.sin(globalTimer * 0.1 + c.x) * 1;
    ctx.fillRect(c.x+9, cy+4+tailWag, 2, 1);
    ctx.fillRect(c.x+11, cy+3+tailWag, 1, 1);
  }
  
  // Blink text
  // Mission text
  ctx.fillStyle = '#cccccc';
  ctx.font = '5px "Press Start 2P"';
  ctx.fillText('MISSION: Rescue your love!', W/2, 125);
  ctx.fillText('But first, rescue your', W/2, 140);
  ctx.fillText('3 lost cats along the way!', W/2, 152);
  
  // Blinking start text
  if (Math.sin(globalTimer * 0.06) > 0) {
    ctx.fillStyle = '#fff';
    ctx.font = '6px "Press Start 2P"';
    ctx.fillText('CLICK or SPACE to START', W/2, H - 12);
  }
}

function drawCharSelect() {
  ctx.fillStyle = '#0a0a1a';
  ctx.fillRect(0, 0, W, H);

  // Stars background
  for (let i = 0; i < 50; i++) {
    const sx = (i * 37 + globalTimer * 0.1) % W;
    const sy = (i * 23 + Math.sin(i + globalTimer * 0.02) * 5) % (H - 40);
    ctx.fillStyle = `rgba(255,255,255,${0.3 + Math.sin(i + globalTimer * 0.05) * 0.3})`;
    ctx.fillRect(sx, sy, 1, 1);
  }

  // Title
  ctx.fillStyle = '#ff69b4';
  ctx.font = '10px "Press Start 2P"';
  ctx.textAlign = 'center';
  ctx.fillText('SELECT CHARACTER', W/2, 35);

  // Subtitle
  ctx.fillStyle = '#aaa';
  ctx.font = '5px "Press Start 2P"';
  ctx.fillText('Who will rescue whom?', W/2, 55);

  // Selen box (left)
  const selenX = W/4 - 30;
  const charY = 100;

  // Hover effect
  ctx.fillStyle = 'rgba(255,105,180,0.1)';
  ctx.fillRect(selenX - 10, 75, 80, 100);
  ctx.strokeStyle = '#ff69b4';
  ctx.lineWidth = 2;
  ctx.strokeRect(selenX - 10, 75, 80, 100);

  // Draw Selen (larger)
  drawSelenSprite(selenX + 20, charY, Math.floor(globalTimer / 12) % 4);

  ctx.fillStyle = '#ff69b4';
  ctx.font = '6px "Press Start 2P"';
  ctx.textAlign = 'center';
  ctx.fillText('SELEN', selenX + 30, charY + 55);

  ctx.fillStyle = '#aaa';
  ctx.font = '4px "Press Start 2P"';
  ctx.fillText('Rescue Halil', selenX + 30, charY + 68);

  // Halil box (right)
  const halilX = 3*W/4 - 30;

  ctx.fillStyle = 'rgba(255,204,0,0.1)';
  ctx.fillRect(halilX - 10, 75, 80, 100);
  ctx.strokeStyle = '#ffcc00';
  ctx.lineWidth = 2;
  ctx.strokeRect(halilX - 10, 75, 80, 100);

  // Draw Halil (larger)
  drawHalilSprite(halilX + 20, charY, Math.floor(globalTimer / 12) % 4);

  ctx.fillStyle = '#ffcc00';
  ctx.font = '6px "Press Start 2P"';
  ctx.textAlign = 'center';
  ctx.fillText('HALIL', halilX + 30, charY + 55);

  ctx.fillStyle = '#aaa';
  ctx.font = '4px "Press Start 2P"';
  ctx.fillText('Rescue Selen', halilX + 30, charY + 68);

  // Bottom instruction
  if (Math.sin(globalTimer * 0.06) > 0) {
    ctx.fillStyle = '#fff';
    ctx.font = '5px "Press Start 2P"';
    ctx.textAlign = 'center';
    ctx.fillText('CLICK to SELECT', W/2, H - 20);
  }
}

function drawSelenSprite(x, y, frame) {
  // Hair (red, longer)
  ctx.fillStyle = '#cc2222';
  ctx.fillRect(x+1, y-2, 12, 6);
  ctx.fillStyle = '#aa1a1a';
  ctx.fillRect(x, y+1, 3, 10);
  ctx.fillRect(x+11, y+1, 3, 10);
  ctx.fillStyle = '#cc2222';
  ctx.fillRect(x-1, y+1, 2, 8);
  ctx.fillRect(x+13, y+1, 2, 8);
  ctx.fillStyle = '#aa1a1a';
  ctx.fillRect(x-1, y+9, 2, 4);
  ctx.fillRect(x+13, y+9, 2, 4);

  // Face
  ctx.fillStyle = '#FFDAB9';
  ctx.fillRect(x+3, y+4, 8, 7);

  // Eyes
  ctx.fillStyle = '#222';
  ctx.fillRect(x+4, y+6, 2, 2);
  ctx.fillRect(x+8, y+6, 2, 2);

  // Smile
  ctx.fillStyle = '#ff6b6b';
  ctx.fillRect(x+5, y+9, 4, 1);

  // Body (red dress/top)
  ctx.fillStyle = '#ff4466';
  ctx.fillRect(x+3, y+11, 8, 6);
  ctx.fillStyle = '#cc3355';
  ctx.fillRect(x+4, y+11, 6, 1);

  // Arms
  const armOffset = (frame % 2 === 1) ? -1 : 1;
  ctx.fillStyle = '#FFDAB9';
  ctx.fillRect(x+1, y+12 + armOffset, 2, 4);
  ctx.fillRect(x+11, y+12 - armOffset, 2, 4);

  // Legs
  const legAnim = Math.sin(frame * 1.5) * 1;
  ctx.fillStyle = '#3344aa';
  ctx.fillRect(x+4, y+17, 3, 3);
  ctx.fillRect(x+7, y+17, 3, 3);
  // Shoes
  ctx.fillStyle = '#ff69b4';
  ctx.fillRect(x+3 + legAnim, y+19, 4, 2);
  ctx.fillRect(x+7 - legAnim, y+19, 4, 2);
}

function drawHalilSprite(x, y, frame) {
  // Yellow beret (no hair - Halil is bald)
  ctx.fillStyle = '#ffcc00';
  ctx.fillRect(x+2, y-4, 10, 5);
  ctx.fillRect(x+0, y-2, 14, 3);
  // Beret top puff
  ctx.fillRect(x+4, y-6, 6, 3);
  // Beret shadow/detail
  ctx.fillStyle = '#ddaa00';
  ctx.fillRect(x+1, y-1, 12, 1);
  ctx.fillRect(x+5, y-5, 4, 1);

  // Face (directly under beret)
  ctx.fillStyle = '#FFDAB9';
  ctx.fillRect(x+3, y+0, 8, 8);

  // Eyes
  ctx.fillStyle = '#222';
  ctx.fillRect(x+4, y+3, 2, 2);
  ctx.fillRect(x+8, y+3, 2, 2);

  // Smile
  ctx.fillStyle = '#ff6b6b';
  ctx.fillRect(x+5, y+6, 4, 1);

  // Body (blue shirt)
  ctx.fillStyle = '#222';
  ctx.fillRect(x+3, y+8, 8, 7);
  ctx.fillStyle = '#111';
  ctx.fillRect(x+4, y+8, 6, 1);

  // Arms
  const armOffset = (frame % 2 === 1) ? -1 : 1;
  ctx.fillStyle = '#FFDAB9';
  ctx.fillRect(x+1, y+9 + armOffset, 2, 4);
  ctx.fillRect(x+11, y+9 - armOffset, 2, 4);

  // Legs
  const legAnim = Math.sin(frame * 1.5) * 1;
  ctx.fillStyle = '#444';
  ctx.fillRect(x+4, y+15, 3, 3);
  ctx.fillRect(x+7, y+15, 3, 3);
  // Shoes
  ctx.fillStyle = '#222';
  ctx.fillRect(x+3 + legAnim, y+17, 4, 2);
  ctx.fillRect(x+7 - legAnim, y+17, 4, 2);
}

function drawStory() {
  ctx.fillStyle = '#0a0a1a';
  ctx.fillRect(0, 0, W, H);
  
  const pal = palettes[currentLevel];
  
  // Level number
  ctx.fillStyle = pal.text;
  ctx.font = '10px "Press Start 2P"';
  ctx.textAlign = 'center';
  ctx.fillText('LEVEL ' + (currentLevel + 1), W/2, 40);
  
  // Level name
  ctx.fillStyle = pal.accent;
  ctx.font = '8px "Press Start 2P"';
  ctx.fillText(levels[currentLevel].name, W/2, 58);
  
  // Story text
  storyTimer++;
  let lines = levels[currentLevel].storyText;
  const playerName = selectedChar === 'selen' ? 'Selen' : 'Halil';
  const targetName = selectedChar === 'selen' ? 'Halil' : 'Selen';
  const possessive = selectedChar === 'selen' ? 'her' : 'his';
  const pronoun = selectedChar === 'selen' ? 'She' : 'He';

  // Dynamic story text based on selected character
  if (currentLevel === 0) {
    lines = [
      `${playerName}'s cat Gırgır`,
      "got lost in the mystic forest!",
      "",
      `${pronoun} must brave the dangers`,
      `to find ${possessive} furry friend...`
    ];
  } else if (currentLevel === 1) {
    lines = [
      "Tarçın is lost in",
      "the city streets!",
      "",
      "Traffic, construction, and",
      "crazy pigeons everywhere..."
    ];
  } else if (currentLevel === 2) {
    lines = [
      "Tuco has fallen into",
      "a deep dark cave!",
      "",
      "It's dangerous to go",
      "through the darkness..."
    ];
  } else if (currentLevel === 3) {
    lines = [
      "All 3 cats are saved!",
      "",
      `But ${playerName}'s love`,
      `${targetName} is trapped in the castle!`,
      "",
      `Final mission: Rescue ${possessive} love!`
    ];
  }

  ctx.fillStyle = '#fff';
  ctx.font = '6px "Press Start 2P"';
  
  for (let i = 0; i < lines.length; i++) {
    const charCount = Math.max(0, Math.floor((storyTimer - i * 15) / 2));
    const displayText = lines[i].substring(0, charCount);
    ctx.fillText(displayText, W/2, 90 + i * 16);
  }
  
  // Continue prompt
  if (storyTimer > lines.length * 20 + 30) {
    if (Math.sin(globalTimer * 0.06) > 0) {
      ctx.fillStyle = '#ff69b4';
      ctx.font = '5px "Press Start 2P"';
      ctx.fillText('CLICK to CONTINUE', W/2, H - 15);
    }
  }
  
  // Decorative hearts
  for (let i = 0; i < 5; i++) {
    const hx = 30 + i * 85;
    const hy = H - 35 + Math.sin(globalTimer * 0.04 + i) * 5;
    ctx.globalAlpha = 0.3;
    drawHeart(hx, hy, 2);
    ctx.globalAlpha = 1;
  }
}

function drawLevelComplete() {
  ctx.fillStyle = '#0a0a2a';
  ctx.fillRect(0, 0, W, H);
  
  const pal = palettes[currentLevel];
  const lvl = levels[currentLevel];
  
  // Celebration particles
  if (globalTimer % 8 === 0) {
    spawnParticles(Math.random() * W, Math.random() * 30, '#ff69b4', 2);
    spawnParticles(Math.random() * W, Math.random() * 30, '#ffdd44', 2);
  }
  
  // Complete text
  ctx.fillStyle = '#ffdd44';
  ctx.font = '8px "Press Start 2P"';
  ctx.textAlign = 'center';
  ctx.fillText('LEVEL COMPLETE!', W/2, 40);

  const targetName = selectedChar === 'selen' ? 'Halil' : 'Selen';
  let lines = lvl.completeText;

  // Dynamic complete text for level 3
  if (currentLevel === 2) {
    lines = [
      "Tuco is rescued!",
      "Hrrr! 🐱",
      "",
      `But ${targetName} is`,
      "still trapped in the castle!"
    ];
  }
  ctx.fillStyle = '#fff';
  ctx.font = '6px "Press Start 2P"';
  for (let i = 0; i < lines.length; i++) {
    ctx.fillText(lines[i], W/2, 70 + i * 16);
  }
  
  // Cat sprite
  const catColors = {'Gırgır': '#eeeeff', 'Tarçın': '#ff6622', 'Tuco': '#999999'};
  const cc = catColors[lvl.cat] || '#ffaa44';
  const cx = W/2 - 5;
  const cy = 140 + Math.sin(globalTimer * 0.06) * 3;
  ctx.fillStyle = cc;
  ctx.fillRect(cx, cy+4, 9, 5);
  ctx.fillRect(cx+1, cy, 7, 5);
  ctx.fillRect(cx, cy-2, 2, 3);
  ctx.fillRect(cx+7, cy-2, 2, 3);
  ctx.fillStyle = '#ffaaaa';
  ctx.fillRect(cx+1, cy-1, 1, 1);
  ctx.fillRect(cx+7, cy-1, 1, 1);
  ctx.fillStyle = '#000';
  ctx.fillRect(cx+2, cy+1, 1, 1);
  ctx.fillRect(cx+5, cy+1, 1, 1);
  ctx.fillStyle = '#ff6688';
  ctx.fillRect(cx+4, cy+3, 1, 1);
  ctx.fillStyle = cc;
  ctx.fillRect(cx+1, cy+8, 2, 2);
  ctx.fillRect(cx+6, cy+8, 2, 2);
  const tw = Math.sin(globalTimer * 0.1) * 1;
  ctx.fillRect(cx+9, cy+4+tw, 2, 1);
  ctx.fillRect(cx+11, cy+3+tw, 1, 1);
  
  // Score
  ctx.fillStyle = pal.text;
  ctx.font = '6px "Press Start 2P"';
  ctx.fillText('SCORE: ' + score, W/2, 180);
  
  if (Math.sin(globalTimer * 0.06) > 0) {
    ctx.fillStyle = '#ff69b4';
    ctx.font = '5px "Press Start 2P"';
    ctx.fillText('CLICK to CONTINUE', W/2, H - 15);
  }
  
  // Draw floating particles
  drawParticles();
}

function drawEnding() {
  endingTimer++;
  
  // Warm background
  ctx.fillStyle = '#1a0a20';
  ctx.fillRect(0, 0, W, H);
  
  // Heart rain
  for (let i = 0; i < 20; i++) {
    const hx = (i * 43 + globalTimer * 0.5) % (W + 20) - 10;
    const hy = (i * 29 + globalTimer * 0.8) % (H + 20) - 10;
    ctx.globalAlpha = 0.2 + Math.sin(i + globalTimer * 0.04) * 0.15;
    drawHeart(hx, hy, 1 + i % 3);
  }
  ctx.globalAlpha = 1;
  
  // Main scene
  const fadeIn = Math.min(1, endingTimer / 60);
  ctx.globalAlpha = fadeIn;
  
  // Characters together
  const centerX = W/2;
  const baseY = 130;

  // Draw player character on left
  if (selectedChar === 'selen') {
    drawSelenSprite(centerX - 20, baseY, 0);
  } else {
    drawHalilSprite(centerX - 20, baseY, 0);
  }

  // Draw rescued character on right
  if (selectedChar === 'selen') {
    // Halil on right - bald with beret
    ctx.fillStyle = '#ffcc00';
    ctx.fillRect(centerX + 8, baseY - 4, 10, 5);
    ctx.fillRect(centerX + 6, baseY - 2, 14, 3);
    ctx.fillRect(centerX + 10, baseY - 6, 6, 3);
    ctx.fillStyle = '#ddaa00';
    ctx.fillRect(centerX + 7, baseY - 1, 12, 1);
    ctx.fillRect(centerX + 11, baseY - 5, 4, 1);
    ctx.fillStyle = '#FFDAB9';
    ctx.fillRect(centerX + 9, baseY + 0, 8, 8);
    ctx.fillStyle = '#222';
    ctx.fillRect(centerX + 10, baseY + 2, 2, 2);
    ctx.fillRect(centerX + 14, baseY + 2, 2, 2);
    ctx.fillStyle = '#ff6b6b';
    ctx.fillRect(centerX + 11, baseY + 5, 4, 1);
    ctx.fillStyle = '#222';
    ctx.fillRect(centerX + 9, baseY + 8, 8, 7);
  } else {
    // Selen on right
    ctx.fillStyle = '#cc2222';
    ctx.fillRect(centerX + 7, baseY - 2, 12, 6);
    ctx.fillStyle = '#aa1a1a';
    ctx.fillRect(centerX + 6, baseY + 1, 3, 10);
    ctx.fillRect(centerX + 17, baseY + 1, 3, 10);
    ctx.fillStyle = '#cc2222';
    ctx.fillRect(centerX + 5, baseY + 1, 2, 8);
    ctx.fillRect(centerX + 19, baseY + 1, 2, 8);
    ctx.fillStyle = '#FFDAB9';
    ctx.fillRect(centerX + 9, baseY + 4, 8, 7);
    ctx.fillStyle = '#222';
    ctx.fillRect(centerX + 10, baseY + 6, 2, 2);
    ctx.fillRect(centerX + 14, baseY + 6, 2, 2);
    ctx.fillStyle = '#ff6b6b';
    ctx.fillRect(centerX + 11, baseY + 9, 4, 1);
    ctx.fillStyle = '#ff4466';
    ctx.fillRect(centerX + 9, baseY + 11, 8, 6);
  }
  
  // Big heart between them
  const heartBob = Math.sin(globalTimer * 0.06) * 3;
  ctx.globalAlpha = 0.8 + Math.sin(globalTimer * 0.08) * 0.2;
  drawHeart(centerX + 3, baseY - 15 + heartBob, 5);
  ctx.globalAlpha = fadeIn;
  
  // 3 cats at their feet
  const cats = [
    {color: '#eeeeff', x: centerX - 30, name: 'Gırgır'},
    {color: '#ff6622', x: centerX - 2, name: 'Tarçın'},
    {color: '#999999', x: centerX + 24, name: 'Tuco'}
  ];
  for (const cat of cats) {
    const cy = baseY + 16 + Math.sin(globalTimer * 0.05 + cat.x) * 1;
    ctx.fillStyle = cat.color;
    ctx.fillRect(cat.x, cy+4, 9, 5);
    ctx.fillRect(cat.x+1, cy, 7, 5);
    ctx.fillRect(cat.x, cy-2, 2, 3);
    ctx.fillRect(cat.x+7, cy-2, 2, 3);
    ctx.fillStyle = '#ffaaaa';
    ctx.fillRect(cat.x+1, cy-1, 1, 1);
    ctx.fillRect(cat.x+7, cy-1, 1, 1);
    ctx.fillStyle = '#000';
    ctx.fillRect(cat.x+2, cy+1, 1, 1);
    ctx.fillRect(cat.x+5, cy+1, 1, 1);
    ctx.fillStyle = '#ff6688';
    ctx.fillRect(cat.x+4, cy+3, 1, 1);
    ctx.fillStyle = cat.color;
    ctx.fillRect(cat.x+1, cy+8, 2, 2);
    ctx.fillRect(cat.x+6, cy+8, 2, 2);
    const tw = Math.sin(globalTimer * 0.1 + cat.x) * 1;
    ctx.fillRect(cat.x+9, cy+4+tw, 2, 1);
    ctx.fillRect(cat.x+11, cy+3+tw, 1, 1);
  }
  
  ctx.globalAlpha = 1;
  
  // Text with typewriter effect
  const targetName = selectedChar === 'selen' ? 'Halil' : 'Selen';
  const messages = [
    {text: "All cats are rescued!", y: 30, delay: 30, color: '#ffdd44', size: 7},
    {text: `And you found ${targetName}!`, y: 48, delay: 60, color: '#ff69b4', size: 7},
    {text: "", y: 0, delay: 0},
    {text: "Happy Valentine's Day!", y: 185, delay: 100, color: '#ff69b4', size: 8},
    {text: "💕", y: 200, delay: 130, color: '#ffdd44', size: 10},
    {text: "Love wins!", y: 220, delay: 160, color: '#ff69b4', size: 6},
  ];
  
  for (const msg of messages) {
    if (endingTimer > msg.delay && msg.text) {
      const charCount = Math.floor((endingTimer - msg.delay) / 2);
      const display = msg.text.substring(0, charCount);
      ctx.fillStyle = msg.color;
      ctx.font = `${msg.size}px "Press Start 2P"`;
      ctx.textAlign = 'center';
      ctx.fillText(display, W/2, msg.y);
    }
  }
  
  // Final score
  if (endingTimer > 200) {
    ctx.fillStyle = '#fff';
    ctx.font = '5px "Press Start 2P"';
    ctx.textAlign = 'center';
    ctx.fillText('TOTAL SCORE: ' + score, W/2, 238);
  }
  
  // Restart hint
  if (endingTimer > 240 && Math.sin(globalTimer * 0.06) > 0) {
    ctx.fillStyle = '#ffffff80';
    ctx.font = '4px "Press Start 2P"';
    ctx.fillText('click to play again', W/2, 248);
  }
}

function drawGameOver() {
  ctx.fillStyle = '#0a0008';
  ctx.fillRect(0, 0, W, H);
  
  // Sad atmosphere
  ctx.fillStyle = '#ff2244';
  ctx.font = '12px "Press Start 2P"';
  ctx.textAlign = 'center';
  ctx.fillText('GAME OVER', W/2, 80);
  
  ctx.fillStyle = '#fff';
  ctx.font = '6px "Press Start 2P"';
  ctx.fillText('The cats are still lost...', W/2, 110);
  ctx.fillText('But don\'t give up!', W/2, 130);
  
  ctx.fillStyle = '#ffdd44';
  ctx.font = '6px "Press Start 2P"';
  ctx.fillText('SCORE: ' + score, W/2, 160);
  
  if (Math.sin(globalTimer * 0.06) > 0) {
    ctx.fillStyle = '#ff69b4';
    ctx.font = '5px "Press Start 2P"';
    ctx.fillText('CLICK to TRY AGAIN', W/2, H - 20);
  }
}

// ============================================
// TRANSITION
// ============================================
function updateTransition() {
  if (!transitioning) return;
  
  if (transitionCallback) {
    transitionAlpha += 0.04;
    if (transitionAlpha >= 1) {
      transitionCallback();
      transitionCallback = null;
    }
  } else {
    transitionAlpha -= 0.04;
    if (transitionAlpha <= 0) {
      transitionAlpha = 0;
      transitioning = false;
    }
  }
}

function drawTransition() {
  if (transitionAlpha > 0) {
    ctx.fillStyle = `rgba(0,0,0,${transitionAlpha})`;
    ctx.fillRect(0, 0, W, H);
  }
}

// ============================================
// SCREEN SHAKE
// ============================================
function applyShake() {
  if (shakeTimer > 0) {
    const intensity = shakeTimer * 0.3;
    ctx.save();
    ctx.translate(
      (Math.random() - 0.5) * intensity,
      (Math.random() - 0.5) * intensity
    );
    shakeTimer--;
  }
}

function resetShake() {
  if (shakeTimer >= 0) ctx.restore();
}

// ============================================
// FLASH EFFECT
// ============================================
function drawFlash() {
  if (flashTimer > 0) {
    ctx.fillStyle = `rgba(255,255,255,${flashTimer / 15 * 0.4})`;
    ctx.fillRect(0, 0, W, H);
    flashTimer--;
  }
}

// ============================================
// MAIN GAME LOOP
// ============================================
function gameLoop() {
  globalTimer++;
  updateTransition();
  
  // Clear
  ctx.clearRect(0, 0, W, H);
  
  applyShake();
  
  switch(gameState) {
    case 'title':
      drawTitle();
      break;

    case 'charSelect':
      drawCharSelect();
      break;

    case 'story':
      drawStory();
      break;
      
    case 'playing':
      updatePlayer();
      updateEnemies();
      updateCamera();
      updateParticles();
      
      drawBackground();
      drawPlatforms();
      drawCeilingObstacles();
      
      // Draw hearts
      for (const h of levelHearts) {
        if (h.collected) continue;
        const hx = Math.floor(h.x - cameraX);
        const hy = h.y + Math.sin(globalTimer * 0.06 + h.bobOffset) * 3;
        drawHeart(hx, hy, 3);
      }
      
      // Draw enemies
      for (const e of levelEnemies) drawEnemy(e);
      
      // Draw cat/boyfriend
      if (levelCat) drawCat(levelCat, levels[currentLevel].cat);
      
      // Draw player
      if (!player.dead) {
        drawPixelChar(player.x, player.y, player.facing, player.frame, player.invincible);
      }
      
      drawParticles();
      drawFlash();
      drawHUD();
      break;
      
    case 'levelComplete':
      drawLevelComplete();
      break;
      
    case 'gameOver':
      drawGameOver();
      break;
      
    case 'ending':
      drawEnding();
      break;
  }
  
  resetShake();
  drawTransition();
  
  requestAnimationFrame(gameLoop);
}

// Also allow Space to advance screens
window.addEventListener('keydown', e => {
  if (e.code === 'Space') {
    if (gameState !== 'playing') handleClick();
  }
});

// Start!
gameLoop();
}
