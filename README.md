# Nihon-Pass 🗾

Reise-App für zwei – eine gemeinsame Japanreise planen, abrechnen und
nebenbei eine Challenge abarbeiten.

Sechs Bereiche:

| Tab | Inhalt |
|---|---|
| **Plan** | Timeline pro Tag; Tageskopf mit Ort, Kanji und Wetter; „Als Nächstes“ (nächster Termin in 48 h); Erinnerung an offene Wünsche am Ort; Tagebuch (ein Satz pro Person und Tag) mit Fotos |
| **Kasse** | Ausgaben in Euro mit Ausgleichsrechnung |
| **Challenge** | 72 Team-Aufgaben, 860 Punkte, Beweisfoto pro Aufgabe, Galerie |
| **Karte** | betretene Präfekturen |
| **Listen** | Packliste (Vorschlagsliste, pro Person/gemeinsam) und Wunschliste pro Ort |
| **Infos** | Notruf, Kontakte, Unterkünfte mit Taxi-Karte, Flüge, Sätze zum Vorzeigen, eigene Info-Karten, Einstellungen |

**Fotos** liegen in der IndexedDB (`nihonpass-fotos`), nicht in
localStorage – der ist nach rund 5 MB voll. Im Speicher steht nur der
Eintrag `foto:…` mit `{ bezug, datum, von }`; `bezug` ist `tag:JJJJ-MM-TT`
oder `chal:<id>`. Beim Hochladen wandert das Bild als `d.bild` (JPEG,
max. 1280 px, ~150 KB) mit, **einzeln pro Anfrage**; beim Herunterladen
wird es sofort wieder in die IndexedDB ausgelagert. Im JSON-Export sind
Fotos nicht enthalten.

**Wetter** kommt von Open-Meteo (ohne Schlüssel, 16 Tage voraus) für die
Stadtkoordinaten aus `ORTE` – nie für Hoteladressen. Es bleibt lokal
(`nihonpass.wetter`), wird alle 3 Stunden aufgefrischt und hält offline.

Design: „Herbst in Japan“ – Washi-Papier, Momiji-Rot, Kaki und Ginkgo-Gold,
Seigaiha-Muster im Kopf. Folgt dem Hell/Dunkel-Modus des Handys.

## Starten

```
start.bat
```

öffnet http://localhost:5010. Alternativ über die Preview-Konfiguration
`nihon-pass` in `.claude/launch.json`.

## Architektur

**Local-first.** Alle Daten liegen in `localStorage`, die App funktioniert
zu 100 % offline – im Zug, im Tempel, ohne Roaming. Der Service Worker
cacht die App-Shell, ein Start ganz ohne Netz ist möglich.

Jeder Eintrag ist ein eigenes Objekt:

```js
{ id: "ausgabe:x7k2p9", typ: "ausgabe", d: {…}, ts: 1760000000000, weg: false }
```

Der Sync gleicht **pro Eintrag** ab, nicht pro Datei: Beim Herunterladen
gewinnt der neuere Zeitstempel. Deshalb kann nichts überschrieben werden,
wenn beide gleichzeitig etwas eintragen. Gelöschtes hinterlässt einen
Grabstein (`weg: true`), damit das andere Gerät die Löschung mitbekommt.

**Zwei Zeitstempel, zwei Aufgaben** – das ist der Kern und war schon einmal
die Ursache eines Fehlers:

| Spalte | vergeben von | entscheidet |
|---|---|---|
| `ts` | dem schreibenden Gerät | wessen Fassung **gewinnt** |
| `srv` | dem Server (Trigger) | was ein Gerät noch **nicht gesehen** hat |

Der Abhol-Zeiger muss an `srv` hängen. Hängt er an `ts`, verschwinden
Einträge: Ein Import mit absichtlich altem `ts` (der Reiseverlauf trägt den
1. Juni) rutscht am Filter vorbei, und auseinanderlaufende Uhren zwischen
Handy und Rechner tun dasselbe. Fehlt die Spalte `srv`, holt die App
ersatzweise alles – funktioniert, kostet nur mehr Daten.

`typ` ist einer von `plan`, `ausgabe`, `chal`, `praef`, `info`, `pack`,
`wunsch`, `tagebuch` (id `tagebuch:DATUM:a|b`), `foto`, `meta`.

`info`-Karten tragen `{ gruppe, titel, text, pos }`; die Gruppen stehen in
`INFO_GRUPPEN` in `data.js`. Allgemeines, das für jede Japanreise gilt
(Notruf, Botschaft, Phrasen, Tipps), steht fest in `data.js` – Persönliches
nur in `info`-Einträgen.

## Reisedaten

**Im Repo liegen keine.** Reisezeitraum, Hotels und Termine kommen erst
im Browser dazu und bleiben auf dem Gerät beziehungsweise in Supabase.
`data.js` enthält nur einen neutralen Platzhalter, `import/` ist per
`.gitignore` ausgeschlossen.

Drei Wege hinein, alle unter *Infos → Einstellungen & Sync*:

| Weg | wofür |
|---|---|
| **Reisedaten einfügen** | JSON in ein Textfeld kopieren – funktioniert auch am Handy |
| **Aus Datei importieren** | Dateiauswahl, praktisch am Rechner |
| **Reiseverlauf aus der Beilage** | erscheint nur, wenn lokal `import/reiseverlauf.json` daneben liegt |

Einmal auf einem Gerät eingelesen genügt: Der Sync verteilt alles auf das
zweite Gerät. Der Reisezeitraum reist als Eintrag `meta:reise` mit.

Alle Wege sind mehrfach ausführbar. Die ids sind fest vergeben, und der
Merge nimmt nur Einträge mit **neuerem** Zeitstempel – eigene Änderungen
in der App tragen immer einen jüngeren Stempel als die Vorlage und
überleben jeden erneuten Import.

Kommen neue Daten vom Reisebüro, den betroffenen Eintrag in der JSON
anpassen **und `ts` hochsetzen**, sonst wird er nicht übernommen.

Der Export lässt Zugangsdaten bewusst weg – Supabase-Schlüssel, Token und
E-Mail bleiben auf dem Gerät.

## Supabase einrichten

1. Auf [supabase.com](https://supabase.com) ein Projekt anlegen,
   Region **Frankfurt (eu-central-1)**.
2. `supabase-setup.sql` im SQL-Editor ausführen (legt Tabelle, Trigger + RLS an).
   Bei einem Projekt, das schon vor dieser Änderung stand, stattdessen
   `supabase-migration-sync.sql` – ergänzt `srv` samt Trigger.
3. Unter *Authentication → Users* **ein** gemeinsames Konto anlegen
   (E-Mail + Passwort). Beide Geräte melden sich damit an.
4. In der App: Tab **Infos → Einstellungen & Sync → Supabase einrichten**, dort Project URL,
   anon public key, E-Mail und Passwort eintragen.

Der anon-Key darf im Frontend stehen. Row Level Security bindet jede Zeile
an `auth.uid()` – ohne Anmeldung kommt niemand an die Daten.

> Gratis-Projekte pausieren nach 7 Tagen ohne Zugriff. Dann im Dashboard
> einmal aufwecken.

## Kassen-Logik

Alle Ausgaben werden 50/50 geteilt. Was aus der **gemeinsamen Kasse** kam,
erzeugt keine Schuld. Der Ausgleich ist deshalb die halbe Differenz dessen,
was beide einzeln bezahlt haben.

## Challenge anpassen

`data.js` bearbeiten – Aufgaben ergänzen, streichen, Punkte ändern.
Einzige Regel: **jede Aufgabe braucht eine eindeutige `id`**, sonst
verlieren gesetzte Häkchen ihre Zuordnung.

Ränge: Gaijin → Kōhai (150) → Tabibito (300) → Tsū (450) → Senpai (600)
→ Tennō (860).

## Icons

`icon-180/192/512.png` stammen aus einer generierten Vorlage. Neu erzeugen:
Icon-Rechteck im Quellbild über den voll deckenden Alphabereich messen,
quadratisch zuschneiden, auf `#1b2a4a` legen (die abgerundeten Ecken sind
transparent) und auf die drei Größen skalieren.

## Offen

- PDF-Export des Reisetagebuchs nach der Reise

Was beim Reisebüro noch offen ist, steht in `import/reiseverlauf.json` –
die betroffenen Einträge tragen den Hinweis im Detailtext und liegen
bewusst außerhalb des Repos.
