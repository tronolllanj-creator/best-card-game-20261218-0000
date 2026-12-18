export const CARD_DEFS = [
  // Ember suit (flame)
  {id:'e1', name:'Spark', suit:'ember', cost:1, power:2, ability:'none', text:'A tiny flare.'},
  {id:'e2', name:'Cinder', suit:'ember', cost:2, power:3, ability:'Guard', text:'Guards this lane.'},
  {id:'e3', name:'Blaze', suit:'ember', cost:3, power:5, ability:'Pierce', text:'Pierces guard.'},
  {id:'e4', name:'Inferno', suit:'ember', cost:4, power:7, ability:'Kindle', text:'Grants +1 energy next round.'},
  {id:'e5', name:'Solar Flare', suit:'ember', cost:5, power:9, ability:'Surge', text:'+2 power if another ember here.'},
  // Tide suit (drop)
  {id:'t1', name:'Droplet', suit:'tide', cost:1, power:1, ability:'Mend', text:'Heals owner 2.'},
  {id:'t2', name:'Ripple', suit:'tide', cost:2, power:3, ability:'Draw', text:'Draw 1 card.'},
  {id:'t3', name:'Wave', suit:'tide', cost:3, power:4, ability:'Guard', text:'Guards this lane.'},
  {id:'t4', name:'Torrent', suit:'tide', cost:4, power:6, ability:'Pierce', text:'Pierces guard.'},
  {id:'t5', name:'Tsunami', suit:'tide', cost:5, power:8, ability:'Surge', text:'+2 power if another tide here.'},
  // Grove suit (leaf)
  {id:'g1', name:'Sprout', suit:'grove', cost:1, power:1, ability:'Bloom', text:'+1 bonus energy.'},
  {id:'g2', name:'Vine', suit:'grove', cost:2, power:2, ability:'Mend', text:'Heals owner 2.'},
  {id:'g3', name:'Canopy', suit:'grove', cost:3, power:5, ability:'Guard', text:'Guards this lane.'},
  {id:'g4', name:'Ancient Oak', suit:'grove', cost:4, power:7, ability:'Pierce', text:'Pierces guard.'},
  {id:'g5', name:'Forest Heart', suit:'grove', cost:5, power:9, ability:'Surge', text:'+2 power if another grove here.'},
  // Star suit (diamond)
  {id:'s1', name:'Glimmer', suit:'star', cost:1, power:2, ability:'Draw', text:'Draw 1 card.'},
  {id:'s2', name:'Comet', suit:'star', cost:2, power:3, ability:'Kindle', text:'Grants +1 energy next round.'},
  {id:'s3', name:'Nova', suit:'star', cost:3, power:5, ability:'Bloom', text:'+1 bonus energy.'}
];

/**
 * Create a card instance from a definition.
 * @param {Object} def - Card definition from CARD_DEFS
 * @param {number|string} uid - Unique identifier for this instance
 * @returns {Object} Card instance
 */
export function makeCard(def, uid) {
  return {
    uid,
    id: def.id,
    name: def.name,
    suit: def.suit,
    cost: def.cost,
    power: def.power,
    ability: def.ability,
    text: def.text
  };
}

/**
 * Build a 24‑card deck biased by opponent tier.
 * @param {Function} rng - Seeded RNG returning [0,1)
 * @param {number} tier - Opponent deck tier (0,1,2...)
 * @returns {Array<Object>} Shuffled array of 24 card instances
 */
export function buildDeck(rng, tier = 0) {
  // Determine max cost allowed for this tier
  const maxCost = Math.min(5, 2 + tier * 2);
  const pool = CARD_DEFS.filter(d => d.cost <= maxCost);
  if (pool.length === 0) return [];

  const deck = [];
  for (let i = 0; i < 24; i++) {
    const idx = Math.floor(rng() * pool.length);
    const def = pool[idx];
    deck.push(makeCard(def, `${def.id}_${i}_${rng()}`));
  }

  // Fisher‑Yates shuffle using the same rng
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}
