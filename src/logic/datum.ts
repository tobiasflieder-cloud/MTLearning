/** Kalendertag in lokaler Zeit als "JJJJ-MM-TT". */
export type Tag = string;

export function tagVon(datum: Date): Tag {
  const zwei = (n: number) => String(n).padStart(2, '0');
  return `${datum.getFullYear()}-${zwei(datum.getMonth() + 1)}-${zwei(datum.getDate())}`;
}

// Gerechnet wird in UTC-Tagen, damit die Zeitumstellung keinen Tag verschluckt.
function tagesnummer(tag: Tag): number {
  const [j, m, t] = tag.split('-').map(Number);
  return Math.round(Date.UTC(j, m - 1, t) / 86_400_000);
}

export function tageZwischen(von: Tag, bis: Tag): number {
  return tagesnummer(bis) - tagesnummer(von);
}

export function plusTage(tag: Tag, tage: number): Tag {
  return new Date((tagesnummer(tag) + tage) * 86_400_000).toISOString().slice(0, 10);
}
