/* ==========================================================================
   engine.js — Core Game Loop, Proportional Scaling, Parallax & State Machine
   ========================================================================== */
(function (global) {
  'use strict';

  const STATES = {
    MENU: 'MENU',
    PLAYING: 'PLAYING',
    PAUSED: 'PAUSED',
    DEAD: 'DEAD',
    LEVEL_COMPLETE: 'LEVEL_COMPLETE',
    LEVELS: 'LEVELS',
    SHOP: 'SHOP',
    DAILY: 'DAILY',
    ACHIEVEMENTS: 'ACHIEVEMENTS',
    STATS: 'STATS',
    SETTINGS: 'SETTINGS'
  };

  function GameEngine(canvas, onStateChange, onHudUpdate, onToast, onLevelComplete, onDeath) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d', { alpha: false });
    this.onStateChange = onStateChange || function () {};
    this.onHudUpdate = onHudUpdate || function () {};
    this.onToast = onToast || function () {};
    this.onLevelComplete = onLevelComplete || function () {};
    this.onDeath = onDeath || function () {};

    this.state = STATES.MENU;
    this.rafId = null;
    this.lastTime = 0;
    this.elapsed = 0;
    this.save = global.GameStorage.load();
    this.particles = new global.ParticleSystem();

    this.levelDef = null;
    this.levelState = null;
    this.player = null;

    this.isDailyRun = false;
    this.dailyChallenge = null;
    this.levelTimer = 0;
    this.levelDeaths = 0;
    this.levelCoins = 0;
    this.levelJumps = 0;
    this.transitionAlpha = 0;
    this.deadTimer = 0;
    this.winTimer = 0;

    this.input = {
      left: false,
      right: false,
      jumpPressed: false,
      jumpReleased: false,
      jumpHeld: false
    };

    // Cached stars & parallax shapes
    this.stars = [];
    for (let i = 0; i < 48; i++) {
      this.stars.push({
        x: Math.random() * 540,
        y: Math.random() * 880,
        r: 1.2 + Math.random() * 2.2,
        speed: 0.4 + Math.random() * 1.4,
        phase: Math.random() * Math.PI * 2
      });
    }
    this.floaters = [];
    for (let i = 0; i < 10; i++) {
      this.floaters.push({
        x: Math.random() * 540,
        y: Math.random() * 860,
        size: 14 + Math.random() * 28,
        speed: 8 + Math.random() * 16,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 0.6,
        kind: i % 3
      });
    }

    // Proportional viewport transform
    this.scale = 1;
    this.offsetX = 0;
    this.offsetY = 0;
    this.dpr = 1;

    this.resize();
    this.loadMenuBackdrop();
    this.hudDirty = true;
    this.lastHudPush = 0;
  }

  GameEngine.prototype.loadMenuBackdrop = function () {
    const id = Math.max(1, Math.min(30, this.save.currentLevel || 1));
    this.levelDef = global.GameLevels.getLevel(id);
    this.levelState = global.GameObstacles.cloneLevelObjects(this.levelDef);
    this.player = global.GamePlayer.createPlayer(this.levelDef.spawn.x, this.levelDef.spawn.y);
  };

  GameEngine.prototype.resize = function () {
    const rect = this.canvas.getBoundingClientRect();
    const cssW = Math.max(1, rect.width || global.innerWidth);
    const cssH = Math.max(1, rect.height || global.innerHeight);
    this.dpr = Math.min(2, global.devicePixelRatio || 1);
    this.canvas.width = Math.round(cssW * this.dpr);
    this.canvas.height = Math.round(cssH * this.dpr);

    const vw = global.GamePhysics.WORLD_W;
    const vh = global.GamePhysics.WORLD_H;
    this.scale = Math.min(cssW / vw, cssH / vh);
    this.offsetX = (cssW - vw * this.scale) * 0.5;
    this.offsetY = (cssH - vh * this.scale) * 0.5;
  };

  GameEngine.prototype.startLoop = function () {
    if (this.rafId !== null) return;
    this.lastTime = performance.now();
    const self = this;
    function frame(now) {
      self.rafId = global.requestAnimationFrame(frame);
      let dt = (now - self.lastTime) / 1000;
      self.lastTime = now;
      if (dt > 0.05) dt = 0.05; // Clamp delta time for stability
      if (dt < 0) dt = 0;
      self.tick(dt);
      self.render();
    }
    this.rafId = global.requestAnimationFrame(frame);
  };

  GameEngine.prototype.stopLoop = function () {
    if (this.rafId !== null) {
      global.cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  };

  GameEngine.prototype.setState = function (next) {
    this.state = next;
    if (next !== STATES.PLAYING) {
      this.input.left = false;
      this.input.right = false;
      this.input.jumpHeld = false;
      this.input.jumpPressed = false;
      this.input.jumpReleased = false;
    }
    this.onStateChange(next);
  };

  GameEngine.prototype.startLevel = function (levelId, dailyChallenge) {
    const id = Math.max(1, Math.min(global.GameLevels.TOTAL_LEVELS, levelId));
    this.levelDef = global.GameLevels.getLevel(id);
    this.levelState = global.GameObstacles.cloneLevelObjects(this.levelDef);
    this.player = global.GamePlayer.createPlayer(this.levelDef.spawn.x, this.levelDef.spawn.y);
    this.player.maxJumps = this.levelDef.doubleJump ? 2 : 1;
    this.player.jumpsLeft = this.player.maxJumps;
    this.particles.clear();

    this.isDailyRun = Boolean(dailyChallenge);
    this.dailyChallenge = dailyChallenge || null;
    this.levelTimer = 0;
    this.levelDeaths = 0;
    this.levelCoins = 0;
    this.levelJumps = 0;
    this.deadTimer = 0;
    this.winTimer = 0;
    this.transitionAlpha = 0.9;

    if (!this.isDailyRun && id <= this.save.unlockedLevel) {
      this.save.currentLevel = id;
      global.GameStorage.save(this.save);
    }

    this.setState(STATES.PLAYING);
    this.pushHud(true);
  };

  GameEngine.prototype.respawnAtCheckpoint = function () {
    if (!this.levelDef || !this.levelState || !this.player) return;
    const savedSpawnX = this.player.spawnX;
    const savedSpawnY = this.player.spawnY;

    // Reset trap states cleanly while preserving reached checkpoints & collected coins
    const prevCp = this.levelState.checkpoints.map(function (c) { return c.reached; });
    const prevCoins = this.levelState.coins.map(function (c) { return c.collected; });
    this.levelState = global.GameObstacles.cloneLevelObjects(this.levelDef);
    for (let i = 0; i < this.levelState.checkpoints.length; i++) {
      this.levelState.checkpoints[i].reached = Boolean(prevCp[i]);
    }
    for (let i = 0; i < this.levelState.coins.length; i++) {
      this.levelState.coins[i].collected = Boolean(prevCoins[i]);
    }

    this.player.spawnX = savedSpawnX;
    this.player.spawnY = savedSpawnY;
    global.GamePlayer.resetPlayerToSpawn(this.player, this.levelDef.doubleJump ? 2 : 1);
    this.particles.clear();
    this.transitionAlpha = 0.45;
    this.deadTimer = 0;
    this.setState(STATES.PLAYING);
    this.pushHud(true);
  };

  GameEngine.prototype.restartLevel = function () {
    if (!this.levelDef) return;
    this.startLevel(this.levelDef.id, this.dailyChallenge);
  };

  GameEngine.prototype.pause = function () {
    if (this.state === STATES.PLAYING) {
      this.setState(STATES.PAUSED);
    }
  };

  GameEngine.prototype.resume = function () {
    if (this.state === STATES.PAUSED) {
      this.setState(STATES.PLAYING);
    }
  };

  GameEngine.prototype.haptic = function (ms) {
    if (!this.save.settings.vibration) return;
    try {
      if (global.AndroidBridge && typeof global.AndroidBridge.vibrate === 'function') {
        global.AndroidBridge.vibrate(ms || 30);
      } else if (global.navigator && typeof global.navigator.vibrate === 'function') {
        global.navigator.vibrate(ms || 30);
      }
    } catch (e) { /* ignore */ }
  };

  GameEngine.prototype.triggerDeath = function () {
    if (!this.player.alive || this.state !== STATES.PLAYING) return;
    this.player.alive = false;
    this.player.vx = -this.player.facing * 95;
    this.player.vy = -340;
    this.deadTimer = 0;

    this.levelDeaths++;
    this.save.totalDeaths++;
    const lid = String(this.levelDef.id);
    this.save.levelDeaths[lid] = (this.save.levelDeaths[lid] || 0) + 1;
    this.save.winStreak = 0;

    const achs = global.GameProgression.evaluateAchievements(this.save, {});
    global.GameStorage.save(this.save);
    achs.forEach(this.emitAchievementToast.bind(this));

    global.GameAudio.play('death');
    this.haptic(65);
    const skin = global.GameProgression.getSkinById(this.save.equippedSkin);
    this.particles.burst(this.player.x + this.player.w * 0.5, this.player.y + this.player.h * 0.5, 22, skin.body, 220, 6, 480, 'square');
    this.particles.burst(this.player.x + this.player.w * 0.5, this.player.y + this.player.h * 0.5, 10, '#FF3D81', 180, 5, 340, 'circle');
    this.particles.shake(10, 0.28);

    const msg = global.I18N.randomDeathMessage();
    this.setState(STATES.DEAD);
    this.onDeath({ message: msg, deaths: this.levelDeaths, levelId: this.levelDef.id });
    this.pushHud(true);
  };

  GameEngine.prototype.triggerWin = function () {
    if (this.player.won || this.state !== STATES.PLAYING) return;
    this.player.won = true;
    this.player.vx = 0;
    this.player.vy = 0;
    this.winTimer = 0;

    const id = this.levelDef.id;
    const key = String(id);
    const elapsedSec = Math.max(0.2, Math.round(this.levelTimer * 100) / 100);
    const prevBest = this.save.bestTimes[key];
    const isNewBest = !prevBest || elapsedSec < prevBest;
    if (isNewBest) {
      this.save.bestTimes[key] = elapsedSec;
    }

    const flawless = this.levelDeaths === 0;
    if (flawless && this.save.flawlessLevels.indexOf(id) === -1) {
      this.save.flawlessLevels.push(id);
    }

    const firstClear = this.save.completedLevels.indexOf(id) === -1;
    if (firstClear) {
      this.save.completedLevels.push(id);
    }

    this.save.totalWins++;
    this.save.winStreak++;
    if (this.save.winStreak > this.save.bestStreak) {
      this.save.bestStreak = this.save.winStreak;
    }

    if (!this.isDailyRun) {
      const nextUnlock = Math.min(global.GameLevels.TOTAL_LEVELS, id + 1);
      if (nextUnlock > this.save.unlockedLevel) {
        this.save.unlockedLevel = nextUnlock;
      }
      this.save.currentLevel = nextUnlock;
    }

    // Coin calculation: clear reward + flawless bonus + collected coins
    let earned = firstClear ? this.levelDef.coinReward : Math.max(5, Math.round(this.levelDef.coinReward * 0.4));
    if (flawless) earned += 10;

    // Daily challenge evaluation (with strict anti-duplicate date lock)
    let dailyResult = null;
    if (this.isDailyRun && this.dailyChallenge) {
      const dc = this.dailyChallenge;
      const alreadyDone = this.save.dailyCompletedDates.indexOf(dc.date) !== -1;
      let passed = false;
      if (dc.mode === 'noDeath') passed = this.levelDeaths === 0;
      else if (dc.mode === 'timeLimit') passed = elapsedSec <= dc.param;
      else if (dc.mode === 'allCoins') passed = this.levelCoins >= dc.param;
      else if (dc.mode === 'limitedJumps') passed = this.levelJumps <= dc.param;

      if (passed && !alreadyDone) {
        this.save.dailyCompletedDates.push(dc.date);
        this.save.dailyCount++;
        earned += dc.reward;
        dailyResult = { passed: true, reward: dc.reward, alreadyDone: false };
      } else {
        dailyResult = { passed: passed, reward: 0, alreadyDone: alreadyDone };
      }
    }

    this.save.coins += earned;
    this.save.lifetimeCoins += earned;

    const achs = global.GameProgression.evaluateAchievements(this.save, {
      flawless: flawless,
      time: elapsedSec
    });
    global.GameStorage.save(this.save);
    achs.forEach(this.emitAchievementToast.bind(this));

    global.GameAudio.play('complete');
    this.haptic(45);
    const fn = this.levelState.finish;
    this.particles.confetti(fn.x + fn.w * 0.5, fn.y + fn.h * 0.4, 38);
    this.particles.shake(5, 0.16);

    const self = this;
    this.setState(STATES.LEVEL_COMPLETE);
    this.onLevelComplete({
      levelId: id,
      world: this.levelDef.world,
      time: elapsedSec,
      prevBest: prevBest || null,
      isNewBest: isNewBest,
      deaths: this.levelDeaths,
      jumps: this.levelJumps,
      coinsEarned: earned + this.levelCoins * 5,
      flawless: flawless,
      dailyResult: dailyResult,
      hasNext: id < global.GameLevels.TOTAL_LEVELS
    });
    this.pushHud(true);

    // Optional interstitial hook (strictly no-op when Ad SDK is not configured)
    if (global.AdManager && !this.isDailyRun) {
      global.AdManager.maybeShowInterstitial(id, function () {});
    }
    return self;
  };

  GameEngine.prototype.emitAchievementToast = function (ach) {
    global.GameAudio.play('achievement');
    const title = global.I18N.isRtl() ? ach.titleFa : ach.title;
    this.onToast(ach.icon + ' ' + global.I18N.t('achUnlocked') + ': ' + title + ' (+' + ach.reward + ')', 'ach');
  };

  GameEngine.prototype.tick = function (dt) {
    this.elapsed += dt;
    if (this.transitionAlpha > 0) {
      this.transitionAlpha = Math.max(0, this.transitionAlpha - dt * 2.4);
    }

    // Animate background floaters smoothly
    for (let i = 0; i < this.floaters.length; i++) {
      const f = this.floaters[i];
      f.y -= f.speed * dt;
      f.rot += f.vrot * dt;
      if (f.y < -60) {
        f.y = 980;
        f.x = Math.random() * 540;
      }
    }

    this.particles.update(dt);

    if (this.state === STATES.DEAD) {
      this.deadTimer += dt;
      global.GamePlayer.updatePlayer(this.player, this.input, [], dt, this.particles, global.GameAudio, global.GameProgression.getSkinById(this.save.equippedSkin));
      return;
    }

    if (this.state === STATES.LEVEL_COMPLETE) {
      this.winTimer += dt;
      global.GamePlayer.updatePlayer(this.player, this.input, [], dt, this.particles, global.GameAudio, global.GameProgression.getSkinById(this.save.equippedSkin));
      return;
    }

    if (this.state !== STATES.PLAYING) return;

    this.levelTimer += dt;
    this.save.totalPlaySeconds += dt;

    const skin = global.GameProgression.getSkinById(this.save.equippedSkin);
    const self = this;

    // 1. Update player physics & collision
    global.GamePlayer.updatePlayer(
      this.player,
      this.input,
      this.levelState.platforms,
      dt,
      this.particles,
      global.GameAudio,
      skin,
      function onJump() {
        self.levelJumps++;
        self.save.totalJumps++;
      }
    );

    // 2. Update obstacles & check traps
    const obRes = global.GameObstacles.updateObstacles(
      this.levelState,
      this.player,
      dt,
      this.elapsed,
      this.particles,
      global.GameAudio
    );

    if (obRes.killed) {
      this.triggerDeath();
      return;
    }

    // 3. Coin pickups
    for (let i = 0; i < this.levelState.coins.length; i++) {
      const c = this.levelState.coins[i];
      if (c.collected) continue;
      const cx = this.player.x + this.player.w * 0.5;
      const cy = this.player.y + this.player.h * 0.5;
      if (Math.hypot(cx - c.x, cy - c.y) < 26) {
        c.collected = true;
        this.levelCoins++;
        this.save.coins += 5;
        this.save.lifetimeCoins += 5;
        global.GameAudio.play('coin');
        this.haptic(18);
        this.particles.burst(c.x, c.y, 10, '#FFC947', 130, 4, 240, 'circle');
        this.particles.popup(c.x, c.y - 10, '+5', '#FFC947', 0.9);
        this.pushHud(true);
      }
    }

    // 4. Finish gate check
    const fn = this.levelState.finish;
    if (global.GamePhysics.aabbOverlap(this.player, { x: fn.x + 6, y: fn.y + 6, w: fn.w - 12, h: fn.h - 10 })) {
      this.triggerWin();
      return;
    }

    // 5. Abyss / ceiling escape bounds check
    if (this.player.y > 905 || this.player.y < -85) {
      this.triggerDeath();
      return;
    }

    // Throttled HUD updates
    if (this.elapsed - this.lastHudPush > 0.12) {
      this.pushHud(false);
    }
  };

  GameEngine.prototype.pushHud = function (force) {
    this.lastHudPush = this.elapsed;
    if (!this.levelDef || !this.levelState) return;
    const distTotal = Math.max(100, Math.hypot(
      this.levelState.finish.x - this.levelDef.spawn.x,
      this.levelState.finish.y - this.levelDef.spawn.y
    ));
    const distRem = Math.hypot(
      this.levelState.finish.x - this.player.x,
      this.levelState.finish.y - this.player.y
    );
    const pct = Math.max(0, Math.min(100, Math.round((1 - distRem / distTotal) * 100)));
    this.onHudUpdate({
      world: this.levelDef.world,
      levelId: this.levelDef.id,
      deaths: this.levelDeaths,
      coins: this.save.coins,
      timer: this.levelTimer,
      progress: pct,
      doubleJump: Boolean(this.levelDef.doubleJump),
      jumpsLeft: this.player.jumpsLeft,
      levelJumps: this.levelJumps,
      daily: this.dailyChallenge
    });
    return force;
  };

  GameEngine.prototype.renderBackground = function (ctx, theme) {
    const W = global.GamePhysics.WORLD_W;
    const H = global.GamePhysics.WORLD_H;

    const grad = ctx.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0, theme.skyTop);
    grad.addColorStop(0.55, theme.skyMid);
    grad.addColorStop(1, theme.skyBot);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    // Subtle animated neon radial glow
    const glow = ctx.createRadialGradient(W * 0.5, H * 0.35, 30, W * 0.5, H * 0.35, 360);
    glow.addColorStop(0, 'rgba(255, 255, 255, 0.08)');
    glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, W, H);

    // Parallax drifting stars
    ctx.fillStyle = theme.starColor;
    for (let i = 0; i < this.stars.length; i++) {
      const s = this.stars[i];
      const twinkle = 0.4 + 0.6 * Math.abs(Math.sin(this.elapsed * s.speed + s.phase));
      ctx.globalAlpha = twinkle;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Floating decorative geometric silhouettes
    ctx.save();
    for (let i = 0; i < this.floaters.length; i++) {
      const f = this.floaters[i];
      ctx.save();
      ctx.translate(f.x, f.y);
      ctx.rotate(f.rot);
      ctx.globalAlpha = 0.08;
      ctx.strokeStyle = theme.accent;
      ctx.lineWidth = 2.5;
      if (f.kind === 0) {
        ctx.strokeRect(-f.size * 0.5, -f.size * 0.5, f.size, f.size);
      } else if (f.kind === 1) {
        ctx.beginPath();
        ctx.arc(0, 0, f.size * 0.5, 0, Math.PI * 2);
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.moveTo(0, -f.size * 0.55);
        ctx.lineTo(f.size * 0.5, f.size * 0.45);
        ctx.lineTo(-f.size * 0.5, f.size * 0.45);
        ctx.closePath();
        ctx.stroke();
      }
      ctx.restore();
    }
    ctx.restore();

    // Parallax mountain/ridge silhouettes at bottom
    const shift = this.player ? (this.player.x - 270) * 0.06 : 0;
    ctx.fillStyle = theme.horizonA;
    ctx.beginPath();
    ctx.moveTo(0, H);
    ctx.lineTo(0, 740);
    ctx.quadraticCurveTo(130 - shift, 670, 270 - shift, 735);
    ctx.quadraticCurveTo(420 - shift, 790, W, 710);
    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = theme.horizonB;
    ctx.beginPath();
    ctx.moveTo(0, H);
    ctx.lineTo(0, 790);
    ctx.quadraticCurveTo(180 - shift * 1.6, 735, 360 - shift * 1.6, 795);
    ctx.quadraticCurveTo(465 - shift * 1.6, 825, W, 765);
    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fill();

    // Subtle danger abyss mist at bottom
    const mist = ctx.createLinearGradient(0, 815, 0, H);
    mist.addColorStop(0, 'rgba(255, 42, 95, 0)');
    mist.addColorStop(1, 'rgba(255, 42, 95, 0.24)');
    ctx.fillStyle = mist;
    ctx.fillRect(0, 815, W, H - 815);
  };

  GameEngine.prototype.render = function () {
    const ctx = this.ctx;
    const cw = this.canvas.width;
    const ch = this.canvas.height;
    const theme = global.GameLevels.getTheme(this.levelDef ? this.levelDef.world : 1);

    // Fill letterbox outer area smoothly with matching deep sky color
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = theme.skyTop;
    ctx.fillRect(0, 0, cw, ch);

    // Apply proportional world transform + screen shake
    const sh = this.particles.getShakeOffset();
    ctx.save();
    ctx.scale(this.dpr, this.dpr);
    ctx.translate(this.offsetX + sh.x * this.scale, this.offsetY + sh.y * this.scale);
    ctx.scale(this.scale, this.scale);

    // Clip cleanly to virtual game arena
    ctx.beginPath();
    ctx.rect(0, 0, global.GamePhysics.WORLD_W, global.GamePhysics.WORLD_H);
    ctx.clip();

    this.renderBackground(ctx, theme);

    if (this.levelState) {
      global.GameObstacles.renderObstacles(ctx, this.levelState, theme, this.elapsed);
    }

    if (this.player) {
      const skin = global.GameProgression.getSkinById(this.save.equippedSkin);
      // Soft grounding shadow when alive
      if (this.player.alive && this.state === STATES.PLAYING) {
        ctx.save();
        ctx.fillStyle = 'rgba(0,0,0,0.22)';
        ctx.beginPath();
        ctx.ellipse(this.player.x + this.player.w * 0.5, this.player.y + this.player.h + 2, 12, 3.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      global.GamePlayer.renderPlayer(ctx, this.player, skin);
    }

    this.particles.render(ctx);

    // Subtle double-jump indicator ring near player when level enables it
    if (this.levelDef && this.levelDef.doubleJump && this.state === STATES.PLAYING && this.player && this.player.alive && !this.player.grounded && this.player.jumpsLeft > 0) {
      ctx.save();
      ctx.strokeStyle = 'rgba(0, 240, 255, 0.5)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(this.player.x + this.player.w * 0.5, this.player.y + this.player.h + 5, 6, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Level transition flash overlay
    if (this.transitionAlpha > 0.01) {
      ctx.fillStyle = 'rgba(20, 12, 48, ' + this.transitionAlpha.toFixed(3) + ')';
      ctx.fillRect(0, 0, global.GamePhysics.WORLD_W, global.GamePhysics.WORLD_H);
    }

    ctx.restore();
  };

  global.GameStates = STATES;
  global.GameEngine = GameEngine;
})(window);
