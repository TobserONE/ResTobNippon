/* Nihon-Pass – Stammdaten
   Challenge-Liste, Präfekturen und Reise-Eckdaten.
   Diese Datei darf gefahrlos bearbeitet werden: Punkte ändern, Aufgaben
   ergänzen oder löschen. Einzige Regel – jede Aufgabe braucht eine
   eindeutige id, sonst verliert der Sync die Häkchen. */

/* Nur ein Platzhalter. Der echte Reisezeitraum wird in der App unter
   Infos -> Einstellungen gesetzt, liegt als Eintrag "meta:reise" im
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

/* --- Orte für den Tageskopf ------------------------------------------ */

/* Erkennt aus Hoteltitel und -adresse, wo ihr an einem Tag seid. Bewusst
   eine breite Liste gängiger Reiseziele – so verrät die Datei nicht, welche
   Route ihr tatsächlich fahrt. Reihenfolge zählt: der erste Treffer gewinnt. */
var ORTE = [
  { muster: /hakone/i,          name: 'Hakone',        kanji: '箱根', lat: 35.247, lon: 139.027 },
  { muster: /kawaguchi/i,       name: 'Kawaguchiko',   kanji: '河口湖', lat: 35.497, lon: 138.755 },
  { muster: /kamakura/i,        name: 'Kamakura',      kanji: '鎌倉', lat: 35.319, lon: 139.550 },
  { muster: /nikk?o/i,          name: 'Nikkō',         kanji: '日光', lat: 36.720, lon: 139.698 },
  { muster: /yokohama/i,        name: 'Yokohama',      kanji: '横浜', lat: 35.444, lon: 139.638 },
  { muster: /narita/i,          name: 'Narita',        kanji: '成田', lat: 35.776, lon: 140.318 },
  { muster: /t[oō]k[iy][oō]/i,  name: 'Tokio',         kanji: '東京', lat: 35.681, lon: 139.767 },
  { muster: /ky[oō]to/i,        name: 'Kyoto',         kanji: '京都', lat: 35.011, lon: 135.768 },
  { muster: /nara\b/i,          name: 'Nara',          kanji: '奈良', lat: 34.685, lon: 135.805 },
  { muster: /[oō]saka/i,        name: 'Osaka',         kanji: '大阪', lat: 34.694, lon: 135.502 },
  { muster: /kobe/i,            name: 'Kōbe',          kanji: '神戸', lat: 34.690, lon: 135.196 },
  { muster: /himeji/i,          name: 'Himeji',        kanji: '姫路', lat: 34.815, lon: 134.685 },
  { muster: /miyajima/i,        name: 'Miyajima',      kanji: '宮島', lat: 34.296, lon: 132.320 },
  { muster: /hiroshima/i,       name: 'Hiroshima',     kanji: '広島', lat: 34.385, lon: 132.455 },
  { muster: /nagoya/i,          name: 'Nagoya',        kanji: '名古屋', lat: 35.181, lon: 136.906 },
  { muster: /kanazawa/i,        name: 'Kanazawa',      kanji: '金沢', lat: 36.561, lon: 136.656 },
  { muster: /takayama/i,        name: 'Takayama',      kanji: '高山', lat: 36.146, lon: 137.252 },
  { muster: /fukuoka/i,         name: 'Fukuoka',       kanji: '福岡', lat: 33.590, lon: 130.402 },
  { muster: /sapporo/i,         name: 'Sapporo',       kanji: '札幌', lat: 43.062, lon: 141.354 },
  { muster: /okinawa|naha/i,    name: 'Okinawa',       kanji: '沖縄', lat: 26.212, lon: 127.681 }
];

/* --- Infos ----------------------------------------------------------- */

/* Gruppen für eigene Info-Karten (typ "info"). Die Karten selbst liegen im
   Speicher und synchronisieren – hier stehen nur die Schubladen. */
var INFO_GRUPPEN = [
  { key: 'notfall', icon: '🆘', label: 'Kontakte & Notfall' },
  { key: 'vorher',  icon: '✅', label: 'Vor der Abreise' },
  { key: 'reise',   icon: '🧳', label: 'Reise & Leistungen' },
  { key: 'geld',    icon: '💴', label: 'Geld & Gebühren' },
  { key: 'tipps',   icon: '💡', label: 'Eigene Tipps' }
];

/* Allgemein gültig für jede Japanreise – nichts Persönliches. */
var JAPAN_NOTRUF = [
  { nr: '110', label: 'Polizei' },
  { nr: '119', label: 'Rettung & Feuerwehr' }
];

var JAPAN_KONTAKTE = [
  { titel: 'Japan Visitor Hotline (JNTO)', tel: '+81 50 3816 2787',
    text: 'Rund um die Uhr, auf Englisch – bei Unfall, Krankheit oder Naturkatastrophen.' },
  { titel: 'Deutsche Botschaft Tokio', tel: '+81 3 5791 7700',
    text: 'Bei Passverlust oder ernsten Notlagen.' },
  { titel: 'Generalkonsulat Osaka-Kobe', tel: '+81 6 6440 5070',
    text: 'Für Westjapan zuständig.' },
  { titel: 'Sperr-Notruf für Karten', tel: '+49 116 116',
    text: 'Kredit- und Bankkarten sperren lassen.' }
];

var JAPAN_TIPPS = [
  { titel: 'Onsen', text: 'Vorher gründlich im Sitzen waschen, nackt ins Becken, das kleine Handtuch bleibt draußen (oder auf dem Kopf). Große Tattoos werden teils abgewiesen – private Onsen (kashikiri) sind die Ausweichlösung.' },
  { titel: 'Nahverkehr', text: 'Suica, Pasmo oder ICOCA am Automaten kaufen und aufladen – gilt in allen großen Städten, auch im Konbini. Auf dem Handy geht Suica in Apple Wallet.' },
  { titel: 'Bargeld', text: 'Viele kleine Läden und Tempel nehmen nur bar. Geldautomaten in 7-Eleven und bei der Japan Post nehmen ausländische Karten.' },
  { titel: 'Trinkgeld', text: 'Gibt es nicht – es wirkt eher befremdlich. Freundlichkeit und ein „Gochisōsama“ genügen.' },
  { titel: 'Müll', text: 'Kaum öffentliche Mülleimer. Eine kleine Tüte mitnehmen, Konbinis haben meist welche.' },
  { titel: 'Schuhe', text: 'Wo Hausschuhe stehen, Schuhe aus. Auf Tatami nur in Socken, und für die Toilette gibt es eigene Pantoffeln.' }
];

/* Zum Vorzeigen: antippen öffnet den Satz groß auf dem ganzen Bildschirm. */
var PHRASEN = [
  { jp: 'すみません',               ro: 'Sumimasen',              de: 'Entschuldigung / Hallo?' },
  { jp: 'ありがとうございます',       ro: 'Arigatō gozaimasu',      de: 'Vielen Dank' },
  { jp: 'これをください',            ro: 'Kore o kudasai',          de: 'Das hier, bitte' },
  { jp: 'お会計お願いします',         ro: 'O-kaikei onegai shimasu', de: 'Die Rechnung, bitte' },
  { jp: 'カードで払えますか？',        ro: 'Kādo de haraemasu ka?',   de: 'Kann ich mit Karte zahlen?' },
  { jp: '英語のメニューはありますか？', ro: 'Eigo no menyū wa arimasu ka?', de: 'Gibt es eine englische Karte?' },
  { jp: 'トイレはどこですか？',       ro: 'Toire wa doko desu ka?',  de: 'Wo ist die Toilette?' },
  { jp: '二人です',                 ro: 'Futari desu',             de: 'Wir sind zu zweit' },
  { jp: 'いただきます',              ro: 'Itadakimasu',             de: 'Guten Appetit (vor dem Essen)' },
  { jp: 'ごちそうさまでした',         ro: 'Gochisōsama deshita',     de: 'Danke fürs Essen (danach)' }
];

var TAXI_SATZ = 'この住所までお願いします。';   // „Bitte zu dieser Adresse.“

/* --- Packliste ------------------------------------------------------- */

var PACK_KATEGORIEN = [
  { key: 'doku',    icon: '🛂', label: 'Dokumente & Geld' },
  { key: 'technik', icon: '🔌', label: 'Technik' },
  { key: 'kleidung',icon: '👕', label: 'Kleidung' },
  { key: 'pflege',  icon: '🪥', label: 'Pflege' },
  { key: 'apo',     icon: '💊', label: 'Reiseapotheke' },
  { key: 'sonst',   icon: '🎒', label: 'Sonstiges' }
];

/* wer: "jeder" legt den Punkt für beide Personen getrennt an,
   "gemeinsam" nur einmal. Die ids sind fest – nicht nachträglich ändern. */
var PACK_VORLAGE = [
  { id: 'pass',      kat: 'doku',     wer: 'jeder',     text: 'Reisepass' },
  { id: 'kreditk',   kat: 'doku',     wer: 'jeder',     text: 'Kreditkarte' },
  { id: 'vers',      kat: 'doku',     wer: 'jeder',     text: 'Nachweis Auslandskrankenversicherung' },
  { id: 'vjw',       kat: 'doku',     wer: 'jeder',     text: 'Visit-Japan-Web-QR-Codes als Screenshot' },
  { id: 'voucher',   kat: 'doku',     wer: 'gemeinsam', text: 'Hotelvoucher & Reiseplan ausgedruckt' },
  { id: 'yen',       kat: 'doku',     wer: 'gemeinsam', text: 'Etwas Yen-Bargeld für den Start' },
  { id: 'handy',     kat: 'technik',  wer: 'jeder',     text: 'Handy + Ladekabel' },
  { id: 'powerbank', kat: 'technik',  wer: 'jeder',     text: 'Powerbank (ins Handgepäck!)' },
  { id: 'esim',      kat: 'technik',  wer: 'jeder',     text: 'eSIM installiert und getestet' },
  { id: 'kopfh',     kat: 'technik',  wer: 'jeder',     text: 'Kopfhörer für den Langstreckenflug' },
  { id: 'adapter',   kat: 'technik',  wer: 'gemeinsam', text: 'Reiseadapter Typ A (Japan: 100 V, flache Stifte)' },
  { id: 'offline',   kat: 'technik',  wer: 'gemeinsam', text: 'Offline-Karten in Google Maps geladen' },
  { id: 'schuhe',    kat: 'kleidung', wer: 'jeder',     text: 'Bequeme Laufschuhe, leicht auszuziehen' },
  { id: 'socken',    kat: 'kleidung', wer: 'jeder',     text: 'Socken ohne Löcher (Tempel, Ryokan!)' },
  { id: 'regen',     kat: 'kleidung', wer: 'jeder',     text: 'Regenjacke oder Knirps' },
  { id: 'warm',      kat: 'kleidung', wer: 'jeder',     text: 'Warme Schicht für kühle Abende' },
  { id: 'waesche',   kat: 'kleidung', wer: 'jeder',     text: 'Unterwäsche & Socken' },
  { id: 'shirts',    kat: 'kleidung', wer: 'jeder',     text: 'T-Shirts & Oberteile' },
  { id: 'hosen',     kat: 'kleidung', wer: 'jeder',     text: 'Hosen' },
  { id: 'schlaf',    kat: 'kleidung', wer: 'jeder',     text: 'Schlafsachen' },
  { id: 'zahn',      kat: 'pflege',   wer: 'jeder',     text: 'Zahnbürste & Zahnpasta' },
  { id: 'deo',       kat: 'pflege',   wer: 'jeder',     text: 'Deo' },
  { id: 'tuch',      kat: 'pflege',   wer: 'jeder',     text: 'Kleines Handtuch – oft gibt es keine Papierhandtücher' },
  { id: 'sonne',     kat: 'pflege',   wer: 'gemeinsam', text: 'Sonnencreme' },
  { id: 'taschent',  kat: 'pflege',   wer: 'gemeinsam', text: 'Taschentücher' },
  { id: 'medis',     kat: 'apo',      wer: 'jeder',     text: 'Eigene Medikamente (Wirkstoffe prüfen – manche sind in Japan verboten)' },
  { id: 'schmerz',   kat: 'apo',      wer: 'gemeinsam', text: 'Schmerzmittel' },
  { id: 'pflaster',  kat: 'apo',      wer: 'gemeinsam', text: 'Blasenpflaster' },
  { id: 'magen',     kat: 'apo',      wer: 'gemeinsam', text: 'Mittel gegen Durchfall' },
  { id: 'muell',     kat: 'sonst',    wer: 'gemeinsam', text: 'Kleiner Müllbeutel für unterwegs' },
  { id: 'beutel',    kat: 'sonst',    wer: 'gemeinsam', text: 'Faltbare Tasche für Souvenirs' },
  { id: 'flasche',   kat: 'sonst',    wer: 'jeder',     text: 'Trinkflasche' },
  { id: 'kuli',      kat: 'sonst',    wer: 'gemeinsam', text: 'Kugelschreiber für Formulare' }
];

/* --- Wunschliste ----------------------------------------------------- */

var WUNSCH_ARTEN = [
  { key: 'essen',   icon: '🍜', label: 'Essen' },
  { key: 'sehen',   icon: '⛩️', label: 'Sehen' },
  { key: 'shoppen', icon: '🛍️', label: 'Shoppen' },
  { key: 'erleben', icon: '🎌', label: 'Erleben' }
];
