import type { NextConfig } from "next";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { createHash } from "node:crypto";

// Legge le stesse quantità scritte nelle schede anche per il checkout sul server.
function scorteDeiBanner() {
  const scorte: Record<string, number | null> = {};
  for (const file of ["app/page.tsx", "app/components/FruityCheese.tsx"]) {
    const source = readFileSync(join(process.cwd(), file), "utf8");
    for (const [tag] of source.matchAll(/<BannerEsaurito\b[^>]*\/>/g)) {
      const codice = /\bprodotto="([a-z0-9-]+)"/.exec(tag)?.[1];
      if (!codice) continue;
      const valore = /\b(grammi|pezzi)\s*=\s*\{\s*(null|\d+(?:\.\d{1,3})?)\s*\}/.exec(tag);
      if (!valore || Object.hasOwn(scorte, codice)) throw new Error("Controlla il banner di " + codice);
      const n = valore[2] === "null" ? null : Number(valore[2]);
      if (n !== null && (n > 1_000_000_000 || (valore[1] === "pezzi" && !Number.isInteger(n)))) {
        throw new Error("Quantità iniziale non valida per " + codice);
      }
      scorte[codice] = n;
    }
  }
  return scorte;
}

// Il checkout usa la password già inserita nella schermata di accesso del negozio.
const home = readFileSync(join(process.cwd(), "app/page.tsx"), "utf8");
const accesso = /if \(password === ("(?:[^"\\]|\\.)*")\)/.exec(home);
if (!accesso) throw new Error("Impossibile leggere la configurazione di accesso del negozio.");

const nextConfig: NextConfig = {
  env: {
    LL_SCORTE_BANNER: JSON.stringify(scorteDeiBanner()),
    LL_ACCESSO_ORDINE: createHash("sha256").update(JSON.parse(accesso[1])).digest("hex"),
  },
};

export default nextConfig;
