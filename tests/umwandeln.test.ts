import { describe, expect, it } from 'vitest';
import beispielFaelle from '../data/faelle-beispiel.json';
import beispiel from '../data/fragen-beispiel.json';
import type { Fall, Frage } from '../src/data/typen';
import { liesCsv } from '../tools/csv';
import { faelleAusCsv, fragenAusCsv, KOPF_FAELLE, KOPF_FRAGEN, liesLaborwert, pruefe } from '../tools/umwandeln';
import { frage } from './hilfen';

const fragen = beispiel as Frage[];
const faelle = beispielFaelle as Fall[];
const zelle = (s: string | null) => `"${(s ?? '').replace(/"/g, '""')}"`;
const csv = (zeilen: (string | null)[][], trenner: string) => '\uFEFF' + zeilen.map((z) => z.map(zelle).join(trenner)).join('\r\n');

describe('CSV', () => {
  it('Anführungszeichen, Umbrüche und Trennzeichen im Feld', () => {
    expect(liesCsv('a;b\n"x;1";"sagt ""ja""\nzwei"\n')).toEqual([['a', 'b'], ['x;1', 'sagt "ja"\nzwei']]);
  });
});

describe('Konverter', () => {
  it.each([',', ';'])('Beispieldaten → CSV → identische Daten (Trenner %s)', (trenner) => {
    const zeilen = fragen.map((f) => [
      f.id, f.fach, f.block, f.schwierigkeit, f.status, f.frage, ...[0, 1, 2, 3].map((i) => f.antworten[i] ?? ''),
      f.richtig, f.erklaerung, f.hinweis, f.folgefrageZu, f.typ === 'mc' ? 'Multiple Choice' : 'Bildbeschriftung',
      f.bild, f.markierung, f.akzeptiert.join('; '), f.schluesselwoerter.join(';'),
    ]);
    expect(fragenAusCsv(csv([KOPF_FRAGEN, ...zeilen], trenner))).toEqual(fragen);
  });
  it('Fälle im Format des Fragenkatalogs', () => {
    const f = faelle[0];
    const werte = 'aPTT 48 s (25–37 s)\nQuick 98 % (70–120 %)\nThrombinzeit normal\nFibrinogen 3,1 g/L (2–4 g/L)';
    const zeile = [f.id, f.untergruppe, f.schwierigkeit, f.status, f.titel, f.beschreibung, werte, 'FG-01-1 → FG-01-2 → FG-01-3'];
    expect(faelleAusCsv(csv([KOPF_FAELLE, zeile], ','))).toEqual(faelle);
  });
  it('Laborwerte mit Zahlen im Testnamen', () => {
    expect(liesLaborwert('CA 19-9 | 40 U/ml | < 37 U/ml')).toEqual({ test: 'CA 19-9', wert: '40 U/ml', referenz: '< 37 U/ml' });
    expect(liesLaborwert('Faktor VIII < 1 %')).toEqual({ test: 'Faktor VIII', wert: '< 1 %', referenz: '' });
  });
  it('fehlende Spalte wird benannt', () => expect(() => fragenAusCsv('ID,Fach\n1,2')).toThrow(/Block/));
});

describe('Prüfung', () => {
  it('Beispieldaten sind fehlerfrei', () => {
    const p = pruefe(fragen, faelle);
    expect(p.fehler).toEqual([]);
    expect(p.warnungen.map((w) => w.split(':')[0])).toEqual(['KC3-02', 'FG-01-1']);
  });
  it('meldet Fehler mit ID', () => {
    const { fehler } = pruefe(
      [
        frage({ id: 'A1', antworten: ['a', 'b', 'c'] }),
        frage({ id: 'A2', richtig: null }),
        frage({ id: 'A3', folgefrageZu: 'GIBTSNICHT' }),
        frage({ id: 'A3' }),
      ],
      [],
    );
    expect(fehler.map((f) => f.split(':')[0]).sort()).toEqual(['A1', 'A2', 'A3', 'A3']);
  });
});
