# MTLearning

Lern-App für MTL-Azubis: tägliche Quizrunde, Streak, Level und ein kleines Labor zum Ausbauen.
Web-App (Vite, React, TypeScript), für Android mit Capacitor verpackt. Alles läuft offline auf dem Gerät.
Der Bauauftrag steht in [AUFTRAG.md](AUFTRAG.md).

## Start

Voraussetzung: Node.js 22 oder neuer.

```bash
npm install
npm run dev      # App im Browser
npm test         # Tests der Logik und des Konverters
npm run build    # fertige Web-App in dist/
```

**Dev-Modus:** `?dev=1` an die Adresse hängen oder im Profil 7× auf die Versionsnummer tippen. Er zeigt Fragen
im Status „Entwurf“ und „in Korrektur“ (markiert) und schaltet den Fallmodus frei. 7× tippen schaltet ihn wieder aus.

## Daten aktualisieren

1. Im Fragenkatalog die Blätter „Fragen“ und „Fälle“ als CSV exportieren.
2. Als `data/fragen.csv` und `data/faelle.csv` ablegen.
3. `npm run convert` ausführen. Andere Pfade gehen auch: `npm run convert -- pfad/fragen.csv pfad/faelle.csv`
4. Neue Bilder nach `data/bilder/` legen, Lizenzhinweise in `data/bildnachweise.json` eintragen:
   `{ "datei": "", "titel": "", "urheber": "", "lizenz": "", "quelle": "" }`

Bei Fehlern (fehlende Antwort, unbekannte oder doppelte ID …) wird nichts geschrieben. Warnungen, etwa zu
auffällig langen richtigen Antworten, halten nichts auf.

Bis zum ersten `convert` verwendet die App die Beispieldaten aus `data/`. Danach bleiben die konvertierten Daten in
`public/data/` erhalten. Zurück zu den Beispieldaten: `public/data/quelle.json` löschen.

Die Spalte „Laborwerte“ enthält einen Wert pro Zeile, z. B. `aPTT 48 s (25–37 s)`. Hat der Testname selbst eine
Zahl, eindeutig mit Strichen trennen: `CA 19-9 | 40 U/ml | < 37 U/ml`.

## Im Browser über GitHub Pages

https://tobiasflieder-cloud.github.io/MTLearning/

Die gebaute App liegt in `docs/`. Nach Änderungen an App oder Daten `npm run pages` ausführen, committen und `main`
hochladen. `docs/` nie von Hand bearbeiten.

## Android

Voraussetzung: Android Studio mit Android SDK 36.

```bash
npm run android        # Web-App bauen und ins Android-Projekt übertragen
npx cap open android   # Android Studio öffnen
```

In Android Studio den Gradle-Sync abwarten, oben ein Gerät oder einen Emulator wählen und auf „Run“ klicken.
Nach jeder Änderung an der App `npm run android` wiederholen.

## Aufbau

| Ordner | Inhalt |
|---|---|
| `src/logic/` | Auswertung, Rundenauswahl, Karteikasten, XP, Streak; ohne Oberfläche, getestet |
| `src/store/` | Spielstand und Speicherung |
| `src/screens/`, `src/components/` | Bildschirme und Bausteine |
| `src/components/labor/geraete.tsx` | Labor-Grafiken, eine Komponente je Platz |
| `src/themes/` | Modern und Retro |
| `src/monetization.ts` | Platzhalter für Werbung und Käufe |
| `tools/` | Konverter |

Die XP-Kurve hängt an `LEVEL_FAKTOR` in `src/logic/xp.ts`.

## Annahmen

- **Level 0:** Unter 100 XP steht nur „Level 0“, der erste Name („Praktikant:in“) kommt mit Level 1.
- **Bildaufgaben:** XP gibt es je Feld nach dessen Schwierigkeit, weil „orange die Hälfte“ nur je Feld Sinn ergibt.
  Im Rundenergebnis zählt die Aufgabe anteilig als eine Frage (daher z. B. „3,8 von 5“). Ihre Schwierigkeit ist
  die häufigste ihrer Felder. Für die Wiederholung gilt sie nur als richtig, wenn alle Felder grün sind.
- **Karteikasten:** Wird eine noch nicht fällige Frage richtig beantwortet, bleibt sie in ihrem Fach. Sonst ließe
  sie sich an einem Tag bis „gelernt“ durchklicken. Folgefragen und Fall-Schritte kommen nicht in den Karteikasten.
- **Tagesrunde:** Die passende Schwierigkeit geht vor, danach zählen ungesehene Fragen und die Mischung der Fächer.
  Bei wenigen Fragen im Katalog wiederholen sich deshalb einzelne schnell.
- **Abbruch:** Antworten und XP einer abgebrochenen Runde bleiben gespeichert, für den Streak zählt sie nicht.
- **Labor:** Alle Plätze beginnen auf Stufe 1, also sind 32 Upgrades möglich. Danach verfallen weitere Punkte.
- **Modellnamen im Labor:** Soweit vorhanden aus dem Design-Entwurf, die übrigen sind Vorschläge
  (`src/components/labor/plaetze.ts`).
- **Blatt „Fälle“:** Die Spalten entsprechen dem Fragenkatalog, da der Auftrag sie nicht nennt: `Fall-ID, Untergruppe,
  Schwierigkeit, Status, Titel, Fallbeschreibung, Laborwerte, Schritte (IDs in Fragen)`.
- **Dev-Modus:** „Werbung entfernen“ blendet den Platzhalter dort bis zum Neustart aus.

## Offene Punkte

- Der Android-Build wurde noch nicht in Android Studio oder auf einem Gerät ausgeführt.
- App-Symbol und Startbild sind noch die Vorgaben von Capacitor.
- Impressum und Datenschutz sind Platzhalter.
- Werbung und Käufe sind nicht angebunden (`src/monetization.ts`).
