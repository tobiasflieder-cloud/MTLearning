import { STUFEN, type Aufgabe, type Schwierigkeit } from '../data/typen';
import type { Tag } from './datum';
import { istFaellig, type Karte } from './leitner';
import { mische, type Zufall } from './zufall';

/** 2 leicht, 2 mittel, 1 schwer */
export const RUNDENPLAN: Schwierigkeit[] = ['leicht', 'leicht', 'mittel', 'mittel', 'schwer'];
export const MAX_WIEDERHOLUNGEN = 2;
export const UEBUNGSLAENGE = 10;

export interface Lernstand {
  karten: Record<string, Karte>;
  /** Aufgaben-ID → Tag der letzten Antwort */
  gesehen: Record<string, Tag>;
}

const abstand = (a: Schwierigkeit, b: Schwierigkeit) => Math.abs(STUFEN.indexOf(a) - STUFEN.indexOf(b));

/** Kleinster Wert gewinnt, verglichen von links nach rechts. */
function beste(kandidaten: Aufgabe[], rang: (a: Aufgabe) => (number | string)[]): Aufgabe | undefined {
  let sieger: Aufgabe | undefined;
  let siegerRang: (number | string)[] = [];
  for (const k of kandidaten) {
    const r = rang(k);
    const i = r.findIndex((wert, idx) => wert !== siegerRang[idx]);
    if (!sieger || (i >= 0 && r[i] < siegerRang[i])) {
      sieger = k;
      siegerRang = r;
    }
  }
  return sieger;
}

/**
 * Stellt die Tagesrunde zusammen. Reihenfolge der Kriterien je Platz: passende Schwierigkeit (sonst die
 * nächstliegende), noch nie gesehen, Fach bisher selten in der Runde, am längsten nicht gesehen, Zufall.
 */
export function waehleTagesrunde(pool: Aufgabe[], stand: Lernstand, heute: Tag, zufall: Zufall = Math.random): Aufgabe[] {
  const gemischt = mische(pool, zufall);
  const offen = [...RUNDENPLAN];
  const runde: Aufgabe[] = [];

  const nimm = (a: Aufgabe) => {
    let platz = 0;
    offen.forEach((stufe, i) => {
      if (abstand(stufe, a.schwierigkeit) < abstand(offen[platz], a.schwierigkeit)) platz = i;
    });
    offen.splice(platz, 1);
    runde.push(a);
  };

  const faellig = gemischt.filter((a) => istFaellig(stand.karten[a.id], heute));
  faellig.sort((a, b) => stand.karten[a.id].faellig!.localeCompare(stand.karten[b.id].faellig!));
  faellig.slice(0, MAX_WIEDERHOLUNGEN).forEach(nimm);

  const imFach = (fach: string) => runde.filter((a) => a.fach === fach).length;
  const fuelle = (kandidaten: Aufgabe[]) => {
    while (offen.length > 0) {
      const stufe = offen[0];
      const wahl = beste(
        kandidaten.filter((a) => !runde.includes(a)),
        (a) => [abstand(stufe, a.schwierigkeit), stand.gesehen[a.id] ? 1 : 0, imFach(a.fach), stand.gesehen[a.id] ?? ''],
      );
      if (!wahl) return;
      offen.shift();
      runde.push(wahl);
    }
  };
  fuelle(gemischt.filter((a) => !faellig.includes(a)));
  // Nur wenn der Katalog sonst keine 5 Fragen hergibt, kommen weitere fällige dazu.
  fuelle(faellig);

  return mische(runde, zufall);
}

export function faelligeAufgaben(pool: Aufgabe[], stand: Lernstand, heute: Tag): Aufgabe[] {
  return pool.filter((a) => istFaellig(stand.karten[a.id], heute));
}

/** Freies Üben: bis zu 10 Fragen, ungesehene zuerst. */
export function waehleUebung(block: Aufgabe[], stand: Lernstand, zufall: Zufall = Math.random): Aufgabe[] {
  const gemischt = mische(block, zufall);
  gemischt.sort((a, b) => (stand.gesehen[a.id] ?? '').localeCompare(stand.gesehen[b.id] ?? ''));
  return mische(gemischt.slice(0, UEBUNGSLAENGE), zufall);
}
