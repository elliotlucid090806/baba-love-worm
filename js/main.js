// Boot, state machine, game loop
import { CFG, clamp, fmtTime, TAU } from './config.js';
import { save, persist } from './core/save.js';
import { input, initInput } from './core/input.js';
import { sfx, unlockAudio, applyVolumes, haptic } from './core/audio.js';
import { loadPhotos } from './art/food.js';
import { World, PU } from './world/world.js';
import { Worm } from './world/worm.js';
import { Renderer } from './render/renderer.js';
import { ui, quest } from './ui/ui.js';
import * as S from './ui/screens.js';
import * as P from './core/progress.js';
import { ARENA } from './art/arenas.js';
import { installGate, isInstalledApp } from './ui/install.js';
const $ = id => document.getElementById(id);

const canvas = $('game'), R = new Renderer(canvas, $('minimap'));
let state = 'menu', W = null, demo = null, last = performance.now(), hudT = 0, miniT = 0, combo = 0, comboT = 0;
let achT = 0, revives = 0, playT = 0, settled = false, deathTimer = 0, fpsAcc = 0, fpsN = 0, fpsT = 0, q = save.settings.quality === 'auto' ? 'high' : save.settings.quality;
R.setQuality(q); document.body.classList.toggle('lowq', q === 'low');
loadPhotos(['assets/photos/baba.jpg', 'assets/photos/betu1.jpg', 'assets/photos/betu2.jpg']);
initInput(canvas); applyVolumes();
addEventListener('resize', () => R.resize());
addEventListener('pointerdown', unlockAudio, { capture: true });
addEventListener('keydown', unlockAudio, { capture: true });

// ---------- menu heart scene
function makeDemo() {
  demo = new World({ demo: true });
  demo.baba = new Worm({ name: 'Baba', skin: save.skin, kind: 'demo', x: 0, y: -110, w: 1400, cos: { ...save.cos } });
  demo.betuW = new Worm({ name: 'Betu', skin: 'betu', kind: 'demo', x: 0, y: -110, w: 1400 });
  demo.worms.push(demo.betuW, demo.baba); demo.tau = 0; demo.meet = 0;
}
const heart = t => [16 * Math.sin(t) ** 3 * 22, -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) * 22 + 20];
function updateDemo(dt) {
  demo.tau += dt * 0.55; const t = demo.tau;
  demo.baba.moveTo(...heart(t)); demo.betuW.moveTo(...heart(-t));
  const m = Math.floor((t + 0.05) / Math.PI); if (m > demo.meet) { demo.meet = m; const [x, y] = heart(m * Math.PI); demo.fxHearts(x, y, 36, 380); sfx.heart(); }
  if (Math.random() < dt * 3) { const [x, y] = heart(t); demo.fxHearts(x, y, 1, 60); }
  demo.update(dt);
  const s = R.H / 950; R.cam.viewH = 950; R.cam.x = -R.W * 0.01 / s; R.cam.y = -30;
}

// ---------- game flow
function startGame() {
  unlockAudio(); sfx.click();
  if (!P.arenaOpen(save.arena)) save.arena = 'hearts';
  W = new World({ mode: save.mode, diff: save.settings.diff, skin: save.skin, cos: { ...save.cos }, onEvent });
  const mvDay = P.isMvDay(); R.mv = mvDay; if (mvDay) { save.totals.mvGames++; persist(); }
  R.setArena(save.arena); R.cam.x = W.player.x; R.cam.y = W.player.y; R.cam.viewH = 600;
  revives = 0; playT = 0; settled = false; combo = 0; input.reset(); input.enabled = true;
  ['menu', 'death', 'pause', 'picker', 'settings'].forEach(ui.hide); ui.show('hud'); $('killfeed').innerHTML = '';
  state = 'play'; achT = 0;
  if (!save.tipsSeen) { state = 'tips'; input.enabled = false; S.tips().then(() => { if (state !== 'tips') return; state = 'play'; input.reset(); input.enabled = true; last = performance.now(); }); }
  const el = document.documentElement;
  if (matchMedia('(pointer:coarse)').matches && !isInstalledApp() && !document.fullscreenElement && el.requestFullscreen) el.requestFullscreen({ navigationUI: 'hide' }).then(() => screen.orientation?.lock?.('landscape')).catch(() => {});
  setTimeout(() => state === 'play' && ui.toast(mvDay ? `Happy ${P.monthsTogether()} months, Baba! Double coins today 💝` : { endless: 'Eat, grow, love 💕', timed: '5 minutes — go Baba! ⏱️', chill: 'Cozy mode — no dying ☁️', treasure: 'Find 10 golden hearts 💛' }[W.mode]), 400);
}
function toMenu() {
  input.enabled = false; input.reset(); sfx.boost(false); state = 'menu'; W = null; R.mv = P.isMvDay(); document.body.classList.toggle('mv', R.mv);
  ['hud', 'death', 'pause'].forEach(ui.hide); ui.show('menu'); makeDemo(); R.setArena(save.arena); ui.menu();
}
const earned = () => { const s = W.stats; return (Math.floor(s.maxW / 40) + s.kills * 3 + s.coins + (W.mode === 'treasure' ? s.treasure * 5 : 0)) * (R.mv ? 2 : 1); };
const rankNow = () => W.ranking().indexOf(W.player) + 1 || W.ranking().length + 1;
const live = () => { const s = W.stats; return { kills: s.kills, eaten: s.eaten, maxW: s.maxW, hugs: s.hugs, notes: s.notes, photos: s.photos, her: s.her, power: s.power, treasure: s.treasure, time: playT, rank: W.player.alive ? rankNow() : 0, mode: W.mode, kinds: s.kinds }; };
function settle() {
  if (settled || !W) return; settled = true;
  const s = W.stats, rank = rankNow(), e = earned();
  save.coins += e; save.totals.coinsEarned += e; const B = save.best, T = save.totals;
  B.weight = Math.max(B.weight, s.maxW); B.kills = Math.max(B.kills, s.kills); B.time = Math.max(B.time, playT); B.treasure = Math.max(B.treasure, s.treasure);
  if (W.mode === 'timed') B.timedW = Math.max(B.timedW, s.maxW);
  if (!B.rank || rank < B.rank) B.rank = rank;
  T.games++; T.kills += s.kills; T.eaten += s.eaten; T.time += playT; T.photos += s.photos; T.hugs += s.hugs; T.notes += s.notes; T.her += s.her; T.power += s.power;
  for (const k of s.kinds) if (!save.foods.includes(k)) save.foods.push(k);
  persist(true); announce(P.check());
  return e;
}
// achievements & arena unlocks → popups
function announce({ ach, arenas }) {
  for (const a of ach) S.popBadge({ ico: a.ico, title: 'Badge earned!', name: a.name, c: a.c });
  for (const id of arenas) S.popBadge({ ico: '🗺️', title: 'New arena unlocked!', name: ARENA[id]?.name || id });
}
function results(title, sub, canRevive) {
  const s = W.stats, e = earned(), B = save.best;
  const rows = [['Weight', Math.floor(s.maxW).toLocaleString()], ['Bonks', s.kills], ['Time', fmtTime(playT)], ['Coins', `+${e}${R.mv ? ' ×2' : ''}`]];
  if (W.mode === 'treasure') rows.splice(2, 0, ['Hearts', `${s.treasure}/${CFG.TREASURES}`]);
  const best = !settled && s.maxW > B.weight && B.weight > 0 ? '🏆 New best weight!' : !settled && s.kills > B.kills && B.kills > 0 ? '🏆 New bonk record!' : '';
  ui.death({ title, sub, rows, best, reviveCost: canRevive ? CFG.REVIVE_COST * 2 ** revives : null });
}
function onEvent(ev, d = {}) {
  const P = W.player;
  switch (ev) {
    case 'eat': combo = comboT > 0 ? combo + 1 : 0; comboT = 0.45; sfx.eat(combo); if (d.item) haptic(8); break;
    case 'note': sfx.note(); ui.toast(d.text); haptic(20); break;
    case 'coin': sfx.coin(); break;
    case 'photo': sfx.heart(); ui.toast('Us 📸💕'); haptic(15); break;
    case 'hug': sfx.heart(); if (W.stats.hugs % 3 === 1) ui.toast('Hug! 💞'); break;
    case 'betuback': ui.toast('Betu is back by your side 💙'); break;
    case 'orb': {
      const p = PU[d.type];
      if (p.inv) { save.boosters[d.type]++; persist(); sfx.coin(); ui.toast(`+1 ${p.ico} ${p.name}`); }
      else { W.activate(d.type); ui.toast(`${p.ico} ${p.name}!`); }
      break;
    }
    case 'power': sfx.power(); haptic(25); break;
    case 'kill':
      if (d.killer === P) { sfx.kill(); haptic(40); ui.feed(`💥 You bonked <b>${d.victim.name}</b>`); }
      else if (d.victim.kind === 'betu') ui.feed('💔 Betu got bonked… he\'ll be back');
      else if (d.killer && d.killer.kind === 'betu') ui.feed(`💙 Betu bonked <b>${d.victim.name}</b> for you`);
      break;
    case 'death': sfx.death(); haptic([80, 40, 120]); sfx.boost(false); deathTimer = 1.3; state = 'dying'; input.enabled = false; break;
    case 'treasure': sfx.quest(); haptic(30); ui.toast(d.left ? `Golden heart! ${d.left} left 💛` : 'You found them all! 💛💛💛');
      if (!d.left) { W.over = true; setTimeout(() => { if (state === 'play') { state = 'over'; input.enabled = false; sfx.boost(false); results('All hearts found! 💛', 'Betu is so proud of you 🥰', false); } }, 1200); }
      break;
    case 'timeup': state = 'over'; input.enabled = false; sfx.boost(false); sfx.quest(); results("Time's up! ⏱️", 'You did amazing, Baba 💕', false); break;
  }
}
function useBooster(k) {
  if (state !== 'play' || !W.player.alive) return;
  if (save.boosters[k] <= 0 || W.player.pu[k] > 0) { sfx.click(); return; }
  save.boosters[k]--; persist(); W.activate(k); ui.toast(`${PU[k].ico} ${PU[k].name}!`);
}
function setPause(on) {
  if (on && state === 'play') { state = 'pause'; input.reset(); sfx.boost(false); ui.show('pause'); }
  else if (!on && state === 'pause') { state = 'play'; ui.hide('pause'); last = performance.now(); }
}
input.onAction = n => n === 'pause' ? setPause(state === 'play') : useBooster(n);
document.querySelectorAll('.bst').forEach(b => b.addEventListener('pointerdown', e => { e.stopPropagation(); useBooster(b.dataset.pu); }));
$('pause-btn').addEventListener('pointerdown', e => { e.stopPropagation(); setPause(true); });
$('resume-btn').onclick = () => { sfx.click(); setPause(false); };
$('quit-btn').onclick = () => { sfx.click(); settle(); toMenu(); };
$('play-btn').onclick = startGame;
$('again-btn').onclick = () => { settle(); startGame(); };
$('menu-btn').onclick = () => { sfx.click(); settle(); toMenu(); };
$('revive-btn').onclick = () => {
  const cost = CFG.REVIVE_COST * 2 ** revives; if (save.coins < cost) return;
  save.coins -= cost; revives++; save.totals.revives++; persist(true); announce(P.check(live())); W.revive(); sfx.power(); ui.hide('death'); input.reset(); input.enabled = true; state = 'play'; ui.toast('Back in action 💖');
};
$('mode-btn').onclick = () => ui.picker('mode', () => ui.menu());
$('arena-btn').onclick = () => ui.picker('arena', () => { R.setArena(save.arena); ui.menu(); });
$('settings-btn').onclick = () => { sfx.click(); ui.show('settings'); };
let modalOpen = false;
const openModal = async (fn, ...a) => {
  if (modalOpen) return; modalOpen = true; unlockAudio(); sfx.click();
  try { await fn(...a); } finally { modalOpen = false; }
  announce(P.check()); if (state === 'menu') { demo.baba.setSkin(save.skin); demo.baba.cos = { ...save.cos }; ui.menu(); }
};
$('shop-btn').onclick = () => openModal(S.shop, () => { demo.baba.setSkin(save.skin); demo.baba.cos = { ...save.cos }; ui.menu(); });
$('badges-btn').onclick = () => openModal(S.badges);
$('stats-btn').onclick = () => openModal(S.stats);
$('letter-btn').onclick = () => openModal(S.letter);
$('dk-daily').onclick = () => openModal(async () => { if (P.mvPending()) await S.mv(); await S.daily(); });
// fast, reliable tap: fire on touch release (no waiting for the synthetic click), click as a fallback
const tap = (el, fn) => { let t = 0; el.addEventListener('pointerup', e => { if (e.pointerType !== 'mouse') { t = performance.now(); fn(); } }); el.addEventListener('click', () => { if (performance.now() - t > 700) fn(); }); };
tap($('chest-btn'), () => openModal(S.chest));
$('death-chest').onclick = () => openModal(S.chest).then(() => state !== 'menu' && ui.death(ui._d));
document.querySelectorAll('[data-close]').forEach(b => b.onclick = () => { sfx.click(); b.closest('.screen').classList.add('hidden'); });
ui.bindSettings(k => {
  if (k === 'music' || k === 'sfx') { applyVolumes(); unlockAudio(); }
  if (k === 'quality') { q = save.settings.quality === 'auto' ? 'high' : save.settings.quality; R.setQuality(q); document.body.classList.toggle('lowq', q === 'low'); }
});
document.addEventListener('visibilitychange', () => { if (document.hidden) setPause(true); });

// ---------- loop
function frame(now) { requestAnimationFrame(frame); tick(now); }
let sdt = 1 / 60, coverN = 0, slowN = 0;
function tick(now) {
  let dt = Math.min((now - last) / 1000, 0.1); last = now;
  // smooth out rAF jitter so motion glides evenly (big hitches pass straight through)
  sdt = Math.abs(dt - sdt) < sdt * 0.5 ? sdt + (dt - sdt) * 0.2 : dt; dt = sdt;
  if (state === 'menu') { updateDemo(dt); if (!modalOpen || (coverN++ & 3) === 0) R.draw(demo, now); hudT += dt; if (hudT > 0.25) { hudT = 0; ui.together(); } return; }
  if (!W) return;
  if (state === 'play' || state === 'dying') {
    const steps = Math.ceil(dt / (1 / 30)), h = dt / steps, me = W.player;
    for (let i = 0; i < steps; i++) {
      let ctl = null;
      if (state === 'play' && me.alive) { const [hx, hy] = R.toScreen(me.x, me.y); ctl = { angle: input.steer(hx, hy, me.a), boost: input.boost }; }
      W.update(h, ctl);
    }
    if (state === 'play') playT += dt;
    comboT -= dt; sfx.boost(W.player.alive && W.player.boosting && state === 'play');
    if (state === 'dying') { deathTimer -= dt; if (deathTimer <= 0) { state = 'dead'; const k = W.lastKiller; results(W.chill ? 'Oops!' : 'Oh no, Baba! 🥺', W.deathBy ? `You bumped into ${W.deathBy} 💔` : 'You touched the edge of the world 💗', W.mode !== 'timed' || W.timeLeft > 0); } }
    achT += dt; if (achT > 1 && state === 'play') { achT = 0; announce(P.check(live())); }
  } else if (state === 'pause' || state === 'tips') { /* frozen */ }
  else W.update(dt * 0.5, null); // over/dead: world keeps living softly
  // camera
  const me = W.player, cam = R.cam;
  if (me.alive) { const tv = (380 + me.r * 15) * (me.pu.zoom > 0 ? 1.5 : 1); cam.viewH += (tv - cam.viewH) * Math.min(1, dt * 2); cam.x += (me.x - cam.x) * Math.min(1, dt * 8); cam.y += (me.y - cam.y) * Math.min(1, dt * 8); }
  R.draw(W, now);
  hudT += dt; if (hudT > 0.2) { hudT = 0; ui.hud(W, { online: CFG.FAKE_ONLINE + ((now / 7000) | 0) % 9 }); checkQuest(); }
  miniT += dt; if (miniT > 0.25) { miniT = 0; R.drawMinimap(W); }
  // auto quality
  if (save.settings.quality === 'auto' && state === 'play') {
    fpsAcc += dt; fpsN++; fpsT += dt;
    if (fpsT > 4) { const fps = fpsN / fpsAcc; fpsAcc = fpsN = fpsT = 0; slowN = playT > 6 && fps < 40 ? slowN + 1 : 0; if (slowN >= 2 && q !== 'low') { slowN = 0; q = q === 'high' ? 'med' : 'low'; R.setQuality(q); document.body.classList.toggle('lowq', q === 'low'); } }
  }
}
function checkQuest() {
  if (!W || state !== 'play') return; const qq = quest();
  if (W.stats[qq.k] >= qq.g) { save.coins += qq.c; save.totals.coinsEarned += qq.c; save.chests++; save.questIdx++; persist(true); sfx.quest(); ui.toast(`Quest done! +${qq.c} 🪙 & a chest 🎁`); W.fxHearts(W.player.x, W.player.y, 24, 300, ['#ffe36e', '#ffcf4a', '#fff']); }
}
if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js').catch(() => {});
await installGate(); // browser tab: wait here until installed (the installed app passes straight through)
toMenu();
requestAnimationFrame(frame);
// first-launch / daily flow: letter → monthversary gift → daily gift
(async () => {
  modalOpen = true;
  try { if (!save.letterSeen) await S.letter(); if (P.mvPending()) await S.mv(); if (!P.dailyState().claimed) await S.daily(); }
  finally { modalOpen = false; announce(P.check()); if (state === 'menu') ui.menu(); }
})();
