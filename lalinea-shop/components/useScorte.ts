"use client";

import { useSyncExternalStore } from "react";

type Scorte = Record<string, number | null>;
const vuote: Scorte = {};
let scorte = vuote;
let lettura: Promise<void> | undefined;
let timer: ReturnType<typeof setInterval> | undefined;
const ascoltatori = new Set<() => void>();

export function aggiornaScorte() {
  if (!lettura) lettura = fetch("/api/magazzino", { cache: "no-store" })
    .then(async risposta => {
      if (!risposta.ok) throw Error();
      const dati = await risposta.json();
      scorte = dati.scorte;
    })
    .catch(() => { scorte = vuote; })
    .finally(() => { lettura = undefined; ascoltatori.forEach(fn => fn()); });
  return lettura;
}

function alRitorno() { if (document.visibilityState === "visible") void aggiornaScorte(); }

function ascolta(fn: () => void) {
  ascoltatori.add(fn);
  if (ascoltatori.size === 1) {
    alRitorno();
    timer = setInterval(alRitorno, 15000);
    window.addEventListener("focus", alRitorno);
    document.addEventListener("visibilitychange", alRitorno);
  }
  return () => {
    ascoltatori.delete(fn);
    if (!ascoltatori.size) {
      clearInterval(timer);
      window.removeEventListener("focus", alRitorno);
      document.removeEventListener("visibilitychange", alRitorno);
    }
  };
}

export function useScorte() {
  return useSyncExternalStore(ascolta, () => scorte, () => vuote);
}
