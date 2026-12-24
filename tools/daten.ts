/** Läuft vor dev und build: Bilder kopieren und, solange kein Katalog konvertiert wurde, die Beispieldaten. */
import { copyFileSync, cpSync, existsSync, mkdirSync, readFileSync } from 'node:fs';

mkdirSync('public/data', { recursive: true });
cpSync('data/bilder', 'public/bilder', { recursive: true });
copyFileSync('data/bildnachweise.json', 'public/data/bildnachweise.json');

const quelle = 'public/data/quelle.json';
const echteDaten = existsSync(quelle) && JSON.parse(readFileSync(quelle, 'utf8')).quelle === 'katalog';
if (echteDaten) {
  console.log('Daten: Fragenkatalog aus public/data');
} else {
  copyFileSync('data/fragen-beispiel.json', 'public/data/fragen.json');
  copyFileSync('data/faelle-beispiel.json', 'public/data/faelle.json');
  console.log('Daten: Beispieldaten');
}
