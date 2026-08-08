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
    box.textContent = 'Reisezeitraum noch nicht gesetzt – unter 🗾 Einstellungen';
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
      'Bitte unter 🗾 Einstellungen prüfen.</div>';
    return;
  }
  if (!gewaehlterTag || tage.indexOf(gewaehlterTag) < 0) {
    gewaehlterTag = tage.indexOf(heute) >= 0 ? heute : tage[0];
  }

  var leiste = el('tag-leiste');
  leiste.innerHTML = tage.map(function (iso) {
    var d = isoZuDatum(iso);
    var kl = 'tag-chip' + (iso === gewaehlterTag ? ' aktiv' : '') + (iso === heute ? ' heute' : '');
    return '<div class="' + kl + '" data-tag="' + iso + '">' +
      '<div class="wt">' + WOCHENTAGE[d.getDay()] + '</div>' +
      '<div class="tg">' + d.getDate() + '</div></div>';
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
  var kopf = unterkunft ? '<div class="unterkunft" data-bearbeiten="' + unterkunft.id + '">' +
    '🏨 <span>' + hesc(unterkunft.d.titel) + '</span></div>' : '';

  var liste = el('plan-liste');
  if (!eintraege.length) {
    liste.innerHTML = kopf + '<div class="leer">Für diesen Tag ist noch nichts eingetragen.<br>' +
      'Mit + hinzufügen – oder die Reisebüro-Planung importieren.</div>';
    return;
  }

  liste.innerHTML = kopf + eintraege.map(function (e) {
    var typ = findeTyp(PLAN_TYPEN, e.d.typ);
    var s = '<div class="eintrag" data-bearbeiten="' + e.id + '">' +
      '<div class="ikon">' + typ.icon + '</div><div class="inhalt">' +
      '<div class="zeile1"><span class="titel">' + hesc(e.d.titel) + '</span>' +
      (e.d.zeit ? '<span class="zeit">' + hesc(e.d.zeit) + '</span>' : '') + '</div>';
    if (e.d.typ === 'hotel' && e.d.bis) {
      var n = Math.round((isoZuDatum(e.d.bis) - isoZuDatum(e.d.datum)) / 86400000);
      var ab = isoZuDatum(e.d.bis);
      s += '<div class="detail">' + n + ' ' + (n === 1 ? 'Nacht' : 'Nächte') +
        ', Abreise ' + ab.getDate() + '. ' + MONATE[ab.getMonth()] + '</div>';
    }
    if (e.d.detail) { s += '<div class="detail">' + hesc(e.d.detail) + '</div>'; }
    if (e.d.adresse) { s += '<div class="detail">📍 ' + hesc(e.d.adresse) + '</div>'; }
    if (e.d.adresse_jp) { s += '<div class="detail">🇯🇵 ' + hesc(e.d.adresse_jp) + '</div>'; }
    if (e.d.code) { s += '<div class="code">' + hesc(e.d.code) + '</div>'; }
    return s + '</div></div>';
  }).join('');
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

  el('challenge-liste').innerHTML = KATEGORIEN.map(function (kat) {
    var eigene = CHALLENGES.filter(function (c) { return c.cat === kat.key; });
    if (!eigene.length) { return ''; }
    var fertig = eigene.filter(function (c) { return erledigt[c.id]; }).length;
    var s = '<div class="kat-kopf"><span>' + kat.icon + ' ' + kat.label + '</span>' +
      '<span class="zaehler">' + fertig + '/' + eigene.length + '</span></div>';
    s += eigene.map(function (c) {
      var ok = !!erledigt[c.id];
      return '<div class="aufgabe' + (ok ? ' erledigt' : '') + '" data-chal="' + c.id + '">' +
        '<div class="haken">' + (ok ? '✓' : '') + '</div>' +
        '<div class="text">' + hesc(c.text) + '</div>' +
        '<div class="pts">' + c.pts + '</div></div>';
    }).join('');
    return s;
  }).join('');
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
      hesc(p.name.slice(0, 4)) + '</div>';
  }).join('');

  zeichneEinstellungen();
}

function praefUmschalten(pid) {
  var id = 'praef:' + pid;
  var vorhanden = Items[id] && !Items[id].weg && Items[id].d.besucht;
  setzen('praef', { pid: pid, besucht: !vorhanden }, id);
  zeichneKarte();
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
    '<div class="feld"><label>E-Mail</label><input type="email" id="f-mail" value="' + hesc(Cfg.email || '') + '"></div>' +
    '<div class="feld"><label>Passwort</label><input type="password" id="f-pw" placeholder="wird nicht gespeichert"></div>',
    function () {
      Cfg.sb_url = feldWert('f-url').replace(/\/+$/, '');
      Cfg.sb_key = feldWert('f-key');
      Cfg.email = feldWert('f-mail');
      cfgSichern();
      anmelden(feldWert('f-pw'));
    });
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
  var offen = [];
  for (var k in Items) { if (Items[k].dirty) { offen.push(Items[k]); } }
  if (!offen.length) { return Promise.resolve(); }

  var nutzlast = offen.map(function (e) {
    return { user_id: Cfg.user_id, id: e.id, typ: e.typ, d: e.d, ts: e.ts, weg: !!e.weg };
  });

  return fetch(Cfg.sb_url + '/rest/v1/items?on_conflict=user_id,id', {
    method: 'POST', headers: kopfzeilen(), body: JSON.stringify(nutzlast)
  }).then(function (r) {
    if (!r.ok) { return r.text().then(function (t) { throw new Error(t || ('HTTP ' + r.status)); }); }
    offen.forEach(function (e) { delete Items[e.id].dirty; });
    sichern();
  });
}

function herunterladen() {
  var seit = Cfg.letzter_sync || 0;
  return fetch(Cfg.sb_url + '/rest/v1/items?select=*&ts=gt.' + seit, {
    headers: kopfzeilen()
  }).then(function (r) {
    if (!r.ok) { return r.text().then(function (t) { throw new Error(t || ('HTTP ' + r.status)); }); }
    return r.json();
  }).then(function (zeilen) {
    var neu = 0;
    zeilen.forEach(function (z) {
      var eigen = Items[z.id];
      /* Neuerer Zeitstempel gewinnt – pro Eintrag, nicht pro Datei. */
      if (!eigen || z.ts > eigen.ts) {
        Items[z.id] = { id: z.id, typ: z.typ, d: z.d, ts: z.ts, weg: !!z.weg };
        neu++;
      }
    });
    if (neu) { sichern(); }
  });
}

/* ==================== Navigation & Start ============================ */

function tabWechseln(name) {
  ['plan', 'kasse', 'challenge', 'karte'].forEach(function (t) {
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
}

function start() {
  laden();
  allesZeichnen();
  syncStatus(Cfg.token ? 'ok' : 'aus');

  document.addEventListener('click', function (ev) {
    var ziel = ev.target;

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
      if (Items[id].typ === 'plan') { dialogPlan(id); } else { dialogAusgabe(id); }
      return;
    }

    var fab = ziel.closest('[data-neu]');
    if (fab) {
      if (fab.getAttribute('data-neu') === 'plan') { dialogPlan(null); } else { dialogAusgabe(null); }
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
    if (!Cfg.token) { tabWechseln('karte'); dialogSupabase(); return; }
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
