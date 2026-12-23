/* ==========================================================================
   admanager.js — Safe Future Ad SDK Bridge Interface (No Fake Ads/Rewards)
   --------------------------------------------------------------------------
   No advertising SDK is bundled in this build so the app remains clean,
   offline-capable, and Google Play Creator Program compliant.
   This interface defines safe placement hooks for a future native Android
   bridge if the developer later chooses to integrate a compliant ad SDK.
   ========================================================================== */
(function (global) {
  'use strict';

  const AdManager = {
    // Set to true ONLY when a real native SDK bridge is attached and initialized.
    isConfigured: function () {
      return Boolean(
        global.AndroidAdBridge &&
        typeof global.AndroidAdBridge.isReady === 'function' &&
        global.AndroidAdBridge.isReady()
      );
    },

    getStatusMessage: function () {
      if (this.isConfigured()) {
        return 'Ad SDK connected.';
      }
      return (global.I18N && global.I18N.t('adStatusUnconfigured')) ||
        'Ad SDK is not configured in this build.';
    },

    /**
     * Placement: Optional rewarded ad requested explicitly by the player.
     * NEVER grants a reward unless a real SDK confirms completion.
     */
    requestRewardedAd: function (placement, onResult) {
      const cb = typeof onResult === 'function' ? onResult : function () {};
      if (!this.isConfigured()) {
        cb({
          shown: false,
          rewarded: false,
          placement: placement,
          reason: 'UNCONFIGURED',
          message: this.getStatusMessage()
        });
        return;
      }
      try {
        global.AndroidAdBridge.showRewarded(String(placement));
        cb({ shown: true, rewarded: false, placement: placement, reason: 'DELEGATED' });
      } catch (err) {
        cb({ shown: false, rewarded: false, placement: placement, reason: 'BRIDGE_ERROR', message: String(err) });
      }
    },

    /**
     * Placement: Optional rewarded bonus coins request (e.g. post-level).
     */
    requestBonusCoinsAd: function (onResult) {
      return this.requestRewardedAd('bonus_coins', onResult);
    },

    /**
     * Placement: Optional interstitial strictly between level transitions.
     * Never called during active gameplay.
     */
    maybeShowInterstitial: function (levelId, onDone) {
      const cb = typeof onDone === 'function' ? onDone : function () {};
      if (!this.isConfigured()) {
        cb({ shown: false, reason: 'UNCONFIGURED' });
        return;
      }
      if (levelId % 3 !== 0) {
        cb({ shown: false, reason: 'FREQUENCY_CAP' });
        return;
      }
      try {
        global.AndroidAdBridge.showInterstitial('level_transition_' + levelId);
        cb({ shown: true, reason: 'DELEGATED' });
      } catch (err) {
        cb({ shown: false, reason: 'BRIDGE_ERROR' });
      }
    }
  };

  global.AdManager = AdManager;
})(window);
