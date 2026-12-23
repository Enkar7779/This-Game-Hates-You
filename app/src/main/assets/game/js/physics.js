/* ==========================================================================
   physics.js — Fair, Tight 2D Platformer Physics & Collision Helpers
   ========================================================================== */
(function (global) {
  'use strict';

  const WORLD_W = 540;
  const WORLD_H = 960;

  const PHYSICS = {
    worldW: WORLD_W,
    worldH: WORLD_H,
    gravity: 1560,
    maxFallSpeed: 760,
    moveSpeed: 245,
    groundAccel: 2300,
    groundDecel: 2600,
    airAccel: 1650,
    airDecel: 750,
    jumpVel: 590,
    doubleJumpVel: 540,
    jumpCutFactor: 0.48,
    coyoteTime: 0.11,
    jumpBufferTime: 0.13
  };

  function aabbOverlap(a, b) {
    return (
      a.x < b.x + b.w &&
      a.x + a.w > b.x &&
      a.y < b.y + b.h &&
      a.y + a.h > b.y
    );
  }

  function clamp(v, min, max) {
    return v < min ? min : (v > max ? max : v);
  }

  /**
   * Fair inner hitbox for spikes so grazing a pixel corner never feels cheap.
   */
  function getHazardHitbox(h) {
    const padX = Math.min(5, h.w * 0.18);
    const padY = Math.min(5, h.h * 0.22);
    if (h.dir === 'down') {
      return { x: h.x + padX, y: h.y, w: Math.max(4, h.w - padX * 2), h: Math.max(4, h.h - padY) };
    }
    if (h.dir === 'left') {
      return { x: h.x + padY, y: h.y + padX, w: Math.max(4, h.w - padY), h: Math.max(4, h.h - padX * 2) };
    }
    if (h.dir === 'right') {
      return { x: h.x, y: h.y + padX, w: Math.max(4, h.w - padY), h: Math.max(4, h.h - padX * 2) };
    }
    // default 'up'
    return { x: h.x + padX, y: h.y + padY, w: Math.max(4, h.w - padX * 2), h: Math.max(4, h.h - padY) };
  }

  /**
   * Resolve player against an array of active solid platforms.
   * Supports normal (gravDir = 1) and flipped (gravDir = -1) gravity.
   * Carries player cleanly on moving platforms.
   */
  function resolvePlatforms(player, platforms, dt) {
    const grav = player.gravDir || 1;
    const prevX = player.x;
    const prevY = player.y;

    // 1. Horizontal move & resolve
    player.x += player.vx * dt;
    // Soft arena walls
    if (player.x < 8) {
      player.x = 8;
      if (player.vx < 0) player.vx = 0;
    } else if (player.x + player.w > WORLD_W - 8) {
      player.x = WORLD_W - 8 - player.w;
      if (player.vx > 0) player.vx = 0;
    }

    for (let i = 0; i < platforms.length; i++) {
      const p = platforms[i];
      if (!p.solid || p.gone) continue;
      if (!aabbOverlap(player, p)) continue;

      // Only push horizontally if player didn't land cleanly on top/bottom last frame
      const wasAbove = prevY + player.h <= p.y + 4;
      const wasBelow = prevY >= p.y + p.h - 4;
      if (wasAbove || wasBelow) continue;

      if (player.vx > 0 && prevX + player.w <= p.x + 8) {
        player.x = p.x - player.w;
        player.vx = 0;
      } else if (player.vx < 0 && prevX >= p.x + p.w - 8) {
        player.x = p.x + p.w;
        player.vx = 0;
      }
    }

    // 2. Vertical move & resolve
    const wasGrounded = player.grounded;
    player.grounded = false;
    player.standingPlatform = null;

    player.y += player.vy * dt;

    for (let i = 0; i < platforms.length; i++) {
      const p = platforms[i];
      if (!p.solid || p.gone) continue;
      if (!aabbOverlap(player, p)) continue;

      // Determine landing vs ceiling based on movement and previous position
      const movingDown = player.vy >= 0;
      const movingUp = player.vy <= 0;

      if (movingDown && prevY + player.h <= p.y + 14 + Math.abs(p.dy || 0) * dt) {
        player.y = p.y - player.h;
        player.vy = 0;
        if (grav === 1) {
          player.grounded = true;
          player.standingPlatform = p;
        }
      } else if (movingUp && prevY >= p.y + p.h - 14 - Math.abs(p.dy || 0) * dt) {
        player.y = p.y + p.h;
        player.vy = 0;
        if (grav === -1) {
          player.grounded = true;
          player.standingPlatform = p;
        }
      } else if (player.vy > 0 && player.y + player.h * 0.5 < p.y + p.h * 0.5) {
        player.y = p.y - player.h;
        player.vy = 0;
        if (grav === 1) {
          player.grounded = true;
          player.standingPlatform = p;
        }
      } else if (player.vy < 0 && player.y + player.h * 0.5 > p.y + p.h * 0.5) {
        player.y = p.y + p.h;
        player.vy = 0;
        if (grav === -1) {
          player.grounded = true;
          player.standingPlatform = p;
        }
      }
    }

    // Carry player with moving platform
    if (player.standingPlatform && (player.standingPlatform.dx || player.standingPlatform.dy)) {
      player.x = clamp(player.x + (player.standingPlatform.dx || 0), 8, WORLD_W - 8 - player.w);
      player.y += (player.standingPlatform.dy || 0);
    }

    return {
      justLanded: !wasGrounded && player.grounded
    };
  }

  global.GamePhysics = {
    WORLD_W: WORLD_W,
    WORLD_H: WORLD_H,
    PHYSICS: PHYSICS,
    aabbOverlap: aabbOverlap,
    clamp: clamp,
    getHazardHitbox: getHazardHitbox,
    resolvePlatforms: resolvePlatforms
  };
})(window);
