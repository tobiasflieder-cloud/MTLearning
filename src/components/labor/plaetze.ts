import type { PlatzId } from '../../store/zustand';

export interface Platzinfo {
  name: string;
  kurz: string;
  /** Modellnamen der Stufen 1 bis 5 */
  modelle: [string, string, string, string, string];
  /** Standpunkt im Raum (Ursprung der Grafik) */
  x: number;
  y: number;
  /** Antippbare Fläche: x, y, Breite, Höhe */
  flaeche: [number, number, number, number];
}

export const RAUM = { breite: 350, hoehe: 250 };

export const PLATZINFO: Record<PlatzId, Platzinfo> = {
  analyzer: { name: 'Gerinnungsanalyzer', kurz: 'Analyzer', modelle: ['Kugelkoagulometer', 'Zweikanalgerät', 'Halbautomat', 'Vollautomat', 'Laborstraße'], x: 116, y: 138, flaeche: [74, 72, 84, 66] },
  zentrifuge: { name: 'Zentrifuge', kurz: 'Zentrifuge', modelle: ['Handzentrifuge', 'Tischgerät', 'Kühlzentrifuge', 'Universalzentrifuge', 'Hochleistungsgerät'], x: 42, y: 138, flaeche: [13, 84, 58, 54] },
  mikroskop: { name: 'Mikroskop', kurz: 'Mikroskop', modelle: ['Schulmodell', 'Labormikroskop mit LED', 'Trinokular mit Kamera', 'Fluoreszenzmikroskop', 'Digitales Scansystem'], x: 196, y: 138, flaeche: [160, 78, 60, 60] },
  kuehlschrank: { name: 'Kühlschrank', kurz: 'Kühlschrank', modelle: ['Kühlbox', 'Standard', 'Laborkühlschrank', 'Glastürmodell', 'Mit Temperaturwächter'], x: 310, y: 206, flaeche: [280, 66, 62, 140] },
  pipetten: { name: 'Pipetten-Station', kurz: 'Pipetten', modelle: ['Einzelpipette', 'Pipettenset', 'Pipettenkarussell', 'Elektronische Pipetten', 'Mehrkanal-Station'], x: 244, y: 138, flaeche: [223, 80, 46, 58] },
  laborbank: { name: 'Laborbank', kurz: 'Laborbank', modelle: ['Holztisch', 'Kunststoffplatte', 'Edelstahl', 'Mit Unterschränken', 'Mit Beleuchtung'], x: 138, y: 138, flaeche: [14, 139, 210, 94] },
  kaffee: { name: 'Kaffeemaschine', kurz: 'Kaffee', modelle: ['Löslicher Kaffee', 'Filter', 'Padmaschine', 'Siebträger', 'Vollautomat'], x: 252, y: 244, flaeche: [226, 176, 52, 70] },
  deko: { name: 'Wanddeko', kurz: 'Wanddeko', modelle: ['Poster', 'Pinnwand', 'Bilderrahmen', 'Pflanzenregal', 'Leuchtschild'], x: 128, y: 66, flaeche: [78, 8, 100, 62] },
};
