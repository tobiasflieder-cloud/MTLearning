import type { Schwierigkeit } from '../data/typen';

export const XP_RICHTIG: Record<Schwierigkeit, number> = { leicht: 5, mittel: 10, schwer: 15 };
export const XP_FALSCH = 1;

/** Stellschraube für die Level-Kurve: Level n braucht insgesamt LEVEL_FAKTOR · n · (n+1) XP. */
export const LEVEL_FAKTOR = 50;

export const LEVELNAMEN = [
  'Praktikant:in',
  'Azubi 1. Jahr',
  'Azubi 2. Jahr',
  'Laborant:in',
  'MTL',
  'Fach-MTL',
  'Laborleitung',
  'Labor-Legende',
];

export function xpFuerLevel(level: number): number {
  return LEVEL_FAKTOR * level * (level + 1);
}

export function levelFuerXp(xp: number): number {
  let level = 0;
  while (xp >= xpFuerLevel(level + 1)) level++;
  return level;
}

/** Name ab Level 1; Level 0 (unter 100 XP) hat noch keinen Titel. */
export function levelname(level: number): string | null {
  if (level < 1) return null;
  return LEVELNAMEN[Math.min(level, LEVELNAMEN.length) - 1];
}

export function levelText(level: number): string {
  const name = levelname(level);
  return name ? `Level ${level} · ${name}` : `Level ${level}`;
}

/** Fortschritt innerhalb des aktuellen Levels. */
export function levelFortschritt(xp: number) {
  const level = levelFuerXp(xp);
  const von = xpFuerLevel(level);
  const bis = xpFuerLevel(level + 1);
  return { level, bis, fehlt: bis - xp, anteil: (xp - von) / (bis - von) };
}

export type Bewertungsstufe = 'gruen' | 'orange' | 'rot';

export function xpFuer(schwierigkeit: Schwierigkeit, stufe: Bewertungsstufe): number {
  if (stufe === 'gruen') return XP_RICHTIG[schwierigkeit];
  if (stufe === 'orange') return XP_RICHTIG[schwierigkeit] / 2;
  return XP_FALSCH;
}
