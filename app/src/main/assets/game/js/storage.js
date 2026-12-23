/* ==========================================================================
   storage.js — Versioned LocalStorage Save System with Validation & Recovery
   ========================================================================== */
(function (global) {
  'use strict';

  const SAVE_KEY = 'tghy_save_data';
  const SAVE_VERSION = 2;

  function createDefaultSave() {
    return {
      version: SAVE_VERSION,
      unlockedLevel: 1,
      currentLevel: 1,
      coins: 0,
      lifetimeCoins: 0,
      ownedSkins: ['cyan_blob'],
      equippedSkin: 'cyan_blob',
      achievements: [],
      bestTimes: {},       // { [levelId]: seconds }
      levelDeaths: {},     // { [levelId]: count }
      completedLevels: [], // [levelId, ...]
      flawlessLevels: [],  // [levelId, ...]
      totalDeaths: 0,
      totalWins: 0,
      totalJumps: 0,
      totalPlaySeconds: 0,
      winStreak: 0,
      bestStreak: 0,
      dailyCompletedDates: [], // ['YYYY-MM-DD', ...]
      dailyCount: 0,
      settings: {
        music: true,
        sfx: true,
        volume: 0.75,
        vibration: true,
        language: 'en'
      }
    };
  }

  function isPositiveInt(n, max) {
    return typeof n === 'number' && isFinite(n) && n >= 0 && (max === undefined || n <= max);
  }

  function sanitizeArrayOfStrings(arr, fallback) {
    if (!Array.isArray(arr)) return fallback.slice();
    const seen = {};
    const out = [];
    for (let i = 0; i < arr.length; i++) {
      const v = arr[i];
      if (typeof v === 'string' && v.length > 0 && !seen[v]) {
        seen[v] = true;
        out.push(v);
      }
    }
    return out;
  }

  function sanitizeArrayOfInts(arr, min, max) {
    if (!Array.isArray(arr)) return [];
    const seen = {};
    const out = [];
    for (let i = 0; i < arr.length; i++) {
      const v = arr[i];
      if (typeof v === 'number' && isFinite(v) && v >= min && v <= max) {
        const iv = Math.floor(v);
        if (!seen[iv]) {
          seen[iv] = true;
          out.push(iv);
        }
      }
    }
    return out;
  }

  function validateAndMigrate(raw) {
    const def = createDefaultSave();
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
      return def;
    }

    const totalLevels = 30;
    const out = createDefaultSave();
    out.version = SAVE_VERSION;

    out.unlockedLevel = isPositiveInt(raw.unlockedLevel, totalLevels)
      ? Math.max(1, Math.floor(raw.unlockedLevel))
      : def.unlockedLevel;
    out.currentLevel = isPositiveInt(raw.currentLevel, totalLevels)
      ? Math.max(1, Math.min(out.unlockedLevel, Math.floor(raw.currentLevel)))
      : Math.min(out.unlockedLevel, 1);

    out.coins = isPositiveInt(raw.coins, 9999999) ? Math.floor(raw.coins) : 0;
    out.lifetimeCoins = isPositiveInt(raw.lifetimeCoins, 9999999)
      ? Math.max(out.coins, Math.floor(raw.lifetimeCoins))
      : out.coins;

    const skins = sanitizeArrayOfStrings(raw.ownedSkins, ['cyan_blob']);
    if (skins.indexOf('cyan_blob') === -1) skins.unshift('cyan_blob');
    out.ownedSkins = skins;

    out.equippedSkin = (typeof raw.equippedSkin === 'string' && out.ownedSkins.indexOf(raw.equippedSkin) !== -1)
      ? raw.equippedSkin
      : 'cyan_blob';

    out.achievements = sanitizeArrayOfStrings(raw.achievements, []);
    out.completedLevels = sanitizeArrayOfInts(raw.completedLevels, 1, totalLevels);
    out.flawlessLevels = sanitizeArrayOfInts(raw.flawlessLevels, 1, totalLevels);

    // Ensure unlockedLevel covers completed levels + 1
    if (out.completedLevels.length > 0) {
      const maxCompleted = Math.max.apply(null, out.completedLevels);
      out.unlockedLevel = Math.max(out.unlockedLevel, Math.min(totalLevels, maxCompleted + 1));
    }

    if (raw.bestTimes && typeof raw.bestTimes === 'object') {
      Object.keys(raw.bestTimes).forEach(function (k) {
        const val = raw.bestTimes[k];
        const id = Number(k);
        if (id >= 1 && id <= totalLevels && typeof val === 'number' && isFinite(val) && val > 0.1 && val < 36000) {
          out.bestTimes[String(Math.floor(id))] = Math.round(val * 100) / 100;
        }
      });
    }

    if (raw.levelDeaths && typeof raw.levelDeaths === 'object') {
      Object.keys(raw.levelDeaths).forEach(function (k) {
        const val = raw.levelDeaths[k];
        const id = Number(k);
        if (id >= 1 && id <= totalLevels && isPositiveInt(val, 999999)) {
          out.levelDeaths[String(Math.floor(id))] = Math.floor(val);
        }
      });
    }

    out.totalDeaths = isPositiveInt(raw.totalDeaths, 9999999) ? Math.floor(raw.totalDeaths) : 0;
    out.totalWins = isPositiveInt(raw.totalWins, 9999999) ? Math.floor(raw.totalWins) : 0;
    out.totalJumps = isPositiveInt(raw.totalJumps, 99999999) ? Math.floor(raw.totalJumps) : 0;
    out.totalPlaySeconds = isPositiveInt(raw.totalPlaySeconds, 99999999) ? raw.totalPlaySeconds : 0;
    out.winStreak = isPositiveInt(raw.winStreak, 999999) ? Math.floor(raw.winStreak) : 0;
    out.bestStreak = isPositiveInt(raw.bestStreak, 999999)
      ? Math.max(out.winStreak, Math.floor(raw.bestStreak))
      : out.winStreak;

    const dates = sanitizeArrayOfStrings(raw.dailyCompletedDates, []).filter(function (d) {
      return /^\d{4}-\d{2}-\d{2}$/.test(d);
    });
    // Keep last 120 dates to prevent unbounded growth
    out.dailyCompletedDates = dates.slice(-120);
    out.dailyCount = isPositiveInt(raw.dailyCount, 999999)
      ? Math.max(out.dailyCompletedDates.length, Math.floor(raw.dailyCount))
      : out.dailyCompletedDates.length;

    if (raw.settings && typeof raw.settings === 'object') {
      out.settings.music = typeof raw.settings.music === 'boolean' ? raw.settings.music : true;
      out.settings.sfx = typeof raw.settings.sfx === 'boolean' ? raw.settings.sfx : true;
      out.settings.volume = (typeof raw.settings.volume === 'number' && isFinite(raw.settings.volume))
        ? Math.max(0, Math.min(1, raw.settings.volume))
        : 0.75;
      out.settings.vibration = typeof raw.settings.vibration === 'boolean' ? raw.settings.vibration : true;
      out.settings.language = raw.settings.language === 'fa' ? 'fa' : 'en';
    }

    return out;
  }

  let cache = null;

  function load() {
    if (cache) return cache;
    try {
      const text = global.localStorage ? global.localStorage.getItem(SAVE_KEY) : null;
      if (!text) {
        cache = createDefaultSave();
        save(cache);
        return cache;
      }
      const parsed = JSON.parse(text);
      cache = validateAndMigrate(parsed);
      return cache;
    } catch (err) {
      // Recover gracefully from corrupted save or blocked storage
      cache = createDefaultSave();
      try {
        if (global.localStorage) {
          global.localStorage.setItem(SAVE_KEY, JSON.stringify(cache));
        }
      } catch (e2) { /* ignore quota/private mode */ }
      return cache;
    }
  }

  function save(data) {
    if (!data || typeof data !== 'object') return false;
    const valid = validateAndMigrate(data);
    cache = valid;
    try {
      if (global.localStorage) {
        global.localStorage.setItem(SAVE_KEY, JSON.stringify(valid));
      }
      return true;
    } catch (err) {
      return false;
    }
  }

  function reset() {
    const lang = cache && cache.settings ? cache.settings.language : 'en';
    const def = createDefaultSave();
    def.settings.language = lang;
    cache = def;
    try {
      if (global.localStorage) {
        global.localStorage.setItem(SAVE_KEY, JSON.stringify(def));
      }
    } catch (err) { /* ignore */ }
    return def;
  }

  function getTodayKey() {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    return y + '-' + m + '-' + d;
  }

  global.GameStorage = {
    SAVE_KEY: SAVE_KEY,
    SAVE_VERSION: SAVE_VERSION,
    load: load,
    save: save,
    reset: reset,
    createDefaultSave: createDefaultSave,
    getTodayKey: getTodayKey
  };
})(window);
