import { Entwurf, Gruppe, Knopf } from '../components/Bausteine';
import { Rahmen } from '../components/Rahmen';
import { Symbol } from '../components/Symbole';
import type { Aufgabe, Fall } from '../data/typen';
import { useApp } from '../kontext';
import { findeAufgabe } from '../logic/aufgaben';
import { tageZwischen } from '../logic/datum';
import { isPremium } from '../monetization';

export function Faelle() {
  const { katalog, heute, starte, gehe } = useApp();
  const premium = isPremium();
  const faelle = katalog.faelle;
  const desTages = faelle.length ? faelle[tageZwischen('2026-01-01', heute) % faelle.length] ?? faelle[0] : null;
  const los = (fall: Fall) =>
    starte({ modus: 'fall', fall, aufgaben: fall.schritte.map((id) => findeAufgabe(katalog.alle, id)).filter((a): a is Aufgabe => !!a) });
  return (
    <Rahmen fenster="Fallbeispiele" nav="start" onSchliessen={() => gehe('start')} status={[premium ? `${faelle.length} Fälle` : 'Modul nicht lizenziert']}>
      <h1 className="seitentitel">Fälle</h1>
      {!premium ? (
        <Gruppe titel="Premium" className="gesperrt">
          <p><Symbol name="schloss" /></p>
          <p>Im Fallmodus ordnest du Laborwerte Schritt für Schritt ein. Er gehört zu Premium und ist in dieser Version noch nicht freigeschaltet.</p>
        </Gruppe>
      ) : faelle.length === 0 ? <p>Noch keine geprüften Fälle im Katalog.</p> : (
        [...faelle].sort((a, b) => Number(b === desTages) - Number(a === desTages)).map((f) => (
          <Gruppe key={f.id} titel={f.titel}>
            <p className="chips">
              {f === desTages && <span className="chip">Fall des Tages</span>}
              <span className="chip">{f.untergruppe} · {f.schwierigkeit} · {f.schritte.length} Schritte</span>
              <Entwurf status={f.status} />
            </p>
            <p>{f.beschreibung}</p>
            <Knopf onClick={() => los(f)}>Fall starten</Knopf>
          </Gruppe>
        ))
      )}
    </Rahmen>
  );
}
