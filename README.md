# Kottens memory – vänd korten och hitta paren

Memory för förskolan: vänd två kort och hitta paren – djur, frukt, fordon och skogen. Varje kort säger sitt ord, och Kotten kan spela med.

![Kottens memory – vänd korten och hitta paren](https://www.skolappar.org/images/5467b225330e741c11e8a413394a6846.png)

**Spela:** https://kottenmemory.skolappar.org · **På Skolappar:** [skolappar.org/app/kottenmemory](https://www.skolappar.org/app/kottenmemory) · öppen källkod (MIT)

## Om appen

Klassiskt memory för 3–5-åringar med stora bildkort och fyra kortlekar: djur, frukt, fordon och skogen. Varje kort säger sitt ord när det vänds, så barnet lär sig namnen medan det spelar, och inget behöver läsas. Brädet börjar med 2 par och växer till 3, 4 och 6 par när det går bra. I ljud-memory visar korten bara en högtalare och barnet hittar paren med örat. Om man vill spelar Kotten med och ni turas om – utan tid och utan poäng. Gratis, ingen reklam och inga köp.

## Läroplanen

Kottens memory är gjord för förskolan och utgår från förskolans läroplan, Lpfö 18.

- **Minne och koncentration** – keep attention on the board and remember where a picture lay; learning
  through play.
- **Ordförråd och begrepp** – each card says its word (”ett nyanserat talspråk, ordförråd och begrepp”):
  names of animals, fruit, vehicles and things in the forest.
- **Att lyssna** – ljud-memory is played by ear.
- **Turtagning och regler** – with Kotten playing along the child takes turns (”förmåga att fungera enskilt
  och i grupp … ta ansvar för gemensamma regler”).

`curriculum.json` is `[]`: förskolan has no centralt innehåll.

## Om Skolappar

Kottens memory är en av apparna på [Skolappar](https://www.skolappar.org) – enkla pedagogiska appar som föräldrar bygger för att göra lärande tillgängligt för alla barn. Apparna följer svensk läroplan (Lpfö 18 för förskolan, Lgr22 för grundskolan), är gratis att använda och är öppen källkod. Kottens memory körs på [Shipholm](https://shipholm.com), som driftar appar på servrar i EU.

## Play

- Start: Kotten says hello. Four big picture buttons choose the cards; two toggles choose Bilder/Ljud and
  whether Kotten plays along (each toggle says what it does). A calm line for the adult says what it trains.
- A board: tap two cards. Same → they stay up with a ✓ and a green frame, a pip in the top bar fills with
  the picture. Different → a gentle line, the cards shake and turn back; if the first card's partner was
  seen before it wiggles ("Kommer du ihåg var de låg?"). After two misses in a row Kotten shows where the
  other card lies (it glows) – reported as `hint`.
- With Kotten: strict turns (one try each), the board dims on Kotten's turn, Kotten (granskar) flips two
  cards and says so kindly; it never comments on the child's tries.
- End of a board: Kotten jublar, the pairs found pop up, "En gång till" (same cards, maybe a bigger board –
  Kotten says "Nu blir det fler kort!") or "Andra kort".
- För vuxna: what it trains, how to play and talk about it, "I dag" (rounds, pairs, themes, modes, biggest
  board – from this device), a choice of board size (Själv/4/6/8/12 kort), "Gratis – ingen reklam, inga
  köp, inget sparas utanför enheten", the voice attribution.

## Files

- `tasks.js` – the four card sets, board sizes, line ids. `app.js` – the engine, built on the grund
  starter's (store, report, Web Audio tones, recorded lines) with the memory board, ljud-memory and Kotten's
  turns. `style.css`, `index.html`.
- `ljud/` – 48 recorded lines (Shipholm `speak`, voice omni), listed in `ljud/lines.json`.
- `bilder/` – Kotten (official, from skolappar.org/kotten), card pictures: reused from earlier förskola apps
  (rimkotten, arstiderna, kottenstadar) plus new ones from Shipholm `draw`; `baksida.svg` (card back) and
  `icon.svg` are hand-drawn.
- Play data: `round_start`, `level` (1–4 = 2/3/4/6 pairs), `hint`, `round_done` (percent: pairs ÷ tries;
  100 when played together), `sound_off`.
- Saved on the device only (`localStorage` key `kottenmemory`): level, sound, choices, today's summary.

## Bygg en egen app

Koppla din AI-agent (Claude, ChatGPT, Cursor med flera) till `https://www.skolappar.org/mcp`. Agenten får byggguiden, färdiga startmallar, maskoten Kotten och kontrollerna, och den skickar in den färdiga appen för granskning.

Appen kan publiceras var som helst med en publik https-adress. [Shipholm](https://shipholm.com) är gjort för det: agenten publicerar i ett steg, varje push till `main` blir en ny version och appen körs i Europa.

## Licens

Koden är öppen källkod under MIT-licensen – se [LICENSE](LICENSE).
