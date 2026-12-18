import { FIELD, SUITS, LANES, OPPONENTS, PALETTE, FONT } from './config.js';
import { roundRect, drawSuitShape, drawLantern, wrapText, drawButton, drawCardBack, drawCard } from './paint.js';
import { lanePower, laneGuard } from './world.js';

const CARD_W = 74, CARD_H = 104;
const HAND_CARD_W = 128, HAND_CARD_H = 180;
const LANE_W = 404, LANE_H = 318;
const LANE_XS = [24, 438, 852];
const LANE_Y = 106;
const TOP_BAR_H = 100;
const LOG_Y = 434, LOG_H = 22;
const BOTTOM_Y = 466;
const LEFT_PANEL_W = 212;
const HAND_X = 252, HAND_W = 720;
const RIGHT_PANEL_X = 988, RIGHT_PANEL_W = 268;
const DECK_BACK_W = 56, DECK_BACK_H = 80;
const END_TURN_W = 268, END_TURN_H = 64;
const MUTE_W = 68, MUTE_H = 26;
const FOE_BACK_W = 46, FOE_BACK_H = 64;
const ENERGY_R = 11;

function drawTitle(ctx) {
  ctx.fillStyle = PALETTE.bg;
  ctx.fillRect(0,0,FIELD.w,FIELD.h);
  ctx.fillStyle = PALETTE.gold;
  ctx.font = `${FONT.sizeHue} ${FONT.face}`;
  ctx.textAlign = 'center';
  ctx.fillText('Lantern Crowns', FIELD.w/2, FIELD.h/2 - 40);
  ctx.font = `${FONT.sizeText} ${FONT.face}`;
  ctx.fillStyle = PALETTE.cream;
  ctx.fillText('Click to begin', FIELD.w/2, FIELD.h/2 + 20);
}

function drawWinLoss(ctx, state, win) {
  ctx.fillStyle = PALETTE.bg;
  ctx.fillRect(0,0,FIELD.w,FIELD.h);
  ctx.fillStyle = win ? PALETTE.gold : PALETTE.danger;
  ctx.font = `${FONT.sizeHue} ${FONT.face}`;
  ctx.textAlign = 'center';
  ctx.fillText(win ? 'VICTORY' : 'DEFEAT', FIELD.w/2, FIELD.h/2 - 40);
  ctx.font = `${FONT.sizeText} ${FONT.face}`;
  ctx.fillStyle = PALETTE.cream;
  ctx.fillText(`Score: ${state.score}  Crowns: ${state.crowns}`, FIELD.w/2, FIELD.h/2 + 10);
  ctx.fillText('Click for next opponent', FIELD.w/2, FIELD.h/2 + 50);
}

export function drawGame(ctx, state) {
  ctx.save();
  ctx.fillStyle = PALETTE.bg;
  ctx.fillRect(0,0,FIELD.w,FIELD.h);

  if (state.screen === 'title') { drawTitle(ctx); ctx.restore(); return; }
  if (state.screen === 'win') { drawWinLoss(ctx, state, true); ctx.restore(); return; }
  if (state.screen === 'loss') { drawWinLoss(ctx, state, false); ctx.restore(); return; }

  // TOP BAR
  const topBarY = 10, topBarH = TOP_BAR_H - 10;
  // foe medallion
  const medCx = 58, medCy = 52, medR = 36;
  ctx.fillStyle = state.foe.color || PALETTE.foeDefault;
  ctx.beginPath(); ctx.arc(medCx, medCy, medR, 0, Math.PI*2); ctx.fill();
  ctx.strokeStyle = PALETTE.gold; ctx.lineWidth = 3; ctx.stroke();
  const initials = (state.foe.name || 'Maren').split(' ').map(w=>w[0]).join('').toUpperCase().slice(0,2);
  ctx.fillStyle = PALETTE.darkText;
  ctx.font = `bold 24px ${FONT.face}`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(initials, medCx, medCy);

  // foe name & title
  ctx.fillStyle = PALETTE.textBright;
  ctx.font = `bold 29px ${FONT.face}`;
  ctx.textAlign = 'left'; ctx.textBaseline = 'top';
  ctx.fillText(state.foe.name || 'Maren', 106, 42);
  ctx.font = `15px ${FONT.face}`;
  ctx.fillStyle = PALETTE.textDim;
  ctx.fillText(state.foe.title || '', 106, 68);

  // foe life
  ctx.fillStyle = PALETTE.heal;
  ctx.font = `bold 29px ${FONT.face}`;
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  const heart = '♥';
  ctx.fillText(heart, 300, 56);
  ctx.fillStyle = PALETTE.text;
  ctx.fillText(`${state.foe.life}/${state.foe.maxLife}`, 330, 56);

  // intent bubble
  const ibX = 452, ibY = 16, ibW = 300, ibH = 42;
  roundRect(ctx, ibX, ibY, ibW, ibH, 8);
  ctx.fillStyle = PALETTE.panel;
  ctx.fill();
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = PALETTE.text;
  ctx.font = `16px ${FONT.face}`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  wrapText(ctx, state.foe.intentText || '', ibX + ibW/2, ibY + ibH/2, ibW - 20, 20, 1);

  // foe backs
  const foeBackStartX = 772, foeBackY = 14;
  const foeDeckCount = state.foe.deck.length;
  const maxShown = 4;
  for (let i = 0; i < Math.min(foeDeckCount, maxShown); i++) {
    const bx = foeBackStartX + i * 18;
    drawCardBack(ctx, bx, foeBackY, FOE_BACK_W, FOE_BACK_H);
  }

  // right text block
  const rtX = 960, rtW = 208, rtRight = rtX + rtW;
  ctx.textAlign = 'right'; ctx.textBaseline = 'top';
  ctx.font = `19px ${FONT.face}`;
  ctx.fillStyle = PALETTE.cream;
  ctx.fillText(`Round ${state.round}`, rtRight, 30);
  ctx.fillText(`Score ${state.score}`, rtRight, 54);
  ctx.fillText(`Crowns ${state.crowns}`, rtRight, 78);

  // MUTE button
  drawButton(ctx, 1184, 10, MUTE_W, MUTE_H, 'MUTE', { primary: false, disabled: false, hover: false });

  // LANES
  for (let li = 0; li < 3; li++) {
    const lx = LANE_XS[li];
    const lane = LANES[li]; // from config
    const playerCards = state.lanes[li].player;
    const foeCards = state.lanes[li].foe;
    const isIntent = (state.foe.intentLane === li);

    // lane panel background
    roundRect(ctx, lx, LANE_Y, LANE_W, LANE_H, 8);
    ctx.fillStyle = PALETTE.panel;
    ctx.fill();
    ctx.strokeStyle = isIntent ? PALETTE.gold : PALETTE.panelBorder;
    ctx.lineWidth = isIntent ? 3 : 1;
    ctx.stroke();

    // intent tag
    if (isIntent) {
      ctx.fillStyle = PALETTE.gold;
      ctx.font = `bold 13px ${FONT.face}`;
      ctx.textAlign = 'right'; ctx.textBaseline = 'top';
      ctx.fillText('INTENT', lx + LANE_W - 8, LANE_Y + 8);
    }

    // lane name & sub
    ctx.fillStyle = PALETTE.textBright;
    ctx.font = `24px ${FONT.face}`;
    ctx.textAlign = 'left'; ctx.textBaseline = 'top';
    ctx.fillText(lane.name, lx + 12, LANE_Y + 26);
    ctx.font = `13px ${FONT.face}`;
    ctx.fillStyle = PALETTE.textDim;
    ctx.fillText(lane.sub, lx + 12, LANE_Y + 46);

    // foe cards row
    const foeCardsY = 160;
    const foeCardsCenterX = lx + LANE_W/2;
    const foeTotalW = foeCards.length * CARD_W + (foeCards.length-1)*8;
    let foeStartX = foeCardsCenterX - foeTotalW/2;
    foeCards.forEach((card, ci) => {
      const cx = foeStartX + ci * (CARD_W + 8);
      drawCard(ctx, card, cx, foeCardsY, CARD_W, CARD_H, { dim: false, hover: false, selected: false });
    });

    // totals band
    const bandY = 272, bandH = 28;
    roundRect(ctx, lx + 4, bandY, LANE_W - 8, bandH, 4);
    ctx.fillStyle = PALETTE.panelBorder;
    ctx.fill();
    const foePower = lanePower(foeCards);
    const playerPower = lanePower(playerCards);
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const midX = lx + LANE_W/2;
    // FOE label
    ctx.font = `11px ${FONT.face}`;
    ctx.fillStyle = PALETTE.textDim;
    ctx.fillText('FOE', midX - 80, bandY + 8);
    ctx.font = `bold 36px ${FONT.face}`;
    ctx.fillStyle = PALETTE.danger;
    ctx.fillText(String(foePower), midX - 80, bandY + bandH/2 + 2);
    // divider
    ctx.fillStyle = PALETTE.textDim;
    ctx.font = `24px ${FONT.face}`;
    ctx.fillText('—', midX, bandY + bandH/2);
    // YOU label
    ctx.font = `11px ${FONT.face}`;
    ctx.fillStyle = PALETTE.textDim;
    ctx.fillText('YOU', midX + 80, bandY + 8);
    ctx.font = `bold 36px ${FONT.face}`;
    ctx.fillStyle = PALETTE.heal;
    ctx.fillText(String(playerPower), midX + 80, bandY + bandH/2 + 2);

    // player cards row
    const playerCardsY = 304;
    const playerCardsCenterX = lx + LANE_W/2;
    const playerTotalW = playerCards.length * CARD_W + (playerCards.length-1)*8;
    let playerStartX = playerCardsCenterX - playerTotalW/2;
    playerCards.forEach((card, ci) => {
      const cx = playerStartX + ci * (CARD_W + 8);
      const selected = (state.selected && state.selected.lane === li && state.selected.index === ci);
      const hover = (state.hoverCard && state.hoverCard.lane === li && state.hoverCard.index === ci && state.hoverCard.side === 'player');
      drawCard(ctx, card, cx, playerCardsY, CARD_W, CARD_H, { selected, hover, dim: false });
    });
  }

  // LOG
  ctx.fillStyle = PALETTE.textDim;
  ctx.font = `15px ${FONT.face}`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(state.message || '', FIELD.w/2, LOG_Y + LOG_H/2);

  // BOTTOM AREA
  // left panel
  const leftX = 24, leftY = BOTTOM_Y, leftW = LEFT_PANEL_W;
  roundRect(ctx, leftX, leftY, leftW, FIELD.h - leftY - 8, 8);
  ctx.fillStyle = PALETTE.panel;
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelBorder; ctx.lineWidth = 1; ctx.stroke();

  let ly = leftY + 16;
  ctx.fillStyle = PALETTE.textBright;
  ctx.font = `bold 16px ${FONT.face}`;
  ctx.textAlign = 'left'; ctx.textBaseline = 'top';
  ctx.fillText('YOU', leftX + 12, ly);
  ly += 24;
  // player life
  ctx.fillStyle = PALETTE.heal;
  ctx.font = `bold 34px ${FONT.face}`;
  ctx.fillText('♥', leftX + 12, ly);
  ctx.fillStyle = PALETTE.text;
  ctx.fillText(`${state.player.life}/${state.player.maxLife}`, leftX + 40, ly + 2);
  ly += 44;
  // energy lanterns
  const energyPerLantern = 22;
  for (let i = 0; i < state.player.maxEnergy; i++) {
    const lx = leftX + 12 + i * energyPerLantern;
    drawLantern(ctx, lx, ly + ENERGY_R, ENERGY_R, i < state.player.energy);
  }
  ctx.fillStyle = PALETTE.text;
  ctx.font = `16px ${FONT.face}`;
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillText(`Energy ${state.player.energy}/${state.player.maxEnergy}`, leftX + 12 + state.player.maxEnergy * energyPerLantern + 8, ly + ENERGY_R);
  ly += 36;
  // deck/discard counts
  ctx.font = `15px ${FONT.face}`;
  ctx.fillStyle = PALETTE.textDim;
  ctx.fillText(`Deck ${state.player.deck.length}`, leftX + 12, ly);
  ly += 20;
  ctx.fillText(`Discard ${state.player.discard.length}`, leftX + 12, ly);

  // HAND
  const handY = 500;
  const handCards = state.player.hand;
  const handCount = handCards.length;
  const totalHandW = handCount * HAND_CARD_W + (handCount-1)*12;
  const handStartX = HAND_X + (HAND_W - totalHandW)/2;
  handCards.forEach((card, i) => {
    const cx = handStartX + i * (HAND_CARD_W + 12);
    const selected = (state.selected && state.selected.side === 'hand' && state.selected.index === i);
    const hover = (state.hoverCard && state.hoverCard.side === 'hand' && state.hoverCard.index === i);
    const cy = selected ? 478 : handY;
    drawCard(ctx, card, cx, cy, HAND_CARD_W, HAND_CARD_H, { selected, hover, dim: false });
  });

  // RIGHT PANEL
  const rpX = RIGHT_PANEL_X, rpY = BOTTOM_Y;
  roundRect(ctx, rpX, rpY, RIGHT_PANEL_W, FIELD.h - rpY - 8, 8);
  ctx.fillStyle = PALETTE.panel;
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelBorder; ctx.lineWidth = 1; ctx.stroke();

  // deck back
  drawCardBack(ctx, rpX + 12, 486, DECK_BACK_W, DECK_BACK_H);
  ctx.fillStyle = PALETTE.text;
  ctx.font = `15px ${FONT.face}`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'top';
  ctx.fillText(String(state.player.deck.length), rpX + 12 + DECK_BACK_W/2, 486 + DECK_BACK_H + 4);

  // discard count
  ctx.textAlign = 'left'; ctx.textBaseline = 'top';
  ctx.fillText(`Discard: ${state.player.discard.length}`, rpX + 12, 486 + DECK_BACK_H + 28);

  // END TURN button
  const endTurnX = rpX + 12, endTurnY = 592;
  const canEnd = state.phase === 'player' && !state.banner;
  drawButton(ctx, endTurnX, endTurnY, END_TURN_W, END_TURN_H, 'END TURN', { primary: true, disabled: !canEnd, hover: false });

  // hint
  ctx.fillStyle = PALETTE.textDim;
  ctx.font = `13px ${FONT.face}`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'top';
  ctx.fillText('Drag cards to lanes. Click END TURN when done.', rpX + RIGHT_PANEL_W/2, 676);

  // BANNER
  if (state.banner) {
    ctx.fillStyle = PALETTE.panel;
    roundRect(ctx, FIELD.w/2 - 200, FIELD.h/2 - 60, 400, 120, 12);
    ctx.fill();
    ctx.strokeStyle = PALETTE.gold; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = PALETTE.textBright;
    ctx.font = `bold 24px ${FONT.face}`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(state.banner, FIELD.w/2, FIELD.h/2);
  }

  // FLOATERS
  state.floaters.forEach(f => {
    const alpha = Math.min(1, f.life / f.t);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = f.color;
    ctx.font = `bold 22px ${FONT.face}`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(f.text, f.x, f.y);
    ctx.globalAlpha = 1;
  });

  // PARTICLES
  state.particles.forEach(p => {
    const alpha = Math.min(1, p.life / p.t);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI*2);
    ctx.fill();
    ctx.globalAlpha = 1;
  });

  ctx.restore();
}

export function hitTest(x, y, state) {
  if (state.screen !== 'table') return null;
  // MUTE
  if (x >= 1184 && x <= 1184+MUTE_W && y >= 10 && y <= 10+MUTE_H) return { kind: 'mute' };
  // LANES
  for (let li = 0; li < 3; li++) {
    const lx = LANE_XS[li];
    if (x >= lx && x <= lx+LANE_W && y >= LANE_Y && y <= LANE_Y+LANE_H) {
      return { kind: 'lane', index: li };
    }
  }
  // HAND CARDS
  const handCards = state.player.hand;
  const handCount = handCards.length;
  const totalHandW = handCount * HAND_CARD_W + (handCount-1)*12;
  const handStartX = HAND_X + (HAND_W - totalHandW)/2;
  handCards.forEach((card, i) => {
    const cx = handStartX + i * (HAND_CARD_W + 12);
    const cy = 500;
    if (x >= cx && x <= cx+HAND_CARD_W && y >= cy && y <= cy+HAND_CARD_H) {
      return { kind: 'card', side: 'hand', index: i };
    }
  });
  // PLAYER CARDS IN LANES
  for (let li = 0; li < 3; li++) {
    const lx = LANE_XS[li];
    const playerCards = state.lanes[li].player;
    const playerCardsCenterX = lx + LANE_W/2;
    const playerTotalW = playerCards.length * CARD_W + (playerCards.length-1)*8;
    let playerStartX = playerCardsCenterX - playerTotalW/2;
    playerCards.forEach((card, ci) => {
      const cx = playerStartX + ci * (CARD_W + 8);
      const cy = 304;
      if (x >= cx && x <= cx+CARD_W && y >= cy && y <= cy+CARD_H) {
        return { kind: 'card', side: 'player', lane: li, index: ci };
      }
    });
  }
  // END TURN
  const endTurnX = RIGHT_PANEL_X + 12, endTurnY = 592;
  if (x >= endTurnX && x <= endTurnX+END_TURN_W && y >= endTurnY && y <= endTurnY+END_TURN_H) {
    return { kind: 'endturn' };
  }
  // DECK BACK (play from deck? not used)
  if (x >= RIGHT_PANEL_X+12 && x <= RIGHT_PANEL_X+12+DECK_BACK_W && y >= 486 && y <= 486+DECK_BACK_H) {
    return { kind: 'play' };
  }
  return null;
}
