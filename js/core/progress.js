// Progression: clock, achievements, arena unlocks, daily gift streak, monthversary gifts, chests
import { save, persist } from './save.js';
import { TOGETHER_SINCE, pick, rint } from '../config.js';
import { ITEM_KINDS } from '../art/food.js';
import { COS } from '../art/cosmetics.js';
import { SKINS } from '../art/skins.js';

// ---------- clock (mockable for testing: clock.off = ms offset, or replace clock.now)
export const clock = { off: 0, now() { return new Date(Date.now() + this.off); } };
const pad = n => String(n).padStart(2, '0');
export const dayKey = (d = clock.now()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const yesterdayKey = () => { const d = clock.now(); d.setDate(d.getDate() - 1); return dayKey(d); };
export const isMvDay = (d = clock.now()) => d.getDate() === TOGETHER_SINCE.getDate() && d >= TOGETHER_SINCE;
export const isAnniv = (d = clock.now()) => isMvDay(d) && d.getMonth() === TOGETHER_SINCE.getMonth();
export function monthsTogether(d = clock.now()) {
  let m = (d.getFullYear() - TOGETHER_SINCE.getFullYear()) * 12 + d.getMonth() - TOGETHER_SINCE.getMonth();
  if (d.getDate() < TOGETHER_SINCE.getDate()) m--;
  return Math.max(0, m);
}

// ---------- rewards: { coins, chests, boost:{magnet,speed,zoom}, cos:['type:id'], skin }
export function grant(r) {
  if (r.coins) { save.coins += r.coins; save.totals.coinsEarned += r.coins; }
  if (r.chests) save.chests += r.chests;
  if (r.boost) for (const k in r.boost) save.boosters[k] = (save.boosters[k] || 0) + r.boost[k];
  if (r.cos) for (const k of r.cos) if (!save.ownedCos.includes(k)) save.ownedCos.push(k);
  if (r.skin && !save.owned.includes(r.skin)) save.owned.push(r.skin);
  persist();
  return r;
}
const BOOST_ICO = { magnet: '🧲', speed: '⚡', zoom: '🔭' };
export function describe(r) {
  const out = [];
  if (r.coins) out.push({ ico: '🪙', text: `${r.coins} love-coins`, big: r.coins >= 150 });
  if (r.chests) out.push({ ico: '🎁', text: r.chests > 1 ? `${r.chests} chests` : 'a quest chest' });
  if (r.boost) for (const k in r.boost) out.push({ ico: BOOST_ICO[k], text: `${r.boost[k]}× ${k[0].toUpperCase() + k.slice(1)}` });
  if (r.skin) { const s = SKINS.find(s => s.id === r.skin); out.push({ ico: '🐛', text: `${s ? s.name : r.skin} skin`, big: true }); }
  if (r.cos) for (const k of r.cos) { const [t, id] = k.split(':'); const it = COS[t].find(i => i.id === id); if (it) out.push({ ico: it.ico, text: it.name, big: true }); }
  return out;
}

// ---------- achievements (v = current value, g = goal, c = coin reward)
const live0 = { kills: 0, eaten: 0, maxW: 0, hugs: 0, notes: 0, photos: 0, her: 0, power: 0, treasure: 0, time: 0, rank: 0, mode: '', kinds: null };
const sum = (k, L) => save.totals[k] + (L[k] || 0);
export const ACH = [
  { id: 'first_bonk', ico: '🥊', name: 'First Bonk', desc: 'Defeat your first worm', g: 1, c: 20, v: L => sum('kills', L) },
  { id: 'bonk_50', ico: '💘', name: 'Heartbreaker', desc: 'Defeat 50 worms in total', g: 50, c: 120, v: L => sum('kills', L) },
  { id: 'spree_10', ico: '🔥', name: 'Love Rampage', desc: 'Defeat 10 worms in one game', g: 10, c: 150, v: L => Math.max(save.best.kills, L.kills) },
  { id: 'w1k', ico: '🍡', name: 'Chubby Cutie', desc: 'Reach 1,000 weight', g: 1000, c: 30, v: L => Math.max(save.best.weight, L.maxW) },
  { id: 'w10k', ico: '🐛', name: 'Big Love', desc: 'Reach 10,000 weight', g: 10000, c: 100, v: L => Math.max(save.best.weight, L.maxW) },
  { id: 'w25k', ico: '🌟', name: 'Legendary Snuggler', desc: 'Reach 25,000 weight', g: 25000, c: 250, v: L => Math.max(save.best.weight, L.maxW) },
  { id: 'rank1', ico: '👑', name: 'Queen of the Arena', desc: 'Reach #1 on the leaderboard', g: 1, c: 120, v: L => (save.best.rank === 1 || L.rank === 1) ? 1 : 0 },
  { id: 'hugs50', ico: '🤗', name: 'Hug Monster', desc: 'Collect 50 hugs from Betu', g: 50, c: 80, v: L => sum('hugs', L) },
  { id: 'foods_all', ico: '🍱', name: 'Foodie Tour', desc: 'Taste every kind of treat', g: ITEM_KINDS.length, c: 150,
    v: L => { const s = new Set(save.foods); if (L.kinds) for (const k of L.kinds) s.add(k); return ITEM_KINDS.filter(k => s.has(k)).length; } },
  { id: 'her100', ico: '🍛', name: 'Her Favourites', desc: 'Eat 100 of your favourite foods', g: 100, c: 60, v: L => sum('her', L) },
  { id: 'notes25', ico: '💌', name: 'Love Letters', desc: 'Read 25 love notes', g: 25, c: 60, v: L => sum('notes', L) },
  { id: 'photos30', ico: '📸', name: 'Memory Lane', desc: 'Collect 30 photos of us', g: 30, c: 60, v: L => sum('photos', L) },
  { id: 'treasure', ico: '🗝️', name: 'Treasure Hunter', desc: 'Find 10 hidden hearts in one hunt', g: 10, c: 120, v: L => Math.max(save.best.treasure, L.treasure) },
  { id: 'timed5k', ico: '⏱️', name: 'Speed Dater', desc: 'Reach 5,000 in a Timed game', g: 5000, c: 120, v: L => Math.max(save.best.timedW, L.mode === 'timed' ? L.maxW : 0) },
  { id: 'survive10', ico: '🛡️', name: 'Survivor', desc: 'Stay alive for 10 minutes', g: 600, c: 100, v: L => Math.max(save.best.time, L.time) },
  { id: 'games25', ico: '🎮', name: 'Devoted', desc: 'Play 25 games', g: 25, c: 100, v: () => save.totals.games },
  { id: 'eaten10k', ico: '🍩', name: 'Bottomless Tummy', desc: 'Eat 10,000 treats', g: 10000, c: 150, v: L => sum('eaten', L) },
  { id: 'power30', ico: '⚡', name: 'Power Couple', desc: 'Pick up 30 power-ups', g: 30, c: 80, v: L => sum('power', L) },
  { id: 'chests10', ico: '🎁', name: 'Gift Unwrapper', desc: 'Open 10 chests', g: 10, c: 100, v: () => save.totals.chests },
  { id: 'streak7', ico: '📅', name: 'Every Day With You', desc: 'Reach a 7-day gift streak', g: 7, c: 150, v: () => save.daily.best },
  { id: 'collector', ico: '👗', name: 'Fashionista', desc: 'Own 10 skins', g: 10, c: 100, v: () => save.owned.length },
  { id: 'mvday', ico: '💝', name: 'Monthversary Date', desc: 'Play a game on the 9th', g: 1, c: 100, v: () => save.totals.mvGames },
  { id: 'letter', ico: '💋', name: 'Sealed With a Kiss', desc: "Read Betu's letter", g: 1, c: 20, v: () => save.letterSeen ? 1 : 0 },
  { id: 'revive', ico: '💖', name: 'Second Chance', desc: 'Come back with a revive', g: 1, c: 20, v: () => save.totals.revives },
];
export const achProgress = (a, live) => { const v = a.v({ ...live0, ...live }); return { v: Math.min(v, a.g), g: a.g, done: !!save.ach[a.id] }; };
export const achCount = () => ACH.filter(a => save.ach[a.id]).length;

// ---------- arenas: first 3 free, others unlock by playing (or buy early with coins)
export const FREE_ARENAS = ['hearts', 'starry', 'garden'];
export const ARENA_REQ = {
  sunset: { desc: 'Play 2 games', g: 2, v: () => save.totals.games, price: 80 },
  blossom: { desc: 'Reach 1,000 weight', g: 1000, v: L => Math.max(save.best.weight, L.maxW), price: 120 },
  lantern: { desc: 'Defeat 10 worms', g: 10, v: L => sum('kills', L), price: 150 },
  lake: { desc: 'Play 6 games', g: 6, v: () => save.totals.games, price: 150 },
  bedroom: { desc: 'Collect 25 hugs from Betu', g: 25, v: L => sum('hugs', L), price: 200 },
  candy: { desc: 'Reach 3,000 weight', g: 3000, v: L => Math.max(save.best.weight, L.maxW), price: 200 },
  galaxy: { desc: 'Earn 6 badges', g: 6, v: () => achCount(), price: 250 },
  paper: { desc: 'Read 20 love notes', g: 20, v: L => sum('notes', L), price: 250 },
  sea: { desc: 'Reach 8,000 weight', g: 8000, v: L => Math.max(save.best.weight, L.maxW), price: 300 },
};
export const arenaOpen = id => FREE_ARENAS.includes(id) || save.arenas.includes(id);
export const arenaProgress = (id, live) => { const q = ARENA_REQ[id]; return q ? Math.min(q.v({ ...live0, ...live }), q.g) : 0; };

// Returns newly earned { ach:[...], arenas:[...] } and pays out coins. live = in-game stats or null after settle.
export function check(live) {
  const L = { ...live0, ...live }, out = { ach: [], arenas: [] };
  for (const a of ACH) if (!save.ach[a.id] && a.v(L) >= a.g) { save.ach[a.id] = Date.now(); grant({ coins: a.c }); out.ach.push(a); }
  for (const id in ARENA_REQ) if (!arenaOpen(id) && ARENA_REQ[id].v(L) >= ARENA_REQ[id].g) { save.arenas.push(id); out.arenas.push(id); }
  if (out.ach.length || out.arenas.length) persist();
  return out;
}

// ---------- daily gift: 7-day repeating streak
export const DAILY = [
  { coins: 25 }, { boost: { magnet: 1, speed: 1, zoom: 1 } }, { coins: 50 }, { chests: 1 },
  { coins: 80 }, { boost: { magnet: 2, speed: 2, zoom: 2 } }, { coins: 150, chests: 1 },
];
export function dailyState() {
  const d = save.daily, today = dayKey(), claimed = d.last === today, cont = d.last === yesterdayKey();
  const n = claimed ? d.streak : cont ? d.streak + 1 : 1; // streak count after today's claim
  return { claimed, n, idx: (n - 1) % 7, cont };
}
export function claimDaily() {
  const st = dailyState(); if (st.claimed) return null;
  const d = save.daily; d.streak = st.n; d.last = dayKey(); d.best = Math.max(d.best, st.n);
  return grant({ ...DAILY[st.idx] });
}

// ---------- monthversary gift (every 9th): first one includes exclusive cosmetics
export const mvPending = () => isMvDay() && save.mvClaimed !== dayKey();
export function claimMv() {
  const first = !save.owned.includes('forever'), bday = isAnniv();
  const r = { coins: bday ? 500 : 200 };
  if (first) { r.skin = 'forever'; r.cos = ['acc:rosecrown', 'trail:golden']; } else r.chests = bday ? 3 : 1;
  save.mvClaimed = dayKey();
  return { r: grant(r), bday, months: monthsTogether() };
}

// ---------- quest chests
export function rollChest() {
  if (save.chests <= 0) return null;
  save.chests--; save.totals.chests++;
  const unowned = [];
  for (const t in COS) for (const it of COS[t]) if (!it.excl && it.price && !save.ownedCos.includes(`${t}:${it.id}`)) unowned.push(`${t}:${it.id}`);
  const x = Math.random(); let r;
  if (x < 0.22 && unowned.length) r = { cos: [pick(unowned)] };
  else if (x < 0.5) { const ks = ['magnet', 'speed', 'zoom'].sort(() => Math.random() - 0.5).slice(0, 2); r = { boost: { [ks[0]]: 2, [ks[1]]: 2 } }; }
  else r = { coins: Math.random() < 0.05 ? 200 : rint(30, 90) };
  return grant(r);
}
