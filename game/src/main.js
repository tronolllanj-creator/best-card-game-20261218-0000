import { FIELD, PALETTE, FONT } from './config.js';
import { drawTitle, drawEnd } from './screens.js';
import { drawGame, hitTest } from './render.js';
import { createGame, startMatch, playCard, endTurn, updateGame, stageShot } from './world.js';
import { createAudio } from './audio.js';
import { attachInput } from './input.js';

const canvas = document.getElementById('game');
const statusEl = document.getElementById('status');
const ctx = canvas.getContext('2d');

const dpr = Math.min(window.devicePixelRatio || 1, 2);
canvas.width = FIELD.w * dpr;
canvas.height = FIELD.h * dpr;
canvas.style.width = FIELD.w + 'px';
canvas.style.height = FIELD.h + 'px';
ctx.scale(dpr, dpr);

const audio = createAudio();
let state = null;
let lastTime = 0;
let shotMode = false;
let frozen = false;

function toLogical(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * (FIELD.w / rect.width),
    y: (event.clientY - rect.top) * (FIELD.h / rect.height)
  };
}

function announce(text) {
  if (statusEl) statusEl.textContent = text;
}

function parseParams() {
  const params = new URLSearchParams(window.location.search);
  const seed = params.get('seed');
  const shot = params.get('shot');
  return { seed: seed ? parseInt(seed, 10) : undefined, shot };
}

function init() {
  const { seed, shot } = parseParams();
  shotMode = !!shot;
  state = createGame(seed);
  
  if (shotMode) {
    stageShot(state, shot);
    frozen = true;
  } else {
    state.screen = 'title';
  }
  
  attachInput(canvas, state, audio, { toLogical, announce });
  requestAnimationFrame(loop);
}

function loop(time) {
  if (!frozen) {
    const dt = Math.min((time - lastTime) / 1000, 0.1);
    lastTime = time;
    updateGame(state, dt);
  }
  
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, FIELD.w, FIELD.h);
  
  if (state.screen === 'title') {
    drawTitle(ctx, state);
  } else if (state.screen === 'table') {
    drawGame(ctx, state);
  } else {
    drawEnd(ctx, state);
  }
  
  if (shotMode && !frozen) {
    frozen = true;
  }
  
  requestAnimationFrame(loop);
}

init();
