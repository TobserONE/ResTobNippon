/* Nihon-Pass – Stammdaten
   Challenge-Liste, Präfekturen und Reise-Eckdaten.
   Diese Datei darf gefahrlos bearbeitet werden: Punkte ändern, Aufgaben
   ergänzen oder löschen. Einzige Regel – jede Aufgabe braucht eine
   eindeutige id, sonst verliert der Sync die Häkchen. */

/* Nur ein Platzhalter. Der echte Reisezeitraum wird in der App unter
   Karte -> Einstellungen gesetzt, liegt als Eintrag "meta:reise" im
   Speicher und synchronisiert sich damit auf beide Geräte. So steht in
   dieser Datei - und in einem öffentlichen Repo - kein einziges Datum,
   das etwas über die Reise verrät. */
var REISE = {
  von: '2026-01-01',
  bis: '2026-01-14',
  titel: 'Reise'
};

/* --- Challenge ------------------------------------------------------- */

var KATEGORIEN = [
  { key: 'essen',   icon: '🍜', label: 'Essen & Trinken' },
  { key: 'weg',     icon: '🚄', label: 'Unterwegs' },
  { key: 'kultur',  icon: '⛩️', label: 'Kultur' },
  { key: 'onsen',   icon: '♨️', label: 'Onsen & Ryokan' },
  { key: 'kurios',  icon: '🎮', label: 'Kurios' },
  { key: 'natur',   icon: '🌸', label: 'Natur & Aussicht' },
  { key: 'mut',     icon: '💬', label: 'Mut & Menschen' },
  { key: 'zweit',   icon: '💑', label: 'Zu zweit' },
  { key: 'oktober', icon: '🗺️', label: 'Nur auf eurer Route' }
];

var CHALLENGES = [
  /* 🍜 Essen & Trinken */
  { id: 'ess01', cat: 'essen', pts: 5,  text: 'Ramen im Stehen oder am Tresen gegessen' },
  { id: 'ess02', cat: 'essen', pts: 10, text: 'Ticketautomat vor dem Restaurant bedient (Shokkenki)' },
  { id: 'ess03', cat: 'essen', pts: 5,  text: 'Konbini-Frühstück aus dem 7-Eleven' },
  { id: 'ess04', cat: 'essen', pts: 10, text: 'Onigiri ausgewickelt, ohne dass das Nori reißt' },
  { id: 'ess05', cat: 'essen', pts: 5,  text: 'Sushi vom Fließband' },
  { id: 'ess06', cat: 'essen', pts: 10, text: 'Okonomiyaki oder Takoyaki gegessen' },
  { id: 'ess07', cat: 'essen', pts: 15, text: 'Etwas gegessen, von dem ihr beide nicht wusstet, was es ist' },
  { id: 'ess08', cat: 'essen', pts: 5,  text: 'Matcha in irgendeiner Form' },
  { id: 'ess09', cat: 'essen', pts: 10, text: 'Automatengetränk gekauft, allein nach Dosenoptik ausgewählt' },
  { id: 'ess10', cat: 'essen', pts: 15, text: 'Wagyū probiert' },
  { id: 'ess11', cat: 'essen', pts: 15, text: 'Izakaya-Abend mit mindestens 5 kleinen Tellern' },
  { id: 'ess12', cat: 'essen', pts: 10, text: 'Kaiten-Sushi: Tellerturm von mindestens 10' },
  { id: 'ess13', cat: 'essen', pts: 10, text: 'Ryokan-Frühstück mit Fisch und Reis' },
  { id: 'ess14', cat: 'essen', pts: 5,  text: 'Sake oder Umeshu probiert' },
  { id: 'ess15', cat: 'essen', pts: 10, text: 'Süßigkeit gekauft, deren Geschmack ihr erst beim Essen erfahren habt' },

  /* 🚄 Unterwegs */
  { id: 'weg01', cat: 'weg', pts: 5,  text: 'Shinkansen gefahren' },
  { id: 'weg02', cat: 'weg', pts: 15, text: 'Mit der Hakone-Tozan-Bahn durch die Spitzkehren gefahren' },
  { id: 'weg03', cat: 'weg', pts: 5,  text: 'IC-Karte aufgeladen und benutzt' },
  { id: 'weg04', cat: 'weg', pts: 10, text: 'Einmal komplett falsch eingestiegen – und es überlebt' },
  { id: 'weg05', cat: 'weg', pts: 15, text: 'Yamanote in der Rush Hour' },
  { id: 'weg06', cat: 'weg', pts: 10, text: 'Ekiben im Zug gegessen' },
  { id: 'weg07', cat: 'weg', pts: 10, text: 'Bus gefahren: hinten rein, vorne zahlen' },
  { id: 'weg08', cat: 'weg', pts: 5,  text: 'Taxi mit automatischer Tür' },
  { id: 'weg09', cat: 'weg', pts: 10, text: 'Fähre oder Boot genommen' },
  { id: 'weg10', cat: 'weg', pts: 10, text: 'Fahrrad geliehen' },

  /* ⛩️ Kultur */
  { id: 'kul01', cat: 'kultur', pts: 10, text: 'Goshuin-Buch gekauft' },
  { id: 'kul02', cat: 'kultur', pts: 10, text: 'Erstes Goshuin gestempelt' },
  { id: 'kul03', cat: 'kultur', pts: 20, text: 'Fünf verschiedene Goshuin gesammelt' },
  { id: 'kul04', cat: 'kultur', pts: 10, text: 'Omikuji gezogen – bei schlechtem Los korrekt angebunden' },
  { id: 'kul05', cat: 'kultur', pts: 10, text: 'Am Schrein richtig gebetet (2× verbeugen, 2× klatschen, 1× verbeugen)' },
  { id: 'kul06', cat: 'kultur', pts: 10, text: 'Temizuya-Reinigung korrekt durchgeführt' },
  { id: 'kul07', cat: 'kultur', pts: 10, text: 'Ema-Täfelchen beschriftet und aufgehängt' },
  { id: 'kul08', cat: 'kultur', pts: 10, text: 'Burg von innen besichtigt' },
  { id: 'kul09', cat: 'kultur', pts: 10, text: 'Museum oder Ausstellung' },
  { id: 'kul10', cat: 'kultur', pts: 15, text: 'Geiko oder Maiko gesehen – ohne zu fotografieren' },
  { id: 'kul11', cat: 'kultur', pts: 15, text: 'Zen-Garten: 10 Minuten schweigend davorgesessen' },

  /* ♨️ Onsen & Ryokan */
  { id: 'ons01', cat: 'onsen', pts: 15, text: 'Onsen besucht' },
  { id: 'ons02', cat: 'onsen', pts: 20, text: 'Rotenburo (Außenbad)' },
  { id: 'ons03', cat: 'onsen', pts: 15, text: 'Eine Nacht auf dem Futon im Ryokan' },
  { id: 'ons04', cat: 'onsen', pts: 10, text: 'Yukata getragen' },
  { id: 'ons05', cat: 'onsen', pts: 5,  text: 'Ashiyu (Fußbad)' },
  { id: 'ons06', cat: 'onsen', pts: 20, text: 'Sentō statt Touristen-Onsen' },

  /* 🎮 Kurios */
  { id: 'kur01', cat: 'kurios', pts: 15, text: 'Karaoke gesungen' },
  { id: 'kur02', cat: 'kurios', pts: 5,  text: 'Gachapon-Automat gedreht' },
  { id: 'kur03', cat: 'kurios', pts: 10, text: 'Purikura-Fotos gemacht' },
  { id: 'kur04', cat: 'kurios', pts: 10, text: 'Katzen-, Eulen- oder Igelcafé' },
  { id: 'kur05', cat: 'kurios', pts: 10, text: 'Pachinko-Halle betreten und die Lautstärke ausgehalten' },
  { id: 'kur06', cat: 'kurios', pts: 10, text: 'Depachika im Kaufhaus-Untergeschoss durchquert' },
  { id: 'kur07', cat: 'kurios', pts: 10, text: 'Don Quijote nachts besucht' },
  { id: 'kur08', cat: 'kurios', pts: 5,  text: 'Toilette mit mehr als sechs Knöpfen benutzt' },
  { id: 'kur09', cat: 'kurios', pts: 10, text: 'Absurdesten Automaten der Reise gefunden (Foto!)' },
  { id: 'kur10', cat: 'kurios', pts: 20, text: 'Kranautomat: tatsächlich etwas gewonnen' },
  { id: 'kur11', cat: 'kurios', pts: 10, text: 'In einer Spielhalle gespielt' },

  /* 🌸 Natur & Aussicht */
  { id: 'nat01', cat: 'natur', pts: 15, text: 'Den Fuji mit eigenen Augen gesehen – Hakone ist eure beste Chance' },
  { id: 'nat02', cat: 'natur', pts: 10, text: 'Sonnenauf- oder -untergang bewusst angeschaut' },
  { id: 'nat03', cat: 'natur', pts: 10, text: 'Bambuswald' },
  { id: 'nat04', cat: 'natur', pts: 10, text: 'Tierbegegnung (Nara-Rehe, Affen, Inselkatzen)' },
  { id: 'nat05', cat: 'natur', pts: 10, text: 'Nachts über eine Stadt geschaut' },
  { id: 'nat06', cat: 'natur', pts: 15, text: 'Die erste rote Ahornblatt-Färbung entdeckt' },

  /* 💬 Mut & Menschen */
  { id: 'mut01', cat: 'mut', pts: 15, text: 'Ein Gespräch nur mit Händen und Füßen geführt' },
  { id: 'mut02', cat: 'mut', pts: 15, text: 'Auf Japanisch nach dem Weg gefragt' },
  { id: 'mut03', cat: 'mut', pts: 10, text: 'Von Einheimischen angesprochen worden' },
  { id: 'mut04', cat: 'mut', pts: 5,  text: 'Bestellt, indem ihr auf die Plastikauslage gezeigt habt' },
  { id: 'mut05', cat: 'mut', pts: 20, text: 'Einer Empfehlung von Einheimischen gefolgt' },

  /* 💑 Zu zweit */
  { id: 'zwe01', cat: 'zweit', pts: 20, text: 'An jedem Übernachtungsort ein Foto in derselben Pose' },
  { id: 'zwe02', cat: 'zweit', pts: 25, text: 'Einen ganzen Tag ohne Google Maps navigiert' },
  { id: 'zwe03', cat: 'zweit', pts: 20, text: 'Jeder bestellt für den anderen blind ein Essen' },
  { id: 'zwe04', cat: 'zweit', pts: 15, text: 'Gegenseitig ein Omamori geschenkt' },
  { id: 'zwe05', cat: 'zweit', pts: 15, text: 'Ein japanisches Wort gelernt und danach täglich benutzt' },
  { id: 'zwe06', cat: 'zweit', pts: 25, text: 'Ein Tag komplett ohne Plan' },

  /* 🗺️ Nur auf eurer Route */
  { id: 'okt01', cat: 'oktober', pts: 15, text: 'Ein Matsuri oder Straßenfest erwischt' },
  { id: 'okt02', cat: 'oktober', pts: 25, text: 'Das schwimmende Torii von Miyajima bei Flut gesehen' }
];

/* Ränge – Schwellen auf den Gesamt-Punktestand des Teams */
var RAENGE = [
  { min: 0,   icon: '🌱', name: 'Gaijin',   sub: 'gerade gelandet' },
  { min: 150, icon: '🥉', name: 'Kōhai',    sub: 'Neulinge' },
  { min: 300, icon: '🥈', name: 'Tabibito', sub: 'Reisende' },
  { min: 450, icon: '🥇', name: 'Tsū',      sub: 'Kenner' },
  { min: 600, icon: '💎', name: 'Senpai',   sub: 'fast schon Einheimische' },
  { min: 860, icon: '👑', name: 'Tennō',    sub: 'alles geschafft' }
];

/* --- Kasse ----------------------------------------------------------- */

var AUSGABE_KATEGORIEN = [
  { key: 'essen',     icon: '🍜', label: 'Essen' },
  { key: 'transport', icon: '🚄', label: 'Transport' },
  { key: 'hotel',     icon: '🏨', label: 'Übernachtung' },
  { key: 'eintritt',  icon: '⛩️', label: 'Eintritt' },
  { key: 'shopping',  icon: '🛍️', label: 'Shopping' },
  { key: 'sonstiges', icon: '💴', label: 'Sonstiges' }
];

/* --- Präfekturen ------------------------------------------------------
   col/row bilden ein grobes Kachelraster in Japan-Form (14 × 12). */

var PRAEFEKTUREN = [
  { id: 'hokkaido',  name: 'Hokkaidō',  col: 13, row: 0 },
  { id: 'aomori',    name: 'Aomori',    col: 12, row: 2 },
  { id: 'akita',     name: 'Akita',     col: 11, row: 3 },
  { id: 'iwate',     name: 'Iwate',     col: 12, row: 3 },
  { id: 'yamagata',  name: 'Yamagata',  col: 11, row: 4 },
  { id: 'miyagi',    name: 'Miyagi',    col: 12, row: 4 },
  { id: 'niigata',   name: 'Niigata',   col: 10, row: 5 },
  { id: 'fukushima', name: 'Fukushima', col: 11, row: 5 },
  { id: 'ishikawa',  name: 'Ishikawa',  col: 8,  row: 6 },
  { id: 'toyama',    name: 'Toyama',    col: 9,  row: 6 },
  { id: 'nagano',    name: 'Nagano',    col: 10, row: 6 },
  { id: 'gunma',     name: 'Gunma',     col: 11, row: 6 },
  { id: 'tochigi',   name: 'Tochigi',   col: 12, row: 6 },
  { id: 'ibaraki',   name: 'Ibaraki',   col: 13, row: 6 },
  { id: 'kyoto',     name: 'Kyōto',     col: 6,  row: 7 },
  { id: 'shiga',     name: 'Shiga',     col: 7,  row: 7 },
  { id: 'fukui',     name: 'Fukui',     col: 8,  row: 7 },
  { id: 'gifu',      name: 'Gifu',      col: 9,  row: 7 },
  { id: 'yamanashi', name: 'Yamanashi', col: 10, row: 7 },
  { id: 'saitama',   name: 'Saitama',   col: 11, row: 7 },
  { id: 'tokyo',     name: 'Tōkyō',     col: 12, row: 7 },
  { id: 'chiba',     name: 'Chiba',     col: 13, row: 7 },
  { id: 'tottori',   name: 'Tottori',   col: 4,  row: 7 },
  { id: 'shimane',   name: 'Shimane',   col: 3,  row: 7 },
  { id: 'hyogo',     name: 'Hyōgo',     col: 5,  row: 8 },
  { id: 'osaka',     name: 'Ōsaka',     col: 6,  row: 8 },
  { id: 'nara',      name: 'Nara',      col: 7,  row: 8 },
  { id: 'mie',       name: 'Mie',       col: 8,  row: 8 },
  { id: 'aichi',     name: 'Aichi',     col: 9,  row: 8 },
  { id: 'shizuoka',  name: 'Shizuoka',  col: 10, row: 8 },
  { id: 'kanagawa',  name: 'Kanagawa',  col: 11, row: 8 },
  { id: 'okayama',   name: 'Okayama',   col: 4,  row: 8 },
  { id: 'hiroshima', name: 'Hiroshima', col: 3,  row: 8 },
  { id: 'yamaguchi', name: 'Yamaguchi', col: 2,  row: 8 },
  { id: 'wakayama',  name: 'Wakayama',  col: 7,  row: 9 },
  { id: 'tokushima', name: 'Tokushima', col: 5,  row: 9 },
  { id: 'kagawa',    name: 'Kagawa',    col: 4,  row: 9 },
  { id: 'ehime',     name: 'Ehime',     col: 3,  row: 9 },
  { id: 'kochi',     name: 'Kōchi',     col: 4,  row: 10 },
  { id: 'fukuoka',   name: 'Fukuoka',   col: 2,  row: 9 },
  { id: 'saga',      name: 'Saga',      col: 1,  row: 9 },
  { id: 'nagasaki',  name: 'Nagasaki',  col: 0,  row: 9 },
  { id: 'oita',      name: 'Ōita',      col: 3,  row: 10 },
  { id: 'kumamoto',  name: 'Kumamoto',  col: 2,  row: 10 },
  { id: 'miyazaki',  name: 'Miyazaki',  col: 3,  row: 11 },
  { id: 'kagoshima', name: 'Kagoshima', col: 2,  row: 11 },
  { id: 'okinawa',   name: 'Okinawa',   col: 0,  row: 11 }
];

/* --- Programm-Typen für die Timeline --------------------------------- */

var PLAN_TYPEN = [
  { key: 'flug',     icon: '✈️', label: 'Flug' },
  { key: 'zug',      icon: '🚄', label: 'Zug' },
  { key: 'hotel',    icon: '🏨', label: 'Hotel' },
  { key: 'transfer', icon: '🚌', label: 'Transfer' },
  { key: 'aktivitaet', icon: '📍', label: 'Programm' },
  { key: 'notiz',    icon: '📝', label: 'Notiz' }
];
