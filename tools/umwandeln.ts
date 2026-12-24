import type { Buchstabe, Fall, Frage, Laborwert, Schwierigkeit, Status } from '../src/data/typen.ts';
import { alsObjekte, liesCsv } from './csv.ts';

export const KOPF_FRAGEN = [
  'ID', 'Fach', 'Block', 'Schwierigkeit', 'Status', 'Frage', 'Antwort A', 'Antwort B', 'Antwort C', 'Antwort D',
  'Richtig', 'Erklärung', 'Hinweis', 'Folgefrage zu', 'Fragetyp', 'Bild', 'Markierung', 'Akzeptierte Antworten',
  'Schlüsselwörter (fast richtig)',
];
export const KOPF_FAELLE = [
  'Fall-ID', 'Untergruppe', 'Schwierigkeit', 'Status', 'Titel', 'Fallbeschreibung', 'Laborwerte',
  'Schritte (IDs in Fragen)',
];

const TYPEN: Record<string, Frage['typ']> = { 'Multiple Choice': 'mc', Bildbeschriftung: 'bild' };
const oderNull = (s: string) => (s === '' ? null : s);
const liste = (s: string) => s.split(';').map((t) => t.trim()).filter(Boolean);

export function fragenAusCsv(csv: string): Frage[] {
  return alsObjekte(liesCsv(csv), KOPF_FRAGEN, 'Fragen').map((z) => {
    const typ = TYPEN[z['Fragetyp']] ?? (z['Fragetyp'] as Frage['typ']);
    const antworten = [z['Antwort A'], z['Antwort B'], z['Antwort C'], z['Antwort D']];
    return {
      id: z['ID'],
      fach: z['Fach'],
      block: z['Block'],
      schwierigkeit: z['Schwierigkeit'] as Schwierigkeit,
      status: z['Status'] as Status,
      typ,
      frage: z['Frage'],
      antworten: typ === 'bild' ? [] : antworten.filter(Boolean),
      richtig: typ === 'bild' ? null : (oderNull(z['Richtig'].toUpperCase()) as Buchstabe | null),
      erklaerung: z['Erklärung'],
      hinweis: oderNull(z['Hinweis']),
      folgefrageZu: oderNull(z['Folgefrage zu']),
      bild: oderNull(z['Bild']),
      markierung: oderNull(z['Markierung']),
      akzeptiert: liste(z['Akzeptierte Antworten']),
      schluesselwoerter: liste(z['Schlüsselwörter (fast richtig)']),
    };
  });
}

/**
 * Eine Zeile der Spalte „Laborwerte“: „aPTT 48 s (25–37 s)“ oder „Thrombinzeit normal“.
 * Eindeutig, falls der Testname selbst Zahlen enthält: „CA 19-9 | 40 U/ml | < 37 U/ml“.
 */
export function liesLaborwert(zeile: string): Laborwert {
  if (zeile.includes('|')) {
    const [test = '', wert = '', referenz = ''] = zeile.split('|').map((t) => t.trim());
    return { test, wert, referenz };
  }
  const klammer = zeile.match(/^(.*?)\s*\(([^()]*)\)$/);
  const rest = klammer ? klammer[1] : zeile;
  const teile = rest.match(/^(.+?):?\s+([<>≤≥~]?\s*\d.*)$/) ?? rest.match(/^(.+?):?\s+(\S+)$/);
  return { test: teile?.[1] ?? rest, wert: teile?.[2] ?? '', referenz: klammer?.[2] ?? '' };
}

export function faelleAusCsv(csv: string): Fall[] {
  return alsObjekte(liesCsv(csv), KOPF_FAELLE, 'Fälle').map((z) => ({
    id: z['Fall-ID'],
    untergruppe: z['Untergruppe'],
    schwierigkeit: z['Schwierigkeit'] as Schwierigkeit,
    status: z['Status'] as Status,
    titel: z['Titel'],
    beschreibung: z['Fallbeschreibung'],
    laborwerte: z['Laborwerte'].split(/\r?\n|\r/).map((t) => t.trim()).filter(Boolean).map(liesLaborwert),
    schritte: z['Schritte (IDs in Fragen)'].split(/→|->|;|,|\s+/).map((t) => t.trim()).filter(Boolean),
  }));
}

export interface Pruefbericht {
  fehler: string[];
  warnungen: string[];
}

export function pruefe(fragen: Frage[], faelle: Fall[], bilder?: Set<string>): Pruefbericht {
  const fehler: string[] = [];
  const warnungen: string[] = [];
  const ids = new Set<string>();
  const markierungen = new Set<string>();

  for (const eintrag of [...fragen, ...faelle]) {
    const id = eintrag.id || '(ohne ID)';
    if (!eintrag.id) fehler.push(`${id}: ID fehlt`);
    else if (ids.has(id)) fehler.push(`${id}: ID kommt mehrfach vor`);
    ids.add(id);
    if (!['leicht', 'mittel', 'schwer'].includes(eintrag.schwierigkeit))
      fehler.push(`${id}: unbekannte Schwierigkeit „${eintrag.schwierigkeit}“`);
    if (!['Entwurf', 'in Korrektur', 'geprüft'].includes(eintrag.status))
      fehler.push(`${id}: unbekannter Status „${eintrag.status}“`);
  }

  for (const f of fragen) {
    if (!f.frage) fehler.push(`${f.id}: Fragetext fehlt`);
    if (f.folgefrageZu && !ids.has(f.folgefrageZu))
      fehler.push(`${f.id}: „Folgefrage zu“ verweist auf unbekannte ID „${f.folgefrageZu}“`);

    if (f.typ === 'mc') {
      if (f.antworten.length !== 4) fehler.push(`${f.id}: braucht 4 Antworten, hat ${f.antworten.length}`);
      const index = f.richtig ? 'ABCD'.indexOf(f.richtig) : -1;
      if (index < 0 || f.richtig!.length !== 1) {
        fehler.push(`${f.id}: „Richtig“ muss A, B, C oder D sein (ist „${f.richtig ?? ''}“)`);
      } else if (f.antworten.length === 4) {
        const laengsteFalsche = Math.max(...f.antworten.filter((_, i) => i !== index).map((a) => a.length));
        const richtige = f.antworten[index].length;
        if (richtige > laengsteFalsche * 1.3) {
          warnungen.push(
            `${f.id}: richtige Antwort ist deutlich länger als die längste falsche (${richtige} zu ${laengsteFalsche} Zeichen)`,
          );
        }
      }
    } else if (f.typ === 'bild') {
      if (!f.bild) fehler.push(`${f.id}: Bild fehlt`);
      else if (bilder && !bilder.has(f.bild)) warnungen.push(`${f.id}: Bilddatei „${f.bild}“ nicht gefunden`);
      if (!f.markierung) fehler.push(`${f.id}: Markierung fehlt`);
      const schluessel = `${f.bild}|${f.frage}|${f.markierung}`;
      if (f.markierung && markierungen.has(schluessel))
        fehler.push(`${f.id}: Markierung ${f.markierung} kommt im selben Bild mehrfach vor`);
      markierungen.add(schluessel);
      if (f.akzeptiert.length === 0) fehler.push(`${f.id}: keine akzeptierten Antworten`);
    } else {
      fehler.push(`${f.id}: unbekannter Fragetyp „${f.typ}“`);
    }
  }

  const fragenIds = new Set(fragen.map((f) => f.id));
  for (const fall of faelle) {
    if (fall.schritte.length === 0) fehler.push(`${fall.id}: keine Schritte angegeben`);
    for (const s of fall.schritte) if (!fragenIds.has(s)) fehler.push(`${fall.id}: Schritt „${s}“ existiert nicht`);
  }
  return { fehler, warnungen };
}
