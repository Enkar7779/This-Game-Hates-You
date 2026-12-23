/* ==========================================================================
   ui.js — Complete UI Controller: Menu, Levels, Shop, Daily, Stats, Settings
   ========================================================================== */
(function (global) {
  'use strict';

  function $(id) { return document.getElementById(id); }

  function GameUI(engine) {
    this.engine = engine;
    this.toastTimer = null;
    this.lastResult = null;
    this.lastDeathMessage = '';
    this.previewRaf = null;
    this.previewTime = 0;
    this.selectedWorldFilter = 0; // 0 = all
    this.bindStaticEvents();
    this.applyTranslations();
    this.refreshMenuSummary();
    this.startMenuMascotAnimation();
  }

  GameUI.prototype.applyTranslations = function () {
    const t = global.I18N.t;
    document.querySelectorAll('[data-i18n]').forEach(function (el) {
      const key = el.getAttribute('data-i18n');
      el.textContent = t(key);
    });
  };

  GameUI.prototype.showScreen = function (state) {
    const S = global.GameStates;
    const screens = {
      menu: $('screen-menu'),
      hud: $('hud'),
      controls: $('touch-controls'),
      pause: $('overlay-pause'),
      dead: $('overlay-dead'),
      complete: $('overlay-complete'),
      levels: $('screen-levels'),
      shop: $('screen-shop'),
      daily: $('screen-daily'),
      achievements: $('screen-achievements'),
      stats: $('screen-stats'),
      settings: $('screen-settings')
    };

    Object.keys(screens).forEach(function (k) {
      if (screens[k]) screens[k].classList.add('hidden');
    });

    if (state === S.MENU) {
      screens.menu.classList.remove('hidden');
      this.refreshMenuSummary();
    } else if (state === S.PLAYING) {
      screens.hud.classList.remove('hidden');
      screens.controls.classList.remove('hidden');
    } else if (state === S.PAUSED) {
      screens.hud.classList.remove('hidden');
      screens.pause.classList.remove('hidden');
    } else if (state === S.DEAD) {
      screens.hud.classList.remove('hidden');
      screens.dead.classList.remove('hidden');
    } else if (state === S.LEVEL_COMPLETE) {
      screens.hud.classList.remove('hidden');
      screens.complete.classList.remove('hidden');
    } else if (state === S.LEVELS) {
      screens.levels.classList.remove('hidden');
      this.renderLevels();
    } else if (state === S.SHOP) {
      screens.shop.classList.remove('hidden');
      this.renderShop();
    } else if (state === S.DAILY) {
      screens.daily.classList.remove('hidden');
      this.renderDaily();
    } else if (state === S.ACHIEVEMENTS) {
      screens.achievements.classList.remove('hidden');
      this.renderAchievements();
    } else if (state === S.STATS) {
      screens.stats.classList.remove('hidden');
      this.renderStats();
    } else if (state === S.SETTINGS) {
      screens.settings.classList.remove('hidden');
      this.renderSettings();
    }
  };

  GameUI.prototype.refreshMenuSummary = function () {
    const save = this.engine.save;
    const total = global.GameLevels.TOTAL_LEVELS;
    $('menu-coins').textContent = save.coins;
    $('menu-level').textContent = save.currentLevel + '/' + total;
    $('menu-progress').textContent = Math.round((save.completedLevels.length / total) * 100) + '%';
    $('menu-deaths').textContent = save.totalDeaths;
    $('menu-wins').textContent = save.completedLevels.length;

    const btnCont = $('btn-continue');
    if (btnCont) {
      btnCont.textContent = global.I18N.t('continue') + ' • ' + global.I18N.t('level') + ' ' + save.currentLevel;
      btnCont.classList.toggle('hidden', save.completedLevels.length === 0 && save.totalDeaths === 0);
    }

    const dailyBadge = $('daily-dot');
    if (dailyBadge) {
      const doneToday = save.dailyCompletedDates.indexOf(global.GameStorage.getTodayKey()) !== -1;
      dailyBadge.classList.toggle('hidden', doneToday);
    }
  };

  GameUI.prototype.startMenuMascotAnimation = function () {
    const c = $('menu-mascot-canvas');
    if (!c) return;
    const ctx = c.getContext('2d');
    const self = this;

    function tick() {
      self.previewRaf = global.requestAnimationFrame(tick);
      if ($('screen-menu').classList.contains('hidden')) return;
      self.previewTime += 0.04;
      ctx.clearRect(0, 0, c.width, c.height);
      const skin = global.GameProgression.getSkinById(self.engine.save.equippedSkin);
      const bounce = Math.abs(Math.sin(self.previewTime * 1.4)) * 18;
      const squash = bounce < 3 ? 1.15 : 0.96;
      const stretch = bounce < 3 ? 0.86 : 1.05;
      // Floor shadow
      ctx.fillStyle = 'rgba(0,0,0,0.3)';
      ctx.beginPath();
      ctx.ellipse(c.width * 0.5, 92, 24 - bounce * 0.4, 6, 0, 0, Math.PI * 2);
      ctx.fill();
      global.GamePlayer.renderCharacter(ctx, c.width * 0.5, 70 - bounce, 44, 52, skin, {
        facing: Math.sin(self.previewTime * 0.5) > 0 ? 1 : -1,
        scaleX: squash,
        scaleY: stretch,
        expression: bounce > 10 ? 'jump' : 'idle',
        runCycle: self.previewTime * 3
      });
    }
    tick();
  };

  GameUI.prototype.updateHud = function (info) {
    $('hud-world').textContent = global.I18N.t('world') + ' ' + info.world;
    $('hud-level').textContent = global.I18N.t('level') + ' ' + info.levelId;
    $('hud-deaths').textContent = info.deaths;
    $('hud-coins').textContent = info.coins;
    $('hud-time').textContent = info.timer.toFixed(1) + 's';
    $('hud-progress-fill').style.width = info.progress + '%';

    const djBadge = $('hud-dj-badge');
    if (djBadge) {
      djBadge.classList.toggle('hidden', !info.doubleJump);
      djBadge.textContent = info.doubleJump ? ('2× ' + (info.jumpsLeft > 0 ? '●' : '○')) : '';
    }

    const dailyHud = $('hud-daily-chip');
    if (dailyHud) {
      if (info.daily) {
        dailyHud.classList.remove('hidden');
        if (info.daily.mode === 'noDeath') dailyHud.textContent = '0💀';
        else if (info.daily.mode === 'timeLimit') dailyHud.textContent = '⏱ ' + info.daily.param + 's';
        else if (info.daily.mode === 'allCoins') dailyHud.textContent = '🪙 ' + info.daily.param;
        else dailyHud.textContent = '⤴ ' + info.levelJumps + '/' + info.daily.param;
      } else {
        dailyHud.classList.add('hidden');
      }
    }
  };

  GameUI.prototype.showDeath = function (info) {
    this.lastDeathMessage = info.message;
    $('dead-msg').textContent = info.message;
    $('dead-count').textContent = global.I18N.t('deaths') + ': ' + info.deaths;
  };

  GameUI.prototype.showLevelComplete = function (res) {
    this.lastResult = res;
    $('comp-title').textContent = global.I18N.t('levelComplete');
    $('comp-time').textContent = res.time.toFixed(2) + 's';
    $('comp-deaths').textContent = res.deaths;
    $('comp-coins').textContent = '+' + res.coinsEarned;
    $('comp-best').textContent = res.prevBest ? res.prevBest.toFixed(2) + 's' : '--';
    $('comp-new-best').classList.toggle('hidden', !res.isNewBest);

    const dailyNote = $('comp-daily-note');
    if (dailyNote) {
      if (res.dailyResult) {
        dailyNote.classList.remove('hidden');
        if (res.dailyResult.passed && !res.dailyResult.alreadyDone) {
          dailyNote.textContent = '🎯 ' + global.I18N.t('dailyCompleted') + ' (+' + res.dailyResult.reward + ' 🪙)';
          dailyNote.className = 'result-badge badge-win';
        } else if (res.dailyResult.alreadyDone) {
          dailyNote.textContent = global.I18N.t('dailyCompleted');
          dailyNote.className = 'result-badge badge-win';
        } else {
          dailyNote.textContent = global.I18N.t('challengeFailed');
          dailyNote.className = 'result-badge badge-fail';
        }
      } else {
        dailyNote.classList.add('hidden');
      }
    }

    $('btn-next-level').classList.toggle('hidden', !res.hasNext);
  };

  GameUI.prototype.showToast = function (text, kind) {
    const el = $('toast');
    if (!el) return;
    el.textContent = text;
    el.className = 'toast show ' + (kind ? 'toast-' + kind : '');
    if (this.toastTimer) global.clearTimeout(this.toastTimer);
    this.toastTimer = global.setTimeout(function () {
      el.classList.remove('show');
    }, 2800);
  };

  GameUI.prototype.renderLevels = function () {
    const container = $('levels-container');
    container.innerHTML = '';
    const save = this.engine.save;
    const self = this;

    for (let w = 1; w <= 5; w++) {
      const section = document.createElement('div');
      section.className = 'world-section';

      const header = document.createElement('div');
      header.className = 'world-header world-h-' + w;
      header.innerHTML = '<span>' + global.I18N.t('world') + ' ' + w + '</span><strong>' + global.I18N.worldName(w) + '</strong>';
      section.appendChild(header);

      const grid = document.createElement('div');
      grid.className = 'level-grid';

      const start = (w - 1) * 6 + 1;
      for (let id = start; id < start + 6; id++) {
        const unlocked = id <= save.unlockedLevel;
        const done = save.completedLevels.indexOf(id) !== -1;
        const flawless = save.flawlessLevels.indexOf(id) !== -1;
        const best = save.bestTimes[String(id)];

        const btn = document.createElement('button');
        btn.className = 'level-tile' + (done ? ' done' : '') + (!unlocked ? ' locked' : '');
        btn.disabled = !unlocked;
        btn.innerHTML =
          '<span class="lvl-num">' + (unlocked ? id : '🔒') + '</span>' +
          '<span class="lvl-meta">' + (flawless ? '⭐' : (done ? '✓' : (unlocked ? (best ? best.toFixed(0) + 's' : '') : ''))) + '</span>';

        if (unlocked) {
          (function (lvlId) {
            btn.addEventListener('click', function () {
              global.GameAudio.unlock();
              global.GameAudio.play('click');
              self.engine.startLevel(lvlId, null);
            });
          })(id);
        }
        grid.appendChild(btn);
      }

      section.appendChild(grid);
      container.appendChild(section);
    }
  };

  GameUI.prototype.renderShop = function () {
    const save = this.engine.save;
    $('shop-coins').textContent = save.coins;
    const grid = $('shop-grid');
    grid.innerHTML = '';
    const self = this;

    global.GameProgression.SKINS.forEach(function (skin) {
      const owned = save.ownedSkins.indexOf(skin.id) !== -1;
      const equipped = save.equippedSkin === skin.id;

      const card = document.createElement('div');
      card.className = 'skin-card' + (equipped ? ' equipped' : '');

      const preview = document.createElement('canvas');
      preview.width = 76;
      preview.height = 76;
      preview.className = 'skin-canvas';
      const pctx = preview.getContext('2d');
      global.GamePlayer.renderCharacter(pctx, 38, 44, 34, 40, skin, {
        facing: 1,
        expression: equipped ? 'win' : 'idle'
      });

      const title = document.createElement('div');
      title.className = 'skin-name';
      title.textContent = global.I18N.isRtl() ? skin.nameFa : skin.name;

      const btn = document.createElement('button');
      btn.className = 'btn btn-small ' + (equipped ? 'btn-muted' : (owned ? 'btn-cyan' : 'btn-gold'));
      if (equipped) {
        btn.textContent = global.I18N.t('equipped');
        btn.disabled = true;
      } else if (owned) {
        btn.textContent = global.I18N.t('equip');
      } else {
        btn.textContent = '🪙 ' + skin.price;
      }

      btn.addEventListener('click', function () {
        global.GameAudio.unlock();
        global.GameAudio.play('click');
        if (owned && !equipped) {
          global.GameProgression.equipSkin(save, skin.id);
          self.renderShop();
          self.refreshMenuSummary();
        } else if (!owned) {
          const res = global.GameProgression.buySkin(save, skin.id);
          if (res.ok) {
            global.GameAudio.play('checkpoint');
            self.showToast(global.I18N.t('skinUnlocked') + ' ' + (global.I18N.isRtl() ? skin.nameFa : skin.name), 'win');
            if (res.achievements && res.achievements.length) {
              res.achievements.forEach(function (a) {
                self.engine.emitAchievementToast(a);
              });
            }
            self.renderShop();
            self.refreshMenuSummary();
          } else {
            global.GameAudio.play('trap');
            self.showToast(global.I18N.t('insufficientCoins'), 'err');
          }
        }
      });

      card.appendChild(preview);
      card.appendChild(title);
      card.appendChild(btn);
      grid.appendChild(card);
    });
  };

  GameUI.prototype.renderDaily = function () {
    const save = this.engine.save;
    const today = global.GameStorage.getTodayKey();
    const dc = global.GameProgression.getDailyChallenge(today);
    const done = save.dailyCompletedDates.indexOf(today) !== -1;

    $('daily-date').textContent = dc.date;
    let goalText = '';
    if (dc.mode === 'noDeath') goalText = global.I18N.t('dailyGoalNoDeath', { lvl: dc.levelId });
    else if (dc.mode === 'timeLimit') goalText = global.I18N.t('dailyGoalTime', { lvl: dc.levelId, sec: dc.param });
    else if (dc.mode === 'allCoins') goalText = global.I18N.t('dailyGoalCoins', { lvl: dc.levelId, n: dc.param });
    else goalText = global.I18N.t('dailyGoalJumps', { lvl: dc.levelId, n: dc.param });

    $('daily-goal').textContent = goalText;
    $('daily-reward').textContent = global.I18N.t('dailyReward') + ': +' + dc.reward + ' 🪙';

    const playBtn = $('btn-daily-start');
    const doneMsg = $('daily-done-msg');
    playBtn.classList.toggle('hidden', done);
    doneMsg.classList.toggle('hidden', !done);
    playBtn.onclick = function () {
      global.GameAudio.unlock();
      global.GameAudio.play('click');
      window.__gameEngine.startLevel(dc.levelId, dc);
    };
  };

  GameUI.prototype.renderAchievements = function () {
    const save = this.engine.save;
    const list = $('ach-list');
    list.innerHTML = '';
    global.GameProgression.ACHIEVEMENTS.forEach(function (ach) {
      const unlocked = save.achievements.indexOf(ach.id) !== -1;
      const row = document.createElement('div');
      row.className = 'ach-row' + (unlocked ? ' unlocked' : '');
      const title = global.I18N.isRtl() ? ach.titleFa : ach.title;
      const desc = global.I18N.isRtl() ? ach.descFa : ach.desc;
      row.innerHTML =
        '<div class="ach-icon">' + (unlocked ? ach.icon : '🔒') + '</div>' +
        '<div class="ach-info">' +
          '<div class="ach-title">' + title + '</div>' +
          '<div class="ach-desc">' + desc + '</div>' +
        '</div>' +
        '<div class="ach-reward">' + (unlocked ? '✓' : ('+' + ach.reward + ' 🪙')) + '</div>';
      list.appendChild(row);
    });
  };

  GameUI.prototype.renderStats = function () {
    const save = this.engine.save;
    const mins = Math.floor(save.totalPlaySeconds / 60);
    const secs = Math.floor(save.totalPlaySeconds % 60);
    const items = [
      { label: global.I18N.t('totalWins'), value: save.completedLevels.length + '/30' },
      { label: global.I18N.t('totalDeaths'), value: save.totalDeaths },
      { label: global.I18N.t('totalCoins'), value: save.lifetimeCoins },
      { label: global.I18N.t('totalJumps'), value: save.totalJumps },
      { label: global.I18N.t('noDeathClears'), value: save.flawlessLevels.length },
      { label: global.I18N.t('bestStreak'), value: save.bestStreak },
      { label: global.I18N.t('skinsOwned'), value: save.ownedSkins.length + '/' + global.GameProgression.SKINS.length },
      { label: global.I18N.t('dailyDone'), value: save.dailyCount },
      { label: global.I18N.t('totalTime'), value: mins + 'm ' + secs + 's' }
    ];

    const grid = $('stats-grid');
    grid.innerHTML = '';
    items.forEach(function (it) {
      const card = document.createElement('div');
      card.className = 'stat-card';
      card.innerHTML = '<div class="stat-val">' + it.value + '</div><div class="stat-lbl">' + it.label + '</div>';
      grid.appendChild(card);
    });
  };

  GameUI.prototype.renderSettings = function () {
    const st = this.engine.save.settings;
    $('toggle-music').checked = Boolean(st.music);
    $('toggle-sfx').checked = Boolean(st.sfx);
    $('toggle-vibration').checked = Boolean(st.vibration);
    $('range-volume').value = Math.round((st.volume !== undefined ? st.volume : 0.75) * 100);
    $('lang-en').classList.toggle('active', st.language === 'en');
    $('lang-fa').classList.toggle('active', st.language === 'fa');
    $('ad-bridge-status').textContent = global.AdManager.isConfigured()
      ? 'Ad SDK Connected'
      : global.I18N.t('adBridgeNote');
  };

  GameUI.prototype.shareSummary = function () {
    const r = this.lastResult;
    const text = r
      ? 'THIS GAME HATES YOU — I beat Level ' + r.levelId + ' in ' + r.time.toFixed(2) + 's with ' + r.deaths + ' deaths and earned ' + r.coinsEarned + ' coins! Can you beat me?'
      : 'THIS GAME HATES YOU — "You will never trust the floor again."';

    const self = this;
    try {
      if (global.AndroidBridge && typeof global.AndroidBridge.shareText === 'function') {
        global.AndroidBridge.shareText(text);
        self.showToast(global.I18N.t('shared'), 'win');
        return;
      }
      if (global.navigator && typeof global.navigator.share === 'function') {
        global.navigator.share({ title: 'This Game Hates You', text: text }).catch(function () {});
        return;
      }
      if (global.navigator && global.navigator.clipboard && typeof global.navigator.clipboard.writeText === 'function') {
        global.navigator.clipboard.writeText(text).then(function () {
          self.showToast(global.I18N.t('copied'), 'win');
        }).catch(function () {
          self.showToast(text, 'info');
        });
        return;
      }
    } catch (e) { /* fallback */ }
    self.showToast(global.I18N.t('copied'), 'win');
  };

  GameUI.prototype.bindStaticEvents = function () {
    const self = this;
    const eng = this.engine;
    const S = global.GameStates;

    function clickBind(id, fn) {
      const el = $(id);
      if (!el) return;
      el.addEventListener('click', function () {
        global.GameAudio.unlock();
        global.GameAudio.play('click');
        fn();
      });
    }

    // Main Menu
    clickBind('btn-play', function () { eng.startLevel(eng.save.currentLevel || 1, null); });
    clickBind('btn-continue', function () { eng.startLevel(eng.save.currentLevel || 1, null); });
    clickBind('btn-levels', function () { eng.setState(S.LEVELS); });
    clickBind('btn-shop', function () { eng.setState(S.SHOP); });
    clickBind('btn-skins-shortcut', function () { eng.setState(S.SHOP); });
    clickBind('btn-daily', function () { eng.setState(S.DAILY); });
    clickBind('btn-achievements', function () { eng.setState(S.ACHIEVEMENTS); });
    clickBind('btn-stats', function () { eng.setState(S.STATS); });
    clickBind('btn-settings', function () { eng.setState(S.SETTINGS); });

    // Back buttons
    document.querySelectorAll('.btn-back-menu').forEach(function (btn) {
      btn.addEventListener('click', function () {
        global.GameAudio.unlock();
        global.GameAudio.play('click');
        eng.loadMenuBackdrop();
        eng.setState(S.MENU);
      });
    });

    // HUD buttons
    clickBind('btn-hud-pause', function () { eng.pause(); });
    clickBind('btn-hud-restart', function () { eng.restartLevel(); });

    // Pause overlay
    clickBind('btn-resume', function () { eng.resume(); });
    clickBind('btn-pause-restart', function () { eng.restartLevel(); });
    clickBind('btn-pause-menu', function () { eng.loadMenuBackdrop(); eng.setState(S.MENU); });

    // Death overlay
    clickBind('btn-retry', function () { eng.respawnAtCheckpoint(); });
    clickBind('btn-dead-menu', function () { eng.loadMenuBackdrop(); eng.setState(S.MENU); });

    // Complete overlay
    clickBind('btn-next-level', function () {
      const nextId = Math.min(global.GameLevels.TOTAL_LEVELS, eng.levelDef.id + 1);
      eng.startLevel(nextId, null);
    });
    clickBind('btn-comp-restart', function () { eng.restartLevel(); });
    clickBind('btn-comp-menu', function () { eng.loadMenuBackdrop(); eng.setState(S.MENU); });
    clickBind('btn-share', function () { self.shareSummary(); });
    clickBind('btn-ad-bonus', function () {
      global.AdManager.requestBonusCoinsAd(function (res) {
        if (!res.shown) {
          self.showToast(res.message || global.I18N.t('adStatusUnconfigured'), 'info');
        }
      });
    });

    // Settings
    $('toggle-music').addEventListener('change', function (e) {
      eng.save.settings.music = e.target.checked;
      global.GameAudio.configure(eng.save.settings);
      global.GameStorage.save(eng.save);
    });
    $('toggle-sfx').addEventListener('change', function (e) {
      eng.save.settings.sfx = e.target.checked;
      global.GameAudio.configure(eng.save.settings);
      global.GameStorage.save(eng.save);
    });
    $('toggle-vibration').addEventListener('change', function (e) {
      eng.save.settings.vibration = e.target.checked;
      global.GameStorage.save(eng.save);
    });
    $('range-volume').addEventListener('input', function (e) {
      eng.save.settings.volume = Number(e.target.value) / 100;
      global.GameAudio.configure(eng.save.settings);
      global.GameStorage.save(eng.save);
    });

    clickBind('lang-en', function () {
      eng.save.settings.language = 'en';
      global.I18N.setLanguage('en');
      global.GameStorage.save(eng.save);
      self.applyTranslations();
      self.renderSettings();
      self.refreshMenuSummary();
    });
    clickBind('lang-fa', function () {
      eng.save.settings.language = 'fa';
      global.I18N.setLanguage('fa');
      global.GameStorage.save(eng.save);
      self.applyTranslations();
      self.renderSettings();
      self.refreshMenuSummary();
    });

    // Reset progress confirmation modal
    clickBind('btn-reset-progress', function () {
      $('modal-reset').classList.remove('hidden');
    });
    clickBind('btn-reset-cancel', function () {
      $('modal-reset').classList.add('hidden');
    });
    clickBind('btn-reset-confirm', function () {
      eng.save = global.GameStorage.reset();
      global.GameAudio.configure(eng.save.settings);
      $('modal-reset').classList.add('hidden');
      eng.loadMenuBackdrop();
      self.renderSettings();
      self.refreshMenuSummary();
      self.showToast(global.I18N.t('progressReset'), 'info');
    });
  };

  global.GameUI = GameUI;
})(window);
