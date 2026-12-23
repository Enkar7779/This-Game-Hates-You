# THIS GAME HATES YOU

> *"You will never trust the floor again."*

A vibrant, offline-first 2D cartoon rage platformer featuring **30 handcrafted deceptive levels** across **5 distinct worlds**, **10 telegraphed trap mechanics**, **13 unlockable cosmetic skins**, **12 achievements**, **deterministic daily challenges**, **48 funny death messages**, procedural **Web Audio API** sound & music, and full **English / Persian (RTL)** localization.

## Project Structure

```
app/src/main/assets/game/
├── index.html          # Main shell, screens, HUD, touch controls, modals
├── css/style.css       # Neon cartoon styling, responsive layout, RTL support
├── js/
│   ├── i18n.js         # EN & FA (RTL) dictionary + 48 death messages each
│   ├── storage.js      # Versioned LocalStorage save system + validation
│   ├── admanager.js    # Clean future ad SDK bridge interface (no fake ads)
│   ├── audio.js        # Web Audio API procedural SFX + arcade BGM loop
│   ├── particles.js    # Object-pooled particles, popups & screen shake
│   ├── physics.js      # Tight 2D AABB physics, coyote time, jump buffer
│   ├── obstacles.js    # All 10 trap mechanics (A-J) with visual telegraphs
│   ├── player.js       # Expressive procedural character & 13 skin designs
│   ├── levels.js       # 30 unique levels across 5 themed worlds
│   ├── progression.js  # Skins, achievements & deterministic Daily Challenge
│   ├── engine.js       # State machine, game loop, parallax, proportional scale
│   ├── ui.js           # Menu, Shop, Daily, Levels, Stats, Settings & Share
│   └── main.js         # Multi-touch input, keyboard & Android bridge hooks
└── README.md
```

## The 10 Trap Mechanics
- **A. Disappearing Platforms** — Crack and crumble after stepping on them (respawn automatically).
- **B. Fake Platforms** — Faint hairline seam telegraph; drop rapidly on touch.
- **C. Moving Platforms** — Oscillate horizontally/vertically and carry the player cleanly.
- **D. Fake Safe Zones** — Labeled `SAFE?`, pop sharp spikes after a brief delay.
- **E. Changing Gravity** — Animated neon directional fields that flip gravity.
- **F. Falling Obstacles** — Angry hanging blocks with vertical laser sight warning lines.
- **G. Surprise Floor** — Collapses with warning flash after a short delay.
- **H. Moving Spikes** — Patrol visibly dashed tracks.
- **I. Teleport Traps** — Swirling cyan (helpful) and magenta (trap) portals.
- **J. Invisible Danger** — Faint proximity shimmer & pulsing warning outline before activation.

## Controls
- **Android Touch:** Transparent Left (`◀`), Right (`▶`), and Jump (`▲`) buttons supporting simultaneous multi-touch.
- **Desktop Keyboard:** `A`/`D` or `←`/`→` to move, `Space`/`W`/`↑` to jump, `R` to restart, `P`/`Esc` to pause.

## Packaging as an Android APK
This repository is already packaged as a complete Android Studio project hosting `app/src/main/assets/game/index.html` inside a hardware-accelerated, offline, edge-to-edge `WebView` with native vibration and share-sheet bridges.

To build an APK/AAB locally:
1. Open the project in **Android Studio** (or run `./gradlew assembleDebug`).
2. Or copy the `app/src/main/assets/game/` folder into any standalone WebView / Capacitor / Cordova / HTML-to-APK wrapper — zero external CDN or server dependencies are required.

## Future Advertising SDK Integration
This offline build intentionally includes **no advertising SDK** and never simulates ads or grants fake rewards. To keep it compliant with the Google Play Creator Program, no ad libraries or `AD_ID` permissions are included.

If you later publish outside the Creator Program and want to integrate a compliant native ad SDK:
1. Expose a `@JavascriptInterface` object named `AndroidAdBridge` in `MainActivity.kt` implementing:
   - `isReady(): Boolean`
   - `showRewarded(placement: String)`
   - `showInterstitial(placement: String)`
2. Only grant coins or bonuses inside the native SDK's verified reward callback — never on button click.
3. Never trigger ads during active gameplay (`PLAYING` state).
