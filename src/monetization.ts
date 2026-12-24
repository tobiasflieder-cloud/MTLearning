/**
 * Schnittstelle für Werbung und Käufe. In v1 nur ein Stub: AdMob und Google Play Billing
 * werden später hinter genau diesen Funktionen angeschlossen.
 */
let devModus = false;
let werbefreiSimuliert = false;

export function setzeDevModus(an: boolean): void {
  devModus = an;
  if (!an) werbefreiSimuliert = false;
}

/** Fallmodus freigeschaltet? In v1 nur im Dev-Modus. */
export function isPremium(): boolean {
  return devModus;
}

export function isAdFree(): boolean {
  return werbefreiSimuliert;
}

/** Vollbildwerbung nach einer Runde. Darf nie während einer Frage aufgerufen werden. */
export async function showInterstitialAd(): Promise<void> {
  // v1: keine Werbung
}

/** Liefert true, wenn der Kauf abgeschlossen wurde. Im Dev-Modus wird er nur simuliert. */
export async function purchaseAdFree(): Promise<boolean> {
  if (!devModus) return false;
  werbefreiSimuliert = !werbefreiSimuliert;
  return true;
}
