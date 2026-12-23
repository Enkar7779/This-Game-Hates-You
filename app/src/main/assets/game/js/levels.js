/* ==========================================================================
   levels.js — 30 Handcrafted Unique Levels Across 5 Distinct Worlds
   Reachability math (540x960 virtual arena):
     Single jump: maxHeight ~112px (safe <=88px), maxGap ~186px (safe <=135px)
     Double jump: maxHeight ~205px (safe <=165px), maxGap ~290px (safe <=230px)
   ========================================================================== */
(function (global) {
  'use strict';

  const WORLD_THEMES = {
    1: {
      skyTop: '#161142', skyMid: '#261D6E', skyBot: '#3A2F91',
      horizonA: '#2D217A', horizonB: '#1F1859',
      platA: '#3FD8FF', platB: '#1E70CC', platTop: '#BFF5FF',
      accent: '#00F0FF', starColor: 'rgba(190, 245, 255, 0.7)'
    },
    2: {
      skyTop: '#240E3F', skyMid: '#3C1B6B', skyBot: '#61257D',
      horizonA: '#4B1F70', horizonB: '#2E114B',
      platA: '#B85CFF', platB: '#6222AD', platTop: '#F0CCFF',
      accent: '#FF4FD8', starColor: 'rgba(255, 196, 246, 0.65)'
    },
    3: {
      skyTop: '#0B1A3D', skyMid: '#123366', skyBot: '#18547D',
      horizonA: '#13426B', horizonB: '#0A2547',
      platA: '#42E6C0', platB: '#127D82', platTop: '#C4FFF0',
      accent: '#6BFF8E', starColor: 'rgba(170, 255, 232, 0.72)'
    },
    4: {
      skyTop: '#2B0D2B', skyMid: '#541842', skyBot: '#872947',
      horizonA: '#631D3F', horizonB: '#3D0F2C',
      platA: '#FF9B42', platB: '#C4452B', platTop: '#FFE3B0',
      accent: '#FFC947', starColor: 'rgba(255, 226, 168, 0.68)'
    },
    5: {
      skyTop: '#130724', skyMid: '#2E0F47', skyBot: '#57124A',
      horizonA: '#3D0D3B', horizonB: '#1D0624',
      platA: '#FF4A85', platB: '#8E1454', platTop: '#FFC2D7',
      accent: '#FF3D81', starColor: 'rgba(255, 160, 200, 0.75)'
    }
  };

  function fin(x, platY) { return { x: x, y: platY - 58 }; }

  const LEVELS = [
    // =========================================================================
    // WORLD 1: THE FRIENDLY TRAP (Levels 1-6)
    // =========================================================================
    {
      id: 1, world: 1, doubleJump: false, coinReward: 15,
      spawn: { x: 46, y: 660 },
      platforms: [
        { x: 20, y: 710, w: 140, h: 30 },
        { x: 185, y: 650, w: 100, h: 26, type: 'fake', delay: 0.35 },
        { x: 315, y: 600, w: 95, h: 26 },
        { x: 220, y: 520, w: 100, h: 26 },
        { x: 345, y: 445, w: 105, h: 26 },
        { x: 195, y: 370, w: 110, h: 26, type: 'disappear', delay: 0.7 },
        { x: 65, y: 305, w: 120, h: 28 },
        { x: 235, y: 245, w: 125, h: 28 },
        { x: 400, y: 215, w: 115, h: 30 }
      ],
      spikes: [
        { x: 348, y: 580, w: 28, h: 20 }
      ],
      coins: [
        { x: 235, y: 615 }, { x: 270, y: 485 }, { x: 125, y: 265 }
      ],
      checkpoints: [{ x: 110, y: 305 }],
      finish: fin(435, 215)
    },
    {
      id: 2, world: 1, doubleJump: false, coinReward: 18,
      spawn: { x: 40, y: 660 },
      platforms: [
        { x: 18, y: 710, w: 150, h: 30 },
        { x: 200, y: 710, w: 95, h: 28, type: 'surprise', delay: 0.5 },
        { x: 330, y: 710, w: 100, h: 28 },
        { x: 420, y: 630, w: 95, h: 26 },
        { x: 275, y: 560, w: 110, h: 26 },
        { x: 130, y: 495, w: 105, h: 26, type: 'disappear', delay: 0.65 },
        { x: 24, y: 425, w: 96, h: 26 },
        { x: 165, y: 365, w: 120, h: 26 },
        { x: 325, y: 305, w: 95, h: 26, type: 'fake', delay: 0.3 },
        { x: 410, y: 235, w: 105, h: 30 }
      ],
      spikes: [
        { x: 365, y: 690, w: 28, h: 20 },
        { x: 210, y: 345, w: 28, h: 20 }
      ],
      falling: [
        { x: 295, y: 210, w: 42, h: 38, warnTime: 0.45, triggerW: 70 }
      ],
      coins: [
        { x: 245, y: 665 }, { x: 330, y: 520 }, { x: 72, y: 385 }
      ],
      checkpoints: [{ x: 72, y: 425 }],
      finish: fin(442, 235)
    },
    {
      id: 3, world: 1, doubleJump: false, coinReward: 20,
      spawn: { x: 42, y: 670 },
      platforms: [
        { x: 18, y: 720, w: 120, h: 30 },
        { x: 170, y: 680, w: 110, h: 26, type: 'fakeSafe', delay: 0.42 },
        { x: 315, y: 625, w: 96, h: 26 },
        { x: 408, y: 545, w: 102, h: 26 },
        { x: 255, y: 480, w: 110, h: 26, type: 'moving', axis: 'x', range: 52, speed: 1.7 },
        { x: 72, y: 420, w: 115, h: 26 },
        { x: 215, y: 345, w: 105, h: 26 },
        { x: 355, y: 285, w: 96, h: 26, type: 'disappear', delay: 0.6 },
        { x: 195, y: 225, w: 115, h: 26 },
        { x: 35, y: 205, w: 115, h: 30 }
      ],
      spikes: [
        { x: 252, y: 325, w: 28, h: 20 }
      ],
      coins: [
        { x: 225, y: 635 }, { x: 125, y: 380 }, { x: 250, y: 185 }
      ],
      checkpoints: [{ x: 122, y: 420 }],
      finish: fin(68, 205)
    },
    {
      id: 4, world: 1, doubleJump: false, coinReward: 22,
      spawn: { x: 45, y: 210 },
      platforms: [
        { x: 20, y: 260, w: 130, h: 28 },
        { x: 195, y: 280, w: 96, h: 26, type: 'disappear', delay: 0.6 },
        { x: 340, y: 270, w: 140, h: 26 },
        { x: 295, y: 375, w: 100, h: 26, type: 'fake', delay: 0.3 },
        { x: 140, y: 415, w: 120, h: 26 },
        { x: 30, y: 495, w: 100, h: 26 },
        { x: 165, y: 555, w: 120, h: 26, type: 'surprise', delay: 0.5 },
        { x: 320, y: 595, w: 105, h: 26 },
        { x: 185, y: 675, w: 110, h: 26, type: 'fakeSafe', delay: 0.4 },
        { x: 370, y: 715, w: 145, h: 30 }
      ],
      spikes: [
        { x: 390, y: 250, w: 32, h: 20 },
        { x: 192, y: 395, w: 28, h: 20 }
      ],
      falling: [
        { x: 360, y: 450, w: 40, h: 36, warnTime: 0.45, triggerW: 68 }
      ],
      coins: [
        { x: 242, y: 238 }, { x: 78, y: 455 }, { x: 372, y: 550 }
      ],
      checkpoints: [{ x: 155, y: 415 }],
      finish: fin(435, 715)
    },
    {
      id: 5, world: 1, doubleJump: true, coinReward: 24,
      spawn: { x: 42, y: 670 },
      platforms: [
        { x: 18, y: 720, w: 125, h: 30 },
        { x: 210, y: 685, w: 96, h: 26, type: 'disappear', delay: 0.65 },
        { x: 385, y: 645, w: 125, h: 26 },
        { x: 255, y: 525, w: 105, h: 26 },
        { x: 55, y: 465, w: 115, h: 26 },
        { x: 240, y: 365, w: 90, h: 24, type: 'fake', delay: 0.3 },
        { x: 390, y: 345, w: 115, h: 26 },
        { x: 175, y: 245, w: 125, h: 26, type: 'moving', axis: 'x', range: 45, speed: 1.9 },
        { x: 35, y: 195, w: 115, h: 28 }
      ],
      spikes: [
        { x: 430, y: 625, w: 28, h: 20 },
        { x: 96, y: 445, w: 28, h: 20 }
      ],
      coins: [
        { x: 258, y: 640 }, { x: 306, y: 482 }, { x: 445, y: 295 }
      ],
      checkpoints: [{ x: 285, y: 525 }],
      finish: fin(68, 195)
    },
    {
      id: 6, world: 1, doubleJump: true, coinReward: 28,
      spawn: { x: 240, y: 680 },
      platforms: [
        { x: 195, y: 730, w: 145, h: 30 },
        { x: 45, y: 660, w: 110, h: 26, type: 'surprise', delay: 0.5 },
        { x: 385, y: 660, w: 115, h: 26, type: 'fakeSafe', delay: 0.42 },
        { x: 215, y: 565, w: 110, h: 26, type: 'moving', axis: 'x', range: 70, speed: 2.0 },
        { x: 45, y: 465, w: 110, h: 26 },
        { x: 380, y: 450, w: 110, h: 26, type: 'disappear', delay: 0.55 },
        { x: 210, y: 375, w: 115, h: 26 },
        { x: 60, y: 285, w: 110, h: 26, type: 'fake', delay: 0.28 },
        { x: 370, y: 270, w: 110, h: 26 },
        { x: 205, y: 195, w: 125, h: 28 }
      ],
      spikes: [
        { x: 255, y: 355, w: 28, h: 20 },
        { x: 400, y: 250, w: 28, h: 20 }
      ],
      falling: [
        { x: 248, y: 100, w: 40, h: 34, warnTime: 0.5, triggerW: 65 }
      ],
      coins: [
        { x: 96, y: 615 }, { x: 100, y: 425 }, { x: 425, y: 225 }
      ],
      checkpoints: [{ x: 98, y: 465 }],
      finish: fin(246, 195)
    },

    // =========================================================================
    // WORLD 2: TRUST NOTHING (Levels 7-12)
    // =========================================================================
    {
      id: 7, world: 2, doubleJump: false, coinReward: 26,
      spawn: { x: 36, y: 660 },
      platforms: [
        { x: 16, y: 710, w: 100, h: 28 },
        { x: 140, y: 680, w: 72, h: 24, type: 'disappear', delay: 0.55 },
        { x: 235, y: 650, w: 72, h: 24, type: 'disappear', delay: 0.55 },
        { x: 330, y: 620, w: 72, h: 24, type: 'disappear', delay: 0.55 },
        { x: 425, y: 585, w: 95, h: 28 },
        { x: 315, y: 505, w: 85, h: 24, type: 'fake', delay: 0.25 },
        { x: 195, y: 455, w: 95, h: 26 },
        { x: 42, y: 415, w: 115, h: 26 },
        { x: 185, y: 335, w: 85, h: 24, type: 'surprise', delay: 0.45 },
        { x: 310, y: 275, w: 85, h: 24, type: 'disappear', delay: 0.5 },
        { x: 418, y: 215, w: 100, h: 28 }
      ],
      spikes: [
        { x: 228, y: 435, w: 28, h: 20, type: 'moving', axis: 'x', range: 26, speed: 2.3 }
      ],
      coins: [
        { x: 175, y: 640 }, { x: 365, y: 575 }, { x: 96, y: 375 }
      ],
      checkpoints: [{ x: 88, y: 415 }],
      finish: fin(448, 215)
    },
    {
      id: 8, world: 2, doubleJump: false, coinReward: 28,
      spawn: { x: 40, y: 670 },
      platforms: [
        { x: 18, y: 720, w: 115, h: 28 },
        { x: 170, y: 670, w: 115, h: 26, type: 'fakeSafe', delay: 0.38 },
        { x: 325, y: 610, w: 115, h: 26, type: 'fakeSafe', delay: 0.38 },
        { x: 415, y: 525, w: 100, h: 26 },
        { x: 265, y: 465, w: 110, h: 26 },
        { x: 115, y: 425, w: 115, h: 26, type: 'fakeSafe', delay: 0.35 },
        { x: 20, y: 350, w: 96, h: 26 },
        { x: 145, y: 285, w: 115, h: 26, type: 'moving', axis: 'x', range: 55, speed: 2.2 },
        { x: 325, y: 235, w: 80, h: 24, type: 'fake', delay: 0.25 },
        { x: 418, y: 210, w: 102, h: 28 }
      ],
      spikes: [
        { x: 295, y: 445, w: 30, h: 20 }
      ],
      falling: [
        { x: 435, y: 345, w: 42, h: 38, warnTime: 0.4, triggerW: 72 }
      ],
      coins: [
        { x: 225, y: 625 }, { x: 380, y: 560 }, { x: 68, y: 305 }
      ],
      checkpoints: [{ x: 66, y: 350 }],
      finish: fin(448, 210)
    },
    {
      id: 9, world: 2, doubleJump: false, coinReward: 30,
      spawn: { x: 44, y: 660 },
      platforms: [
        { x: 18, y: 710, w: 110, h: 28 },
        { x: 165, y: 650, w: 95, h: 24, type: 'moving', axis: 'y', range: 45, speed: 2.0 },
        { x: 315, y: 575, w: 105, h: 26 },
        { x: 415, y: 495, w: 95, h: 24, type: 'moving', axis: 'y', range: 55, speed: 2.2, phase: 1.5 },
        { x: 245, y: 415, w: 120, h: 26 },
        { x: 75, y: 365, w: 105, h: 26, type: 'moving', axis: 'x', range: 42, speed: 2.4 },
        { x: 210, y: 295, w: 90, h: 24, type: 'disappear', delay: 0.5 },
        { x: 355, y: 235, w: 145, h: 28 }
      ],
      spikes: [
        { x: 352, y: 555, w: 28, h: 20, type: 'moving', axis: 'x', range: 28, speed: 2.6 },
        { x: 288, y: 395, w: 28, h: 20 }
      ],
      coins: [
        { x: 212, y: 590 }, { x: 305, y: 360 }, { x: 255, y: 252 }
      ],
      checkpoints: [{ x: 268, y: 415 }],
      finish: fin(438, 235)
    },
    {
      id: 10, world: 2, doubleJump: false, coinReward: 32,
      spawn: { x: 46, y: 200 },
      platforms: [
        { x: 22, y: 250, w: 118, h: 28 },
        { x: 180, y: 250, w: 110, h: 26, type: 'surprise', delay: 0.42 },
        { x: 330, y: 250, w: 170, h: 26 },
        { x: 395, y: 355, w: 110, h: 26, type: 'disappear', delay: 0.5 },
        { x: 220, y: 405, w: 130, h: 26 },
        { x: 55, y: 455, w: 120, h: 26, type: 'fakeSafe', delay: 0.35 },
        { x: 155, y: 545, w: 100, h: 26 },
        { x: 295, y: 605, w: 96, h: 24, type: 'fake', delay: 0.25 },
        { x: 405, y: 665, w: 110, h: 26 },
        { x: 210, y: 715, w: 125, h: 26, type: 'moving', axis: 'x', range: 45, speed: 2.3 },
        { x: 25, y: 705, w: 120, h: 30 }
      ],
      spikes: [
        { x: 395, y: 230, w: 30, h: 20, type: 'moving', axis: 'x', range: 48, speed: 2.6 },
        { x: 268, y: 385, w: 28, h: 20 }
      ],
      falling: [
        { x: 245, y: 125, w: 40, h: 36, warnTime: 0.38, triggerW: 65 },
        { x: 185, y: 475, w: 38, h: 34, warnTime: 0.4, triggerW: 62 }
      ],
      coins: [
        { x: 235, y: 205 }, { x: 285, y: 360 }, { x: 460, y: 620 }
      ],
      checkpoints: [{ x: 190, y: 545 }],
      finish: fin(62, 705)
    },
    {
      id: 11, world: 2, doubleJump: true, coinReward: 34,
      spawn: { x: 245, y: 690 },
      platforms: [
        { x: 195, y: 740, w: 140, h: 28 },
        { x: 40, y: 635, w: 100, h: 24, type: 'disappear', delay: 0.5 },
        { x: 400, y: 635, w: 100, h: 24, type: 'fake', delay: 0.25 },
        { x: 205, y: 525, w: 120, h: 26 },
        { x: 35, y: 415, w: 95, h: 24, type: 'moving', axis: 'y', range: 45, speed: 2.2 },
        { x: 405, y: 415, w: 95, h: 24, type: 'moving', axis: 'y', range: 45, speed: 2.2, phase: 1.8 },
        { x: 195, y: 315, w: 140, h: 26, type: 'fakeSafe', delay: 0.38 },
        { x: 380, y: 215, w: 125, h: 28 }
      ],
      spikes: [
        { x: 238, y: 505, w: 50, h: 20, type: 'moving', axis: 'x', range: 35, speed: 2.4 }
      ],
      falling: [
        { x: 60, y: 245, w: 42, h: 38, warnTime: 0.38, triggerW: 65 },
        { x: 420, y: 245, w: 42, h: 38, warnTime: 0.38, triggerW: 65 }
      ],
      coins: [
        { x: 90, y: 590 }, { x: 82, y: 345 }, { x: 452, y: 345 }
      ],
      checkpoints: [{ x: 218, y: 525 }],
      finish: fin(425, 215)
    },
    {
      id: 12, world: 2, doubleJump: true, coinReward: 38,
      spawn: { x: 36, y: 660 },
      platforms: [
        { x: 16, y: 710, w: 95, h: 28 },
        { x: 145, y: 670, w: 80, h: 24, type: 'surprise', delay: 0.4 },
        { x: 260, y: 625, w: 80, h: 24, type: 'fake', delay: 0.25 },
        { x: 380, y: 585, w: 130, h: 26 },
        { x: 295, y: 475, w: 100, h: 24, type: 'disappear', delay: 0.48 },
        { x: 135, y: 425, w: 115, h: 26 },
        { x: 20, y: 355, w: 90, h: 24, type: 'fakeSafe', delay: 0.34 },
        { x: 165, y: 265, w: 95, h: 24, type: 'moving', axis: 'x', range: 52, speed: 2.6 },
        { x: 325, y: 225, w: 72, h: 24, type: 'disappear', delay: 0.45 },
        { x: 422, y: 195, w: 98, h: 28 }
      ],
      spikes: [
        { x: 422, y: 565, w: 32, h: 20, type: 'moving', axis: 'x', range: 35, speed: 2.8 },
        { x: 185, y: 405, w: 28, h: 20 }
      ],
      falling: [
        { x: 315, y: 325, w: 40, h: 36, warnTime: 0.36, triggerW: 65 }
      ],
      coins: [
        { x: 185, y: 625 }, { x: 445, y: 525 }, { x: 65, y: 305 }
      ],
      checkpoints: [{ x: 155, y: 425 }],
      finish: fin(448, 195)
    },

    // =========================================================================
    // WORLD 3: GRAVITY IS BROKEN (Levels 13-18)
    // =========================================================================
    {
      id: 13, world: 3, doubleJump: false, coinReward: 34,
      spawn: { x: 42, y: 660 },
      platforms: [
        { x: 16, y: 710, w: 150, h: 28 },
        { x: 180, y: 180, w: 195, h: 28 }, // ceiling floor!
        { x: 395, y: 660, w: 120, h: 28 },
        { x: 320, y: 565, w: 90, h: 24, type: 'disappear', delay: 0.55 },
        { x: 165, y: 485, w: 115, h: 26 },
        { x: 35, y: 410, w: 95, h: 26 },
        { x: 195, y: 345, w: 105, h: 26, type: 'moving', axis: 'x', range: 45, speed: 1.9 },
        { x: 385, y: 295, w: 125, h: 28 }
      ],
      gravityZones: [
        { x: 175, y: 208, w: 165, h: 495, dir: -1 }
      ],
      spikes: [
        { x: 255, y: 208, w: 32, h: 20, dir: 'down' }
      ],
      coins: [
        { x: 220, y: 245 }, { x: 315, y: 245 }, { x: 220, y: 445 }
      ],
      checkpoints: [{ x: 425, y: 660 }],
      finish: fin(432, 295)
    },
    {
      id: 14, world: 3, doubleJump: false, coinReward: 36,
      spawn: { x: 42, y: 650 },
      platforms: [
        { x: 16, y: 700, w: 120, h: 28 },
        { x: 165, y: 615, w: 110, h: 26 },
        { x: 320, y: 540, w: 110, h: 26 },
        { x: 30, y: 200, w: 220, h: 28 },
        { x: 285, y: 200, w: 115, h: 28, type: 'disappear', delay: 0.6 },
        { x: 410, y: 285, w: 110, h: 28 }
      ],
      teleports: [
        { x: 355, y: 492, targetX: 48, targetY: 250, color: '#00F0FF', isTrap: false },
        { x: 205, y: 567, targetX: 45, targetY: 640, color: '#FF3D81', isTrap: true }
      ],
      gravityZones: [
        { x: 20, y: 228, w: 365, h: 175, dir: -1 }
      ],
      spikes: [
        { x: 155, y: 228, w: 30, h: 20, dir: 'down' }
      ],
      coins: [
        { x: 110, y: 265 }, { x: 340, y: 265 }, { x: 375, y: 465 }
      ],
      checkpoints: [{ x: 335, y: 540 }],
      finish: fin(442, 285)
    },
    {
      id: 15, world: 3, doubleJump: true, coinReward: 38,
      spawn: { x: 42, y: 670 },
      platforms: [
        { x: 16, y: 720, w: 120, h: 28 },
        { x: 170, y: 660, w: 96, h: 26, type: 'disappear', delay: 0.5 },
        { x: 315, y: 660, w: 185, h: 28 },
        { x: 350, y: 185, w: 165, h: 28 },
        { x: 165, y: 185, w: 140, h: 28, type: 'fake', delay: 0.35 },
        { x: 25, y: 215, w: 115, h: 28 },
        { x: 160, y: 395, w: 120, h: 26, type: 'moving', axis: 'x', range: 55, speed: 2.0 },
        { x: 385, y: 365, w: 125, h: 28 }
      ],
      gravityZones: [
        { x: 360, y: 213, w: 135, h: 430, dir: -1 }
      ],
      spikes: [
        { x: 418, y: 213, w: 30, h: 20, dir: 'down' },
        { x: 360, y: 640, w: 28, h: 20 }
      ],
      coins: [
        { x: 218, y: 615 }, { x: 425, y: 420 }, { x: 82, y: 175 }
      ],
      checkpoints: [{ x: 325, y: 660 }],
      finish: fin(428, 365)
    },
    {
      id: 16, world: 3, doubleJump: true, coinReward: 40,
      spawn: { x: 40, y: 660 },
      platforms: [
        { x: 16, y: 710, w: 115, h: 28 },
        { x: 175, y: 625, w: 95, h: 24, type: 'moving', axis: 'y', range: 50, speed: 2.1 },
        { x: 335, y: 550, w: 175, h: 26 },
        { x: 25, y: 465, w: 140, h: 26 },
        { x: 210, y: 415, w: 110, h: 26, type: 'fakeSafe', delay: 0.36 },
        { x: 375, y: 335, w: 130, h: 26 },
        { x: 200, y: 235, w: 120, h: 26, type: 'disappear', delay: 0.5 },
        { x: 28, y: 210, w: 125, h: 28 }
      ],
      teleports: [
        { x: 448, y: 502, targetX: 60, targetY: 415, color: '#00F0FF', isTrap: false },
        { x: 355, y: 502, targetX: 38, targetY: 650, color: '#FF3D81', isTrap: true },
        { x: 445, y: 287, targetX: 48, targetY: 415, color: '#FF3D81', isTrap: true }
      ],
      coins: [
        { x: 222, y: 535 }, { x: 265, y: 370 }, { x: 260, y: 192 }
      ],
      checkpoints: [{ x: 105, y: 465 }],
      finish: fin(68, 210)
    },
    {
      id: 17, world: 3, doubleJump: true, coinReward: 42,
      spawn: { x: 44, y: 660 },
      platforms: [
        { x: 18, y: 710, w: 105, h: 28 },
        { x: 155, y: 710, w: 145, h: 26 },
        { x: 345, y: 185, w: 165, h: 28 },
        { x: 160, y: 185, w: 125, h: 28, type: 'disappear', delay: 0.55 },
        { x: 22, y: 345, w: 115, h: 26 },
        { x: 195, y: 435, w: 110, h: 26, type: 'moving', axis: 'x', range: 52, speed: 2.3 },
        { x: 375, y: 525, w: 130, h: 26 },
        { x: 185, y: 585, w: 125, h: 26, type: 'surprise', delay: 0.45 },
        { x: 375, y: 695, w: 140, h: 30 }
      ],
      gravityZones: [
        { x: 185, y: 213, w: 295, h: 175, dir: -1 }
      ],
      teleports: [
        { x: 245, y: 662, targetX: 435, targetY: 255, color: '#00F0FF', isTrap: false }
      ],
      spikes: [
        { x: 258, y: 213, w: 30, h: 20, dir: 'down' },
        { x: 418, y: 505, w: 28, h: 20 }
      ],
      coins: [
        { x: 225, y: 255 }, { x: 80, y: 300 }, { x: 440, y: 475 }
      ],
      checkpoints: [{ x: 68, y: 345 }],
      finish: fin(425, 695)
    },
    {
      id: 18, world: 3, doubleJump: true, coinReward: 46,
      spawn: { x: 42, y: 670 },
      platforms: [
        { x: 16, y: 720, w: 100, h: 28 },
        { x: 150, y: 650, w: 90, h: 24, type: 'disappear', delay: 0.48 },
        { x: 270, y: 185, w: 160, h: 28 },
        { x: 40, y: 185, w: 140, h: 28 },
        { x: 365, y: 590, w: 140, h: 26 },
        { x: 195, y: 495, w: 110, h: 24, type: 'fake', delay: 0.28 },
        { x: 35, y: 455, w: 115, h: 26 },
        { x: 210, y: 365, w: 115, h: 26, type: 'moving', axis: 'y', range: 40, speed: 2.3 },
        { x: 390, y: 295, w: 120, h: 28 }
      ],
      gravityZones: [
        { x: 185, y: 213, w: 125, h: 425, dir: -1 }
      ],
      teleports: [
        { x: 52, y: 225, targetX: 435, targetY: 540, color: '#00F0FF', isTrap: false }
      ],
      spikes: [
        { x: 318, y: 213, w: 30, h: 20, dir: 'down', type: 'moving', axis: 'x', range: 30, speed: 2.4 },
        { x: 75, y: 435, w: 28, h: 20 }
      ],
      coins: [
        { x: 248, y: 265 }, { x: 248, y: 455 }, { x: 268, y: 295 }
      ],
      checkpoints: [{ x: 382, y: 590 }],
      finish: fin(432, 295)
    },

    // =========================================================================
    // WORLD 4: PURE CHAOS (Levels 19-24)
    // =========================================================================
    {
      id: 19, world: 4, doubleJump: true, coinReward: 46,
      spawn: { x: 40, y: 660 },
      platforms: [
        { x: 16, y: 710, w: 110, h: 28 },
        { x: 155, y: 650, w: 120, h: 26 },
        { x: 315, y: 590, w: 100, h: 24, type: 'disappear', delay: 0.45 },
        { x: 410, y: 510, w: 105, h: 26 },
        { x: 235, y: 440, w: 120, h: 26, type: 'fakeSafe', delay: 0.34 },
        { x: 40, y: 380, w: 125, h: 26 },
        { x: 205, y: 295, w: 100, h: 24, type: 'moving', axis: 'x', range: 52, speed: 2.5 },
        { x: 385, y: 215, w: 125, h: 28 }
      ],
      invisibleZones: [
        { x: 185, y: 592, w: 54, h: 52, period: 2.6, phase: 0 },
        { x: 270, y: 382, w: 52, h: 52, period: 2.4, phase: 1.1 }
      ],
      falling: [
        { x: 430, y: 310, w: 42, h: 38, warnTime: 0.36, triggerW: 65 }
      ],
      coins: [
        { x: 212, y: 560 }, { x: 295, y: 345 }, { x: 102, y: 340 }
      ],
      checkpoints: [{ x: 88, y: 380 }],
      finish: fin(430, 215)
    },
    {
      id: 20, world: 4, doubleJump: true, coinReward: 48,
      spawn: { x: 42, y: 670 },
      platforms: [
        { x: 16, y: 720, w: 100, h: 28 },
        { x: 145, y: 660, w: 90, h: 24, type: 'surprise', delay: 0.38 },
        { x: 265, y: 600, w: 90, h: 24, type: 'disappear', delay: 0.45 },
        { x: 385, y: 535, w: 125, h: 26 },
        { x: 215, y: 455, w: 115, h: 26 },
        { x: 35, y: 395, w: 110, h: 26, type: 'moving', axis: 'y', range: 45, speed: 2.5 },
        { x: 195, y: 295, w: 90, h: 24, type: 'fake', delay: 0.25 },
        { x: 325, y: 235, w: 100, h: 24, type: 'disappear', delay: 0.42 },
        { x: 418, y: 195, w: 100, h: 28 }
      ],
      spikes: [
        { x: 410, y: 515, w: 32, h: 20, type: 'moving', axis: 'x', range: 35, speed: 2.8 }
      ],
      falling: [
        { x: 250, y: 255, w: 42, h: 38, warnTime: 0.35, triggerW: 68 },
        { x: 350, y: 110, w: 40, h: 36, warnTime: 0.4, triggerW: 60 }
      ],
      invisibleZones: [
        { x: 255, y: 402, w: 46, h: 48, period: 2.3, phase: 0.4 }
      ],
      coins: [
        { x: 190, y: 615 }, { x: 445, y: 475 }, { x: 90, y: 315 }
      ],
      checkpoints: [{ x: 230, y: 455 }],
      finish: fin(448, 195)
    },
    {
      id: 21, world: 4, doubleJump: true, coinReward: 50,
      spawn: { x: 42, y: 210 },
      platforms: [
        { x: 18, y: 260, w: 115, h: 28 },
        { x: 180, y: 260, w: 130, h: 26, type: 'fakeSafe', delay: 0.32 },
        { x: 360, y: 260, w: 150, h: 26 },
        { x: 390, y: 395, w: 120, h: 26, type: 'disappear', delay: 0.45 },
        { x: 210, y: 455, w: 120, h: 26 },
        { x: 32, y: 515, w: 115, h: 26 },
        { x: 180, y: 625, w: 105, h: 24, type: 'moving', axis: 'x', range: 60, speed: 2.6 },
        { x: 375, y: 695, w: 140, h: 28 }
      ],
      teleports: [
        { x: 450, y: 212, targetX: 48, targetY: 460, color: '#00F0FF', isTrap: false },
        { x: 390, y: 212, targetX: 48, targetY: 200, color: '#FF3D81', isTrap: true }
      ],
      invisibleZones: [
        { x: 245, y: 405, w: 50, h: 46, period: 2.2, phase: 0 }
      ],
      falling: [
        { x: 195, y: 120, w: 40, h: 36, warnTime: 0.35, triggerW: 65 }
      ],
      coins: [
        { x: 245, y: 215 }, { x: 450, y: 350 }, { x: 235, y: 575 }
      ],
      checkpoints: [{ x: 85, y: 515 }],
      finish: fin(430, 695)
    },
    {
      id: 22, world: 4, doubleJump: true, coinReward: 52,
      spawn: { x: 245, y: 680 },
      platforms: [
        { x: 195, y: 730, w: 140, h: 28 },
        { x: 25, y: 635, w: 115, h: 26, type: 'surprise', delay: 0.4 },
        { x: 395, y: 635, w: 115, h: 26, type: 'surprise', delay: 0.4 },
        { x: 195, y: 525, w: 140, h: 26 },
        { x: 35, y: 410, w: 105, h: 26, type: 'moving', axis: 'y', range: 48, speed: 2.6 },
        { x: 395, y: 410, w: 105, h: 26, type: 'fake', delay: 0.25 },
        { x: 195, y: 305, w: 140, h: 26, type: 'disappear', delay: 0.46 },
        { x: 205, y: 195, w: 125, h: 28 }
      ],
      gravityZones: [
        { x: 185, y: 335, w: 160, h: 170, dir: -1 }
      ],
      spikes: [
        { x: 248, y: 505, w: 30, h: 20, type: 'moving', axis: 'x', range: 40, speed: 2.8 }
      ],
      falling: [
        { x: 60, y: 260, w: 40, h: 36, warnTime: 0.35, triggerW: 65 },
        { x: 425, y: 260, w: 40, h: 36, warnTime: 0.35, triggerW: 65 }
      ],
      coins: [
        { x: 82, y: 590 }, { x: 452, y: 590 }, { x: 268, y: 260 }
      ],
      checkpoints: [{ x: 215, y: 525 }],
      finish: fin(245, 195)
    },
    {
      id: 23, world: 4, doubleJump: true, coinReward: 54,
      spawn: { x: 36, y: 660 },
      platforms: [
        { x: 16, y: 710, w: 96, h: 28 },
        { x: 142, y: 650, w: 74, h: 24, type: 'disappear', delay: 0.42 },
        { x: 248, y: 590, w: 74, h: 24, type: 'fake', delay: 0.24 },
        { x: 360, y: 545, w: 145, h: 26 },
        { x: 205, y: 465, w: 115, h: 26, type: 'moving', axis: 'x', range: 65, speed: 2.8 },
        { x: 25, y: 395, w: 115, h: 26 },
        { x: 185, y: 325, w: 95, h: 24, type: 'fakeSafe', delay: 0.32 },
        { x: 330, y: 255, w: 80, h: 24, type: 'disappear', delay: 0.4 },
        { x: 425, y: 205, w: 98, h: 28 }
      ],
      spikes: [
        { x: 410, y: 525, w: 30, h: 20, type: 'moving', axis: 'x', range: 35, speed: 3.0 }
      ],
      invisibleZones: [
        { x: 145, y: 595, w: 48, h: 48, period: 2.1, phase: 0.2 },
        { x: 65, y: 340, w: 48, h: 48, period: 2.2, phase: 1.0 }
      ],
      coins: [
        { x: 180, y: 605 }, { x: 260, y: 420 }, { x: 370, y: 210 }
      ],
      checkpoints: [{ x: 46, y: 395 }],
      finish: fin(452, 205)
    },
    {
      id: 24, world: 4, doubleJump: true, coinReward: 58,
      spawn: { x: 42, y: 670 },
      platforms: [
        { x: 16, y: 720, w: 100, h: 28 },
        { x: 145, y: 660, w: 105, h: 26, type: 'fakeSafe', delay: 0.3 },
        { x: 285, y: 615, w: 95, h: 24, type: 'disappear', delay: 0.42 },
        { x: 405, y: 555, w: 112, h: 26 },
        { x: 210, y: 185, w: 200, h: 28 },
        { x: 28, y: 465, w: 120, h: 26 },
        { x: 195, y: 395, w: 110, h: 24, type: 'moving', axis: 'x', range: 60, speed: 2.8 },
        { x: 385, y: 315, w: 125, h: 28 }
      ],
      gravityZones: [
        { x: 225, y: 213, w: 160, h: 170, dir: -1 }
      ],
      teleports: [
        { x: 448, y: 507, targetX: 46, targetY: 410, color: '#00F0FF', isTrap: false },
        { x: 285, y: 225, targetX: 42, targetY: 655, color: '#FF3D81', isTrap: true }
      ],
      falling: [
        { x: 225, y: 460, w: 42, h: 36, warnTime: 0.35, triggerW: 70 }
      ],
      invisibleZones: [
        { x: 380, y: 255, w: 50, h: 52, period: 2.1, phase: 0.6 }
      ],
      coins: [
        { x: 195, y: 615 }, { x: 250, y: 345 }, { x: 355, y: 255 }
      ],
      checkpoints: [{ x: 96, y: 465 }],
      finish: fin(432, 315)
    },

    // =========================================================================
    // WORLD 5: THE GAME HATES YOU (Levels 25-30)
    // =========================================================================
    {
      id: 25, world: 5, doubleJump: true, coinReward: 60,
      spawn: { x: 36, y: 660 },
      platforms: [
        { x: 16, y: 710, w: 92, h: 28 },
        { x: 140, y: 655, w: 72, h: 24, type: 'disappear', delay: 0.4 },
        { x: 245, y: 600, w: 72, h: 24, type: 'surprise', delay: 0.36 },
        { x: 355, y: 545, w: 145, h: 26 },
        { x: 225, y: 455, w: 90, h: 24, type: 'fake', delay: 0.22 },
        { x: 40, y: 405, w: 115, h: 26 },
        { x: 195, y: 315, w: 85, h: 24, type: 'moving', axis: 'y', range: 45, speed: 2.7 },
        { x: 325, y: 255, w: 85, h: 24, type: 'disappear', delay: 0.38 },
        { x: 425, y: 195, w: 98, h: 28 }
      ],
      spikes: [
        { x: 398, y: 525, w: 30, h: 20, type: 'moving', axis: 'x', range: 40, speed: 3.1 },
        { x: 82, y: 385, w: 28, h: 20 }
      ],
      falling: [
        { x: 260, y: 260, w: 40, h: 36, warnTime: 0.32, triggerW: 65 },
        { x: 355, y: 110, w: 38, h: 34, warnTime: 0.32, triggerW: 60 }
      ],
      invisibleZones: [
        { x: 165, y: 410, w: 48, h: 48, period: 2.0, phase: 0 }
      ],
      coins: [
        { x: 175, y: 610 }, { x: 445, y: 490 }, { x: 235, y: 235 }
      ],
      checkpoints: [{ x: 118, y: 405 }],
      finish: fin(452, 195)
    },
    {
      id: 26, world: 5, doubleJump: true, coinReward: 65,
      spawn: { x: 42, y: 670 },
      platforms: [
        { x: 16, y: 720, w: 95, h: 28 },
        { x: 145, y: 660, w: 105, h: 26, type: 'fakeSafe', delay: 0.28 },
        { x: 285, y: 600, w: 95, h: 24, type: 'fakeSafe', delay: 0.28 },
        { x: 405, y: 535, w: 110, h: 26 },
        { x: 245, y: 455, w: 105, h: 24, type: 'moving', axis: 'x', range: 65, speed: 2.9 },
        { x: 32, y: 395, w: 115, h: 26 },
        { x: 195, y: 305, w: 90, h: 24, type: 'surprise', delay: 0.34 },
        { x: 315, y: 235, w: 90, h: 24, type: 'disappear', delay: 0.38 },
        { x: 425, y: 195, w: 95, h: 28 }
      ],
      spikes: [
        { x: 445, y: 515, w: 28, h: 20, type: 'moving', axis: 'y', range: 28, speed: 2.9 }
      ],
      invisibleZones: [
        { x: 185, y: 580, w: 46, h: 46, period: 1.9, phase: 0.4 },
        { x: 270, y: 398, w: 48, h: 48, period: 2.0, phase: 1.1 }
      ],
      falling: [
        { x: 75, y: 215, w: 40, h: 36, warnTime: 0.32, triggerW: 65 }
      ],
      coins: [
        { x: 196, y: 615 }, { x: 295, y: 350 }, { x: 240, y: 260 }
      ],
      checkpoints: [{ x: 68, y: 395 }],
      finish: fin(452, 195)
    },
    {
      id: 27, world: 5, doubleJump: true, coinReward: 68,
      spawn: { x: 42, y: 210 },
      platforms: [
        { x: 18, y: 260, w: 105, h: 28 },
        { x: 160, y: 260, w: 95, h: 24, type: 'disappear', delay: 0.38 },
        { x: 295, y: 185, w: 215, h: 28 },
        { x: 375, y: 405, w: 130, h: 26 },
        { x: 185, y: 475, w: 130, h: 26, type: 'fakeSafe', delay: 0.3 },
        { x: 25, y: 545, w: 120, h: 26 },
        { x: 185, y: 635, w: 95, h: 24, type: 'moving', axis: 'x', range: 65, speed: 3.0 },
        { x: 380, y: 705, w: 135, h: 28 }
      ],
      gravityZones: [
        { x: 295, y: 213, w: 205, h: 175, dir: -1 }
      ],
      spikes: [
        { x: 385, y: 213, w: 30, h: 20, dir: 'down', type: 'moving', axis: 'x', range: 52, speed: 3.0 },
        { x: 425, y: 385, w: 28, h: 20 }
      ],
      teleports: [
        { x: 452, y: 357, targetX: 46, targetY: 492, color: '#00F0FF', isTrap: false },
        { x: 325, y: 665, targetX: 46, targetY: 205, color: '#FF3D81', isTrap: true }
      ],
      coins: [
        { x: 205, y: 215 }, { x: 405, y: 285 }, { x: 235, y: 580 }
      ],
      checkpoints: [{ x: 82, y: 545 }],
      finish: fin(432, 705)
    },
    {
      id: 28, world: 5, doubleJump: true, coinReward: 72,
      spawn: { x: 245, y: 690 },
      platforms: [
        { x: 195, y: 740, w: 140, h: 28 },
        { x: 25, y: 645, w: 98, h: 24, type: 'disappear', delay: 0.36 },
        { x: 410, y: 645, w: 98, h: 24, type: 'disappear', delay: 0.36 },
        { x: 195, y: 545, w: 140, h: 26 },
        { x: 25, y: 445, w: 95, h: 24, type: 'moving', axis: 'y', range: 48, speed: 3.0 },
        { x: 415, y: 445, w: 95, h: 24, type: 'moving', axis: 'y', range: 48, speed: 3.0, phase: 1.6 },
        { x: 185, y: 335, w: 160, h: 26, type: 'surprise', delay: 0.36 },
        { x: 42, y: 235, w: 105, h: 26, type: 'fake', delay: 0.22 },
        { x: 385, y: 210, w: 125, h: 28 }
      ],
      spikes: [
        { x: 240, y: 525, w: 30, h: 20, type: 'moving', axis: 'x', range: 44, speed: 3.1 }
      ],
      invisibleZones: [
        { x: 242, y: 282, w: 48, h: 48, period: 1.9, phase: 0.3 }
      ],
      falling: [
        { x: 65, y: 120, w: 40, h: 36, warnTime: 0.3, triggerW: 65 },
        { x: 425, y: 100, w: 40, h: 36, warnTime: 0.3, triggerW: 65 }
      ],
      coins: [
        { x: 74, y: 600 }, { x: 458, y: 600 }, { x: 265, y: 245 }
      ],
      checkpoints: [{ x: 210, y: 545 }],
      finish: fin(428, 210)
    },
    {
      id: 29, world: 5, doubleJump: true, coinReward: 78,
      spawn: { x: 34, y: 670 },
      platforms: [
        { x: 14, y: 720, w: 92, h: 28 },
        { x: 142, y: 655, w: 72, h: 24, type: 'disappear', delay: 0.35 },
        { x: 248, y: 590, w: 72, h: 24, type: 'fake', delay: 0.22 },
        { x: 365, y: 525, w: 145, h: 26 },
        { x: 205, y: 445, w: 95, h: 24, type: 'moving', axis: 'x', range: 70, speed: 3.1 },
        { x: 22, y: 375, w: 112, h: 26 },
        { x: 175, y: 295, w: 85, h: 24, type: 'fakeSafe', delay: 0.28 },
        { x: 300, y: 235, w: 85, h: 24, type: 'disappear', delay: 0.35 },
        { x: 422, y: 190, w: 98, h: 28 }
      ],
      spikes: [
        { x: 412, y: 505, w: 32, h: 20, type: 'moving', axis: 'x', range: 40, speed: 3.2 }
      ],
      teleports: [
        { x: 460, y: 477, targetX: 46, targetY: 322, color: '#00F0FF', isTrap: false }
      ],
      invisibleZones: [
        { x: 155, y: 390, w: 48, h: 48, period: 1.9, phase: 0.5 },
        { x: 318, y: 185, w: 44, h: 44, period: 1.9, phase: 0 }
      ],
      falling: [
        { x: 70, y: 185, w: 40, h: 36, warnTime: 0.3, triggerW: 65 }
      ],
      coins: [
        { x: 178, y: 610 }, { x: 252, y: 395 }, { x: 218, y: 250 }
      ],
      checkpoints: [{ x: 96, y: 375 }],
      finish: fin(450, 190)
    },
    {
      id: 30, world: 5, doubleJump: true, coinReward: 100,
      spawn: { x: 36, y: 670 },
      platforms: [
        { x: 16, y: 720, w: 96, h: 28 },
        { x: 145, y: 665, w: 88, h: 24, type: 'surprise', delay: 0.34 },
        { x: 270, y: 615, w: 88, h: 24, type: 'fakeSafe', delay: 0.28 },
        { x: 395, y: 555, w: 120, h: 26 },
        { x: 165, y: 185, w: 235, h: 28 },
        { x: 28, y: 475, w: 112, h: 26 },
        { x: 195, y: 415, w: 98, h: 24, type: 'moving', axis: 'x', range: 68, speed: 3.1 },
        { x: 380, y: 365, w: 125, h: 26, type: 'disappear', delay: 0.36 },
        { x: 210, y: 295, w: 95, h: 24, type: 'disappear', delay: 0.34 },
        { x: 405, y: 230, w: 115, h: 28 }
      ],
      gravityZones: [
        { x: 180, y: 213, w: 195, h: 120, dir: -1 }
      ],
      teleports: [
        { x: 448, y: 507, targetX: 46, targetY: 420, color: '#00F0FF', isTrap: false },
        { x: 335, y: 220, targetX: 46, targetY: 655, color: '#FF3D81', isTrap: true }
      ],
      spikes: [
        { x: 255, y: 213, w: 32, h: 20, dir: 'down', type: 'moving', axis: 'x', range: 48, speed: 3.2 },
        { x: 418, y: 345, w: 30, h: 20 }
      ],
      falling: [
        { x: 245, y: 475, w: 40, h: 36, warnTime: 0.3, triggerW: 68 },
        { x: 425, y: 110, w: 40, h: 36, warnTime: 0.3, triggerW: 62 }
      ],
      invisibleZones: [
        { x: 148, y: 425, w: 44, h: 44, period: 1.85, phase: 0.4 }
      ],
      coins: [
        { x: 188, y: 620 }, { x: 248, y: 365 }, { x: 315, y: 255 }
      ],
      checkpoints: [{ x: 90, y: 475 }],
      finish: fin(442, 230)
    }
  ];

  function getLevel(id) {
    const idx = Math.max(0, Math.min(LEVELS.length - 1, (id | 0) - 1));
    return LEVELS[idx];
  }

  function getTheme(worldId) {
    return WORLD_THEMES[worldId] || WORLD_THEMES[1];
  }

  global.GameLevels = {
    LEVELS: LEVELS,
    TOTAL_LEVELS: LEVELS.length,
    WORLD_THEMES: WORLD_THEMES,
    getLevel: getLevel,
    getTheme: getTheme
  };
})(window);
