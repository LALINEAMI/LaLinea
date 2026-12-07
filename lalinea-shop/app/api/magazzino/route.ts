import { createHash } from "node:crypto";
import bcrypt from "bcryptjs";
import { NextRequest } from "next/server";
import { getSupabaseAdmin } from "../../../lib/supabaseAdmin";
import { authenticate, calculatePoints, GameError, SESSION_COOKIE } from "../../../lib/lalineaGameServer";
import { costiPremi } from "../../../lib/costiPremiVip";
import { disponibili, ErroreOrdine, preparaCarrello } from "../../../lib/magazzino";
import { orariConsegna } from "../../../lib/orariConsegna";
import { scontiStorici } from "../../../lib/scontiStorici";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const risposta = (dati: unknown, status = 200) =>
  Response.json(dati, { status, headers: { "Cache-Control": "private, no-store" } });

type Cliente = { nome: string; cognome: string; telefono: string; email: string; indirizzo: string };
function campo(v: unknown, max: number) {
  if (typeof v !== "string" || v.length > max || /[\u0000-\u001f]/u.test(v)) throw new ErroreOrdine("Controlla i dati di contatto.");
  return v.trim();
}

export async function GET() {
  try {
    const { data, error } = await getSupabaseAdmin().from("magazzino_venduti").select("prodotto,venduti");
    if (error) throw error;
    return risposta({ scorte: disponibili(data ?? []) });
  } catch {
    return risposta({ error: "Disponibilità momentaneamente non disponibile." }, 503);
  }
}

export async function POST(request: NextRequest) {
  try {
    if (request.headers.get("origin") !== new URL(request.url).origin) return risposta({ error: "Origine non valida." }, 403);
    if (!request.headers.get("content-type")?.startsWith("application/json")) return risposta({ error: "Formato non valido." }, 415);
    if (Number(request.headers.get("content-length")) > 100000) return risposta({ error: "Ordine troppo grande." }, 413);
    const raw = await request.text();
    if (Buffer.byteLength(raw) > 100000) return risposta({ error: "Ordine troppo grande." }, 413);
    let b;
    try { b = JSON.parse(raw); } catch { throw new ErroreOrdine("Ordine non leggibile."); }
    if (!b || typeof b !== "object" || typeof b.id !== "string" || !/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(b.id)) {
      throw new ErroreOrdine("Riferimento ordine mancante.");
    }
    if (typeof b.accesso !== "string" || b.accesso.length > 200 ||
        createHash("sha256").update(b.accesso).digest("hex") !== process.env.LL_ACCESSO_ORDINE) {
      throw new ErroreOrdine("Accedi al negozio per confermare l’ordine.", 403);
    }
    const cliente: Cliente = { nome: campo(b.cliente?.nome, 120), cognome: campo(b.cliente?.cognome, 120),
      telefono: campo(b.cliente?.telefono, 60), email: campo(b.cliente?.email, 254), indirizzo: campo(b.cliente?.indirizzo, 500) };
    if (!cliente.telefono || !(cliente.nome || cliente.cognome)) throw new ErroreOrdine("Inserisci nome e telefono per confermare.");
    const modalita = b.modalita;
    if (!["delivery","point","spedizione"].includes(modalita)) throw new ErroreOrdine("Seleziona la modalità dell’ordine.");
    const data = modalita === "delivery" ? campo(b.data,10) : "";
    const orario = modalita === "delivery" ? campo(b.orario,5) : "";
    if (modalita === "delivery" && (!/^\d{4}-\d{2}-\d{2}$/.test(data) || !orariConsegna.has(orario))) {
      throw new ErroreOrdine("Seleziona data e orario di consegna.");
    }
    const { righe, richieste, centesimi } = preparaCarrello(b.righe);
    if (!Number.isSafeInteger(b.atteso) || b.atteso < 0) throw new ErroreOrdine("Totale non valido.");
    const ordine = { cliente, modalita, data, orario, righe, centesimi, consegna: 1000, atteso: b.atteso };
    const codice = campo(b.codice ?? "", 100).toUpperCase();
    if (/^AVVENTO[1-7]$/.test(codice)) throw new ErroreOrdine("Usa il tuo buono personale dal calendario.");
    const firma = createHash("sha256").update(JSON.stringify([b.id, ordine, codice])).digest("hex");
    const db = getSupabaseAdmin();
    const premi = righe.filter(r => Object.hasOwn(costiPremi,r.id)).map(r => ({ id:r.id, quantita:r.quantita }));
    const { points: punti } = calculatePoints(premi);
    let tipo = codice ? "catalogo" : "nessuno";
    let vip: string | null = null;
    const valore = scontiStorici.get(codice);
    if (valore !== undefined) tipo = "storico";
    if (/^LLT(?:5|10)-[A-Z0-9]{4}-[A-Z0-9]{4}$/.test(codice)) tipo = "tetris";
    if (/^LL[MG]-[A-F0-9]{24}$/.test(codice)) {
      tipo = codice.startsWith("LLM-") ? "milanese" : "game";
      const account = await authenticate(request.cookies.get(SESSION_COOKIE)?.value);
      if (account.telefono !== cliente.telefono) throw new ErroreOrdine("Usa il numero VIP associato al buono.", 403);
      vip = String(account.id);
    } else if (punti > 0) {
      const pin = campo(b.pin ?? "", 100);
      const account = await db.from("vip_customers").select("id,pin_hash").eq("telefono", cliente.telefono).maybeSingle();
      if (account.error) throw account.error;
      if (!pin || !account.data || !await bcrypt.compare(pin, account.data.pin_hash)) throw new ErroreOrdine("Telefono o PIN VIP errato.", 401);
      vip = String(account.data.id);
    }
    const { data: ricevuta, error } = await db.rpc("ll_conferma_ordine_sito", {
      p_id: b.id, p_firma: firma, p_ordine: ordine, p_scorte: richieste, p_buono: { codice, tipo, punti, valore, vip },
    });
    if (error) {
      if (error.message.startsWith("LL:")) throw new ErroreOrdine(error.message.slice(3), 409);
      if (/LLG_|VOUCHER_|LOW_POINTS|AVV26/.test(error.message)) throw new ErroreOrdine("Verifica il buono e il saldo VIP.", 409);
      throw error;
    }
    if (ricevuta?.id !== b.id) throw Error();
    const euro = (n: number) => Number(n).toLocaleString("it-IT", { maximumFractionDigits: 2 }) + " €";
    const testo = ["NUOVO ORDINE LALINEA", "", "Riferimento sito: " + ricevuta.id, "Nome: " + cliente.nome, "Cognome: " + cliente.cognome,
      "Email: " + cliente.email, "Telefono: " + cliente.telefono, "Indirizzo: " + (cliente.indirizzo || "Non specificato"),
      "Modalità: " + modalita, ...(data ? ["Data: " + data, "Orario: " + orario] : []), "", "PRODOTTI:",
      ...righe.map(r => r.nome + " x" + r.quantita + " - " + euro(r.prezzo * r.quantita)),
      "", "Totale prodotti: " + euro(centesimi / 100), "Consegna: " + euro(ordine.consegna / 100),
      ...(codice ? ["Codice: " + codice, "Sconto: " + euro(ricevuta.sconto)] : []),
      ...(punti ? ["Punti VIP riscattati: " + punti] : []), ...(ricevuta.vip ? ["Riferimento ordine VIP: " + ricevuta.vip] : []),
      "TOTALE ORDINE: " + euro(ricevuta.totale)].join("\n");
    return risposta({ id: ricevuta.id, testo });
  } catch (e) {
    if (e instanceof ErroreOrdine || e instanceof GameError) return risposta({ error: e.message }, e.status);
    return risposta({ error: "Conferma da verificare. Riprova con lo stesso carrello per recuperare l’ordine." }, 503);
  }
}
