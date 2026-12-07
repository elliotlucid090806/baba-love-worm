// DOM overlay: HUD, menus, pickers, settings, death screen
import { CFG, TOGETHER_SINCE, fmtTime } from '../config.js';
import { clock, monthsTogether, isMvDay, isAnniv, arenaOpen, arenaProgress, ARENA_REQ, dailyState, mvPending, achCount, ACH } from '../core/progress.js';
import { drawAcc } from '../art/cosmetics.js';
import { save, persist } from '../core/save.js';
import { SKINS, SKIN, segSprite, faceSprite, FACE_SCALE } from '../art/skins.js';
import { ARENAS, ARENA, arenaTile } from '../art/arenas.js';
import { PU } from '../world/world.js';
import { sfx, haptic } from '../core/audio.js';
const $ = id => document.getElementById(id);

export const MODES = [
  { id: 'endless', name: 'Endless', ico: '♾️', desc: 'Grow forever, be the biggest lover' },
  { id: 'timed', name: 'Timed', ico: '⏱️', desc: '5 minutes — get as big as you can' },
  { id: 'chill', name: 'Chill', ico: '☁️', desc: 'No dying, just cozy snacking' },
  { id: 'treasure', name: 'Treasure Hunt', ico: '💛', desc: 'Find all 10 golden hearts' },
];
export const QUESTS = [
  { t: 'Reach a weight of 500', k: 'maxW', g: 500, c: 20 }, { t: 'Eat 150 treats', k: 'eaten', g: 150, c: 15 },
  { t: 'Defeat 3 worms', k: 'kills', g: 3, c: 25 }, { t: 'Find 3 love notes 💌', k: 'notes', g: 3, c: 20 },
  { t: 'Eat 10 of your favorite foods 🍛', k: 'her', g: 10, c: 20 }, { t: 'Hug Betu 3 times 💙', k: 'hugs', g: 3, c: 20 },
  { t: 'Reach a weight of 2000', k: 'maxW', g: 2000, c: 40 }, { t: 'Collect 5 coins', k: 'coins', g: 5, c: 15 },
  { t: 'Eat 3 photos of us 📸', k: 'photos', g: 3, c: 25 }, { t: 'Use 3 power-ups', k: 'power', g: 3, c: 20 },
  { t: 'Defeat 8 worms', k: 'kills', g: 8, c: 50 }, { t: 'Reach a weight of 5000', k: 'maxW', g: 5000, c: 80 },
];
export const quest = () => QUESTS[save.questIdx % QUESTS.length];

// ---- worm preview drawing (menu + skin cards)
export function drawWormPreview(cv, skinId, t = 0, cos = save.cos, keep = false) {
  const x = cv.getContext('2d'), W = cv.width, H = cv.height, s = SKIN[skinId] || SKINS[0]; if (!keep) x.clearRect(0, 0, W, H);
  const r = H * 0.2, sp = r * 0.95, hr = r * FACE_SCALE, n = Math.max(3, Math.floor((W - r * 2.2 - hr * 1.4) / sp));
  const pt = i => [r * 1.2 + i * sp, H * 0.54 + Math.sin(i * 0.55 + t) * H * 0.14];
  for (let i = 0; i < n - 1; i++) { const [px, py] = pt(i), rr = r * (i < 3 ? 0.65 + i * 0.12 : 1); x.drawImage(segSprite(s.colors[(n - 1 - i) % s.colors.length]), px - rr, py - rr, rr * 2, rr * 2); }
  const [hx, hy] = pt(n - 1), [qx, qy] = pt(n - 2), fs = hr * 2 * 80 / 76, acc = cos?.acc || 'none';
  x.save(); x.translate(hx, hy); x.rotate(Math.atan2(hy - qy, hx - qx) + Math.PI / 2);
  if (acc !== 'none') drawAcc(x, acc, hr, true);
  x.drawImage(faceSprite(skinId, cos?.eyes || 'cute'), -fs / 2, -fs / 2, fs, fs);
  if (acc !== 'none') drawAcc(x, acc, hr, false);
  x.restore();
  return { tail: pt(0), head: [hx, hy] };
}

export const ui = {
  show(id) { $(id).classList.remove('hidden'); }, hide(id) { $(id).classList.add('hidden'); },
  toast(text) { const t = $('toast'); t.textContent = text; t.classList.remove('show'); void t.offsetWidth; t.classList.add('show'); },
  feed(html) { const f = $('killfeed'), d = document.createElement('div'); d.innerHTML = html; f.prepend(d); while (f.children.length > 4) f.lastChild.remove(); setTimeout(() => d.remove(), 4200); },

  together() {
    const now = clock.now(), s = TOGETHER_SINCE, days = Math.floor((now - s) / 864e5), months = monthsTogether(now);
    let line;
    if (isMvDay(now)) line = isAnniv(now) ? '🎂 Happy birthday & anniversary, Baba! 🎂' : `💝 Happy ${months}-month monthversary! 💝`;
    else {
      let next = new Date(now.getFullYear(), now.getMonth(), s.getDate()); if (next <= now) next = new Date(now.getFullYear(), now.getMonth() + 1, s.getDate());
      const ms = next - now, d = Math.floor(ms / 864e5), h = Math.floor(ms / 36e5) % 24, m = Math.floor(ms / 6e4) % 60, sec = Math.floor(ms / 1e3) % 60;
      line = `Next monthversary in <b>${d}d ${h}h ${m}m ${sec}s</b>`;
    }
    const html = `Together <b>${months} months</b> · <b>${days.toLocaleString()} days</b> 💕<br>${line}`;
    if (this._tg !== html) { $('together').innerHTML = html; this._tg = html; }
  },
  menu() {
    const b = save.best, T = save.totals;
    $('stats').innerHTML = `<div><span>🏋️</span><b>${Math.floor(b.weight).toLocaleString()}</b><small>Best weight</small></div><div><span>👑</span><b>${b.rank ? '#' + b.rank : '–'}</b><small>Best rank</small></div><div><span>🥊</span><b>${T.kills.toLocaleString()}</b><small>Bonked</small></div><div><span>🏅</span><b>${achCount()}/${ACH.length}</b><small>Badges</small></div>`;
    $('menu-coins').textContent = save.coins.toLocaleString();
    const m = MODES.find(m => m.id === save.mode), a = ARENA[save.arena] || ARENAS[0];
    $('mode-btn').innerHTML = `<span>${m.ico}</span><b>${m.name}</b><small>Mode</small>`;
    $('arena-btn').innerHTML = `<span>🗺️</span><b>${a.name}</b><small>Arena</small>`;
    const dot = (id, on) => $(id)?.classList.toggle('dot', !!on);
    dot('dk-daily', !dailyState().claimed || mvPending()); dot('dk-shop', false);
    const cb = $('chest-btn'); cb.classList.toggle('hidden', save.chests <= 0); cb.querySelector('b').textContent = save.chests;
    drawWormPreview($('skin-preview'), save.skin, performance.now() / 600);
    this.together();
  },
  picker(type, onPick) {
    const g = $('picker-grid'), top = g.scrollTop; g.innerHTML = '';
    $('picker-title').innerHTML = type === 'mode' ? 'Game mode' : `Arenas <span class="pk-coins"><span class="coin-ico"></span>${save.coins.toLocaleString()}</span>`;
    g.className = 'grid ' + (type === 'mode' ? 'mode-grid' : 'arena-grid');
    for (const it of type === 'mode' ? MODES : ARENAS) {
      const d = document.createElement('button'), open = type === 'mode' || arenaOpen(it.id), req = ARENA_REQ[it.id];
      d.className = 'card' + (it.id === (type === 'mode' ? save.mode : save.arena) ? ' sel' : '') + (open ? '' : ' locked');
      if (type === 'mode') d.innerHTML = `<div class="mico">${it.ico}</div><span>${it.name}</span><small>${it.desc}</small>`;
      else {
        const cv = document.createElement('canvas'); cv.width = 160; cv.height = 90; d.append(cv);
        const x = cv.getContext('2d'); x.fillStyle = x.createPattern(arenaTile(it.id, 0.25), 'repeat'); x.fillRect(0, 0, 160, 90);
        let h = `<span>${it.name}</span>`;
        if (!open) {
          const v = arenaProgress(it.id);
          h += `<div class="lock">🔒</div><small>${req.desc}</small><div class="bar"><i style="width:${(v / req.g * 100).toFixed(1)}%"></i></div>` +
            `<span class="price${save.coins >= req.price ? '' : ' no'}"><span class="coin-ico"></span>${req.price}</span>`;
        }
        d.insertAdjacentHTML('beforeend', h);
      }
      d.onclick = () => {
        if (!open) {
          if (save.coins < req.price) { sfx.click(); d.animate([{ transform: 'translateX(-5px)' }, { transform: 'translateX(5px)' }, { transform: 'none' }], 220); this.toast(`Unlock: ${req.desc}`); return; }
          save.coins -= req.price; save.arenas.push(it.id); sfx.coin(); haptic(25); this.toast(`${it.name} unlocked! 🗺️`);
        } else sfx.click();
        if (type === 'mode') save.mode = it.id; else save.arena = it.id;
        persist(true); onPick?.(); this.picker(type, onPick); g.scrollTop = top;
        if (open) setTimeout(() => $('picker').classList.add('hidden'), 220);
      };
      g.append(d);
    }
    this.show('picker');
  },
  hud(W, extra) {
    const P = W.player, rank = W.ranking(), me = rank.indexOf(P) + 1;
    let h = '';
    for (let i = 0; i < Math.min(10, rank.length); i++) { const w = rank[i]; h += `<li class="${w === P ? 'me' : w.kind === 'betu' ? 'betu' : ''}"><span class="n">${w.name}</span><span>${Math.floor(w.w).toLocaleString()}</span></li>`; }
    $('lb-list').innerHTML = h;
    $('lb-me').innerHTML = P.alive && me > 10 ? `<span>${me}. ${P.name}</span><span>${Math.floor(P.w).toLocaleString()}</span>` : '';
    $('lb-count').textContent = `👥 ${extra.online}`;
    $('coin-num').textContent = save.coins + W.stats.coins;
    const q = quest(), v = Math.min(q.g, Math.floor(W.stats[q.k]));
    $('q-text').textContent = q.t; $('q-fill').style.width = (v / q.g * 100) + '%'; $('q-num').textContent = `${v.toLocaleString()}/${q.g.toLocaleString()}`;
    const tm = $('timer');
    if (W.mode === 'timed') { tm.classList.remove('hidden'); tm.textContent = '⏱️ ' + fmtTime(W.timeLeft); }
    else if (W.mode === 'treasure') { tm.classList.remove('hidden'); tm.textContent = `💛 ${W.stats.treasure}/${CFG.TREASURES}`; }
    else if (W.mode === 'chill') { tm.classList.remove('hidden'); tm.textContent = '☁️ Chill'; } else tm.classList.add('hidden');
    document.querySelectorAll('.bst').forEach(b => { const k = b.dataset.pu, n = save.boosters[k]; b.querySelector('b').textContent = n; b.classList.toggle('empty', n <= 0); b.classList.toggle('on', P.pu[k] > 0); });
    let a = ''; for (const k in P.pu) if (P.pu[k] > 0) a += `<div>${PU[k].ico} ${Math.ceil(P.pu[k])}s</div>`; $('active-pu').innerHTML = a;
  },

  death(d) {
    this._d = d; const { title, sub, rows, reviveCost, best } = d;
    $('death-title').innerHTML = title.replace(/(\p{Extended_Pictographic}[\uFE0F\u200D\p{Extended_Pictographic}]*)/gu, '<i class="emo">$1</i>'); $('death-sub').textContent = sub;
    $('death-best').classList.toggle('hidden', !best); $('death-best').textContent = best || '';
    const cb = $('death-chest'); cb.classList.toggle('hidden', save.chests <= 0); cb.querySelector('b').textContent = save.chests;
    $('death-stats').innerHTML = rows.map(([k, v]) => `<div>${k}<br><b>${v}</b></div>`).join('');
    const rb = $('revive-btn');
    if (reviveCost != null) { rb.classList.remove('hidden'); rb.innerHTML = `Revive 💖 <small>${reviveCost} 🪙 · you have ${save.coins}</small>`; rb.disabled = save.coins < reviveCost; }
    else rb.classList.add('hidden');
    this.show('death');
  },

  bindSettings(onChange) {
    const S = save.settings, map = { 'set-controls': 'controls', 'set-diff': 'diff', 'set-quality': 'quality', 'set-music': 'music', 'set-sfx': 'sfx', 'set-haptics': 'haptics' };
    for (const [id, k] of Object.entries(map)) {
      const el = $(id); if (el.type === 'checkbox') el.checked = S[k]; else el.value = S[k];
      el.oninput = el.onchange = () => { S[k] = el.type === 'checkbox' ? el.checked : el.type === 'range' ? +el.value : el.value; persist(); onChange(k); };
    }
  },
};
