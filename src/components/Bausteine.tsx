import { useEffect, useRef, type ButtonHTMLAttributes, type ReactNode, type Ref } from 'react';
import { useApp, useTaste } from '../kontext';

interface KnopfProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  art?: 'haupt' | 'neben' | 'hell';
  /** Funktionstaste, nur im Retro-Design sichtbar und aktiv. */
  taste?: string;
  ref?: Ref<HTMLButtonElement>;
}

export function Knopf({ art = 'haupt', taste, children, className = '', onClick, disabled, ...rest }: KnopfProps) {
  const { retro } = useApp();
  useTaste(taste, disabled ? undefined : (onClick as (() => void) | undefined));
  return (
    <button type="button" className={`knopf knopf-${art} ${className}`} onClick={onClick} disabled={disabled} {...rest}>
      {retro && taste && <span aria-hidden="true">[{taste}]</span>}
      {children}
    </button>
  );
}

/** Karte im modernen, Gruppenrahmen im Retro-Design. */
export function Gruppe({ titel, children, className = '' }: { titel?: string; children: ReactNode; className?: string }) {
  return (
    <section className={`gruppe ${titel ? 'mit-titel' : ''} ${className}`}>
      {titel && <h2>{titel}</h2>}
      <div className="gruppe-inhalt">{children}</div>
    </section>
  );
}

export function Balken({ anteil, text }: { anteil: number; text: string }) {
  const prozent = Math.round(Math.min(1, Math.max(0, anteil)) * 100);
  return (
    <div className="balken" role="progressbar" aria-label={text} aria-valuenow={prozent} aria-valuemin={0} aria-valuemax={100}>
      <div style={{ width: `${prozent}%` }} />
    </div>
  );
}

export function Entwurf({ status }: { status: string }) {
  return status === 'geprüft' ? null : <span className="entwurf">{status}</span>;
}

/** Platzhalter für die spätere Bannerwerbung. */
export function Anzeige() {
  const { werbefrei } = useApp();
  return werbefrei ? null : <aside className="anzeige" aria-label="Platzhalter für Werbung">Anzeige</aside>;
}

export function Dialog(props: { titel: string; text: string; ja: string; nein: string; onJa: () => void; onNein: () => void }) {
  const nein = useRef<HTMLButtonElement>(null);
  const { onNein } = props;
  useEffect(() => {
    const vorher = document.activeElement as HTMLElement | null;
    nein.current?.focus();
    return () => vorher?.focus?.();
  }, []);
  return (
    <div className="dialog-grund" onClick={onNein}>
      <div
        className="dialog" role="dialog" aria-modal="true" aria-labelledby="dialog-titel"
        onClick={(e) => e.stopPropagation()}
        onKeyDown={(e) => {
          if (e.key === 'Escape') onNein();
          if (e.key === 'Tab') {
            const knoepfe = [...e.currentTarget.querySelectorAll('button')];
            const i = knoepfe.indexOf(document.activeElement as HTMLButtonElement);
            knoepfe[(i + (e.shiftKey ? -1 : 1) + knoepfe.length) % knoepfe.length].focus();
            e.preventDefault();
          }
        }}
      >
        <h2 id="dialog-titel">{props.titel}</h2>
        <p>{props.text}</p>
        <div className="knopfreihe">
          <Knopf art="neben" ref={nein} onClick={onNein}>{props.nein}</Knopf>
          <Knopf onClick={props.onJa}>{props.ja}</Knopf>
        </div>
      </div>
    </div>
  );
}
