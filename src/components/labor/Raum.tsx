import { useEffect, useRef } from 'react';
import { MAX_STUFE, type PlatzId } from '../../store/zustand';
import { useApp } from '../../kontext';
import { GRAFIKEN } from './geraete';
import { PLATZINFO, RAUM } from './plaetze';

/** Zeichenreihenfolge von hinten nach vorn */
const EBENEN: PlatzId[] = ['deko', 'kuehlschrank', 'laborbank', 'zentrifuge', 'analyzer', 'mikroskop', 'pipetten', 'kaffee'];
const PIXEL = 2; // Eine Rasterzelle im Retro-Design entspricht 2 Zeicheneinheiten.

export function Raum({ stufen, gewaehlt, onWahl }: { stufen: Record<PlatzId, number>; gewaehlt: PlatzId; onWahl: (p: PlatzId) => void }) {
  const { retro } = useApp();
  const svg = useRef<SVGSVGElement>(null);
  const leinwand = useRef<HTMLCanvasElement>(null);

  // Retro: dieselbe Grafik klein rastern und grob vergrößert anzeigen.
  useEffect(() => {
    if (!retro || !svg.current) return;
    let aktuell = true;
    const bild = new Image();
    bild.onload = () => {
      const c = leinwand.current?.getContext('2d');
      if (!aktuell || !c) return;
      c.clearRect(0, 0, c.canvas.width, c.canvas.height);
      c.drawImage(bild, 0, 0, c.canvas.width, c.canvas.height);
    };
    bild.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(new XMLSerializer().serializeToString(svg.current))}`;
    return () => {
      aktuell = false;
    };
  }, [retro, stufen]);

  const wand = retro ? '#5F8FB0' : '#DCE8F6';
  const boden = retro ? '#7A6A55' : '#C3D3E8';
  return (
    <div className="raum">
      <svg
        ref={svg} xmlns="http://www.w3.org/2000/svg" viewBox={`0 0 ${RAUM.breite} ${RAUM.hoehe}`}
        width={RAUM.breite} height={RAUM.hoehe} aria-hidden="true" className={retro ? 'raum-quelle' : ''}
      >
        <rect width={RAUM.breite} height="182" fill={wand} />
        <rect y="182" width={RAUM.breite} height="68" fill={boden} />
        <rect y="180" width={RAUM.breite} height="4" fill={retro ? '#4E4436' : '#A9BEDA'} />
        <rect x="14" y="16" width="50" height="46" rx="3" fill="#FFFFFF" stroke="#9FB4CF" strokeWidth="2" />
        <rect x="18" y="20" width="42" height="38" fill="#BFE0F7" /><path d="M39 20 v38 M18 39 h42" stroke="#9FB4CF" strokeWidth="2" />
        {EBENEN.map((p) => {
          const Grafik = GRAFIKEN[p];
          return <g key={p} transform={`translate(${PLATZINFO[p].x} ${PLATZINFO[p].y})`}><Grafik s={stufen[p]} /></g>;
        })}
      </svg>
      {retro && <canvas ref={leinwand} width={RAUM.breite / PIXEL} height={RAUM.hoehe / PIXEL} aria-hidden="true" />}
      {EBENEN.map((p) => {
        const [x, y, b, h] = PLATZINFO[p].flaeche;
        const prozent = (n: number, von: number) => `${(n / von) * 100}%`;
        return (
          <button
            type="button" key={p} className="raum-platz" aria-pressed={gewaehlt === p} onClick={() => onWahl(p)}
            aria-label={`${PLATZINFO[p].name}, Stufe ${stufen[p]} von ${MAX_STUFE}`}
            style={{ left: prozent(x, RAUM.breite), top: prozent(y, RAUM.hoehe), width: prozent(b, RAUM.breite), height: prozent(h, RAUM.hoehe) }}
          />
        );
      })}
    </div>
  );
}
