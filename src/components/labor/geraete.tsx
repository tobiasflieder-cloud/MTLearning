import type { ReactNode } from 'react';
import type { PlatzId } from '../../store/zustand';

/**
 * Grafiken der acht Labor-Plätze. Jede Komponente zeichnet um den Ursprung (0,0) = Mitte der Standfläche
 * nach oben (negative y-Werte) und bekommt nur die Stufe 1–5. Zum Ersetzen genügt es, hier eine Komponente
 * auszutauschen. Farben sind fest (keine CSS-Variablen), weil das Retro-Design die Grafik als Bild rastert.
 */
type Grafik = (p: { s: number }) => ReactNode;

const RAND = '#4A6283';
const DUNKEL = '#2F4562';
/** Gehäusefarbe und Akzent je Stufe: vergilbt → modern → Spitzenklasse */
const GEHAEUSE = ['#E4DAC0', '#F4F6F8', '#FFFFFF', '#DCE9FA', '#2B3E5C'];
const AKZENT = ['#9A8B66', '#4F8FCB', '#1D5FB8', '#6B4FC0', '#F0B429'];
const g = (s: number) => GEHAEUSE[s - 1];
const a = (s: number) => AKZENT[s - 1];

const Analyzer: Grafik = ({ s }) => {
  const b = 40 + s * 7;
  const h = 26 + s * 6;
  return (
    <g stroke={RAND} strokeWidth="1.500">
      <rect x={-b / 2} y={-h} width={b} height={h} rx="4" fill={g(s)} />
      <rect x={-b / 2 + 5} y={-h + 5} width={b * 0.45} height={h * 0.42} rx="2" fill={s === 1 ? '#5B6B4A' : a(s)} />
      {s === 1 ? <text x={-b / 2 + 8} y={-h + 15} fontSize="8" fontFamily="monospace" stroke="none" fill="#D6F0B0">12.0</text>
        : <path d={`M${-b / 2 + 8} ${-h + 5 + h * 0.3} l5 -5 5 3 6 -7 6 6`} fill="none" stroke={s === 5 ? DUNKEL : '#FFFFFF'} />}
      <circle cx={b / 2 - 8} cy={-h + 9} r="3" fill={s === 1 ? '#B4452F' : '#27A35F'} />
      {Array.from({ length: s * 2 }, (_, i) => (
        <rect key={i} x={-b / 2 + 6 + i * ((b - 14) / (s * 2))} y="-9" width="3.500" height="7" rx="1" fill={i % 2 ? '#C0392B' : '#7FB2E5'} strokeWidth=".6" />
      ))}
      {s >= 3 && <path d={`M${b / 2 - 22} ${-h + 5} v${h * 0.45} h14`} fill="none" strokeWidth="2.500" />}
      {s >= 4 && <rect x={-b / 2 + 6} y={-h - 8} width={b - 12} height="8" rx="2" fill={a(s)} opacity=".85" />}
      {s >= 5 && <><path d={`M0 ${-h - 8} v-9`} strokeWidth="2" /><circle cx="0" cy={-h - 19} r="3.500" fill="#27A35F" /></>}
    </g>
  );
};

const Zentrifuge: Grafik = ({ s }) => {
  if (s === 1) {
    return (
      <g stroke={RAND} strokeWidth="2" strokeLinecap="round">
        <rect x="-10" y="-5" width="20" height="5" rx="1" fill="#A9743F" />
        <path d="M0 -5 V-24 M-15 -24 H15 M0 -16 h9 v5" fill="none" />
        <rect x="-18" y="-25" width="6" height="13" rx="2" fill="#E8C5BD" /><rect x="12" y="-25" width="6" height="13" rx="2" fill="#E8C5BD" />
      </g>
    );
  }
  const b = 34 + s * 4;
  const h = 18 + s * 5;
  return (
    <g stroke={RAND} strokeWidth="1.500">
      <rect x={-b / 2} y={-h} width={b} height={h} rx="7" fill={g(s)} />
      <ellipse cx="0" cy={-h} rx={b * 0.4} ry={3 + s} fill={a(s)} />
      <ellipse cx="0" cy={-h} rx={b * 0.18} ry={1 + s * 0.4} fill={g(s)} />
      <rect x={-b / 2 + 6} y={-h + 11} width={b * 0.4} height="7" rx="1.500" fill={DUNKEL} />
      <circle cx={b / 2 - 9} cy={-h + 14} r="3" fill={a(s)} />
      {s >= 3 && <path d={`M0 ${-9} m-5 0 h10 M-3 ${-12.500} l6 7 M3 ${-12.500} l-6 7`} stroke="#4F8FCB" />}
      {s >= 4 && <path d={`M${-b / 2 + 4} -3 h${b - 8}`} stroke={a(s)} strokeWidth="3" />}
      {s >= 5 && <path d={`M${-b * 0.4} ${-h - 7} q${b * 0.4} -13 ${b * 0.8} 0`} fill="#BFE0F7" fillOpacity=".7" />}
    </g>
  );
};

const Mikroskop: Grafik = ({ s }) => {
  const k = 0.82 + s * 0.08;
  const f = s === 1 ? '#8B7F68' : s === 5 ? DUNKEL : s === 2 ? '#3F5878' : a(s);
  return (
    <g transform={`scale(${k})`} stroke={f} strokeLinecap="round" fill="none">
      <path d="M-15 -2 H15" strokeWidth="5" />
      <path d="M9 -3 C18 -14 15 -28 4 -34" strokeWidth="5" />
      <path d="M-10 -13 H9" strokeWidth="4" />
      <path d="M-1 -19 L5 -38" strokeWidth="7" />
      <path d="M6 -40 L9 -47" strokeWidth="4" />
      <rect x="-9" y="-16.500" width="9" height="1.500" fill="#E6A5B8" stroke="none" />
      {s >= 2 && <><circle cx="-5" cy="-7" r="2.500" fill="#FFE27A" stroke="none" /><path d="M-5 -9 V-12" stroke="#FFE27A" strokeWidth="2" /></>}
      {s >= 3 && <><path d="M5 -38 L17 -44" strokeWidth="4" /><rect x="3" y="-55" width="13" height="9" rx="2" fill="#26364D" stroke="none" /><circle cx="9.500" cy="-50.500" r="2.500" fill="#7FB2E5" stroke="none" /></>}
      {s >= 4 && <><path d="M16 -23 H20" strokeWidth="8" /><path d="M-5 -14 L-10 -4 H0 Z" fill="#4BE08A" stroke="none" opacity=".8" /></>}
      {s >= 5 && <><rect x="-35" y="-42" width="19" height="17" rx="2" fill="#0F2036" stroke="#F0B429" strokeWidth="2" /><circle cx="-28.500" cy="-35" r="3.500" fill="#E6A5B8" stroke="none" /><circle cx="-22" cy="-31" r="2.500" fill="#B79BE8" stroke="none" /><path d="M-25.500 -24 V-3 M-30 -2 H-21" stroke={DUNKEL} strokeWidth="3" /></>}
    </g>
  );
};

const Kuehlschrank: Grafik = ({ s }) => {
  if (s === 1) {
    return (
      <g stroke={RAND} strokeWidth="1.500">
        <rect x="-22" y="-28" width="44" height="28" rx="4" fill="#4F8FCB" /><rect x="-24" y="-36" width="48" height="10" rx="3" fill="#FFFFFF" />
        <path d="M-12 -36 q12 -13 24 0" fill="none" strokeWidth="3" /><path d="M-6 -14 h12 M-3 -19 l6 10 M3 -19 l-6 10" stroke="#FFFFFF" />
      </g>
    );
  }
  const h = 74 + s * 12;
  const b = 42 + s * 3;
  const glas = s >= 4;
  return (
    <g stroke={RAND} strokeWidth="1.500">
      <rect x={-b / 2} y={-h} width={b} height={h - 3} rx="5" fill={g(s)} />
      <path d={`M${-b / 2 + 5} -1.500 h8 M${b / 2 - 13} -1.500 h8`} strokeWidth="3" />
      {glas ? (
        <>
          <rect x={-b / 2 + 5} y={-h + 18} width={b - 10} height={h - 28} rx="2" fill="#CDE8FA" />
          {[0, 1, 2].map((r) => {
            const y = -h + 18 + (r + 1) * ((h - 28) / 3) - 3;
            return (
              <g key={r}>
                <path d={`M${-b / 2 + 5} ${y} h${b - 10}`} />
                {[0, 1, 2, 3].map((i) => <rect key={i} x={-b / 2 + 9 + i * 9} y={y - 11} width="5" height="11" rx="1" fill={['#C0392B', '#F0B429', '#27A35F', '#6B4FC0'][(i + r) % 4]} strokeWidth=".7" />)}
              </g>
            );
          })}
        </>
      ) : <path d={`M${-b / 2} ${-h * 0.62} h${b}`} />}
      <path d={`M${b / 2 - 7} ${-h * 0.56} v16`} strokeWidth="3" stroke={a(s)} />
      {s >= 3 && <><rect x={-b / 2 + 6} y={-h + 5} width="20" height="9" rx="1.500" fill={DUNKEL} /><text x={-b / 2 + 9} y={-h + 12} fontSize="7" fontFamily="monospace" stroke="none" fill="#7CF0A8">4°C</text></>}
      {s >= 5 && <><path d={`M${-b / 2 + 4} ${-h - 3} h${b - 8}`} stroke={a(s)} strokeWidth="4" /><circle cx={b / 2 - 8} cy={-h + 9} r="3.500" fill="#27A35F" /></>}
    </g>
  );
};

const Pipetten: Grafik = ({ s }) => {
  const anzahl = [1, 3, 4, 4, 5][s - 1];
  const breite = 8 + anzahl * 7;
  const farben = ['#F0B429', '#4F8FCB', '#C0392B', '#27A35F', '#6B4FC0'];
  return (
    <g stroke={RAND} strokeWidth="1.200">
      <rect x={-breite / 2} y="-4" width={breite} height="4" rx="1" fill={a(s)} />
      {s >= 2 && <><path d={`M${-breite / 2 + 2} -4 V-27 M${breite / 2 - 2} -4 V-27`} strokeWidth="2" /><rect x={-breite / 2} y="-29" width={breite} height="4" rx="1" fill={a(s)} /></>}
      {Array.from({ length: anzahl }, (_, i) => {
        const x = -breite / 2 + 7.500 + i * 7;
        return (
          <g key={i}>
            <path d={`M${x} -17 V-6`} strokeWidth="1.800" />
            <rect x={x - 2.300} y="-35" width="4.600" height="19" rx="2" fill={s >= 4 ? '#26364D' : '#FFFFFF'} />
            <rect x={x - 1.500} y="-39" width="3" height="4" rx="1" fill={farben[i]} />
            {s >= 4 && <rect x={x - 1.400} y="-32" width="2.800" height="5" fill="#7CF0A8" stroke="none" />}
          </g>
        );
      })}
      {s === 3 && <path d={`M${-breite / 2 - 2} -2 q${breite / 2 + 2} 7 ${breite + 4} 0`} fill="none" strokeWidth="2" />}
      {s >= 5 && <g><rect x={-breite / 2 + 2} y="-54" width={breite - 4} height="11" rx="2" fill={a(s)} />{[0, 1, 2, 3, 4, 5].map((i) => <path key={i} d={`M${-breite / 2 + 8 + i * 5.500} -43 v4`} />)}</g>}
    </g>
  );
};

/** Der Ursprung liegt auf der Arbeitsfläche; gezeichnet wird nach unten bis zum Boden (92 Einheiten). */
const Laborbank: Grafik = ({ s }) => {
  const platte = ['#B98750', '#E8EDF2', '#B9C6D3', '#F7FAFD', '#26364D'][s - 1];
  const bein = ['#8F6232', '#7E95B3', '#8797A8', '#7E95B3', '#1A2A41'][s - 1];
  return (
    <g stroke={RAND} strokeWidth="1.200">
      {s >= 5 && <path d="M-122 13 h244" stroke="#8FE3FF" strokeWidth="5" />}
      <rect x="-114" y="10" width="9" height="82" fill={bein} /><rect x="105" y="10" width="9" height="82" fill={bein} />
      {s === 1 && <path d="M-105 70 H105" stroke={bein} strokeWidth="5" />}
      {s === 2 && <path d="M-105 78 H105" stroke={bein} strokeWidth="4" />}
      {s >= 3 && <rect x="-105" y="60" width="210" height="6" fill={platte} />}
      {(s >= 4 ? [-100, -36, 34] : s === 3 ? [34] : []).map((x) => (
        <g key={x}>
          <rect x={x} y="14" width="62" height="74" rx="2" fill={s === 5 ? '#3B5275' : '#DCE9FA'} />
          <path d={`M${x} 38 h62 M${x} 62 h62`} /><path d={`M${x + 24} 26 h14 M${x + 24} 50 h14 M${x + 24} 74 h14`} stroke={a(s)} strokeWidth="3" />
        </g>
      ))}
      <rect x="-124" y="0" width="248" height={s >= 4 ? 12 : 10} rx="3" fill={platte} />
      {s === 1 && <path d="M-110 4 h60 M-30 6 h70 M60 4 h40" stroke="#8F6232" strokeWidth="1" />}
      {s === 3 && <path d="M-120 3 h240" stroke="#FFFFFF" strokeWidth="1.500" />}
    </g>
  );
};

const Kaffee: Grafik = ({ s }) => {
  const Tasse = ({ x }: { x: number }) => <g><rect x={x} y="-8" width="8" height="8" rx="1.500" fill="#FFFFFF" /><path d={`M${x + 8} -6 q4 2 0 4`} fill="none" /></g>;
  if (s === 1) {
    return (
      <g stroke={RAND} strokeWidth="1.500">
        <rect x="-16" y="-20" width="15" height="20" rx="2" fill="#7A4A2B" /><rect x="-17" y="-24" width="17" height="5" rx="1.500" fill="#C0392B" />
        <rect x="-13" y="-14" width="9" height="7" fill="#F5E6C8" strokeWidth=".7" /><Tasse x={4} />
      </g>
    );
  }
  const b = 26 + s * 4;
  const h = 32 + s * 4;
  const k = ['', '#3F4B5C', '#C0392B', '#C5CED8', '#26364D'][s - 1];
  return (
    <g stroke={RAND} strokeWidth="1.500">
      <rect x={-b / 2} y={-h} width={b} height={h} rx="4" fill={k} />
      <rect x={-b / 2 + 4} y={-h * 0.58} width={b - 8} height={h * 0.5} rx="2" fill={s === 4 ? '#6B7889' : '#141E2D'} />
      {s === 2 && <path d="M-7 -4 h14 l-2 -12 h-10 z" fill="#7A4A2B" stroke="#DDE6EF" />}
      {s >= 3 && <Tasse x={-5} />}
      {s === 3 && <circle cx="0" cy={-h + 9} r="4" fill="#FFFFFF" />}
      {s === 4 && <><path d={`M${-b / 2 + 6} ${-h * 0.58} h16 M${-b / 2 + 14} ${-h * 0.58} v5`} stroke="#141E2D" strokeWidth="3" /><circle cx={b / 2 - 9} cy={-h + 9} r="4.500" fill="#FFFFFF" /><path d={`M${b / 2 - 9} ${-h + 9} l2 -3`} stroke="#C0392B" /></>}
      {s === 5 && <><rect x="-10" y={-h + 5} width="20" height="11" rx="2" fill="#F0B429" /><path d={`M-13 ${-h} l3 -10 h20 l3 10`} fill="#BFE0F7" /><circle cx="-3" cy={-h - 3} r="2" fill="#7A4A2B" stroke="none" /><circle cx="3" cy={-h - 4} r="2" fill="#7A4A2B" stroke="none" /></>}
    </g>
  );
};

/** Hängt an der Wand; der Ursprung ist die Mitte der Unterkante. */
const Deko: Grafik = ({ s }) => (
  <g stroke={RAND} strokeWidth="1.500">
    {s === 1 && <><rect x="-20" y="-52" width="36" height="48" fill="#FFF7E8" /><path d="M-14 -44 h24 M-14 -38 h16" stroke="#B88A3A" /><circle cx="-2" cy="-20" r="9" fill="#E6A5B8" /><path d="M16 -52 l-8 0 8 8 z" fill="#E3D3B0" /></>}
    {s === 2 && <><rect x="-34" y="-52" width="68" height="48" rx="2" fill="#C99A63" stroke="#8F6232" strokeWidth="3" /><rect x="-26" y="-45" width="17" height="17" fill="#FFF3A3" /><rect x="-3" y="-42" width="21" height="14" fill="#FFFFFF" /><rect x="-18" y="-24" width="20" height="13" fill="#BFE0F7" /><rect x="9" y="-23" width="14" height="12" fill="#F6C6D0" /></>}
    {s === 3 && <>{([[-38, '#BFE0F7'], [-11, '#F6C6D0'], [16, '#CFEBD6']] as const).map(([x, f]) => <g key={x}><rect x={x} y="-50" width="23" height="40" fill="#26364D" /><rect x={x + 3} y="-47" width="17" height="34" fill={f} /></g>)}<path d="M-34 -22 l7 -14 7 12 M-4 -24 a5 5 0 1 0 9 -4 M20 -20 q8 -24 15 0" fill="none" strokeWidth="2" /></>}
    {s === 4 && <><rect x="-42" y="-14" width="84" height="5" fill="#A9743F" />{[-30, 0, 30].map((x, i) => <g key={x}><rect x={x - 8} y="-26" width="16" height="12" rx="2" fill={['#C0392B', '#F4F6F8', '#1D5FB8'][i]} /><path d={`M${x} -26 q-13 -8 -10 -24 q10 6 10 24 q0 -20 11 -26 q3 18 -11 26`} fill="#3C9D5D" stroke="#22663B" /></g>)}<path d="M36 -26 q12 10 5 24" fill="none" stroke="#3C9D5D" strokeWidth="3" /></>}
    {s === 5 && <><rect x="-45" y="-52" width="90" height="44" rx="8" fill="#14233A" stroke="#F0B429" strokeWidth="3" /><path d="M-33 -30 h13 l5 -13 8 25 6 -17 4 5 h30" fill="none" stroke="#FF7FB0" strokeWidth="3" strokeLinejoin="round" /><path d="M-30 -15 h60" stroke="#8FE3FF" strokeWidth="3" /></>}
  </g>
);

export const GRAFIKEN: Record<PlatzId, Grafik> = {
  analyzer: Analyzer, zentrifuge: Zentrifuge, mikroskop: Mikroskop, kuehlschrank: Kuehlschrank,
  pipetten: Pipetten, laborbank: Laborbank, kaffee: Kaffee, deko: Deko,
};
