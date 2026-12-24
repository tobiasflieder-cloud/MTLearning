import { useMemo } from 'react';
import { Gruppe, Knopf } from '../components/Bausteine';
import { Rahmen } from '../components/Rahmen';
import { useApp } from '../kontext';
import { nachFaechern } from '../logic/aufgaben';
import { waehleUebung } from '../logic/runde';
import { isPremium } from '../monetization';

export function Faecher() {
  const { z, katalog, starte, gehe, retro } = useApp();
  const faecher = useMemo(() => nachFaechern(katalog.pool), [katalog]);
  return (
    <Rahmen fenster="Fächerverzeichnis" nav="faecher" status={[`${faecher.length} Fächer · ${katalog.pool.length} Fragen`]}>
      <h1 className="seitentitel">Fächer</h1>
      <p className="gedaempft">Einen Block frei üben gibt XP, zählt aber nicht für den Streak.</p>
      {faecher.map((f) => (
        <Gruppe key={f.fach} titel={f.fach}>
          <ul className="bloecke">
            {f.bloecke.map((b) => (
              <li key={b.block}>
                <div><b>{b.block}</b><span className="gedaempft">{b.aufgaben.length} {b.aufgaben.length === 1 ? 'Frage' : 'Fragen'}</span></div>
                <Knopf art="hell" aria-label={`${f.fach}, ${b.block} üben`} onClick={() => starte({ modus: 'ueben', aufgaben: waehleUebung(b.aufgaben, z) })}>Üben</Knopf>
              </li>
            ))}
          </ul>
        </Gruppe>
      ))}
      <Gruppe titel="Fallbeispiele">
        <ul className="bloecke">
          <li>
            <div><b>Fälle</b><span className="gedaempft">{isPremium() ? 'Eigener Modus' : retro ? 'Modul nicht lizenziert' : 'Premium'}</span></div>
            <Knopf art="hell" onClick={() => gehe('faelle')}>Öffnen</Knopf>
          </li>
        </ul>
      </Gruppe>
    </Rahmen>
  );
}
