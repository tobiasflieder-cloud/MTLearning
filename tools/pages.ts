/** Kopiert die gebaute App nach docs/, von wo GitHub Pages sie ausliefert. */
import { cpSync, rmSync, writeFileSync } from 'node:fs';

rmSync('docs', { recursive: true, force: true });
cpSync('dist', 'docs', { recursive: true });
writeFileSync('docs/.nojekyll', '');
console.log('docs/ aktualisiert');
