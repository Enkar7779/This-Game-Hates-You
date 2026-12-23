/* ==========================================================================
   main.js — Bootstrap, Multi-Touch Input, Keyboard & Android Bridge Hooks
   ========================================================================== */
(function (global) {
  'use strict';

  function init() {
    const save = global.GameStorage.load();
    global.I18N.setLanguage(save.settings.language || 'en');
    global.GameAudio.configure(save.settings);

    const canvas = document.getElementById('game-canvas');
    let ui = null;

    const engine = new global.GameEngine(
      canvas,
      function onStateChange(state) { if (ui) ui.showScreen(state); },
      function onHudUpdate(info) { if (ui) ui.updateHud(info); },
      function onToast(msg, kind) { if (ui) ui.showToast(msg, kind); },
      function onLevelComplete(res) { if (ui) ui.showLevelComplete(res); },
      function onDeath(info) { if (ui) ui.showDeath(info); }
    );

    ui = new global.GameUI(engine);
    global.__gameEngine = engine;
    global.__gameUI = ui;

    // Multi-touch simultaneous button bindings (pointer events work seamlessly on Android WebView + Desktop)
    bindHoldButton('btn-left',
      function () {
        global.GameAudio.unlock();
        engine.input.left = true;
      },
      function () {
        engine.input.left = false;
      }
    );

    bindHoldButton('btn-right',
      function () {
        global.GameAudio.unlock();
        engine.input.right = true;
      },
      function () {
        engine.input.right = false;
      }
    );

    bindHoldButton('btn-jump',
      function () {
        global.GameAudio.unlock();
        if (engine.state === global.GameStates.DEAD && engine.deadTimer > 0.16) {
          engine.respawnAtCheckpoint();
          return;
        }
        engine.input.jumpPressed = true;
        engine.input.jumpHeld = true;
      },
      function () {
        if (engine.input.jumpHeld) {
          engine.input.jumpReleased = true;
        }
        engine.input.jumpHeld = false;
      }
    );

    // Desktop keyboard support
    global.addEventListener('keydown', function (e) {
      const code = e.code;
      if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'Space'].indexOf(code) !== -1) {
        e.preventDefault();
      }
      global.GameAudio.unlock();

      if (code === 'ArrowLeft' || code === 'KeyA') engine.input.left = true;
      if (code === 'ArrowRight' || code === 'KeyD') engine.input.right = true;
      if (code === 'Space' || code === 'ArrowUp' || code === 'KeyW') {
        if (!e.repeat) {
          if (engine.state === global.GameStates.DEAD && engine.deadTimer > 0.16) {
            engine.respawnAtCheckpoint();
            return;
          }
          if (engine.state === global.GameStates.LEVEL_COMPLETE && engine.levelDef.id < global.GameLevels.TOTAL_LEVELS) {
            engine.startLevel(engine.levelDef.id + 1, null);
            return;
          }
          engine.input.jumpPressed = true;
          engine.input.jumpHeld = true;
        }
      }
      if (code === 'KeyR' && (engine.state === global.GameStates.PLAYING || engine.state === global.GameStates.DEAD || engine.state === global.GameStates.PAUSED)) {
        engine.restartLevel();
      }
      if (code === 'KeyP' || code === 'Escape') {
        if (engine.state === global.GameStates.PLAYING) engine.pause();
        else if (engine.state === global.GameStates.PAUSED) engine.resume();
      }
    }, { passive: false });

    global.addEventListener('keyup', function (e) {
      const code = e.code;
      if (code === 'ArrowLeft' || code === 'KeyA') engine.input.left = false;
      if (code === 'ArrowRight' || code === 'KeyD') engine.input.right = false;
      if (code === 'Space' || code === 'ArrowUp' || code === 'KeyW') {
        if (engine.input.jumpHeld) engine.input.jumpReleased = true;
        engine.input.jumpHeld = false;
      }
    });

    // Quick resize handling without distorting physics coordinates
    global.addEventListener('resize', function () {
      engine.resize();
    });

    // Prevent accidental scroll / zoom / context menu in WebView
    document.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    document.addEventListener('gesturestart', function (e) { e.preventDefault(); });

    // Background / foreground lifecycle safety
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) {
        global.GameAudio.pauseMusic();
        if (engine.state === global.GameStates.PLAYING) {
          engine.pause();
        }
        engine.stopLoop();
      } else {
        global.GameAudio.resumeMusic();
        engine.resize();
        engine.startLoop();
      }
    });

    // Unlock audio on very first user gesture anywhere
    function firstGesture() {
      global.GameAudio.unlock();
      document.removeEventListener('pointerdown', firstGesture);
      document.removeEventListener('touchstart', firstGesture);
    }
    document.addEventListener('pointerdown', firstGesture, { passive: true });
    document.addEventListener('touchstart', firstGesture, { passive: true });

    // Hook invoked by native Android Activity back button
    global.onAndroidBackPressed = function () {
      const S = global.GameStates;
      const modalReset = document.getElementById('modal-reset');
      if (modalReset && !modalReset.classList.contains('hidden')) {
        modalReset.classList.add('hidden');
        return true;
      }
      if (engine.state === S.PLAYING) {
        engine.pause();
        return true;
      }
      if (engine.state === S.PAUSED) {
        engine.resume();
        return true;
      }
      if (engine.state !== S.MENU) {
        engine.loadMenuBackdrop();
        engine.setState(S.MENU);
        return true;
      }
      return false; // Let Android minimize/exit app
    };

    // Hook invoked by Android WebView safe area inset injection
    global.applySafeAreaInsets = function (topPx, bottomPx) {
      document.documentElement.style.setProperty('--safe-top', Math.max(0, topPx) + 'px');
      document.documentElement.style.setProperty('--safe-bottom', Math.max(0, bottomPx) + 'px');
      engine.resize();
    };

    // Hook invoked by Android Activity pause/resume
    global.onAndroidPause = function () {
      global.GameAudio.pauseMusic();
      if (engine.state === global.GameStates.PLAYING) engine.pause();
      global.GameStorage.save(engine.save);
    };
    global.onAndroidResume = function () {
      global.GameAudio.resumeMusic();
      engine.resize();
    };

    // Launch!
    ui.showScreen(global.GameStates.MENU);
    engine.startLoop();
  }

  function bindHoldButton(id, onDown, onUp) {
    const el = document.getElementById(id);
    if (!el) return;
    const activePointers = {};

    function refreshActive() {
      const count = Object.keys(activePointers).length;
      el.classList.toggle('pressed', count > 0);
    }

    el.addEventListener('pointerdown', function (e) {
      e.preventDefault();
      if (el.setPointerCapture) {
        try { el.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
      }
      activePointers[e.pointerId] = true;
      refreshActive();
      onDown();
    }, { passive: false });

    function end(e) {
      e.preventDefault();
      delete activePointers[e.pointerId];
      refreshActive();
      if (Object.keys(activePointers).length === 0) onUp();
    }

    el.addEventListener('pointerup', end, { passive: false });
    el.addEventListener('pointercancel', end, { passive: false });
    el.addEventListener('pointerleave', function (e) {
      if (activePointers[e.pointerId] && !el.hasPointerCapture) {
        end(e);
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})(window);
