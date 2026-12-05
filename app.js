// The engine of Kottens memory, built on the grund starter's engine: progress on the device, sound made in
// the browser, recorded lines, play data for the maker. On top: a memory board that grows, ljud-memory and
// Kotten as a gentle player who takes turns. The words and pictures are in tasks.js.
import { APP, THEMES, LINES, TEXT } from './tasks.js';

const $ = (id) => document.getElementById(id);
const screens = ['start', 'play', 'done'];
const show = (name) => {
  screens.forEach((s) => { $(s).hidden = s !== name; });
  $('home').hidden = name === 'start';
  $('pips').hidden = name !== 'play';
};
const wait = (ms) => new Promise((ok) => setTimeout(ok, ms));
const pick = (list) => list[Math.floor(Math.random() * list.length)];
const shuffle = (list) => list.map((v) => [Math.random(), v]).sort((a, b) => a[0] - b[0]).map(([, v]) => v);
const reduced = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

// ---- progress, on this device only (no account, nothing leaves the device) ----
const store = {
  read() {
    try { return JSON.parse(localStorage.getItem(APP.storageKey)) || {}; } catch { return {}; }
  },
  write(patch) {
    try { localStorage.setItem(APP.storageKey, JSON.stringify({ ...this.read(), ...patch })); } catch { /* private mode: play without saving */ }
  },
};

// ---- what the maker learns: anonymous counts through skolappar's snippet (kotten.js), if it is loaded ----
const report = (name, value) => window.skolappar?.event(name, value);

// ---- the revision: from skolappar:version and skolappar:updated in <head> ----
(() => {
  const meta = (name) => document.querySelector(`meta[name="skolappar:${name}"]`)?.content?.trim();
  const at = $('version');
  if (at && meta('version')) at.textContent = `Version ${meta('version')}${meta('updated') ? ` · uppdaterad ${meta('updated')}` : ''}`;
})();

// ---- sound effects: made in the browser, no files ----
let soundOn = store.read().sound !== false;
let audioCtx;
function tone(notes, type = 'sine', volume = 0.12) {
  if (!soundOn) return;
  try {
    audioCtx ||= new (window.AudioContext || window.webkitAudioContext)();
    let at = audioCtx.currentTime;
    for (const [hz, seconds] of notes) {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = type;
      osc.frequency.value = hz;
      gain.gain.setValueAtTime(volume, at);
      gain.gain.exponentialRampToValueAtTime(0.001, at + seconds);
      osc.connect(gain).connect(audioCtx.destination);
      osc.start(at);
      osc.stop(at + seconds);
      at += seconds * 0.8;
    }
  } catch { /* no sound on this device: the app works without it */ }
}
const sounds = {
  flip: () => tone([[520, 0.06], [700, 0.07]], 'triangle', 0.08),
  pair: () => tone([[660, 0.1], [880, 0.1], [1175, 0.22]]),
  miss: () => tone([[330, 0.12], [262, 0.2]], 'triangle', 0.08),
  done: () => tone([[523, 0.12], [659, 0.12], [784, 0.12], [1047, 0.32]]),
};
function paintSound() {
  $('sound').textContent = soundOn ? '🔊' : '🔇';
  $('sound').setAttribute('aria-pressed', String(soundOn));
  $('sound').setAttribute('aria-label', soundOn ? 'Ljud på' : 'Ljud av');
}

// ---- recorded lines (ljud/<id>.mp3). say([...ids]) plays them one after the other and resolves when they
// have finished; a new say() cuts the old one short. No browser speech, not even as a fallback. ----
let playing = null;
let sayToken = 0;
function playOne(id, token) {
  return new Promise((ok) => {
    if (!soundOn || token !== sayToken) { ok(); return; }
    const audio = new Audio(`ljud/${id}.mp3`);
    playing = audio;
    let settled = false;
    const end = () => { if (settled) return; settled = true; clearTimeout(guard); if (playing === audio) playing = null; ok(); };
    const guard = setTimeout(end, 9000);
    audio.addEventListener('ended', end);
    audio.addEventListener('error', end);
    audio.addEventListener('pause', end);
    audio.play().catch(end);
  });
}
async function say(...ids) {
  const token = ++sayToken;
  if (playing) { playing.pause(); playing = null; }
  for (const id of ids.flat().filter(Boolean)) {
    if (token !== sayToken) return false;
    await playOne(id, token);
  }
  return token === sayToken;
}
function hush() { sayToken += 1; if (playing) { playing.pause(); playing = null; } }

// ---- choices on the start screen ----
let settings = { mode: 'bild', together: false, size: 0, ...store.read().settings };
function saveSettings() { store.write({ settings }); }

const speakerSvg = `<svg viewBox="0 0 100 100" class="speaker" aria-hidden="true">
  <path d="M18 38 h16 l20 -16 v56 l-20 -16 h-16 z" fill="#3f7d4f" stroke="#24331f" stroke-width="5" stroke-linejoin="round"/>
  <path class="wave w1" d="M64 38 q8 12 0 24" fill="none" stroke="#24331f" stroke-width="6" stroke-linecap="round"/>
  <path class="wave w2" d="M74 28 q16 22 0 44" fill="none" stroke="#24331f" stroke-width="6" stroke-linecap="round"/>
</svg>`;

function buildStart() {
  const themes = $('themes');
  themes.replaceChildren();
  for (const [id, theme] of Object.entries(THEMES)) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'theme';
    b.dataset.theme = id;
    b.setAttribute('aria-label', `Spela memory med ${theme.name.toLowerCase()}`);
    const twins = [theme.cards[1], theme.cards[0], theme.cards[2]].map((c) => `<img src="bilder/${c.key}.svg" alt="">`).join('');
    b.innerHTML = `<span class="theme-pic" aria-hidden="true">${twins}</span><span class="theme-name">${theme.name}</span>`;
    b.addEventListener('click', () => startRound(id));
    themes.append(b);
  }
  document.querySelector('.speaker-pic').innerHTML = speakerSvg;
  for (const b of document.querySelectorAll('.seg-btn')) {
    b.addEventListener('click', () => {
      settings.mode = b.dataset.mode;
      saveSettings();
      paintChoices();
      say(LINES.mode[settings.mode]);
    });
  }
  $('together').addEventListener('click', () => {
    settings.together = !settings.together;
    saveSettings();
    paintChoices();
    say(settings.together ? LINES.together.on : LINES.together.off);
  });
  const sizes = $('sizes');
  for (const n of [0, ...APP.levels]) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'size';
    b.dataset.size = String(n);
    b.textContent = n ? `${n * 2} kort` : 'Själv';
    b.setAttribute('aria-label', n ? `${n * 2} kort, ${n} par` : 'Appen väljer antal kort själv');
    b.addEventListener('click', () => { settings.size = n; saveSettings(); paintChoices(); });
    sizes.append(b);
  }
  paintChoices();
}
function paintChoices() {
  for (const b of document.querySelectorAll('.seg-btn')) b.setAttribute('aria-pressed', String(b.dataset.mode === settings.mode));
  $('together').setAttribute('aria-pressed', String(settings.together));
  for (const b of document.querySelectorAll('.size')) b.setAttribute('aria-pressed', String(Number(b.dataset.size) === settings.size));
}

// ---- today, for the adult ----
const todayKey = () => new Date().toISOString().slice(0, 10);
function paintToday() {
  const t = store.read().today;
  const el = $('today');
  if (!t || t.date !== todayKey() || !t.rounds) {
    el.innerHTML = '<p><b>I dag</b> har ni inte spelat än på den här enheten.</p>';
    return;
  }
  const themes = (t.themes || []).map((k) => THEMES[k]?.name.toLowerCase()).filter(Boolean);
  const modes = [t.modes?.bild ? 'bild-memory' : '', t.modes?.ljud ? 'ljud-memory' : ''].filter(Boolean);
  el.innerHTML = `<p><b>I dag</b> på den här enheten: ${t.rounds} ${t.rounds === 1 ? 'runda' : 'rundor'}, ${t.pairs} par hittade`
    + `${t.together ? `, ${t.together} ${t.together === 1 ? 'runda' : 'rundor'} med turtagning` : ''}.`
    + ` Ord från: ${themes.join(', ')}. Spelat: ${modes.join(' och ')}. Största brädet: ${t.biggest * 2} kort.</p>`;
}
function countToday(r) {
  const saved = store.read().today;
  const t = saved && saved.date === todayKey() ? saved : { date: todayKey(), rounds: 0, pairs: 0, together: 0, themes: [], modes: {}, biggest: 0 };
  t.rounds += 1;
  t.pairs += r.pairs;
  if (r.together) t.together += 1;
  if (!t.themes.includes(r.theme)) t.themes.push(r.theme);
  t.modes[r.mode] = true;
  t.biggest = Math.max(t.biggest, r.pairs);
  store.write({ today: t });
}

// ---- a round: one board ----
let level = Math.max(0, Math.min(store.read().level ?? 0, APP.levels.length - 1)); // index into APP.levels
let lastTheme = null;
let grewTo = false; // the board grew since last time: Kotten says so
let round = null;

// the board is busy while two cards are shown or Kotten plays (aria-busy tells assistive tech and tests)
function setLock(r, on) { r.lock = on; if (round === r) $('board').setAttribute('aria-busy', String(on)); }
function coach(mood) { $('coach-img').src = `bilder/kotten/${mood}.svg`; }
function paintTurn() {
  const turn = $('turn');
  turn.hidden = !round.together;
  if (!round.together) return;
  const mine = round.turn === 'child';
  turn.classList.toggle('kotten', !mine);
  $('turn-who').innerHTML = mine ? '👆' : '<img src="bilder/kotten/granskar.svg" alt="">';
  $('turn-text').textContent = mine ? TEXT.yourTurn : TEXT.myTurn;
  $('board').classList.toggle('waiting', !mine);
}
function paintPips() {
  const pips = $('pips');
  pips.replaceChildren();
  for (let i = 0; i < round.pairs; i++) {
    const p = document.createElement('span');
    const got = i < round.found.length;
    p.className = got ? 'pip full' : 'pip';
    if (got) p.innerHTML = `<img src="bilder/${round.found[i]}.svg" alt="">`;
    pips.append(p);
  }
  pips.setAttribute('aria-valuemax', String(round.pairs));
  pips.setAttribute('aria-valuenow', String(round.found.length));
}

function faceHtml(card) {
  const sound = round.mode === 'ljud' && soundOn && !card.matched;
  return sound ? speakerSvg : `<img src="bilder/${card.key}.svg" alt="">`;
}
function paintCard(card) {
  const b = card.el;
  b.classList.toggle('up', card.up || card.matched);
  b.classList.toggle('matched', card.matched);
  b.querySelector('.face-art').innerHTML = faceHtml(card);
  const label = card.matched ? `${card.word}, ett par` : card.up ? (round.mode === 'ljud' && soundOn ? 'Ett ljudkort' : card.word) : `Kort ${card.index + 1}, vänt nedåt`;
  b.setAttribute('aria-label', label);
}

function startRound(themeId) {
  hush();
  const theme = THEMES[themeId] || THEMES.djur;
  lastTheme = themeId;
  const pairs = settings.size || APP.levels[level];
  const chosen = shuffle(theme.cards).slice(0, pairs);
  const cards = shuffle(chosen.flatMap((c) => [{ ...c }, { ...c }])).map((c, index) => ({ ...c, index, up: false, matched: false, el: null }));
  round = {
    theme: themeId, mode: settings.mode, together: settings.together, pairs, cards,
    first: null, lock: false, turn: 'child', misses: 0, attempts: 0, missesInRow: 0,
    seen: new Set(), kottenKnows: new Map(), found: [],
  };
  const board = $('board');
  board.replaceChildren();
  board.dataset.n = String(cards.length);
  board.setAttribute('aria-busy', 'false');
  for (const card of cards) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'card';
    b.dataset.index = String(card.index);
    b.innerHTML = `<span class="flip"><span class="back" aria-hidden="true"></span><span class="face"><span class="face-art"></span><span class="sign" aria-hidden="true">✓</span></span></span>`;
    b.addEventListener('click', () => childFlips(card));
    card.el = b;
    paintCard(card);
    board.append(b);
  }
  if (!reduced()) {
    // the cards are dealt in, one after the other
    cards.forEach((c, i) => { c.el.style.animationDelay = `${i * 60}ms`; c.el.classList.add('deal'); });
  }
  show('play');
  coach('vantar');
  paintTurn();
  paintPips();
  layout();
  report('round_start');
  report('level', APP.levels.indexOf(pairs) + 1);
  const grew = grewTo;
  grewTo = false;
  say(grew ? LINES.more : null, theme.say, LINES.rule[round.mode]);
}

// Lay the cards out as large as the space allows: try every number of columns, keep the biggest card.
function layout() {
  if (!round || $('play').hidden) return;
  const wrap = $('board-wrap');
  const W = wrap.clientWidth, H = wrap.clientHeight, n = round.cards.length;
  const gap = Math.max(8, Math.min(18, Math.min(W, H) * 0.025));
  let best = { size: 0, cols: 2 };
  for (let cols = 1; cols <= n; cols++) {
    const rows = Math.ceil(n / cols);
    if (rows * cols - n >= cols) continue;
    const size = Math.min((W - gap * (cols - 1)) / cols, (H - gap * (rows - 1)) / rows / 1.0);
    // an even grid (no half-empty row) wins when it is nearly as big
    const even = n % cols === 0 ? 1.3 : 1;
    if (size * even > best.size * (best.even || 1)) best = { size, cols, even };
  }
  const size = Math.floor(Math.min(best.size, 260));
  const board = $('board');
  board.style.gridTemplateColumns = `repeat(${best.cols}, ${size}px)`;
  board.style.gap = `${gap}px`;
  board.style.setProperty('--card', `${size}px`);
}
window.addEventListener('resize', layout);

function flipUp(card, who) {
  card.up = true;
  round.seen.add(card.index);
  // Kotten remembers some of what it sees – not everything, so it is a fair, gentle player
  if (Math.random() < (who === 'kotten' ? 0.8 : 0.55)) round.kottenKnows.set(card.index, card.key);
  paintCard(card);
  card.el.classList.add('talking');
  sounds.flip();
  return say(`w-${card.key}`).finally(() => card.el.classList.remove('talking'));
}

async function childFlips(card) {
  if (!round || round.lock || round.turn !== 'child' || card.up || card.matched) return;
  card.el.classList.remove('glow');
  if (!round.first) {
    round.first = card;
    const spoken = flipUp(card, 'child');
    if (round.missesInRow >= 2) {
      // two misses in a row: Kotten shows where the other card is
      const partner = round.cards.find((c) => c !== card && c.key === card.key);
      partner.el.classList.add('glow');
      coach('granskar');
      report('hint');
      await spoken;
      if (round.first === card) say(LINES.show);
    }
    return;
  }
  const r = round;
  const first = r.first;
  r.first = null;
  setLock(r, true);
  r.attempts += 1;
  await flipUp(card, 'child');
  await wait(250);
  if (round !== r) return;
  if (first.key === card.key) {
    await pairFound(first, card, 'child');
  } else {
    round.misses += 1;
    round.missesInRow += 1;
    const partner = round.cards.find((c) => c !== first && c.key === first.key);
    const remembered = round.seen.has(partner.index) && partner !== card;
    await miss(first, card, remembered ? partner : null);
  }
  if (round !== r) return;
  if (allFound()) { finish(); return; }
  if (r.together) await kottenTurn();
  if (round !== r || r.finished) return;
  setLock(r, false);
}

async function pairFound(a, b, who) {
  a.matched = b.matched = true;
  a.up = b.up = false;
  for (const c of [a, b]) { c.el.classList.remove('glow'); paintCard(c); c.el.classList.add('hooray'); }
  round.found.push(a.key);
  round.kottenKnows.delete(a.index); round.kottenKnows.delete(b.index);
  sounds.pair();
  paintPips();
  coach(who === 'kotten' ? 'gillar' : 'godkand');
  if (who === 'child') { round.missesInRow = 0; await say(pick(LINES.pair)); }
  else await say(allFound() ? null : LINES.kottenPair);
  await wait(300);
}

async function miss(a, b, partner) {
  sounds.miss();
  for (const c of [a, b]) c.el.classList.add('nope');
  if (partner) partner.el.classList.add('wiggle');
  coach('forsok');
  if (partner) report('hint');
  const r = round;
  await say(partner ? LINES.missRemember : LINES.miss);
  await wait(soundOn ? 500 : 1400);
  if (round !== r) return;
  for (const c of [a, b]) { c.up = false; c.el.classList.remove('nope', 'glow'); paintCard(c); }
  for (const c of round.cards) c.el.classList.remove('wiggle', 'glow');
  coach('vantar');
}

// Kotten's turn: it flips two cards. It uses what it remembers, but not always, and never says anything
// about the child's misses.
async function kottenTurn() {
  const r = round;
  if (!r || allFound()) return;
  r.turn = 'kotten';
  paintTurn();
  coach('granskar');
  await say(LINES.myTurn);
  await wait(400);
  if (round !== r) return;
  const down = round.cards.filter((c) => !c.matched && !c.up);
  const known = down.filter((c) => round.kottenKnows.has(c.index));
  let first;
  let second;
  const knownPair = known.find((c) => known.some((d) => d !== c && d.key === c.key));
  if (knownPair && Math.random() < 0.75) {
    first = knownPair;
    second = known.find((d) => d !== first && d.key === first.key);
  } else {
    // a new card first (one nobody has turned yet), so Kotten explores instead of repeating a miss
    const unseen = down.filter((c) => !round.seen.has(c.index));
    const fresh = down.filter((c) => !round.kottenKnows.has(c.index));
    first = pick(unseen.length ? unseen : fresh.length ? fresh : down);
  }
  await flipUp(first, 'kotten');
  await wait(450);
  if (round !== r) return;
  if (!second) {
    const partnerKnown = down.find((c) => c !== first && c.key === first.key && round.kottenKnows.has(c.index));
    if (partnerKnown && Math.random() < 0.75) second = partnerKnown;
    else {
      const others = down.filter((c) => c !== first);
      const unseen = others.filter((c) => !round.seen.has(c.index));
      const rest = others.filter((c) => !round.kottenKnows.has(c.index));
      second = pick(unseen.length ? unseen : rest.length ? rest : others);
    }
  }
  await flipUp(second, 'kotten');
  await wait(300);
  if (round !== r) return;
  if (first.key === second.key) {
    await pairFound(first, second, 'kotten');
  } else {
    sounds.miss();
    for (const c of [first, second]) c.el.classList.add('nope');
    await say(LINES.kottenMiss);
    await wait(soundOn ? 400 : 1400);
    if (round !== r) return;
    for (const c of [first, second]) { c.up = false; c.el.classList.remove('nope'); paintCard(c); }
  }
  if (round !== r) return;
  if (allFound()) { finish(); return; }
  round.turn = 'child';
  coach('vantar');
  paintTurn();
}

const allFound = () => !!round && round.cards.every((c) => c.matched);

function finish() {
  if (round.finished) return;
  round.finished = true;
  setLock(round, true);
  const r = round;
  const percent = Math.round((r.pairs / Math.max(r.pairs, r.attempts || r.pairs)) * 100);
  report('round_done', r.together ? 100 : percent);
  countToday(r);
  // the board grows when it went well and gets smaller when it was hard (only when the app chooses)
  if (!settings.size) {
    const before = level;
    if (r.misses <= r.pairs + 1 && level < APP.levels.length - 1) level += 1;
    else if (r.misses > r.pairs * 3 && level > 0) level -= 1;
    if (level > before) grewTo = true;
    store.write({ level });
  }
  setTimeout(() => {
    const found = $('found');
    found.replaceChildren();
    r.found.forEach((key, i) => {
      const s = document.createElement('span');
      s.className = 'found-pair';
      s.style.animationDelay = `${300 + i * 140}ms`;
      s.innerHTML = `<img src="bilder/${key}.svg" alt=""><img src="bilder/${key}.svg" alt="">`;
      s.setAttribute('aria-label', r.cards.find((c) => c.key === key).word);
      found.append(s);
    });
    const burst = $('burst');
    burst.replaceChildren();
    if (!reduced()) {
      const colours = ['#f4b400', '#3f7d4f', '#e86a5c', '#4a8fd6', '#a367c9'];
      for (let i = 0; i < 18; i++) {
        const d = document.createElement('span');
        const a = (i / 18) * Math.PI * 2;
        d.style.setProperty('--dx', `${Math.cos(a) * (8 + (i % 3) * 3)}em`);
        d.style.setProperty('--dy', `${Math.sin(a) * (7 + (i % 2) * 3)}em`);
        d.style.background = colours[i % colours.length];
        burst.append(d);
      }
    }
    show('done');
    sounds.done();
    say(r.together ? LINES.doneTogether : LINES.done);
  }, 700);
}

// ---- wiring ----
buildStart();
paintSound();
paintToday();
$('hello').addEventListener('click', () => say(LINES.hello));
$('repeat').addEventListener('click', () => {
  if (!round) return;
  if (round.together && round.turn === 'kotten') return;
  say(LINES.rule[round.mode]);
});
$('again').addEventListener('click', () => startRound(lastTheme));
$('others').addEventListener('click', goHome);
$('home').addEventListener('click', goHome);
$('adult').addEventListener('toggle', paintToday);
function goHome() {
  hush();
  if (round) round.lock = true;
  round = null;
  paintToday();
  show('start');
}
$('sound').addEventListener('click', () => {
  soundOn = !soundOn;
  store.write({ sound: soundOn });
  if (!soundOn) { hush(); report('sound_off'); }
  paintSound();
  // ljud-memory needs sound: without it the cards show their pictures
  if (round) round.cards.forEach(paintCard);
});
