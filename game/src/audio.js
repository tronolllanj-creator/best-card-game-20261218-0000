export function createAudio() {
  let ctx = null;
  let muted = false;

  function ensureContext() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      ctx = new AC();
    }
    if (ctx.state === 'suspended') ctx.resume();
  }

  function playTone(freq, dur, type = 'sine', gainVal = 0.2, delay = 0) {
    ensureContext();
    const t = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    osc.connect(gain).connect(ctx.destination);
    gain.gain.setValueAtTime(0, t);
    gain.gain.linearRampToValueAtTime(gainVal, t + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
    osc.start(t);
    osc.stop(t + dur);
  }

  function playNoise(dur, gainVal = 0.15, delay = 0) {
    ensureContext();
    const t = ctx.currentTime + delay;
    const bufferSize = ctx.sampleRate * dur;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;
    const src = ctx.createBufferSource();
    const gain = ctx.createGain();
    src.buffer = buffer;
    src.connect(gain).connect(ctx.destination);
    gain.gain.setValueAtTime(gainVal, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
    src.start(t);
  }

  function play(name) {
    if (muted) return;
    switch (name) {
      case 'play':
        playTone(440, 0.15, 'sine', 0.25);
        playTone(554.37, 0.15, 'sine', 0.25, 0.02);
        break;
      case 'select':
        playTone(880, 0.05, 'triangle', 0.3);
        break;
      case 'end':
        playTone(220, 0.2, 'sine', 0.2);
        break;
      case 'hit':
        playNoise(0.07, 0.2);
        break;
      case 'win':
        playTone(523.25, 0.12, 'sine', 0.25);
        playTone(659.25, 0.12, 'sine', 0.25, 0.08);
        playTone(783.99, 0.12, 'sine', 0.25, 0.16);
        break;
      case 'lose':
        playTone(440, 0.15, 'sawtooth', 0.2);
        playTone(349.23, 0.15, 'sawtooth', 0.2, 0.1);
        playTone(293.66, 0.15, 'sawtooth', 0.2, 0.2);
        break;
      case 'draw':
        playTone(1046.5, 0.1, 'sine', 0.2);
        break;
      default:
        break;
    }
  }

  function toggle() {
    muted = !muted;
    return muted;
  }

  return { play, toggle, get muted() { return muted; } };
}
