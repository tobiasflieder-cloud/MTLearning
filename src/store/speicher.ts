import { Preferences } from '@capacitor/preferences';
import { liesZustand, type Zustand } from './zustand';

const SCHLUESSEL = 'mtlearning.zustand';

/** Auf dem Gerät Capacitor Preferences; im Browser legt dasselbe Plugin die Daten in localStorage ab. */
export async function ladeZustand(): Promise<Zustand> {
  try {
    return liesZustand((await Preferences.get({ key: SCHLUESSEL })).value);
  } catch {
    return liesZustand(null);
  }
}

let kette: Promise<void> = Promise.resolve();

/** Nacheinander schreiben, damit ein älterer Stand nie einen neueren überholt. */
export function speichereZustand(z: Zustand): Promise<void> {
  const value = JSON.stringify(z);
  kette = kette.then(() => Preferences.set({ key: SCHLUESSEL, value })).catch(() => {});
  return kette;
}
