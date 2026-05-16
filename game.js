/**
 * JUMP IF YOU DARE — Game Engine
 * 2D Platformer with Multiplayer Chaos
 */

// ============================================================
//  CONSTANTS
// ============================================================
const GRAVITY = 0.55;
const JUMP_FORCE = -13;
const PLAYER_SPEED = 4.5;
const PLAYER_W = 28;
const PLAYER_H = 32;
const TILE = 40;
const LIVES_MAX = 3;

// ============================================================
//  GLOBAL STATE
// ============================================================
const State = {
  mode: 'race',
  map: 1,
  players: [],
  numPlayers: 1,
  traps: [],
  platforms: [],
  hazards: [],
  coins: [],
  exits: [],
  checkpoints: [],
  fakeCheckpoints: [],
  camera: { x: 0, y: 0 },
  timer: 0,
  timerInterval: null,
  paused: false,
  running: false,
  sharedLives: 6,
  ghostMessages: ['💀 Fake safe zone detected!','⚠️ Trap nearby!','✓ This path is clear','→ Exit is this way!'],
  voteActive: false,
  voteTimeout: null,
  frameId: null,
  keys: {},
  prevKeys: {},
  canvas: null,
  ctx: null,
  width: 0,
  height: 0,
  particles: [],
  emoteQueue: [],
  mapData: null,
};

// ============================================================
//  MAP DEFINITIONS
// ============================================================
const MAPS = {
  1: {
    name: 'The Trap Tower',
    bg: ['#0d0d18', '#0a1a0a'],
    width: 60,
    height: 20,
    startPositions: [{x:2,y:14},{x:3,y:14}],
    // Platform grid: 0=air, 1=solid, 2=spike, 3=bounce, 4=fake, 5=collapse, 6=move-h, 7=move-v, 8=button, 9=exit
    layout: [
      //0  1  2  3  4  5  6  7  8  9  10 11 12 13 14 15 16 17 18 19 20 21 22 23 24 25 26 27 28 29 30 31 32 33 34 35 36 37 38 39 40 41 42 43 44 45 46 47 48 49 50 51 52 53 54 55 56 57 58 59
       [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], // row 0
       [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 9, 0, 0], // row 1
       [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 0], // row 2
       [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 0, 0, 0, 0, 0], // row 3
       [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 4, 4, 4, 0, 0, 0, 0, 0, 0, 0, 0, 0], // row 4 fake
       [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 6, 6, 6, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], // row 5 moving
       [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], // row 6
       [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], // row 7
       [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], // row 8
       [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 2, 2, 2, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], // row 9 spikes
       [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], // row 10
       [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], // row 11
       [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 3, 3, 3, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], // row 12 bounce
       [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], // row 13
       [0, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 2, 2, 2, 0, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], // row 14 (spawn)
       [1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], // row 15
       [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], // row 16
       [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], // row 17
       [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], // row 18
       [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1], // row 19 floor
    ],
    checkpoints: [{x:13,y:13},{x:38,y:14}],
    fakeCheckpoints: [{x:25,y:13}],
  }
};

// ============================================================
//  PLAYER CLASS
// ============================================================
class Player {
  constructor(id, x, y, controls) {
    this.id = id;
    this.x = x * TILE;
    this.y = y * TILE - PLAYER_H;
    this.vx = 0;
    this.vy = 0;
    this.onGround = false;
    this.lives = LIVES_MAX;
    this.dead = false;
    this.ghost = false;
    this.controls = controls;
    this.checkpointX = this.x;
    this.checkpointY = this.y;
    this.emote = null;
    this.emoteTimer = 0;
    this.color = id === 0 ? '#ff4466' : '#44aaff';
    this.emoji = id === 0 ? '😈' : '👹';
    this.facingRight = true;
    this.coyoteTime = 0;
    this.jumpBuffer = 0;
    this.stunTime = 0;
    this.invincible = 0;
    this.trail = [];
    this.ghostPingCooldown = 0;
    this.escaped = false;
    this.animFrame = 0;
    this.animTimer = 0;
    this.squishX = 1;
    this.squishY = 1;
  }

  update(dt) {
    if (this.dead) return;

    const keys = State.keys;
    const ctrl = this.controls;

    // Coyote time
    if (this.onGround) this.coyoteTime = 8;
    else if (this.coyoteTime > 0) this.coyoteTime--;

    // Jump buffer
    const jumpPressed = keys[ctrl.jump] && !State.prevKeys[ctrl.jump];
    if (jumpPressed) this.jumpBuffer = 8;
    else if (this.jumpBuffer > 0) this.jumpBuffer--;

    // Movement
    if (this.stunTime > 0) {
      this.stunTime--;
    } else {
      if (keys[ctrl.left]) { this.vx -= 1.5; this.facingRight = false; }
      if (keys[ctrl.right]) { this.vx += 1.5; this.facingRight = true; }
    }

    // Friction
    this.vx *= 0.78;
    if (Math.abs(this.vx) < 0.1) this.vx = 0;
    this.vx = Math.max(-PLAYER_SPEED, Math.min(PLAYER_SPEED, this.vx));

    // Jump
    if (this.jumpBuffer > 0 && this.coyoteTime > 0) {
      this.vy = JUMP_FORCE;
      this.coyoteTime = 0;
      this.jumpBuffer = 0;
      this.squishY = 0.6;
      this.squishX = 1.4;
      spawnParticles(this.x + PLAYER_W/2, this.y + PLAYER_H, '#ffffff', 5, 'dust');
    }

    // Gravity
    this.vy += GRAVITY;
    if (this.vy > 18) this.vy = 18;

    // Store trail (ghost effect)
    if (this.ghost) {
      this.trail.push({x: this.x, y: this.y, a: 0.5});
      if (this.trail.length > 8) this.trail.shift();
    } else { this.trail = []; }

    // Move X
    this.x += this.vx;
    resolveCollisionsX(this);

    // Move Y
    this.onGround = false;
    this.y += this.vy;
    resolveCollisionsY(this);

    // Squish recovery
    this.squishX += (1 - this.squishX) * 0.2;
    this.squishY += (1 - this.squishY) * 0.2;

    // Invincibility countdown
    if (this.invincible > 0) this.invincible--;

    // Emote timer
    if (this.emoteTimer > 0) this.emoteTimer--;
    else this.emote = null;

    // Ghost ping cooldown
    if (this.ghostPingCooldown > 0) this.ghostPingCooldown--;

    // Animation
    this.animTimer++;
    if (this.animTimer > 8) {
      this.animTimer = 0;
      this.animFrame = (this.animFrame + 1) % 4;
    }

    // Fall off screen
    const mapH = MAPS[State.map].layout.length * TILE;
    if (this.y > mapH + 100) {
      this.takeDamage(true);
    }

    // Ghost actions
    if (this.ghost) {
      if (keys[ctrl.action] && !State.prevKeys[ctrl.action] && this.ghostPingCooldown <= 0) {
        this.ghostPingCooldown = 180;
        const msg = State.ghostMessages[Math.floor(Math.random()*State.ghostMessages.length)];
        showTrapWarning(msg, 3000);
      }
    }

    // Emote key
    if (keys[ctrl.emote] && !State.prevKeys[ctrl.emote]) {
      this.triggerEmote('😂');
    }
  }

  takeDamage(instant = false) {
    if (this.invincible > 0 || this.ghost) return;
    if (instant) {
      this.lives--;
    } else {
      this.lives--;
    }
    this.invincible = 120;
    this.squishX = 1.5; this.squishY = 0.5;
    flashDamage();
    spawnParticles(this.x + PLAYER_W/2, this.y + PLAYER_H/2, this.color, 12, 'blood');

    if (this.lives <= 0) {
      this.die();
    } else {
      // Respawn at checkpoint
      setTimeout(() => {
        if (!this.dead) {
          this.x = this.checkpointX;
          this.y = this.checkpointY;
          this.vx = 0; this.vy = 0;
        }
      }, 500);
    }
    updateHUD();
  }

  die() {
    if (State.mode === 'coop') {
      State.sharedLives--;
      if (State.sharedLives <= 0) {
        triggerGameOver(false, 'Both players perished. The game wins.');
        return;
      }
      this.lives = 1;
      this.invincible = 180;
      this.x = this.checkpointX;
      this.y = this.checkpointY;
      this.vx = 0; this.vy = 0;
      showTrapWarning('💀 SHARED LIFE LOST! ' + State.sharedLives + ' remaining', 2000);
      return;
    }

    if (State.mode === 'race' && State.numPlayers === 1) {
      this.dead = true;
      triggerGameOver(false, 'You fell for every trap. Impressive, in a bad way.');
      return;
    }

    // Become ghost
    this.ghost = true;
    this.dead = false;
    this.vx = 0; this.vy = 0;
    this.invincible = 9999;
    showGhostNotif(`😱 ${this.id === 0 ? 'P1' : 'P2'} is now a GHOST! Haunt the living!`);

    // Check if only one player left
    const alive = State.players.filter(p => !p.ghost);
    if (alive.length === 1 && State.mode === 'race') {
      setTimeout(() => {
        triggerGameOver(false, `${alive[0].id === 0 ? 'Player 1' : 'Player 2'} survived... but at what cost?`);
      }, 2000);
    }
  }

  triggerEmote(em) {
    this.emote = em;
    this.emoteTimer = 90;
  }
}

// ============================================================
//  TRAP SYSTEM
// ============================================================
const TrapSystem = {
  movingPlatforms: [],

  init(layout) {
    this.movingPlatforms = [];
    for (let r = 0; r < layout.length; r++) {
      for (let c = 0; c < layout[r].length; c++) {
        const t = layout[r][c];
        if (t === 6) {
          this.movingPlatforms.push({
            x: c * TILE, y: r * TILE,
            baseX: c * TILE, dir: 1,
            range: TILE * 4, speed: 1.5,
            type: 'h'
          });
        }
        if (t === 7) {
          this.movingPlatforms.push({
            x: c * TILE, y: r * TILE,
            baseY: r * TILE, dir: 1,
            range: TILE * 3, speed: 1.2,
            type: 'v'
          });
        }
      }
    }
  },

  update() {
    for (const mp of this.movingPlatforms) {
      if (mp.type === 'h') {
        mp.x += mp.speed * mp.dir;
        if (Math.abs(mp.x - mp.baseX) > mp.range) mp.dir *= -1;
      } else {
        mp.y += mp.speed * mp.dir;
        if (Math.abs(mp.y - mp.baseY) > mp.range) mp.dir *= -1;
      }
      // Carry players
      for (const p of State.players) {
        if (!p.dead && !p.ghost && isOnPlatform(p, mp)) {
          if (mp.type === 'h') p.x += mp.speed * mp.dir;
          else p.y += mp.speed * mp.dir;
        }
      }
    }
  }
};

function isOnPlatform(p, mp) {
  return (
    p.x + PLAYER_W > mp.x &&
    p.x < mp.x + TILE * 3 &&
    p.y + PLAYER_H >= mp.y &&
    p.y + PLAYER_H <= mp.y + 4 &&
    p.vy >= 0
  );
}

// ============================================================
//  COLLISION
// ============================================================
function getTile(cx, ry) {
  const layout = MAPS[State.map].layout;
  if (ry < 0 || ry >= layout.length || cx < 0 || cx >= layout[0].length) return 1;
  return layout[ry][cx];
}

function isSolid(tileType) {
  return tileType === 1 || tileType === 5; // collapse still solid initially
}

function resolveCollisionsX(p) {
  const cols = [Math.floor(p.x / TILE), Math.floor((p.x + PLAYER_W - 1) / TILE)];
  const rows = [Math.floor(p.y / TILE), Math.floor((p.y + PLAYER_H - 1) / TILE)];
  for (const r of rows) {
    for (const c of cols) {
      const t = getTile(c, r);
      if (isSolid(t)) {
        const tileLeft = c * TILE, tileRight = (c+1) * TILE;
        if (p.vx > 0 && p.x + PLAYER_W > tileLeft && p.x < tileLeft) {
          p.x = tileLeft - PLAYER_W;
          p.vx = 0;
        } else if (p.vx < 0 && p.x < tileRight && p.x + PLAYER_W > tileRight) {
          p.x = tileRight;
          p.vx = 0;
        }
      }
    }
  }
  // Moving platforms X
  for (const mp of TrapSystem.movingPlatforms) {
    if (mp.type !== 'h') continue;
    const mpr = {x:mp.x, y:mp.y, w:TILE*3, h:TILE};
    if (rectsOverlap(p.x, p.y, PLAYER_W, PLAYER_H, mpr.x, mpr.y, mpr.w, mpr.h)) {
      if (p.vx > 0) { p.x = mpr.x - PLAYER_W; p.vx = 0; }
      else if (p.vx < 0) { p.x = mpr.x + mpr.w; p.vx = 0; }
    }
  }
}

function resolveCollisionsY(p) {
  const layout = MAPS[State.map].layout;
  const cols = [Math.floor(p.x / TILE), Math.floor((p.x + PLAYER_W - 1) / TILE)];
  const topRow = Math.floor(p.y / TILE);
  const botRow = Math.floor((p.y + PLAYER_H - 1) / TILE);

  for (const c of cols) {
    // Top collision
    const tt = getTile(c, topRow);
    if (isSolid(tt)) {
      const tileBot = (topRow + 1) * TILE;
      if (p.vy < 0 && p.y < tileBot) {
        p.y = tileBot;
        p.vy = 0;
      }
    }
    // Bottom collision
    const bt = getTile(c, botRow);
    if (isSolid(bt)) {
      const tileTop = botRow * TILE;
      if (p.vy >= 0 && p.y + PLAYER_H > tileTop) {
        p.y = tileTop - PLAYER_H;
        p.vy = 0;
        p.onGround = true;
      }
    }
    // Bounce pad
    if (bt === 3) {
      const tileTop2 = botRow * TILE;
      if (p.vy >= 0 && p.y + PLAYER_H > tileTop2) {
        p.y = tileTop2 - PLAYER_H;
        p.vy = JUMP_FORCE * 1.6;
        p.onGround = false;
        spawnParticles(p.x + PLAYER_W/2, p.y + PLAYER_H, '#00ffaa', 8, 'burst');
        showTrapWarning('🚀 SUPER BOUNCE!', 1000);
      }
    }
    // Spike
    if (bt === 2 || tt === 2) {
      p.takeDamage(true);
    }
    // Fake platform
    if (bt === 4) {
      const tileTop3 = botRow * TILE;
      if (p.vy >= 0 && p.y + PLAYER_H > tileTop3) {
        // Trigger disappear
        if (layout[botRow][c] === 4) {
          layout[botRow][c] = 0;
          spawnParticles(c*TILE+TILE/2, botRow*TILE, '#ffcc00', 10, 'burst');
          showTrapWarning('🪤 FAKE PLATFORM!', 1500);
        }
      }
    }
  }

  // Moving platforms Y
  for (const mp of TrapSystem.movingPlatforms) {
    const mpW = TILE * 3;
    const mpH = TILE;
    if (p.x + PLAYER_W > mp.x && p.x < mp.x + mpW) {
      if (p.vy >= 0 && p.y + PLAYER_H >= mp.y && p.y + PLAYER_H <= mp.y + mpH + 4) {
        p.y = mp.y - PLAYER_H;
        p.vy = 0;
        p.onGround = true;
      }
      if (p.vy < 0 && p.y <= mp.y + mpH && p.y >= mp.y) {
        p.y = mp.y + mpH;
        p.vy = 0;
      }
    }
  }

  // Checkpoints
  for (const cp of State.checkpoints) {
    const cpX = cp.x * TILE, cpY = cp.y * TILE;
    if (!cp.used && rectsOverlap(p.x, p.y, PLAYER_W, PLAYER_H, cpX, cpY, TILE, TILE)) {
      cp.used = true;
      p.checkpointX = cpX;
      p.checkpointY = cpY - PLAYER_H;
      spawnParticles(cpX + TILE/2, cpY, '#00ff88', 12, 'burst');
      showTrapWarning('✅ CHECKPOINT!', 1200);
    }
  }

  // Fake checkpoints
  for (const fcp of State.fakeCheckpoints) {
    const fcpX = fcp.x * TILE, fcpY = fcp.y * TILE;
    if (!fcp.triggered && rectsOverlap(p.x, p.y, PLAYER_W, PLAYER_H, fcpX, fcpY, TILE, TILE)) {
      fcp.triggered = true;
      p.takeDamage(true);
      spawnParticles(fcpX + TILE/2, fcpY, '#ff3300', 14, 'burst');
      showTrapWarning('💣 FAKE CHECKPOINT!', 2000);
    }
  }

  // Exit
  for (const ex of State.exits) {
    if (rectsOverlap(p.x, p.y, PLAYER_W, PLAYER_H, ex.x * TILE, ex.y * TILE, TILE, TILE*2)) {
      if (!p.escaped) {
        p.escaped = true;
        onPlayerEscape(p);
      }
    }
  }
}

function rectsOverlap(ax,ay,aw,ah, bx,by,bw,bh) {
  return ax < bx+bw && ax+aw > bx && ay < by+bh && ay+ah > by;
}

// ============================================================
//  PLAYER vs PLAYER COLLISION
// ============================================================
function resolvePlayerCollisions() {
  if (State.players.length < 2) return;
  const [a, b] = State.players;
  if (a.ghost || b.ghost || a.dead || b.dead) return;

  if (rectsOverlap(a.x, a.y, PLAYER_W, PLAYER_H, b.x, b.y, PLAYER_W, PLAYER_H)) {
    const push = 3;
    if (a.x < b.x) {
      a.vx -= push * 0.5;
      b.vx += push * 0.5;
    } else {
      a.vx += push * 0.5;
      b.vx -= push * 0.5;
    }
    // Betrayal mode: landing on head kills
    if (State.mode === 'betrayal') {
      if (a.vy > 0 && a.y + PLAYER_H < b.y + 10) {
        b.takeDamage();
        a.vy = JUMP_FORCE * 0.7;
        showTrapWarning('👟 STOMPED!', 1500);
      } else if (b.vy > 0 && b.y + PLAYER_H < a.y + 10) {
        a.takeDamage();
        b.vy = JUMP_FORCE * 0.7;
        showTrapWarning('👟 STOMPED!', 1500);
      }
    }
  }
}

// ============================================================
//  PARTICLE SYSTEM
// ============================================================
function spawnParticles(x, y, color, count, type) {
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = type === 'dust' ? Math.random() * 2 + 0.5 : Math.random() * 5 + 1;
    State.particles.push({
      x, y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - (type === 'burst' ? 3 : 1),
      color,
      life: 40 + Math.random() * 20,
      maxLife: 60,
      size: type === 'blood' ? 4 : 3,
    });
  }
}

function updateParticles() {
  for (let i = State.particles.length - 1; i >= 0; i--) {
    const p = State.particles[i];
    p.x += p.vx;
    p.y += p.vy;
    p.vy += 0.15;
    p.life--;
    if (p.life <= 0) State.particles.splice(i, 1);
  }
}

// ============================================================
//  RENDERING
// ============================================================
function render() {
  const { ctx, canvas, camera } = State;
  const W = canvas.width, H = canvas.height;
  const map = MAPS[State.map];
  const layout = map.layout;

  // Background
  ctx.fillStyle = map.bg[0];
  ctx.fillRect(0, 0, W, H);

  // Parallax BG grid
  ctx.strokeStyle = 'rgba(255,255,255,0.03)';
  ctx.lineWidth = 1;
  const gx = ((-camera.x * 0.3) % 80 + 80) % 80;
  const gy = ((-camera.y * 0.3) % 80 + 80) % 80;
  for (let x = gx; x < W; x += 80) { ctx.beginPath(); ctx.moveTo(x,0); ctx.lineTo(x,H); ctx.stroke(); }
  for (let y = gy; y < H; y += 80) { ctx.beginPath(); ctx.moveTo(0,y); ctx.lineTo(W,y); ctx.stroke(); }

  ctx.save();
  ctx.translate(-camera.x, -camera.y);

  // Draw tiles
  const startCol = Math.max(0, Math.floor(camera.x / TILE));
  const endCol = Math.min(layout[0].length, Math.ceil((camera.x + W) / TILE));
  const startRow = Math.max(0, Math.floor(camera.y / TILE));
  const endRow = Math.min(layout.length, Math.ceil((camera.y + H) / TILE));

  for (let r = startRow; r < endRow; r++) {
    for (let c = startCol; c < endCol; c++) {
      const t = layout[r][c];
      const tx = c * TILE, ty = r * TILE;
      drawTile(ctx, t, tx, ty);
    }
  }

  // Draw moving platforms
  for (const mp of TrapSystem.movingPlatforms) {
    drawMovingPlatform(ctx, mp);
  }

  // Checkpoints
  for (const cp of State.checkpoints) {
    const cx = cp.x * TILE, cy = cp.y * TILE;
    ctx.fillStyle = cp.used ? '#225533' : '#00ff88';
    ctx.fillRect(cx + 2, cy + 2, TILE - 4, TILE - 4);
    ctx.fillStyle = '#fff';
    ctx.font = '20px serif';
    ctx.textAlign = 'center';
    ctx.fillText(cp.used ? '✓' : '🚩', cx + TILE/2, cy + TILE - 8);
  }

  // Fake checkpoints
  for (const fcp of State.fakeCheckpoints) {
    if (fcp.triggered) continue;
    const fx = fcp.x * TILE, fy = fcp.y * TILE;
    ctx.fillStyle = '#224422';
    ctx.fillRect(fx + 2, fy + 2, TILE - 4, TILE - 4);
    ctx.fillStyle = '#fff';
    ctx.font = '20px serif';
    ctx.textAlign = 'center';
    ctx.fillText('🚩', fx + TILE/2, fy + TILE - 8);
  }

  // Exit portal
  for (const ex of State.exits) {
    const ex2 = ex.x * TILE, ey2 = ex.y * TILE;
    const pulse = 0.5 + 0.5 * Math.sin(Date.now() * 0.004);
    ctx.fillStyle = `rgba(0, 255, 180, ${0.3 + pulse * 0.3})`;
    ctx.fillRect(ex2, ey2, TILE, TILE * 2);
    ctx.strokeStyle = `rgba(0, 255, 180, ${0.7 + pulse * 0.3})`;
    ctx.lineWidth = 2;
    ctx.strokeRect(ex2, ey2, TILE, TILE * 2);
    ctx.fillStyle = '#fff';
    ctx.font = '28px serif';
    ctx.textAlign = 'center';
    ctx.fillText('🚪', ex2 + TILE/2, ey2 + TILE * 1.6);
  }

  // Particles
  for (const p of State.particles) {
    const alpha = p.life / p.maxLife;
    ctx.globalAlpha = alpha;
    ctx.fillStyle = p.color;
    ctx.fillRect(p.x - p.size/2, p.y - p.size/2, p.size, p.size);
  }
  ctx.globalAlpha = 1;

  // Players
  for (const p of State.players) {
    if (!p.dead) drawPlayer(ctx, p);
  }

  ctx.restore();

  // HUD emotes floating
  for (const eq of State.emoteQueue) {
    ctx.font = '24px serif';
    ctx.fillText(eq.em, eq.x, eq.y);
  }
}

function drawTile(ctx, t, tx, ty) {
  if (t === 0) return;
  if (t === 1) {
    // Solid platform
    const grad = ctx.createLinearGradient(tx, ty, tx, ty + TILE);
    grad.addColorStop(0, '#334455');
    grad.addColorStop(1, '#223344');
    ctx.fillStyle = grad;
    ctx.fillRect(tx, ty, TILE, TILE);
    // Top edge highlight
    ctx.fillStyle = '#4a6070';
    ctx.fillRect(tx, ty, TILE, 3);
    // Grid lines
    ctx.strokeStyle = 'rgba(0,0,0,0.3)';
    ctx.lineWidth = 1;
    ctx.strokeRect(tx, ty, TILE, TILE);
  } else if (t === 2) {
    // Spike
    ctx.fillStyle = '#ff3300';
    ctx.beginPath();
    const spikes = 3;
    for (let i = 0; i < spikes; i++) {
      const sx = tx + (i * TILE/spikes) + TILE/(spikes*2);
      ctx.moveTo(sx - 6, ty + TILE);
      ctx.lineTo(sx, ty + 2);
      ctx.lineTo(sx + 6, ty + TILE);
    }
    ctx.fill();
    // Base
    ctx.fillStyle = '#441100';
    ctx.fillRect(tx, ty + TILE - 6, TILE, 6);
  } else if (t === 3) {
    // Bounce pad
    const grad = ctx.createLinearGradient(tx, ty, tx, ty + TILE);
    grad.addColorStop(0, '#00ffaa');
    grad.addColorStop(1, '#00aa66');
    ctx.fillStyle = grad;
    ctx.fillRect(tx, ty + TILE - 8, TILE, 8);
    ctx.fillStyle = '#aaffdd';
    ctx.font = '12px serif';
    ctx.textAlign = 'center';
    ctx.fillText('↑↑', tx + TILE/2, ty + TILE - 10);
  } else if (t === 4) {
    // Fake platform (looks like normal but with subtle shimmer)
    ctx.fillStyle = '#334455';
    ctx.fillRect(tx, ty, TILE, TILE);
    ctx.fillStyle = 'rgba(255,200,0,0.15)';
    ctx.fillRect(tx, ty, TILE, TILE);
    ctx.fillStyle = '#4a6070';
    ctx.fillRect(tx, ty, TILE, 3);
    ctx.strokeStyle = 'rgba(255,200,0,0.3)';
    ctx.lineWidth = 1;
    ctx.strokeRect(tx, ty, TILE, TILE);
  } else if (t === 5) {
    // Collapse platform
    ctx.fillStyle = '#554433';
    ctx.fillRect(tx, ty, TILE, TILE);
    ctx.fillStyle = '#aa7755';
    ctx.fillRect(tx, ty, TILE, 3);
    // Crack effect
    ctx.strokeStyle = '#221100';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(tx+5, ty+TILE*0.3); ctx.lineTo(tx+15, ty+TILE*0.7);
    ctx.moveTo(tx+20, ty+TILE*0.2); ctx.lineTo(tx+10, ty+TILE*0.8);
    ctx.stroke();
  } else if (t === 9) {
    // Exit marker handled separately
  }
}

function drawMovingPlatform(ctx, mp) {
  const w = TILE * 3;
  const grad = ctx.createLinearGradient(mp.x, mp.y, mp.x, mp.y + TILE);
  grad.addColorStop(0, '#446688');
  grad.addColorStop(1, '#334455');
  ctx.fillStyle = grad;
  ctx.fillRect(mp.x, mp.y, w, TILE);
  ctx.fillStyle = '#6688aa';
  ctx.fillRect(mp.x, mp.y, w, 3);
  // Arrow indicator
  ctx.fillStyle = '#aaccff';
  ctx.font = '12px serif';
  ctx.textAlign = 'center';
  ctx.fillText(mp.type === 'h' ? '↔' : '↕', mp.x + w/2, mp.y + TILE - 8);
}

function drawPlayer(ctx, p) {
  const cx = p.x + PLAYER_W/2;
  const cy = p.y + PLAYER_H/2;

  ctx.save();
  ctx.translate(cx, cy);

  // Ghost effect
  if (p.ghost) {
    ctx.globalAlpha = 0.5 + 0.3 * Math.sin(Date.now() * 0.005);
    // Trail
    for (let i = 0; i < p.trail.length; i++) {
      const t = p.trail[i];
      ctx.save();
      ctx.globalAlpha = (i / p.trail.length) * 0.3;
      ctx.fillStyle = '#aa88ff';
      ctx.fillRect(t.x - cx, t.y - cy, PLAYER_W, PLAYER_H);
      ctx.restore();
    }
    ctx.fillStyle = '#aa88ff';
  } else {
    ctx.fillStyle = p.color;
  }

  // Invincibility flicker
  if (p.invincible > 0 && p.invincible < 120 && Math.floor(p.invincible / 6) % 2) {
    ctx.globalAlpha = 0.4;
  }

  // Body with squish
  ctx.scale(p.squishX, p.squishY);

  // Shadow
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.ellipse(0, PLAYER_H/2 + 4, PLAYER_W/2, 4, 0, 0, Math.PI * 2);
  ctx.fill();

  // Body
  ctx.fillStyle = p.ghost ? '#9966ff' : p.color;
  ctx.beginPath();
  ctx.roundRect(-PLAYER_W/2, -PLAYER_H/2, PLAYER_W, PLAYER_H, 5);
  ctx.fill();

  // Highlight
  ctx.fillStyle = 'rgba(255,255,255,0.2)';
  ctx.fillRect(-PLAYER_W/2 + 3, -PLAYER_H/2 + 3, PLAYER_W - 6, 6);

  // Eyes
  const eyeOff = p.facingRight ? 4 : -4;
  ctx.fillStyle = p.ghost ? '#ff88ff' : '#ffffff';
  ctx.beginPath();
  ctx.ellipse(eyeOff - 3, -4, 4, 5, 0, 0, Math.PI * 2);
  ctx.ellipse(eyeOff + 5, -4, 4, 5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Pupils
  ctx.fillStyle = p.ghost ? '#ffffff' : '#111111';
  ctx.beginPath();
  ctx.ellipse(eyeOff - 3 + (p.facingRight ? 1 : -1), -4, 2, 3, 0, 0, Math.PI * 2);
  ctx.ellipse(eyeOff + 5 + (p.facingRight ? 1 : -1), -4, 2, 3, 0, 0, Math.PI * 2);
  ctx.fill();

  // Panic expression if low lives
  if (p.lives === 1 && !p.ghost) {
    ctx.fillStyle = '#ffcccc';
    ctx.font = '8px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('😰', 0, 10);
  }

  // Walk animation legs
  if (p.onGround && Math.abs(p.vx) > 0.5) {
    const legOff = Math.sin(p.animFrame * Math.PI / 2) * 4;
    ctx.fillStyle = p.ghost ? '#7744cc' : darken(p.color);
    ctx.fillRect(-6, PLAYER_H/2 - 6, 6, 8 + legOff);
    ctx.fillRect(2, PLAYER_H/2 - 6, 6, 8 - legOff);
  }

  ctx.restore();

  // Emote bubble
  if (p.emote) {
    ctx.font = '20px serif';
    ctx.textAlign = 'center';
    ctx.fillText(p.emote, cx, p.y - 10);
  }

  // Name tag
  ctx.fillStyle = p.ghost ? 'rgba(170,136,255,0.8)' : 'rgba(0,0,0,0.5)';
  ctx.beginPath();
  ctx.roundRect(cx - 14, p.y - 22, 28, 14, 3);
  ctx.fill();
  ctx.fillStyle = p.ghost ? '#ddbbff' : '#ffffff';
  ctx.font = 'bold 9px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(p.ghost ? '👻 P'+(p.id+1) : 'P'+(p.id+1), cx, p.y - 11);
}

function darken(hex) {
  const r = parseInt(hex.slice(1,3), 16);
  const g = parseInt(hex.slice(3,5), 16);
  const b = parseInt(hex.slice(5,7), 16);
  return `rgb(${Math.max(0,r-60)},${Math.max(0,g-60)},${Math.max(0,b-60)})`;
}

// ============================================================
//  CAMERA
// ============================================================
function updateCamera() {
  if (!State.players.length) return;
  const p = State.players[0];
  const W = State.canvas.width;
  const H = State.canvas.height;
  const mapW = MAPS[State.map].layout[0].length * TILE;
  const mapH = MAPS[State.map].layout.length * TILE;

  let targetX = p.x + PLAYER_W/2 - W/2;
  let targetY = p.y + PLAYER_H/2 - H/2;

  if (State.numPlayers === 2) {
    const p2 = State.players[1];
    targetX = (p.x + p2.x) / 2 + PLAYER_W/2 - W/2;
    targetY = (p.y + p2.y) / 2 + PLAYER_H/2 - H/2;
  }

  targetX = Math.max(0, Math.min(mapW - W, targetX));
  targetY = Math.max(0, Math.min(mapH - H, targetY));

  State.camera.x += (targetX - State.camera.x) * 0.1;
  State.camera.y += (targetY - State.camera.y) * 0.1;
}

// ============================================================
//  RANDOM TRAP EVENTS
// ============================================================
const TrapEvents = {
  timer: 0,
  nextEvent: 600,

  update() {
    this.timer++;
    if (this.timer >= this.nextEvent) {
      this.timer = 0;
      this.nextEvent = 400 + Math.random() * 600;
      this.trigger();
    }
  },

  trigger() {
    const events = [
      () => {
        showTrapWarning('⚠️ VOTE: Choose who suffers!', 500);
        triggerVote();
      },
      () => {
        showTrapWarning('🌑 DARKNESS FALLS!', 2000);
        darknessFall();
      },
      () => {
        showTrapWarning('🌪️ GRAVITY SURGE!', 2000);
        for (const p of State.players) {
          if (!p.ghost && !p.dead) p.vy -= 8;
        }
      },
      () => {
        const msg = State.ghostMessages[Math.floor(Math.random()*State.ghostMessages.length)];
        showTrapWarning('👻 Ghost says: ' + msg, 3000);
      },
    ];
    events[Math.floor(Math.random() * events.length)]();
  }
};

function darknessFall() {
  const canvas = State.canvas;
  const ctx = State.ctx;
  const overlay = document.createElement('canvas');
  overlay.style.cssText = 'position:fixed;top:54px;left:0;width:100%;height:calc(100vh - 54px);pointer-events:none;z-index:50;';
  overlay.width = canvas.width;
  overlay.height = canvas.height;
  document.body.appendChild(overlay);
  const oc = overlay.getContext('2d');
  let alpha = 0;
  let rising = true;
  const interval = setInterval(() => {
    oc.clearRect(0, 0, canvas.width, canvas.height);
    oc.fillStyle = `rgba(0,0,0,${alpha})`;
    oc.fillRect(0, 0, canvas.width, canvas.height);
    if (rising) { alpha += 0.05; if (alpha >= 0.95) rising = false; }
    else { alpha -= 0.03; if (alpha <= 0) { clearInterval(interval); overlay.remove(); } }
  }, 50);
}

// ============================================================
//  VOTE SYSTEM
// ============================================================
function triggerVote() {
  if (State.voteActive || State.numPlayers < 2) return;
  State.voteActive = true;
  const overlay = document.getElementById('vote-overlay');
  overlay.classList.remove('hidden');
  const opts = document.getElementById('vote-options');
  opts.innerHTML = '';
  State.players.filter(p => !p.ghost).forEach(p => {
    const btn = document.createElement('button');
    btn.className = 'vote-btn';
    btn.textContent = `P${p.id+1} suffers`;
    btn.onclick = () => { applyVotePunishment(p); endVote(); };
    opts.appendChild(btn);
  });
  let t = 5;
  const timerEl = document.getElementById('vote-timer');
  const countdown = setInterval(() => {
    t--;
    timerEl.textContent = t;
    if (t <= 0) {
      clearInterval(countdown);
      // Random
      const alive = State.players.filter(p => !p.ghost);
      if (alive.length) applyVotePunishment(alive[Math.floor(Math.random()*alive.length)]);
      endVote();
    }
  }, 1000);
  State.voteTimeout = countdown;
}

function applyVotePunishment(player) {
  player.vy = JUMP_FORCE * 1.5;
  player.vx = (Math.random() > 0.5 ? 1 : -1) * 8;
  player.takeDamage();
  showTrapWarning(`😈 P${player.id+1} SUFFERS!`, 2000);
}

function endVote() {
  State.voteActive = false;
  document.getElementById('vote-overlay').classList.add('hidden');
  if (State.voteTimeout) clearInterval(State.voteTimeout);
}

// ============================================================
//  ON ESCAPE
// ============================================================
function onPlayerEscape(p) {
  spawnParticles(p.x + PLAYER_W/2, p.y, '#00ff88', 20, 'burst');
  showTrapWarning(`🎉 P${p.id+1} ESCAPED!`, 3000);

  if (State.mode === 'race') {
    const allEscaped = State.players.every(pl => pl.escaped || pl.ghost);
    if (allEscaped || State.numPlayers === 1) {
      setTimeout(() => {
        triggerGameOver(true, `P${p.id+1} conquered the traps in ${State.timer}s!`);
      }, 1200);
    }
  } else if (State.mode === 'betrayal') {
    setTimeout(() => {
      triggerGameOver(true, `P${p.id+1} is the ultimate betrayer!`);
    }, 1200);
  } else if (State.mode === 'coop') {
    const allEscaped = State.players.every(pl => pl.escaped);
    if (allEscaped) {
      setTimeout(() => {
        triggerGameOver(true, 'Both players survived the nightmare!');
      }, 1200);
    }
  }
}

// ============================================================
//  GAME LOOP
// ============================================================
function gameLoop() {
  if (!State.running) return;

  updateParticles();
  TrapSystem.update();
  TrapEvents.update();

  for (const p of State.players) {
    p.update();
  }

  resolvePlayerCollisions();
  updateCamera();
  resizeCanvas();
  render();

  State.prevKeys = { ...State.keys };

  State.frameId = requestAnimationFrame(gameLoop);
}

// ============================================================
//  HUD
// ============================================================
function updateHUD() {
  const p1 = State.players[0];
  const p2 = State.players[1];
  document.getElementById('p1-lives').textContent = '❤️'.repeat(Math.max(0, p1.lives));
  if (p2) {
    document.getElementById('p2-lives').textContent = '❤️'.repeat(Math.max(0, p2.lives));
    document.getElementById('p2-hud').classList.remove('hidden');
  }
  document.getElementById('mode-banner').textContent =
    {race:'🏁 Survival Race', betrayal:'🗡️ Betrayal Mode', coop:'🤝 Co-op Nightmare'}[State.mode] || '';
}

function showTrapWarning(msg, duration = 2000) {
  const el = document.getElementById('trap-warning');
  el.textContent = msg;
  el.classList.remove('hidden');
  clearTimeout(el._timeout);
  el._timeout = setTimeout(() => el.classList.add('hidden'), duration);
}

function showGhostNotif(msg) {
  const el = document.createElement('div');
  el.className = 'ghost-notif';
  el.textContent = msg;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 3000);
}

function flashDamage() {
  let el = document.getElementById('damage-flash');
  if (!el) {
    el = document.createElement('div');
    el.id = 'damage-flash';
    document.body.appendChild(el);
  }
  el.style.opacity = '1';
  setTimeout(() => el.style.opacity = '0', 150);
}

// ============================================================
//  TIMER
// ============================================================
function startTimer() {
  State.timer = 0;
  clearInterval(State.timerInterval);
  State.timerInterval = setInterval(() => {
    if (!State.paused && State.running) {
      State.timer++;
      document.getElementById('timer').textContent = State.timer;
    }
  }, 1000);
}

// ============================================================
//  RESIZE
// ============================================================
function resizeCanvas() {
  const canvas = State.canvas;
  const W = window.innerWidth;
  const H = window.innerHeight - 54;
  if (canvas.width !== W || canvas.height !== H) {
    canvas.width = W;
    canvas.height = H;
    State.width = W;
    State.height = H;
  }
}

// ============================================================
//  GAME OBJECT
// ============================================================
const Game = {
  showScreen(id) {
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    document.getElementById(id).classList.add('active');
  },

  selectMode(mode) {
    State.mode = mode;
    document.querySelectorAll('.mode-card').forEach(c => c.classList.remove('selected'));
    event.currentTarget.classList.add('selected');
    setTimeout(() => this.showScreen('screen-lobby'), 400);
  },

  joinPlayer(id) {
    State.numPlayers = id;
    const slot = document.getElementById(`slot-${id}`);
    slot.classList.add('active');
    slot.querySelector('.player-avatar').classList.remove('empty');
    slot.querySelector('.player-avatar').textContent = '👹';
    slot.querySelector('.player-avatar').classList.add('p2');
    slot.querySelector('span').textContent = 'Player 2';
  },

  startGame() {
    State.mode = document.getElementById('mode-select').value;
    State.map = parseInt(document.getElementById('map-select').value);

    this.showScreen('screen-game');

    // Init canvas
    State.canvas = document.getElementById('gameCanvas');
    State.ctx = State.canvas.getContext('2d');
    resizeCanvas();

    // Build level
    const map = MAPS[State.map];
    State.checkpoints = map.checkpoints.map(c => ({...c, used: false}));
    State.fakeCheckpoints = map.fakeCheckpoints.map(c => ({...c, triggered: false}));
    State.exits = [];

    // Find exits in layout
    const layout = map.layout;
    for (let r = 0; r < layout.length; r++) {
      for (let c = 0; c < layout[r].length; c++) {
        if (layout[r][c] === 9) State.exits.push({x: c, y: r});
      }
    }

    // Create players
    State.players = [];
    const starts = map.startPositions;
    const controls1 = { left:'ArrowLeft', right:'ArrowRight', jump:'ArrowUp', action:'KeyE', emote:'KeyQ' };
    // Also accept WASD
    const controls1b = { left:'KeyA', right:'KeyD', jump:'Space', action:'KeyE', emote:'KeyQ' };
    const controls2 = { left:'KeyJ', right:'KeyL', jump:'KeyO', action:'KeyI', emote:'KeyU' };

    State.players.push(new Player(0, starts[0].x, starts[0].y, controls1b));
    if (State.numPlayers >= 2) {
      State.players.push(new Player(1, starts[1].x, starts[1].y, controls2));
    }

    // Also support WASD for P1 arrows
    State.players[0].controls2 = controls1; // dual controls

    // Traps
    TrapSystem.init(layout);
    State.particles = [];
    State.voteActive = false;
    State.sharedLives = 6;
    State.paused = false;
    State.running = true;

    // Input
    setupInput();
    updateHUD();
    startTimer();

    TrapEvents.timer = 0;
    TrapEvents.nextEvent = 600;

    // Start loop
    cancelAnimationFrame(State.frameId);
    gameLoop();
  },

  pauseGame() {
    State.paused = true;
    this.showScreen('screen-pause');
    document.getElementById('screen-game').classList.add('active');
  },

  resumeGame() {
    State.paused = false;
    document.getElementById('screen-pause').classList.remove('active');
  },

  restartGame() {
    State.running = false;
    cancelAnimationFrame(State.frameId);
    clearInterval(State.timerInterval);
    // Restore layout (reset fake platforms)
    MAPS[1].layout = JSON.parse(JSON.stringify(originalLayouts[1]));
    this.startGame();
  },

  quitToMenu() {
    State.running = false;
    cancelAnimationFrame(State.frameId);
    clearInterval(State.timerInterval);
    MAPS[1].layout = JSON.parse(JSON.stringify(originalLayouts[1]));
    this.showScreen('screen-menu');
  },

  emote(pid, em) {
    const p = State.players[pid];
    if (p) p.triggerEmote(em);
    document.getElementById('emote-wheel').classList.add('hidden');
  }
};

// ============================================================
//  STORE ORIGINAL LAYOUTS (for reset)
// ============================================================
const originalLayouts = {};
for (const k in MAPS) {
  originalLayouts[k] = JSON.parse(JSON.stringify(MAPS[k].layout));
}

// ============================================================
//  GAME OVER
// ============================================================
function triggerGameOver(won, message) {
  State.running = false;
  cancelAnimationFrame(State.frameId);
  clearInterval(State.timerInterval);

  const screen = document.getElementById('screen-gameover');
  document.getElementById('go-icon').textContent = won ? '🏆' : '💀';
  document.getElementById('go-title').textContent = won ? 'ESCAPED!' : 'YOU DIED';
  document.getElementById('go-title').style.color = won ? '#00ff88' : '#ff4466';
  document.getElementById('go-message').textContent = message;
  document.getElementById('go-stats').innerHTML =
    `<div>⏱️ Time: ${State.timer}s</div>
     <div>💀 Deaths: ${State.players.reduce((s, p) => s + (LIVES_MAX - p.lives), 0)}</div>
     <div>🎮 Mode: ${State.mode}</div>`;

  Game.showScreen('screen-gameover');
}

// ============================================================
//  INPUT
// ============================================================
function setupInput() {
  if (State._inputSetup) return;
  State._inputSetup = true;

  window.addEventListener('keydown', e => {
    State.keys[e.code] = true;
    e.preventDefault();

    // P1 dual controls: also accept arrow keys
    if (State.players[0]) {
      const p = State.players[0];
      const c2 = p.controls2;
      if (e.code === c2.left) p.vx -= 2;
      if (e.code === c2.right) p.vx += 2;
      if (e.code === c2.jump && p.onGround) {
        p.vy = JUMP_FORCE;
        p.onGround = false;
      }
    }

    // Emote wheel toggle
    if (e.code === 'KeyQ') {
      const ew = document.getElementById('emote-wheel');
      ew.classList.toggle('hidden');
    }
    if (e.code === 'Escape') Game.pauseGame();
  });

  window.addEventListener('keyup', e => {
    State.keys[e.code] = false;
  });
}

// ============================================================
//  STARTUP
// ============================================================
window.addEventListener('load', () => {
  Game.showScreen('screen-menu');
});

window.addEventListener('resize', () => {
  if (State.running) resizeCanvas();
});