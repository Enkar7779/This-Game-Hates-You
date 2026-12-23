/* ==========================================================================
   i18n.js — English & Persian (RTL) Localization + 48 Funny Death Messages
   ========================================================================== */
(function (global) {
  'use strict';

  const STRINGS = {
    en: {
      appTitle: 'THIS GAME HATES YOU',
      tagline: 'YOU WILL NEVER TRUST THE FLOOR AGAIN.',
      play: 'PLAY',
      continue: 'CONTINUE',
      levels: 'LEVELS',
      skins: 'SKINS',
      shop: 'SHOP',
      daily: 'DAILY',
      achievements: 'TROPHIES',
      stats: 'STATS',
      settings: 'SETTINGS',
      coins: 'COINS',
      level: 'LVL',
      world: 'WORLD',
      deaths: 'DEATHS',
      wins: 'WINS',
      best: 'BEST',
      bestProgress: 'PROGRESS',
      pause: 'PAUSED',
      resume: 'RESUME',
      restart: 'RESTART',
      mainMenu: 'MENU',
      nextLevel: 'NEXT LEVEL',
      levelComplete: 'LEVEL CLEARED!',
      youDied: 'OUCH!',
      tapToRetry: 'TAP OR PRESS JUMP TO RETRY',
      retry: 'RETRY',
      time: 'TIME',
      newBest: 'NEW RECORD!',
      coinsEarned: 'COINS',
      share: 'SHARE',
      copied: 'Summary copied!',
      shared: 'Shared!',
      owned: 'OWNED',
      equipped: 'EQUIPPED',
      equip: 'EQUIP',
      buy: 'BUY',
      insufficientCoins: 'Not enough coins!',
      skinUnlocked: 'Skin unlocked!',
      dailyTitle: 'DAILY CHALLENGE',
      dailyCompleted: 'COMPLETED TODAY',
      dailyReward: 'REWARD',
      dailyPlay: 'START CHALLENGE',
      dailyClaimedInfo: 'Come back tomorrow for a brand-new trap!',
      dailyGoalNoDeath: 'Clear Level {lvl} without dying.',
      dailyGoalTime: 'Clear Level {lvl} in under {sec}s.',
      dailyGoalCoins: 'Grab all {n} coins on Level {lvl}.',
      dailyGoalJumps: 'Clear Level {lvl} in {n} jumps or fewer.',
      challengeFailed: 'Challenge rule broken! Try again.',
      achTitle: 'ACHIEVEMENTS',
      achUnlocked: 'ACHIEVEMENT UNLOCKED',
      statsTitle: 'STATISTICS',
      totalDeaths: 'Total Deaths',
      totalWins: 'Levels Cleared',
      totalCoins: 'Lifetime Coins',
      totalJumps: 'Total Jumps',
      totalTime: 'Time Played',
      skinsOwned: 'Skins Owned',
      streak: 'Win Streak',
      bestStreak: 'Best Streak',
      noDeathClears: 'Flawless Clears',
      dailyDone: 'Daily Challenges',
      music: 'Music',
      sfx: 'Sound Effects',
      volume: 'Master Volume',
      vibration: 'Vibration',
      language: 'Language',
      resetProgress: 'Reset Progress',
      resetConfirmTitle: 'Reset Everything?',
      resetConfirmBody: 'This wipes all unlocked levels, coins, skins, records, and achievements. This cannot be undone.',
      cancel: 'CANCEL',
      confirmReset: 'RESET',
      progressReset: 'Progress reset to defaults.',
      adBonusBtn: 'BONUS COINS (AD)',
      adStatusUnconfigured: 'Ad SDK is not configured in this build. No ad was shown and no coins were added.',
      adBridgeNote: 'Ads Disabled (Offline Build)',
      close: 'CLOSE',
      back: 'BACK',
      locked: 'LOCKED',
      doubleJumpHint: 'DOUBLE JUMP',
      gravityFlipHint: 'GRAVITY SHIFT',
      checkpointReached: 'CHECKPOINT!',
      worlds: [
        { id: 1, name: 'The Friendly Trap' },
        { id: 2, name: 'Trust Nothing' },
        { id: 3, name: 'Gravity Is Broken' },
        { id: 4, name: 'Pure Chaos' },
        { id: 5, name: 'The Game Hates You' }
      ],
      deathMessages: [
        'THE FLOOR LIED.',
        'YOU TRUSTED IT?',
        'THAT WAS EMBARRASSING.',
        'THE GAME SAID NO.',
        'SKILL ISSUE?',
        'TRY AGAIN, LEGEND.',
        'NOT YOUR DAY.',
        'THE PLATFORM HAD OTHER PLANS.',
        'GRAVITY SENDS ITS REGARDS.',
        'EXPECTATION: 10. REALITY: 0.',
        'SURPRISE! YOU LOSE.',
        'OH, SO CLOSE. JUST KIDDING.',
        'CONGRATS, YOU FOUND A TRAP.',
        'TRUST ISSUES ACTIVATED.',
        'YOUR THUMB SLIPPED, RIGHT?',
        'BLAME THE CONTROLLER.',
        'A BOLD STRATEGY. IT FAILED.',
        'SPIKES ARE NOT PILLOWS.',
        'FLOOR.EXE HAS STOPPED.',
        '10/10 BELLY FLOP.',
        'RESPAWNING YOUR DIGNITY...',
        'DID YOU BLINK?',
        'THE VOID APPRECIATES YOU.',
        'BETTER LUCK NEXT FALL.',
        'ANOTHER ONE BITES THE PIXEL.',
        'EVEN THE COIN LAUGHED.',
        'THAT JUMP NEEDED HOPE.',
        'PLOT TWIST: IT WAS FAKE.',
        'DON’T LOOK DOWN. TOO LATE.',
        'MY GRANDMA CLEARED THAT.',
        'RAGE LOADING... 99%.',
        'YOU CALL THAT PARKOUR?',
        'NOPE. TRY LEFT. OR RIGHT.',
        'CLASSIC ROOKIE LANDING.',
        'CERTIFIED OOF MOMENT.',
        'THE PIXELS ARE JUDGING YOU.',
        'ZERO STARS FOR THAT LANDING.',
        'SAFE ZONE? NEVER HEARD OF IT.',
        'YOU WALKED RIGHT INTO THAT.',
        'TELEPORTED TO REGRET.',
        'WHOOPS. STILL FRIENDS?',
        'PRESS JUMP, NOT PANIC.',
        'THE CEILING WAS HUNGRY.',
        'SPEEDRUN TO THE ABYSS!',
        'ERROR 404: FLOOR NOT FOUND.',
        'YES, I DID THAT ON PURPOSE.',
        'ONE MORE TRY. I DARE YOU.',
        'THAT HURT TO WATCH.'
      ]
    },
    fa: {
      appTitle: 'این بازی از تو متنفر است',
      tagline: 'دیگر هیچ‌وقت به زمین اعتماد نکن.',
      play: 'شروع بازی',
      continue: 'ادامه',
      levels: 'مراحل',
      skins: 'ظاهرها',
      shop: 'فروشگاه',
      daily: 'چالش روزانه',
      achievements: 'دستاوردها',
      stats: 'آمار',
      settings: 'تنظیمات',
      coins: 'سکه',
      level: 'مرحله',
      world: 'دنیا',
      deaths: 'مرگ',
      wins: 'برد',
      best: 'بهترین',
      bestProgress: 'پیشرفت',
      pause: 'توقف',
      resume: 'ادامه بازی',
      restart: 'شروع مجدد',
      mainMenu: 'منو',
      nextLevel: 'مرحله بعد',
      levelComplete: 'مرحله رد شد!',
      youDied: 'آخ!',
      tapToRetry: 'برای تلاش دوباره بزن یا بپر',
      retry: 'دوباره',
      time: 'زمان',
      newBest: 'رکورد جدید!',
      coinsEarned: 'سکه',
      share: 'اشتراک',
      copied: 'خلاصه کپی شد!',
      shared: 'به اشتراک گذاشته شد!',
      owned: 'دارید',
      equipped: 'فعال',
      equip: 'انتخاب',
      buy: 'خرید',
      insufficientCoins: 'سکه کافی نیست!',
      skinUnlocked: 'ظاهر جدید باز شد!',
      dailyTitle: 'چالش روزانه',
      dailyCompleted: 'امروز تکمیل شد',
      dailyReward: 'جایزه',
      dailyPlay: 'شروع چالش',
      dailyClaimedInfo: 'فردا برای یک تله جدید برگرد!',
      dailyGoalNoDeath: 'مرحله {lvl} را بدون مرگ رد کن.',
      dailyGoalTime: 'مرحله {lvl} را زیر {sec} ثانیه تمام کن.',
      dailyGoalCoins: 'هر {n} سکه مرحله {lvl} را بگیر.',
      dailyGoalJumps: 'مرحله {lvl} را با حداکثر {n} پرش رد کن.',
      challengeFailed: 'قانون چالش شکست! دوباره تلاش کن.',
      achTitle: 'دستاوردها',
      achUnlocked: 'دستاورد باز شد',
      statsTitle: 'آمار بازی',
      totalDeaths: 'کل مرگ‌ها',
      totalWins: 'مراحل تمام‌شده',
      totalCoins: 'کل سکه‌ها',
      totalJumps: 'کل پرش‌ها',
      totalTime: 'زمان بازی',
      skinsOwned: 'ظاهرهای بازشده',
      streak: 'برد پیاپی',
      bestStreak: 'بهترین رکورد برد',
      noDeathClears: 'بدون خطا',
      dailyDone: 'چالش‌های روزانه',
      music: 'موسیقی',
      sfx: 'افکت‌های صوتی',
      volume: 'بلندی صدا',
      vibration: 'لرزش',
      language: 'زبان',
      resetProgress: 'حذف پیشرفت',
      resetConfirmTitle: 'همه چیز پاک شود؟',
      resetConfirmBody: 'تمام مراحل بازشده، سکه‌ها، ظاهرها، رکوردها و دستاوردها پاک می‌شوند.',
      cancel: 'لغو',
      confirmReset: 'پاک کردن',
      progressReset: 'پیشرفت بازی بازنشانی شد.',
      adBonusBtn: 'سکه اضافه (تبلیغ)',
      adStatusUnconfigured: 'سرویس تبلیغات در این نسخه پیکربندی نشده است. هیچ تبلیغی نمایش داده نشد و سکه‌ای اضافه نشد.',
      adBridgeNote: 'تبلیغات غیرفعال (نسخه آفلاین)',
      close: 'بستن',
      back: 'بازگشت',
      locked: 'قفل',
      doubleJumpHint: 'پرش دوبل',
      gravityFlipHint: 'تغییر جاذبه',
      checkpointReached: 'چک‌پوینت!',
      worlds: [
        { id: 1, name: 'تله دوستانه' },
        { id: 2, name: 'به هیچ‌چیز اعتماد نکن' },
        { id: 3, name: 'جاذبه خراب شده' },
        { id: 4, name: 'آشوب مطلق' },
        { id: 5, name: 'بازی از تو متنفر است' }
      ],
      deathMessages: [
        'زمین دروغ گفت.',
        'واقعاً بهش اعتماد کردی؟',
        'خیلی ضایع بود.',
        'بازی گفت نه.',
        'مشکل مهارت؟',
        'دوباره تلاش کن قهرمان.',
        'امروز روز تو نیست.',
        'سکو نقشه دیگری داشت.',
        'جاذبه سلام رساند.',
        'توقع: ۱۰. واقعیت: ۰.',
        'غافلگیر شدی؟ باختی!',
        'خیلی نزدیک بود. شوخی کردم.',
        'تبریک، تله را پیدا کردی.',
        'بی‌اعتمادی فعال شد.',
        'شستت لیز خورد، درسته؟',
        'تقصیر دکمه‌هاست.',
        'ایده شجاعانه‌ای بود، شکست خورد.',
        'تیغ‌ها بالش نیستند.',
        'زمین کرش کرد.',
        'فرود ۱۰ از ۱۰!',
        'غرورت در حال بازگشت است...',
        'پلک زدی؟',
        'پوچی از تو تشکر می‌کند.',
        'دفعه بعد خوش‌شانس‌تر باشی.',
        'یکی دیگر هم افتاد.',
        'حتی سکه هم خندید.',
        'این پرش امید لازم داشت.',
        'پیچش داستانی: تقلبی بود.',
        'پایین را نگاه نکن. دیر شد.',
        'مادربزرگم این را رد کرد.',
        'عصبانیت در حال بارگذاری: ۹۹٪.',
        'به این می‌گویی پارکور؟',
        'نه. چپ را امتحان کن. یا راست.',
        'فرود کلاسیک تازه‌کارها.',
        'یک لحظه آخ رسمی.',
        'پیکسل‌ها دارند قضاوتت می‌کنند.',
        'صفر ستاره برای این فرود.',
        'منطقه امن؟ نشنیده بودم.',
        'مستقیم رفتی تو دل تله.',
        'تله‌پورت به پشیمانی.',
        'اوپس! هنوز دوستیم؟',
        'پرش را بزن، نه هول را.',
        'سقف گرسنه بود.',
        'اسپیدران به سمت سقوط!',
        'خطای ۴۰۴: زمین پیدا نشد.',
        'بله، عمداً این کار را کردم.',
        'یک بار دیگر. جرئت داری؟',
        'دیدنش هم درد داشت.'
      ]
    }
  };

  let currentLang = 'en';

  function setLanguage(lang) {
    currentLang = STRINGS[lang] ? lang : 'en';
    const isRtl = currentLang === 'fa';
    if (document.documentElement) {
      document.documentElement.lang = currentLang;
      document.documentElement.dir = isRtl ? 'rtl' : 'ltr';
    }
    if (document.body) {
      document.body.classList.toggle('rtl', isRtl);
    }
  }

  function getLanguage() {
    return currentLang;
  }

  function isRtl() {
    return currentLang === 'fa';
  }

  function t(key, vars) {
    const pack = STRINGS[currentLang] || STRINGS.en;
    let val = pack[key] !== undefined ? pack[key] : STRINGS.en[key];
    if (typeof val !== 'string') return val !== undefined ? val : key;
    if (vars) {
      Object.keys(vars).forEach(function (k) {
        val = val.replace(new RegExp('\\{' + k + '\\}', 'g'), String(vars[k]));
      });
    }
    return val;
  }

  function worldName(worldId) {
    const worlds = (STRINGS[currentLang] || STRINGS.en).worlds;
    const found = worlds.find(function (w) { return w.id === worldId; });
    return found ? found.name : '';
  }

  let lastDeathIdx = -1;
  function randomDeathMessage() {
    const list = (STRINGS[currentLang] || STRINGS.en).deathMessages;
    let idx = Math.floor(Math.random() * list.length);
    if (idx === lastDeathIdx && list.length > 1) {
      idx = (idx + 1) % list.length;
    }
    lastDeathIdx = idx;
    return list[idx];
  }

  global.I18N = {
    setLanguage: setLanguage,
    getLanguage: getLanguage,
    isRtl: isRtl,
    t: t,
    worldName: worldName,
    randomDeathMessage: randomDeathMessage
  };
})(window);
