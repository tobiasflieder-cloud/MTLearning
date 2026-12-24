import { describe, expect, it } from 'vitest';
import { bildeAufgaben, werteAus } from '../src/logic/aufgaben';
import { plusTage, tageZwischen, tagVon } from '../src/logic/datum';
import { GELERNT, istFaellig, nachAntwort, type Karte } from '../src/logic/leitner';
import { aktuellerStreak, LEERER_STREAK, rundeAbgeschlossen } from '../src/logic/streak';
import { levelFortschritt, levelFuerXp, levelname, xpFuer } from '../src/logic/xp';
import { faelligeAufgaben } from '../src/logic/runde';
import {
  freieUpgrades, liesZustand, neuerZustand, PLAETZE, setzeZurueck, verbessere, verbucheAntwort, verbucheTagesrunde,
} from '../src/store/zustand';
import { frage } from './hilfen';

describe('Datum', () => {
  it('rechnet über Zeitumstellung, Monats- und Jahreswechsel', () => {
    expect(tageZwischen('2026-03-28', '2026-03-30')).toBe(2);
    expect(plusTage('2026-10-24', 2)).toBe('2026-10-26');
    expect(plusTage('2026-12-31', 1)).toBe('2027-01-01');
  });
  it('nimmt den lokalen Kalendertag', () => expect(tagVon(new Date(2026, 11, 24, 23, 59))).toBe('2026-12-24'));
});

describe('XP und Level', () => {
  it('Schwellen 100, 300, 600', () => {
    expect([0, 99, 100, 299, 300, 600].map(levelFuerXp)).toEqual([0, 0, 1, 1, 2, 3]);
  });
  it('nach Level 8 bleibt der Name', () => {
    expect(levelname(0)).toBeNull();
    expect(levelname(8)).toBe('Labor-Legende');
    expect(levelname(12)).toBe('Labor-Legende');
  });
  it('Fortschritt im Level', () => expect(levelFortschritt(200)).toEqual({ level: 1, bis: 300, fehlt: 100, anteil: 0.5 }));
  it('XP je Antwort', () => {
    expect([xpFuer('leicht', 'gruen'), xpFuer('schwer', 'gruen'), xpFuer('mittel', 'orange'), xpFuer('schwer', 'rot')])
      .toEqual([5, 15, 5, 1]);
  });
});

describe('Streak', () => {
  it('zählt pro Tag nur einmal und reißt nach einem Tag Pause', () => {
    let s = rundeAbgeschlossen(LEERER_STREAK, '2026-12-30');
    s = rundeAbgeschlossen(s, '2026-12-30');
    s = rundeAbgeschlossen(s, '2026-12-31');
    s = rundeAbgeschlossen(s, '2027-01-01');
    expect(s.anzahl).toBe(3);
    expect(aktuellerStreak(s, '2027-01-02')).toBe(3);
    expect(aktuellerStreak(s, '2027-01-03')).toBe(0);
    expect(rundeAbgeschlossen(s, '2027-01-03').anzahl).toBe(1);
  });
});

describe('Wiederholung', () => {
  const heute = '2026-12-24';
  it('falsch → morgen fällig, neu und richtig → Fach 2', () => {
    const falsch = nachAntwort(undefined, false, heute);
    expect(falsch).toEqual({ fach: 1, faellig: '2026-12-25' });
    expect(istFaellig(falsch, heute)).toBe(false);
    expect(istFaellig(falsch, '2026-12-25')).toBe(true);
    expect(nachAntwort(undefined, true, heute)).toEqual({ fach: 2, faellig: '2026-12-26' });
  });
  it('steigt mit Abständen 4, 8, 16 auf und ist nach Fach 5 gelernt', () => {
    let karte: Karte = nachAntwort(undefined, true, heute);
    const abstaende: number[] = [];
    while (karte.faellig) {
      const tag = karte.faellig;
      karte = nachAntwort(karte, true, tag);
      if (karte.faellig) abstaende.push(tageZwischen(tag, karte.faellig));
    }
    expect(abstaende).toEqual([4, 8, 16]);
    expect(karte.fach).toBe(GELERNT);
    expect(nachAntwort(karte, false, heute).fach).toBe(1);
  });
  it('vorzeitig richtig verschiebt die Karte nicht', () => {
    const karte = nachAntwort(undefined, true, heute);
    expect(nachAntwort(karte, true, heute)).toBe(karte);
  });
  it('falsch beantwortete Frage steht am nächsten Tag unter „Wiederholen“', () => {
    const [a] = bildeAufgaben([frage({ id: 'X1' })]);
    const z = verbucheAntwort(neuerZustand(), a, werteAus(a, ['rot']), heute);
    expect(faelligeAufgaben([a], z, heute)).toHaveLength(0);
    expect(faelligeAufgaben([a], z, '2026-12-25')).toEqual([a]);
  });
});

describe('Zustand', () => {
  const heute = '2026-12-24';
  it('XP, Level und Streak überstehen Speichern und Laden', () => {
    const [a] = bildeAufgaben([frage({ id: 'X1', schwierigkeit: 'schwer' })]);
    let z = verbucheAntwort(neuerZustand(), a, werteAus(a, ['gruen']), heute);
    z = verbucheTagesrunde(z, heute);
    expect(z.xp).toBe(15);
    expect(liesZustand(JSON.stringify(z))).toEqual(z);
  });
  it('kaputte Daten führen zum Startzustand', () => {
    expect(liesZustand('{kaputt')).toEqual(neuerZustand());
    expect(liesZustand('null')).toEqual(neuerZustand());
  });
  it('Folgefragen kommen nicht in den Karteikasten', () => {
    const [a] = bildeAufgaben([frage({ id: 'X1a', folgefrageZu: 'X1' })]);
    expect(verbucheAntwort(neuerZustand(), a, werteAus(a, ['rot']), heute).karten).toEqual({});
  });
  it('ein Upgrade je Level, höchstens Stufe 5', () => {
    let z = { ...neuerZustand(), xp: 300 };
    expect(freieUpgrades(z)).toBe(2);
    z = verbessere(verbessere(verbessere(z, 'mikroskop'), 'kaffee'), 'deko');
    expect([z.labor.mikroskop, z.labor.kaffee, z.labor.deko, freieUpgrades(z)]).toEqual([2, 2, 1, 0]);
    let voll = { ...neuerZustand(), xp: 1e6 };
    for (let i = 0; i < 9; i++) for (const p of PLAETZE) voll = verbessere(voll, p);
    expect(Object.values(voll.labor)).toEqual(Array(8).fill(5));
    expect(freieUpgrades(voll)).toBe(0);
  });
  it('Zurücksetzen behält das Design', () => {
    const z = setzeZurueck({ ...neuerZustand(), xp: 500, theme: 'retro' });
    expect([z.xp, z.theme]).toEqual([0, 'retro']);
  });
});
