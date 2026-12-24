import { describe, expect, it } from 'vitest';
import beispielFaelle from '../data/faelle-beispiel.json';
import beispiel from '../data/fragen-beispiel.json';
import type { Fall, Frage } from '../src/data/typen';
import { baueKatalog, bildeAufgaben, folgefragenZu, nachFaechern, werteAus } from '../src/logic/aufgaben';
import { waehleTagesrunde, waehleUebung, type Lernstand } from '../src/logic/runde';
import { frage, zufallMitStart } from './hilfen';

const fragen = beispiel as Frage[];
const faelle = beispielFaelle as Fall[];
const leer: Lernstand = { karten: {}, gesehen: {} };
const heute = '2026-12-24';

const gross = bildeAufgaben(
  (['leicht', 'mittel', 'schwer'] as const).flatMap((schwierigkeit) =>
    ['A', 'B', 'C'].flatMap((fach) =>
      [1, 2, 3, 4].map((n) => frage({ id: `${fach}-${schwierigkeit}-${n}`, fach, schwierigkeit })),
    ),
  ),
);

describe('Katalog', () => {
  it('ohne Dev-Modus nur geprüfte Fragen, ohne Folgefragen und Fälle', () => {
    const k = baueKatalog(fragen, faelle, false);
    expect(k.alle.every((a) => a.status === 'geprüft')).toBe(true);
    expect(k.faelle).toEqual([]);
    expect(k.pool).toHaveLength(11); // 10 MC + 1 Bildaufgabe
  });
  it('im Dev-Modus Folgefrage zu G2-04 und Fall FG-01, aber nicht im Pool', () => {
    const k = baueKatalog(fragen, faelle, true);
    const g204 = k.alle.find((a) => a.id === 'G2-04')!;
    expect(folgefragenZu(k.alle, g204).map((a) => a.id)).toEqual(['G2-04a']);
    expect(k.faelle.map((f) => f.id)).toEqual(['FG-01']);
    expect(k.pool.some((a) => a.id === 'G2-04a' || a.fach === 'Fallbeispiele')).toBe(false);
  });
  it('Fall-Schritte sind keine Folgefragen', () => {
    const k = baueKatalog(fragen, faelle, true);
    expect(folgefragenZu(k.alle, k.alle.find((a) => a.id === 'FG-01-1')!)).toEqual([]);
  });
  it('Bildzeilen bilden eine Aufgabe', () => {
    const bild = baueKatalog(fragen, faelle, false).pool.filter((a) => a.typ === 'bild');
    expect(bild).toHaveLength(1);
    expect(bild[0].zeilen).toHaveLength(6);
    expect(bild[0].schwierigkeit).toBe('leicht');
    expect(werteAus(bild[0], ['gruen', 'gruen', 'orange', 'gruen', 'rot', 'gruen'])).toEqual({
      punkte: 4.5 / 6, korrekt: false, xp: 26,
    });
  });
  it('gruppiert nach Fach und sortiert Blöcke numerisch', () => {
    const a = bildeAufgaben([frage({ id: '1', block: '10 X' }), frage({ id: '2', block: '2 Y' })]);
    expect(nachFaechern(a)[0].bloecke.map((b) => b.block)).toEqual(['2 Y', '10 X']);
  });
});

describe('Tagesrunde', () => {
  it('2 leicht, 2 mittel, 1 schwer, ohne Doppelte, über mehrere Fächer', () => {
    for (let s = 0; s < 50; s++) {
      const r = waehleTagesrunde(gross, leer, heute, zufallMitStart(s));
      expect(new Set(r.map((a) => a.id)).size).toBe(5);
      expect(r.map((a) => a.schwierigkeit).sort()).toEqual(['leicht', 'leicht', 'mittel', 'mittel', 'schwer']);
      expect(new Set(r.map((a) => a.fach)).size).toBe(3);
    }
  });
  it('bevorzugt Ungesehenes', () => {
    const gesehen = Object.fromEntries(gross.filter((a) => !a.id.endsWith('1')).map((a) => [a.id, '2026-12-01']));
    const r = waehleTagesrunde(gross, { karten: {}, gesehen }, heute, zufallMitStart(1));
    expect(r.every((a) => a.id.endsWith('1'))).toBe(true);
  });
  it('höchstens 2 fällige Wiederholungen', () => {
    const karten = Object.fromEntries(gross.slice(0, 8).map((a) => [a.id, { fach: 1, faellig: heute }]));
    for (let s = 0; s < 20; s++) {
      const r = waehleTagesrunde(gross, { karten, gesehen: {} }, heute, zufallMitStart(s));
      expect(r).toHaveLength(5);
      expect(r.filter((a) => karten[a.id])).toHaveLength(2);
    }
  });
  it('füllt mit der nächstliegenden Stufe auf', () => {
    const pool = gross.filter((a) => a.schwierigkeit !== 'schwer');
    const stufen = waehleTagesrunde(pool, leer, heute, zufallMitStart(3)).map((a) => a.schwierigkeit).sort();
    expect(stufen).toEqual(['leicht', 'leicht', 'mittel', 'mittel', 'mittel']);
  });
  it('kommt mit einem winzigen Katalog zurecht', () => {
    expect(waehleTagesrunde(gross.slice(0, 3), leer, heute)).toHaveLength(3);
    expect(waehleTagesrunde([], leer, heute)).toEqual([]);
  });
});

it('freies Üben: höchstens 10 Fragen', () => {
  expect(waehleUebung(gross, leer)).toHaveLength(10);
  expect(waehleUebung(gross.slice(0, 4), leer)).toHaveLength(4);
});
