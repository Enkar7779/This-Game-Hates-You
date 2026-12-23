/* ==========================================================================
   particles.js — Object-Pooled Particle System, Floating Text & Screen Shake
   ========================================================================== */
(function (global) {
  'use strict';

  const MAX_PARTICLES = 180;
  const MAX_TEXTS = 16;

  function ParticleSystem() {
    this.pool = [];
    for (let i = 0; i < MAX_PARTICLES; i++) {
      this.pool.push({
        active: false,
        x: 0, y: 0,
        vx: 0, vy: 0,
        size: 4,
        life: 0, maxLife: 0.4,
        color: '#ffffff',
        gravity: 0,
        shape: 'circle',
        rot: 0, vrot: 0
      });
    }
    this.texts = [];
    for (let i = 0; i < MAX_TEXTS; i++) {
      this.texts.push({
        active: false,
        x: 0, y: 0, vy: -55,
        text: '',
        color: '#ffffff',
        life: 0, maxLife: 0.9,
        scale: 1
      });
    }
    this.shakeTime = 0;
    this.shakeMag = 0;
  }

  ParticleSystem.prototype.clear = function () {
    for (let i = 0; i < MAX_PARTICLES; i++) this.pool[i].active = false;
    for (let i = 0; i < MAX_TEXTS; i++) this.texts[i].active = false;
    this.shakeTime = 0;
    this.shakeMag = 0;
  };

  ParticleSystem.prototype.spawn = function (x, y, vx, vy, size, life, color, gravity, shape) {
    for (let i = 0; i < MAX_PARTICLES; i++) {
      const p = this.pool[i];
      if (!p.active) {
        p.active = true;
        p.x = x;
        p.y = y;
        p.vx = vx;
        p.vy = vy;
        p.size = size;
        p.life = life;
        p.maxLife = life;
        p.color = color;
        p.gravity = gravity || 0;
        p.shape = shape || 'circle';
        p.rot = Math.random() * Math.PI * 2;
        p.vrot = (Math.random() - 0.5) * 10;
        return;
      }
    }
  };

  ParticleSystem.prototype.burst = function (x, y, count, color, speed, size, gravity, shape) {
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = speed * (0.35 + Math.random() * 0.75);
      this.spawn(
        x, y,
        Math.cos(ang) * spd,
        Math.sin(ang) * spd - 30,
        size * (0.6 + Math.random() * 0.7),
        0.25 + Math.random() * 0.35,
        color,
        gravity !== undefined ? gravity : 420,
        shape || 'square'
      );
    }
  };

  ParticleSystem.prototype.dust = function (x, y, dir, color) {
    for (let i = 0; i < 4; i++) {
      this.spawn(
        x + (Math.random() - 0.5) * 12,
        y,
        (Math.random() - 0.5) * 55 - dir * 35,
        -25 - Math.random() * 45,
        3 + Math.random() * 3,
        0.22 + Math.random() * 0.16,
        color || 'rgba(255,255,255,0.65)',
        -60,
        'circle'
      );
    }
  };

  ParticleSystem.prototype.confetti = function (x, y, count) {
    const colors = ['#00F0FF', '#FF3D81', '#FFC947', '#6BFF8E', '#B76CFF', '#FFFFFF'];
    for (let i = 0; i < count; i++) {
      const ang = -Math.PI * 0.85 + Math.random() * Math.PI * 0.7;
      const spd = 140 + Math.random() * 240;
      this.spawn(
        x, y,
        Math.cos(ang) * spd,
        Math.sin(ang) * spd - 80,
        4 + Math.random() * 4,
        0.7 + Math.random() * 0.7,
        colors[i % colors.length],
        460,
        'rect'
      );
    }
  };

  ParticleSystem.prototype.popup = function (x, y, text, color, scale) {
    for (let i = 0; i < MAX_TEXTS; i++) {
      const t = this.texts[i];
      if (!t.active) {
        t.active = true;
        t.x = x;
        t.y = y;
        t.vy = -52;
        t.text = text;
        t.color = color || '#FFC947';
        t.life = 0.85;
        t.maxLife = 0.85;
        t.scale = scale || 1;
        return;
      }
    }
  };

  ParticleSystem.prototype.shake = function (mag, duration) {
    this.shakeMag = Math.max(this.shakeMag, mag);
    this.shakeTime = Math.max(this.shakeTime, duration);
  };

  ParticleSystem.prototype.getShakeOffset = function () {
    if (this.shakeTime <= 0) return { x: 0, y: 0 };
    return {
      x: (Math.random() * 2 - 1) * this.shakeMag,
      y: (Math.random() * 2 - 1) * this.shakeMag
    };
  };

  ParticleSystem.prototype.update = function (dt) {
    if (this.shakeTime > 0) {
      this.shakeTime -= dt;
      if (this.shakeTime <= 0) {
        this.shakeTime = 0;
        this.shakeMag = 0;
      }
    }

    for (let i = 0; i < MAX_PARTICLES; i++) {
      const p = this.pool[i];
      if (!p.active) continue;
      p.life -= dt;
      if (p.life <= 0) {
        p.active = false;
        continue;
      }
      p.vy += p.gravity * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.rot += p.vrot * dt;
    }

    for (let i = 0; i < MAX_TEXTS; i++) {
      const t = this.texts[i];
      if (!t.active) continue;
      t.life -= dt;
      if (t.life <= 0) {
        t.active = false;
        continue;
      }
      t.y += t.vy * dt;
      t.vy *= 0.96;
    }
  };

  ParticleSystem.prototype.render = function (ctx) {
    for (let i = 0; i < MAX_PARTICLES; i++) {
      const p = this.pool[i];
      if (!p.active) continue;
      const alpha = Math.max(0, p.life / p.maxLife);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = p.color;
      ctx.translate(p.x, p.y);
      if (p.shape === 'circle') {
        ctx.beginPath();
        ctx.arc(0, 0, p.size * (0.4 + alpha * 0.6), 0, Math.PI * 2);
        ctx.fill();
      } else if (p.shape === 'rect') {
        ctx.rotate(p.rot);
        ctx.fillRect(-p.size * 0.8, -p.size * 0.4, p.size * 1.6, p.size * 0.8);
      } else {
        ctx.rotate(p.rot);
        const s = p.size * (0.45 + alpha * 0.55);
        ctx.fillRect(-s * 0.5, -s * 0.5, s, s);
      }
      ctx.restore();
    }

    for (let i = 0; i < MAX_TEXTS; i++) {
      const t = this.texts[i];
      if (!t.active) continue;
      const alpha = Math.max(0, Math.min(1, (t.life / t.maxLife) * 1.4));
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.font = '900 ' + Math.round(16 * t.scale) + 'px system-ui, -apple-system, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineWidth = 4;
      ctx.strokeStyle = 'rgba(18, 12, 42, 0.9)';
      ctx.strokeText(t.text, t.x, t.y);
      ctx.fillStyle = t.color;
      ctx.fillText(t.text, t.x, t.y);
      ctx.restore();
    }
  };

  global.ParticleSystem = ParticleSystem;
})(window);
