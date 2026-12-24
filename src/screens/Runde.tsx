import { useEffect, useMemo, useRef, useState } from 'react';
import { Bildbeschriftung } from '../components/Bildbeschriftung';
import { Dialog, Entwurf, Knopf } from '../components/Bausteine';
import { Fallkopf } from '../components/Fallkopf';
import { FrageMc } from '../components/FrageMc';
import { Rahmen } from '../components/Rahmen';
import { Symbol } from '../components/Symbole';
import type { Aufgabe } from '../data/typen';
import { useApp, type Rundenstart } from '../kontext';
import { folgefragenZu, werteAus, type Aufgabenergebnis } from '../logic/aufgaben';
import { bewerteFeld, type Feldergebnis } from '../logic/bewertung';
import { mische } from '../logic/zufall';

const LOB = ['Richtig.', 'Genau.', 'Sehr gut.'];
const TROST = ['Nicht ganz.', 'Knapp daneben.', 'Fast.', 'Leider nicht.'];

export interface Rundenergebnis {
  punkte: number;
  gesamt: number;
  xp: number;
  xpVorher: number;
}

export function Runde({ runde, onFertig, onAbbruch, abbruchFrage, setAbbruchFrage }: {
  runde: Rundenstart;
  onFertig: (e: Rundenergebnis) => void;
  onAbbruch: () => void;
  abbruchFrage: boolean;
  setAbbruchFrage: (an: boolean) => void;
}) {
  const app = useApp();
  const [index, setIndex] = useState(0);
  const [folge, setFolge] = useState<Aufgabe | null>(null);
  const [punkte, setPunkte] = useState(0);
  const [xp, setXp] = useState(0);
  const [fehler, setFehler] = useState(0);
  const [beantwortet, setBeantwortet] = useState(0);
  const [xpVorher] = useState(app.z.xp);
  const aufgabe = folge ?? runde.aufgaben[index];
  const gesamt = runde.aufgaben.length;

  const beiAntwort = (e: Aufgabenergebnis) => {
    app.verbuche(aufgabe, e);
    setXp((x) => x + e.xp);
    setBeantwortet((n) => n + 1);
    if (!e.korrekt) setFehler((f) => f + 1);
    if (!folge) setPunkte((p) => p + e.punkte);
  };
  const weiter = () => {
    if (index + 1 < gesamt) {
      setFolge(null);
      setIndex(index + 1);
    } else onFertig({ punkte, gesamt, xp, xpVorher });
  };

  const nummer = `${index + 1}/${gesamt}`;
  const auftrag = app.heute.slice(8, 10) + app.heute.slice(5, 7);
  return (
    <>
      <Frageansicht
        key={`${index}-${aufgabe.id}`} aufgabe={aufgabe} runde={runde} index={index} istFolge={!!folge}
        versatz={beantwortet} letzte={index + 1 === gesamt}
        fenster={runde.fall ? `Fall ${runde.fall.id} – Probe ${nummer}` : `Auftrag ${auftrag} – Probe ${nummer}`}
        status={[`Probe ${index + 1} von ${gesamt} · ${fehler} Fehler`, `XP +${xp}`]}
        onAntwort={beiAntwort} onWeiter={weiter} onFolge={setFolge} onSchliessen={() => setAbbruchFrage(true)}
      />
      {abbruchFrage && (
        <Dialog
          titel="Runde beenden?" text="Deine bisherigen Antworten und XP bleiben gespeichert. Die Runde selbst zählt nicht."
          ja="Beenden" nein="Weitermachen" onJa={onAbbruch} onNein={() => setAbbruchFrage(false)}
        />
      )}
    </>
  );
}

function Frageansicht({ aufgabe, runde, index, istFolge, versatz, letzte, fenster, status, onAntwort, onWeiter, onFolge, onSchliessen }: {
  aufgabe: Aufgabe;
  runde: Rundenstart;
  index: number;
  istFolge: boolean;
  versatz: number;
  letzte: boolean;
  fenster: string;
  status: string[];
  onAntwort: (e: Aufgabenergebnis) => void;
  onWeiter: () => void;
  onFolge: (a: Aufgabe) => void;
  onSchliessen: () => void;
}) {
  const { retro, katalog } = useApp();
  const [ordnung] = useState(() => mische([0, 1, 2, 3]));
  const [gewaehlt, setGewaehlt] = useState<number | null>(null);
  const [eingaben, setEingaben] = useState<string[]>(() => aufgabe.zeilen.map(() => ''));
  const [felder, setFelder] = useState<Feldergebnis[] | null>(null);
  const [meldung, setMeldung] = useState<string | null>(null);
  const [ergebnis, setErgebnis] = useState<Aufgabenergebnis | null>(null);
  const [hinweisOffen, setHinweisOffen] = useState(false);
  const gesperrt = useRef(false); // Doppeltipp zählt nicht doppelt
  const titel = useRef<HTMLHeadingElement>(null);
  const feedback = useRef<HTMLDivElement>(null);
  const weiterKnopf = useRef<HTMLButtonElement>(null);
  const [label] = useState(() => versatz);

  useEffect(() => {
    window.scrollTo(0, 0);
    titel.current?.focus({ preventScroll: true });
  }, []);
  useEffect(() => {
    if (!ergebnis) return;
    weiterKnopf.current?.focus({ preventScroll: true });
    const ruhig = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const ziel = aufgabe.typ === 'bild' ? document.querySelector('.bildfeld') : feedback.current;
    ziel?.scrollIntoView({ block: aufgabe.typ === 'bild' ? 'start' : 'nearest', behavior: ruhig ? 'auto' : 'smooth' });
  }, [ergebnis, aufgabe]);

  const fertig = (e: Aufgabenergebnis) => {
    setErgebnis(e);
    onAntwort(e);
  };
  const waehle = (i: number) => {
    if (gesperrt.current) return;
    gesperrt.current = true;
    setGewaehlt(i);
    fertig(werteAus(aufgabe, [i === 'ABCD'.indexOf(aufgabe.zeilen[0].richtig ?? '') ? 'gruen' : 'rot']));
  };
  const pruefen = () => {
    if (gesperrt.current) return;
    const leer = aufgabe.zeilen.filter((_, i) => !eingaben[i].trim()).map((z) => z.markierung);
    if (leer.length) {
      setMeldung(`Bitte noch ausfüllen: Nr. ${leer.join(', ')}`);
      return;
    }
    gesperrt.current = true;
    setMeldung(null);
    const bewertet = aufgabe.zeilen.map((z, i) => bewerteFeld(eingaben[i], z, aufgabe.zeilen));
    setFelder(bewertet);
    fertig(werteAus(aufgabe, bewertet.map((b) => b.stufe)));
  };

  const folgefragen = useMemo(
    () => (runde.modus === 'fall' ? [] : folgefragenZu(katalog.alle, aufgabe)),
    [runde.modus, katalog, aufgabe],
  );
  const einmalig = (texte: (string | null)[]) => [...new Set(texte.filter((t): t is string => !!t))];
  const erklaerungen = einmalig(aufgabe.zeilen.map((z) => z.erklaerung));
  const hinweise = einmalig(aufgabe.zeilen.map((z) => z.hinweis));
  const block = aufgabe.block.replace(/^\d+\s+/, '');
  const teilweise = ergebnis && !ergebnis.korrekt && ergebnis.punkte > 0;
  const urteil = ergebnis?.korrekt ? LOB[label % LOB.length] : TROST[label % TROST.length];
  const gruen = felder?.filter((f) => f.stufe === 'gruen').length ?? 0;

  return (
    <Rahmen
      fenster={fenster} status={status} onSchliessen={onSchliessen} schliessenText="Runde beenden"
      fuss={ergebnis
        ? <Knopf taste="Enter" ref={weiterKnopf} onClick={onWeiter}>{letzte ? 'Zum Ergebnis' : 'Weiter'}</Knopf>
        : aufgabe.typ === 'bild' ? <Knopf taste="F2" onClick={pruefen}>Prüfen</Knopf> : undefined}
    >
      <div className="runde-kopf">
        <button type="button" className="symbolknopf" onClick={onSchliessen} aria-label="Runde beenden"><Symbol name="kreuz" /></button>
        <div className="schritte" aria-hidden="true" style={{ gridTemplateColumns: `repeat(${runde.aufgaben.length}, minmax(0, 1fr))` }}>
          {runde.aufgaben.map((_, i) => <span key={i} className={i <= index ? 'an' : ''} />)}
        </div>
        <span className="gedaempft"><span className="nur-vorlesen">Frage </span>{index + 1}/{runde.aufgaben.length}</span>
      </div>

      {runde.fall && <Fallkopf fall={runde.fall} offen={index === 0} />}

      {retro ? (
        <dl className="probe">
          <dt>Fach:</dt><dd>{aufgabe.fach} / {block}</dd>
          <dt>Probe-ID:</dt><dd>{aufgabe.id}{istFolge && ' (Folgeprobe)'} <Entwurf status={aufgabe.status} /></dd>
          <dt>Stufe:</dt><dd>{aufgabe.schwierigkeit}</dd>
        </dl>
      ) : (
        <p className="chips">
          <span className="chip">{aufgabe.fach} · {block} · {aufgabe.schwierigkeit}</span>
          {istFolge && <span className="chip">Weiterdenken</span>}
          <Entwurf status={aufgabe.status} />
        </p>
      )}
      <h1 className="fragetext" ref={titel} tabIndex={-1}>{aufgabe.frage}</h1>

      {hinweise.length > 0 && !ergebnis && (
        <div className="hinweis">
          <button type="button" className="textknopf" aria-expanded={hinweisOffen} onClick={() => setHinweisOffen(!hinweisOffen)}>
            {hinweisOffen ? 'Hinweis ausblenden' : 'Hinweis anzeigen'}
          </button>
          {hinweisOffen && hinweise.map((h) => <p key={h}>{h}</p>)}
        </div>
      )}

      {aufgabe.typ === 'mc' ? (
        <FrageMc aufgabe={aufgabe} ordnung={ordnung} gewaehlt={gewaehlt} onWahl={waehle} />
      ) : (
        <Bildbeschriftung
          aufgabe={aufgabe} eingaben={eingaben} ergebnisse={felder} hinweis={meldung}
          onEingabe={(platz, text) => setEingaben((alt) => alt.map((t, i) => (i === platz ? text : t)))}
        />
      )}

      <div ref={feedback} aria-live="polite">
        {ergebnis && (
          <div className={`feedback ${ergebnis.korrekt ? 'gut' : 'schlecht'}`}>
            <p className="urteil">
              {retro && <><span className="ausruf" aria-hidden="true">{ergebnis.korrekt ? 'OK' : '!'}</span><b>ERGEBNIS: {ergebnis.korrekt ? 'RICHTIG' : teilweise ? 'TEILWEISE' : 'FALSCH'}</b> – </>}
              {urteil}
              {felder && <span className="urteil-zusatz"> {gruen} von {felder.length} richtig</span>}
              <span className="xp-plus">+{ergebnis.xp} XP</span>
            </p>
            {retro && <p className="erlaeuterung">Erläuterung:</p>}
            {erklaerungen.map((t) => <p key={t} className="erklaerung">{t}</p>)}
            {folgefragen.map((f, i) => (
              <Folgeknopf key={f.id} folge={f} taste={i === 0 ? 'F7' : undefined} onFolge={onFolge} />
            ))}
          </div>
        )}
      </div>
    </Rahmen>
  );
}

function Folgeknopf({ folge, taste, onFolge }: { folge: Aufgabe; taste?: string; onFolge: (a: Aufgabe) => void }) {
  return (
    <Knopf art="hell" className="folge" taste={taste} onClick={() => onFolge(folge)}>
      <span><b>Weiterdenken →</b><span>{folge.frage}</span></span>
    </Knopf>
  );
}
