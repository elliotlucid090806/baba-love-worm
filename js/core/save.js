// localStorage save with defaults deep-merged
const KEY = 'babaLoveWorm.v1';
const DEF = {
  coins: 60, skin: 'baba', owned: ['baba', 'betu', 'rose', 'sakura'], mode: 'endless', arena: 'hearts',
  best: { weight: 0, kills: 0, time: 0, rank: 0, treasure: 0, timedW: 0 },
  totals: { games: 0, kills: 0, eaten: 0, time: 0, photos: 0, hugs: 0, notes: 0, her: 0, power: 0, chests: 0, revives: 0, mvGames: 0, coinsEarned: 0 },
  boosters: { magnet: 3, speed: 3, zoom: 3 },
  questIdx: 0, letterSeen: false, tipsSeen: false,
  // Draft 2 progression
  ach: {}, chests: 0, foods: [], arenas: [], mvClaimed: '',
  daily: { streak: 0, last: '', best: 0 },
  cos: { acc: 'none', eyes: 'cute', trail: 'none' }, ownedCos: ['acc:none', 'eyes:cute', 'trail:none'],
  settings: { controls: 'joystick', diff: 'normal', quality: 'auto', music: 70, sfx: 80, haptics: true },
};
function merge(d, s) {
  if (typeof d !== 'object' || d === null || Array.isArray(d)) return s === undefined ? (Array.isArray(d) ? d.slice() : d) : s;
  const o = {};
  for (const k of new Set([...Object.keys(d), ...Object.keys(s || {})])) o[k] = merge(d[k], s ? s[k] : undefined);
  return o;
}
function load() {
  try { return merge(DEF, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch { return merge(DEF, {}); }
}
export const save = load();
let t = 0;
export function persist(now = false) {
  clearTimeout(t);
  const w = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch {} };
  now ? (t = 0, w()) : (t = setTimeout(() => { t = 0; w(); }, 300));
}
// flush pending writes when the app is backgrounded or closed (Android may kill it without unload)
const flush = () => { if (t) persist(true); };
addEventListener('pagehide', flush);
document.addEventListener('visibilitychange', () => document.visibilityState === 'hidden' && flush());
