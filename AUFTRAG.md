# Bauauftrag: MTLearning – Version 1

Dieses Dokument ist der Auftrag für Claude Code. Bitte vollständig lesen, bevor du anfängst.
Bei Unklarheiten lieber eine sinnvolle Annahme treffen, sie im README unter „Annahmen“ notieren und weiterbauen.

## 1. Worum es geht

MTLearning ist eine Lern-App für MTL-Azubis (Medizinische Technologie für Laboratoriumsanalytik).
Kern ist eine tägliche Quizrunde mit 5 Fragen, dazu Streak, Level und ein kleines virtuelles Labor,
das man kosmetisch aufwertet. Zielplattform ist Android (Google Play Store), gebaut als Web-App
und mit Capacitor verpackt.

Die Fragen schreibt und prüft der Autor selbst in einem Fragenkatalog (Tabelle). Die App liest sie als JSON.
**Erfinde keine eigenen Fragen.** Für Entwicklung und Tests gibt es `data/fragen-beispiel.json`.

## 2. Technik

- Vite + React + TypeScript
- Capacitor (aktuelle stabile Version) mit Android-Plattform
- Speicherung lokal auf dem Gerät: `@capacitor/preferences`, im Browser Fallback auf `localStorage`.
  Kein Backend, keine Nutzerkonten in v1.
- Tests mit Vitest für die Logik (Auswertung, Rundenauswahl, Wiederholung, XP/Level, Streak)
- Keine schweren UI-Bibliotheken. Eigene Komponenten, Styling über CSS-Variablen (für die zwei Designs).
- Alles offline lauffähig. Keine externen Schriften per CDN zur Laufzeit; Schriften lokal einbinden
  (`@fontsource/inter`, `@fontsource/space-grotesk`, `@fontsource/ibm-plex-mono`, `@fontsource/silkscreen`).

## 3. Datenformat

### 3.1 Fragen (`fragen.json`)

Ein Array von Objekten. Felder entsprechen den Spalten des Fragenkatalogs:

| Feld | Typ | Bedeutung |
|---|---|---|
| `id` | string | z. B. `G2-04`, Folgefragen `G2-04a` |
| `fach` | string | z. B. `Gerinnung`, `Präanalytik`, `Hämatologie`, `Fallbeispiele` |
| `block` | string | z. B. `2 Globaltests` |
| `schwierigkeit` | `"leicht" \| "mittel" \| "schwer"` | |
| `status` | `"Entwurf" \| "in Korrektur" \| "geprüft"` | |
| `typ` | `"mc" \| "bild"` | Multiple Choice oder Bildbeschriftung |
| `frage` | string | Fragetext |
| `antworten` | string[4] | nur bei `mc` |
| `richtig` | `"A" \| "B" \| "C" \| "D"` | nur bei `mc`, bezieht sich auf `antworten` |
| `erklaerung` | string | wird nach dem Antworten gezeigt |
| `hinweis` | string \| null | optional, vor dem Antworten aufklappbar |
| `folgefrageZu` | string \| null | ID der Frage, auf die diese Folgefrage aufbaut |
| `bild` | string \| null | Dateiname in `public/bilder/` |
| `markierung` | string \| null | Nummer im Bild, z. B. `"3"` |
| `akzeptiert` | string[] | nur bei `bild`: alle gültigen Antworten |
| `schluesselwoerter` | string[] | nur bei `bild`: Wörter für „fast richtig“ |

Wichtig:
- In der fertigen App werden **nur Fragen mit `status: "geprüft"`** verwendet.
  Ein Entwickler-Schalter (z. B. `?dev=1` oder in den Einstellungen nach 7× Tippen auf die Versionsnummer)
  zeigt zusätzlich Entwürfe an, mit sichtbarer Markierung „Entwurf“.
- Antworten werden bei jeder Anzeige zufällig gemischt.
- Bildfragen: Alle Zeilen mit gleichem `bild` und gleichem `frage`-Text bilden **eine** Bildaufgabe
  mit mehreren Eingabefeldern (eins pro `markierung`).
- Folgefragen (`folgefrageZu` gesetzt) kommen nicht in die Tagesrunde. Sie erscheinen nur über den
  „Weiterdenken“-Button nach der Ausgangsfrage.

### 3.2 Fälle (`faelle.json`)

Fallbeispiele sind ein eigener Modus. Ein Fall hat einen Kopf und mehrere Schritte (Fragen):

```json
{
  "id": "FG-01",
  "untergruppe": "Gerinnung",
  "schwierigkeit": "schwer",
  "status": "Entwurf",
  "titel": "Verlängerte aPTT vor der OP",
  "beschreibung": "…",
  "laborwerte": [{ "test": "aPTT", "wert": "48 s", "referenz": "25–37 s" }],
  "schritte": ["FG-01-1", "FG-01-2", "FG-01-3"]
}
```

Die Schritte sind normale Fragen in `fragen.json` (Fach `Fallbeispiele`).

### 3.3 Konverter

Schreibe `tools/convert.ts` (per `npm run convert` ausführbar), das einen CSV-Export der Tabellenblätter
„Fragen“ und „Fälle“ in `public/data/fragen.json` und `public/data/faelle.json` umwandelt.
Spaltenköpfe im Blatt „Fragen“ (in dieser Reihenfolge):

`ID, Fach, Block, Schwierigkeit, Status, Frage, Antwort A, Antwort B, Antwort C, Antwort D, Richtig, Erklärung, Hinweis, Folgefrage zu, Fragetyp, Bild, Markierung, Akzeptierte Antworten, Schlüsselwörter (fast richtig)`

- `Fragetyp` „Multiple Choice“ → `mc`, „Bildbeschriftung“ → `bild`
- `Akzeptierte Antworten` und `Schlüsselwörter` sind durch `;` getrennt
- Leere Zellen → `null` bzw. leeres Array
- Der Konverter prüft: jede `mc`-Frage hat 4 Antworten und ein gültiges `richtig`; jede `folgefrageZu`
  verweist auf eine existierende ID; keine doppelten IDs. Fehler werden mit ID ausgegeben.
- Zusätzlich gibt er eine Warnung aus, wenn bei einer `mc`-Frage die richtige Antwort mehr als 30 %
  länger ist als die längste falsche (verrät sonst die Lösung).

Bis echte Daten da sind, kopiert der Build `data/fragen-beispiel.json` nach `public/data/fragen.json`,
`data/faelle-beispiel.json` nach `public/data/faelle.json` und `data/bilder/*` nach `public/bilder/`.

Hinweise zu den Beispieldaten:
- Die Folgefrage `G2-04a` und der Fall `FG-01` sind noch im Status „Entwurf“, also nur im Dev-Modus sichtbar.
- Fall-Schritte verketten sich über `folgefrageZu` (erster Schritt verweist auf die Fall-ID). Fragen mit
  Fach `Fallbeispiele` gehören immer zum Fallmodus und nie in Tagesrunde oder freies Üben.
- Bei `typ: "bild"` sind `antworten` leer und `richtig` ist `null`.

## 4. Funktionen in v1

### 4.1 Start
- Begrüßung, Streak-Anzeige (Tage in Folge), Level mit XP-Balken
- Große Karte „Tagesrunde · 5 Fragen“ mit Start-Button; nach Abschluss „Heute erledigt“ und Möglichkeit, eine Extra-Runde zu spielen (zählt nicht doppelt für den Streak)
- Kachel „Wiederholen (n)“: Anzahl fälliger Fragen aus der Wiederholung
- Kachel „Fall des Tages“: im Premium gesperrt (siehe 4.9)
- Liste der Fächer mit Fortschritt (gesehene / verfügbare Fragen)
- Untere Navigation: Start, Fächer, Labor, Profil/Einstellungen

### 4.2 Tagesrunde
- 5 Fragen: 2 leicht, 2 mittel, 1 schwer (falls nicht genug vorhanden: auffüllen mit der nächstliegenden Stufe)
- Mischung über alle Fächer; bevorzugt Fragen, die der Nutzer noch nie gesehen hat
- Fällige Wiederholungsfragen dürfen bis zu 2 der 5 Plätze belegen
- Bildaufgaben zählen als eine Frage
- Keine Folgefragen, keine Fall-Schritte

### 4.3 Frage-Ansicht (Multiple Choice)
- Fortschrittsbalken (z. B. 3/5), Fach · Block · Schwierigkeit als Chip
- Fragetext, 4 gemischte Antworten als große Buttons (min. 48 px hoch)
- Optional „Hinweis anzeigen“
- Nach dem Tippen: richtige Antwort grün mit Haken, gewählte falsche rot mit Kreuz,
  zusätzlich Textlabels („Richtig“, „Deine Antwort“) – nicht nur Farbe
- Kurzes Feedback-Label (abwechselnd „Richtig.“, „Genau.“, „Sehr gut.“ bzw. „Nicht ganz.“, „Knapp daneben.“, „Fast.“, „Leider nicht.“)
- Erklärung darunter
- Wenn eine Folgefrage existiert: Button „Weiterdenken →“ mit dem Fragetext der Folgefrage. Die Folgefrage
  wird direkt im Anschluss gezeigt, gibt XP, zählt aber nicht zu den 5 Rundenfragen
- Button „Weiter“

### 4.4 Bildbeschriftung (Freitext)
- Bild (SVG/PNG aus `public/bilder/`) mit nummerierten Markierungen (die Nummern sind im Bild selbst)
- Für jede Markierung ein Textfeld
- „Prüfen“ erst, wenn alle Felder ausgefüllt sind (sonst Hinweis „Bitte noch ausfüllen: Nr. …“)
- Auswertung je Feld in drei Stufen (genau so umsetzen und testen):
  1. **Normalisieren**: Kleinschreibung, ä→ae, ö→oe, ü→ue, ß→ss, alle Zeichen außer a–z entfernen.
     Akzeptierte Antworten und Schlüsselwörter genauso normalisieren.
  2. **Verwechslung**: Für jede *andere* Markierung desselben Bildes die kleinste Levenshtein-Distanz
     zu deren akzeptierten Antworten berechnen. Ist eine davon ein Treffer (Distanz ≤ Toleranz, siehe 3.)
     und kleiner als die Distanz zur eigenen Markierung → **rot** mit Text „Das wäre Nr. X. Gesucht: …“.
     (Grund: „Vas afferens“ und „Vas efferens“ unterscheiden sich nur in einem Buchstaben.)
  3. **Grün**: Distanz zu einer akzeptierten Antwort ≤ 1 (bei Antworten mit ≤ 6 Zeichen) bzw. ≤ 2 (länger).
  4. **Orange („Fast. Gemeint ist: …“)**: Eingabe enthält eines der Schlüsselwörter, oder die Distanz ist
     ≤ max(3, 35 % der Eingabelänge).
  5. Sonst **rot** mit „Richtig wäre: …“ (erste akzeptierte Antwort).
- Punkte: grün 1, orange 0,5. Orange zählt für die Wiederholung als falsch.
- Unter jedem Feld Icon + Text, nicht nur Farbe.

### 4.5 Rundenabschluss
- Ergebnis (x von 5), gewonnene XP, Streak (+1 wenn erste abgeschlossene Tagesrunde des Kalendertags)
- Bei Level-Aufstieg: Hinweis „Level X erreicht – neues Labor-Upgrade verfügbar“

### 4.6 Wiederholung (Karteikasten / Leitner)
- 5 Fächer mit Abständen 1, 2, 4, 8, 16 Tage
- Falsch (oder orange) → Fach 1, fällig morgen
- Richtig → ein Fach höher; nach Fach 5 gilt die Frage als gelernt
- Neue, erstmals richtig beantwortete Fragen starten in Fach 2
- Modus „Wiederholen“ zeigt alle heute fälligen Fragen

### 4.7 Fächer und freies Üben
- Liste aller Fächer mit Blöcken und Anzahl verfügbarer Fragen
- Leere Fächer/Blöcke werden ausgeblendet
- Ein Block lässt sich frei üben (Runde mit 10 Fragen aus dem Block, oder alle, wenn weniger)
- Freies Üben gibt XP, zählt aber nicht für den Streak

### 4.8 XP, Level, Streak
- XP pro richtiger Antwort: leicht 5, mittel 10, schwer 15; orange die Hälfte; falsch 1 (fürs Dranbleiben)
- Level-Schwellen: Level n braucht insgesamt 50 · n · (n+1) XP (Level 1 bei 100, Level 2 bei 300, …).
  Die Formel zentral als Konstante/Funktion, damit sie leicht änderbar ist.
- Levelnamen (Deko): 1 Praktikant:in, 2 Azubi 1. Jahr, 3 Azubi 2. Jahr, 4 Laborant:in, 5 MTL,
  6 Fach-MTL, 7 Laborleitung, 8 Labor-Legende (danach bleibt der letzte Name, Zahl steigt weiter)
- Streak: zählt Kalendertage (lokale Zeit) mit abgeschlossener Tagesrunde. Ein ausgelassener Tag setzt auf 0.

### 4.9 Labor-Hub
- Ein 2D-Raum mit festen Plätzen, rein kosmetisch:
  Gerinnungsanalyzer, Zentrifuge, Mikroskop, Kühlschrank, Pipetten-Station, Laborbank, Kaffeemaschine, Wanddeko
- Jeder Platz hat 5 Stufen. Jedes Level gibt 1 Upgrade-Punkt, den der Nutzer einem Platz seiner Wahl gibt.
- Darstellung: einfache SVG-Grafiken, je Stufe sichtbar anders (Farbe, Details, Größe).
  Es müssen keine aufwendigen Illustrationen sein; Hauptsache, ein Upgrade ist sofort erkennbar.
  Die Grafiken sauber als eigene Komponenten anlegen, damit sie später ersetzt werden können.
- Liste der Plätze mit Stufe (z. B. „Mikroskop · Stufe 1 von 5 · Schulmodell“) und Stufennamen

### 4.10 Fallmodus (Premium)
- Eigener Bereich „Fälle“: Fallkopf (Titel, Beschreibung, Laborwert-Tabelle mit Referenzbereichen), dann die Schritte nacheinander als Fragen
- In v1 hinter einem Premium-Flag. Im Dev-Modus freigeschaltet.

### 4.11 Profil & Einstellungen
- Design wählen: **Modern** (Standard) oder **Retro** (alte Laborsoftware)
- „Werbung entfernen“ – in v1 nur Platzhalter (siehe 5.)
- Statistik: beantwortete Fragen, Trefferquote je Fach
- Fortschritt zurücksetzen (mit Bestätigung)
- Bildnachweise (Liste, falls Bilder mit Lizenzhinweis verwendet werden) und Impressum/Datenschutz als Platzhalter-Seiten

## 5. Werbung und Kauf (nur vorbereiten)

AdMob und Google Play Billing werden **noch nicht** eingebunden. Lege eine Schnittstelle `monetization.ts` an mit
`isPremium()`, `isAdFree()`, `showInterstitialAd()` usw., aktuell als Stub (keine Werbung, Premium aus,
im Dev-Modus an). Sichtbar: ein dezenter Platzhalter-Banner „Anzeige“ auf Start und Rundenabschluss,
der bei `isAdFree()` verschwindet. Keine Werbung während einer Frage.

## 6. Design

Zwei Themes über CSS-Variablen, umschaltbar ohne Neustart.

**Modern**
- Hintergrund `#F3F6FA`, Karten `#FFFFFF`, Text `#13233A`, gedämpfter Text `#5A6B80`
- Primär `#1D5FB8`, Primär hell `#E3EDFA`, Streak-Akzent `#A84A08` auf `#FFF1E6`
- Richtig `#1E7A46` auf `#EAF6EF`, Falsch `#C0392B` auf `#FFF0EE`, Fast richtig `#A15C00` auf `#FFF4E0`
- Schrift: Inter, Überschriften Space Grotesk
- Abgerundete Karten (16 px), dezente Schatten, große Touch-Flächen

**Retro** (wie eine Windows-Laborsoftware der 90er)
- Desktop-Hintergrund `#008080`, Fenster `#C0C0C0` mit 3D-Rahmen (hell oben/links `#FFFFFF`, dunkel unten/rechts `#404040`)
- Titelleiste `#000080` mit weißer Schrift, Menüzeile, Statusleiste unten
- Schrift IBM Plex Mono, Logo in Silkscreen
- Begriffe im Retro-Theme: Runde = „Auftrag“, Frage = „Probe“, gewählte Antwort „<< Ihre Eingabe“, richtige „SOLL“,
  Ergebnis „ERGEBNIS: FALSCH“ im gelben Hinweisfeld, Buttons mit Funktionstasten-Beschriftung ([F2] Starten, [Enter] Weiter)
- Navigation als Funktionstasten-Leiste (F1 Start, F5 Fächer, F6 Labor, F9 Profil)

Beide Themes müssen Kontrast ≥ 4,5:1 für Text erreichen. Keine Emojis, Icons als SVG.
Bildschirmgröße: Smartphone hochkant (ab 360 px Breite). Tablet darf einfach zentriert mit max. 560 px Breite laufen.

## 7. Projektstruktur (Vorschlag)

```
src/
  data/        Laden und Typen der Fragen/Fälle
  logic/       Rundenauswahl, Auswertung, Leitner, XP/Level, Streak (rein funktional, getestet)
  store/       Persistenz (Preferences/localStorage)
  screens/     Start, Runde, Ergebnis, Fächer, Labor, Fälle, Profil
  components/  Fragekarten, Bildbeschriftung, Navigation, Labor-Grafiken
  themes/      modern.css, retro.css
  monetization.ts
public/
  data/        fragen.json, faelle.json
  bilder/      Bilder für Bildaufgaben
tools/
  convert.ts
```

## 8. Android

- Capacitor Android-Projekt anlegen (`npx cap add android`), App-ID `de.mtlearning.app`, Name „MTLearning“
- `npm run build && npx cap sync android` muss funktionieren
- Kein Signieren, kein Upload. Im README beschreiben, wie man die App in Android Studio startet.

## 9. Abnahmekriterien v1

- `npm run dev` startet die App im Browser, `npm test` läuft grün, `npm run build` ohne Fehler
- Tagesrunde mit 5 Fragen aus den Beispieldaten spielbar, inkl. Nephron-Bildaufgabe; im Dev-Modus zusätzlich Folgefrage („Weiterdenken“ nach G2-04) und Fall FG-01
- Bildauswertung: Tests decken mindestens ab: „Glomerolus“ → grün, „Tubus contortium“ bei proximalem Tubulus → orange,
  „Vas afferens“ an der Stelle von „Vas efferens“ → rot mit Verwechslungshinweis (Testfall mit eigenem kleinen Testdatensatz),
  „henlesche Schleife“ → grün
- Streak, XP und Level werden nach App-Neustart korrekt wiederhergestellt
- Wiederholung: falsch beantwortete Frage ist am nächsten Tag fällig (Test mit simuliertem Datum)
- Labor-Hub: Upgrade-Punkt vergeben, Grafik ändert sich sichtbar
- Umschalten Modern/Retro wirkt sofort auf alle Screens
- Nur `geprüft`-Fragen ohne Dev-Modus sichtbar

## 10. Nicht in v1

Echte Werbung/Käufe, Nutzerkonten, Cloud-Sync, Push-Benachrichtigungen, Antipp- oder Drag-&-Drop-Bildaufgaben, iOS.

## 11. Arbeitsweise

- In sinnvollen Schritten committen (Grundgerüst → Datenlogik mit Tests → Screens → Themes → Labor → Android)
- Keine Fragen, Erklärungen oder Fachinhalte erfinden oder umformulieren
- Am Ende README mit: Start, Tests, Daten aktualisieren (CSV-Export → `npm run convert`), Android-Build, Annahmen, offene Punkte
