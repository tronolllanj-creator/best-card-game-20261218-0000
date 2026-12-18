# best-card-game-20261218-0000

[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/tronolllanj-creator/best-card-game-20261218-0000/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/tronolllanj-creator/best-card-game-20261218-0000/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)

# LANTERN COURT

A festival card duel for desktop Chrome. Two players clash across three lantern-lit lanes, playing suited cards to seize power and drain the opponent's life. Built as a single ES-module canvas game with seeded deterministic logic, synth audio, and zero external assets.

## How to Play

### Objective
Reduce your opponent's life to zero, or hold the higher life total after eight rounds. Tie goes to the house.

### Lanes
Three lanes form the battlefield:
- **Dawn Steps** — ceremonial stairway, favors early presence
- **Market Row** — bustling bazaar, rewards card volume
- **Harbor Lights** — moonlit pier, empowers suited combos

Each round, both players place cards face-up into lanes. After both sides pass, lanes resolve simultaneously. The higher total power wins the lane; the difference (plus Pierce bonus, minus Guard) strikes the loser's life.

### Suits
Four elemental suits, each with a distinct color and shape:
- **Ember** (flame) — aggressive, Pierce-heavy
- **Tide** (drop) — fluid, Draw and Mend
- **Grove** (leaf) — growing, Bloom and Surge
- **Star** (diamond) — precise, Guard and combo amplification

### Abilities
Trigger immediately when a card is played:
- **Guard** — this lane gains +2 Guard (reduces incoming damage)
- **Mend** — heal the card's owner 2 life
- **Draw** — draw 1 card immediately
- **Pierce** — if this lane wins, deal +2 damage
- **Kindle** — gain 1 temporary energy this round
- **Bloom** — gain 1 bonus energy next round
- **Surge** — +2 power if a friendly card already occupies this lane

### Campaign
Five opponents ascend in difficulty:
1. **Apprentice Keeper** — life 16, skill 0.0
2. **Market Warden** — life 18, skill 0.2
3. **Harbor Master** — life 20, skill 0.4
4. **Festival Elder** — life 24, skill 0.7
5. **Lantern Sovereign** — life 26, skill 1.0

Defeat each to advance. Earn stars for flawless victories (zero damage taken) and swift wins (round 4 or earlier). Crowns track total conquests.

### Controls
- **Mouse** — hover cards/buttons, click to select lane, click card then lane to play, click END TURN
- **Keyboard** — 1/2/3 select lane, Enter/Space end turn, M mute, R restart match, Escape cancel selection
- **Accessibility** — screen-reader announcements for phase changes, damage, draws, and results

## Run Instructions

```bash
# Serve the repo root (any static server)
npx serve .
# or
python3 -m http.server 8080
```

Open `http://localhost:8080/game/` in Chrome. The game boots at 1280x720 logical, scaled to fit your window.

URL parameters:
- `?seed=12345` — fixed RNG seed
- `?shot=table|title|win|loss` — render a single frame and freeze (for screenshots)

## Source Layout

```
game/
├─ index.html          # canvas + status region
├─ src/
├   ├─ main.js         # boot, rAF loop, scaling, shot mode
├   ├─ config.js        # constants: FIELD, SUITS, LANES, OPPONENTS, PALETTE, FONT
├   ├─ cards.js         # CARD_DEFS (18), buildDeck, makeCard
├   ├─ paint.js         # all drawing primitives (cards, lanterns, buttons, text)
├   ├─ screens.js       # title and end-screen renderers
├   ├─ render.js        # drawGame, hitTest, region mapping
├   ├─ world.js         # createGame, startMatch, playCard, endTurn, updateGame, lanePower, laneGuard
├   ├─ audio.js         # Web Audio synth: play/select/end/hit/win/lose/draw
├   ├─ input.js         # attachInput, mouse/keyboard, hitTest integration
├   ─ state.js         # (implicit) state shape documented in SPEC
```

All modules are ES6 with relative `.js` imports. No bundler required.

## License

MIT License — see LICENSE file.

---

*Built for make.fun — [best-card-game-20261218-0000](https://make.fun/bounty/best-card-game-20261218-0000)
