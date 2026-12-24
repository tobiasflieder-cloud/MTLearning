import type { ReactNode } from 'react';
import { useApp, useTaste, type Hauptseite, type Seite } from '../kontext';
import { Symbol } from './Symbole';

const NAVIGATION: { seite: Hauptseite; text: string; taste: string }[] = [
  { seite: 'start', text: 'Start', taste: 'F1' },
  { seite: 'faecher', text: 'Fächer', taste: 'F5' },
  { seite: 'labor', text: 'Labor', taste: 'F6' },
  { seite: 'profil', text: 'Profil', taste: 'F9' },
];

function NavKnopf({ ziel, aktiv }: { ziel: (typeof NAVIGATION)[number]; aktiv: boolean }) {
  const { gehe, retro } = useApp();
  const los = () => gehe(ziel.seite);
  useTaste(ziel.taste, los);
  return (
    <button type="button" onClick={los} aria-current={aktiv ? 'page' : undefined}>
      {retro ? <span aria-hidden="true">{ziel.taste}</span> : <Symbol name={ziel.seite} />}
      {ziel.text}
    </button>
  );
}

interface RahmenProps {
  /** Text der Titelleiste im Retro-Design */
  fenster: string;
  /** Hauptseite, die in der Navigation markiert ist; ohne Angabe keine Navigation. */
  nav?: Hauptseite;
  onSchliessen?: () => void;
  schliessenText?: string;
  status?: string[];
  fuss?: ReactNode;
  children: ReactNode;
}

/** Bildschirmgerüst: modern schlicht, im Retro-Design ein Programmfenster mit Menü- und Statusleiste. */
export function Rahmen({ fenster, nav, onSchliessen, schliessenText = 'Fenster schließen', status = [], fuss, children }: RahmenProps) {
  const { retro, gehe } = useApp();
  const menue: [string, Seite][] = [['Datei', 'start'], ['Lernen', 'faecher'], ['Labor', 'labor'], ['Hilfe', 'impressum']];
  return (
    <div className="rahmen">
      {retro && (
        <div className="titelleiste">
          <span>{fenster}</span>
          {onSchliessen && (
            <button type="button" onClick={onSchliessen} aria-label={schliessenText}><span aria-hidden="true">x</span></button>
          )}
        </div>
      )}
      {retro && nav && (
        <div className="menuezeile">
          {menue.map(([text, seite]) => (
            <button type="button" key={text} onClick={() => gehe(seite)}><u>{text[0]}</u>{text.slice(1)}</button>
          ))}
        </div>
      )}
      <main>{children}</main>
      {fuss && <div className="fuss">{fuss}</div>}
      {nav && (
        <nav aria-label="Hauptnavigation">
          {NAVIGATION.map((n) => <NavKnopf key={n.seite} ziel={n} aktiv={n.seite === nav} />)}
        </nav>
      )}
      {retro && status.length > 0 && (
        <div className="statusleiste">{status.map((s, i) => <span key={i}>{s}</span>)}</div>
      )}
    </div>
  );
}
