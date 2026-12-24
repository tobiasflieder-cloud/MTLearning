/**
 * Wandelt die CSV-Exporte des Fragenkatalogs in die JSON-Dateien der App um.
 *   npm run convert                                  liest data/fragen.csv und data/faelle.csv
 *   npm run convert -- pfad/fragen.csv pfad/faelle.csv
 */
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { faelleAusCsv, fragenAusCsv, pruefe } from './umwandeln.ts';

const [fragenPfad = 'data/fragen.csv', faellePfad = 'data/faelle.csv'] = process.argv.slice(2);

/** UTF-8, sonst Windows-1252 (Excel unter Windows). */
function lies(pfad: string): string {
  if (!existsSync(pfad)) throw new Error(`Datei nicht gefunden: ${pfad}`);
  const bytes = readFileSync(pfad);
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
  } catch {
    return new TextDecoder('windows-1252').decode(bytes);
  }
}

try {
  const fragen = fragenAusCsv(lies(fragenPfad));
  const faelle = faelleAusCsv(lies(faellePfad));
  const bilder = new Set(['data/bilder', 'public/bilder'].flatMap((o) => (existsSync(o) ? readdirSync(o) : [])));
  const { fehler, warnungen } = pruefe(fragen, faelle, bilder);

  warnungen.forEach((w) => console.warn(`Warnung  ${w}`));
  if (fehler.length) {
    fehler.forEach((f) => console.error(`Fehler   ${f}`));
    console.error(`\n${fehler.length} Fehler, nichts geschrieben.`);
    process.exit(1);
  }
  mkdirSync('public/data', { recursive: true });
  const schreibe = (name: string, inhalt: unknown) =>
    writeFileSync(`public/data/${name}`, JSON.stringify(inhalt, null, 1) + '\n');
  schreibe('fragen.json', fragen);
  schreibe('faelle.json', faelle);
  // Merkt dem Build, dass jetzt echte Daten da sind (siehe tools/daten.ts).
  schreibe('quelle.json', { quelle: 'katalog' });
  const geprueft = fragen.filter((f) => f.status === 'geprüft').length;
  console.log(`${fragen.length} Fragen (${geprueft} geprüft) und ${faelle.length} Fälle geschrieben, ${warnungen.length} Warnungen.`);
} catch (e) {
  console.error(`Fehler   ${(e as Error).message}`);
  process.exit(1);
}
