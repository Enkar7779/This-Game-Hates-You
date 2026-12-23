/* ==========================================================================
   player.js — Expressive Original Cartoon Character with 12 Skins & FX
   ========================================================================== */
(function (global) {
  'use strict';

  function createPlayer(spawnX, spawnY) {
    return {
      x: spawnX,
      y: spawnY,
      spawnX: spawnX,
      spawnY: spawnY,
      w: 28,
      h: 34,
      vx: 0,
      vy: 0,
      facing: 1,
      gravDir: 1,
      grounded: false,
      standingPlatform: null,
      coyoteTimer: 0,
      jumpBufferTimer: 0,
      jumpsLeft: 1,
      maxJumps: 1,
      alive: true,
      won: false,
      expression: 'idle', // idle | run | jump | fall | land | win | surprised | dead
      scaleX: 1,
      scaleY: 1,
      runCycle: 0,
      dustTimer: 0,
      landTimer: 0,
      blinkTimer: 2.5,
      deathSpin: 0,
      teleportCooldown: 0
    };
  }

  function resetPlayerToSpawn(player, maxJumps) {
    player.x = player.spawnX;
    player.y = player.spawnY;
    player.vx = 0;
    player.vy = 0;
    player.facing = 1;
    player.gravDir = 1;
    player.grounded = false;
    player.standingPlatform = null;
    player.coyoteTimer = 0;
    player.jumpBufferTimer = 0;
    player.maxJumps = maxJumps || 1;
    player.jumpsLeft = player.maxJumps;
    player.alive = true;
    player.won = false;
    player.expression = 'idle';
    player.scaleX = 1.18;
    player.scaleY = 0.82;
    player.deathSpin = 0;
    player.teleportCooldown = 0;
  }

  function updatePlayer(player, input, platforms, dt, particles, audio, skin, onJump) {
    const P = global.GamePhysics.PHYSICS;

    if (!player.alive) {
      player.deathSpin += dt * 11;
      player.vy += P.gravity * 0.75 * dt;
      player.x += player.vx * dt;
      player.y += player.vy * dt;
      player.expression = 'dead';
      return;
    }

    if (player.won) {
      player.runCycle += dt * 10;
      player.expression = 'win';
      player.scaleX += (1 + Math.sin(player.runCycle) * 0.08 - player.scaleX) * Math.min(1, dt * 12);
      player.scaleY += (1 - Math.sin(player.runCycle) * 0.08 - player.scaleY) * Math.min(1, dt * 12);
      return;
    }

    const dir = (input.right ? 1 : 0) - (input.left ? 1 : 0);
    if (dir !== 0) player.facing = dir;

    const accel = player.grounded ? P.groundAccel : P.airAccel;
    const decel = player.grounded ? P.groundDecel : P.airDecel;

    if (dir !== 0) {
      player.vx += dir * accel * dt;
      player.vx = global.GamePhysics.clamp(player.vx, -P.moveSpeed, P.moveSpeed);
    } else {
      const sign = Math.sign(player.vx);
      const mag = Math.max(0, Math.abs(player.vx) - decel * dt);
      player.vx = sign * mag;
    }

    // Coyote & jump buffer
    if (player.grounded) {
      player.coyoteTimer = P.coyoteTime;
      player.jumpsLeft = player.maxJumps;
    } else {
      player.coyoteTimer = Math.max(0, player.coyoteTimer - dt);
    }

    if (input.jumpPressed) {
      player.jumpBufferTimer = P.jumpBufferTime;
      input.jumpPressed = false;
    } else {
      player.jumpBufferTimer = Math.max(0, player.jumpBufferTimer - dt);
    }

    // Execute jump or double jump
    if (player.jumpBufferTimer > 0) {
      if (player.coyoteTimer > 0) {
        player.vy = -P.jumpVel * player.gravDir;
        player.grounded = false;
        player.standingPlatform = null;
        player.coyoteTimer = 0;
        player.jumpBufferTimer = 0;
        player.jumpsLeft = Math.max(0, player.maxJumps - 1);
        player.scaleX = 0.76;
        player.scaleY = 1.28;
        audio.play('jump');
        particles.dust(player.x + player.w * 0.5, player.gravDir > 0 ? player.y + player.h : player.y, 0, skin.accent);
        if (onJump) onJump();
      } else if (player.jumpsLeft > 0) {
        player.vy = -P.doubleJumpVel * player.gravDir;
        player.jumpBufferTimer = 0;
        player.jumpsLeft--;
        player.scaleX = 0.74;
        player.scaleY = 1.30;
        audio.play('doubleJump');
        particles.burst(player.x + player.w * 0.5, player.gravDir > 0 ? player.y + player.h : player.y, 8, skin.body, 110, 4, 80, 'circle');
        if (onJump) onJump();
      }
    }

    // Variable jump height cut
    if (input.jumpReleased) {
      input.jumpReleased = false;
      if (player.gravDir > 0 && player.vy < -180) {
        player.vy *= P.jumpCutFactor;
      } else if (player.gravDir < 0 && player.vy > 180) {
        player.vy *= P.jumpCutFactor;
      }
    }

    // Apply gravity
    player.vy += P.gravity * player.gravDir * dt;
    player.vy = global.GamePhysics.clamp(player.vy, -P.maxFallSpeed, P.maxFallSpeed);

    // Resolve collisions
    const res = global.GamePhysics.resolvePlatforms(player, platforms, dt);
    if (res.justLanded) {
      player.scaleX = 1.28;
      player.scaleY = 0.74;
      player.landTimer = 0.14;
      audio.play('land');
      particles.dust(player.x + player.w * 0.5, player.gravDir > 0 ? player.y + player.h : player.y, dir, 'rgba(255,255,255,0.6)');
    }

    // Squash & stretch elastic return
    player.scaleX += (1 - player.scaleX) * Math.min(1, dt * 13);
    player.scaleY += (1 - player.scaleY) * Math.min(1, dt * 13);

    if (player.landTimer > 0) player.landTimer -= dt;
    player.blinkTimer -= dt;
    if (player.blinkTimer < -0.11) player.blinkTimer = 2.2 + Math.random() * 2.4;

    // Expression + run dust
    if (player.grounded) {
      if (player.landTimer > 0) {
        player.expression = 'land';
      } else if (Math.abs(player.vx) > 25) {
        player.expression = 'run';
        player.runCycle += dt * 14;
        player.dustTimer -= dt;
        if (player.dustTimer <= 0) {
          player.dustTimer = 0.14;
          particles.dust(player.x + player.w * 0.5, player.gravDir > 0 ? player.y + player.h : player.y, dir, 'rgba(255,255,255,0.42)');
        }
      } else {
        player.expression = 'idle';
        player.runCycle += dt * 3;
      }
    } else {
      const rising = (player.gravDir > 0 && player.vy < 0) || (player.gravDir < 0 && player.vy > 0);
      if (Math.abs(player.vy) > 490) {
        player.expression = 'surprised';
      } else {
        player.expression = rising ? 'jump' : 'fall';
      }
    }
  }

  function renderCharacter(ctx, cx, cy, w, h, skin, opts) {
    const o = opts || {};
    const facing = o.facing !== undefined ? o.facing : 1;
    const gravDir = o.gravDir !== undefined ? o.gravDir : 1;
    const scaleX = o.scaleX !== undefined ? o.scaleX : 1;
    const scaleY = o.scaleY !== undefined ? o.scaleY : 1;
    const expression = o.expression || 'idle';
    const runCycle = o.runCycle || 0;
    const blink = Boolean(o.blink);
    const spin = o.spin || 0;

    ctx.save();
    ctx.translate(cx, cy);
    if (spin) ctx.rotate(spin);
    ctx.scale(scaleX, scaleY * gravDir);

    // Optional cape behind body
    if (skin.accessory === 'cape') {
      ctx.fillStyle = skin.accent;
      ctx.beginPath();
      ctx.moveTo(-w * 0.35 * facing, -h * 0.18);
      ctx.lineTo(-w * 0.85 * facing, h * 0.38 + Math.sin(runCycle) * 4);
      ctx.lineTo(-w * 0.1 * facing, h * 0.35);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#140B2D';
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    // Little animated feet
    const footLiftL = expression === 'run' ? Math.max(0, Math.sin(runCycle)) * 5 : (expression === 'jump' ? 3 : 0);
    const footLiftR = expression === 'run' ? Math.max(0, -Math.sin(runCycle)) * 5 : (expression === 'jump' ? 3 : 0);
    ctx.fillStyle = skin.dark;
    ctx.beginPath();
    ctx.ellipse(-6, h * 0.44 - footLiftL, 5.5, 4, 0, 0, Math.PI * 2);
    ctx.ellipse(6, h * 0.44 - footLiftR, 5.5, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#140B2D';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Main rounded cube-blob body
    const bw = w;
    const bh = h * 0.88;
    const bx = -bw * 0.5;
    const by = -h * 0.48;

    const grad = ctx.createLinearGradient(bx, by, bx + bw, by + bh);
    grad.addColorStop(0, skin.highlight);
    grad.addColorStop(0.55, skin.body);
    grad.addColorStop(1, skin.dark);

    global.GameObstacles.roundRectPath(ctx, bx, by, bw, bh, 10);
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.strokeStyle = '#140B2D';
    ctx.lineWidth = 2.8;
    ctx.stroke();

    // Glossy cartoon highlight
    ctx.fillStyle = 'rgba(255,255,255,0.42)';
    ctx.beginPath();
    ctx.ellipse(bx + bw * 0.28, by + bh * 0.2, 4.5, 2.5, -0.5, 0, Math.PI * 2);
    ctx.fill();

    // Eyes tracking direction
    const eyeOffX = facing * 2.5;
    const eyeY = by + bh * 0.44;
    const eyeSpread = 6.2;

    if (expression === 'dead') {
      // Funny X X eyes
      ctx.strokeStyle = '#140B2D';
      ctx.lineWidth = 2.6;
      [-eyeSpread, eyeSpread].forEach(function (ex) {
        ctx.beginPath();
        ctx.moveTo(eyeOffX + ex - 3.5, eyeY - 3.5);
        ctx.lineTo(eyeOffX + ex + 3.5, eyeY + 3.5);
        ctx.moveTo(eyeOffX + ex + 3.5, eyeY - 3.5);
        ctx.lineTo(eyeOffX + ex - 3.5, eyeY + 3.5);
        ctx.stroke();
      });
    } else if (blink) {
      ctx.strokeStyle = '#140B2D';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(eyeOffX - eyeSpread - 4, eyeY);
      ctx.lineTo(eyeOffX - eyeSpread + 4, eyeY);
      ctx.moveTo(eyeOffX + eyeSpread - 4, eyeY);
      ctx.lineTo(eyeOffX + eyeSpread + 4, eyeY);
      ctx.stroke();
    } else if (expression === 'win') {
      // Happy arched eyes
      ctx.strokeStyle = '#140B2D';
      ctx.lineWidth = 2.6;
      [-eyeSpread, eyeSpread].forEach(function (ex) {
        ctx.beginPath();
        ctx.arc(eyeOffX + ex, eyeY + 2, 4.2, Math.PI, 0, false);
        ctx.stroke();
      });
    } else {
      const eyeR = expression === 'surprised' ? 5.6 : 4.8;
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(eyeOffX - eyeSpread, eyeY, eyeR, 0, Math.PI * 2);
      ctx.arc(eyeOffX + eyeSpread, eyeY, eyeR, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#140B2D';
      ctx.lineWidth = 1.6;
      ctx.stroke();

      const pupilR = expression === 'surprised' ? 1.8 : 2.5;
      const pyOff = expression === 'jump' ? -1.5 : (expression === 'fall' ? 1.5 : 0);
      ctx.fillStyle = skin.eye || '#140B2D';
      ctx.beginPath();
      ctx.arc(eyeOffX - eyeSpread + facing * 1.4, eyeY + pyOff, pupilR, 0, Math.PI * 2);
      ctx.arc(eyeOffX + eyeSpread + facing * 1.4, eyeY + pyOff, pupilR, 0, Math.PI * 2);
      ctx.fill();

      // Tiny eye sparkle
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(eyeOffX - eyeSpread + facing * 0.6, eyeY + pyOff - 1.1, 1, 0, Math.PI * 2);
      ctx.arc(eyeOffX + eyeSpread + facing * 0.6, eyeY + pyOff - 1.1, 1, 0, Math.PI * 2);
      ctx.fill();
    }

    // Cheek blush
    ctx.fillStyle = 'rgba(255, 80, 140, 0.35)';
    ctx.beginPath();
    ctx.ellipse(eyeOffX - 10, eyeY + 6, 3, 1.8, 0, 0, Math.PI * 2);
    ctx.ellipse(eyeOffX + 10, eyeY + 6, 3, 1.8, 0, 0, Math.PI * 2);
    ctx.fill();

    // Mouth expressions
    const my = by + bh * 0.74;
    ctx.strokeStyle = '#140B2D';
    ctx.lineWidth = 2.2;
    ctx.fillStyle = '#140B2D';
    if (expression === 'surprised' || expression === 'fall') {
      ctx.beginPath();
      ctx.ellipse(eyeOffX, my, 3.2, 4, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (expression === 'dead') {
      ctx.beginPath();
      ctx.arc(eyeOffX, my + 3, 4.5, Math.PI * 1.15, Math.PI * 1.85);
      ctx.stroke();
    } else if (expression === 'win') {
      ctx.beginPath();
      ctx.arc(eyeOffX, my - 1, 5.5, 0, Math.PI);
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.arc(eyeOffX, my - 2, 4.5, 0.15 * Math.PI, 0.85 * Math.PI);
      ctx.stroke();
    }

    // Cosmetic skin accessories!
    drawAccessory(ctx, skin.accessory, skin.accent, by, bw, bh, facing);

    ctx.restore();
  }

  function drawAccessory(ctx, acc, color, by, bw, bh, facing) {
    if (!acc || acc === 'none' || acc === 'cape') return;
    ctx.save();
    ctx.strokeStyle = '#140B2D';
    ctx.lineWidth = 2;
    ctx.fillStyle = color;

    if (acc === 'crown') {
      ctx.beginPath();
      ctx.moveTo(-9, by + 2);
      ctx.lineTo(-10, by - 9);
      ctx.lineTo(-4, by - 4);
      ctx.lineTo(0, by - 12);
      ctx.lineTo(4, by - 4);
      ctx.lineTo(10, by - 9);
      ctx.lineTo(9, by + 2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (acc === 'horns') {
      [-9, 9].forEach(function (hx) {
        const s = Math.sign(hx);
        ctx.beginPath();
        ctx.moveTo(hx - 3, by + 2);
        ctx.lineTo(hx + s * 4, by - 10);
        ctx.lineTo(hx + 3, by + 2);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      });
    } else if (acc === 'halo') {
      ctx.strokeStyle = color;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(0, by - 8, 10, 3.5, 0, 0, Math.PI * 2);
      ctx.stroke();
    } else if (acc === 'cat_ears') {
      [-9, 9].forEach(function (ex) {
        ctx.beginPath();
        ctx.moveTo(ex - 4, by + 2);
        ctx.lineTo(ex, by - 9);
        ctx.lineTo(ex + 4, by + 2);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      });
    } else if (acc === 'headband') {
      ctx.fillRect(-bw * 0.52, by + 4, bw * 1.04, 5);
      ctx.strokeRect(-bw * 0.52, by + 4, bw * 1.04, 5);
      // Trailing ribbon
      ctx.beginPath();
      ctx.moveTo(-bw * 0.52 * facing, by + 6);
      ctx.lineTo(-bw * 0.85 * facing, by + 11);
      ctx.lineTo(-bw * 0.72 * facing, by + 3);
      ctx.closePath();
      ctx.fill();
    } else if (acc === 'leaf') {
      ctx.beginPath();
      ctx.moveTo(0, by + 1);
      ctx.lineTo(0, by - 6);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(5, by - 8, 6, 3.2, -0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (acc === 'antenna') {
      ctx.beginPath();
      ctx.moveTo(0, by + 1);
      ctx.lineTo(0, by - 10);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, by - 11, 3.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (acc === 'beanie') {
      ctx.beginPath();
      ctx.arc(0, by + 3, 13, Math.PI, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(0, by - 11, 3.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (acc === 'visor') {
      ctx.fillStyle = color;
      ctx.fillRect(-12, by + bh * 0.30, 24, 6);
      ctx.strokeRect(-12, by + bh * 0.30, 24, 6);
    } else if (acc === 'glasses') {
      ctx.strokeStyle = '#140B2D';
      ctx.lineWidth = 2.4;
      ctx.fillStyle = color;
      ctx.fillRect(-11, by + bh * 0.32, 9, 7);
      ctx.fillRect(2, by + bh * 0.32, 9, 7);
      ctx.strokeRect(-11, by + bh * 0.32, 9, 7);
      ctx.strokeRect(2, by + bh * 0.32, 9, 7);
      ctx.beginPath();
      ctx.moveTo(-2, by + bh * 0.38);
      ctx.lineTo(2, by + bh * 0.38);
      ctx.stroke();
    } else if (acc === 'bowtie') {
      ctx.beginPath();
      ctx.moveTo(0, by + bh - 4);
      ctx.lineTo(-7, by + bh - 8);
      ctx.lineTo(-7, by + bh);
      ctx.closePath();
      ctx.moveTo(0, by + bh - 4);
      ctx.lineTo(7, by + bh - 8);
      ctx.lineTo(7, by + bh);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }

  function renderPlayer(ctx, player, skin) {
    renderCharacter(
      ctx,
      player.x + player.w * 0.5,
      player.y + player.h * 0.5,
      player.w,
      player.h,
      skin,
      {
        facing: player.facing,
        gravDir: player.gravDir,
        scaleX: player.scaleX,
        scaleY: player.scaleY,
        expression: player.expression,
        runCycle: player.runCycle,
        blink: player.blinkTimer < 0,
        spin: player.alive ? 0 : player.deathSpin
      }
    );
  }

  global.GamePlayer = {
    createPlayer: createPlayer,
    resetPlayerToSpawn: resetPlayerToSpawn,
    updatePlayer: updatePlayer,
    renderPlayer: renderPlayer,
    renderCharacter: renderCharacter
  };
})(window);
