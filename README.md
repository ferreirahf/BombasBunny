# BombasBunny v1.3.2

The game runs from the root of this repository, for example with GitHub Pages (Settings, Pages, Deploy from a branch, main, / (root)). Any HTTPS static host works. No build or external dependencies. For local development run python3 -m http.server 8000 and open http://localhost:8000. Run node test.cjs for simulated gameplay checks.

Open in Safari and add to the Home Screen. Launch from the icon while online and check the menu for Disponível offline. Each installation stores its own progress in localStorage. Clearing site data removes it. To release an update, change the cache version in sw.js, update its file list if needed and change the visible version in index.html and game.js. Publish to the same origin. The game checks the worker at launch and when returning to the foreground. An update that arrives during a round, a pause or an end screen is applied on the next return to the main menu.

Each level adds two bombs and reduces the flight time and spawn interval. Tap bombs to score. Survive with at least a quarter heart to advance.

Difficulty scales the simulation clock at 1x, 1.5x (default) or 2x. The selection applies immediately and persists between sessions.
