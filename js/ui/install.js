// Install gate: in a normal browser tab Baba sees only this screen until the app is installed.
// The installed app (standalone/fullscreen) skips it entirely.
// Hidden escape for testing: tap the icon 7 times quickly → play in the browser for this tab.

const $ = id => document.getElementById(id);
const UA = navigator.userAgent;
const IS_SAMSUNG = /SamsungBrowser/i.test(UA);
const IS_IOS = /iPhone|iPad|iPod/i.test(UA) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const IS_FIREFOX = /Firefox|FxiOS/i.test(UA);
// in-app browsers (Messenger, Instagram, Telegram, Line, Android WebView…) can't install apps
const IN_APP = /FBAN|FBAV|FB_IAB|Instagram|Line\/|Telegram|Snapchat|MicroMessenger|; wv\)/i.test(UA);

export const isInstalledApp = () =>
  ['fullscreen', 'standalone', 'minimal-ui', 'window-controls-overlay'].some(m => matchMedia(`(display-mode: ${m})`).matches) ||
  navigator.standalone === true;

function manualSteps() {
  if (IN_APP) return ['Tap the menu <span class="ig-key">⋮</span> at the top', 'Choose <b>Open in Chrome</b> or <b>Open in browser</b>', 'Tap <b>Install</b> there, then open <b>Love Worm</b>'];
  if (IS_IOS) return ['Tap the <b>Share</b> button <span class="ig-key">⬆︎</span>', 'Choose <b>Add to Home Screen</b>', 'Open <b>Love Worm</b> from your home screen'];
  if (IS_SAMSUNG) return ['Tap the menu <span class="ig-key">☰</span> at the bottom', 'Tap <b>Add page to</b> (or <b>Add to</b>) → <b>Home screen</b>', 'Open <b>Love Worm</b> from your home screen'];
  if (IS_FIREFOX) return ['Tap the menu <span class="ig-key">⋮</span>', 'Tap <b>Install</b> or <b>Add to Home screen</b>', 'Open <b>Love Worm</b> from your home screen'];
  return ['Tap the menu <span class="ig-key">⋮</span> at the top right', 'Tap <b>Install app</b> or <b>Add to Home screen</b>', 'Open <b>Love Worm</b> from your home screen'];
}

export function installGate() {
  if (isInstalledApp() || sessionStorage.getItem('bw-browser-ok')) return Promise.resolve();
  return new Promise(resolve => {
    const gate = $('gate'), btn = $('g-btn'), txt = $('g-btn-txt'), sub = $('g-btn-sub'), steps = $('g-steps'), note = $('g-note');
    gate.classList.remove('hidden');
    document.body.classList.add('gated');
    // drifting hearts
    const fl = $('g-floaties');
    for (let i = 0; i < 16; i++) {
      const h = document.createElement('i'); h.textContent = ['💗', '💕', '💖', '🌸', '✨'][i % 5];
      h.style.cssText = `left:${(i * 6.3 + Math.random() * 4) % 100}%;font-size:${14 + Math.random() * 18}px;animation-duration:${9 + Math.random() * 9}s;animation-delay:${-Math.random() * 18}s`;
      fl.appendChild(h);
    }

    let state = '', waitT = 0;
    const set = (s, extra = {}) => {
      state = s; gate.dataset.state = s; clearTimeout(waitT);
      steps.classList.toggle('hidden', s !== 'manual');
      btn.classList.toggle('hidden', s === 'manual' || s === 'done');
      btn.disabled = s === 'waiting' || s === 'installing';
      note.innerHTML = extra.note || '';
      if (s === 'ready') { txt.textContent = 'Install the app'; sub.textContent = 'free · tiny · works offline'; }
      if (s === 'waiting') { txt.innerHTML = '<span class="ig-spin"></span>Getting it ready…'; sub.textContent = 'one moment, my love'; waitT = setTimeout(() => set('manual'), 3500); }
      if (s === 'installing') { txt.innerHTML = '<span class="ig-spin"></span>Installing…'; sub.textContent = 'it’s landing on your home screen'; }
      if (s === 'manual') steps.innerHTML = manualSteps().map((t, i) => `<li><b class="ig-num">${i + 1}</b><span>${t}</span></li>`).join('');
    };

    const prompt = async () => {
      const ev = window.__bip; if (!ev) return set('manual');
      window.__bip = null; set('installing');
      try {
        ev.prompt();
        const { outcome } = await ev.userChoice;
        if (outcome === 'accepted') { setTimeout(() => state === 'installing' && done(), 7000); return; }
        set(window.__bip ? 'ready' : 'manual', { note: 'Pretty please, Baba <i class="emo">🥺</i> it only takes a second' });
      } catch { set('manual'); }
    };
    // installed = remembered for later visits in the browser tab (storage is shared with the installed app)
    let sure = false;
    const done = (certain = true) => { sure = sure || certain; try { localStorage.setItem('bw-installed', '1'); } catch {} set('done'); };
    btn.onclick = () => { if (state === 'ready') prompt(); };
    // the browser offering an install means it is NOT installed (e.g. she removed it) → offer again
    window.addEventListener('bip-ready', () => { if (state === 'installing' || (state === 'done' && sure)) return; try { localStorage.removeItem('bw-installed'); } catch {} set('ready', { note: note.innerHTML }); });
    window.addEventListener('appinstalled', () => done());

    // already installed earlier? (Chrome on Android can tell us)
    if (navigator.getInstalledRelatedApps) navigator.getInstalledRelatedApps().then(a => { if (a.length && state !== 'done' && state !== 'ready') done(false); }).catch(() => {});

    if (window.__bip) set('ready');
    else if (localStorage.getItem('bw-installed')) done(false);
    else set(IN_APP ? 'manual' : 'waiting');

    // hidden escape hatch: 7 quick taps on the icon
    let taps = 0, tapT = 0;
    $('g-icon').addEventListener('click', () => {
      taps++; clearTimeout(tapT); tapT = setTimeout(() => (taps = 0), 1200);
      if (taps >= 7) { sessionStorage.setItem('bw-browser-ok', '1'); gate.classList.add('g-out'); document.body.classList.remove('gated'); setTimeout(() => gate.remove(), 600); resolve(); }
    });
  });
}
