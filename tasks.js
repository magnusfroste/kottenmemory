// THE CONTENT OF THE APP: the four sets of cards, the board sizes and the recorded lines.
// app.js is the engine (rounds, turns, sound, progress on the device) and knows nothing about the words.
//
// Every card has
//   key   its id: the picture is bilder/<key>.svg and the spoken word ljud/w-<key>.mp3
//   word  what the card is called (for aria-label and the adult; the child hears it)

export const APP = {
  title: 'Kottens memory',
  storageKey: 'kottenmemory', // progress is kept on this device under this name
  levels: [2, 3, 4, 6],       // pairs on the board: start with 2 (4 cards), grow when it goes well
};

export const THEMES = {
  djur: {
    name: 'Djur', say: 't-djur', cover: 'katt',
    cards: [
      { key: 'katt', word: 'en katt' },
      { key: 'mus', word: 'en mus' },
      { key: 'elefant', word: 'en elefant' },
      { key: 'ko', word: 'en ko' },
      { key: 'krokodil', word: 'en krokodil' },
      { key: 'fjaril', word: 'en fjäril' },
    ],
  },
  frukt: {
    name: 'Frukt', say: 't-frukt', cover: 'apple',
    cards: [
      { key: 'apple', word: 'ett äpple' },
      { key: 'banan', word: 'en banan' },
      { key: 'blabar', word: 'blåbär' },
      { key: 'paron', word: 'ett päron' },
      { key: 'apelsin', word: 'en apelsin' },
      { key: 'jordgubbe', word: 'en jordgubbe' },
    ],
  },
  fordon: {
    name: 'Fordon', say: 't-fordon', cover: 'bil',
    cards: [
      { key: 'bil', word: 'en bil' },
      { key: 'cykel', word: 'en cykel' },
      { key: 'bat', word: 'en båt' },
      { key: 'buss', word: 'en buss' },
      { key: 'tag', word: 'ett tåg' },
      { key: 'traktor', word: 'en traktor' },
    ],
  },
  skogen: {
    name: 'Skogen', say: 't-skogen', cover: 'kotte',
    cards: [
      { key: 'kotte', word: 'en kotte' },
      { key: 'svamp', word: 'en svamp' },
      { key: 'ekorre', word: 'en ekorre' },
      { key: 'igelkott', word: 'en igelkott' },
      { key: 'lov', word: 'ett löv' },
      { key: 'sten', word: 'en sten' },
    ],
  },
};

// The recorded lines (ljud/<id>.mp3, ljud/lines.json has the text). Several ids = Kotten picks one, for variety.
export const LINES = {
  hello: 'hej',
  rule: { bild: 'regel-bild', ljud: 'regel-ljud' },
  mode: { bild: 'lage-bild', ljud: 'lage-ljud' },
  together: { on: 'med-kotten', off: 'utan-kotten' },
  pair: ['par-1', 'par-2', 'par-3'],
  miss: 'miss-1',
  missRemember: 'miss-2', // when the other card had been seen before
  show: 'visa',
  yourTurn: 'din-tur',
  myTurn: 'min-tur',
  kottenPair: 'kotten-par',
  kottenMiss: 'kotten-miss',
  done: 'klar',
  doneTogether: 'klar-tillsammans',
  more: 'fler',
};

export const TEXT = {
  // shown under Kotten for the adult; the child hears the same thing
  rule: { bild: 'Vänd två kort. Hitta två likadana bilder.', ljud: 'Vänd två kort och lyssna. Hitta två som låter likadant.' },
  yourTurn: 'Din tur',
  myTurn: 'Kottens tur',
};
