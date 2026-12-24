import { useState } from 'react';
import { Gruppe, Knopf } from '../components/Bausteine';
import { PLATZINFO } from '../components/labor/plaetze';
import { Raum } from '../components/labor/Raum';
import { Rahmen } from '../components/Rahmen';
import { useApp } from '../kontext';
import { levelFuerXp } from '../logic/xp';
import { freieUpgrades, MAX_STUFE, PLAETZE, type PlatzId } from '../store/zustand';

export function Labor() {
  const { z, retro, verbessere, gehe } = useApp();
  const [gewaehlt, setGewaehlt] = useState<PlatzId>(() => PLAETZE.find((p) => z.labor[p] < MAX_STUFE) ?? 'analyzer');
  const frei = freieUpgrades(z);
  const stufe = z.labor[gewaehlt];
  const info = PLATZINFO[gewaehlt];
  const level = levelFuerXp(z.xp);
  const naechste = stufe < MAX_STUFE ? info.modelle[stufe] : null;

  return (
    <Rahmen
      fenster="Geräteverwaltung – Mein Labor" nav="labor" onSchliessen={() => gehe('start')}
      status={[`${PLAETZE.length} Geräte · ${frei} Upgrade${frei === 1 ? '' : 's'} offen`, `LVL ${String(level).padStart(3, '0')}`]}
    >
      <header className="zeile labor-kopf">
        <h1 className="seitentitel">{retro ? 'Laborraum 01 · Ansicht' : 'Dein Labor'}</h1>
        {!retro && <span className={frei > 0 ? 'marke' : 'marke leer'}>{frei} {frei === 1 ? 'Upgrade' : 'Upgrades'} frei</span>}
      </header>
      <Raum stufen={z.labor} gewaehlt={gewaehlt} onWahl={setGewaehlt} />

      <Gruppe titel={retro ? `Upgrade verfügbar (${frei})` : undefined} className={`upgrade ${frei > 0 && naechste ? 'betont' : ''}`}>
        <div aria-live="polite">
          <p><b>{info.name}</b></p>
          <p>{info.modelle[stufe - 1]}{naechste ? ` → ${naechste}` : ' · höchste Stufe erreicht'}</p>
        </div>
        {naechste && (frei > 0
          ? <Knopf taste="F2" onClick={() => verbessere(gewaehlt)}>{retro ? 'Installieren' : 'Upgrade einbauen'}</Knopf>
          : <p className="gedaempft">Das nächste Upgrade gibt es mit Level {level + 1}.</p>)}
      </Gruppe>

      {retro ? (
        <table className="tabelle geraeteliste">
          <thead><tr><th>Gerät</th><th>Stufe</th><th>Modell</th></tr></thead>
          <tbody>
            {PLAETZE.map((p) => (
              <tr key={p} className={p === gewaehlt ? 'markiert' : ''} onClick={() => setGewaehlt(p)}>
                <td><button type="button" aria-pressed={p === gewaehlt}>{PLATZINFO[p].kurz}</button></td>
                <td><span className="nur-vorlesen">{z.labor[p]} von {MAX_STUFE}</span><span aria-hidden="true">[{'#'.repeat(z.labor[p])}{'.'.repeat(MAX_STUFE - z.labor[p])}]</span></td>
                <td>{PLATZINFO[p].modelle[z.labor[p] - 1]}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <div className="geraete">
          {PLAETZE.map((p) => (
            <button type="button" key={p} aria-pressed={p === gewaehlt} onClick={() => setGewaehlt(p)}>
              <b>{PLATZINFO[p].name}</b>
              <span className="gedaempft">Stufe {z.labor[p]} von {MAX_STUFE} · {PLATZINFO[p].modelle[z.labor[p] - 1]}</span>
              <span className="stufen" aria-hidden="true">{Array.from({ length: MAX_STUFE }, (_, i) => <i key={i} className={i < z.labor[p] ? 'an' : ''} />)}</span>
            </button>
          ))}
        </div>
      )}
    </Rahmen>
  );
}
