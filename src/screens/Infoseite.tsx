import { Gruppe, Knopf } from '../components/Bausteine';
import { Rahmen } from '../components/Rahmen';
import { useApp } from '../kontext';

const TITEL = { impressum: 'Impressum', datenschutz: 'Datenschutz', bildnachweise: 'Bildnachweise' };

export function Infoseite({ seite }: { seite: keyof typeof TITEL }) {
  const { gehe, nachweise } = useApp();
  return (
    <Rahmen fenster={TITEL[seite]} nav="profil" onSchliessen={() => gehe('profil')} status={['Bereit']}>
      <h1 className="seitentitel">{TITEL[seite]}</h1>
      <Gruppe>
        {seite === 'bildnachweise' ? (
          nachweise.length === 0 ? <p>Derzeit sind keine Bilder mit Lizenzhinweis eingetragen.</p> : (
            <ul className="nachweise">
              {nachweise.map((n) => <li key={n.datei}><b>{n.titel}</b><span>{n.urheber} · {n.lizenz}</span><span className="gedaempft">{n.quelle}</span></li>)}
            </ul>
          )
        ) : <p>Platzhalter: Dieser Text wird vor der Veröffentlichung ergänzt.</p>}
      </Gruppe>
      <Knopf art="neben" onClick={() => gehe('profil')}>Zurück zum Profil</Knopf>
    </Rahmen>
  );
}
