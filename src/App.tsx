import { App as Geraet } from '@capacitor/app';
import { Capacitor, SystemBars, SystemBarsStyle } from '@capacitor/core';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ladeDaten, type Daten } from './data/laden';
import { AppKontext, type App as AppWert, type Rundenstart, type Seite } from './kontext';
import { baueKatalog } from './logic/aufgaben';
import { tagVon } from './logic/datum';
import { heuteErledigt } from './logic/streak';
import { isAdFree, purchaseAdFree, setzeDevModus, showInterstitialAd } from './monetization';
import { Ergebnis } from './screens/Ergebnis';
import { Faecher } from './screens/Faecher';
import { Faelle } from './screens/Faelle';
import { Infoseite } from './screens/Infoseite';
import { Labor } from './screens/Labor';
import { Profil } from './screens/Profil';
import { Runde, type Rundenergebnis } from './screens/Runde';
import { Start } from './screens/Start';
import { ladeZustand, speichereZustand } from './store/speicher';
import { setzeZurueck, verbessere, verbucheAntwort, verbucheTagesrunde, type Zustand } from './store/zustand';

const DEV_LINK = new URLSearchParams(location.search).get('dev') === '1';

type Ansicht =
  | { art: 'seite'; seite: Seite }
  | { art: 'runde'; runde: Rundenstart }
  | { art: 'ergebnis'; runde: Rundenstart; ergebnis: Rundenergebnis; streakPlus: boolean };

/** Kalendertag, der auch dann weiterspringt, wenn die App über Mitternacht offen bleibt. */
function useHeute(): string {
  const [heute, setHeute] = useState(() => tagVon(new Date()));
  useEffect(() => {
    const pruefe = () => setHeute(tagVon(new Date()));
    const takt = setInterval(pruefe, 30_000);
    document.addEventListener('visibilitychange', pruefe);
    return () => {
      clearInterval(takt);
      document.removeEventListener('visibilitychange', pruefe);
    };
  }, []);
  return heute;
}

export function App() {
  const [daten, setDaten] = useState<Daten | null>(null);
  const [geladen, setGeladen] = useState<Zustand | null>(null);
  const [fehler, setFehler] = useState(false);
  useEffect(() => {
    Promise.all([ladeDaten(), ladeZustand()])
      .then(([d, z]) => {
        setDaten(d);
        setGeladen(z);
      })
      .catch(() => setFehler(true));
  }, []);
  if (fehler) return <p className="ladefehler">Die Fragen konnten nicht geladen werden. Bitte starte die App neu.</p>;
  if (!daten || !geladen) return null;
  return <Geladen daten={daten} anfang={geladen} />;
}

function Geladen({ daten, anfang }: { daten: Daten; anfang: Zustand }) {
  const [z, setZ] = useState(anfang);
  const [ansicht, setAnsicht] = useState<Ansicht>({ art: 'seite', seite: 'start' });
  const [abbruchFrage, setAbbruchFrage] = useState(false);
  const [, neuZeichnen] = useState(0);
  const heute = useHeute();
  const dev = z.dev || DEV_LINK;
  const retro = z.theme === 'retro';
  setzeDevModus(dev);

  const katalog = useMemo(() => baueKatalog(daten.fragen, daten.faelle, dev), [daten, dev]);

  useEffect(() => {
    if (z !== anfang) void speichereZustand(z);
  }, [z, anfang]);

  useEffect(() => {
    document.documentElement.dataset.design = z.theme;
    if (Capacitor.isNativePlatform())
      void SystemBars.setStyle({ style: retro ? SystemBarsStyle.Dark : SystemBarsStyle.Light }).catch(() => {});
  }, [z.theme, retro]);

  const gehe = useCallback((seite: Seite) => {
    setAbbruchFrage(false);
    setAnsicht({ art: 'seite', seite });
    window.scrollTo(0, 0);
  }, []);

  // Zurück-Taste von Android
  const zurueck = useRef(() => {});
  zurueck.current = () => {
    if (ansicht.art === 'runde') setAbbruchFrage((an) => !an);
    else if (ansicht.art === 'seite' && ansicht.seite === 'start') void Geraet.exitApp();
    else if (ansicht.art === 'seite' && ['impressum', 'datenschutz', 'bildnachweise'].includes(ansicht.seite)) gehe('profil');
    else gehe('start');
  };
  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;
    const griff = Geraet.addListener('backButton', () => zurueck.current());
    return () => void griff.then((g) => g.remove());
  }, []);

  const app: AppWert = {
    z, katalog, heute, dev, retro,
    nachweise: daten.nachweise,
    werbefrei: isAdFree(),
    gehe,
    starte: (runde) => {
      setAbbruchFrage(false);
      setAnsicht({ art: 'runde', runde });
    },
    verbuche: (aufgabe, ergebnis) => setZ((alt) => verbucheAntwort(alt, aufgabe, ergebnis, tagVon(new Date()))),
    tagesrundeFertig: () => setZ((alt) => verbucheTagesrunde(alt, tagVon(new Date()))),
    verbessere: (platz) => setZ((alt) => verbessere(alt, platz)),
    setzeTheme: (theme) => setZ((alt) => ({ ...alt, theme })),
    schalteDev: () => setZ((alt) => ({ ...alt, dev: !alt.dev })),
    werbungEntfernen: async () => {
      const ok = await purchaseAdFree();
      neuZeichnen((n) => n + 1);
      return ok;
    },
    zuruecksetzen: () => setZ(setzeZurueck),
  };

  const rundeFertig = (runde: Rundenstart, ergebnis: Rundenergebnis) => {
    // Auch eine Extra-Runde, die erst nach Mitternacht endet, ist die erste des neuen Tages.
    const zaehlt = runde.modus === 'tag' || runde.modus === 'extra';
    const streakPlus = zaehlt && !heuteErledigt(z.streak, tagVon(new Date()));
    if (zaehlt) app.tagesrundeFertig();
    setAnsicht({ art: 'ergebnis', runde, ergebnis, streakPlus });
    window.scrollTo(0, 0);
    void showInterstitialAd();
  };

  return <AppKontext value={app}>{zeige()}</AppKontext>;

  function zeige() {
    if (ansicht.art === 'runde') {
      return (
        <Runde
          runde={ansicht.runde} onFertig={(e) => rundeFertig(ansicht.runde, e)} onAbbruch={() => gehe('start')}
          abbruchFrage={abbruchFrage} setAbbruchFrage={setAbbruchFrage}
        />
      );
    }
    if (ansicht.art === 'ergebnis') return <Ergebnis {...ansicht} />;
    switch (ansicht.seite) {
      case 'start': return <Start />;
      case 'faecher': return <Faecher />;
      case 'labor': return <Labor />;
      case 'profil': return <Profil />;
      case 'faelle': return <Faelle />;
      default: return <Infoseite seite={ansicht.seite} />;
    }
  }
}
