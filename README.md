# Pass Panic

A browser-based multiplayer party game for Free4Talk rooms.

## Play

- GitHub Pages URL: https://sycophantismsucks-droid.github.io/game/
- 2–8 players
- One player hosts and shares the six-character room code.
- Everyone else joins with that code.
- The host starts the round.
- Players receive tasks in a fixed lobby order. Completing a task automatically passes the glowing orb to the next player.
- The round timer is shared and never resets between turns. Whoever holds the glowing orb when it reaches zero loses.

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
