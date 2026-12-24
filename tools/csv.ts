/** CSV nach RFC 4180; Trennzeichen (, ; Tab) wird an der Kopfzeile erkannt. */
export function liesCsv(roh: string): string[][] {
  const text = roh.replace(/^\uFEFF/, '');
  const trenner = erkenneTrenner(text);
  const zeilen: string[][] = [];
  let zeile: string[] = [];
  let feld = '';
  let inAnfuehrung = false;
  for (let i = 0; i < text.length; i++) {
    const z = text[i];
    if (inAnfuehrung) {
      if (z !== '"') feld += z;
      else if (text[i + 1] === '"') {
        feld += '"';
        i++;
      } else inAnfuehrung = false;
    } else if (z === '"' && feld === '') inAnfuehrung = true;
    else if (z === trenner) {
      zeile.push(feld);
      feld = '';
    } else if (z === '\n' || z === '\r') {
      if (z === '\r' && text[i + 1] === '\n') i++;
      zeilen.push([...zeile, feld]);
      zeile = [];
      feld = '';
    } else feld += z;
  }
  if (feld !== '' || zeile.length > 0) zeilen.push([...zeile, feld]);
  return zeilen.filter((z) => z.some((f) => f.trim() !== ''));
}

function erkenneTrenner(text: string): string {
  const kopf = text.split(/\r?\n/, 1)[0].replace(/"[^"]*"/g, '');
  const anzahl = (t: string) => kopf.split(t).length;
  return [',', ';', '\t'].reduce((a, b) => (anzahl(b) > anzahl(a) ? b : a));
}

/** Zeilen als Objekte, Schlüssel sind die Spaltenköpfe. */
export function alsObjekte(zeilen: string[][], pflicht: string[], blatt: string): Record<string, string>[] {
  const kopf = (zeilen[0] ?? []).map((k) => k.trim());
  const fehlend = pflicht.filter((p) => !kopf.includes(p));
  if (fehlend.length) throw new Error(`Blatt „${blatt}“: Spalte fehlt: ${fehlend.join(', ')}`);
  return zeilen.slice(1).map((z) => Object.fromEntries(kopf.map((k, i) => [k, (z[i] ?? '').trim()])));
}
