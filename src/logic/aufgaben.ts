import { FACH_FAELLE, STUFEN, type Aufgabe, type Fall, type Frage, type Schwierigkeit } from '../data/typen';
import { PUNKTE } from './bewertung';
import { xpFuer, type Bewertungsstufe } from './xp';

export function istSichtbar(eintrag: { status: string }, dev: boolean): boolean {
  return dev || eintrag.status === 'geprüft';
}

/** Häufigste Stufe der Felder, bei Gleichstand die leichtere. */
function haeufigsteStufe(zeilen: Frage[]): Schwierigkeit {
  const anzahl = (s: Schwierigkeit) => zeilen.filter((z) => z.schwierigkeit === s).length;
  return STUFEN.reduce((beste, s) => (anzahl(s) > anzahl(beste) ? s : beste));
}

/** Fasst Bildzeilen mit gleichem Bild und Fragetext zusammen, MC-Fragen bleiben einzeln. */
export function bildeAufgaben(fragen: Frage[]): Aufgabe[] {
  const gruppen = new Map<string, Frage[]>();
  for (const f of fragen) {
    const schluessel = f.typ === 'bild' ? `bild|${f.bild}|${f.frage}` : `mc|${f.id}`;
    const gruppe = gruppen.get(schluessel);
    if (gruppe) gruppe.push(f);
    else gruppen.set(schluessel, [f]);
  }
  return [...gruppen.values()].map((zeilen) => ({
    id: zeilen[0].id,
    typ: zeilen[0].typ,
    fach: zeilen[0].fach,
    block: zeilen[0].block,
    schwierigkeit: haeufigsteStufe(zeilen),
    status: zeilen.find((z) => z.status !== 'geprüft')?.status ?? 'geprüft',
    frage: zeilen[0].frage,
    zeilen: [...zeilen].sort((a, b) => Number(a.markierung ?? 0) - Number(b.markierung ?? 0)),
  }));
}

export interface Katalog {
  alle: Aufgabe[];
  /** Für Tagesrunde, Wiederholung und freies Üben: ohne Folgefragen und Fall-Schritte. */
  pool: Aufgabe[];
  faelle: Fall[];
}

export function baueKatalog(fragen: Frage[], faelle: Fall[], dev: boolean): Katalog {
  const alle = bildeAufgaben(fragen.filter((f) => istSichtbar(f, dev)));
  const pool = alle.filter((a) => a.fach !== FACH_FAELLE && a.zeilen.every((z) => !z.folgefrageZu));
  const sichtbareFaelle = faelle.filter(
    (fall) => istSichtbar(fall, dev) && fall.schritte.length > 0 && fall.schritte.every((id) => findeAufgabe(alle, id)),
  );
  return { alle, pool, faelle: sichtbareFaelle };
}

export function findeAufgabe(alle: Aufgabe[], id: string): Aufgabe | undefined {
  return alle.find((a) => a.zeilen.some((z) => z.id === id));
}

export function folgefragenZu(alle: Aufgabe[], aufgabe: Aufgabe): Aufgabe[] {
  if (aufgabe.fach === FACH_FAELLE) return [];
  const ids = new Set(aufgabe.zeilen.map((z) => z.id));
  return alle.filter((a) => a.fach !== FACH_FAELLE && a.zeilen.some((z) => z.folgefrageZu && ids.has(z.folgefrageZu)));
}

export interface Aufgabenergebnis {
  /** 0 bis 1; Bildaufgaben zählen anteilig. */
  punkte: number;
  /** Für die Wiederholung: nur komplett grün ist richtig. */
  korrekt: boolean;
  xp: number;
}

/** XP je Antwort: Bei Bildaufgaben zählt jedes Feld mit seiner eigenen Schwierigkeit. */
export function werteAus(aufgabe: Aufgabe, stufen: Bewertungsstufe[]): Aufgabenergebnis {
  const punkte = stufen.reduce((summe, s) => summe + PUNKTE[s], 0) / stufen.length;
  const xp = stufen.reduce((summe, s, i) => summe + xpFuer(aufgabe.zeilen[i].schwierigkeit, s), 0);
  return { punkte, korrekt: stufen.every((s) => s === 'gruen'), xp: Math.round(xp) };
}

export interface Fachuebersicht {
  fach: string;
  bloecke: { block: string; aufgaben: Aufgabe[] }[];
  aufgaben: Aufgabe[];
}

export function nachFaechern(pool: Aufgabe[]): Fachuebersicht[] {
  const faecher: Fachuebersicht[] = [];
  for (const a of pool) {
    let fach = faecher.find((f) => f.fach === a.fach);
    if (!fach) faecher.push((fach = { fach: a.fach, bloecke: [], aufgaben: [] }));
    fach.aufgaben.push(a);
    const block = fach.bloecke.find((b) => b.block === a.block);
    if (block) block.aufgaben.push(a);
    else fach.bloecke.push({ block: a.block, aufgaben: [a] });
  }
  for (const f of faecher) f.bloecke.sort((x, y) => x.block.localeCompare(y.block, 'de', { numeric: true }));
  return faecher;
}
