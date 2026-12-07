// Modal screens (built on demand, each returns a Promise that resolves on close):
// love letter, daily gift, monthversary gift, quest chests, shop, badges, stats, first-play tips + in-game badge popups
import { save, persist } from '../core/save.js';
import { sfx, haptic } from '../core/audio.js';
import { fmtTime, pick, TOGETHER_SINCE } from '../config.js';
import { SKINS, SKIN, hasOwnFace, faceSprite, glowSprite } from '../art/skins.js';
import { COS, cosItem, drawAcc, fxSprite, trailParticle } from '../art/cosmetics.js';
import { LETTER, MV_NOTE, BDAY_NOTE } from '../data/letter.js';
import * as P from '../core/progress.js';
import { drawWormPreview } from './ui.js';

const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
const COIN = '<span class="coin-ico"></span>';
const fmtN = n => Math.floor(n).toLocaleString();
const fmtDur = s => { s = Math.floor(s); const h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60; return h ? `${h}h ${m}m` : `${m}m ${s % 60}s`; };

function modal(cls, html) { const m = el('div', `screen modal ${cls}`, html); document.body.append(m); return m; }
function shut(m, res, v) { if (m.dataset.closing) return; m.dataset.closing = '1'; m.classList.add('out'); setTimeout(() => m.remove(), 280); res?.(v); }
const floaties = n => `<div class="floaties">${Array.from({ length: n }, () =>
  `<i style="left:${(Math.random() * 100).toFixed(1)}%;animation-delay:${(-Math.random() * 10).toFixed(2)}s;animation-duration:${(7 + Math.random() * 6).toFixed(2)}s;font-size:${(12 + Math.random() * 18) | 0}px">${pick(['💗', '💕', '💖', '🌸', '💞', '✨'])}</i>`).join('')}</div>`;
export function confetti(target, n = 40) {
  const r = target.getBoundingClientRect(), box = el('div', 'confetti');
  box.style.left = r.left + r.width / 2 + 'px'; box.style.top = r.top + r.height / 2 + 'px';
  const cols = ['#ff2d6f', '#ff8ab8', '#ffe36e', '#ffffff', '#ffcf4a', '#c8a2ff'];
  for (let i = 0; i < n; i++) {
    const s = el('i'), a = Math.random() * Math.PI * 2, d = 70 + Math.random() * 150, c = pick(cols);
    s.style.cssText = `--dx:${(Math.cos(a) * d) | 0}px;--dy:${(Math.sin(a) * d - 70) | 0}px;--r:${(Math.random() * 900 - 450) | 0}deg;animation-delay:${(Math.random() * 0.1).toFixed(2)}s;background:${c}`;
    if (i % 3 === 0) { s.className = 'h'; s.textContent = '♥'; s.style.color = c; s.style.background = 'none'; }
    box.append(s);
  }
  document.body.append(box); setTimeout(() => box.remove(), 1800);
}
const rewardHtml = r => P.describe(r).map(d => `<div class="rw${d.big ? ' big' : ''}"><span>${d.ico}</span>${d.text}</div>`).join('');

// ---------------------------------------------------------------- love letter
export function letter() {
  return new Promise(res => {
    const months = P.monthsTogether(), fill = t => t.replaceAll('{months}', months), nb = LETTER.body.length;
    const m = modal('letter-screen', `${floaties(16)}
      <div class="env-wrap">
        <div class="env">
          <div class="env-back"></div>
          <div class="env-card"><b>For my Baba</b><span>💌</span></div>
          <div class="env-pocket"></div>
          <div class="env-flap"></div>
          <div class="env-seal">♥</div>
        </div>
        <div class="env-hint">Tap to open 💌</div>
      </div>
      <div class="sheet-wrap hidden"><article class="sheet">
        <h2>${LETTER.greeting}</h2>
        ${LETTER.body.map((p, i) => `<p style="--i:${i}">${fill(p)}</p>`).join('')}
        <div class="sign" style="--i:${nb}">${LETTER.sign}<b>${LETTER.from}</b></div>
        <div class="sheet-foot" style="--i:${nb + 1}"><button class="big-btn sheet-close">I love you too 💕</button></div>
      </article></div>`);
    const env = m.querySelector('.env-wrap');
    env.onclick = () => {
      if (env.classList.contains('open')) return;
      env.classList.add('open'); sfx.heart(); haptic(20);
      setTimeout(() => { env.classList.add('gone'); m.querySelector('.sheet-wrap').classList.remove('hidden'); sfx.note(); }, 1450);
    };
    m.querySelector('.sheet-close').onclick = () => { sfx.click(); save.letterSeen = true; persist(true); shut(m, res); };
  });
}

// ---------------------------------------------------------------- daily gift
const dIco = r => r.chests && r.coins ? '💰' : r.chests ? '🎁' : r.coins ? '🪙' : '🧲';
const dTxt = r => r.chests && r.coins ? `${r.coins} + chest` : r.chests ? 'Chest' : r.coins ? `${r.coins}` : `Boosters ×${Object.values(r.boost)[0]}`;
export function daily() {
  return new Promise(res => {
    const st = P.dailyState(), d = save.daily;
    const streakNow = () => st.claimed || d.last === P.dayKey() ? d.streak : st.cont ? d.streak : 0;
    const tiles = P.DAILY.map((r, i) => {
      const cls = i < st.idx || (i === st.idx && st.claimed) ? 'got' : i === st.idx ? 'today' : '';
      return `<div class="day ${cls}${i === 6 ? ' d7' : ''}"><small>Day ${i + 1}</small><span class="di">${dIco(r)}</span><b>${dTxt(r)}</b><i class="chk">✓</i></div>`;
    }).join('');
    const m = modal('daily-screen', `<div class="panel glass pop">
      <div class="panel-head"><h2>Daily love gift <i class="emo">🎁</i></h2><div class="streak">${streakNow() ? `🔥 <b>${streakNow()}</b> day streak` : '✨ Start a new streak!'}</div><button class="x">✕</button></div>
      <div class="days">${tiles}</div>
      <div class="rw-list"></div>
      <div class="daily-foot"><small class="hint"></small><button class="big-btn claim"></button></div>
    </div>`);
    const btn = m.querySelector('.claim'), hint = m.querySelector('.hint'), done = () => { sfx.click(); shut(m, res); };
    m.querySelector('.x').onclick = done;
    const tomorrow = () => { const n = P.clock.now(), t = new Date(n.getFullYear(), n.getMonth(), n.getDate() + 1) - n; return `Next gift in ${Math.floor(t / 36e5)}h ${Math.floor(t / 6e4) % 60}m 💕`; };
    if (st.claimed) { btn.textContent = 'See you tomorrow 💕'; btn.classList.add('alt'); hint.textContent = tomorrow(); btn.onclick = done; return; }
    hint.textContent = st.idx === 6 ? 'Day 7 — the big one! 💝' : 'Come back every day — day 7 is extra special 💝';
    btn.textContent = 'Claim 💝';
    btn.onclick = () => {
      if (btn.dataset.done) return done();
      btn.dataset.done = '1';
      const r = P.claimDaily(), tile = m.querySelectorAll('.day')[st.idx];
      tile.classList.remove('today'); tile.classList.add('got', 'flip');
      m.querySelector('.streak').innerHTML = `🔥 <b>${save.daily.streak}</b> day streak`;
      m.querySelector('.rw-list').innerHTML = rewardHtml(r);
      sfx.quest(); haptic([20, 30, 40]); confetti(tile, 36);
      btn.textContent = 'Yay! 💕'; hint.textContent = tomorrow();
    };
  });
}

// ---------------------------------------------------------------- monthversary gift (every 9th)
export function mv() {
  return new Promise(res => {
    const bday = P.isAnniv(), months = P.monthsTogether();
    const m = modal('mv-screen', `${floaties(24)}<div class="mv-card glass pop">
      <div class="mv-badge">${bday ? '🎂' : '💝'}</div>
      <h2 class="gold-text">${bday ? 'Happy birthday, Baba!' : `Happy ${months} months, Baba!`}</h2>
      <p>${bday ? BDAY_NOTE : MV_NOTE}</p>
      <div class="gift-area"><div class="gift"><div class="g-lid"></div><div class="g-body"></div></div><div class="rw-list"></div></div>
      <button class="big-btn">Open your gift 🎁</button>
    </div>`);
    const btn = m.querySelector('.big-btn'), area = m.querySelector('.gift-area'); let opened = false;
    const open = () => {
      if (opened) { sfx.click(); shut(m, res); return; }
      opened = true; const { r } = P.claimMv(); area.classList.add('open'); sfx.quest(); haptic([30, 40, 70]);
      setTimeout(() => { area.querySelector('.rw-list').innerHTML = rewardHtml(r); confetti(area, 60); sfx.heart(); btn.textContent = 'I love it 💕'; }, 650);
    };
    btn.onclick = open; area.querySelector('.gift').onclick = () => { if (!opened) open(); };
  });
}

// ---------------------------------------------------------------- quest chests
export function chest() {
  return new Promise(res => {
    const m = modal('chest-screen', `<div class="chest-stage">
      <div class="rays"></div>
      <div class="chest"><div class="c-glow"></div><div class="c-lid"><i></i></div><div class="c-body"><div class="c-lock">♥</div></div></div>
      <div class="chest-left"></div>
      <div class="rw-card glass hidden"></div>
      <div class="row chest-btns"><button class="big-btn go">Open 🎁</button><button class="pill later">Later</button></div>
    </div>`);
    const st = m.querySelector('.chest-stage'), go = m.querySelector('.go'), card = m.querySelector('.rw-card'), left = m.querySelector('.chest-left');
    let busy = false;
    const finish = () => { sfx.click(); shut(m, res); };
    const upd = () => { left.textContent = save.chests > 0 ? `${save.chests} chest${save.chests > 1 ? 's' : ''} waiting 💕` : ''; };
    const open = () => {
      if (busy) return;
      if (st.classList.contains('open')) { // reset for the next one
        if (save.chests <= 0) return finish();
        st.classList.remove('open'); card.classList.add('hidden'); go.textContent = 'Open 🎁'; return;
      }
      if (save.chests <= 0) return finish();
      busy = true; st.classList.add('shake'); sfx.click(); haptic(15);
      setTimeout(() => {
        const r = P.rollChest(); st.classList.remove('shake'); st.classList.add('open'); sfx.quest(); haptic([20, 30, 60]);
        card.innerHTML = `<small>You got</small>${rewardHtml(r)}`; card.classList.remove('hidden');
        confetti(m.querySelector('.chest'), 50); upd();
        go.textContent = save.chests > 0 ? `Open next (${save.chests}) 🎁` : 'Yay! 💕'; m.querySelector('.later').classList.toggle('hidden', save.chests <= 0); busy = false;
      }, 700);
    };
    go.onclick = open; m.querySelector('.chest').onclick = () => { if (!st.classList.contains('open')) open(); };
    m.querySelector('.later').onclick = finish; upd();
  });
}

// ---------------------------------------------------------------- shop
const TABS = [['skin', 'Skins', '🐛'], ['acc', 'Accessories', '🎀'], ['eyes', 'Eyes', '👀'], ['trail', 'Trails', '✨']];
const eyesSkin = () => hasOwnFace(save.skin) ? 'rose' : save.skin;
function drawThumb(cv, tab, id) {
  const x = cv.getContext('2d'), Z = cv.width; x.clearRect(0, 0, Z, Z);
  if (tab === 'trail') {
    const def = cosItem('trail', id);
    if (!def.t) { x.font = `${Z * 0.42}px system-ui`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('🚫', Z / 2, Z / 2); return; }
    for (let i = 0; i < 7; i++) {
      const t = i / 6, px = Z * (0.14 + t * 0.72), py = Z * (0.72 - t * 0.44) + Math.sin(i * 1.7) * Z * 0.08, z = Z * (0.07 + 0.06 * (1 - Math.abs(t - 0.5) * 2)), col = def.cols[i % def.cols.length];
      if (def.t === 'spark') { x.globalCompositeOperation = 'lighter'; x.drawImage(glowSprite(col, 64), px - z * 1.5, py - z * 1.5, z * 3, z * 3); x.globalCompositeOperation = 'source-over'; }
      else { x.save(); x.translate(px, py); x.rotate(i * 0.9); x.drawImage(fxSprite(def.t, col), -z, -z, z * 2, z * 2); x.restore(); }
    }
    return;
  }
  const isAcc = tab === 'acc', skin = isAcc ? save.skin : eyesSkin(), eyes = isAcc ? save.cos.eyes : id;
  const hr = Z * (isAcc ? 0.25 : 0.36), fs = hr * 2 * 80 / 76, cy = Z * (isAcc ? 0.6 : 0.5);
  x.save(); x.translate(Z / 2, cy);
  if (isAcc && id !== 'none') drawAcc(x, id, hr, true);
  x.drawImage(faceSprite(skin, eyes), -fs / 2, -fs / 2, fs, fs);
  if (isAcc && id !== 'none') drawAcc(x, id, hr, false);
  x.restore();
}
export function shop(onChange) {
  return new Promise(res => {
    let tab = 'skin', sel = save.skin, raf = 0, parts = [], last = performance.now(), emitT = 0, geo = null;
    const m = modal('shop-screen', `<div class="panel glass shop pop">
      <div class="panel-head"><h2>Love Shop <i class="emo">🛍️</i></h2><div class="chip">${COIN}<b class="sc"></b></div><button class="x">✕</button></div>
      <div class="tabs">${TABS.map(([k, n, i]) => `<button data-t="${k}"><span>${i}</span>${n}</button>`).join('')}</div>
      <div class="shop-body">
        <div class="shop-prev"><div class="stage"><canvas width="520" height="260"></canvas></div><div class="pv-name"></div><div class="pv-note"></div><button class="big-btn pv-act"></button></div>
        <div class="grid shop-grid"></div>
      </div></div>`);
    const cv = m.querySelector('canvas'), cx = cv.getContext('2d'), grid = m.querySelector('.shop-grid'), act = m.querySelector('.pv-act');
    const owned = (t, id) => t === 'skin' ? save.owned.includes(id) : save.ownedCos.includes(`${t}:${id}`);
    const equipped = (t, id) => t === 'skin' ? save.skin === id : save.cos[t] === id;
    const item = (t, id) => t === 'skin' ? SKIN[id] : cosItem(t, id);
    const cur = t => t === 'skin' ? save.skin : save.cos[t];
    const look = () => { const c = { ...save.cos }; let sk = save.skin; if (tab === 'skin') sk = sel; else c[tab] = sel; if (tab === 'eyes') sk = eyesSkin(); return { sk, c }; };
    const equip = () => { if (tab === 'skin') save.skin = sel; else save.cos[tab] = sel; persist(true); onChange?.(); };

    function render() {
      m.querySelector('.sc').textContent = save.coins;
      m.querySelectorAll('.tabs button').forEach(b => b.classList.toggle('on', b.dataset.t === tab));
      const top = grid.scrollTop; grid.innerHTML = '';
      for (const it of (tab === 'skin' ? SKINS : COS[tab])) {
        const own = owned(tab, it.id), eq = equipped(tab, it.id);
        if (it.excl && !own && tab === 'skin') { /* shown as a mystery gift card */ }
        const d = el('button', 'card' + (eq ? ' sel' : '') + (it.id === sel ? ' focus' : '') + (own ? '' : ' locked'));
        const c = el('canvas');
        if (tab === 'skin') { c.width = 160; c.height = 64; drawWormPreview(c, it.id, it.id.length, { ...save.cos, acc: 'none' }); }
        else { c.width = c.height = 96; drawThumb(c, tab, it.id); }
        d.append(c);
        d.insertAdjacentHTML('beforeend', `<span>${it.name}</span>` + (eq ? '<em class="eq">✓ Wearing</em>' : own ? '<em class="own">Owned</em>' : it.excl ? '<em class="ex">💝 9th gift</em>' : `<span class="price">${COIN}${it.price}</span>`));
        d.onclick = () => { sel = it.id; if (own && !eq) { equip(); sfx.heart(); } else sfx.click(); parts = []; render(); };
        grid.append(d);
      }
      grid.scrollTop = top;
      const it = item(tab, sel), own = owned(tab, sel);
      m.querySelector('.pv-name').textContent = it.name;
      m.querySelector('.pv-note').textContent = tab === 'eyes' && hasOwnFace(save.skin) ? 'Eye styles show on skins without a face' : tab === 'trail' ? 'Shows behind you while you boost' : tab === 'acc' ? 'Worn on every skin' : '';
      act.className = 'big-btn pv-act'; act.disabled = false;
      if (equipped(tab, sel)) { act.textContent = 'Wearing ✓'; act.classList.add('ok'); act.disabled = true; }
      else if (own) act.textContent = 'Wear it 💕';
      else if (it.excl) { act.textContent = 'Monthversary gift 💝'; act.classList.add('ghost'); act.disabled = true; }
      else if (save.coins >= it.price) act.innerHTML = `Buy ${COIN} ${it.price}`;
      else { act.innerHTML = `Need ${it.price - save.coins} more ${COIN}`; act.classList.add('ghost'); act.disabled = true; }
    }
    act.onclick = () => {
      const it = item(tab, sel);
      if (owned(tab, sel)) { equip(); sfx.heart(); render(); return; }
      if (it.excl || save.coins < it.price) return;
      save.coins -= it.price; if (tab === 'skin') save.owned.push(sel); else save.ownedCos.push(`${tab}:${sel}`);
      equip(); sfx.coin(); haptic(25); confetti(m.querySelector('.stage'), 40); render();
      m.querySelector('.stage').animate([{ transform: 'scale(1)' }, { transform: 'scale(1.06)' }, { transform: 'scale(1)' }], 380);
    };
    m.querySelectorAll('.tabs button').forEach(b => b.onclick = () => { if (tab === b.dataset.t) return; sfx.click(); tab = b.dataset.t; sel = cur(tab); parts = []; grid.scrollTop = 0; render(); });
    const close = () => { cancelAnimationFrame(raf); sfx.click(); shut(m, res); };
    m.querySelector('.x').onclick = close;

    // live preview: wiggling worm + trail particles (always "boosting" so trails are visible)
    const frame = now => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      const { sk, c } = look(), td = cosItem('trail', c.trail);
      cx.clearRect(0, 0, cv.width, cv.height);
      geo = drawWormPreview(cv, sk, now / 420, c, true);
      // the preview worm stands still, so particles rise off its back half and stream past the tail (drawn on top so they read)
      if (td.t) {
        emitT -= dt;
        while (emitT <= 0) {
          emitT += 0.03;
          const u = Math.random() * 0.5, p = trailParticle(td, 0, 0, 0);
          p.x = geo.tail[0] + (geo.head[0] - geo.tail[0]) * u; p.y = geo.tail[1] + (geo.head[1] - geo.tail[1]) * u + (Math.random() - 0.5) * 70;
          p.vx = -(90 + Math.random() * 140); p.vy = (Math.random() - 0.5) * 120 - (p.t === 'bubble' ? 60 : 0); p.size *= 2.2;
          parts.push(p);
        }
      }
      for (const p of parts) {
        p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 1 - dt * 2; p.vy *= 1 - dt * 2; p.rot += p.vr * dt;
        const a = Math.max(0, Math.min(1, p.life / p.max * 1.6)); cx.globalAlpha = a * 0.9;
        if (p.t === 'spark') { cx.globalCompositeOperation = 'lighter'; const z = p.size * a; cx.drawImage(glowSprite(p.col, 64), p.x - z, p.y - z, z * 2, z * 2); cx.globalCompositeOperation = 'source-over'; }
        else { const z = p.size * (0.7 + 0.3 * a); cx.save(); cx.translate(p.x, p.y); cx.rotate(p.rot); cx.drawImage(fxSprite(p.t, p.col), -z, -z, z * 2, z * 2); cx.restore(); }
      }
      cx.globalAlpha = 1; parts = parts.filter(p => p.life > 0);
    };
    render(); raf = requestAnimationFrame(frame);
  });
}

// ---------------------------------------------------------------- badges
const achVal = (a, v) => a.id === 'survive10' ? fmtTime(v) : fmtN(v);
export function badges() {
  return new Promise(res => {
    const cards = P.ACH.map(a => {
      const p = P.achProgress(a);
      return `<div class="badge${p.done ? ' done' : ''}"><div class="medal"><span>${a.ico}</span></div><b>${a.name}</b><small>${a.desc}</small>` +
        (p.done ? '<em>✓ Earned</em>' : `<div class="bar"><i style="width:${(p.v / p.g * 100).toFixed(1)}%"></i><span>${achVal(a, p.v)} / ${achVal(a, p.g)}</span></div>`) +
        `<span class="rwd">+${a.c} ${COIN}</span></div>`;
    }).join('');
    const m = modal('badges-screen', `<div class="panel glass pop">
      <div class="panel-head"><h2>Badges 🏅 <span class="count">${P.achCount()}/${P.ACH.length}</span></h2><button class="x">✕</button></div>
      <div class="grid badge-grid">${cards}</div></div>`);
    m.querySelector('.x').onclick = () => { sfx.click(); shut(m, res); };
  });
}

// ---------------------------------------------------------------- stats
export function stats() {
  return new Promise(res => {
    const B = save.best, T = save.totals, days = Math.floor((P.clock.now() - TOGETHER_SINCE) / 864e5);
    const best = [['🏋️', 'Best weight', fmtN(B.weight)], ['💥', 'Most bonks', B.kills], ['👑', 'Best rank', B.rank ? '#' + B.rank : '–'],
      ['⏳', 'Longest life', fmtTime(B.time)], ['💛', 'Most hearts found', B.treasure], ['⏱️', 'Best timed', fmtN(B.timedW)]];
    const life = [['🎮', 'Games', T.games], ['🕰️', 'Time played', fmtDur(T.time)], ['🍩', 'Treats eaten', fmtN(T.eaten)], ['🥊', 'Worms bonked', fmtN(T.kills)],
      ['🤗', 'Hugs from Betu', fmtN(T.hugs)], ['💌', 'Love notes', fmtN(T.notes)], ['📸', 'Photos', fmtN(T.photos)], ['🍛', 'Favourite foods', fmtN(T.her)],
      ['⚡', 'Power-ups', fmtN(T.power)], ['🎁', 'Chests opened', T.chests], ['🪙', 'Coins earned', fmtN(T.coinsEarned)], ['🏅', 'Badges', `${P.achCount()}/${P.ACH.length}`]];
    const tiles = a => a.map(([i, k, v]) => `<div class="tile"><span>${i}</span><b>${v}</b><small>${k}</small></div>`).join('');
    const m = modal('stats-screen', `<div class="panel glass pop">
      <div class="panel-head"><h2>Our stats <i class="emo">📊</i></h2><div class="chip">💞 ${P.monthsTogether()} months · ${days.toLocaleString()} days</div><button class="x">✕</button></div>
      <div class="stats-scroll"><h3>Personal bests</h3><div class="tiles">${tiles(best)}</div><h3>All time</h3><div class="tiles">${tiles(life)}</div></div></div>`);
    m.querySelector('.x').onclick = () => { sfx.click(); shut(m, res); };
  });
}

// ---------------------------------------------------------------- first-play tips
export function tips() {
  return new Promise(res => {
    const follow = save.settings.controls === 'follow';
    const m = modal('tips-screen', `
      <div class="tip t-rule glass"><b>Eat to grow 🍓 — don't bump your head into other worms!</b><small>Make them bump into you instead 😈 · Betu 💙 is on your team</small></div>
      <div class="tip t-steer glass"><div class="hand">👆</div><b>${follow ? 'Touch & hold to steer' : 'Drag anywhere to steer'}</b><small>${follow ? 'Baba swims toward your finger' : 'A joystick pops up under your thumb'}</small></div>
      <div class="tip t-bst glass"><b>Boosters</b><small>Magnet · Speed · Zoom</small><i class="arrow">➜</i></div>
      <div class="tip t-boost glass"><b>Hold to boost 💨</b><small>Costs a little weight</small><i class="arrow">➜</i></div>
      <button class="big-btn tips-go">Let's go 💕</button>`);
    m.querySelector('.tips-go').onclick = () => { sfx.click(); save.tipsSeen = true; persist(true); shut(m, res); };
  });
}

// ---------------------------------------------------------------- badge / unlock popups (queued)
const popQ = []; let popOn = false;
export function popBadge(o) { popQ.push(o); if (!popOn) nextPop(); }
function nextPop() {
  const o = popQ.shift(); if (!o) { popOn = false; return; }
  popOn = true;
  const e = el('div', 'badge-pop', `<div class="medal"><span>${o.ico}</span></div><div class="bp-txt"><small>${o.title}</small><b>${o.name}</b>${o.c ? `<em>+${o.c} ${COIN}</em>` : ''}</div>`);
  document.body.append(e); sfx.quest(); haptic(30);
  setTimeout(() => { e.classList.add('out'); setTimeout(() => { e.remove(); nextPop(); }, 420); }, 2700);
}
