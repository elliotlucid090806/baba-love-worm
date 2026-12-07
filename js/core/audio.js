// Music (<audio>) + tiny WebAudio synth for sound effects
import { save } from './save.js';
import { isInstalledApp } from '../ui/install.js';
// the song only plays inside the installed app, never in a browser tab
const APP = isInstalledApp();
const music = APP ? new Audio('assets/music/those-eyes.mp3') : new Audio();
music.loop = true; music.preload = APP ? 'auto' : 'none';
let ctx = null, out = null, noiseBuf = null, boostSrc = null, boostGain = null, lastEat = 0;

function ensure() {
  if (ctx) return true;
  const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return false;
  ctx = new AC(); out = ctx.createGain(); out.connect(ctx.destination);
  noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
  const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  applyVolumes(); return true;
}
export function applyVolumes() {
  music.volume = Math.min(1, save.settings.music / 100);
  if (out) out.gain.value = (save.settings.sfx / 100) * 0.6;
}
export function unlockAudio() {
  ensure(); if (ctx && ctx.state !== 'running') ctx.resume();
  if (APP && music.paused && save.settings.music > 0) music.play().catch(() => {});
}
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { music.pause(); ctx && ctx.suspend(); }
  else if (ctx) { ctx.resume(); if (APP && save.settings.music > 0) music.play().catch(() => {}); }
});

function tone(f, dur, { type = 'sine', vol = 0.3, to = 0, at = 0, attack = 0.005 } = {}) {
  if (!ctx || ctx.state !== 'running') return;
  const t = ctx.currentTime + at, o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + attack); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(out); o.start(t); o.stop(t + dur + 0.02);
}
export const sfx = {
  eat(combo = 0) {
    const now = performance.now(); if (now - lastEat < 45) return; lastEat = now;
    const f = 520 * Math.pow(2, Math.min(combo, 24) / 12); tone(f, 0.09, { vol: 0.16, to: f * 1.5 });
  },
  big() { tone(660, 0.12, { vol: 0.2, type: 'triangle', to: 990 }); tone(990, 0.16, { vol: 0.14, at: 0.06 }); },
  coin() { tone(1320, 0.08, { vol: 0.16, type: 'square' }); tone(1760, 0.18, { vol: 0.12, type: 'square', at: 0.07 }); },
  note() { [784, 988, 1175, 1568].forEach((f, i) => tone(f, 0.25, { vol: 0.12, type: 'triangle', at: i * 0.07 })); },
  power() { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.2, { vol: 0.15, type: 'triangle', at: i * 0.05 })); },
  kill() { tone(220, 0.25, { vol: 0.25, type: 'sawtooth', to: 60 }); [1047, 1319, 1568, 2093].forEach((f, i) => tone(f, 0.18, { vol: 0.12, at: 0.05 + i * 0.05 })); },
  death() { tone(440, 0.9, { vol: 0.25, type: 'triangle', to: 90 }); tone(330, 0.9, { vol: 0.15, to: 70, at: 0.1 }); },
  click() { tone(880, 0.05, { vol: 0.12, type: 'triangle' }); },
  heart() { tone(1568, 0.12, { vol: 0.1 }); tone(2093, 0.15, { vol: 0.08, at: 0.05 }); },
  quest() { [659, 784, 988, 1319, 1568].forEach((f, i) => tone(f, 0.3, { vol: 0.14, type: 'triangle', at: i * 0.08 })); },
  boost(on) {
    if (!ctx || ctx.state !== 'running') return;
    if (on && !boostSrc) {
      boostSrc = ctx.createBufferSource(); boostSrc.buffer = noiseBuf; boostSrc.loop = true;
      const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 900; bp.Q.value = 0.8;
      boostGain = ctx.createGain(); boostGain.gain.value = 0.0001; boostGain.gain.exponentialRampToValueAtTime(0.07, ctx.currentTime + 0.1);
      boostSrc.connect(bp); bp.connect(boostGain); boostGain.connect(out); boostSrc.start();
    } else if (!on && boostSrc) {
      const s = boostSrc; boostGain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.12); s.stop(ctx.currentTime + 0.15); boostSrc = null;
    }
  },
};
export function haptic(ms) { if (save.settings.haptics && navigator.vibrate && navigator.userActivation?.hasBeenActive !== false) try { navigator.vibrate(ms); } catch {} }
