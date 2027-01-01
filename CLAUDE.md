# BombasBunny 1.3.2 • Development handover

Version 1.3.1 is a maintenance release built on 1.3.0 (commit 51bf2f7048e26a6fe5a9270460433c3b3a8c46d5). It keeps the pause button on screen on an iPad held upright, enlarges the end-screen buttons, repairs damaged saves at launch and holds updates until the main menu. Version 1.3.2 renames the game from Bombas to BombasBunny for players. The localStorage key and the cache prefix keep the old name on purpose, so progress and updates carry over. The user wants to build on this version. No new feature has been requested yet. Keep all player-facing text in European Portuguese (pt-PT).

## Start here

Run these commands from the directory containing this file.

```sh
node test.cjs
python3 -m http.server 8000
```

Open http://localhost:8000/ in a browser. Use localhost or HTTPS for the service worker. For a physical device, serve this folder via HTTPS. No npm install, compilation, backend or external assets are required.

## Project map

- The repository root is both editable source and the deployment directory, served by GitHub Pages. Keep all runtime paths relative, because the address ends in /BombasBunny/. Keep .nojekyll.
- index.html contains the game screens, CSS, touch controls, HUD and landscape prompt.
- game.js handles simulation, canvas rendering, audio, local saves, level selection, history and service worker registration. The bunnies and mother are drawn in code. The shot and splash use Web Audio.
- sw.js manages offline caching. app.webmanifest defines installation settings. Keep the poop icon and both PNG sizes.
- originals/logo-bombasbunny.png is the source of logo.webp, and originals/logo.png is the older artwork without BUNNY. The pink lettering uses Lilita One (SIL Open Font License), drawn into the image, so no font file ships.
- originals/ holds full-resolution artwork and WAV sources for future editing. Players only download the optimized files in the root.
- test.cjs runs deterministic Node simulations with mocked browser APIs. It checks gameplay, saves, speed changes, sound routing and cache file presence. It does not test browser rendering or actual offline installation.

## Gameplay to preserve

The player taps incoming projectiles. Each round begins with five hearts, represented as 20 quarter-heart units. A level has 18 + 2 × level appearances. Survive the last projectile to unlock the next level. Zero health ends the round. Victory triggers cheers and confetti. Defeat triggers a groan and sad face.

| Appearance | Chance | Tap | Miss |
| --- | ---: | --- | --- |
| Rabbit | 86% | +10 points | Lose ¼ heart |
| Giant rabbit | 8% | +50 points | Lose 1 heart |
| Mother | 6% | Kiss sound and +¼ heart, capped at five | No penalty |

Fácil uses the original speed. Avançado is the default at 1.5×. Especialista runs at 2×. The simulation clock scales both spawn rate and movement. Levels also get faster independently. Changing speed during a round preserves the current state.

## Saves and releases

Keep the localStorage key bombas and migrate older saves when changing fields. The JSON includes speed, max (highest unlocked level), pick, best, sound, history and run (unfinished round). Preserve resume, replay of unlocked levels and per-round history. repair() in game.js validates every field at launch, so extend it when adding fields. Saves are local to the device and origin. A different domain cannot automatically access them.

Before publishing changes, run the tests, update the version in index.html, game.js, sw.js and documentation, and add any new runtime files to the service worker cache list. Keep launch and foreground update checks. applyUpdate() reloads only on the main menu. Publish by pushing to main. This package contains no hosting credentials or player data.

## Device checks still needed

Test iPhone landscape and iPad layouts, including safe areas and the top difficulty control. Check tap accuracy, audio after the first gesture, pause and resume, and both end screens. Install from Safari, launch online, wait for “Disponível offline”, then relaunch in airplane mode. Reconnect and verify an update preserves progress.
