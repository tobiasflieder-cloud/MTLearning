import { describe, expect, it } from 'vitest';
import beispiel from '../data/fragen-beispiel.json';
import type { Frage } from '../src/data/typen';
import { bewerteFeld, levenshtein, normalisiere } from '../src/logic/bewertung';

const nephron = (beispiel as Frage[]).filter((f) => f.typ === 'bild');
const pruefe = (nummer: string, eingabe: string, felder = nephron) =>
  bewerteFeld(eingabe, felder.find((f) => f.markierung === nummer)!, felder);

describe('normalisieren', () => {
  it('ersetzt Umlaute und entfernt alles außer a–z', () => {
    expect(normalisiere('Gefäß-Knäuel 2')).toBe('gefaessknaeuel');
    expect(normalisiere('Gefa\u0308ß')).toBe('gefaess');
  });
  it('Levenshtein', () => {
    expect(levenshtein('kitten', 'sitting')).toBe(3);
    expect(levenshtein('', 'abc')).toBe(3);
  });
});

describe('Bildauswertung am Nephron', () => {
  it('„Glomerolus“ ist grün', () => expect(pruefe('1', 'Glomerolus').stufe).toBe('gruen'));
  it('„henlesche Schleife“ ist grün', () => expect(pruefe('4', 'henlesche Schleife').stufe).toBe('gruen'));
  it('„Tubus contortium“ beim proximalen Tubulus ist orange', () => {
    expect(pruefe('3', 'Tubus contortium')).toMatchObject({ stufe: 'orange', text: 'Fast. Gemeint ist: Proximaler Tubulus' });
  });
  it('„Distaler Tubulus“ beim proximalen ist eine Verwechslung', () => {
    expect(pruefe('3', 'Distaler Tubulus')).toEqual({
      stufe: 'rot', verwechseltMit: '5', text: 'Das wäre Nr. 5. Gesucht: Proximaler Tubulus',
    });
  });
  it('Unsinn ist rot mit Lösung', () => {
    expect(pruefe('6', 'Mitochondrium')).toEqual({ stufe: 'rot', verwechseltMit: null, text: 'Richtig wäre: Sammelrohr' });
  });
  it('Eingaben ohne Buchstaben sind rot', () => expect(pruefe('4', '123').stufe).toBe('rot'));
  it('jede akzeptierte Antwort ist an ihrer Stelle grün', () => {
    for (const f of nephron) for (const a of f.akzeptiert) expect(pruefe(f.markierung!, a).stufe, a).toBe('gruen');
  });
});

describe('Verwechslung bei einem Buchstaben Unterschied', () => {
  const felder = [
    { markierung: '1', akzeptiert: ['Vas afferens'], schluesselwoerter: ['vas'] },
    { markierung: '2', akzeptiert: ['Vas efferens'], schluesselwoerter: ['vas'] },
  ];
  it('„Vas afferens“ an der Stelle von „Vas efferens“ ist rot mit Hinweis', () => {
    expect(bewerteFeld('Vas afferens', felder[1], felder)).toEqual({
      stufe: 'rot', verwechseltMit: '1', text: 'Das wäre Nr. 1. Gesucht: Vas efferens',
    });
  });
  it('die richtige Antwort bleibt grün', () => {
    expect(bewerteFeld('vas efferens', felder[1], felder).stufe).toBe('gruen');
  });
});
