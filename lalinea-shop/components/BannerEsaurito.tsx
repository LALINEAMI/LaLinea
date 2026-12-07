"use client";

import { useScorte } from "./useScorte";

const stati = {
disponibile: {
    testo: "DISPONIBILE",
    colori: "border-green-400/80 bg-green-700/75",
  },
  ultime: {
    testo: "ULTIME DISPONIBILITÀ",
    colori: "border-orange-400/80 bg-orange-700/75",
  },
  restock: {
    testo: "RESTOCK IN CORSO",
    colori: "border-blue-400/80 bg-blue-700/75",
  },
  terminato: {
    testo: "PRODOTTO TERMINATO",
    colori: "border-red-400/80 bg-red-700/75",
  },
};

type Props = {
  stato?: keyof typeof stati;
  esaurito?: boolean;
  prodotto?: string;
  grammi?: number | null;
  pezzi?: number | null;
};

export default function BannerEsaurito({ stato, esaurito = false, prodotto, grammi, pezzi }: Props) {
  const scorte = useScorte();
  const rimasti = prodotto ? scorte[prodotto] : undefined;
  let attivo = stato ?? (esaurito ? "terminato" : undefined);
  if (rimasti === 0) attivo = "terminato";
  else if (typeof rimasti === "number" && (!attivo || attivo === "terminato" || attivo === "restock")) attivo = "disponibile";
  const carica = rimasti === undefined && (typeof grammi === "number" || typeof pezzi === "number");
  if (!attivo && typeof rimasti !== "number" && !carica) return null;
  return (
    <div className="mb-2 ml-auto w-fit text-right">
      {attivo && (
        <span className={`pointer-events-none inline-block rounded-md border px-2 py-1 text-[11px] font-extrabold leading-tight tracking-wide text-white ${stati[attivo].colori}`}>
          {stati[attivo].testo}
        </span>
      )}
      {typeof rimasti === "number" && (
        <p
          className="mt-1 text-sm font-bold tabular-nums text-yellow-300"
          style={{
            WebkitTextStroke: "2px #16a34a",
            paintOrder: "stroke fill",
            textShadow: "none",
          }}
        >
          Disponibilità: {rimasti.toLocaleString("it-IT", { maximumFractionDigits: 3 })} {pezzi !== undefined ? "pz" : "g"}
        </p>
      )}
      {carica && <p className="mt-1 text-xs text-zinc-400">Verifica disponibilità…</p>}
    </div>
  );
}
