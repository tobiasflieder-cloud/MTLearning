import { useApp } from '../kontext';
import type { Fachuebersicht } from '../logic/aufgaben';
import { Balken } from './Bausteine';

/** Gesehene / verfügbare Fragen je Fach. */
export function Fachliste({ faecher }: { faecher: Fachuebersicht[] }) {
  const { z, retro } = useApp();
  const zeilen = faecher.map((f) => ({
    fach: f.fach,
    gesehen: f.aufgaben.filter((a) => z.gesehen[a.id]).length,
    gesamt: f.aufgaben.length,
  }));
  if (retro) {
    const drei = (n: number) => String(n).padStart(3, '0');
    return (
      <table className="tabelle">
        <thead><tr><th>Fach</th><th className="rechts">Gesehen</th><th>Status</th></tr></thead>
        <tbody>
          {zeilen.map((r) => (
            <tr key={r.fach}>
              <td>{r.fach}</td><td className="rechts">{drei(r.gesehen)}/{drei(r.gesamt)}</td>
              <td>{r.gesehen === 0 ? 'NEU' : r.gesehen < r.gesamt ? 'IN ARBEIT' : 'KOMPLETT'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    );
  }
  return (
    <ul className="fachliste">
      {zeilen.map((r) => (
        <li key={r.fach}>
          <p className="zeile"><b>{r.fach}</b><span className="gedaempft">{r.gesehen} / {r.gesamt}</span></p>
          <Balken anteil={r.gesehen / r.gesamt} text={`${r.fach}: gesehene Fragen`} />
        </li>
      ))}
    </ul>
  );
}
