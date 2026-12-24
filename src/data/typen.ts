export type Schwierigkeit = 'leicht' | 'mittel' | 'schwer';
export type Status = 'Entwurf' | 'in Korrektur' | 'geprüft';
export type Buchstabe = 'A' | 'B' | 'C' | 'D';

/** Eine Zeile des Fragenkatalogs (fragen.json). */
export interface Frage {
  id: string;
  fach: string;
  block: string;
  schwierigkeit: Schwierigkeit;
  status: Status;
  typ: 'mc' | 'bild';
  frage: string;
  antworten: string[];
  richtig: Buchstabe | null;
  erklaerung: string;
  hinweis: string | null;
  folgefrageZu: string | null;
  bild: string | null;
  markierung: string | null;
  akzeptiert: string[];
  schluesselwoerter: string[];
}

export interface Laborwert {
  test: string;
  wert: string;
  referenz: string;
}

/** Ein Fallbeispiel (faelle.json). */
export interface Fall {
  id: string;
  untergruppe: string;
  schwierigkeit: Schwierigkeit;
  status: Status;
  titel: string;
  beschreibung: string;
  laborwerte: Laborwert[];
  schritte: string[];
}

export interface Bildnachweis {
  datei: string;
  titel: string;
  urheber: string;
  lizenz: string;
  quelle: string;
}

/**
 * Was der Nutzer als EINE Frage erlebt: eine MC-Frage (ein Feld) oder eine
 * Bildaufgabe (mehrere Zeilen mit gleichem Bild und gleichem Fragetext).
 */
export interface Aufgabe {
  id: string;
  typ: 'mc' | 'bild';
  fach: string;
  block: string;
  schwierigkeit: Schwierigkeit;
  status: Status;
  frage: string;
  zeilen: Frage[];
}

export const FACH_FAELLE = 'Fallbeispiele';
export const STUFEN: Schwierigkeit[] = ['leicht', 'mittel', 'schwer'];
