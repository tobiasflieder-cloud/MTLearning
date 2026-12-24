import { useState } from 'react';
import type { Aufgabe } from '../data/typen';
import type { Feldergebnis } from '../logic/bewertung';
import { Symbol, type SymbolName } from './Symbole';

const ZEICHEN: Record<Feldergebnis['stufe'], SymbolName> = { gruen: 'haken', orange: 'welle', rot: 'kreuz' };

export function Bildbeschriftung({ aufgabe, eingaben, onEingabe, ergebnisse, hinweis }: {
  aufgabe: Aufgabe;
  eingaben: string[];
  onEingabe: (platz: number, text: string) => void;
  ergebnisse: Feldergebnis[] | null;
  hinweis: string | null;
}) {
  const bild = aufgabe.zeilen[0].bild;
  const [fehlt, setFehlt] = useState(false);
  return (
    <div className="bildaufgabe">
      {fehlt ? <p className="meldung">Das Bild „{bild}“ konnte nicht geladen werden.</p> : (
        <img src={`./bilder/${bild}`} alt={`Bild mit den Markierungen ${aufgabe.zeilen.map((z) => z.markierung).join(', ')}`} onError={() => setFehlt(true)} />
      )}
      {aufgabe.zeilen.map((zeile, i) => {
        const e = ergebnisse?.[i];
        const id = `feld-${zeile.id}`;
        return (
          <div key={zeile.id} className={`bildfeld ${e?.stufe ?? ''}`}>
            <label htmlFor={id}><span className="nummer">{zeile.markierung}</span><span className="nur-vorlesen">Markierung {zeile.markierung}</span></label>
            <input
              id={id} type="text" value={eingaben[i]} readOnly={!!e} autoComplete="off" autoCapitalize="sentences"
              autoCorrect="off" spellCheck={false} enterKeyHint={i < aufgabe.zeilen.length - 1 ? 'next' : 'done'}
              aria-describedby={e ? `${id}-e` : undefined}
              onChange={(ev) => onEingabe(i, ev.target.value)}
              onKeyDown={(ev) => {
                if (ev.key !== 'Enter' || e) return;
                ev.preventDefault();
                const felder = [...ev.currentTarget.closest('.bildaufgabe')!.querySelectorAll('input')];
                if (felder[i + 1]) felder[i + 1].focus();
                else ev.currentTarget.blur();
              }}
            />
            {e && <p id={`${id}-e`}><Symbol name={ZEICHEN[e.stufe]} groesse={16} dicke={2.5} />{e.text}</p>}
          </div>
        );
      })}
      {hinweis && <p className="meldung" role="alert">{hinweis}</p>}
    </div>
  );
}
