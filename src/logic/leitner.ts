import { plusTage, tageZwischen, type Tag } from './datum';

/** Abstände in Tagen für die Karteifächer 1 bis 5. */
export const ABSTAENDE = [1, 2, 4, 8, 16];

export interface Karte {
  /** 1–5; 6 = gelernt */
  fach: number;
  faellig: Tag | null;
}

export const GELERNT = ABSTAENDE.length + 1;

function inFach(fach: number, heute: Tag): Karte {
  if (fach >= GELERNT) return { fach: GELERNT, faellig: null };
  return { fach, faellig: plusTage(heute, ABSTAENDE[fach - 1]) };
}

export function istFaellig(karte: Karte | undefined, heute: Tag): boolean {
  return !!karte?.faellig && tageZwischen(karte.faellig, heute) >= 0;
}

/**
 * Neue Lage der Karte nach einer Antwort.
 * Wird eine noch nicht fällige Karte (z. B. beim freien Üben) richtig beantwortet, bleibt sie liegen –
 * sonst ließe sich eine Frage an einem Tag bis „gelernt“ durchklicken.
 */
export function nachAntwort(karte: Karte | undefined, korrekt: boolean, heute: Tag): Karte {
  if (!korrekt) return inFach(1, heute);
  if (!karte) return inFach(2, heute);
  if (!istFaellig(karte, heute)) return karte;
  return inFach(karte.fach + 1, heute);
}
