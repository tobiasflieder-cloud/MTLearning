import type { ReactNode } from 'react';

const FORMEN = {
  start: <path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" />,
  faecher: <path d="M4 5h16M4 12h16M4 19h10" />,
  labor: <path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 1.700 3h10.600a2 2 0 0 0 1.700-3l-5-9V3" />,
  profil: (<><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></>),
  flamme: <path d="M12 2c1 4 5 6 5 11a5 5 0 0 1-10 0c0-3 2-4 2-7 1.500 1 3 2.500 3 4" />,
  wiederholen: (<><path d="M3 12a9 9 0 1 0 3-6.700" /><path d="M3 4v5h5" /></>),
  schloss: (<><rect x="4" y="10" width="16" height="11" rx="2" /><path d="M8 10V7a4 4 0 0 1 8 0v3" /></>),
  akte: (<><path d="M6 3h8l4 4v14H6z" /><path d="M9 12h6M9 16h6" /></>),
  haken: <path d="M5 12l5 5 9-10" />,
  kreuz: <path d="M6 6l12 12M18 6L6 18" />,
  welle: <path d="M4 14c3-6 5-6 8-2s5 4 8-2" />,
  pfeil: <path d="M5 12h14M13 6l6 6-6 6" />,
  zurueck: <path d="M19 12H5M11 6l-6 6 6 6" />,
} satisfies Record<string, ReactNode>;

export type SymbolName = keyof typeof FORMEN;

export function Symbol({ name, groesse = 22, dicke = 2 }: { name: SymbolName; groesse?: number; dicke?: number }) {
  return (
    <svg
      className="symbol" width={groesse} height={groesse} viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth={dicke} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"
    >
      {FORMEN[name]}
    </svg>
  );
}
