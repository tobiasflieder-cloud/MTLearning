import type { Bildnachweis, Fall, Frage } from './typen';

export interface Daten {
  fragen: Frage[];
  faelle: Fall[];
  nachweise: Bildnachweis[];
}

async function hole<T>(pfad: string): Promise<T> {
  const antwort = await fetch(pfad);
  if (!antwort.ok) throw new Error(`${pfad}: ${antwort.status}`);
  return (await antwort.json()) as T;
}

export async function ladeDaten(): Promise<Daten> {
  const [fragen, faelle, nachweise] = await Promise.all([
    hole<Frage[]>('./data/fragen.json'),
    hole<Fall[]>('./data/faelle.json'),
    hole<Bildnachweis[]>('./data/bildnachweise.json').catch(() => []),
  ]);
  return { fragen, faelle, nachweise };
}
