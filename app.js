/* Nihon-Pass – Reise-App für zwei
   Local-first: alles liegt in localStorage, die App läuft komplett offline.
   Der Sync gegen Supabase ist nur ein Abgleich obendrauf – jeder Eintrag
   trägt eine eigene id und einen Zeitstempel, gemerged wird pro Eintrag.
   Dadurch kann nichts überschrieben werden, wenn beide gleichzeitig tippen. */

/* ==================== Speicher ====================================== */

var SCHLUESSEL = 'nihonpass.items';
var CFG_SCHLUESSEL = 'nihonpass.cfg';

var Items = {};   // id -> { id, typ, d, ts, weg }
var Cfg = {};

function jetzt() { return Date.now(); }

function uid() {
  return Math.random().toString(36).slice(2, 10) + Math.random().toString(36).slice(2, 6);
}

function laden() {
  try { Items = JSON.parse(localStorage.getItem(SCHLUESSEL)) || {}; } catch (e) { Items = {}; }
  try { Cfg = JSON.parse(localStorage.getItem(CFG_SCHLUESSEL)) || {}; } catch (e) { Cfg = {}; }
  if (!Cfg.geraet) { Cfg.geraet = uid(); }
  /* Neutrale Vorgaben – die echten Namen setzt ihr in den Einstellungen,
     sie bleiben auf dem Gerät und im Repo steht nichts Persönliches. */
  if (!Cfg.name_a) { Cfg.name_a = 'Person 1'; }
  if (!Cfg.name_b) { Cfg.name_b = 'Person 2'; }
  if (!Cfg.ich) { Cfg.ich = 'a'; }
  cfgSichern();
}

function sichern() {
  localStorage.setItem(SCHLUESSEL, JSON.stringify(Items));
}

function cfgSichern() {
  localStorage.setItem(CFG_SCHLUESSEL, JSON.stringify(Cfg));
}

/* Legt an oder aktualisiert. Ohne id wird eine neue vergeben. */
function setzen(typ, d, id) {
  id = id || (typ + ':' + uid());
  Items[id] = { id: id, typ: typ, d: d, ts: jetzt(), weg: false, dirty: true };
  sichern();
  return id;
}

/* Löschen heißt: Grabstein setzen, damit das andere Gerät es mitbekommt. */
function loeschen(id) {
  if (!Items[id]) { return; }
  Items[id] = { id: id, typ: Items[id].typ, d: null, ts: jetzt(), weg: true, dirty: true };
  sichern();
}

function alle(typ) {
  var raus = [];
  for (var k in Items) {
    if (Items[k].typ === typ && !Items[k].weg) { raus.push(Items[k]); }
  }
  return raus;
}

/* ==================== Hilfen ======================================== */

var WOCHENTAGE = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'];
var MONATE = ['Jan', 'Feb', 'Mär', 'Apr', 'Mai', 'Jun',
              'Jul', 'Aug', 'Sep', 'Okt', 'Nov', 'Dez'];

function heuteIso() {
  var d = new Date();
  return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
}

function pad(n) { return (n < 10 ? '0' : '') + n; }

function isoZuDatum(iso) {
  var t = iso.split('-');
  return new Date(+t[0], +t[1] - 1, +t[2]);
}

/* Der Reisezeitraum liegt als synchronisierter Eintrag im Speicher, nicht
   im Quelltext. Solange er fehlt, gilt der Platzhalter aus data.js. */
function reise() {
  var m = Items['meta:reise'];
  if (m && !m.weg && m.d && m.d.von && m.d.bis) { return m.d; }
  return REISE;
}

function reiseGesetzt() {
  var m = Items['meta:reise'];
  return !!(m && !m.weg && m.d && m.d.von && m.d.bis);
}

function reiseTage() {
  var r = reise();
  var tage = [];
  var d = isoZuDatum(r.von);
  var ende = isoZuDatum(r.bis);
  if (isNaN(d) || isNaN(ende) || ende < d) { return []; }
  while (d <= ende) {
    tage.push(d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()));
    d.setDate(d.getDate() + 1);
  }
  return tage;
}

function eur(n) {
  return n.toLocaleString('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' €';
}

function hesc(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function el(id) { return document.getElementById(id); }

function toast(txt) {
  var t = el('toast');
  t.textContent = txt;
  t.classList.remove('versteckt');
  clearTimeout(t._timer);
  t._timer = setTimeout(function () { t.classList.add('versteckt'); }, 2600);
}

var WOCHENTAGE_LANG = ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag'];
var MONATE_LANG = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni',
                   'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];

/* Escaped den Text und macht Telefonnummern und Links antippbar.
   Erkannt werden internationale Nummern (+81 3 …) und japanische
   Ortsnummern (03-6459-1715) – beides wählt das Handy direkt. */
function verlinken(text) {
  return hesc(text)
    .replace(/https?:\/\/[^\s<]+/g, function (u) {
      return '<a href="' + u + '" target="_blank" rel="noopener">' + u + '</a>';
    })
    .replace(/(\+\d[\d \-]{6,}\d)|\b(0\d{1,3}-\d{3,4}-\d{4})\b/g, function (nr) {
      return '<a href="tel:' + nr.replace(/[ \-]/g, '') + '">' + nr + '</a>';
    });
}

function ersteNummer(text) {
  var m = String(text || '').match(/\+\d[\d \-]{6,}\d/);
  return m ? m[0] : '';
}

function kartenLink(adresse) {
  return 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(adresse);
}

function ortAus(e) {
  var text = (e.d.titel || '') + ' ' + (e.d.adresse || '');
  for (var i = 0; i < ORTE.length; i++) {
    if (ORTE[i].muster.test(text)) { return ORTE[i]; }
  }
  return null;
}

/* Wo seid ihr an diesem Tag? Maßgeblich ist das Hotel der Nacht. Am
   Abreisetag ohne neue Unterkunft (Heimflug) gilt die letzte Unterkunft,
   ganz ohne Hotel seid ihr unterwegs. */
function ortFuer(tag) {
  var nacht = null, zuletzt = null;
  alle('plan').forEach(function (e) {
    if (e.d.typ !== 'hotel' || !e.d.bis) { return; }
    if (e.d.datum <= tag && tag < e.d.bis) { nacht = e; }
    if (e.d.bis === tag) { zuletzt = e; }
  });
  var h = nacht || zuletzt;
  var o = h ? ortAus(h) : null;
  if (o) { return o; }
  if (h) { return { name: h.d.titel, kanji: '宿' }; }
  return { name: 'Unterwegs', kanji: '旅' };
}

function findeTyp(liste, key) {
  for (var i = 0; i < liste.length; i++) { if (liste[i].key === key) { return liste[i]; } }
  return liste[liste.length - 1];
}

/* ==================== Kopfzeile ===================================== */

function zeichneKopf() {
  var r = reise();
  var tage = reiseTage();
  var heute = heuteIso();
  var box = el('countdown');
  if (!reiseGesetzt()) {
    box.textContent = 'Reisezeitraum noch nicht gesetzt – unter 🏮 Infos';
  } else if (heute < r.von) {
    var diff = Math.round((isoZuDatum(r.von) - isoZuDatum(heute)) / 86400000);
    box.textContent = 'Noch ' + diff + ' ' + (diff === 1 ? 'Tag' : 'Tage') + ' bis ' + r.titel;
  } else if (heute > r.bis) {
    box.textContent = 'Die Reise ist vorbei – ' + tage.length + ' Tage ' + r.titel;
  } else {
    var nr = tage.indexOf(heute) + 1;
    box.textContent = 'Tag ' + nr + ' von ' + tage.length;
  }
}

/* ==================== Tab: Plan ===================================== */

var gewaehlterTag = null;

function zeichnePlan() {
  var tage = reiseTage();
  var heute = heuteIso();
  if (!tage.length) {
    el('tag-leiste').innerHTML = '';
    el('plan-liste').innerHTML = '<div class="leer">Der Reisezeitraum ergibt keine Tage.<br>' +
      'Bitte unter 🏮 Infos prüfen.</div>';
    return;
  }
  if (!gewaehlterTag || tage.indexOf(gewaehlterTag) < 0) {
    gewaehlterTag = tage.indexOf(heute) >= 0 ? heute : tage[0];
  }

  var leiste = el('tag-leiste');
  leiste.innerHTML = tage.map(function (iso) {
    var d = isoZuDatum(iso);
    var kl = 'tag-chip' + (iso === gewaehlterTag ? ' aktiv' : '') + (iso === heute ? ' heute' : '');
    var o = ortFuer(iso);
    return '<div class="' + kl + '" data-tag="' + iso + '">' +
      '<div class="wt">' + WOCHENTAGE[d.getDay()] + '</div>' +
      '<div class="tg">' + d.getDate() + '</div>' +
      '<div class="ort">' + hesc(o.kanji) + '</div></div>';
  }).join('');

  var aktiv = leiste.querySelector('.tag-chip.aktiv');
  if (aktiv) { aktiv.scrollIntoView({ block: 'nearest', inline: 'center' }); }

  var eintraege = alle('plan').filter(function (e) { return e.d.datum === gewaehlterTag; });
  eintraege.sort(function (a, b) {
    return (a.d.zeit || '99:99').localeCompare(b.d.zeit || '99:99');
  });

  /* Bei mehrtägigen Hotels soll auch an Tag 3 sichtbar sein, wo man schläft.
     Am Anreisetag nicht – da steht der Eintrag ohnehin in der Liste. */
  var unterkunft = null;
  alle('plan').forEach(function (e) {
    if (e.d.typ === 'hotel' && e.d.bis &&
        e.d.datum < gewaehlterTag && gewaehlterTag < e.d.bis) {
      unterkunft = e;
    }
  });
  var tagD = isoZuDatum(gewaehlterTag);
  var ort = ortFuer(gewaehlterTag);
  var kopf = '<div class="tag-kopf"><div>' +
      '<div class="tk-datum">' + WOCHENTAGE_LANG[tagD.getDay()] + ', ' + tagD.getDate() + '. ' +
        MONATE_LANG[tagD.getMonth()] + '</div>' +
      '<div class="tk-ort">' + hesc(ort.name) + '</div>' +
      '<div class="tk-sub">Tag ' + (tage.indexOf(gewaehlterTag) + 1) + ' von ' + tage.length + '</div>' +
      wetterHtml(ort, gewaehlterTag) +
    '</div><div class="tk-kanji">' + hesc(ort.kanji) + '</div></div>';
  kopf += unterkunft ? '<div class="unterkunft" data-bearbeiten="' + unterkunft.id + '">' +
    '🏨 Heute Nacht: <span>' + hesc(unterkunft.d.titel) + '</span></div>' : '';

  var termine = eintraege.length ? eintraege.map(eintragHtml).join('') :
    '<div class="leer">Für diesen Tag ist noch nichts eingetragen.<br>' +
    'Mit + hinzufügen – oder die Reisebüro-Planung importieren.</div>';

  var liste = el('plan-liste');
  liste.innerHTML = kopf + termine + wunschHinweisHtml(ort) + tagebuchHtml(gewaehlterTag);
  fotosEinsetzen(liste);
  zeichneNaechstes();
}

function eintragHtml(e) {
  var typ = findeTyp(PLAN_TYPEN, e.d.typ);
  var s = '<div class="eintrag typ-' + typ.key + '" data-bearbeiten="' + e.id + '">' +
    '<div class="ikon">' + typ.icon + '</div><div class="inhalt">' +
    '<div class="zeile1"><span class="titel">' + hesc(e.d.titel) + '</span>' +
    (e.d.zeit ? '<span class="zeit">' + hesc(e.d.zeit) + '</span>' : '') + '</div>';
  if (e.d.typ === 'hotel' && e.d.bis) {
    var n = Math.round((isoZuDatum(e.d.bis) - isoZuDatum(e.d.datum)) / 86400000);
    var ab = isoZuDatum(e.d.bis);
    s += '<div class="detail">' + n + ' ' + (n === 1 ? 'Nacht' : 'Nächte') +
      ', Abreise ' + ab.getDate() + '. ' + MONATE[ab.getMonth()] + '</div>';
  }
  if (e.d.detail) { s += '<div class="detail">' + verlinken(e.d.detail) + '</div>'; }
  if (e.d.adresse) { s += '<div class="detail">📍 ' + hesc(e.d.adresse) + '</div>'; }
  if (e.d.adresse_jp) { s += '<div class="detail jp">🇯🇵 ' + hesc(e.d.adresse_jp) + '</div>'; }
  if (e.d.code) { s += '<div class="code">' + hesc(e.d.code) + '</div>'; }
  s += aktionenHtml(e);
  return s + '</div></div>';
}

/* ==================== Als Nächstes ================================== */

/* Der nächste Termin mit Uhrzeit, sobald er in den nächsten 48 Stunden
   liegt. Gerechnet wird in der Uhrzeit des Handys – in Japan stellt es
   sich selbst um, die Plan-Zeiten sind Ortszeit. Das passt also. */
function naechsterTermin() {
  var jetztMs = Date.now(), bester = null, besterMs = 0;
  alle('plan').forEach(function (e) {
    if (!e.d.zeit || !e.d.datum) { return; }
    var t = e.d.datum.split('-'), z = e.d.zeit.split(':');
    var ms = new Date(+t[0], +t[1] - 1, +t[2], +z[0], +z[1]).getTime();
    if (ms < jetztMs - 5 * 60000 || ms > jetztMs + 48 * 3600000) { return; }
    if (!bester || ms < besterMs) { bester = e; besterMs = ms; }
  });
  return bester ? { e: bester, ms: besterMs } : null;
}

function abstandText(ms) {
  var min = Math.round((ms - Date.now()) / 60000);
  if (min <= 0) { return 'jetzt'; }
  if (min < 60) { return 'in ' + min + ' Min.'; }
  var h = Math.floor(min / 60), m = min % 60;
  if (h < 12) { return 'in ' + h + ' Std.' + (m ? ' ' + m + ' Min.' : ''); }
  var ziel = new Date(ms), heute = new Date();
  var morgen = new Date(heute.getFullYear(), heute.getMonth(), heute.getDate() + 1);
  var zeit = pad(ziel.getHours()) + ':' + pad(ziel.getMinutes());
  if (ziel.toDateString() === heute.toDateString()) { return 'heute ' + zeit; }
  if (ziel.toDateString() === morgen.toDateString()) { return 'morgen ' + zeit; }
  return WOCHENTAGE_LANG[ziel.getDay()] + ' ' + zeit;
}

function zeichneNaechstes() {
  var box = el('naechstes');
  var n = naechsterTermin();
  if (!n) { box.innerHTML = ''; return; }
  var typ = findeTyp(PLAN_TYPEN, n.e.d.typ);
  box.innerHTML = '<div class="naechstes typ-' + typ.key + '" data-springen="' + n.e.d.datum + '">' +
    '<div class="nx-ikon">' + typ.icon + '</div>' +
    '<div class="nx-inhalt"><div class="nx-marke">Als Nächstes</div>' +
    '<div class="nx-titel">' + hesc(n.e.d.titel) + '</div></div>' +
    '<div class="nx-wann">' + abstandText(n.ms) + '</div></div>';
}

/* Schnellzugriffe unter einem Eintrag: Taxi-Karte, Navigation, Anruf.
   Tippen darauf öffnet nicht den Bearbeiten-Dialog (siehe Klick-Verteiler). */
function aktionenHtml(e) {
  var a = '';
  if (e.d.adresse_jp) {
    a += '<button type="button" class="mini rot" data-taxi="' + e.id + '">🚕 Taxi-Karte</button>';
  }
  if (e.d.adresse) {
    a += '<a class="mini" href="' + kartenLink(e.d.adresse) + '" target="_blank" rel="noopener">🗺️ Karte</a>';
  }
  var tel = e.d.typ === 'hotel' ? ersteNummer(e.d.detail) : '';
  if (tel) {
    a += '<a class="mini" href="tel:' + tel.replace(/[ \-]/g, '') + '">📞 Anrufen</a>';
  }
  return a ? '<div class="aktionen">' + a + '</div>' : '';
}

/* ==================== Tab: Infos ==================================== */

function zeichneInfo() {
  var s = '';

  /* Notfall ganz oben – im Ernstfall soll niemand scrollen müssen. */
  s += '<div class="notfall"><div class="nf-titel">🆘 Notruf in Japan</div>' +
    '<div class="nf-sub">Kostenlos von jedem Telefon, auch vom deutschen Handy.</div>' +
    '<div class="notruf">' + JAPAN_NOTRUF.map(function (n) {
      return '<a href="tel:' + n.nr + '"><b>' + n.nr + '</b><span>' + hesc(n.label) + '</span></a>';
    }).join('') + '</div></div>';

  /* Eigene Info-Karten, nach Gruppen. Kontakte kommen zuerst. */
  var eigene = alle('info');
  eigene.sort(function (a, b) {
    return ((a.d.pos || 99) - (b.d.pos || 99)) || String(a.d.titel).localeCompare(String(b.d.titel));
  });
  INFO_GRUPPEN.forEach(function (g) {
    var karten = eigene.filter(function (e) { return (e.d.gruppe || 'tipps') === g.key; });
    if (g.key === 'notfall') {
      s += '<div class="abschnitt"><h2>' + g.icon + ' ' + g.label + '</h2>' +
        karten.map(infoKarte).join('') +
        JAPAN_KONTAKTE.map(function (k) {
          return '<div class="info-karte fest"><div class="ik-titel">' + hesc(k.titel) + '</div>' +
            '<div class="ik-text">' + hesc(k.text) + '</div>' +
            '<div class="aktionen"><a class="mini" href="tel:' + k.tel.replace(/[ \-]/g, '') + '">📞 ' +
            hesc(k.tel) + '</a></div></div>';
        }).join('') + '</div>';
      s += unterkuenfteHtml() + fluegeHtml();
      return;
    }
    if (!karten.length) { return; }
    s += '<div class="abschnitt"><h2>' + g.icon + ' ' + g.label + '</h2>' +
      karten.map(infoKarte).join('') + '</div>';
  });

  s += '<div class="abschnitt"><h2>🗣️ Zum Vorzeigen</h2>' +
    '<div class="phrasen">' + PHRASEN.map(function (p, i) {
      return '<div class="phrase" data-phrase="' + i + '"><div class="p-jp">' + hesc(p.jp) + '</div>' +
        '<div class="p-ro">' + hesc(p.ro) + '</div><div class="p-de">' + hesc(p.de) + '</div></div>';
    }).join('') + '</div>' +
    '<p class="hinweis">Antippen zeigt den Satz groß auf dem ganzen Bildschirm.</p></div>';

  s += '<div class="abschnitt"><h2>🍵 Gut zu wissen</h2>' +
    JAPAN_TIPPS.map(function (t) {
      return '<div class="info-karte fest"><div class="ik-titel">' + hesc(t.titel) + '</div>' +
        '<div class="ik-text">' + hesc(t.text) + '</div></div>';
    }).join('') + '</div>';

  el('info-inhalt').innerHTML = s;
  zeichneEinstellungen();
}

function infoKarte(e) {
  return '<div class="info-karte" data-bearbeiten="' + e.id + '">' +
    '<div class="ik-titel">' + hesc(e.d.titel) + '</div>' +
    (e.d.text ? '<div class="ik-text">' + verlinken(e.d.text) + '</div>' : '') + '</div>';
}

/* Alle Hotels auf einen Blick – mit Taxi-Karte, Navigation und Anruf.
   Kommt direkt aus dem Plan, muss also nirgends doppelt gepflegt werden. */
function unterkuenfteHtml() {
  var hotels = alle('plan').filter(function (e) { return e.d.typ === 'hotel'; });
  if (!hotels.length) { return ''; }
  hotels.sort(function (a, b) { return a.d.datum.localeCompare(b.d.datum); });
  return '<div class="abschnitt"><h2>🏨 Unterkünfte</h2>' + hotels.map(function (e) {
    var von = isoZuDatum(e.d.datum);
    var zeitraum = von.getDate() + '. ' + MONATE[von.getMonth()];
    if (e.d.bis) {
      var bis = isoZuDatum(e.d.bis);
      zeitraum += ' – ' + bis.getDate() + '. ' + MONATE[bis.getMonth()];
    }
    var o = ortAus(e);
    return '<div class="info-karte" data-bearbeiten="' + e.id + '">' +
      '<div class="ik-titel">' + hesc(e.d.titel) + '</div>' +
      '<div class="ik-meta">' + (o ? hesc(o.name) + ' ' + hesc(o.kanji) + ' · ' : '') + zeitraum +
        (e.d.code ? ' · Nr. ' + hesc(e.d.code) : '') + '</div>' +
      aktionenHtml(e) + '</div>';
  }).join('') + '</div>';
}

function fluegeHtml() {
  var fluege = alle('plan').filter(function (e) { return e.d.typ === 'flug' && e.d.zeit; });
  if (!fluege.length) { return ''; }
  fluege.sort(function (a, b) {
    return (a.d.datum + a.d.zeit).localeCompare(b.d.datum + b.d.zeit);
  });
  return '<div class="abschnitt"><h2>✈️ Flüge</h2>' + fluege.map(function (e) {
    var d = isoZuDatum(e.d.datum);
    return '<div class="info-karte" data-bearbeiten="' + e.id + '">' +
      '<div class="ik-titel">' + hesc(e.d.titel) + '</div>' +
      '<div class="ik-meta">' + WOCHENTAGE[d.getDay()] + ', ' + d.getDate() + '. ' + MONATE[d.getMonth()] +
        ' · ' + hesc(e.d.zeit) + (e.d.code ? ' · Buchung ' + hesc(e.d.code) : '') + '</div></div>';
  }).join('') + '</div>';
}

/* Großer Bildschirm zum Hinhalten – Taxifahrer lesen keine lateinische
   Schrift, und im Lärm einer Izakaya hilft ein großer Satz mehr als Aussprache. */
function vorzeigen(oben, text, unten) {
  el('vz-oben').textContent = oben || '';
  el('vz-text').textContent = text;
  el('vz-unten').textContent = unten || '';
  el('vorzeigen').classList.remove('versteckt');
}

function taxiKarte(id) {
  var e = Items[id];
  if (!e || !e.d.adresse_jp) { return; }
  vorzeigen(TAXI_SATZ, e.d.adresse_jp, e.d.titel + (e.d.adresse ? '\n' + e.d.adresse : ''));
}

function dialogInfo(id) {
  var d = id ? Items[id].d : { gruppe: 'tipps' };
  dialogOeffnen(id ? 'Info bearbeiten' : 'Neue Info',
    '<div class="feld"><label>Rubrik</label>' + wahlHtml('gruppe', INFO_GRUPPEN, d.gruppe || 'tipps') + '</div>' +
    '<div class="feld"><label>Titel</label><input id="f-titel" value="' + hesc(d.titel || '') + '" placeholder="z. B. Lieblings-Ramen in Kyoto"></div>' +
    '<div class="feld"><label>Text</label><textarea id="f-text" style="min-height:140px" ' +
      'placeholder="Telefonnummern wie +81 3 1234 5678 werden antippbar">' + hesc(d.text || '') + '</textarea></div>',
    function () {
      var titel = feldWert('f-titel');
      if (!titel) { toast('Titel fehlt'); return false; }
      setzen('info', {
        gruppe: wahlWert('gruppe') || 'tipps',
        titel: titel,
        text: feldWert('f-text'),
        pos: d.pos || 99
      }, id);
      zeichneInfo();
    },
    id ? function () { loeschen(id); zeichneInfo(); } : null);
}

/* ==================== Fotos ========================================= */

/* Bilder sprengen localStorage (rund 5 MB), deshalb liegen sie in der
   IndexedDB. Im Speicher steht nur der Eintrag "foto:…" mit Bezug und
   Datum. Beim Sync wandert das Bild im Feld d.bild mit und wird auf dem
   anderen Gerät sofort wieder in die IndexedDB ausgelagert. */
var fotoDbVersprechen = null;
var FotoCache = {};

function fotoDb() {
  if (!fotoDbVersprechen) {
    fotoDbVersprechen = new Promise(function (ok, fehler) {
      var anfrage = indexedDB.open('nihonpass-fotos', 1);
      anfrage.onupgradeneeded = function () { anfrage.result.createObjectStore('bilder'); };
      anfrage.onsuccess = function () { ok(anfrage.result); };
      anfrage.onerror = function () { fehler(anfrage.error); };
    });
  }
  return fotoDbVersprechen;
}

function fotoAktion(modus, fn) {
  return fotoDb().then(function (db) {
    return new Promise(function (ok, fehler) {
      var tx = db.transaction('bilder', modus);
      var anfrage = fn(tx.objectStore('bilder'));
      tx.oncomplete = function () { ok(anfrage && anfrage.result); };
      tx.onerror = function () { fehler(tx.error); };
    });
  });
}

function fotoSpeichern(id, bild) {
  FotoCache[id] = bild;
  return fotoAktion('readwrite', function (st) { return st.put(bild, id); });
}

function fotoLaden(id) {
  if (FotoCache[id]) { return Promise.resolve(FotoCache[id]); }
  return fotoAktion('readonly', function (st) { return st.get(id); }).then(function (b) {
    if (b) { FotoCache[id] = b; }
    return b;
  });
}

function fotoEntfernen(id) {
  delete FotoCache[id];
  return fotoAktion('readwrite', function (st) { return st.delete(id); });
}

/* Handyfotos haben 3–8 MB. Auf 1280 px an der langen Kante verkleinert
   und als JPEG sind es gut 150 KB – für Erinnerungen völlig ausreichend
   und im Roaming noch bezahlbar. */
function bildVerkleinern(datei) {
  return new Promise(function (ok, fehler) {
    var url = URL.createObjectURL(datei);
    var img = new Image();
    img.onload = function () {
      var max = 1280;
      var f = Math.min(1, max / Math.max(img.width, img.height));
      var c = document.createElement('canvas');
      c.width = Math.round(img.width * f);
      c.height = Math.round(img.height * f);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      ok(c.toDataURL('image/jpeg', 0.72));
    };
    img.onerror = function () { URL.revokeObjectURL(url); fehler(new Error('Bild nicht lesbar')); };
    img.src = url;
  });
}

/* bezug: "tag:JJJJ-MM-TT" fürs Tagebuch, "chal:ess01" für Beweisfotos */
function fotoAufnehmen(bezug) {
  var inp = document.createElement('input');
  inp.type = 'file';
  inp.accept = 'image/*';
  inp.multiple = bezug.indexOf('tag:') === 0;
  inp.onchange = function () {
    var dateien = Array.prototype.slice.call(inp.files || []);
    if (!dateien.length) { return; }
    toast(dateien.length === 1 ? 'Foto wird gespeichert …' : dateien.length + ' Fotos werden gespeichert …');
    dateien.reduce(function (kette, datei) {
      return kette.then(function () {
        return bildVerkleinern(datei).then(function (bild) {
          var id = 'foto:' + uid();
          return fotoSpeichern(id, bild).then(function () {
            setzen('foto', { bezug: bezug, datum: heuteIso(), von: Cfg.ich }, id);
          });
        });
      });
    }, Promise.resolve()).then(function () {
      allesZeichnen();
      toast('Gespeichert 📸');
      syncAnstossen();
    }).catch(function (e) { toast(e.message || 'Foto konnte nicht gespeichert werden'); });
  };
  inp.click();
}

function fotosZu(bezug) {
  var f = alle('foto').filter(function (e) { return e.d.bezug === bezug; });
  f.sort(function (a, b) { return a.ts - b.ts; });
  return f;
}

function fotoKachel(e) {
  return '<div class="foto-kachel" data-foto="' + e.id + '"><img data-foto-bild="' + e.id + '" alt=""></div>';
}

/* Bilder erst nach dem Zeichnen nachladen – die IndexedDB antwortet
   asynchron, und so bleibt das Zeichnen selbst einfach. */
function fotosEinsetzen(wurzel) {
  Array.prototype.forEach.call(wurzel.querySelectorAll('img[data-foto-bild]'), function (img) {
    var id = img.getAttribute('data-foto-bild');
    fotoLaden(id).then(function (b) {
      if (b) { img.src = b; } else { img.parentNode.classList.add('fehlt'); }
    }).catch(function () { img.parentNode.classList.add('fehlt'); });
  });
}

var fotoOffen = null;

function fotoZeigen(id) {
  var e = Items[id];
  if (!e) { return; }
  fotoOffen = id;
  var unter = '';
  if (e.d.bezug.indexOf('chal:') === 0) {
    var cid = e.d.bezug.slice(5);
    CHALLENGES.forEach(function (c) { if (c.id === cid) { unter = '🎯 ' + c.text; } });
  } else {
    var d = isoZuDatum(e.d.bezug.slice(4));
    unter = '📔 ' + WOCHENTAGE_LANG[d.getDay()] + ', ' + d.getDate() + '. ' + MONATE_LANG[d.getMonth()] +
      ' · ' + ortFuer(e.d.bezug.slice(4)).name;
  }
  el('fa-unter').textContent = unter;
  el('fa-bild').removeAttribute('src');
  fotoLaden(id).then(function (b) { if (b) { el('fa-bild').src = b; } });
  el('foto-ansicht').classList.remove('versteckt');
}

function fotoAnsichtZu() {
  fotoOffen = null;
  el('foto-ansicht').classList.add('versteckt');
}

/* ==================== Tagebuch ====================================== */

/* Jede Person schreibt ihren eigenen Satz des Tages – eigener Eintrag pro
   Person, damit sich zwei gleichzeitige Einträge nicht überschreiben. */
function tagebuchHtml(tag) {
  var s = '<div class="abschnitt"><h2>📔 Tagebuch</h2>';
  ['a', 'b'].forEach(function (wer) {
    var id = 'tagebuch:' + tag + ':' + wer;
    var e = Items[id] && !Items[id].weg ? Items[id] : null;
    var name = wer === 'a' ? Cfg.name_a : Cfg.name_b;
    if (e && e.d.text) {
      s += '<div class="tagebuch" data-tagebuch="' + id + '"><div class="tb-wer">' + hesc(name) + '</div>' +
        '<div class="tb-text">' + hesc(e.d.text) + '</div></div>';
    } else {
      s += '<div class="tagebuch leer-tb" data-tagebuch="' + id + '">✍️ ' + hesc(name) + ': Satz des Tages schreiben</div>';
    }
  });
  var fotos = fotosZu('tag:' + tag);
  s += '<div class="foto-raster">' + fotos.map(fotoKachel).join('') +
    '<div class="foto-kachel neu" data-foto-neu="tag:' + tag + '">📷<span>Foto</span></div></div>';
  return s + '</div>';
}

function dialogTagebuch(id) {
  var teile = id.split(':');           // tagebuch : datum : wer
  var name = teile[2] === 'a' ? Cfg.name_a : Cfg.name_b;
  var d = Items[id] && !Items[id].weg ? Items[id].d : {};
  var tagD = isoZuDatum(teile[1]);
  dialogOeffnen('Tagebuch – ' + name,
    '<div class="hinweis" style="text-align:left;margin-bottom:10px">' +
      WOCHENTAGE_LANG[tagD.getDay()] + ', ' + tagD.getDate() + '. ' + MONATE_LANG[tagD.getMonth()] +
      ' · ' + hesc(ortFuer(teile[1]).name) + '</div>' +
    '<div class="feld"><label>Satz des Tages</label><textarea id="f-tb" style="min-height:130px" ' +
      'placeholder="Was war heute das Schönste?">' + hesc(d.text || '') + '</textarea></div>',
    function () {
      var text = feldWert('f-tb');
      if (!text) { if (Items[id]) { loeschen(id); } zeichnePlan(); return; }
      setzen('tagebuch', { datum: teile[1], wer: teile[2], text: text }, id);
      zeichnePlan();
    },
    Items[id] && !Items[id].weg ? function () { loeschen(id); zeichnePlan(); } : null);
}

/* ==================== Wetter ======================================== */

/* Open-Meteo: kostenlos, ohne Schlüssel, bis 16 Tage im Voraus. Abgefragt
   werden nur die Stadtkoordinaten aus ORTE – keine Hoteladressen. Das
   Ergebnis bleibt im Gerät (nicht im Sync) und hält offline weiter. */
var WETTER_SCHLUESSEL = 'nihonpass.wetter';
var Wetter = { stand: 0, orte: {} };

function wetterLaden() {
  try { Wetter = JSON.parse(localStorage.getItem(WETTER_SCHLUESSEL)) || Wetter; } catch (e) { /* leer */ }
}

function wetterSymbol(code) {
  if (code === 0) { return '☀️'; }
  if (code <= 2) { return '🌤️'; }
  if (code === 3) { return '☁️'; }
  if (code === 45 || code === 48) { return '🌫️'; }
  if (code >= 51 && code <= 57) { return '🌦️'; }
  if ((code >= 61 && code <= 67) || (code >= 80 && code <= 82)) { return '🌧️'; }
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) { return '🌨️'; }
  if (code >= 95) { return '⛈️'; }
  return '🌡️';
}

function wetterHtml(ort, tag) {
  var w = Wetter.orte[ort.name] && Wetter.orte[ort.name][tag];
  if (!w) { return ''; }
  return '<div class="tk-wetter">' + wetterSymbol(w.code) + ' ' + Math.round(w.max) + '° / ' +
    Math.round(w.min) + '°' + (w.regen != null ? ' · 💧 ' + w.regen + ' %' : '') + '</div>';
}

function wetterHolen() {
  if (!navigator.onLine || !reiseGesetzt()) { return; }
  if (Date.now() - (Wetter.stand || 0) < 3 * 3600000) { return; }
  var r = reise();
  var bisStart = (isoZuDatum(r.von) - isoZuDatum(heuteIso())) / 86400000;
  if (bisStart > 16 || heuteIso() > r.bis) { return; }

  var orte = {};
  reiseTage().forEach(function (t) {
    var o = ortFuer(t);
    if (o.lat) { orte[o.name] = o; }
  });
  var namen = Object.keys(orte);
  if (!namen.length) { return; }

  Promise.all(namen.map(function (name) {
    var o = orte[name];
    return fetch('https://api.open-meteo.com/v1/forecast?latitude=' + o.lat + '&longitude=' + o.lon +
      '&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max' +
      '&timezone=Asia%2FTokyo&forecast_days=16')
      .then(function (a) { return a.json(); })
      .then(function (j) {
        var tage = {};
        (j.daily && j.daily.time || []).forEach(function (t, i) {
          tage[t] = {
            code: j.daily.weather_code[i],
            max: j.daily.temperature_2m_max[i],
            min: j.daily.temperature_2m_min[i],
            regen: j.daily.precipitation_probability_max ? j.daily.precipitation_probability_max[i] : null
          };
        });
        return [name, tage];
      });
  })).then(function (ergebnisse) {
    Wetter = { stand: Date.now(), orte: {} };
    ergebnisse.forEach(function (e) { Wetter.orte[e[0]] = e[1]; });
    try { localStorage.setItem(WETTER_SCHLUESSEL, JSON.stringify(Wetter)); } catch (e) { /* egal */ }
    zeichnePlan();
  }).catch(function () { /* offline oder Dienst weg – dann eben ohne Wetter */ });
}

/* ==================== Tab: Listen =================================== */

var listenModus = 'pack';      // 'pack' oder 'wunsch'
var packFilter = 'alle';       // 'alle', 'a', 'b', 'gemeinsam'
var wunschOrt = 'alle';

function zeichneListen() {
  var s = '<div class="segment">' +
    '<button type="button" data-listen="pack"' + (listenModus === 'pack' ? ' class="aktiv"' : '') + '>🧳 Packliste</button>' +
    '<button type="button" data-listen="wunsch"' + (listenModus === 'wunsch' ? ' class="aktiv"' : '') + '>⭐ Wunschliste</button>' +
    '</div>';
  el('listen-inhalt').innerHTML = s + (listenModus === 'pack' ? packlisteHtml() : wunschlisteHtml());
}

function werName(wer) {
  if (wer === 'a') { return Cfg.name_a; }
  if (wer === 'b') { return Cfg.name_b; }
  return 'Gemeinsam';
}

function packlisteHtml() {
  var alleSachen = alle('pack');
  var s = '';
  if (!alleSachen.length) {
    return s + '<div class="leer">Noch nichts auf der Packliste.<br>' +
      'Startet mit der Vorschlagsliste – Unpassendes löscht ihr einfach.</div>' +
      '<button class="knopf primaer voll" id="btn-vorlage">Vorschlagsliste übernehmen</button>';
  }
  var sachen = alleSachen.filter(function (e) { return packFilter === 'alle' || e.d.wer === packFilter; });
  var fertig = sachen.filter(function (e) { return e.d.done; }).length;
  s += '<div class="fortschritt"><div class="fs-zahl">' + fertig + ' von ' + sachen.length + ' eingepackt</div>' +
    '<div class="balken"><div style="width:' + (sachen.length ? fertig / sachen.length * 100 : 0) + '%"></div></div></div>';
  s += '<div class="chips">' + [['alle', 'Alle'], ['a', Cfg.name_a], ['b', Cfg.name_b], ['gemeinsam', 'Gemeinsam']]
    .map(function (f) {
      return '<button type="button" data-packfilter="' + f[0] + '"' + (packFilter === f[0] ? ' class="aktiv"' : '') + '>' +
        hesc(f[1]) + '</button>';
    }).join('') + '</div>';

  PACK_KATEGORIEN.forEach(function (k) {
    var inKat = sachen.filter(function (e) { return (e.d.kat || 'sonst') === k.key; });
    if (!inKat.length) { return; }
    inKat.sort(function (a, b) {
      return (!!a.d.done - !!b.d.done) || String(a.d.text).localeCompare(String(b.d.text));
    });
    var ok = inKat.filter(function (e) { return e.d.done; }).length;
    s += '<div class="kat-kopf"><span>' + k.icon + ' ' + k.label + '</span><span class="zaehler">' +
      ok + '/' + inKat.length + '</span></div>';
    s += inKat.map(function (e) {
      return '<div class="aufgabe' + (e.d.done ? ' erledigt' : '') + '" data-pack="' + e.id + '">' +
        '<div class="haken">' + (e.d.done ? '✓' : '') + '</div>' +
        '<div class="text">' + hesc(e.d.text) +
          (packFilter === 'alle' ? ' <span class="wer wer-' + e.d.wer + '">' + hesc(werName(e.d.wer)) + '</span>' : '') +
        '</div><button type="button" class="mehr" data-bearbeiten="' + e.id + '">⋯</button></div>';
    }).join('');
  });
  s += '<button class="knopf voll" id="btn-vorlage" style="margin-top:18px">Fehlende Vorschläge ergänzen</button>';
  return s;
}

/* Feste ids ("pack:v-…"), damit beide Geräte dieselbe Vorlage übernehmen
   können, ohne dass alles doppelt erscheint. Gelöschte Vorschläge (Grabstein)
   kommen nicht zurück. */
function vorlageUebernehmen() {
  var neu = 0;
  PACK_VORLAGE.forEach(function (v) {
    var werListe = v.wer === 'jeder' ? ['a', 'b'] : ['gemeinsam'];
    werListe.forEach(function (wer) {
      var id = 'pack:v-' + v.id + (v.wer === 'jeder' ? '-' + wer : '');
      if (Items[id]) { return; }
      setzen('pack', { text: v.text, kat: v.kat, wer: wer, done: false }, id);
      neu++;
    });
  });
  zeichneListen();
  toast(neu ? neu + ' Sachen ergänzt' : 'Alle Vorschläge sind schon da');
  syncAnstossen();
}

function packUmschalten(id) {
  var e = Items[id];
  if (!e || e.weg) { return; }
  var d = Object.assign({}, e.d, { done: !e.d.done });
  setzen('pack', d, id);
  zeichneListen();
  syncAnstossen();
}

function dialogPack(id) {
  var d = id ? Items[id].d : { kat: 'sonst', wer: packFilter === 'alle' ? 'gemeinsam' : packFilter };
  var wer = [
    { key: 'a', icon: '🙋', label: Cfg.name_a },
    { key: 'b', icon: '🙋', label: Cfg.name_b },
    { key: 'gemeinsam', icon: '👫', label: 'Gemeinsam' }
  ];
  dialogOeffnen(id ? 'Bearbeiten' : 'Auf die Packliste',
    '<div class="feld"><label>Was</label><input id="f-text" value="' + hesc(d.text || '') + '" placeholder="z. B. Reiseadapter"></div>' +
    '<div class="feld"><label>Wer packt es ein</label>' + wahlHtml('wer', wer, d.wer || 'gemeinsam') + '</div>' +
    '<div class="feld"><label>Kategorie</label>' + wahlHtml('kat', PACK_KATEGORIEN, d.kat || 'sonst') + '</div>',
    function () {
      var text = feldWert('f-text');
      if (!text) { toast('Was denn?'); return false; }
      setzen('pack', { text: text, kat: wahlWert('kat') || 'sonst', wer: wahlWert('wer') || 'gemeinsam',
        done: !!d.done }, id);
      zeichneListen();
    },
    id ? function () { loeschen(id); zeichneListen(); } : null);
}

/* Orte in Reihenfolge der Route – aus den Hotels abgeleitet. */
function routenOrte() {
  var gesehen = {}, raus = [];
  var hotels = alle('plan').filter(function (e) { return e.d.typ === 'hotel'; });
  hotels.sort(function (a, b) { return a.d.datum.localeCompare(b.d.datum); });
  hotels.forEach(function (h) {
    var o = ortAus(h);
    if (o && !gesehen[o.name]) { gesehen[o.name] = true; raus.push({ key: o.name, icon: o.kanji, label: o.name, von: h.d.datum, bis: h.d.bis }); }
  });
  alle('wunsch').forEach(function (w) {
    if (w.d.ort && w.d.ort !== 'irgendwo' && !gesehen[w.d.ort]) {
      gesehen[w.d.ort] = true;
      raus.push({ key: w.d.ort, icon: '📍', label: w.d.ort });
    }
  });
  raus.push({ key: 'irgendwo', icon: '🗾', label: 'Irgendwo' });
  return raus;
}

function wunschlisteHtml() {
  var wuensche = alle('wunsch');
  var orte = routenOrte();
  var s = '<div class="chips"><button type="button" data-wunschort="alle"' + (wunschOrt === 'alle' ? ' class="aktiv"' : '') + '>Alle Orte</button>' +
    orte.map(function (o) {
      return '<button type="button" data-wunschort="' + hesc(o.key) + '"' + (wunschOrt === o.key ? ' class="aktiv"' : '') + '>' +
        hesc(o.label) + '</button>';
    }).join('') + '</div>';
  if (!wuensche.length) {
    return s + '<div class="leer">Sammelt hier Restaurants, Tempel und Läden, die ihr sehen wollt –<br>' +
      'pro Ort. Im Plan erinnert euch die App am passenden Tag daran.</div>';
  }
  orte.forEach(function (o) {
    if (wunschOrt !== 'alle' && wunschOrt !== o.key) { return; }
    var hier = wuensche.filter(function (w) { return (w.d.ort || 'irgendwo') === o.key; });
    if (!hier.length) { return; }
    hier.sort(function (a, b) { return (!!a.d.done - !!b.d.done) || String(a.d.text).localeCompare(String(b.d.text)); });
    var zeitraum = '';
    if (o.von) {
      var v = isoZuDatum(o.von), b = isoZuDatum(o.bis || o.von);
      zeitraum = v.getDate() + '.–' + b.getDate() + '. ' + MONATE[b.getMonth()];
    }
    var ok = hier.filter(function (w) { return w.d.done; }).length;
    s += '<div class="kat-kopf"><span>' + hesc(o.label) + ' <span class="kanji-klein">' + (o.von ? hesc(o.icon) : '') + '</span>' +
      (zeitraum ? ' <span class="zeitraum">' + zeitraum + '</span>' : '') + '</span>' +
      '<span class="zaehler">' + ok + '/' + hier.length + '</span></div>';
    s += hier.map(function (w) {
      var art = findeTyp(WUNSCH_ARTEN, w.d.art);
      return '<div class="aufgabe' + (w.d.done ? ' erledigt' : '') + '" data-wunsch="' + w.id + '">' +
        '<div class="haken">' + (w.d.done ? '✓' : '') + '</div>' +
        '<div class="text">' + art.icon + ' ' + hesc(w.d.text) +
          (w.d.notiz ? '<div class="unter">' + verlinken(w.d.notiz) + '</div>' : '') + '</div>' +
        '<button type="button" class="mehr" data-bearbeiten="' + w.id + '">⋯</button></div>';
    }).join('');
  });
  return s;
}

function wunschUmschalten(id) {
  var e = Items[id];
  if (!e || e.weg) { return; }
  setzen('wunsch', Object.assign({}, e.d, { done: !e.d.done, erledigt_am: !e.d.done ? heuteIso() : '' }), id);
  zeichneListen();
  zeichnePlan();
  if (!e.d.done) { toast('Erledigt ⭐'); }
  syncAnstossen();
}

function dialogWunsch(id) {
  var orte = routenOrte();
  var jetztOrt = ortFuer(gewaehlterTag || heuteIso());
  var vorwahl = wunschOrt !== 'alle' ? wunschOrt : (jetztOrt.lat ? jetztOrt.name : 'irgendwo');
  var d = id ? Items[id].d : { ort: vorwahl, art: 'essen' };
  dialogOeffnen(id ? 'Wunsch bearbeiten' : 'Neuer Wunsch',
    '<div class="feld"><label>Was</label><input id="f-text" value="' + hesc(d.text || '') + '" placeholder="z. B. Nishiki-Markt"></div>' +
    '<div class="feld"><label>Wo</label>' + wahlHtml('ort', orte, d.ort || 'irgendwo') + '</div>' +
    '<div class="feld"><label>Art</label>' + wahlHtml('art', WUNSCH_ARTEN, d.art || 'essen') + '</div>' +
    '<div class="feld"><label>Notiz (Adresse, Link, Tipp)</label><textarea id="f-notiz">' + hesc(d.notiz || '') + '</textarea></div>',
    function () {
      var text = feldWert('f-text');
      if (!text) { toast('Was denn?'); return false; }
      setzen('wunsch', { text: text, ort: wahlWert('ort') || 'irgendwo', art: wahlWert('art') || 'essen',
        notiz: feldWert('f-notiz'), done: !!d.done, erledigt_am: d.erledigt_am || '' }, id);
      zeichneListen();
      zeichnePlan();
    },
    id ? function () { loeschen(id); zeichneListen(); zeichnePlan(); } : null);
}

/* Erinnerung im Plan: Was wolltet ihr hier noch erleben? */
function wunschHinweisHtml(ort) {
  var offen = alle('wunsch').filter(function (w) { return w.d.ort === ort.name && !w.d.done; });
  if (!offen.length) { return ''; }
  return '<div class="wunsch-hinweis" data-wunschsprung="' + hesc(ort.name) + '">⭐ ' + offen.length + ' ' +
    (offen.length === 1 ? 'Wunsch' : 'Wünsche') + ' für ' + hesc(ort.name) + ' offen: ' +
    '<span>' + offen.slice(0, 3).map(function (w) { return hesc(w.d.text); }).join(' · ') +
    (offen.length > 3 ? ' …' : '') + '</span></div>';
}

/* ==================== Tab: Kasse ==================================== */

function zeichneKasse() {
  var ausgaben = alle('ausgabe');
  ausgaben.sort(function (a, b) {
    if (a.d.datum !== b.d.datum) { return b.d.datum.localeCompare(a.d.datum); }
    return b.ts - a.ts;
  });

  var gesamt = 0, bezahltA = 0, bezahltB = 0;
  var proKat = {};
  ausgaben.forEach(function (e) {
    var b = +e.d.betrag || 0;
    gesamt += b;
    if (e.d.zahler === 'a') { bezahltA += b; }
    else if (e.d.zahler === 'b') { bezahltB += b; }
    proKat[e.d.kategorie] = (proKat[e.d.kategorie] || 0) + b;
  });

  /* Alles wird 50/50 geteilt. Was aus der gemeinsamen Kasse kam,
     erzeugt keine Schuld – deshalb zählt nur die Differenz der beiden. */
  var saldo = (bezahltA - bezahltB) / 2;
  var tage = reiseTage();
  var vergangen = Math.max(1, Math.min(tage.length, tage.indexOf(heuteIso()) + 1));
  if (heuteIso() > reise().bis) { vergangen = tage.length; }
  if (heuteIso() < reise().von) { vergangen = 1; }

  var saldoTxt, saldoKl;
  if (Math.abs(saldo) < 0.01) {
    saldoTxt = 'ausgeglichen'; saldoKl = 'gruen';
  } else if (saldo > 0) {
    saldoTxt = Cfg.name_b + ' → ' + Cfg.name_a; saldoKl = 'akzent';
  } else {
    saldoTxt = Cfg.name_a + ' → ' + Cfg.name_b; saldoKl = 'akzent';
  }

  el('kasse-summe').innerHTML =
    kachel(eur(gesamt), 'Gesamt ausgegeben') +
    kachel(eur(gesamt / vergangen), 'Ø pro Tag') +
    kachel(eur(bezahltA), Cfg.name_a + ' bezahlt') +
    kachel(eur(bezahltB), Cfg.name_b + ' bezahlt') +
    '<div class="kachel breit"><div class="wert ' + saldoKl + '">' +
      (Math.abs(saldo) < 0.01 ? '✓' : eur(Math.abs(saldo))) +
      '</div><div class="marke">Ausgleich: ' + hesc(saldoTxt) + '</div></div>';

  var maxKat = 0;
  AUSGABE_KATEGORIEN.forEach(function (k) { maxKat = Math.max(maxKat, proKat[k.key] || 0); });
  el('kasse-kategorien').innerHTML = AUSGABE_KATEGORIEN.map(function (k) {
    var w = proKat[k.key] || 0;
    if (!w) { return ''; }
    return '<div class="balken-zeile"><div class="balken-kopf">' +
      '<span>' + k.icon + ' ' + k.label + '</span>' +
      '<span class="rechts">' + eur(w) + '</span></div>' +
      '<div class="balken"><div style="width:' + (maxKat ? (w / maxKat * 100) : 0) + '%"></div></div></div>';
  }).join('') || '<div class="leer">Noch keine Ausgaben.</div>';

  var liste = el('kasse-liste');
  if (!ausgaben.length) {
    liste.innerHTML = '<div class="leer">Noch nichts erfasst.</div>';
    return;
  }
  var letztesDatum = '';
  liste.innerHTML = ausgaben.map(function (e) {
    var kopf = '';
    if (e.d.datum !== letztesDatum) {
      letztesDatum = e.d.datum;
      var d = isoZuDatum(e.d.datum);
      kopf = '<div class="abschnitt" style="margin:16px 0 8px"><h2>' +
        WOCHENTAGE[d.getDay()] + ', ' + d.getDate() + '. ' + MONATE[d.getMonth()] + '</h2></div>';
    }
    var kat = findeTyp(AUSGABE_KATEGORIEN, e.d.kategorie);
    var wer = e.d.zahler === 'a' ? Cfg.name_a : (e.d.zahler === 'b' ? Cfg.name_b : 'gemeinsame Kasse');
    return kopf + '<div class="eintrag" data-bearbeiten="' + e.id + '">' +
      '<div class="ikon">' + kat.icon + '</div><div class="inhalt">' +
      '<div class="zeile1"><span class="titel">' + hesc(e.d.notiz || kat.label) + '</span>' +
      '<span class="betrag">' + eur(+e.d.betrag || 0) + '</span></div>' +
      '<div class="detail">' + hesc(wer) + '</div></div></div>';
  }).join('');
}

function kachel(wert, marke) {
  return '<div class="kachel"><div class="wert">' + wert + '</div>' +
    '<div class="marke">' + hesc(marke) + '</div></div>';
}

/* ==================== Tab: Challenge ================================ */

function zeichneChallenge() {
  var erledigt = {};
  alle('chal').forEach(function (e) { if (e.d.done) { erledigt[e.d.cid] = true; } });

  var punkte = 0, maxPunkte = 0, anzahl = 0;
  CHALLENGES.forEach(function (c) {
    maxPunkte += c.pts;
    if (erledigt[c.id]) { punkte += c.pts; anzahl++; }
  });

  var rang = RAENGE[0], naechster = null;
  for (var i = 0; i < RAENGE.length; i++) {
    if (punkte >= RAENGE[i].min) { rang = RAENGE[i]; }
    else { naechster = RAENGE[i]; break; }
  }

  var fortschritt, unterzeile;
  if (naechster) {
    fortschritt = (punkte - rang.min) / (naechster.min - rang.min) * 100;
    unterzeile = 'Noch ' + (naechster.min - punkte) + ' Punkte bis ' + naechster.icon + ' ' + naechster.name;
  } else {
    fortschritt = 100;
    unterzeile = 'Alles geschafft. Ernsthaft?';
  }

  el('rang-box').innerHTML =
    '<div class="rang-ikon">' + rang.icon + '</div>' +
    '<div class="rang-name">' + rang.name + '</div>' +
    '<div class="rang-sub">' + rang.sub + '</div>' +
    '<div class="rang-punkte">' + punkte + ' / ' + maxPunkte + ' Punkte · ' +
      anzahl + ' von ' + CHALLENGES.length + ' Aufgaben</div>' +
    '<div class="balken"><div style="width:' + fortschritt + '%"></div></div>' +
    '<div class="rang-punkte">' + unterzeile + '</div>';

  /* Galerie aller Beweisfotos – die schönste Erinnerung an die Challenge */
  var beweise = alle('foto').filter(function (e) { return e.d.bezug.indexOf('chal:') === 0; });
  beweise.sort(function (a, b) { return b.ts - a.ts; });
  el('galerie').innerHTML = beweise.length ?
    '<div class="abschnitt" style="margin-top:0"><h2>📸 Beweisfotos (' + beweise.length + ')</h2>' +
    '<div class="galerie">' + beweise.map(fotoKachel).join('') + '</div></div>' : '';

  el('challenge-liste').innerHTML = KATEGORIEN.map(function (kat) {
    var eigene = CHALLENGES.filter(function (c) { return c.cat === kat.key; });
    if (!eigene.length) { return ''; }
    var fertig = eigene.filter(function (c) { return erledigt[c.id]; }).length;
    var s = '<div class="kat-kopf"><span>' + kat.icon + ' ' + kat.label + '</span>' +
      '<span class="zaehler">' + fertig + '/' + eigene.length + '</span></div>';
    s += eigene.map(function (c) {
      var ok = !!erledigt[c.id];
      var bilder = ok ? fotosZu('chal:' + c.id) : [];
      return '<div class="aufgabe' + (ok ? ' erledigt' : '') + '" data-chal="' + c.id + '">' +
        '<div class="haken">' + (ok ? '✓' : '') + '</div>' +
        '<div class="text">' + hesc(c.text) +
          (ok ? '<div class="beweis">' + bilder.map(function (b) {
            return '<div class="foto-mini" data-foto="' + b.id + '"><img data-foto-bild="' + b.id + '" alt=""></div>';
          }).join('') + '<button type="button" class="mini" data-foto-neu="chal:' + c.id + '">📷 ' +
          (bilder.length ? '+' : 'Beweisfoto') + '</button></div>' : '') +
        '</div><div class="pts">' + c.pts + '</div></div>';
    }).join('');
    return s;
  }).join('');
  fotosEinsetzen(el('tab-challenge'));
}

function chalUmschalten(cid) {
  var id = 'chal:' + cid;
  var vorhanden = Items[id] && !Items[id].weg && Items[id].d.done;
  setzen('chal', { cid: cid, done: !vorhanden, datum: heuteIso() }, id);
  zeichneChallenge();
  if (!vorhanden) {
    var c = null;
    CHALLENGES.forEach(function (x) { if (x.id === cid) { c = x; } });
    if (c) { toast('+' + c.pts + ' Punkte 🎉'); }
  }
  syncAnstossen();
}

/* ==================== Tab: Karte ==================================== */

function zeichneKarte() {
  var besucht = {};
  alle('praef').forEach(function (e) { if (e.d.besucht) { besucht[e.d.pid] = true; } });
  var anzahl = Object.keys(besucht).length;

  el('karte-stand').innerHTML =
    '<div class="rang-ikon">🗾</div>' +
    '<div class="rang-name">' + anzahl + ' von 47</div>' +
    '<div class="rang-sub">Präfekturen betreten</div>' +
    '<div class="balken"><div style="width:' + (anzahl / 47 * 100) + '%"></div></div>';

  el('karte-raster').innerHTML = PRAEFEKTUREN.map(function (p) {
    return '<div class="praef' + (besucht[p.id] ? ' besucht' : '') + '" ' +
      'data-praef="' + p.id + '" title="' + hesc(p.name) + '" ' +
      'style="grid-column:' + (p.col + 1) + ';grid-row:' + (p.row + 1) + '">' +
      hesc(p.name.slice(0, 3)) + '</div>';
  }).join('');
}

function praefUmschalten(pid) {
  var id = 'praef:' + pid;
  var vorhanden = Items[id] && !Items[id].weg && Items[id].d.besucht;
  setzen('praef', { pid: pid, besucht: !vorhanden }, id);
  zeichneKarte();
  /* Auf der Kachel steht nur eine Abkürzung – der volle Name kommt hier,
     sonst rät man auf kleinen Bildschirmen, was man gerade angetippt hat. */
  var name = pid;
  PRAEFEKTUREN.forEach(function (p) { if (p.id === pid) { name = p.name; } });
  toast(name + (vorhanden ? ' wieder abgewählt' : ' besucht ✓'));
  syncAnstossen();
}

/* ==================== Einstellungen ================================= */

var verlaufVerfuegbar = false;   // liegt import/reiseverlauf.json neben der App?

function zeichneEinstellungen() {
  var verbunden = Cfg.sb_url && Cfg.sb_key && Cfg.token;
  var r = reise();
  el('einstellungen').innerHTML =
    '<div class="feld"><label>Reise</label><input id="cfg-titel" value="' + hesc(r.titel || '') + '" placeholder="Japan 2026"></div>' +
    '<div class="feld-paar">' +
      '<div class="feld"><label>Erster Tag</label><input type="date" id="cfg-von" value="' + hesc(r.von) + '"></div>' +
      '<div class="feld"><label>Letzter Tag</label><input type="date" id="cfg-bis" value="' + hesc(r.bis) + '"></div>' +
    '</div>' +
    '<button class="knopf voll" id="btn-reise">Reisezeitraum speichern</button>' +
    (reiseGesetzt() ? '' : '<div class="hinweis" style="text-align:left">Noch nicht gesetzt – bis dahin zeigt die App einen Platzhalter.</div>') +
    '<div class="abschnitt"><h2>Wir zwei</h2></div>' +
    '<div class="feld"><label>Name 1</label><input id="cfg-name-a" value="' + hesc(Cfg.name_a) + '"></div>' +
    '<div class="feld"><label>Name 2</label><input id="cfg-name-b" value="' + hesc(Cfg.name_b) + '"></div>' +
    '<div class="feld"><label>Ich bin</label><select id="cfg-ich">' +
      '<option value="a"' + (Cfg.ich === 'a' ? ' selected' : '') + '>' + hesc(Cfg.name_a) + '</option>' +
      '<option value="b"' + (Cfg.ich === 'b' ? ' selected' : '') + '>' + hesc(Cfg.name_b) + '</option>' +
    '</select></div>' +
    '<button class="knopf voll" id="btn-namen">Namen speichern</button>' +
    '<div class="abschnitt"><h2>Cloud-Sync</h2>' +
      '<div class="hinweis" style="text-align:left;margin-bottom:10px">' +
      (verbunden ? '✅ Verbunden als ' + hesc(Cfg.email) : '⚪ Noch nicht eingerichtet – die App läuft trotzdem vollständig.') +
      '</div>' +
      '<button class="knopf voll" id="btn-sb">Supabase einrichten</button>' +
    '</div>' +
    '<div class="abschnitt"><h2>Reisedaten</h2>' +
      (verlaufVerfuegbar ? '<button class="knopf voll" id="btn-verlauf">Reiseverlauf aus der Beilage laden</button>' : '') +
      '<button class="knopf voll" id="btn-einfuegen">Reisedaten einfügen</button>' +
      '<button class="knopf voll" id="btn-import">Aus Datei importieren</button>' +
      '<button class="knopf voll" id="btn-export">Alles exportieren (JSON)</button>' +
    '</div>';

  el('btn-reise').onclick = function () {
    var von = el('cfg-von').value;
    var bis = el('cfg-bis').value;
    if (!von || !bis) { toast('Bitte beide Daten setzen'); return; }
    if (bis < von) { toast('Der letzte Tag liegt vor dem ersten'); return; }
    setzen('meta', { von: von, bis: bis, titel: el('cfg-titel').value.trim() || 'Reise' }, 'meta:reise');
    gewaehlterTag = null;
    allesZeichnen();
    toast('Reisezeitraum gespeichert');
    syncAnstossen();
  };
  el('btn-namen').onclick = function () {
    Cfg.name_a = el('cfg-name-a').value.trim() || 'Person 1';
    Cfg.name_b = el('cfg-name-b').value.trim() || 'Person 2';
    Cfg.ich = el('cfg-ich').value;
    cfgSichern();
    zeichneEinstellungen();
    zeichneKasse();
    toast('Gespeichert');
  };
  el('btn-sb').onclick = dialogSupabase;
  if (verlaufVerfuegbar) { el('btn-verlauf').onclick = verlaufLaden; }
  el('btn-einfuegen').onclick = dialogEinfuegen;
  el('btn-export').onclick = exportieren;
  el('btn-import').onclick = importieren;
}

/* Einfügen statt Datei: am Handy der einzige bequeme Weg, und der einzige,
   der ohne die Datei im Repo auskommt. Einmal auf einem Gerät eingefügt,
   verteilt der Sync den Verlauf von selbst auf das zweite. */
function dialogEinfuegen() {
  dialogOeffnen('Reisedaten einfügen',
    '<div class="hinweis" style="text-align:left;margin-bottom:12px">' +
      'Den Inhalt von <code>reiseverlauf.json</code> hier hineinkopieren. ' +
      'Ein Export aus dieser App funktioniert genauso. Bestehende Einträge ' +
      'bleiben erhalten, sofern ihr sie selbst bearbeitet habt.</div>' +
    '<div class="feld"><textarea id="f-json" style="min-height:190px" ' +
      'placeholder="{ &quot;items&quot;: { ... } }"></textarea></div>',
    function () {
      var text = feldWert('f-json');
      if (!text) { toast('Nichts eingefügt'); return false; }
      var roh;
      try {
        roh = JSON.parse(text);
      } catch (e) {
        toast('Das ist kein gültiges JSON');
        return false;
      }
      var zaehler = uebernehmen(roh.items || roh);
      gewaehlterTag = null;
      allesZeichnen();
      toast(zaehler ? zaehler + ' Einträge übernommen' : 'Alles schon aktuell');
    });
}

/* Lädt import/reiseverlauf.json direkt – am Handy deutlich bequemer als
   der Umweg über die Dateiauswahl. Eigene Änderungen bleiben erhalten,
   weil sie einen neueren Zeitstempel tragen als die Vorlage. */
function verlaufLaden() {
  fetch('import/reiseverlauf.json')
    .then(function (r) {
      if (!r.ok) { throw new Error('HTTP ' + r.status); }
      return r.json();
    })
    .then(function (roh) {
      var zaehler = uebernehmen(roh.items || roh);
      allesZeichnen();
      toast(zaehler ? zaehler + ' Einträge übernommen' : 'Alles schon aktuell');
      syncAnstossen();
    })
    .catch(function () { toast('Reiseverlauf nicht gefunden'); });
}

/* Merge-Regel für alle Importwege: neuerer Zeitstempel gewinnt, pro Eintrag. */
function uebernehmen(neu) {
  var zaehler = 0;
  for (var k in neu) {
    var fremd = neu[k];
    if (!fremd || !fremd.id) { continue; }
    var eigen = Items[fremd.id];
    if (!eigen || (fremd.ts || 0) > (eigen.ts || 0)) {
      fremd.dirty = true;
      Items[fremd.id] = fremd;
      zaehler++;
    }
  }
  if (zaehler) { sichern(); }
  return zaehler;
}

function exportieren() {
  /* Bewusst ohne Zugangsdaten: Schlüssel, Token und E-Mail bleiben auf dem
     Gerät. Sonst verschenkt man den Supabase-Zugang mit der Datei. */
  var blob = new Blob([JSON.stringify({
    items: Items,
    cfg: { name_a: Cfg.name_a, name_b: Cfg.name_b }
  }, null, 2)], { type: 'application/json' });
  var a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'nihon-pass-' + heuteIso() + '.json';
  a.click();
  setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
}

function importieren() {
  var inp = document.createElement('input');
  inp.type = 'file';
  inp.accept = '.json,application/json';
  inp.onchange = function () {
    var f = inp.files[0];
    if (!f) { return; }
    var leser = new FileReader();
    leser.onload = function () {
      try {
        var roh = JSON.parse(leser.result);
        var zaehler = uebernehmen(roh.items || roh);
        allesZeichnen();
        toast(zaehler + ' Einträge übernommen');
      } catch (e) {
        toast('Datei konnte nicht gelesen werden');
      }
    };
    leser.readAsText(f);
  };
  inp.click();
}

/* ==================== Dialoge ======================================= */

var dialogKontext = null;

function dialogOeffnen(titel, html, beimSpeichern, beimLoeschen) {
  el('dialog-titel').textContent = titel;
  el('dialog-form').innerHTML = html;
  el('dialog-huelle').classList.remove('versteckt');
  el('dialog-loeschen').classList.toggle('versteckt', !beimLoeschen);
  dialogKontext = { speichern: beimSpeichern, loeschen: beimLoeschen };

  /* Auswahl-Knöpfe verdrahten */
  Array.prototype.forEach.call(el('dialog-form').querySelectorAll('.wahl'), function (gruppe) {
    gruppe.onclick = function (ev) {
      var b = ev.target.closest('button');
      if (!b) { return; }
      ev.preventDefault();
      Array.prototype.forEach.call(gruppe.children, function (c) { c.classList.remove('aktiv'); });
      b.classList.add('aktiv');
    };
  });
}

function dialogSchliessen() {
  el('dialog-huelle').classList.add('versteckt');
  dialogKontext = null;
}

function wahlWert(name) {
  var aktiv = el('dialog-form').querySelector('[data-gruppe="' + name + '"] .aktiv');
  return aktiv ? aktiv.getAttribute('data-wert') : '';
}

function feldWert(id) {
  var f = el(id);
  return f ? f.value.trim() : '';
}

function wahlHtml(name, optionen, gewaehlt) {
  return '<div class="wahl" data-gruppe="' + name + '">' + optionen.map(function (o) {
    return '<button type="button" data-wert="' + o.key + '"' +
      (o.key === gewaehlt ? ' class="aktiv"' : '') + '>' + o.icon + ' ' + o.label + '</button>';
  }).join('') + '</div>';
}

function dialogPlan(id) {
  var d = id ? Items[id].d : { datum: gewaehlterTag, typ: 'aktivitaet' };
  dialogOeffnen(id ? 'Eintrag bearbeiten' : 'Neuer Programmpunkt',
    '<div class="feld-paar">' +
      '<div class="feld"><label>Datum</label><input type="date" id="f-datum" value="' + hesc(d.datum) + '"></div>' +
      '<div class="feld"><label>Uhrzeit</label><input type="time" id="f-zeit" value="' + hesc(d.zeit || '') + '"></div>' +
    '</div>' +
    '<div class="feld"><label>Art</label>' + wahlHtml('typ', PLAN_TYPEN, d.typ || 'aktivitaet') + '</div>' +
    '<div class="feld"><label>Abreise (nur bei Hotels)</label><input type="date" id="f-bis" value="' + hesc(d.bis || '') + '"></div>' +
    '<div class="feld"><label>Titel</label><input id="f-titel" value="' + hesc(d.titel || '') + '" placeholder="z. B. Shinkansen Tokio → Kyoto"></div>' +
    '<div class="feld"><label>Details</label><textarea id="f-detail" placeholder="Wagen 7, Sitz 12A">' + hesc(d.detail || '') + '</textarea></div>' +
    '<div class="feld"><label>Adresse</label><input id="f-adresse" value="' + hesc(d.adresse || '') + '"></div>' +
    '<div class="feld"><label>Adresse auf Japanisch (zum Vorzeigen)</label><input id="f-adresse-jp" value="' + hesc(d.adresse_jp || '') + '"></div>' +
    '<div class="feld"><label>Buchungsnummer</label><input id="f-code" value="' + hesc(d.code || '') + '"></div>',
    function () {
      var titel = feldWert('f-titel');
      if (!titel) { toast('Titel fehlt'); return false; }
      setzen('plan', {
        datum: feldWert('f-datum') || gewaehlterTag,
        zeit: feldWert('f-zeit'),
        bis: feldWert('f-bis'),
        typ: wahlWert('typ') || 'aktivitaet',
        titel: titel,
        detail: feldWert('f-detail'),
        adresse: feldWert('f-adresse'),
        adresse_jp: feldWert('f-adresse-jp'),
        code: feldWert('f-code')
      }, id);
      gewaehlterTag = feldWert('f-datum') || gewaehlterTag;
      zeichnePlan();
    },
    id ? function () { loeschen(id); zeichnePlan(); } : null);
}

function dialogAusgabe(id) {
  var d = id ? Items[id].d : {
    datum: (heuteIso() >= reise().von && heuteIso() <= reise().bis) ? heuteIso() : reise().von,
    kategorie: 'essen',
    zahler: Cfg.ich
  };
  var personen = [
    { key: 'a', icon: '👤', label: Cfg.name_a },
    { key: 'b', icon: '👤', label: Cfg.name_b },
    { key: 'gem', icon: '👛', label: 'Gemeinsame Kasse' }
  ];
  dialogOeffnen(id ? 'Ausgabe bearbeiten' : 'Neue Ausgabe',
    '<div class="feld-paar">' +
      '<div class="feld"><label>Betrag in Euro</label><input type="number" inputmode="decimal" step="0.01" id="f-betrag" value="' + hesc(d.betrag || '') + '" placeholder="0,00"></div>' +
      '<div class="feld"><label>Datum</label><input type="date" id="f-datum" value="' + hesc(d.datum) + '"></div>' +
    '</div>' +
    '<div class="feld"><label>Kategorie</label>' + wahlHtml('kategorie', AUSGABE_KATEGORIEN, d.kategorie) + '</div>' +
    '<div class="feld"><label>Bezahlt von</label>' + wahlHtml('zahler', personen, d.zahler) + '</div>' +
    '<div class="feld"><label>Notiz</label><input id="f-notiz" value="' + hesc(d.notiz || '') + '" placeholder="Ramen in Shinjuku"></div>',
    function () {
      var betrag = parseFloat(feldWert('f-betrag').replace(',', '.'));
      if (!(betrag > 0)) { toast('Betrag fehlt'); return false; }
      setzen('ausgabe', {
        datum: feldWert('f-datum'),
        betrag: betrag,
        kategorie: wahlWert('kategorie') || 'sonstiges',
        zahler: wahlWert('zahler') || 'a',
        notiz: feldWert('f-notiz')
      }, id);
      zeichneKasse();
    },
    id ? function () { loeschen(id); zeichneKasse(); } : null);
}

function dialogSupabase() {
  dialogOeffnen('Supabase-Sync',
    '<div class="hinweis" style="text-align:left;margin-bottom:12px">' +
      'Beide Geräte melden sich mit demselben Konto an. Zugangsdaten und Schlüssel ' +
      'bleiben ausschließlich auf dem Gerät.</div>' +
    '<div class="feld"><label>Project URL</label><input id="f-url" value="' + hesc(Cfg.sb_url || '') + '" placeholder="https://xxx.supabase.co"></div>' +
    '<div class="feld"><label>anon public key</label><input id="f-key" value="' + hesc(Cfg.sb_key || '') + '"></div>' +
    '<div class="feld"><label>E-Mail</label><input type="email" id="f-mail" autocomplete="username" value="' + hesc(Cfg.email || '') + '"></div>' +
    '<div class="feld"><label>Passwort</label><div class="pw-feld">' +
      '<input type="password" id="f-pw" autocomplete="current-password" placeholder="wird nicht gespeichert">' +
      '<button type="button" id="pw-auge" class="pw-auge" aria-label="Passwort anzeigen">👁️</button>' +
    '</div></div>',
    function () {
      Cfg.sb_url = feldWert('f-url').replace(/\/+$/, '');
      Cfg.sb_key = feldWert('f-key');
      Cfg.email = feldWert('f-mail');
      cfgSichern();
      anmelden(el('f-pw').value);
    });
  el('pw-auge').onclick = function () {
    var pw = el('f-pw');
    var zeigen = pw.type === 'password';
    pw.type = zeigen ? 'text' : 'password';
    this.textContent = zeigen ? '🙈' : '👁️';
    this.setAttribute('aria-label', zeigen ? 'Passwort verbergen' : 'Passwort anzeigen');
  };
}

/* ==================== Sync ========================================== */

var syncLaeuft = false;

function syncStatus(klasse) {
  el('sync-punkt').className = 'punkt ' + klasse;
}

function anmelden(passwort) {
  if (!Cfg.sb_url || !Cfg.sb_key || !Cfg.email || !passwort) {
    toast('Bitte alle Felder ausfüllen');
    return;
  }
  syncStatus('laeuft');
  fetch(Cfg.sb_url + '/auth/v1/token?grant_type=password', {
    method: 'POST',
    headers: { 'apikey': Cfg.sb_key, 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: Cfg.email, password: passwort })
  }).then(function (r) { return r.json(); }).then(function (a) {
    if (!a.access_token) { throw new Error(a.error_description || a.msg || 'Anmeldung fehlgeschlagen'); }
    Cfg.token = a.access_token;
    Cfg.refresh = a.refresh_token;
    Cfg.user_id = a.user && a.user.id;
    cfgSichern();
    toast('Verbunden');
    zeichneEinstellungen();
    return syncJetzt();
  }).catch(function (e) {
    syncStatus('fehler');
    toast(e.message);
  });
}

function erneuern() {
  return fetch(Cfg.sb_url + '/auth/v1/token?grant_type=refresh_token', {
    method: 'POST',
    headers: { 'apikey': Cfg.sb_key, 'Content-Type': 'application/json' },
    body: JSON.stringify({ refresh_token: Cfg.refresh })
  }).then(function (r) { return r.json(); }).then(function (a) {
    if (!a.access_token) { throw new Error('Sitzung abgelaufen – bitte neu anmelden'); }
    Cfg.token = a.access_token;
    Cfg.refresh = a.refresh_token;
    cfgSichern();
  });
}

function kopfzeilen() {
  return {
    'apikey': Cfg.sb_key,
    'Authorization': 'Bearer ' + Cfg.token,
    'Content-Type': 'application/json',
    'Prefer': 'resolution=merge-duplicates'
  };
}

var syncTimer = null;

/* Nach jeder Änderung, aber gebündelt – nicht bei jedem Tastendruck. */
function syncAnstossen() {
  if (!Cfg.token) { return; }
  clearTimeout(syncTimer);
  syncTimer = setTimeout(syncJetzt, 1500);
}

function syncJetzt() {
  if (!Cfg.sb_url || !Cfg.token) { syncStatus('aus'); return Promise.resolve(); }
  if (syncLaeuft) { return Promise.resolve(); }
  syncLaeuft = true;
  syncStatus('laeuft');

  return hochladen()
    .then(herunterladen)
    .then(function () {
      Cfg.letzter_sync = jetzt();
      cfgSichern();
      syncStatus('ok');
      allesZeichnen();
    })
    .catch(function (e) {
      /* Abgelaufenes Token einmal erneuern und erneut versuchen */
      if (/JWT|expired|401/i.test(e.message) && Cfg.refresh) {
        return erneuern().then(function () {
          syncLaeuft = false;
          return syncJetzt();
        }).catch(function (e2) {
          syncStatus('fehler');
          toast(e2.message);
        });
      }
      syncStatus('fehler');
    })
    .then(function () { syncLaeuft = false; });
}

function hochladen() {
  var offen = [], fotos = [];
  for (var k in Items) {
    if (!Items[k].dirty) { continue; }
    (Items[k].typ === 'foto' ? fotos : offen).push(Items[k]);
  }
  return zeilenSenden(offen).then(function () {
    /* Fotos einzeln – ein Stapel voller Bilder würde die Größengrenze
       der Anfrage reißen, und bei Funkloch ist wenigstens ein Teil oben. */
    return fotos.reduce(function (kette, e) {
      return kette.then(function () {
        if (e.weg) { return zeilenSenden([e]); }
        return fotoLaden(e.id).then(function (bild) {
          return zeilenSenden([e], bild ? Object.assign({}, e.d, { bild: bild }) : e.d);
        });
      });
    }, Promise.resolve());
  });
}

function zeilenSenden(liste, dStattdessen) {
  if (!liste.length) { return Promise.resolve(); }
  var nutzlast = liste.map(function (e) {
    return { user_id: Cfg.user_id, id: e.id, typ: e.typ, d: dStattdessen || e.d, ts: e.ts, weg: !!e.weg };
  });
  return fetch(Cfg.sb_url + '/rest/v1/items?on_conflict=user_id,id', {
    method: 'POST', headers: kopfzeilen(), body: JSON.stringify(nutzlast)
  }).then(function (r) {
    if (!r.ok) { return r.text().then(function (t) { throw new Error(t || ('HTTP ' + r.status)); }); }
    liste.forEach(function (e) { if (Items[e.id]) { delete Items[e.id].dirty; } });
    sichern();
  });
}

/* Abgeholt wird nach "srv" – dem Zeitstempel, den der Server vergibt.
   Nicht nach "ts": den bestimmt das schreibende Gerät, und ein Import mit
   absichtlich altem ts (Reiseverlauf) würde daran vorbeirutschen. Auch
   auseinanderlaufende Uhren spielen so keine Rolle mehr.
   Fehlt die Spalte noch, holen wir eben alles – dann funktioniert der
   Abgleich auch ohne eingespielte Migration, nur mit mehr Datenverbrauch. */
function herunterladen() {
  var zeiger = Cfg.sync_zeiger || 0;
  var pfad = '/rest/v1/items?select=*&srv=gt.' + zeiger + '&order=srv.asc';

  return fetch(Cfg.sb_url + pfad, { headers: kopfzeilen() })
    .then(function (r) {
      if (r.status === 400 || r.status === 404) {
        return fetch(Cfg.sb_url + '/rest/v1/items?select=*', { headers: kopfzeilen() });
      }
      return r;
    })
    .then(function (r) {
      if (!r.ok) { return r.text().then(function (t) { throw new Error(t || ('HTTP ' + r.status)); }); }
      return r.json();
    })
    .then(function (zeilen) {
      var neu = 0, hoechster = zeiger;
      zeilen.forEach(function (z) {
        if (z.srv && z.srv > hoechster) { hoechster = z.srv; }
        var eigen = Items[z.id];
        /* Neuerer Inhalts-Zeitstempel gewinnt – pro Eintrag, nicht pro Datei.
           Was hier ankommt, ist bereits abgeglichen und daher nicht dirty. */
        if (!eigen || z.ts > eigen.ts) {
          var d = z.d;
          /* Das Bild gehört in die IndexedDB, nicht in localStorage. */
          if (z.typ === 'foto') {
            if (z.weg) { fotoEntfernen(z.id); }
            else if (d && d.bild) {
              fotoSpeichern(z.id, d.bild);
              d = Object.assign({}, d);
              delete d.bild;
            }
          }
          Items[z.id] = { id: z.id, typ: z.typ, d: d, ts: z.ts, weg: !!z.weg };
          neu++;
        }
      });
      if (hoechster > zeiger) { Cfg.sync_zeiger = hoechster; cfgSichern(); }
      if (neu) { sichern(); }
      return neu;
    });
}

/* ==================== Navigation & Start ============================ */

function tabWechseln(name) {
  ['plan', 'kasse', 'challenge', 'karte', 'listen', 'info'].forEach(function (t) {
    el('tab-' + t).classList.toggle('versteckt', t !== name);
  });
  Array.prototype.forEach.call(document.querySelectorAll('.tab-knopf'), function (b) {
    b.classList.toggle('aktiv', b.getAttribute('data-tab') === name);
  });
  window.scrollTo(0, 0);
}

function allesZeichnen() {
  zeichneKopf();
  zeichnePlan();
  zeichneKasse();
  zeichneChallenge();
  zeichneKarte();
  zeichneListen();
  zeichneInfo();
}

function start() {
  laden();
  wetterLaden();
  allesZeichnen();

  /* "Als Nächstes" tickt mit, Wetter wird alle paar Stunden aufgefrischt */
  setInterval(zeichneNaechstes, 30000);
  wetterHolen();
  setInterval(wetterHolen, 30 * 60000);
  window.addEventListener('online', wetterHolen);

  /* Fotos liegen nur im Browser-Speicher – bitten, dass er sie nicht bei
     Platzmangel von sich aus wegräumt. */
  if (navigator.storage && navigator.storage.persist) { navigator.storage.persist(); }
  syncStatus(Cfg.token ? 'ok' : 'aus');

  document.addEventListener('click', function (ev) {
    var ziel = ev.target;

    /* Links (Telefon, Karte) tun, was Links tun – ohne Bearbeiten-Dialog. */
    if (ziel.closest('a')) { return; }

    if (!el('vorzeigen').classList.contains('versteckt') && ziel.closest('#vorzeigen')) {
      el('vorzeigen').classList.add('versteckt');
      return;
    }

    if (ziel.closest('#foto-ansicht')) {
      if (ziel.closest('#fa-loeschen')) {
        if (fotoOffen && confirm('Dieses Foto löschen – auch auf dem anderen Handy?')) {
          var fid = fotoOffen;
          loeschen(fid);
          fotoEntfernen(fid);
          fotoAnsichtZu();
          allesZeichnen();
          syncAnstossen();
        }
        return;
      }
      fotoAnsichtZu();
      return;
    }

    var fotoNeu = ziel.closest('[data-foto-neu]');
    if (fotoNeu) { fotoAufnehmen(fotoNeu.getAttribute('data-foto-neu')); return; }

    var foto = ziel.closest('[data-foto]');
    if (foto) { fotoZeigen(foto.getAttribute('data-foto')); return; }

    var tb = ziel.closest('[data-tagebuch]');
    if (tb) { dialogTagebuch(tb.getAttribute('data-tagebuch')); return; }

    var springen = ziel.closest('[data-springen]');
    if (springen) { gewaehlterTag = springen.getAttribute('data-springen'); zeichnePlan(); return; }

    var listenKnopf = ziel.closest('[data-listen]');
    if (listenKnopf) { listenModus = listenKnopf.getAttribute('data-listen'); zeichneListen(); return; }

    var pf = ziel.closest('[data-packfilter]');
    if (pf) { packFilter = pf.getAttribute('data-packfilter'); zeichneListen(); return; }

    var wo = ziel.closest('[data-wunschort]');
    if (wo) { wunschOrt = wo.getAttribute('data-wunschort'); zeichneListen(); return; }

    var ws = ziel.closest('[data-wunschsprung]');
    if (ws) {
      listenModus = 'wunsch';
      wunschOrt = ws.getAttribute('data-wunschsprung');
      zeichneListen();
      tabWechseln('listen');
      return;
    }

    if (ziel.closest('#btn-vorlage')) { vorlageUebernehmen(); return; }

    /* "⋯" an Pack- und Wunschzeilen öffnet den Dialog, die Zeile selbst hakt ab */
    var mehr = ziel.closest('.mehr[data-bearbeiten]');
    if (mehr) {
      var mid = mehr.getAttribute('data-bearbeiten');
      if (Items[mid].typ === 'pack') { dialogPack(mid); } else { dialogWunsch(mid); }
      return;
    }

    var pack = ziel.closest('[data-pack]');
    if (pack) { packUmschalten(pack.getAttribute('data-pack')); return; }

    var wunsch = ziel.closest('[data-wunsch]');
    if (wunsch) { wunschUmschalten(wunsch.getAttribute('data-wunsch')); return; }

    var taxi = ziel.closest('[data-taxi]');
    if (taxi) { taxiKarte(taxi.getAttribute('data-taxi')); return; }

    var phrase = ziel.closest('[data-phrase]');
    if (phrase) {
      var p = PHRASEN[+phrase.getAttribute('data-phrase')];
      vorzeigen(p.ro, p.jp, p.de);
      return;
    }

    var tabKnopf = ziel.closest('.tab-knopf');
    if (tabKnopf) { tabWechseln(tabKnopf.getAttribute('data-tab')); return; }

    var tagChip = ziel.closest('.tag-chip');
    if (tagChip) { gewaehlterTag = tagChip.getAttribute('data-tag'); zeichnePlan(); return; }

    var chal = ziel.closest('[data-chal]');
    if (chal) { chalUmschalten(chal.getAttribute('data-chal')); return; }

    var praef = ziel.closest('[data-praef]');
    if (praef) { praefUmschalten(praef.getAttribute('data-praef')); return; }

    var bearbeiten = ziel.closest('[data-bearbeiten]');
    if (bearbeiten) {
      var id = bearbeiten.getAttribute('data-bearbeiten');
      var typ = Items[id].typ;
      if (typ === 'plan') { dialogPlan(id); }
      else if (typ === 'info') { dialogInfo(id); }
      else { dialogAusgabe(id); }
      return;
    }

    var fab = ziel.closest('[data-neu]');
    if (fab) {
      var neu = fab.getAttribute('data-neu');
      if (neu === 'plan') { dialogPlan(null); }
      else if (neu === 'info') { dialogInfo(null); }
      else if (neu === 'liste') { if (listenModus === 'pack') { dialogPack(null); } else { dialogWunsch(null); } }
      else { dialogAusgabe(null); }
      return;
    }
  });

  el('dialog-zu').onclick = dialogSchliessen;
  el('dialog-huelle').onclick = function (ev) {
    if (ev.target === el('dialog-huelle')) { dialogSchliessen(); }
  };
  el('dialog-speichern').onclick = function () {
    if (!dialogKontext) { return; }
    if (dialogKontext.speichern() === false) { return; }
    dialogSchliessen();
    syncAnstossen();
  };
  el('dialog-loeschen').onclick = function () {
    if (!dialogKontext || !dialogKontext.loeschen) { return; }
    if (!confirm('Diesen Eintrag wirklich löschen?')) { return; }
    dialogKontext.loeschen();
    dialogSchliessen();
    syncAnstossen();
  };
  el('btn-sync').onclick = function () {
    if (!Cfg.token) {
      tabWechseln('info');
      el('klapp-einstellungen').open = true;
      dialogSupabase();
      return;
    }
    syncJetzt();
  };

  /* Der Knopf für die Beilage erscheint nur, wenn die Datei auch daneben
     liegt – also beim lokalen Entwickeln. Im veröffentlichten Repo fehlt
     sie, und dort wird gar nicht erst gefragt: Der 404 würde sonst bei
     jedem Start in der Konsole stehen. */
  if (/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname)) {
    fetch('import/reiseverlauf.json', { method: 'HEAD' }).then(function (r) {
      if (r.ok) { verlaufVerfuegbar = true; zeichneEinstellungen(); }
    }).catch(function () { /* nicht vorhanden, alles gut */ });
  }

  window.addEventListener('online', syncJetzt);
  if (Cfg.token) { syncJetzt(); }

  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    navigator.serviceWorker.register('sw.js');
  }
}

start();
