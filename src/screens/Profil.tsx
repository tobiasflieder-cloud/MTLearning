import { useRef, useState } from 'react';
import { Dialog, Gruppe, Knopf } from '../components/Bausteine';
import { Rahmen } from '../components/Rahmen';
import { useApp } from '../kontext';
import { levelFuerXp, levelText } from '../logic/xp';
import type { Theme } from '../store/zustand';
import { version } from '../../package.json';

const THEMES: { id: Theme; name: string; text: string }[] = [
  { id: 'modern', name: 'Modern', text: 'Hell und schlicht' },
  { id: 'retro', name: 'Retro', text: 'Alte Laborsoftware' },
];

export function Profil() {
  const { z, dev, werbefrei, setzeTheme, schalteDev, werbungEntfernen, zuruecksetzen, gehe } = useApp();
  const [frage, setFrage] = useState(false);
  const [meldung, setMeldung] = useState('');
  const tipps = useRef(0);
  const faecher = Object.entries(z.statistik).sort(([a], [b]) => a.localeCompare(b, 'de'));
  const summe = faecher.reduce((s, [, w]) => s + w.beantwortet, 0);
  const prozent = (w: { beantwortet: number; punkte: number }) => `${Math.round((w.punkte / w.beantwortet) * 100)} %`;

  const tippeVersion = () => {
    if (++tipps.current < 7) return;
    tipps.current = 0;
    schalteDev();
  };
  return (
    <Rahmen fenster="Benutzerprofil" nav="profil" status={['AZUBI01', `LVL ${String(levelFuerXp(z.xp)).padStart(3, '0')}`]}>
      <h1 className="seitentitel">Profil</h1>
      <p className="gedaempft">{levelText(levelFuerXp(z.xp))} · {z.xp} XP</p>

      <Gruppe titel="Design">
        <div className="themenwahl" role="radiogroup" aria-label="Design">
          {THEMES.map((t) => (
            <label key={t.id}>
              <input type="radio" name="theme" checked={z.theme === t.id} onChange={() => setzeTheme(t.id)} />
              <span><b>{t.name}</b><span className="gedaempft">{t.text}</span></span>
            </label>
          ))}
        </div>
      </Gruppe>

      <Gruppe titel="Statistik">
        <p className="zeile"><span>Beantwortete Fragen</span><b>{summe}</b></p>
        {faecher.length === 0 ? <p className="gedaempft">Nach deiner ersten Runde siehst du hier deine Trefferquote je Fach.</p> : (
          <table className="tabelle">
            <thead><tr><th>Fach</th><th className="rechts">Fragen</th><th className="rechts">Treffer</th></tr></thead>
            <tbody>{faecher.map(([fach, w]) => <tr key={fach}><td>{fach}</td><td className="rechts">{w.beantwortet}</td><td className="rechts">{prozent(w)}</td></tr>)}</tbody>
          </table>
        )}
      </Gruppe>

      <Gruppe titel="Werbung">
        <p className="gedaempft">{werbefrei ? 'Werbung ist ausgeblendet (simuliert).' : 'Werbung lässt sich später per Kauf dauerhaft abschalten.'}</p>
        <Knopf art="hell" onClick={async () => setMeldung((await werbungEntfernen()) ? '' : 'Der Kauf ist in dieser Version noch nicht möglich.')}>
          {werbefrei ? 'Werbung wieder anzeigen' : 'Werbung entfernen'}
        </Knopf>
        <p role="status">{meldung}</p>
      </Gruppe>

      <Gruppe titel="Fortschritt">
        <Knopf art="neben" onClick={() => setFrage(true)}>Fortschritt zurücksetzen</Knopf>
      </Gruppe>

      <Gruppe titel="Rechtliches">
        <div className="linkliste">
          <button type="button" onClick={() => gehe('bildnachweise')}>Bildnachweise</button>
          <button type="button" onClick={() => gehe('impressum')}>Impressum</button>
          <button type="button" onClick={() => gehe('datenschutz')}>Datenschutz</button>
        </div>
      </Gruppe>
      <button type="button" className="version" onClick={tippeVersion}>Version {version}{dev && ' · Dev-Modus'}</button>

      {frage && (
        <Dialog
          titel="Fortschritt zurücksetzen?" text="XP, Level, Streak, Karteikasten, Statistik und Labor werden gelöscht. Das lässt sich nicht rückgängig machen."
          ja="Zurücksetzen" nein="Abbrechen" onNein={() => setFrage(false)}
          onJa={() => { zuruecksetzen(); setFrage(false); }}
        />
      )}
    </Rahmen>
  );
}
