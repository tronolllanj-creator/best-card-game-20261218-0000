import { PALETTE, SUITS, FONT } from './config.js';

// ---------- roundRect ----------
export function roundRect(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

// ---------- drawSuitShape ----------
export function drawSuitShape(ctx, suit, x, y, size, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = color;
  const s = size;
  switch (suit) {
    case 'ember': // flame: teardrop with inner notch
      ctx.beginPath();
      ctx.moveTo(0, s * 0.6);
      ctx.bezierCurveTo(-s * 0.5, s * 0.2, -s * 0.3, -s * 0.6, 0, -s * 0.8);
      ctx.bezierCurveTo(s * 0.3, -s * 0.6, s * 0.5, s * 0.2, 0, s * 0.6);
      // inner notch
      ctx.moveTo(0, -s * 0.4);
      ctx.bezierCurveTo(-s * 0.15, -s * 0.5, s * 0.15, -s * 0.5, 0, -s * 0.4);
      ctx.fill();
      break;
    case 'tide': // round droplet
      ctx.beginPath();
      ctx.moveTo(0, -s * 0.7);
      ctx.bezierCurveTo(s * 0.6, -s * 0.7, s * 0.6, s * 0.3, 0, s * 0.7);
      ctx.bezierCurveTo(-s * 0.6, s * 0.3, -s * 0.6, -s * 0.7, 0, -s * 0.7);
      ctx.fill();
      break;
    case 'grove': // leaf: pointed oval rotated 45deg with stem
      ctx.rotate(Math.PI / 4);
      ctx.beginPath();
      ctx.moveTo(0, -s * 0.8);
      ctx.bezierCurveTo(s * 0.4, -s * 0.4, s * 0.4, s * 0.4, 0, s * 0.8);
      ctx.bezierCurveTo(-s * 0.4, s * 0.4, -s * 0.4, -s * 0.4, 0, -s * 0.8);
      ctx.fill();
      // stem
      ctx.strokeStyle = color;
      ctx.lineWidth = Math.max(1, s * 0.1);
      ctx.beginPath();
      ctx.moveTo(0, s * 0.8);
      ctx.lineTo(0, s * 1.3);
      ctx.stroke();
      break;
    case 'star': // 4-point diamond sparkle
      ctx.beginPath();
      for (let i = 0; i < 4; i++) {
        const angle = (i * Math.PI / 2) - Math.PI / 4;
        const outer = s;
        const inner = s * 0.4;
        const ox = Math.cos(angle) * outer;
        const oy = Math.sin(angle) * outer;
        const ix = Math.cos(angle + Math.PI / 4) * inner;
        const iy = Math.sin(angle + Math.PI / 4) * inner;
        if (i === 0) ctx.moveTo(ox, oy);
        else ctx.lineTo(ox, oy);
        ctx.lineTo(ix, iy);
      }
      ctx.closePath();
      ctx.fill();
      break;
  }
  ctx.restore();
}

// ---------- drawLantern ----------
export function drawLantern(ctx, x, y, r, lit) {
  ctx.save();
  ctx.translate(x, y);
  if (lit) {
    // glow
    const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, r * 1.2);
    grad.addColorStop(0, 'rgba(255, 180, 40, 0.9)');
    grad.addColorStop(0.5, 'rgba(255, 140, 20, 0.5)');
    grad.addColorStop(1, 'rgba(255, 100, 0, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(0, 0, r * 1.2, 0, Math.PI * 2);
    ctx.fill();
    // orb
    const orbGrad = ctx.createRadialGradient(-r * 0.2, -r * 0.2, 0, 0, 0, r);
    orbGrad.addColorStop(0, '#fff8c0');
    orbGrad.addColorStop(0.5, '#ffb400');
    orbGrad.addColorStop(1, '#cc7700');
    ctx.fillStyle = orbGrad;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();
    // cap
    ctx.strokeStyle = '#b8860b';
    ctx.lineWidth = Math.max(1, r * 0.15);
    ctx.beginPath();
    ctx.moveTo(-r * 0.6, -r);
    ctx.lineTo(r * 0.6, -r);
    ctx.stroke();
    // base
    ctx.beginPath();
    ctx.moveTo(-r * 0.5, r);
    ctx.lineTo(r * 0.5, r);
    ctx.stroke();
  } else {
    // dim outline
    ctx.strokeStyle = 'rgba(184, 134, 11, 0.5)';
    ctx.lineWidth = Math.max(1, r * 0.1);
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.stroke();
    // cap/base dim
    ctx.beginPath();
    ctx.moveTo(-r * 0.6, -r);
    ctx.lineTo(r * 0.6, -r);
    ctx.moveTo(-r * 0.5, r);
    ctx.lineTo(r * 0.5, r);
    ctx.stroke();
  }
  ctx.restore();
}

// ---------- wrapText ----------
export function wrapText(ctx, text, x, y, maxWidth, lineHeight, maxLines = 3) {
  const words = text.split(' ');
  let line = '';
  const lines = [];
  for (let i = 0; i < words.length; i++) {
    const testLine = line + words[i] + ' ';
    const metrics = ctx.measureText(testLine);
    if (metrics.width > maxWidth && i > 0) {
      lines.push(line.trim());
      line = words[i] + ' ';
      if (lines.length >= maxLines) break;
    } else {
      line = testLine;
    }
  }
  if (lines.length < maxLines) lines.push(line.trim());
  // draw
  lines.forEach((l, i) => {
    ctx.fillText(l, x, y + i * lineHeight);
  });
  return lines;
}

// ---------- drawButton ----------
export function drawButton(ctx, x, y, w, h, label, opts = {}) {
  const { primary = true, disabled = false, hover = false } = opts;
  const radius = h * 0.3;
  ctx.save();
  roundRect(ctx, x, y, w, h, radius);
  if (disabled) {
    ctx.fillStyle = PALETTE.grey || '#888';
    ctx.fill();
    ctx.fillStyle = PALETTE.cream || '#fff8e7';
  } else if (primary) {
    const grad = ctx.createLinearGradient(x, y, x, y + h);
    grad.addColorStop(0, PALETTE.goldLight || '#ffd700');
    grad.addColorStop(1, PALETTE.goldDark || '#b8860b');
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.fillStyle = PALETTE.darkText || '#1a1a1a';
  } else {
    const grad = ctx.createLinearGradient(x, y, x, y + h);
    grad.addColorStop(0, PALETTE.tealLight || '#009688');
    grad.addColorStop(1, PALETTE.tealDark || '#00695c');
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.fillStyle = PALETTE.cream || '#fff8e7';
  }
  if (hover && !disabled) {
    ctx.strokeStyle = 'rgba(255,255,255,0.5)';
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  ctx.font = `bold ${FONT.sizeLarge}px ${FONT.face}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, x + w / 2, y + h / 2);
  ctx.restore();
}

// ---------- drawCardBack ----------
export function drawCardBack(ctx, x, y, w, h) {
  const radius = w * 0.07;
  ctx.save();
  // shadow
  ctx.shadowColor = 'rgba(0,0,0,0.3)';
  ctx.shadowBlur = 8;
  ctx.shadowOffsetX = 3;
  ctx.shadowOffsetY = 3;
  roundRect(ctx, x, y, w, h, radius);
  ctx.fillStyle = PALETTE.deepPlum || '#2a0a3a';
  ctx.fill();
  ctx.shadowColor = 'transparent';
  // gold border
  ctx.strokeStyle = PALETTE.gold || '#ffd700';
  ctx.lineWidth = w * 0.015;
  roundRect(ctx, x, y, w, h, radius);
  ctx.stroke();
  // diamond pattern
  ctx.save();
  ctx.translate(x + w / 2, y + h / 2);
  ctx.rotate(Math.PI / 4);
  const diamondSize = w * 0.12;
  ctx.fillStyle = 'rgba(255,215,0,0.08)';
  for (let i = -3; i <= 3; i++) {
    for (let j = -3; j <= 3; j++) {
      const dx = i * diamondSize * 1.5;
      const dy = j * diamondSize * 1.5;
      ctx.beginPath();
      ctx.moveTo(dx, dy - diamondSize);
      ctx.lineTo(dx + diamondSize, dy);
      ctx.lineTo(dx, dy + diamondSize);
      ctx.lineTo(dx - diamondSize, dy);
      ctx.closePath();
      ctx.fill();
    }
  }
  ctx.restore();
  // big glowing lantern centre
  drawLantern(ctx, x + w / 2, y + h / 2, w * 0.18, true);
  // LC monogram
  ctx.font = `bold ${FONT.sizeSmall}px ${FONT.face}`;
  ctx.fillStyle = 'rgba(255,215,0,0.7)';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('LC', x + w / 2, y + h * 0.78);
  ctx.restore();
}

// ---------- drawCard ----------
export function drawCard(ctx, card, x, y, w, h, opts = {}) {
  const { selected = false, dim = false, hover = false, angle = 0, alpha = 1 } = opts;
  const scale = w / 140; // base reference width
  const radius = w * 0.07;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(x + w / 2, y + h / 2);
  if (angle) ctx.rotate(angle);
  ctx.translate(-w / 2, -h / 2);

  // soft shadow (only if not selected lift)
  if (!selected) {
    ctx.shadowColor = 'rgba(0,0,0,0.25)';
    ctx.shadowBlur = 6 * scale;
    ctx.shadowOffsetX = 3 * scale;
    ctx.shadowOffsetY = 3 * scale;
  }

  // card face - cream parchment
  roundRect(ctx, 0, 0, w, h, radius);
  const faceGrad = ctx.createLinearGradient(0, 0, 0, h);
  faceGrad.addColorStop(0, PALETTE.creamLight || '#fffdf5');
  faceGrad.addColorStop(1, PALETTE.cream || '#fff8e7');
  ctx.fillStyle = faceGrad;
  ctx.fill();

  // gold border
  ctx.strokeStyle = PALETTE.gold || '#ffd700';
  ctx.lineWidth = w * 0.012;
  roundRect(ctx, 0, 0, w, h, radius);
  ctx.stroke();

  // selected glow border
  if (selected) {
    ctx.save();
    ctx.shadowColor = PALETTE.gold || '#ffd700';
    ctx.shadowBlur = 12 * scale;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 0;
    ctx.strokeStyle = PALETTE.gold || '#ffd700';
    ctx.lineWidth = w * 0.025;
    roundRect(ctx, 0, 0, w, h, radius);
    ctx.stroke();
    ctx.restore();
  }

  // reset shadow
  ctx.shadowColor = 'transparent';

  const suitData = SUITS[card.suit] || { color: '#888', deep: '#444', name: card.suit };
  const bannerH = h * 0.16;
  const padding = w * 0.06;

  // TOP BANNER
  roundRect(ctx, 0, 0, w, bannerH, radius);
  ctx.fillStyle = suitData.deep;
  ctx.fill();
  // name text
  let nameFontSize = Math.max(13, w * 0.115);
  ctx.font = `bold ${nameFontSize}px ${FONT.face}`;
  ctx.fillStyle = PALETTE.cream || '#fff8e7';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  let nameWidth = ctx.measureText(card.name).width;
  const maxNameWidth = w - padding * 2;
  while (nameWidth > maxNameWidth && nameFontSize > 10) {
    nameFontSize -= 1;
    ctx.font = `bold ${nameFontSize}px ${FONT.face}`;
    nameWidth = ctx.measureText(card.name).width;
  }
  ctx.fillText(card.name, w / 2, bannerH / 2);

  // ART PANEL
  const artTop = bannerH;
  const artH = h * 0.45;
  const artGrad = ctx.createLinearGradient(0, artTop, 0, artTop + artH);
  artGrad.addColorStop(0, suitData.color);
  artGrad.addColorStop(1, suitData.deep);
  ctx.fillStyle = artGrad;
  // clip to rounded rect bottom part
  ctx.save();
  roundRect(ctx, 0, artTop, w, artH, 0); // no radius for top, but we'll clip later
  ctx.clip();
  ctx.fillRect(0, artTop, w, artH);
  // pattern of small translucent circles
  ctx.fillStyle = 'rgba(255,255,255,0.07)';
  const circleR = w * 0.025;
  for (let i = 0; i < 5; i++) {
    for (let j = 0; j < 3; j++) {
      const cx = padding + i * (w - padding * 2) / 4;
      const cy = artTop + padding + j * (artH - padding * 2) / 2;
      ctx.beginPath();
      ctx.arc(cx, cy, circleR, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // huge suit shape in cream centred
  drawSuitShape(ctx, card.suit, w / 2, artTop + artH / 2, w * 0.22, PALETTE.cream || '#fff8e7');
  // suit name small caps under shape
  ctx.font = `${FONT.sizeSmall}px ${FONT.face}`;
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  ctx.fillText(suitData.name.toUpperCase(), w / 2, artTop + artH / 2 + w * 0.22 + 4 * scale);
  ctx.restore();

  // ABILITY CHIP PILL
  const abilityY = artTop + artH + h * 0.04;
  const abilityText = card.ability && card.ability !== 'none' ? card.ability : suitData.name;
  if (abilityText) {
    ctx.font = `bold ${FONT.sizeText}px ${FONT.face}`;
    const textW = ctx.measureText(abilityText).width;
    const pillW = textW + padding * 1.5;
    const pillH = h * 0.07;
    const pillX = (w - pillW) / 2;
    const pillR = pillH / 2;
    roundRect(ctx, pillX, abilityY, pillW, pillH, pillR);
    ctx.fillStyle = suitData.deep;
    ctx.fill();
    ctx.fillStyle = PALETTE.cream || '#fff8e7';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(abilityText, w / 2, abilityY + pillH / 2);
  }

  // EFFECT TEXT
  const effectY = abilityY + h * 0.09;
  const effectMaxW = w - padding * 2;
  ctx.font = `${Math.max(12, Math.min(13, w * 0.09))}px ${FONT.face}`;
  ctx.fillStyle = '#3a2a18'; // DARK BROWN
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  wrapText(ctx, card.text || '', w / 2, effectY, effectMaxW, h * 0.045, 3);

  // COST LANTERN (top-left overlapping)
  const lanternR = w * 0.09;
  const lanternX = lanternR * 0.6;
  const lanternY = lanternR * 0.6;
  drawLantern(ctx, lanternX, lanternY, lanternR, true);
  // cost numeral
  ctx.font = `bold ${Math.max(20 * scale, 14)}px ${FONT.face}`;
  ctx.fillStyle = dim ? '#ff4444' : '#1a1a1a';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(card.cost, lanternX, lanternY);

  // POWER BADGE (bottom-right)
  const badgeR = w * 0.11;
  const badgeX = w - badgeR * 0.9;
  const badgeY = h - badgeR * 0.9;
  ctx.save();
  ctx.translate(badgeX, badgeY);
  // shield shape
  ctx.beginPath();
  ctx.moveTo(0, -badgeR);
  ctx.lineTo(badgeR * 0.85, -badgeR * 0.3);
  ctx.lineTo(badgeR * 0.85, badgeR * 0.5);
  ctx.quadraticCurveTo(0, badgeR, -badgeR * 0.85, badgeR * 0.5);
  ctx.lineTo(-badgeR * 0.85, -badgeR * 0.3);
  ctx.closePath();
  ctx.fillStyle = suitData.deep;
  ctx.fill();
  ctx.strokeStyle = PALETTE.gold || '#ffd700';
  ctx.lineWidth = w * 0.01;
  ctx.stroke();
  // power numeral
  ctx.font = `bold ${Math.max(24 * scale, 16)}px ${FONT.face}`;
  ctx.fillStyle = PALETTE.cream || '#fff8e7';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(card.power, 0, badgeR * 0.05);
  ctx.restore();

  // DIM OVERLAY
  if (dim) {
    roundRect(ctx, 0, 0, w, h, radius);
    ctx.fillStyle = 'rgba(0,0,0,0.55)';
    ctx.fill();
    // cost numeral red again (already drawn but ensure on top)
    ctx.font = `bold ${Math.max(20 * scale, 14)}px ${FONT.face}`;
    ctx.fillStyle = '#ff4444';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(card.cost, lanternX, lanternY);
  }

  ctx.restore();
}
