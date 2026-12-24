import { tageZwischen, type Tag } from './datum';

export interface Streak {
  anzahl: number;
  /** Tag der letzten abgeschlossenen Tagesrunde. */
  letzterTag: Tag | null;
}

export const LEERER_STREAK: Streak = { anzahl: 0, letzterTag: null };

/** Anzuzeigender Streak: ein ausgelassener Tag setzt auf 0. */
export function aktuellerStreak(s: Streak, heute: Tag): number {
  if (!s.letzterTag) return 0;
  return tageZwischen(s.letzterTag, heute) <= 1 ? s.anzahl : 0;
}

export function heuteErledigt(s: Streak, heute: Tag): boolean {
  return s.letzterTag !== null && tageZwischen(s.letzterTag, heute) <= 0;
}

/** Nach einer abgeschlossenen Tagesrunde. Zählt pro Kalendertag nur einmal. */
export function rundeAbgeschlossen(s: Streak, heute: Tag): Streak {
  if (heuteErledigt(s, heute)) return s;
  return { anzahl: aktuellerStreak(s, heute) + 1, letzterTag: heute };
}
