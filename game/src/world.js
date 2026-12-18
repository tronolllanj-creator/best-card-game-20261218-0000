import { FIELD, LANES, OPPONENTS, PALETTE } from './config.js';
import { CARD_DEFS, buildDeck, makeCard } from './cards.js';

// Seeded RNG (mulberry32)
function createRNG(seed) {
  let t = seed >>> 0;
  return function() {
    t += 0x6D2B79F5;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffle(arr, rng) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function drawCards(entity, n, state) {
  for (let i = 0; i < n && entity.hand.length < 7; i++) {
    if (entity.deck.length === 0) {
      if (entity.discard.length === 0) break;
      entity.deck = shuffle(entity.discard, state.rng);
      entity.discard = [];
    }
    if (entity.deck.length) entity.hand.push(entity.deck.pop());
  }
}

function lanePower(cards) {
  let total = 0;
  const suitCount = {};
  for (const c of cards) {
    total += c.power;
    suitCount[c.suit] = (suitCount[c.suit] || 0) + 1;
  }
  for (const cnt of Object.values(suitCount)) {
    if (cnt > 1) total += 2 * (cnt - 1);
  }
  return total;
}

function laneGuard(cards) {
  let g = 0;
  for (const c of cards) if (c.ability === 'Guard') g += 2;
  return g;
}

function hasPierce(cards) {
  for (const c of cards) if (c.ability === 'Pierce') return true;
  return false;
}

function applyAbility(card, owner, state, laneIdx) {
  switch (card.ability) {
    case 'Mend':
      owner.life = Math.min(owner.maxLife, owner.life + 2);
      state.floaters.push({x:0,y:0,text:'+2',color:PALETTE.heal,t:0,life:1});
      break;
    case 'Draw':
      drawCards(owner, 1, state);
      break;
    case 'Bloom':
      state.bonusEnergy++;
      break;
    case 'Surge':
      const lane = state.lanes[laneIdx];
      const friendly = owner === state.player ? lane.player : lane.foe;
      if (friendly.length > 0) card.power += 2;
      break;
    case 'Kindle':
      // placeholder for future use
      break;
  }
}

export function createGame(seed) {
  const rng = createRNG(seed);
  return {
    screen: 'title',
    time: 0,
    seed,
    rng,
    round: 0,
    phase: 'player',
    phaseT: 0,
    oppIndex: 0,
    crowns: 0,
    score: 0,
    selected: null,
    hoverCard: null,
    banner: '',
    bannerT: 0,
    message: '',
    log: [],
    floaters: [],
    particles: [],
    lanes: LANES.map(l => ({name:l.name, sub:l.sub, color:l.color, player:[], foe:[]})),
    player: {name:'You', life:20, maxLife:20, energy:0, maxEnergy:6, hand:[], deck:[], discard:[]},
    foe: {name:'', title:'', life:0, maxLife:0, energy:0, maxEnergy:6, hand:[], deck:[], discard:[], intentLane:-1, intentText:'', color:PALETTE.foe, quote:''},
    stats: {played:0, damageDealt:0, damageTaken:0, lanesWon:0, rounds:0},
    stars: 0,
    bonusEnergy: 0,
    _hits: []
  };
}

export function startMatch(state, oppIndex) {
  const opp = OPPONENTS[oppIndex];
  state.screen = 'table';
  state.round = 1;
  state.phase = 'player';
  state.phaseT = 0;
  state.oppIndex = oppIndex;
  state.crowns = 0;
  state.score = 0;
  state.selected = null;
  state.hoverCard = null;
  state.banner = '';
  state.bannerT = 0;
  state.message = '';
  state.log = [];
  state.floaters = [];
  state.particles = [];
  state.lanes = LANES.map(l => ({name:l.name, sub:l.sub, color:l.color, player:[], foe:[]}));
  // player
  state.player.life = (oppIndex >= 3) ? 22 : 20;
  state.player.maxLife = state.player.life;
  state.player.energy = Math.min(2 + state.round, 6);
  state.player.maxEnergy = 6;
  state.player.hand = [];
  state.player.deck = buildDeck(state.rng, 1);
  state.player.discard = [];
  // foe
  state.foe.name = opp.name;
  state.foe.title = opp.title;
  state.foe.life = opp.life;
  state.foe.maxLife = opp.life;
  state.foe.energy = Math.min(2 + state.round, 6);
  state.foe.maxEnergy = 6;
  state.foe.hand = [];
  state.foe.deck = buildDeck(state.rng, opp.deckTier);
  state.foe.discard = [];
  state.foe.intentLane = -1;
  state.foe.intentText = '';
  state.foe.color = opp.color;
  state.foe.quote = opp.quote;
  // stats
  state.stats = {played:0, damageDealt:0, damageTaken:0, lanesWon:0, rounds:0};
  state.stars = 0;
  state.bonusEnergy = 0;
  // initial draw
  drawCards(state.player, 5, state);
  drawCards(state.foe, 5, state);
  // set first intent
  setFoeIntent(state);
}

function setFoeIntent(state) {
  // simple heuristic: pick lane where foe is losing most
  let bestLane = 0;
  let bestDiff = -Infinity;
  for (let i = 0; i < 3; i++) {
    const p = lanePower(state.lanes[i].player);
    const f = lanePower(state.lanes[i].foe);
    const diff = p - f;
    if (diff > bestDiff) { bestDiff = diff; bestLane = i; }
  }
  // skill influences randomness
  if (state.foe.skill !== undefined && state.rng() < state.foe.skill) {
    // strong: contest losing lane
    state.foe.intentLane = bestLane;
  } else {
    // weak: random
    state.foe.intentLane = Math.floor(state.rng() * 3);
  }
  state.foe.intentText = `Targeting ${state.lanes[state.foe.intentLane].name}`;
}

export function playCard(state, handIndex, laneIndex) {
  if (state.phase !== 'player') return;
  const card = state.player.hand[handIndex];
  if (!card) return;
  if (card.cost > state.player.energy) return;
  // pay cost
  state.player.energy -= card.cost;
  // remove from hand
  state.player.hand.splice(handIndex, 1);
  // add to lane
  const lane = state.lanes[laneIndex];
  lane.player.push(card);
  // ability
  applyAbility(card, state.player, state, laneIndex);
  // stats
  state.stats.played++;
  // visual feedback
  state.floaters.push({x:0,y:0,text:`-${card.cost}`,color:PALETTE.cost,t:0,life:0.8});
  state.selected = null;
}

export function endTurn(state) {
  if (state.phase !== 'player') return;
  state.phase = 'ai';
  state.phaseT = 0;
  state.aiTimer = 0;
  state.aiDone = false;
}

export function updateGame(state, dt) {
  state.time += dt;
  // update floaters/particles lifetimes
  for (const f of state.floaters) { f.t += dt; }
  state.floaters = state.floaters.filter(f => f.t < f.life);
  for (const p of state.particles) { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; }
  state.particles = state.particles.filter(p => p.t < p.life);
  if (state.bannerT > 0) state.bannerT -= dt;

  if (state.phase === 'ai') {
    state.phaseT += dt;
    if (!state.aiDone && state.phaseT >= 0.55) {
      state.phaseT = 0;
      // foe plays one card if possible
      const affordable = state.foe.hand.filter(c => c.cost <= state.foe.energy);
      if (affordable.length === 0) {
        state.aiDone = true;
      } else {
        // choose card: highest power affordable
        let chosen = affordable[0];
        for (const c of affordable) if (c.power > chosen.power) chosen = c;
        // choose lane: prefer intentLane, else random
        let laneIdx = state.foe.intentLane;
        if (laneIdx < 0 || laneIdx > 2) laneIdx = Math.floor(state.rng() * 3);
        // play
        state.foe.energy -= chosen.cost;
        state.foe.hand.splice(state.foe.hand.indexOf(chosen), 1);
        const lane = state.lanes[laneIdx];
        lane.foe.push(chosen);
        applyAbility(chosen, state.foe, state, laneIdx);
        state.floaters.push({x:0,y:0,text:`-${chosen.cost}`,color:PALETTE.cost,t:0,life:0.8});
        // after playing, maybe update intent for next card
        setFoeIntent(state);
      }
    }
    if (state.aiDone) {
      // resolve lanes
      resolveLanes(state);
    }
  }
}

function resolveLanes(state) {
  for (let i = 0; i < 3; i++) {
    const lane = state.lanes[i];
    const pPower = lanePower(lane.player);
    const fPower = lanePower(lane.foe);
    let winner = null; // 'player' or 'foe'
    let diff = 0;
    if (pPower > fPower) { winner = 'player'; diff = pPower - fPower; }
    else if (fPower > pPower) { winner = 'foe'; diff = fPower - pPower; }
    else continue; // tie no damage
    const pierce = winner === 'player' ? hasPierce(lane.player) : hasPierce(lane.foe);
    const guard = winner === 'player' ? laneGuard(lane.foe) : laneGuard(lane.player);
    let dmg = diff + (pierce ? 2 : 0) - guard;
    if (dmg < 0) dmg = 0;
    if (winner === 'player') {
      state.foe.life -= dmg;
      state.stats.damageDealt += dmg;
      state.foe.life = Math.max(0, state.foe.life);
      state.floaters.push({x:0,y:0,text:`-${dmg}`,color:PALETTE.dmg,t:0,life:1});
    } else {
      state.player.life -= dmg;
      state.stats.damageTaken += dmg;
      state.player.life = Math.max(0, state.player.life);
      state.floaters.push({x:0,y:0,text:`-${dmg}`,color:PALETTE.dmg,t:0,life:1});
    }
    // move cards to discard
    for (const c of lane.player) state.player.discard.push(c);
    for (const c of lane.foe) state.foe.discard.push(c);
    lane.player = [];
    lane.foe = [];
  }
  state.stats.rounds++;
  state.round++;
  // check win/loss
  if (state.player.life <= 0 || state.foe.life <= 0 || state.round > 8) {
    const playerWins = state.foe.life <= 0 || (state.round > 8 && state.player.life > state.foe.life);
    state.screen = playerWins ? 'win' : 'loss';
    state.phase = 'over';
    if (playerWins) {
      state.crowns++;
      state.score += 100 + state.player.life * 10;
      state.stars = Math.min(3, Math.floor(state.player.life / 5));
    }
    return;
  }
  // next round prep
  const refill = Math.min(2 + state.round, 6);
  state.player.energy = Math.min(state.player.maxEnergy, state.player.energy + refill + state.bonusEnergy);
  state.foe.energy = Math.min(state.foe.maxEnergy, state.foe.energy + refill);
  state.bonusEnergy = 0;
  drawCards(state.player, 2, state);
  drawCards(state.foe, 2, state);
  state.phase = 'player';
  state.phaseT = 0;
  state.selected = null;
  setFoeIntent(state);
}

export function stageShot(state, name) {
  if (name === 'table') {
    state.screen = 'table';
    state.round = 3;
    state.phase = 'player';
    state.player.life = 14;
    state.player.maxLife = 20;
    state.player.energy = 4;
    state.player.maxEnergy = 5;
    state.foe.life = 11;
    state.foe.maxLife = 18;
    state.foe.energy = 3;
    state.foe.maxEnergy = 5;
    // fill lanes with 1-2 cards each side
    const sampleDefs = [2,7,12,16,4,9,14,17].map(i => CARD_DEFS[i]);
    for (let i = 0; i < 3; i++) {
      const lane = state.lanes[i];
      lane.player = [];
      lane.foe = [];
      const pc = 1 + Math.floor(state.rng() * 2);
      const fc = 1 + Math.floor(state.rng() * 2);
      for (let j = 0; j < pc; j++) {
        const def = sampleDefs[Math.floor(state.rng() * sampleDefs.length)];
        lane.player.push(makeCard(def, state.rng()));
      }
      for (let j = 0; j < fc; j++) {
        const def = sampleDefs[Math.floor(state.rng() * sampleDefs.length)];
        lane.foe.push(makeCard(def, state.rng()));
      }
    }
    // player hand 5 cards
    state.player.hand = [];
    for (let k = 0; k < 5; k++) {
      const def = sampleDefs[Math.floor(state.rng() * sampleDefs.length)];
      state.player.hand.push(makeCard(def, state.rng()));
    }
    state.selected = 1;
    // foe hand 4 cards (backs)
    state.foe.hand = [];
    for (let k = 0; k < 4; k++) state.foe.hand.push({uid:'back'});
    state.foe.name = 'Maren';
    state.foe.title = 'Tide Warden';
    state.foe.color = '#6bdfff';
    state.foe.quote = 'Water finds every crack.';
    state.player.deck = buildDeck(state.rng, 1).slice(0, 13);
    state.player.discard = buildDeck(state.rng, 1).slice(0, 4);
    state.foe.deck = buildDeck(state.rng, 1).slice(0, 11);
    state.log = ['Maren leans toward Market Row - contest it or concede it cheaply.'];
    state.foe.intentLane = 1;
    state.foe.intentText = 'Targeting Market Row';
    state.banner = 'Round 3';
    state.bannerT = 2;
    state.floaters = [{x:300,y:300,text:'+2',color:PALETTE.heal,t:0,life:1.5}];
    state.particles = [{x:640,y:360,vx:0,vy:-50,t:0,life:1,color:PALETTE.gold,size:4}];
    state.score = 1240;
    state.crowns = 1;
    state.stats = {played:7, damageDealt:18, damageTaken:12, lanesWon:2, rounds:3};
  } else if (name === 'title') {
    state.screen = 'title';
    state.time = 0;
  } else if (name === 'win') {
    state.screen = 'win';
    state.player.life = 14;
    state.foe.life = 0;
    state.crowns = 2;
    state.score = 2450;
    state.stars = 3;
    state.stats = {played:12, damageDealt:45, damageTaken:18, lanesWon:5, rounds:6};
  } else if (name === 'loss') {
    state.screen = 'loss';
    state.player.life = 0;
    state.foe.life = 10;
    state.crowns = 0;
    state.score = 0;
    state.stars = 0;
    state.stats = {played:8, damageDealt:22, damageTaken:30, lanesWon:1, rounds:5};
  }
}

export { lanePower, laneGuard };
