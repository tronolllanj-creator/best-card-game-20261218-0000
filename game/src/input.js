import { hitTest } from './render.js';
import { playCard, endTurn, startMatch } from './world.js';

export function attachInput(canvas, state, audio, hooks) {
  const { toLogical, announce } = hooks;

  function logicalFromEvent(e) {
    return toLogical(e);
  }

  function handleHover(x, y) {
    state._hits = [];
    hitTest(state, x, y);
    const cardHit = state._hits.find(h => h.kind === 'card');
    state.hoverCard = cardHit ? cardHit.index : null;
  }

  function handleClick(x, y) {
    state._hits = [];
    hitTest(state, x, y);
    const hits = state._hits;
    if (state.screen === 'title') {
      for (const h of hits) {
        if (h.kind === 'play') {
          audio.play('select');
          startMatch(state, 0);
          announce('Match started against first opponent');
          return;
        }
        if (h.kind === 'ladder') {
          audio.play('select');
          // ladder not implemented
          announce('Ladder view not available');
          return;
        }
        if (h.kind === 'legend') {
          audio.play('select');
          announce('Suit legend displayed');
          return;
        }
        if (h.kind === 'mute') {
          audio.toggle();
          announce(audio.muted ? 'Audio muted' : 'Audio unmuted');
          return;
        }
      }
    } else if (state.screen === 'table') {
      // card selection
      const cardHit = hits.find(h => h.kind === 'card');
      if (cardHit) {
        const idx = cardHit.index;
        if (state.selected === idx) {
          state.selected = null;
          audio.play('select');
          announce('Card deselected');
        } else {
          state.selected = idx;
          audio.play('select');
          announce(`Selected ${state.player.hand[idx]?.name || 'card'}`);
        }
        return;
      }
      // lane target
      const laneHit = hits.find(h => h.kind === 'lane');
      if (laneHit && state.selected !== null) {
        const laneIdx = laneHit.index;
        const card = state.player.hand[state.selected];
        if (card && card.cost <= state.player.energy) {
          playCard(state, state.selected, laneIdx);
          audio.play('play');
          announce(`Played ${card.name} to ${state.lanes[laneIdx].name}`);
          state.selected = null;
        } else {
          audio.play('hit');
          announce('Not enough energy');
        }
        return;
      }
      // end turn
      if (hits.some(h => h.kind === 'endturn')) {
        endTurn(state);
        audio.play('end');
        announce('Turn ended');
        return;
      }
      // mute
      if (hits.some(h => h.kind === 'mute')) {
        audio.toggle();
        announce(audio.muted ? 'Audio muted' : 'Audio unmuted');
        return;
      }
    } else if (state.screen === 'win' || state.screen === 'loss') {
      for (const h of hits) {
        if (h.kind === 'next') {
          audio.play('select');
          if (state.screen === 'win' && state.oppIndex < 4) {
            startMatch(state, state.oppIndex + 1);
            announce('Next opponent');
          } else {
            // restart from first
            startMatch(state, 0);
            announce('Restarted ladder');
          }
          return;
        }
        if (h.kind === 'rematch') {
          audio.play('select');
          startMatch(state, state.oppIndex);
          announce('Rematch');
          return;
        }
        if (h.kind === 'mute') {
          audio.toggle();
          announce(audio.muted ? 'Audio muted' : 'Audio unmuted');
          return;
        }
      }
    }
  }

  function onMouseMove(e) {
    const { x, y } = logicalFromEvent(e);
    handleHover(x, y);
  }

  function onClick(e) {
    const { x, y } = logicalFromEvent(e);
    handleClick(x, y);
  }

  function onKeyDown(e) {
    if (state.screen === 'title') {
      if (e.key === 'Enter' || e.key === ' ') {
        audio.play('select');
        startMatch(state, 0);
        announce('Match started');
      } else if (e.key === 'm' || e.key === 'M') {
        audio.toggle();
        announce(audio.muted ? 'Audio muted' : 'Audio unmuted');
      }
      return;
    }
    if (state.screen === 'table') {
      // number keys 1-7 select hand cards
      const num = parseInt(e.key, 10);
      if (num >= 1 && num <= 7) {
        const idx = num - 1;
        if (idx < state.player.hand.length) {
          if (state.selected === idx) {
            state.selected = null;
            audio.play('select');
            announce('Card deselected');
          } else {
            state.selected = idx;
            audio.play('select');
            announce(`Selected ${state.player.hand[idx].name}`);
          }
        }
        return;
      }
      // Q W E for lanes 0 1 2
      if (e.key === 'q' || e.key === 'Q') { tryPlayLane(0); return; }
      if (e.key === 'w' || e.key === 'W') { tryPlayLane(1); return; }
      if (e.key === 'e' || e.key === 'E') { tryPlayLane(2); return; }
      // Space / Enter end turn
      if (e.key === ' ' || e.key === 'Enter') {
        endTurn(state);
        audio.play('end');
        announce('Turn ended');
        return;
      }
      // M mute
      if (e.key === 'm' || e.key === 'M') {
        audio.toggle();
        announce(audio.muted ? 'Audio muted' : 'Audio unmuted');
        return;
      }
      // R restart current match
      if (e.key === 'r' || e.key === 'R') {
        startMatch(state, state.oppIndex);
        audio.play('select');
        announce('Match restarted');
        return;
      }
      // Esc deselect
      if (e.key === 'Escape') {
        state.selected = null;
        audio.play('select');
        announce('Selection cleared');
      }
      return;
    }
    if (state.screen === 'win' || state.screen === 'loss') {
      if (e.key === 'Enter' || e.key === ' ') {
        audio.play('select');
        if (state.screen === 'win' && state.oppIndex < 4) {
          startMatch(state, state.oppIndex + 1);
          announce('Next opponent');
        } else {
          startMatch(state, 0);
          announce('Restarted ladder');
        }
        return;
      }
      if (e.key === 'r' || e.key === 'R') {
        audio.play('select');
        startMatch(state, state.oppIndex);
        announce('Rematch');
        return;
      }
      if (e.key === 'm' || e.key === 'M') {
        audio.toggle();
        announce(audio.muted ? 'Audio muted' : 'Audio unmuted');
        return;
      }
      if (e.key === 'Escape') {
        // go to title? not required
      }
    }
  }

  function tryPlayLane(laneIdx) {
    if (state.selected === null) return;
    const card = state.player.hand[state.selected];
    if (!card) return;
    if (card.cost <= state.player.energy) {
      playCard(state, state.selected, laneIdx);
      audio.play('play');
      announce(`Played ${card.name} to ${state.lanes[laneIdx].name}`);
      state.selected = null;
    } else {
      audio.play('hit');
      announce('Not enough energy');
    }
  }

  canvas.addEventListener('mousemove', onMouseMove);
  canvas.addEventListener('click', onClick);
  window.addEventListener('keydown', onKeyDown);

  // return cleanup function
  return () => {
    canvas.removeEventListener('mousemove', onMouseMove);
    canvas.removeEventListener('click', onClick);
    window.removeEventListener('keydown', onKeyDown);
  };
}
