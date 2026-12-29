# Talcro test slice

A throwaway prototype of the political core of the game. See
[../docs/test-slice.md](../docs/test-slice.md) for the rules.

- `engine.js` — the rules. No interface code.
- `ai.js` — the computer lords.
- `ui.js`, `index.html` — the playable page.
- `autoplay.mjs` — plays many games with four computer lords and reports results.

## Play

The page uses JavaScript modules, so it must be served, not opened as a file:

    cd prototype
    python3 -m http.server 8000

Then open http://localhost:8000.

## Auto-play

    node prototype/autoplay.mjs 3000        # statistics over 3000 games
    node prototype/autoplay.mjs --trace 7   # one game, year by year
