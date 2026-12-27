# Pass Panic

A browser-based multiplayer party game for Free4Talk rooms.

## Play

- GitHub Pages URL: https://sycophantismsucks-droid.github.io/game/
- Every participant receives an independent task at the same time.
- Correct answers immediately advance that player's task; incorrect answers cost only that player's life.
- Each player has an individual task countdown. A timeout costs only that player's life.
- Eliminated players can watch while the remaining players continue. The last active player wins.
- Solo challenge is supported. The app has no hard-coded eight-player cap; actual room capacity and message delivery are determined by Free4Talk.

## Task library

The game includes **254 task templates** across arithmetic, number patterns, word scrambles, spelling, logic, memory, wire matching, reaction tests, sorting, counting, visual patterns, navigation, basic science, and classic crew-console tasks.

Tasks are shuffled per round and are not repeated until the current deck has been exhausted. Many tasks generate fresh numbers, words, sequences, and answer choices each time they appear.

## Hosting

This is a static site. Enable GitHub Pages for the repository using **Settings → Pages → Deploy from a branch → main → /(root)**.

The game uses PeerJS for peer-to-peer room connections and does not request microphone access. Players should keep the game tab open while playing. Voice chat remains in Free4Talk.

## Files

- `index.html` — app shell and screens
- `style.css` — responsive visual design
- `src/game.js` — room networking, turn order, timer, and game flow
- `src/tasks.js` — randomized task library and task generation
- `assets/icon.svg` — app icon
