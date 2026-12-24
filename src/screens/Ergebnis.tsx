import { useEffect, useRef } from 'react';
import { Anzeige, Gruppe, Knopf } from '../components/Bausteine';
import { Rahmen } from '../components/Rahmen';
import { useApp, type Rundenstart } from '../kontext';
import { aktuellerStreak } from '../logic/streak';
import { levelFuerXp, levelText } from '../logic/xp';
import { freieUpgrades } from '../store/zustand';
import type { Rundenergebnis } from './Runde';

const TITEL = {
  tag: 'Tagesrunde geschafft', extra: 'Extra-Runde geschafft', wiederholen: 'Wiederholung geschafft',
  ueben: 'Übung geschafft', fall: 'Fall abgeschlossen',
};
const zahl = (n: number) => (Math.round(n * 10) / 10).toLocaleString('de-DE');
export const tage = (n: number) => `${n} ${n === 1 ? 'Tag' : 'Tage'}`;

export function Ergebnis({ runde, ergebnis, streakPlus }: { runde: Rundenstart; ergebnis: Rundenergebnis; streakPlus: boolean }) {
  const { z, heute, gehe, retro } = useApp();
  const level = levelFuerXp(z.xp);
  const aufgestiegen = level > levelFuerXp(ergebnis.xpVorher);
  const upgrades = freieUpgrades(z);
  const streak = aktuellerStreak(z.streak, heute);
  const fertig = useRef<HTMLButtonElement>(null);
  useEffect(() => fertig.current?.focus({ preventScroll: true }), []);
  return (
    <Rahmen
      fenster="Auftrag abgeschlossen" status={['Befund freigegeben', `XP +${ergebnis.xp}`]} onSchliessen={() => gehe('start')}
      fuss={<Knopf taste="Enter" ref={fertig} onClick={() => gehe('start')}>Fertig</Knopf>}
    >
      <h1 className="seitentitel">{retro ? 'Ergebnisbericht' : TITEL[runde.modus]}</h1>
      <Gruppe titel={retro ? TITEL[runde.modus] : undefined} className="ergebnis">
        <p className="ergebnis-zahl"><b>{zahl(ergebnis.punkte)}</b> von {ergebnis.gesamt}</p>
        <dl className="werte">
          <div><dt>Gewonnen</dt><dd>+{ergebnis.xp} XP</dd></div>
          {(runde.modus === 'tag' || runde.modus === 'extra') && (
            <div><dt>Streak</dt><dd>{tage(streak)}{streakPlus && ' (+1)'}</dd></div>
          )}
          <div><dt>Stand</dt><dd>{levelText(level)}</dd></div>
        </dl>
      </Gruppe>
      {aufgestiegen && (
        <Gruppe titel={retro ? 'Systemmeldung' : undefined} className="betont">
          <p><b>Level {level} erreicht{upgrades > 0 && ' – neues Labor-Upgrade verfügbar'}</b></p>
          {upgrades > 0 && <Knopf art="hell" taste="F6" onClick={() => gehe('labor')}>Zum Labor</Knopf>}
        </Gruppe>
      )}
      <Anzeige />
    </Rahmen>
  );
}
