/* ==========================================================================
   obstacles.js — All 10 Evil Trap Mechanics (A–J) with Fair Telegraphing
   ========================================================================== */
(function (global) {
  'use strict';

  function roundRectPath(ctx, x, y, w, h, r) {
    const rr = Math.min(r, w * 0.5, h * 0.5);
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.arcTo(x + w, y, x + w, y + h, rr);
    ctx.arcTo(x + w, y + h, x, y + h, rr);
    ctx.arcTo(x, y + h, x, y, rr);
    ctx.arcTo(x, y, x + w, y, rr);
    ctx.closePath();
  }

  function cloneLevelObjects(def) {
    const platforms = (def.platforms || []).map(function (p) {
      return {
        x: p.x, y: p.y, w: p.w, h: p.h,
        baseX: p.x, baseY: p.y,
        type: p.type || 'solid', // solid | disappear | fake | moving | surprise | fakeSafe
        solid: true,
        gone: false,
        triggered: false,
        triggerTimer: 0,
        delay: p.delay !== undefined ? p.delay : (p.type === 'surprise' ? 0.55 : (p.type === 'disappear' ? 0.65 : 0.25)),
        respawn: p.respawn !== undefined ? p.respawn : 2.6,
        respawnTimer: 0,
        vx: 0, vy: 0, dx: 0, dy: 0,
        // moving props
        axis: p.axis || 'x',
        range: p.range || 0,
        speed: p.speed || 1.8,
        phase: p.phase || 0,
        // fakeSafe spike pop
        trapActive: false,
        trapHeight: 0,
        shakeOffset: 0
      };
    });

    const spikes = (def.spikes || []).map(function (s) {
      return {
        x: s.x, y: s.y, w: s.w || 28, h: s.h || 20,
        baseX: s.x, baseY: s.y,
        dir: s.dir || 'up',
        type: s.type || 'static', // static | moving
        axis: s.axis || 'x',
        range: s.range || 0,
        speed: s.speed || 2.0,
        phase: s.phase || 0
      };
    });

    const fallingBlocks = (def.falling || []).map(function (f) {
      return {
        x: f.x, y: f.y, w: f.w || 42, h: f.h || 42,
        baseY: f.y,
        state: 'idle', // idle | warn | fall | rest
        timer: 0,
        warnTime: f.warnTime !== undefined ? f.warnTime : 0.42,
        vy: 0,
        triggerW: f.triggerW !== undefined ? f.triggerW : 75,
        resetTime: 2.2
      };
    });

    const gravityZones = (def.gravityZones || []).map(function (g) {
      return {
        x: g.x, y: g.y, w: g.w, h: g.h,
        dir: g.dir !== undefined ? g.dir : -1
      };
    });

    const teleports = (def.teleports || []).map(function (t, i) {
      return {
        id: t.id || ('tp' + i),
        x: t.x, y: t.y, w: t.w || 38, h: t.h || 48,
        targetX: t.targetX, targetY: t.targetY,
        color: t.color || (t.isTrap ? '#FF3D81' : '#00F0FF'),
        isTrap: Boolean(t.isTrap),
        pulse: Math.random() * Math.PI * 2
      };
    });

    const invisibleZones = (def.invisibleZones || []).map(function (z) {
      return {
        x: z.x, y: z.y, w: z.w, h: z.h,
        warnRadius: z.warnRadius || 120,
        period: z.period || 2.8,
        phase: z.phase || 0,
        active: false,
        warning: false,
        alpha: 0
      };
    });

    const coins = (def.coins || []).map(function (c) {
      return { x: c.x, y: c.y, r: 11, collected: false, bob: Math.random() * Math.PI * 2 };
    });

    const checkpoints = (def.checkpoints || []).map(function (cp) {
      return { x: cp.x, y: cp.y, reached: false, bounce: 0 };
    });

    const finish = {
      x: def.finish.x, y: def.finish.y, w: 46, h: 58, pulse: 0
    };

    return {
      platforms: platforms,
      spikes: spikes,
      fallingBlocks: fallingBlocks,
      gravityZones: gravityZones,
      teleports: teleports,
      invisibleZones: invisibleZones,
      coins: coins,
      checkpoints: checkpoints,
      finish: finish
    };
  }

  function updateObstacles(levelState, player, dt, elapsed, particles, audio) {
    const aabb = global.GamePhysics.aabbOverlap;
    let killed = false;
    let killReason = '';

    // 1. Update platforms (A: disappear, B: fake, C: moving, D: fakeSafe, G: surprise)
    for (let i = 0; i < levelState.platforms.length; i++) {
      const p = levelState.platforms[i];
      p.dx = 0;
      p.dy = 0;
      p.shakeOffset = 0;

      if (p.type === 'moving') {
        const prevX = p.x;
        const prevY = p.y;
        const off = Math.sin(elapsed * p.speed + p.phase) * p.range;
        if (p.axis === 'y') {
          p.y = p.baseY + off;
        } else {
          p.x = p.baseX + off;
        }
        p.dx = p.x - prevX;
        p.dy = p.y - prevY;
      }

      if (p.type === 'disappear' || p.type === 'surprise') {
        if (p.gone) {
          p.respawnTimer -= dt;
          if (p.respawnTimer <= 0) {
            p.gone = false;
            p.solid = true;
            p.triggered = false;
            p.triggerTimer = 0;
          }
        } else if (p.triggered) {
          p.triggerTimer += dt;
          p.shakeOffset = Math.sin(p.triggerTimer * 52) * 3.5;
          if (p.triggerTimer >= p.delay) {
            p.gone = true;
            p.solid = false;
            p.respawnTimer = p.respawn;
            particles.burst(p.x + p.w * 0.5, p.y + p.h * 0.5, 10, p.type === 'surprise' ? '#FF3D81' : '#FFC947', 130, 5, 340, 'square');
            audio.play('trap');
          }
        } else if (player.standingPlatform === p) {
          p.triggered = true;
          p.triggerTimer = 0;
          audio.play('trap');
        }
      }

      if (p.type === 'fake') {
        if (p.gone) {
          p.respawnTimer -= dt;
          if (p.respawnTimer <= 0) {
            p.x = p.baseX;
            p.y = p.baseY;
            p.vy = 0;
            p.gone = false;
            p.solid = true;
            p.triggered = false;
            p.triggerTimer = 0;
          }
        } else if (p.triggered) {
          p.triggerTimer += dt;
          if (p.triggerTimer < p.delay) {
            p.shakeOffset = Math.sin(p.triggerTimer * 60) * 4;
          } else {
            p.solid = false;
            p.vy += 1250 * dt;
            p.y += p.vy * dt;
            if (p.y > global.GamePhysics.WORLD_H + 120) {
              p.gone = true;
              p.respawnTimer = p.respawn;
            }
          }
        } else if (player.standingPlatform === p) {
          p.triggered = true;
          p.triggerTimer = 0;
          audio.play('trap');
        }
      }

      if (p.type === 'fakeSafe') {
        if (p.triggered) {
          p.triggerTimer += dt;
          if (p.triggerTimer >= p.delay && !p.trapActive) {
            p.trapActive = true;
            audio.play('trap');
            particles.burst(p.x + p.w * 0.5, p.y, 10, '#FF3D81', 110, 4, 260, 'square');
          }
          if (p.trapActive) {
            p.trapHeight = Math.min(20, p.trapHeight + 175 * dt);
            const spikeBox = { x: p.x + 6, y: p.y - p.trapHeight + 4, w: p.w - 12, h: Math.max(4, p.trapHeight - 4) };
            if (p.trapHeight > 8 && aabb(player, spikeBox) && player.alive) {
              killed = true;
              killReason = 'fakeSafe';
            }
            if (p.triggerTimer > p.delay + 1.8) {
              p.trapActive = false;
              p.triggered = false;
              p.triggerTimer = 0;
            }
          }
        } else {
          if (p.trapHeight > 0) p.trapHeight = Math.max(0, p.trapHeight - 90 * dt);
          if (player.standingPlatform === p) {
            p.triggered = true;
            p.triggerTimer = 0;
          }
        }
      }
    }

    // 2. Moving & Static Spikes (H)
    for (let i = 0; i < levelState.spikes.length; i++) {
      const s = levelState.spikes[i];
      if (s.type === 'moving') {
        const off = Math.sin(elapsed * s.speed + s.phase) * s.range;
        if (s.axis === 'y') s.y = s.baseY + off;
        else s.x = s.baseX + off;
      }
      if (player.alive && aabb(player, global.GamePhysics.getHazardHitbox(s))) {
        killed = true;
        killReason = 'spike';
      }
    }

    // 3. Falling Obstacles (F)
    for (let i = 0; i < levelState.fallingBlocks.length; i++) {
      const f = levelState.fallingBlocks[i];
      if (f.state === 'idle') {
        const cx = f.x + f.w * 0.5;
        const px = player.x + player.w * 0.5;
        const below = player.y > f.y - 10;
        if (player.alive && below && Math.abs(px - cx) < f.triggerW) {
          f.state = 'warn';
          f.timer = 0;
          audio.play('trap');
        }
      } else if (f.state === 'warn') {
        f.timer += dt;
        if (f.timer >= f.warnTime) {
          f.state = 'fall';
          f.vy = 140;
        }
      } else if (f.state === 'fall') {
        f.vy = Math.min(820, f.vy + 1650 * dt);
        f.y += f.vy * dt;
        if (player.alive && aabb(player, { x: f.x + 3, y: f.y + 3, w: f.w - 6, h: f.h - 6 })) {
          killed = true;
          killReason = 'falling';
        }
        if (f.y > global.GamePhysics.WORLD_H + 80) {
          f.state = 'rest';
          f.timer = f.resetTime;
        }
      } else if (f.state === 'rest') {
        f.timer -= dt;
        if (f.timer <= 0) {
          f.state = 'idle';
          f.y = f.baseY;
          f.vy = 0;
        }
      }
    }

    // 4. Gravity Zones (E)
    let desiredGrav = 1;
    for (let i = 0; i < levelState.gravityZones.length; i++) {
      const gz = levelState.gravityZones[i];
      if (aabb(player, gz)) {
        desiredGrav = gz.dir;
      }
    }
    if (desiredGrav !== player.gravDir) {
      player.gravDir = desiredGrav;
      player.vy *= 0.25;
      audio.play('gravityFlip');
      particles.burst(player.x + player.w * 0.5, player.y + player.h * 0.5, 10, '#B76CFF', 130, 4, 0, 'circle');
      particles.popup(player.x + player.w * 0.5, player.y - 12, desiredGrav < 0 ? '↑ GRAVITY' : '↓ GRAVITY', '#D6A4FF', 0.85);
    }

    // 5. Teleport Traps (I)
    if (player.teleportCooldown > 0) player.teleportCooldown -= dt;
    for (let i = 0; i < levelState.teleports.length; i++) {
      const tp = levelState.teleports[i];
      tp.pulse += dt * 4.5;
      if (player.alive && player.teleportCooldown <= 0 && aabb(player, tp)) {
        particles.burst(player.x + player.w * 0.5, player.y + player.h * 0.5, 14, tp.color, 170, 5, 0, 'circle');
        player.x = tp.targetX;
        player.y = tp.targetY;
        player.vx *= 0.2;
        player.vy = -120 * player.gravDir;
        player.teleportCooldown = 0.7;
        audio.play('teleport');
        particles.burst(player.x + player.w * 0.5, player.y + player.h * 0.5, 14, tp.color, 170, 5, 0, 'circle');
        if (tp.isTrap) {
          particles.popup(player.x + player.w * 0.5, player.y - 18, 'NOPE!', '#FF3D81', 1.0);
        }
      }
    }

    // 6. Invisible Danger Zones (J) — telegraph pulse before activating
    for (let i = 0; i < levelState.invisibleZones.length; i++) {
      const z = levelState.invisibleZones[i];
      const t = (elapsed + z.phase) % z.period;
      const warnStart = z.period * 0.35;
      const activeStart = z.period * 0.62;
      z.warning = t >= warnStart && t < activeStart;
      z.active = t >= activeStart;

      const distX = (player.x + player.w * 0.5) - (z.x + z.w * 0.5);
      const distY = (player.y + player.h * 0.5) - (z.y + z.h * 0.5);
      const dist = Math.hypot(distX, distY);
      const near = dist < z.warnRadius;

      const targetAlpha = z.active ? 1.0 : (z.warning ? 0.55 : (near ? 0.22 : 0.08));
      z.alpha += (targetAlpha - z.alpha) * Math.min(1, dt * 10);

      if (player.alive && z.active && aabb(player, { x: z.x + 4, y: z.y + 4, w: z.w - 8, h: z.h - 8 })) {
        killed = true;
        killReason = 'invisible';
      }
    }

    // 7. Checkpoints
    for (let i = 0; i < levelState.checkpoints.length; i++) {
      const cp = levelState.checkpoints[i];
      if (cp.bounce > 0) cp.bounce = Math.max(0, cp.bounce - dt * 3.5);
      if (!cp.reached && player.alive && aabb(player, { x: cp.x - 10, y: cp.y - 42, w: 34, h: 46 })) {
        cp.reached = true;
        cp.bounce = 1;
        player.spawnX = cp.x;
        player.spawnY = cp.y - player.h - 2;
        audio.play('checkpoint');
        particles.burst(cp.x + 6, cp.y - 26, 16, '#6BFF8E', 160, 5, 220, 'square');
        particles.popup(cp.x + 6, cp.y - 52, global.I18N.t('checkpointReached'), '#6BFF8E', 0.95);
      }
    }

    // 8. Finish portal pulse
    levelState.finish.pulse += dt * 4.2;

    return { killed: killed, killReason: killReason };
  }

  function renderObstacles(ctx, levelState, theme, elapsed) {
    // 1. Gravity zones behind everything
    for (let i = 0; i < levelState.gravityZones.length; i++) {
      const gz = levelState.gravityZones[i];
      const up = gz.dir < 0;
      const grad = ctx.createLinearGradient(gz.x, gz.y, gz.x, gz.y + gz.h);
      if (up) {
        grad.addColorStop(0, 'rgba(183, 108, 255, 0.30)');
        grad.addColorStop(1, 'rgba(0, 240, 255, 0.10)');
      } else {
        grad.addColorStop(0, 'rgba(0, 240, 255, 0.12)');
        grad.addColorStop(1, 'rgba(255, 201, 71, 0.25)');
      }
      ctx.save();
      roundRectPath(ctx, gz.x, gz.y, gz.w, gz.h, 12);
      ctx.fillStyle = grad;
      ctx.fill();
      ctx.strokeStyle = up ? 'rgba(214, 164, 255, 0.65)' : 'rgba(0, 240, 255, 0.55)';
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 6]);
      ctx.stroke();
      ctx.setLineDash([]);

      // Animated directional chevrons
      ctx.beginPath();
      ctx.clip();
      ctx.strokeStyle = up ? 'rgba(220, 175, 255, 0.55)' : 'rgba(120, 248, 255, 0.55)';
      ctx.lineWidth = 3;
      const step = 36;
      const shift = (elapsed * 55) % step;
      const startY = gz.y - step;
      for (let yy = startY; yy < gz.y + gz.h + step; yy += step) {
        const yPos = up ? (yy - shift) : (yy + shift);
        const cx = gz.x + gz.w * 0.5;
        const cw = Math.min(22, gz.w * 0.32);
        ctx.beginPath();
        if (up) {
          ctx.moveTo(cx - cw, yPos + 10);
          ctx.lineTo(cx, yPos);
          ctx.lineTo(cx + cw, yPos + 10);
        } else {
          ctx.moveTo(cx - cw, yPos - 10);
          ctx.lineTo(cx, yPos);
          ctx.lineTo(cx + cw, yPos - 10);
        }
        ctx.stroke();
      }
      ctx.restore();
    }

    // 2. Invisible danger zones (J)
    for (let i = 0; i < levelState.invisibleZones.length; i++) {
      const z = levelState.invisibleZones[i];
      if (z.alpha <= 0.02) continue;
      ctx.save();
      ctx.globalAlpha = z.alpha;
      roundRectPath(ctx, z.x, z.y, z.w, z.h, 8);
      if (z.active) {
        ctx.fillStyle = 'rgba(255, 42, 95, 0.85)';
        ctx.fill();
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 2.5;
        ctx.stroke();
        // Zap X pattern
        ctx.strokeStyle = '#FFE36B';
        ctx.lineWidth = 3;
        ctx.beginPath();
        const midY = z.y + z.h * 0.5;
        for (let xx = z.x + 8; xx < z.x + z.w - 6; xx += 14) {
          ctx.moveTo(xx, midY + ((Math.floor(xx) % 28 === 0) ? -6 : 6));
          ctx.lineTo(xx + 14, midY + ((Math.floor(xx) % 28 === 0) ? 6 : -6));
        }
        ctx.stroke();
      } else {
        ctx.fillStyle = z.warning ? 'rgba(255, 195, 40, 0.35)' : 'rgba(255, 61, 129, 0.2)';
        ctx.fill();
        ctx.strokeStyle = z.warning ? '#FFC947' : '#FF3D81';
        ctx.lineWidth = 2;
        ctx.setLineDash([5, 5]);
        ctx.stroke();
        ctx.setLineDash([]);
        if (z.warning) {
          ctx.fillStyle = '#FFE36B';
          ctx.font = '900 15px system-ui, sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('!', z.x + z.w * 0.5, z.y + z.h * 0.5);
        }
      }
      ctx.restore();
    }

    // 3. Platforms
    for (let i = 0; i < levelState.platforms.length; i++) {
      const p = levelState.platforms[i];
      if (p.gone) {
        // Faint dashed outline showing where disappearing/surprise platform will respawn
        ctx.save();
        ctx.strokeStyle = 'rgba(255,255,255,0.18)';
        ctx.lineWidth = 2;
        ctx.setLineDash([5, 5]);
        roundRectPath(ctx, p.baseX, p.baseY, p.w, p.h, 8);
        ctx.stroke();
        ctx.restore();
        continue;
      }

      const drawX = p.x + p.shakeOffset;
      const drawY = p.y;

      // FakeSafe hidden spikes emerging
      if (p.type === 'fakeSafe' && p.trapHeight > 0.5) {
        drawSpikeRow(ctx, drawX + 6, drawY - p.trapHeight, p.w - 12, p.trapHeight, 'up', '#FF3D81');
      }

      ctx.save();
      // Drop shadow
      ctx.fillStyle = 'rgba(10, 6, 28, 0.45)';
      roundRectPath(ctx, drawX, drawY + 5, p.w, p.h, 8);
      ctx.fill();

      // Base body gradient by type
      const grad = ctx.createLinearGradient(drawX, drawY, drawX, drawY + p.h);
      let topCap = theme.platTop;
      if (p.type === 'disappear') {
        grad.addColorStop(0, p.triggered ? '#FF9B42' : '#FFC947');
        grad.addColorStop(1, p.triggered ? '#B33F26' : '#C97B1C');
        topCap = p.triggered ? '#FFE3B0' : '#FFF09E';
      } else if (p.type === 'fake') {
        grad.addColorStop(0, theme.platA);
        grad.addColorStop(1, theme.platB);
        topCap = theme.platTop;
      } else if (p.type === 'moving') {
        grad.addColorStop(0, '#00D9F5');
        grad.addColorStop(1, '#2D5BFF');
        topCap = '#9EFBFF';
      } else if (p.type === 'surprise') {
        grad.addColorStop(0, p.triggered ? '#FF3D81' : theme.platA);
        grad.addColorStop(1, p.triggered ? '#961A4D' : theme.platB);
        topCap = p.triggered ? '#FFB3CD' : theme.platTop;
      } else if (p.type === 'fakeSafe') {
        grad.addColorStop(0, '#2EDB82');
        grad.addColorStop(1, '#12855B');
        topCap = '#9EFFC9';
      } else {
        grad.addColorStop(0, theme.platA);
        grad.addColorStop(1, theme.platB);
      }

      roundRectPath(ctx, drawX, drawY, p.w, p.h, 8);
      ctx.fillStyle = grad;
      ctx.fill();

      // Top highlight cap
      roundRectPath(ctx, drawX + 2, drawY + 2, p.w - 4, Math.min(8, p.h * 0.38), 5);
      ctx.fillStyle = topCap;
      ctx.globalAlpha = 0.85;
      ctx.fill();
      ctx.globalAlpha = 1;

      // Subtle dark cartoon outline
      roundRectPath(ctx, drawX, drawY, p.w, p.h, 8);
      ctx.strokeStyle = 'rgba(18, 10, 44, 0.8)';
      ctx.lineWidth = 2.5;
      ctx.stroke();

      // Fair visual telegraphs!
      if (p.type === 'disappear') {
        // Dashed crack marks
        ctx.strokeStyle = 'rgba(80, 32, 0, 0.55)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(drawX + p.w * 0.32, drawY + 3);
        ctx.lineTo(drawX + p.w * 0.38, drawY + p.h * 0.6);
        ctx.moveTo(drawX + p.w * 0.68, drawY + p.h - 2);
        ctx.lineTo(drawX + p.w * 0.62, drawY + p.h * 0.35);
        ctx.stroke();
      } else if (p.type === 'fake') {
        // Subtle hairline crack + slight seam tells observant players it's suspicious
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(drawX + p.w * 0.5, drawY + 2);
        ctx.lineTo(drawX + p.w * 0.44, drawY + p.h * 0.52);
        ctx.lineTo(drawX + p.w * 0.55, drawY + p.h - 2);
        ctx.stroke();
      } else if (p.type === 'moving') {
        // Track bolts
        ctx.fillStyle = 'rgba(255,255,255,0.75)';
        ctx.beginPath();
        ctx.arc(drawX + 10, drawY + p.h * 0.5, 2.5, 0, Math.PI * 2);
        ctx.arc(drawX + p.w - 10, drawY + p.h * 0.5, 2.5, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.type === 'surprise' && p.triggered) {
        // Flashing warning stripes
        ctx.fillStyle = '#FFE36B';
        ctx.font = '900 12px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('!', drawX + p.w * 0.5, drawY + p.h * 0.52);
      } else if (p.type === 'fakeSafe') {
        // Cheeky checkmark/smile badge that flips into warning when triggered
        ctx.fillStyle = p.triggered ? '#FFE36B' : 'rgba(255,255,255,0.85)';
        ctx.font = '900 11px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(p.triggered ? '!!' : 'SAFE?', drawX + p.w * 0.5, drawY + p.h * 0.56);
      }

      ctx.restore();
    }

    // 4. Falling obstacles (F)
    for (let i = 0; i < levelState.fallingBlocks.length; i++) {
      const f = levelState.fallingBlocks[i];
      if (f.state === 'rest') continue;

      if (f.state === 'warn' || f.state === 'idle') {
        // Faint vertical warning track for fair telegraphing
        ctx.save();
        ctx.strokeStyle = f.state === 'warn' ? 'rgba(255, 61, 129, 0.78)' : 'rgba(255, 255, 255, 0.14)';
        ctx.lineWidth = f.state === 'warn' ? 2.5 : 1.5;
        ctx.setLineDash([6, 6]);
        ctx.beginPath();
        ctx.moveTo(f.x + f.w * 0.5, f.y + f.h);
        ctx.lineTo(f.x + f.w * 0.5, Math.min(820, f.y + 420));
        ctx.stroke();
        ctx.restore();
      }

      const sx = f.state === 'warn' ? Math.sin(elapsed * 70) * 3 : 0;
      ctx.save();
      roundRectPath(ctx, f.x + sx, f.y, f.w, f.h, 8);
      const grad = ctx.createLinearGradient(f.x, f.y, f.x, f.y + f.h);
      grad.addColorStop(0, f.state === 'warn' ? '#FF5E7E' : '#8558F5');
      grad.addColorStop(1, f.state === 'warn' ? '#C71F4F' : '#402287');
      ctx.fillStyle = grad;
      ctx.fill();
      ctx.strokeStyle = '#140B2D';
      ctx.lineWidth = 3;
      ctx.stroke();

      // Angry cartoon eyes on the falling block!
      const bx = f.x + sx + f.w * 0.5;
      const by = f.y + f.h * 0.52;
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(bx - 8, by, 5, 0, Math.PI * 2);
      ctx.arc(bx + 8, by, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#140B2D';
      ctx.beginPath();
      ctx.arc(bx - 8, by + (f.state === 'fall' ? 2 : 0), 2.5, 0, Math.PI * 2);
      ctx.arc(bx + 8, by + (f.state === 'fall' ? 2 : 0), 2.5, 0, Math.PI * 2);
      ctx.fill();
      // Angry brows
      ctx.strokeStyle = '#140B2D';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(bx - 13, by - 7);
      ctx.lineTo(bx - 4, by - 4);
      ctx.moveTo(bx + 13, by - 7);
      ctx.lineTo(bx + 4, by - 4);
      ctx.stroke();

      // Bottom spikes on block
      drawSpikeRow(ctx, f.x + sx + 4, f.y + f.h - 2, f.w - 8, 9, 'down', '#FF3D81');
      ctx.restore();
    }

    // 5. Spikes (H)
    for (let i = 0; i < levelState.spikes.length; i++) {
      const s = levelState.spikes[i];
      if (s.type === 'moving') {
        // Draw rail path so movement is readable
        ctx.save();
        ctx.strokeStyle = 'rgba(255, 61, 129, 0.30)';
        ctx.lineWidth = 3;
        ctx.setLineDash([4, 5]);
        ctx.beginPath();
        if (s.axis === 'y') {
          ctx.moveTo(s.baseX + s.w * 0.5, s.baseY - s.range + s.h * 0.5);
          ctx.lineTo(s.baseX + s.w * 0.5, s.baseY + s.range + s.h * 0.5);
        } else {
          ctx.moveTo(s.baseX - s.range + s.w * 0.5, s.baseY + s.h * 0.5);
          ctx.lineTo(s.baseX + s.range + s.w * 0.5, s.baseY + s.h * 0.5);
        }
        ctx.stroke();
        ctx.restore();
      }
      drawSpikeRow(ctx, s.x, s.y, s.w, s.h, s.dir, s.type === 'moving' ? '#FF7043' : '#FF3D81');
    }

    // 6. Teleports (I)
    for (let i = 0; i < levelState.teleports.length; i++) {
      const tp = levelState.teleports[i];
      const cx = tp.x + tp.w * 0.5;
      const cy = tp.y + tp.h * 0.5;
      const rx = tp.w * 0.5;
      const ry = tp.h * 0.5;
      const pulse = 0.88 + Math.sin(tp.pulse) * 0.12;
      ctx.save();
      ctx.translate(cx, cy);
      // Outer glow
      ctx.fillStyle = tp.isTrap ? 'rgba(255,61,129,0.22)' : 'rgba(0,240,255,0.22)';
      ctx.beginPath();
      ctx.ellipse(0, 0, rx * 1.25 * pulse, ry * 1.15 * pulse, 0, 0, Math.PI * 2);
      ctx.fill();
      // Swirl ring
      ctx.strokeStyle = tp.color;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.ellipse(0, 0, rx * 0.85, ry * 0.88, 0, 0, Math.PI * 2);
      ctx.stroke();
      // Inner core
      ctx.fillStyle = '#140B2D';
      ctx.beginPath();
      ctx.ellipse(0, 0, rx * 0.62, ry * 0.68, 0, 0, Math.PI * 2);
      ctx.fill();
      // Spinning arc
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.ellipse(0, 0, rx * 0.42, ry * 0.48, tp.pulse * 0.4, 0, Math.PI * 1.3);
      ctx.stroke();
      ctx.restore();
    }

    // 7. Checkpoints
    for (let i = 0; i < levelState.checkpoints.length; i++) {
      const cp = levelState.checkpoints[i];
      const scale = 1 + Math.sin(cp.bounce * Math.PI) * 0.25;
      ctx.save();
      ctx.translate(cp.x + 8, cp.y);
      ctx.scale(scale, scale);
      // Pole
      ctx.fillStyle = '#E6E9FF';
      roundRectPath(ctx, -3, -44, 6, 44, 3);
      ctx.fill();
      // Flag
      ctx.fillStyle = cp.reached ? '#6BFF8E' : '#9098C8';
      ctx.beginPath();
      ctx.moveTo(3, -42);
      ctx.lineTo(28, -32 + Math.sin(elapsed * 6) * 2);
      ctx.lineTo(3, -22);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#140B2D';
      ctx.lineWidth = 2;
      ctx.stroke();
      // Base gem
      ctx.fillStyle = cp.reached ? '#6BFF8E' : '#FFC947';
      ctx.beginPath();
      ctx.arc(0, -45, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 8. Coins
    for (let i = 0; i < levelState.coins.length; i++) {
      const c = levelState.coins[i];
      if (c.collected) continue;
      const by = c.y + Math.sin(elapsed * 4.5 + c.bob) * 4;
      const spin = 0.55 + Math.abs(Math.cos(elapsed * 3.5 + c.bob)) * 0.45;
      ctx.save();
      ctx.translate(c.x, by);
      // Glow
      ctx.fillStyle = 'rgba(255, 201, 71, 0.28)';
      ctx.beginPath();
      ctx.arc(0, 0, c.r + 5, 0, Math.PI * 2);
      ctx.fill();
      // Body
      ctx.scale(spin, 1);
      ctx.fillStyle = '#FFC947';
      ctx.beginPath();
      ctx.arc(0, 0, c.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#B86A00';
      ctx.lineWidth = 2.5;
      ctx.stroke();
      // Shine
      ctx.fillStyle = '#FFF5B8';
      ctx.beginPath();
      ctx.arc(-2.5, -3, 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 9. Finish portal gate
    const fn = levelState.finish;
    const fx = fn.x + fn.w * 0.5;
    const fy = fn.y + fn.h * 0.5;
    const fp = 0.94 + Math.sin(fn.pulse) * 0.06;
    ctx.save();
    ctx.translate(fx, fy);
    // Radiant aura
    const aura = ctx.createRadialGradient(0, 0, 8, 0, 0, 46 * fp);
    aura.addColorStop(0, 'rgba(107, 255, 142, 0.65)');
    aura.addColorStop(0.55, 'rgba(0, 240, 255, 0.25)');
    aura.addColorStop(1, 'rgba(0, 240, 255, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, 0, 46 * fp, 0, Math.PI * 2);
    ctx.fill();

    // Archway
    roundRectPath(ctx, -fn.w * 0.5, -fn.h * 0.5, fn.w, fn.h, 22);
    ctx.fillStyle = '#120C2F';
    ctx.fill();
    ctx.strokeStyle = '#6BFF8E';
    ctx.lineWidth = 4.5;
    ctx.stroke();

    // Rotating star inside
    ctx.rotate(elapsed * 1.4);
    ctx.fillStyle = '#FFC947';
    drawStar(ctx, 0, 0, 5, 15 * fp, 7 * fp);
    ctx.fill();
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 1.8;
    ctx.stroke();
    ctx.restore();
  }

  function drawSpikeRow(ctx, x, y, w, h, dir, color) {
    ctx.save();
    ctx.fillStyle = color;
    ctx.strokeStyle = '#180B2E';
    ctx.lineWidth = 2;

    if (dir === 'left' || dir === 'right') {
      const count = Math.max(1, Math.round(h / 16));
      const step = h / count;
      for (let i = 0; i < count; i++) {
        const sy = y + i * step;
        ctx.beginPath();
        if (dir === 'left') {
          ctx.moveTo(x + w, sy);
          ctx.lineTo(x, sy + step * 0.5);
          ctx.lineTo(x + w, sy + step);
        } else {
          ctx.moveTo(x, sy);
          ctx.lineTo(x + w, sy + step * 0.5);
          ctx.lineTo(x, sy + step);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
    } else {
      const count = Math.max(1, Math.round(w / 16));
      const step = w / count;
      for (let i = 0; i < count; i++) {
        const sx = x + i * step;
        ctx.beginPath();
        if (dir === 'down') {
          ctx.moveTo(sx, y);
          ctx.lineTo(sx + step * 0.5, y + h);
          ctx.lineTo(sx + step, y);
        } else {
          ctx.moveTo(sx, y + h);
          ctx.lineTo(sx + step * 0.5, y);
          ctx.lineTo(sx + step, y + h);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        // Highlight facet
        ctx.fillStyle = 'rgba(255,255,255,0.32)';
        ctx.beginPath();
        if (dir === 'down') {
          ctx.moveTo(sx + 2, y);
          ctx.lineTo(sx + step * 0.5, y + h - 3);
          ctx.lineTo(sx + step * 0.45, y);
        } else {
          ctx.moveTo(sx + 2, y + h);
          ctx.lineTo(sx + step * 0.5, y + 3);
          ctx.lineTo(sx + step * 0.45, y + h);
        }
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = color;
      }
    }
    ctx.restore();
  }

  function drawStar(ctx, cx, cy, spikes, outerR, innerR) {
    let rot = Math.PI / 2 * 3;
    const step = Math.PI / spikes;
    ctx.beginPath();
    ctx.moveTo(cx, cy - outerR);
    for (let i = 0; i < spikes; i++) {
      ctx.lineTo(cx + Math.cos(rot) * outerR, cy + Math.sin(rot) * outerR);
      rot += step;
      ctx.lineTo(cx + Math.cos(rot) * innerR, cy + Math.sin(rot) * innerR);
      rot += step;
    }
    ctx.lineTo(cx, cy - outerR);
    ctx.closePath();
  }

  global.GameObstacles = {
    cloneLevelObjects: cloneLevelObjects,
    updateObstacles: updateObstacles,
    renderObstacles: renderObstacles,
    roundRectPath: roundRectPath
  };
})(window);
