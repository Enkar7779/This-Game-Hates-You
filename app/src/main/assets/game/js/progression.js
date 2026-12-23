/* ==========================================================================
   progression.js — 12 Skins, 12 Achievements & Deterministic Daily Challenge
   ========================================================================== */
(function (global) {
  'use strict';

  const SKINS = [
    { id: 'cyan_blob', name: 'Blobby', nameFa: 'بلابی', price: 0, body: '#00E5FF', highlight: '#9BFAFF', dark: '#0082B3', accent: '#00F0FF', accessory: 'none' },
    { id: 'berry_pop', name: 'Berry Pop', nameFa: 'بری پاپ', price: 40, body: '#FF4F9A', highlight: '#FFB2D3', dark: '#B01E5D', accent: '#FFE36B', accessory: 'cat_ears' },
    { id: 'sprout_boi', name: 'Sprout', nameFa: 'جوانه', price: 65, body: '#4CE07A', highlight: '#B5FFD0', dark: '#198C47', accent: '#6BFF8E', accessory: 'leaf' },
    { id: 'tangerine', name: 'Zesty', nameFa: 'نارنگی', price: 90, body: '#FF8A3D', highlight: '#FFD0A6', dark: '#BD4B11', accent: '#FFFFFF', accessory: 'headband' },
    { id: 'cool_dude', name: 'Shades', nameFa: 'خفن', price: 120, body: '#FFE047', highlight: '#FFF6B0', dark: '#C48A00', accent: '#1F2442', accessory: 'glasses' },
    { id: 'grape_bot', name: 'Sparky', nameFa: 'اسپارکی', price: 150, body: '#9E6BFF', highlight: '#D8C2FF', dark: '#542BB3', accent: '#00F0FF', accessory: 'antenna' },
    { id: 'cozy_ice', name: 'Frosty', nameFa: 'برفی', price: 190, body: '#8CE2FF', highlight: '#E0F7FF', dark: '#3988B8', accent: '#FF3D81', accessory: 'beanie' },
    { id: 'cyber_neo', name: 'Cyber', nameFa: 'سایبری', price: 240, body: '#272959', highlight: '#525799', dark: '#10122E', accent: '#00F0FF', accessory: 'visor' },
    { id: 'lil_devil', name: 'Imp', nameFa: 'شیطونک', price: 290, body: '#FF385C', highlight: '#FF94A8', dark: '#8E0E2A', accent: '#FFCB3D', accessory: 'horns' },
    { id: 'gentle_dot', name: 'Sir Blob', nameFa: 'آقای بلاب', price: 340, body: '#F0F4FF', highlight: '#FFFFFF', dark: '#9EA8C7', accent: '#FF3D81', accessory: 'bowtie' },
    { id: 'angel_puff', name: 'Cloudy', nameFa: 'ابری', price: 420, body: '#D9C8FF', highlight: '#FFFFFF', dark: '#8A70CC', accent: '#FFE066', accessory: 'halo' },
    { id: 'gold_king', name: 'King Rage', nameFa: 'پادشاه خشم', price: 600, body: '#FFC947', highlight: '#FFF2A6', dark: '#B87200', accent: '#FF3D81', accessory: 'crown' },
    { id: 'hero_cape', name: 'Vengeance', nameFa: 'قهرمان', price: 750, body: '#6C3DFF', highlight: '#B59EFF', dark: '#31138F', accent: '#FF3D81', accessory: 'cape' }
  ];

  const ACHIEVEMENTS = [
    { id: 'first_win', icon: '🏆', title: 'First Victory', titleFa: 'اولین پیروزی', desc: 'Clear any level.', descFa: 'یک مرحله را تمام کن.', reward: 20 },
    { id: 'deaths_10', icon: '💀', title: '10 Deaths', titleFa: '۱۰ مرگ', desc: 'Die 10 times.', descFa: '۱۰ بار بمیر.', reward: 15 },
    { id: 'deaths_50', icon: '☠️', title: '50 Deaths', titleFa: '۵۰ مرگ', desc: 'Die 50 times.', descFa: '۵۰ بار بمیر.', reward: 40 },
    { id: 'deaths_100', icon: '🪦', title: '100 Deaths', titleFa: '۱۰۰ مرگ', desc: 'Die 100 times.', descFa: '۱۰۰ بار بمیر.', reward: 80 },
    { id: 'no_damage', icon: '🛡️', title: 'No Damage', titleFa: 'بدون خطا', desc: 'Beat a level with 0 deaths.', descFa: 'یک مرحله را بدون مرگ ببر.', reward: 30 },
    { id: 'speed_runner', icon: '⚡', title: 'Speed Runner', titleFa: 'سرعت‌گیر', desc: 'Beat a level under 6 seconds.', descFa: 'یک مرحله را زیر ۶ ثانیه تمام کن.', reward: 35 },
    { id: 'coin_collector', icon: '🪙', title: 'Coin Collector', titleFa: 'جمع‌آوری سکه', desc: 'Earn 150 lifetime coins.', descFa: 'مجموعاً ۱۵۰ سکه به دست آور.', reward: 40 },
    { id: 'fashion_fan', icon: '🎭', title: 'Trendsetter', titleFa: 'مدلینگ', desc: 'Own 3 character skins.', descFa: 'صاحب ۳ ظاهر مختلف شو.', reward: 35 },
    { id: 'world_2', icon: '🧭', title: 'World Explorer', titleFa: 'کاوشگر دنیا', desc: 'Reach World 2 (Level 7).', descFa: 'به دنیای ۲ (مرحله ۷) برس.', reward: 30 },
    { id: 'world_4', icon: '🔥', title: 'Chaos Enjoyer', titleFa: 'عاشق آشوب', desc: 'Reach World 4 (Level 19).', descFa: 'به دنیای ۴ (مرحله ۱۹) برس.', reward: 60 },
    { id: 'daily_hero', icon: '📅', title: 'Daily Challenger', titleFa: 'قهرمان روزانه', desc: 'Complete a daily challenge.', descFa: 'یک چالش روزانه را کامل کن.', reward: 40 },
    { id: 'survivor', icon: '👑', title: 'Survivor', titleFa: 'بازمانده', desc: 'Conquer all 30 levels.', descFa: 'هر ۳۰ مرحله را فتح کن.', reward: 200 }
  ];

  function getSkinById(id) {
    for (let i = 0; i < SKINS.length; i++) {
      if (SKINS[i].id === id) return SKINS[i];
    }
    return SKINS[0];
  }

  function hashString(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return Math.abs(h);
  }

  /**
   * Deterministic Daily Challenge generated strictly from local YYYY-MM-DD.
   */
  function getDailyChallenge(dateKey) {
    const key = dateKey || global.GameStorage.getTodayKey();
    const seed = hashString('TGHY_' + key);
    const levelPool = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 18, 19, 21, 22, 24, 25];
    const levelId = levelPool[seed % levelPool.length];
    const level = global.GameLevels.getLevel(levelId);
    const modeIdx = (seed >> 4) % 4;
    const coinCount = (level.coins && level.coins.length) || 3;

    if (modeIdx === 0) {
      return { date: key, levelId: levelId, mode: 'noDeath', param: 0, reward: 65 };
    }
    if (modeIdx === 1) {
      const targetSec = Math.max(8, 11 + (level.world * 2));
      return { date: key, levelId: levelId, mode: 'timeLimit', param: targetSec, reward: 70 };
    }
    if (modeIdx === 2) {
      return { date: key, levelId: levelId, mode: 'allCoins', param: coinCount, reward: 60 };
    }
    const maxJumps = Math.max(6, 7 + level.world * 2);
    return { date: key, levelId: levelId, mode: 'limitedJumps', param: maxJumps, reward: 75 };
  }

  function evaluateAchievements(save, context) {
    const newlyUnlocked = [];
    const ctx = context || {};

    function tryUnlock(id) {
      if (save.achievements.indexOf(id) !== -1) return;
      save.achievements.push(id);
      const def = ACHIEVEMENTS.find(function (a) { return a.id === id; });
      if (def) {
        save.coins += def.reward;
        save.lifetimeCoins += def.reward;
        newlyUnlocked.push(def);
      }
    }

    if (save.totalWins >= 1) tryUnlock('first_win');
    if (save.totalDeaths >= 10) tryUnlock('deaths_10');
    if (save.totalDeaths >= 50) tryUnlock('deaths_50');
    if (save.totalDeaths >= 100) tryUnlock('deaths_100');
    if (ctx.flawless || save.flawlessLevels.length > 0) tryUnlock('no_damage');
    if (ctx.time && ctx.time < 6.0) tryUnlock('speed_runner');
    if (save.lifetimeCoins >= 150) tryUnlock('coin_collector');
    if (save.ownedSkins.length >= 3) tryUnlock('fashion_fan');
    if (save.unlockedLevel >= 7) tryUnlock('world_2');
    if (save.unlockedLevel >= 19) tryUnlock('world_4');
    if (save.dailyCount >= 1) tryUnlock('daily_hero');
    if (save.completedLevels.length >= 30) tryUnlock('survivor');

    return newlyUnlocked;
  }

  function buySkin(save, skinId) {
    const skin = SKINS.find(function (s) { return s.id === skinId; });
    if (!skin) return { ok: false, reason: 'NOT_FOUND' };
    if (save.ownedSkins.indexOf(skinId) !== -1) {
      return { ok: false, reason: 'ALREADY_OWNED' };
    }
    if (save.coins < skin.price) {
      return { ok: false, reason: 'INSUFFICIENT_COINS' };
    }
    save.coins -= skin.price;
    save.ownedSkins.push(skinId);
    save.equippedSkin = skinId;
    const achs = evaluateAchievements(save, {});
    global.GameStorage.save(save);
    return { ok: true, skin: skin, achievements: achs };
  }

  function equipSkin(save, skinId) {
    if (save.ownedSkins.indexOf(skinId) === -1) return false;
    save.equippedSkin = skinId;
    global.GameStorage.save(save);
    return true;
  }

  global.GameProgression = {
    SKINS: SKINS,
    ACHIEVEMENTS: ACHIEVEMENTS,
    getSkinById: getSkinById,
    getDailyChallenge: getDailyChallenge,
    evaluateAchievements: evaluateAchievements,
    buySkin: buySkin,
    equipSkin: equipSkin
  };
})(window);
