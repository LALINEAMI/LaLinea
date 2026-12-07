type Riga = { id: string | number; quantita: number; prezzo: number };
type Ordine = {
  cliente: { nome: string; cognome: string; email: string; telefono: string; indirizzo: string };
  modalita: string; data: string; orario: string; codice: string; atteso: number; righe: Riga[];
};

type Tentativo = { firma: string; id: string };
const archivio = "lalinea-ordine-in-conferma-v1";
let ultimo: Tentativo | undefined;

export async function confermaDalSito(ordine: Ordine, pin: string, accesso: string) {
  const righe = ordine.righe.map(({ id, quantita, prezzo }) => ({ id: String(id), quantita, prezzo }))
    .sort((a,b) => a.id.localeCompare(b.id));
  const corpo = { ...ordine, righe };
  const hash = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(JSON.stringify(corpo)));
  const firma = Array.from(new Uint8Array(hash), b => b.toString(16).padStart(2, "0")).join("");
  if (!ultimo) {
    try { ultimo = JSON.parse(sessionStorage.getItem(archivio) || "null") || undefined; } catch { /* scheda privata */ }
  }
  if (ultimo?.firma !== firma) {
    ultimo = { firma, id: crypto.randomUUID() };
    try { sessionStorage.setItem(archivio, JSON.stringify(ultimo)); } catch { /* resta disponibile in memoria */ }
  }
  const id = ultimo.id;
  const response = await fetch("/api/magazzino", { method: "POST", headers: { "Content-Type": "application/json" },
    credentials: "same-origin", body: JSON.stringify({ ...corpo, id, pin, accesso }) });
  const result = await response.json().catch(() => null);
  if (!response.ok || result?.id !== id || typeof result?.testo !== "string") {
    throw new Error(result?.error || "Conferma da verificare. Riprova con lo stesso carrello.");
  }
  return { id, testo: result.testo as string };
}

export function chiudiTentativo() {
  ultimo = undefined;
  try { sessionStorage.removeItem(archivio); } catch { /* scheda privata */ }
}
