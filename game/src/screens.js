import { FIELD, LANES, OPPONENTS, SUITS, PALETTE, FONT } from './config.js';
import { roundRect, drawSuitShape, drawLantern, wrapText, drawButton, drawCardBack, drawCard } from './paint.js';
import { CARD_DEFS, makeCard } from './cards.js';
import { lanePower, laneGuard } from './world.js';

export function drawTitle(ctx, state) {
  const { w, h } = FIELD;
  // Night gradient
  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, PALETTE.nightStart);
  grad.addColorStop(1, PALETTE.nightEnd);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);
  // Lanterns top
  for (let i = 0; i < 5; i++) {
    const x = 180 + i * 230;
    drawLantern(ctx, x, 60, 28, true);
  }
  // Title
  ctx.font = `bold 80px ${FONT.face}`;
  ctx.fillStyle = PALETTE.gold;
  ctx.textAlign = 'center';
  ctx.fillText('LANTERN COURT', w / 2, 112);
  // Subtitle
  ctx.font = `23px ${FONT.face}`;
  ctx.fillStyle = PALETTE.cream;
  ctx.fillText('A festival card duel in three lanes', w / 2, 150);
  // Fan of 5 cards
  const fanIndices = [2, 7, 12, 16, 4];
  const centres = [390, 515, 640, 765, 890];
  const angles = [-0.18, -0.09, 0, 0.09, 0.18];
  fanIndices.forEach((idx, i) => {
    const def = CARD_DEFS[idx];
    if (def) {
      const card = makeCard(def, `title-${idx}`);
      drawCard(ctx, card, centres[i] - 75, 345 - 105, 150, 210, { angle: angles[i] });
    }
  });
  // Left HOW TO PLAY panel
  const leftX = 30, leftY = 196, leftW = 262, leftH = 290;
  roundRect(ctx, leftX, leftY, leftW, leftH, 12);
  ctx.fillStyle = PALETTE.panel;
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelBorder;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = PALETTE.gold;
  ctx.font = `bold 21px ${FONT.face}`;
  ctx.textAlign = 'left';
  ctx.fillText('HOW TO PLAY', leftX + 16, leftY + 32);
  const bullets = [
    'Play cards into three lanes',
    'Win a lane by having highest power',
    'Best of three lanes wins the round',
    'First to 3 crowns wins the match',
    'Manage energy each round',
    'Use suit abilities to turn the tide'
  ];
  ctx.font = `16.5px ${FONT.face}`;
  ctx.fillStyle = PALETTE.text;
  let by = leftY + 64;
  bullets.forEach(b => {
    wrapText(ctx, '• ' + b, leftX + 16, by, leftW - 32, 24, 1);
    by += 24;
  });
  // Right LADDER panel
  const rightX = 988, rightY = 196, rightW = 262, rightH = 290;
  roundRect(ctx, rightX, rightY, rightW, rightH, 12);
  ctx.fillStyle = PALETTE.panel;
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelBorder;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = PALETTE.gold;
  ctx.font = `bold 21px ${FONT.face}`;
  ctx.textAlign = 'left';
  ctx.fillText('LADDER', rightX + 16, rightY + 32);
  ctx.font = `18px ${FONT.face}`;
  ctx.fillStyle = PALETTE.text;
  let oy = rightY + 64;
  OPPONENTS.forEach((opp, i) => {
    ctx.fillStyle = opp.color;
    ctx.fillText(`${i + 1}. ${opp.name} — ${opp.title}`, rightX + 16, oy);
    oy += 28;
  });
  // Suit legend
  ctx.font = `16px ${FONT.face}`;
  ctx.textAlign = 'left';
  let sx = 60;
  const sy = 512;
  Object.entries(SUITS).forEach(([key, suit]) => {
    drawSuitShape(ctx, suit, sx + 12, sy, 18, suit.color);
    ctx.fillStyle = suit.color;
    ctx.fillText(suit.name, sx + 36, sy + 6);
    sx += 180;
  });
  // PLAY button
  const playHit = drawButton(ctx, 490, 540, 300, 66, 'PLAY', { primary: true });
  state._hits.push({ kind: 'play', ...playHit });
  // Controls hint
  ctx.font = `15px ${FONT.face}`;
  ctx.fillStyle = PALETTE.textDim;
  ctx.textAlign = 'center';
  ctx.fillText('Click cards to select • Drag to lane • End Turn to resolve', w / 2, 642);
  // Mute hit top-right
  state._hits.push({ kind: 'mute', x: w - 56, y: 16, w: 40, h: 40 });
}

export function drawTable(ctx, state) {
  // Placeholder for table drawing - unchanged
  ctx.fillStyle = PALETTE.bg;
  ctx.fillRect(0, 0, FIELD.w, FIELD.h);
}

export function drawEnd(ctx, state) {
  const { w, h } = FIELD;
  const win = state.screen === 'win';
  // Background gradient
  const grad = ctx.createLinearGradient(0, 0, 0, h);
  if (win) {
    grad.addColorStop(0, PALETTE.tealDark);
    grad.addColorStop(1, PALETTE.plumEnd);
  } else {
    grad.addColorStop(0, PALETTE.deepPlum);
    grad.addColorStop(1, PALETTE.darkPlum);
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);
  // Title text
  ctx.textAlign = 'center';
  if (win) {
    ctx.font = `bold 82px ${FONT.face}`;
    ctx.fillStyle = PALETTE.dark;
    ctx.fillText('VICTORY', w / 2 + 3, 135);
    ctx.fillStyle = PALETTE.gold;
    ctx.fillText('VICTORY', w / 2, 132);
    ctx.font = `29px ${FONT.face}`;
    ctx.fillStyle = PALETTE.cream;
    ctx.fillText('Court Champion', w / 2, 178);
    // Three big stars
    for (let i = 0; i < 3; i++) {
      drawSuitShape(ctx, SUITS.star, w / 2 - 60 + i * 60, 232, 36, PALETTE.gold);
    }
  } else {
    ctx.font = `bold 64px ${FONT.face}`;
    ctx.fillStyle = PALETTE.cream;
    ctx.fillText('THE LANTERNS DIM', w / 2, 132);
    ctx.font = `italic 21px ${FONT.face}`;
    ctx.fillStyle = PALETTE.textDim;
    ctx.fillText(state.foe.quote, w / 2, 182);
    // Dim lantern centre
    drawLantern(ctx, w / 2, 232, 40, false);
  }
  // Stats panel
  const px = 430, py = 286, pw = 420, ph = 214;
  roundRect(ctx, px, py, pw, ph, 16);
  ctx.fillStyle = 'rgba(20,12,30,0.85)';
  ctx.fill();
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 3;
  ctx.stroke();
  const rows = [
    ['Rounds', state.round],
    ['Cards played', state.stats.played],
    ['Damage dealt', state.stats.damageDealt],
    ['Damage taken', state.stats.damageTaken],
    ['Lanes won', state.stats.lanesWon],
    ['Score', state.score],
    ['Crowns', state.crowns]
  ];
  ctx.font = `23px ${FONT.face}`;
  ctx.textAlign = 'left';
  rows.forEach(([label, val], i) => {
    const ry = py + 30 + i * 28;
    ctx.fillStyle = PALETTE.cream;
    ctx.fillText(label, px + 30, ry);
    ctx.textAlign = 'right';
    ctx.fillStyle = PALETTE.goldLight;
    ctx.fillText(String(val), px + pw - 30, ry);
    ctx.textAlign = 'left';
  });
  // Buttons
  if (win) {
    const nextHit = drawButton(ctx, 370, 536, 250, 62, 'NEXT COURT', { primary: true });
    state._hits.push({ kind: 'next', ...nextHit });
    const rematchHit = drawButton(ctx, 660, 536, 250, 62, 'REMATCH', { primary: true });
    state._hits.push({ kind: 'rematch', ...rematchHit });
  } else {
    const rematchHit = drawButton(ctx, 515, 536, 250, 62, 'REMATCH', { primary: true });
    state._hits.push({ kind: 'rematch', ...rematchHit });
  }
  // Mute hit
  state._hits.push({ kind: 'mute', x: w - 56, y: 16, w: 40, h: 40 });
}
