import { useMemo } from 'react';
import { Anzeige, Balken, Gruppe, Knopf } from '../components/Bausteine';
import { Fachliste } from '../components/Fachliste';
import { Rahmen } from '../components/Rahmen';
import { Symbol } from '../components/Symbole';
import { useApp, useTaste } from '../kontext';
import { nachFaechern } from '../logic/aufgaben';
import { faelligeAufgaben, waehleTagesrunde } from '../logic/runde';
import { aktuellerStreak, heuteErledigt } from '../logic/streak';
import { levelFortschritt, levelText } from '../logic/xp';
import { mische } from '../logic/zufall';
import { isPremium } from '../monetization';
import { tage } from './Ergebnis';

function gruss(stunde: number) {
  return stunde < 5 ? 'Gute Nacht' : stunde < 11 ? 'Guten Morgen' : stunde < 18 ? 'Guten Tag' : 'Guten Abend';
}
const vierstellig = (n: number) => String(n).padStart(4, '0');

export function Start() {
  const { z, katalog, heute, gehe, starte, retro } = useApp();
  const streak = aktuellerStreak(z.streak, heute);
  const erledigt = heuteErledigt(z.streak, heute);
  const { level, bis, fehlt, anteil } = levelFortschritt(z.xp);
  const geplant = useMemo(() => waehleTagesrunde(katalog.pool, z, heute), [katalog, z.karten, z.gesehen, heute]);
  const faellig = useMemo(() => faelligeAufgaben(katalog.pool, z, heute), [katalog, z.karten, heute]);
  const faecher = useMemo(() => nachFaechern(katalog.pool), [katalog]);
  const themen = [...new Set(geplant.map((a) => a.fach))].join(retro ? ' · ' : ', ');
  const n = geplant.length;
  const nFaellig = faellig.length;
  const premium = isPremium();

  const wiederholen = () => nFaellig > 0 && starte({ modus: 'wiederholen', aufgaben: mische(faellig) });
  const zumFall = () => gehe('faelle');
  useTaste('F3', wiederholen);
  useTaste('F4', zumFall);

  const datum = heute.split('-').reverse().join('.');
  return (
    <Rahmen fenster="MTLearning v1.0 – Hauptmenü" nav="start" status={['Bereit', datum, 'AZUBI01']}>
      <header className="start-kopf">
        <div>
          {!retro && <p className="gedaempft">{gruss(new Date().getHours())}</p>}
          <h1 className="logo">MTLearning</h1>
        </div>
        {!retro && <p className="streak"><Symbol name="flamme" groesse={16} /><span className="nur-vorlesen">Streak: </span>{tage(streak)}</p>}
      </header>

      <Gruppe titel={retro ? 'Benutzerstatus' : undefined} className="status">
        {retro ? (
          <>
            <p className="zeile"><span>LEVEL</span><b>{levelText(level).replace(/^Level \d+/, String(level).padStart(3, '0'))}</b></p>
            <p className="zeile"><span>XP</span><span>{vierstellig(z.xp)} / {vierstellig(bis)}</span></p>
          </>
        ) : (
          <p className="zeile"><b>{levelText(level)}</b><span className="gedaempft">{z.xp} / {bis} XP</span></p>
        )}
        <Balken anteil={anteil} text="Fortschritt bis zum nächsten Level" />
        {retro ? <p className="zeile"><span>STREAK</span><b>{tage(streak)} in Folge</b></p>
          : <p className="gedaempft">Noch {fehlt} XP bis Level {level + 1}</p>}
      </Gruppe>

      <Gruppe titel={retro ? 'Tagesauftrag' : undefined} className="tagesrunde">
        {n === 0 ? <p>Noch keine geprüften Fragen im Katalog.</p> : erledigt ? (
          <>
            <p className="gross">Heute erledigt</p>
            <p>{retro ? 'Nächster Auftrag: morgen' : 'Morgen wartet die nächste Tagesrunde.'}</p>
            <Knopf taste="F2" onClick={() => starte({ modus: 'extra', aufgaben: geplant })}>Extra-{retro ? 'Auftrag' : 'Runde'} starten</Knopf>
          </>
        ) : (
          <>
            {!retro && <p>Heute</p>}
            <p className="gross">{retro ? `Auftrag ${heute.slice(8)}${heute.slice(5, 7)}: ${n} Proben (Fragen)` : `Tagesrunde · ${n} Fragen`}</p>
            <p>{themen}</p>
            <Knopf taste="F2" onClick={() => starte({ modus: 'tag', aufgaben: geplant })}>{retro ? 'Auftrag starten' : 'Runde starten'}</Knopf>
          </>
        )}
      </Gruppe>

      <div className="kacheln">
        <button type="button" className="kachel" onClick={wiederholen} disabled={nFaellig === 0}>
          {!retro && <Symbol name="wiederholen" />}
          <b>{retro && '[F3] '}Wiederholen ({nFaellig})</b>
          {!retro && <span>{nFaellig === 0 ? 'Heute nichts fällig' : `${nFaellig} ${nFaellig === 1 ? 'Frage' : 'Fragen'} fällig`}</span>}
        </button>
        <button type="button" className="kachel premium" onClick={zumFall}>
          {!retro && <Symbol name={premium ? 'akte' : 'schloss'} />}
          <b>{retro ? `[F4] Fall d. Tages${premium ? '' : ' *'}` : 'Fall des Tages'}</b>
          {!retro && <span>{premium ? 'Fallmodus öffnen' : 'Premium'}</span>}
        </button>
      </div>
      {retro && !premium && <p className="fussnote">* Premium-Modul nicht lizenziert</p>}

      {faecher.length > 0 && (
        <section className="deine-faecher">
          <div className="zeile">
            <h2>{retro ? 'Fächerübersicht:' : 'Deine Fächer'}</h2>
            <button type="button" className="textknopf" onClick={() => gehe('faecher')}>Alle<span className="nur-vorlesen"> Fächer anzeigen</span></button>
          </div>
          <Fachliste faecher={faecher} />
        </section>
      )}
      <Anzeige />
    </Rahmen>
  );
}
