import type { Frage } from '../src/data/typen';

export function frage(teil: Partial<Frage> & { id: string }): Frage {
  return {
    fach: 'Fach A', block: '1 Block', schwierigkeit: 'leicht', status: 'geprüft', typ: 'mc', frage: `Frage ${teil.id}`,
    antworten: ['a', 'b', 'c', 'd'], richtig: 'A', erklaerung: '', hinweis: null, folgefrageZu: null, bild: null,
    markierung: null, akzeptiert: [], schluesselwoerter: [], ...teil,
  };
}

/** Reproduzierbarer Zufall (mulberry32). */
export function zufallMitStart(a: number) {
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
