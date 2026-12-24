import { createContext, useContext, useEffect, useRef } from 'react';
import type { Bildnachweis } from './data/typen';
import type { Aufgabenergebnis, Katalog } from './logic/aufgaben';
import type { Tag } from './logic/datum';
import type { Aufgabe, Fall } from './data/typen';
import type { PlatzId, Theme, Zustand } from './store/zustand';

export type Hauptseite = 'start' | 'faecher' | 'labor' | 'profil';
export type Seite = Hauptseite | 'faelle' | 'impressum' | 'datenschutz' | 'bildnachweise';
export type Modus = 'tag' | 'extra' | 'wiederholen' | 'ueben' | 'fall';

export interface Rundenstart {
  modus: Modus;
  aufgaben: Aufgabe[];
  fall?: Fall;
  titel?: string;
}

export interface App {
  z: Zustand;
  katalog: Katalog;
  nachweise: Bildnachweis[];
  heute: Tag;
  dev: boolean;
  retro: boolean;
  werbefrei: boolean;
  gehe: (seite: Seite) => void;
  starte: (runde: Rundenstart) => void;
  verbuche: (aufgabe: Aufgabe, ergebnis: Aufgabenergebnis) => void;
  tagesrundeFertig: () => void;
  verbessere: (platz: PlatzId) => void;
  setzeTheme: (theme: Theme) => void;
  schalteDev: () => void;
  werbungEntfernen: () => Promise<boolean>;
  zuruecksetzen: () => void;
}

export const AppKontext = createContext<App | null>(null);

export function useApp(): App {
  const app = useContext(AppKontext);
  if (!app) throw new Error('AppKontext fehlt');
  return app;
}

/** Funktionstaste des Retro-Designs auf eine Aktion legen. */
export function useTaste(taste: string | undefined, aktion: (() => void) | undefined): void {
  const { retro } = useApp();
  const aktuell = useRef(aktion);
  aktuell.current = aktion;
  useEffect(() => {
    if (!retro || !taste || taste === 'Enter') return;
    const beiTaste = (e: KeyboardEvent) => {
      if (e.key !== taste || !aktuell.current || document.querySelector('[role="dialog"]')) return;
      e.preventDefault();
      aktuell.current();
    };
    window.addEventListener('keydown', beiTaste);
    return () => window.removeEventListener('keydown', beiTaste);
  }, [retro, taste]);
}
