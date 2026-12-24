import type { Frage } from '../data/typen';
import type { Bewertungsstufe } from './xp';

export function normalisiere(text: string): string {
  return text
    .normalize('NFC')
    .toLowerCase()
    .replace(/ä/g, 'ae')
    .replace(/ö/g, 'oe')
    .replace(/ü/g, 'ue')
    .replace(/ß/g, 'ss')
    .replace(/[^a-z]/g, '');
}

export function levenshtein(a: string, b: string): number {
  let zeile = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const neu = [i];
    for (let j = 1; j <= b.length; j++) {
      neu[j] = Math.min(zeile[j] + 1, neu[j - 1] + 1, zeile[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
    zeile = neu;
  }
  return zeile[b.length];
}

function toleranz(antwort: string): number {
  return antwort.length <= 6 ? 1 : 2;
}

/** Kleinste Distanz zu den akzeptierten Antworten und ob eine davon als Treffer gilt. */
function vergleiche(eingabe: string, akzeptiert: string[]) {
  let distanz = Infinity;
  let trefferDistanz = Infinity;
  for (const roh of akzeptiert) {
    const antwort = normalisiere(roh);
    if (!antwort) continue;
    const d = levenshtein(eingabe, antwort);
    distanz = Math.min(distanz, d);
    if (d <= toleranz(antwort)) trefferDistanz = Math.min(trefferDistanz, d);
  }
  return { distanz, trefferDistanz };
}

export interface Feldergebnis {
  stufe: Bewertungsstufe;
  /** Nummer der Markierung, mit der verwechselt wurde. */
  verwechseltMit: string | null;
  text: string;
}

type Bildfeld = Pick<Frage, 'markierung' | 'akzeptiert' | 'schluesselwoerter'>;

/** Bewertet ein Textfeld einer Bildaufgabe. `alle` sind sämtliche Felder desselben Bildes. */
export function bewerteFeld(roh: string, feld: Bildfeld, alle: Bildfeld[]): Feldergebnis {
  const gesucht = feld.akzeptiert[0] ?? '';
  const eingabe = normalisiere(roh);
  const falsch: Feldergebnis = { stufe: 'rot', verwechseltMit: null, text: `Richtig wäre: ${gesucht}` };
  if (!eingabe) return falsch;

  const eigen = vergleiche(eingabe, feld.akzeptiert);

  // Verwechslung zuerst: „Vas afferens“ und „Vas efferens“ trennt nur ein Buchstabe.
  let verwechselt: { nummer: string; distanz: number } | null = null;
  for (const anderes of alle) {
    if (anderes.markierung === feld.markierung) continue;
    const { trefferDistanz } = vergleiche(eingabe, anderes.akzeptiert);
    if (trefferDistanz < eigen.distanz && trefferDistanz < (verwechselt?.distanz ?? Infinity)) {
      verwechselt = { nummer: anderes.markierung ?? '?', distanz: trefferDistanz };
    }
  }
  if (verwechselt) {
    return {
      stufe: 'rot',
      verwechseltMit: verwechselt.nummer,
      text: `Das wäre Nr. ${verwechselt.nummer}. Gesucht: ${gesucht}`,
    };
  }

  if (eigen.trefferDistanz < Infinity) return { stufe: 'gruen', verwechseltMit: null, text: 'Richtig' };

  const hatSchluesselwort = feld.schluesselwoerter.some((wort) => {
    const n = normalisiere(wort);
    return n !== '' && eingabe.includes(n);
  });
  if (hatSchluesselwort || eigen.distanz <= Math.max(3, 0.35 * eingabe.length)) {
    return { stufe: 'orange', verwechseltMit: null, text: `Fast. Gemeint ist: ${gesucht}` };
  }
  return falsch;
}

export const PUNKTE: Record<Bewertungsstufe, number> = { gruen: 1, orange: 0.5, rot: 0 };
