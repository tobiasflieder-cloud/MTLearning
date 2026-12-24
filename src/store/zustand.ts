import type { Aufgabenergebnis } from '../logic/aufgaben';
import type { Tag } from '../logic/datum';
import { nachAntwort, type Karte } from '../logic/leitner';
import { LEERER_STREAK, rundeAbgeschlossen, type Streak } from '../logic/streak';
import { levelFuerXp } from '../logic/xp';
import { FACH_FAELLE, type Aufgabe } from '../data/typen';

export type Theme = 'modern' | 'retro';
export type PlatzId =
  | 'analyzer' | 'zentrifuge' | 'mikroskop' | 'kuehlschrank' | 'pipetten' | 'laborbank' | 'kaffee' | 'deko';

export const PLAETZE: PlatzId[] = [
  'analyzer', 'zentrifuge', 'mikroskop', 'kuehlschrank', 'pipetten', 'laborbank', 'kaffee', 'deko',
];
export const MAX_STUFE = 5;

export interface Zustand {
  version: 1;
  xp: number;
  streak: Streak;
  karten: Record<string, Karte>;
  gesehen: Record<string, Tag>;
  statistik: Record<string, { beantwortet: number; punkte: number }>;
  labor: Record<PlatzId, number>;
  theme: Theme;
  dev: boolean;
}

export function neuerZustand(): Zustand {
  return {
    version: 1,
    xp: 0,
    streak: LEERER_STREAK,
    karten: {},
    gesehen: {},
    statistik: {},
    labor: Object.fromEntries(PLAETZE.map((p) => [p, 1])) as Record<PlatzId, number>,
    theme: 'modern',
    dev: false,
  };
}

/** Gespeichertes einlesen; Fehlendes oder Kaputtes fällt auf den Startwert zurück. */
export function liesZustand(roh: string | null): Zustand {
  const start = neuerZustand();
  if (!roh) return start;
  try {
    const alt = JSON.parse(roh) as Partial<Zustand> | null;
    if (!alt || typeof alt !== 'object') return start;
    return {
      ...start,
      ...alt,
      xp: Number.isFinite(alt.xp) ? alt.xp! : 0,
      streak: { ...start.streak, ...alt.streak },
      labor: { ...start.labor, ...alt.labor },
      theme: alt.theme === 'retro' ? 'retro' : 'modern',
      version: 1,
    };
  } catch {
    return start;
  }
}

export function verbucheAntwort(z: Zustand, aufgabe: Aufgabe, ergebnis: Aufgabenergebnis, heute: Tag): Zustand {
  const alt = z.statistik[aufgabe.fach] ?? { beantwortet: 0, punkte: 0 };
  // Folgefragen und Fall-Schritte erscheinen nur in ihrem Zusammenhang, nie im Karteikasten.
  const karteikasten = aufgabe.fach !== FACH_FAELLE && aufgabe.zeilen.every((zeile) => !zeile.folgefrageZu);
  return {
    ...z,
    xp: z.xp + ergebnis.xp,
    gesehen: { ...z.gesehen, [aufgabe.id]: heute },
    statistik: {
      ...z.statistik,
      [aufgabe.fach]: { beantwortet: alt.beantwortet + 1, punkte: alt.punkte + ergebnis.punkte },
    },
    karten: karteikasten
      ? { ...z.karten, [aufgabe.id]: nachAntwort(z.karten[aufgabe.id], ergebnis.korrekt, heute) }
      : z.karten,
  };
}

export function verbucheTagesrunde(z: Zustand, heute: Tag): Zustand {
  return { ...z, streak: rundeAbgeschlossen(z.streak, heute) };
}

/** Jedes Level gibt einen Punkt, jede Stufe über 1 hat einen gekostet. */
export function freieUpgrades(z: Zustand): number {
  const verbraucht = PLAETZE.reduce((summe, p) => summe + z.labor[p] - 1, 0);
  const moeglich = PLAETZE.length * (MAX_STUFE - 1);
  return Math.max(0, Math.min(levelFuerXp(z.xp), moeglich) - verbraucht);
}

export function verbessere(z: Zustand, platz: PlatzId): Zustand {
  if (freieUpgrades(z) < 1 || z.labor[platz] >= MAX_STUFE) return z;
  return { ...z, labor: { ...z.labor, [platz]: z.labor[platz] + 1 } };
}

/** Lernfortschritt löschen, Einstellungen behalten. */
export function setzeZurueck(z: Zustand): Zustand {
  return { ...neuerZustand(), theme: z.theme, dev: z.dev };
}
