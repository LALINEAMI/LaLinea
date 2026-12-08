import { catalogo } from "./catalogoMagazzino";

export class ErroreOrdine extends Error {
  constructor(message: string, readonly status = 400) { super(message); }
}

const formati = new Map(catalogo.flatMap(prodotto => prodotto.formati.map(
  ([id, misura, prezzo, nome]) => [id, { prodotto, misura, prezzo, nome }] as const
)));

const contenutiPack: Record<string, Record<string, number>> = {
  "silver-pack": { "orange-punch-frozen": 3.5, "tropicana-cookies": 3.5, "rosin-h-homemade-37u": 1, "portachiavi-in-resina": 1 },
  "gold-pack": { "lamponi-120u": 10, "gorilla-glue-2-calispain": 10, "sour-diesel-x-forbidden-fruit": 5, "cover-lalinea-ultraresistente": 1 },
  "be-a-hero-pack": { "gorilla-glue-2-calispain": 10, "blueberry-premium-73u": 10, "lemon-cherry-gelato-premium": 10,
    "snowheads-90u": 10, "sour-diesel-x-forbidden-fruit": 3.5, "rosin-h-homemade-37u": 3, "calze-lalinea": 1 },
};

export function scorteIniziali(): Record<string, number | null> {
  const valori = JSON.parse(process.env.LL_SCORTE_BANNER || "null");
  if (!valori || !Object.hasOwn(valori, "zkittlez-the-original-z")) throw Error("Configurazione del magazzino mancante");
  return valori;
}

export function disponibili(venduti: { prodotto: string; venduti: number }[]) {
  const scorte = scorteIniziali();
  for (const riga of venduti) {
    const base = scorte[riga.prodotto];
    if (typeof base === "number") scorte[riga.prodotto] = Math.max(0, base - Number(riga.venduti));
  }
  for (const [pack, ingredienti] of Object.entries(contenutiPack)) {
    const limiti = Object.entries(ingredienti).flatMap(([codice, peso]) => {
      const n = scorte[codice];
      return typeof n === "number" ? [Math.floor(n / peso)] : [];
    });
    const limitePack = scorte[pack];
    if (typeof limitePack === "number") limiti.push(limitePack);
    if (limiti.length) scorte[pack] = Math.min(...limiti);
  }
  return scorte;
}

export function preparaCarrello(input: unknown) {
  if (!Array.isArray(input) || !input.length || input.length > formati.size) throw new ErroreOrdine("Controlla il carrello.");
  const scorte = scorteIniziali();
  const consumi = new Map<string, number>();
  const confezioni = new Map<string, number>();
  const visti = new Set<string>();
  const righe = input.map(riga => {
    const id = String(riga?.id);
    const formato = formati.get(id);
    const inPromo = id === "261208010" && Date.now() < Date.parse("2026-12-14T00:00:00+01:00");
    const f = formato && inPromo ? { ...formato, prezzo: 65 } : formato;
    const quantita = riga?.quantita;
    if (!f || visti.has(id) || !Number.isSafeInteger(quantita) || quantita <= 0 || quantita > 10000) {
      throw new ErroreOrdine("Formato o quantità non disponibili. Aggiorna il carrello.");
    }
    if (f.prezzo !== riga.prezzo) throw new ErroreOrdine("Il prezzo di " + f.nome + " è cambiato. Aggiorna il carrello.", 409);
    visti.add(id);
    const codice = f.prodotto.codice;
    const misure = { [codice]: f.misura, ...contenutiPack[codice] };
    for (const [prodotto, unita] of Object.entries(misure)) {
      if (typeof scorte[prodotto] === "number") consumi.set(prodotto, (consumi.get(prodotto) || 0) + unita * quantita);
    }
    if (codice === "cookies-liquid-live-diamonds-dual-tank" || codice === "whole-melt-sugar-spritz") {
      const pezzi = quantita * f.misura / (f.prodotto.unita === "g" ? 2 : 1);
      confezioni.set(codice, (confezioni.get(codice) || 0) + pezzi);
      if (confezioni.get(codice)! > 10) throw new ErroreOrdine("Il limite per " + f.prodotto.nome + " è di 10 confezioni.");
    }
    return { id, nome: f.nome, prezzo: f.prezzo, quantita };
  }).sort((a,b) => a.id.localeCompare(b.id));
  const richieste = Array.from(consumi, ([prodotto, quantita]) => ({
    prodotto, quantita, base: scorte[prodotto], nome: catalogo.find(p => p.codice === prodotto)!.nome,
  }));
  const centesimi = righe.reduce((n, r) => n + Math.round(r.prezzo * 100) * r.quantita, 0);
  if (!Number.isSafeInteger(centesimi) || centesimi > 2_000_000_000) throw new ErroreOrdine("Totale dell’ordine troppo alto.");
  return { righe, richieste, centesimi };
}
