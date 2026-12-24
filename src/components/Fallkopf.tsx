import type { Fall } from '../data/typen';
import { Entwurf } from './Bausteine';

export function Fallkopf({ fall, offen }: { fall: Fall; offen: boolean }) {
  return (
    <details className="fallkopf" open={offen}>
      <summary>{fall.titel} <Entwurf status={fall.status} /></summary>
      <p>{fall.beschreibung}</p>
      {fall.laborwerte.length > 0 && (
        <table className="tabelle">
          <thead><tr><th>Test</th><th>Wert</th><th>Referenz</th></tr></thead>
          <tbody>
            {fall.laborwerte.map((l) => <tr key={l.test}><td>{l.test}</td><td>{l.wert}</td><td>{l.referenz || '–'}</td></tr>)}
          </tbody>
        </table>
      )}
    </details>
  );
}
