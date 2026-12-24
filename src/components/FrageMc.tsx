import type { Aufgabe } from '../data/typen';
import { useApp } from '../kontext';
import { Symbol } from './Symbole';

/** Vier Antworten in der Reihenfolge `ordnung` (Indizes in `antworten`). */
export function FrageMc({ aufgabe, ordnung, gewaehlt, onWahl }: {
  aufgabe: Aufgabe;
  ordnung: number[];
  gewaehlt: number | null;
  onWahl: (index: number) => void;
}) {
  const { retro } = useApp();
  const zeile = aufgabe.zeilen[0];
  const richtig = 'ABCD'.indexOf(zeile.richtig ?? '');
  const fertig = gewaehlt !== null;
  return (
    <div className="antworten" role="group" aria-label="Antworten">
      {ordnung.map((index, platz) => {
        const lage = !fertig ? '' : index === richtig ? 'richtig' : index === gewaehlt ? 'falsch' : 'blass';
        let label = '';
        if (lage === 'richtig') label = retro ? (index === gewaehlt ? '<< SOLL' : 'SOLL') : 'Richtig';
        if (lage === 'falsch') label = retro ? '<< Ihre Eingabe' : 'Deine Antwort';
        return (
          <button type="button" key={index} className={`antwort ${lage}`} disabled={fertig} onClick={() => onWahl(index)}>
            {lage === 'richtig' && !retro ? <Symbol name="haken" groesse={20} dicke={2.5} />
              : lage === 'falsch' && !retro ? <Symbol name="kreuz" groesse={20} dicke={2.5} />
              : <span className={`punkt ${index === gewaehlt ? 'an' : ''}`} aria-hidden="true" />}
            {retro && <span aria-hidden="true">({'ABCD'[platz]})</span>}
            <span className="antwort-text">{zeile.antworten[index]}</span>
            {label && <span className="antwort-label">{label}</span>}
          </button>
        );
      })}
    </div>
  );
}
