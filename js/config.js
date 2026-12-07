// Global tuning + shared helpers
export const CFG = {
  WORLD_R: 3200,
  FOOD_TARGET: 2600,
  FOOD_MAX: 4200,
  BOTS: { easy: 16, normal: 20, hard: 30 },
  FAKE_ONLINE: 120,
  START_W: 20,
  BASE_SPEED: 205,
  BOOST_MULT: 2.0,
  MIN_BOOST_W: 20,
  TIMED_SECS: 300,
  REVIVE_COST: 30,
  ORBS: 14,
  TREASURES: 10,
};

// Worm sizing
export const radiusOf = w => 11 + 1.75 * Math.pow(Math.max(w, 1), 0.31);
export const segCountOf = w => Math.min(420, Math.round(10 + 2.1 * Math.sqrt(Math.max(w, 1))));
export const turnRateOf = r => Math.max(2.6, 6.2 - (r - 16) * 0.12);

export const TOGETHER_SINCE = new Date(2025, 7, 9); // 9 Aug 2025 — her birthday too

export const BOT_NAMES = ['Sweetie','Honeybun','Cupcake','Mochi','Boba','Pumpkin','Snuggles','Lovebug','Sugarplum','Peaches',
  'Dumpling','Bubbles','Marshmallow','Cuddles','Pookie','Jellybean','Momo','Tofu','Biscuit','Muffin','Teddy','Angel',
  'Sunshine','Starlight','Cherry','Cocoa','Waffles','Nugget','Button','Blossom','Petal','Twinkle','Puddin','Bean',
  'Sprinkles','Caramel','Cinnamon','Honey','Kiwi','Mango','Pudding','Bunny','Duckling','Dimples','Smoochie','Butterscotch',
  'Gummy','Popcorn','Lychee','Taro','Matcha','Sakura','Velvet','Truffle','Cookie','Panda','Kitten','Snowball','Cutie Pie','Babycakes'];

// Sweet lines popped when she eats a love note (edit freely)
export const LOVE_NOTES = [
  'Betu loves you 💕', 'You are my favorite person 💗', 'Mingalaba, my love 🌸', 'Miss you every single day',
  'You + me = 💞', 'Can\'t wait to hug you for real', 'You\'re so cute, Baba 🥺', 'Eat well, my baby 🍛',
  'Distance means nothing 🌏', 'My heart is yours', 'Thank you for choosing me', 'You make my days brighter ☀️',
  'Forever your Betu', 'Happy monthversary 💝', 'You are my home', 'Smile, you look so pretty 😊',
  'One day, no more screens 💌', 'I\'m so proud of you', 'Sending 1000 kisses 😘', 'You + glasses = perfect 🤓',
];

export const rnd = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a);
export const rint = (a, b) => Math.floor(rnd(a, b + 1));
export const pick = arr => arr[(Math.random() * arr.length) | 0];
export const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
export const lerp = (a, b, t) => a + (b - a) * t;
export const TAU = Math.PI * 2;
export const angDiff = (a, b) => { let d = (b - a) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; };
export const fmtTime = s => { s = Math.max(0, Math.floor(s)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
