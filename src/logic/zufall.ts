export type Zufall = () => number;

/** Fisher-Yates, verändert die Eingabe nicht. */
export function mische<T>(liste: readonly T[], zufall: Zufall = Math.random): T[] {
  const kopie = [...liste];
  for (let i = kopie.length - 1; i > 0; i--) {
    const j = Math.floor(zufall() * (i + 1));
    [kopie[i], kopie[j]] = [kopie[j], kopie[i]];
  }
  return kopie;
}
