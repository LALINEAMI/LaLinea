#!/usr/bin/env bash
# LaLinea · Cherry Pie di Bufalo Plein
# Installa la scheda nella vetrina e registra i formati per il checkout.
set -euo pipefail

cartella_script=$(cd -- "$(dirname -- "$0")" && pwd)
if ! radice=$(git -C "$cartella_script" rev-parse --show-toplevel 2>/dev/null); then
  radice=$(git rev-parse --show-toplevel 2>/dev/null) || {
    echo "Metti Scheda-Cherry-Pie.sh nella cartella lalinea-shop e apri il suo terminale."
    exit 1
  }
fi
cd -- "$radice"
base=""
opzioni=()
if [[ -f lalinea-shop/app/page.tsx ]]; then
  base="lalinea-shop/"
  opzioni+=(--directory=lalinea-shop)
fi
pagina="${base}app/page.tsx"
catalogo="${base}lib/catalogoMagazzino.ts"
magazzino="${base}lib/magazzino.ts"
[[ -f "$pagina" && -f "$catalogo" && -f "$magazzino" ]] || { echo "Apri il terminale del progetto LaLinea."; exit 1; }

file=()
codice="cherry-pie-bufalo-plein"
nuovi="${base}lib/prodottiNuovi.ts"
ha_scheda_condivisa() { [[ -f "$nuovi" ]] && grep -Fq "$codice" "$nuovi"; }
if ! grep -Fq 'id="cherry-pie-bufalo-plein"' "$pagina" && ! { ha_scheda_condivisa && grep -Fq 'prodottiNuovi.filter' "$pagina"; }; then
  file+=(--include="$pagina")
fi
if ! grep -Fq 'const codiceCherryPie = "cherry-pie-bufalo-plein"' "$magazzino"; then
  if ! grep -Fq "$codice" "$catalogo" && ! { ha_scheda_condivisa && grep -Fq 'catalogoNuovi' "$catalogo"; }; then
    file+=(--include="$catalogo")
  fi
  if ! grep -Fq 'id === "261208010"' "$magazzino" && ! { grep -Fq 'formatiCherryPie' "$catalogo" && grep -Fq 'f.prezzo()' "$magazzino"; } && ! { ha_scheda_condivisa && grep -Fq 'prezzoNuovo(' "$magazzino"; }; then
    file+=(--include="$magazzino")
  fi
fi
verifica_media() {
  local cartella="${base}public/products/premium-filtred"
  local nome
  local mancanti=()
  for nome in buf1.mp4 buf{2..7}.jpg; do
    if [[ ! -s "$cartella/$nome" ]]; then
      mancanti+=("$nome")
    fi
  done

  if (( ${#mancanti[@]} )); then
    printf 'Media da aggiungere in %s: %s\n' "$cartella" "${mancanti[*]}"
  else
    echo "Trovati buf1.mp4 e tutte e sei le foto."
  fi
}

if (( ${#file[@]} == 0 )); then
  echo "Cherry Pie è già presente nella scheda e nel checkout."
  verifica_media
  exit 0
fi

git apply --recount "${opzioni[@]}" "${file[@]}" - <<'PATCH'
diff --git a/app/page.tsx b/app/page.tsx
--- a/app/page.tsx
+++ b/app/page.tsx
@@ -3793,2 +3793,107 @@
 </div>
+{/* PREMIUM FILTRED — CHERRY PIE BY BUFALO PLEIN */}
+{(() => {
+  const idBase = 261_208_000;
+  const finePromo = Date.parse("2026-12-14T00:00:00+01:00");
+  const prezzo10g = Date.now() < finePromo ? 65 : 75;
+
+  return (
+    <>
+      {categoriaAttiva === "Premium Filtred" && (
+        <div
+          id="cherry-pie-bufalo-plein"
+          className="mt-10 scroll-mt-24 rounded-3xl border border-yellow-300/70 bg-black/85 p-4 shadow-[0_0_28px_rgba(250,204,21,0.16)] sm:p-5"
+        >
+          <p className="text-sm font-bold uppercase tracking-[0.3em] text-yellow-400">Premium Filtred · Selezione semi CBD</p>
+          <h3 className="mt-2 text-3xl font-black uppercase text-white">🍒🥧 Cherry Pie 🇺🇸</h3>
+          <p className="mt-1 font-bold text-yellow-300">By Bufalo Plein</p>
+          <BannerEsaurito prodotto="cherry-pie-bufalo-plein" grammi={5000} stato="disponibile" />
+
+          <div className="mt-6 space-y-3">
+            <InfoRiga etichetta="🕸️ Setacci">160 / 120 / 90 µm · Bolle 100% Glassy</InfoRiga>
+            <InfoRiga etichetta="🧬 Genetica">Granddaddy Purple × Durban Poison</InfoRiga>
+            <InfoRiga etichetta="🧑‍🌾 Proprietario">Pieguy / Cookie Fam (Bay Area)</InfoRiga>
+            <InfoRiga etichetta="🍽️ Gusto">Torta dolce alla ciliegia e frutti di bosco, con note acidule, terrose e un finale speziato.</InfoRiga>
+            <InfoRiga etichetta="🛌 Bilanciamento">Ibrido a dominanza Indica (80% Indica / 20% Sativa).</InfoRiga>
+            <InfoRiga etichetta="🫠 Effetti riportati">Euforia rapida, buonumore e chiarezza mentale, seguiti da un profondo rilassamento corporeo calmante e piacevole.</InfoRiga>
+            <InfoRiga etichetta="🧃 Terpeni dominanti">Mircene, Beta-Cariofillene e Limonene, con note di Pinene.</InfoRiga>
+          </div>
+
+          {/* VIDEO + FOTO */}
+          <div className="mt-6 grid items-start gap-4 md:grid-cols-2">
+            <video src="/products/premium-filtred/buf1.mp4" poster="/products/premium-filtred/buf2.jpg"
+              aria-label="Video di Cherry Pie di Bufalo Plein" autoPlay muted loop playsInline controls preload="metadata"
+              className="aspect-video w-full rounded-2xl border border-yellow-300/40 bg-black object-contain" />
+            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
+              {[2, 3, 4, 5, 6, 7].map(n => (
+                <img key={n} src={`/products/premium-filtred/buf${n}.jpg`}
+                  alt={`Cherry Pie di Bufalo Plein, foto ${n - 1} di 6`} loading="lazy" decoding="async"
+                  className="aspect-square w-full rounded-xl border border-yellow-300/35 object-cover" />
+              ))}
+            </div>
+          </div>
+
+          {/* QUANTITÀ */}
+          <p className="mb-3 mt-6 font-bold uppercase text-white">Seleziona quantità</p>
+          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
+            {[
+              { grammi: 5, prezzo: 35 },
+              { grammi: 10, prezzo: prezzo10g },
+              { grammi: 25, prezzo: 170 },
+              { grammi: 50, prezzo: 250 },
+              { grammi: 100, prezzo: 380 },
+            ].map(({ grammi, prezzo }) => {
+              const id = idBase + grammi;
+              return (
+                <button key={id} type="button"
+                  aria-label={`Aggiungi Cherry Pie ${grammi} g al carrello per ${prezzo} €`}
+                  onClick={() => {
+                    if (grammi === 10 && prezzo === 65 && Date.now() >= finePromo) {
+                      window.alert("La promo è terminata. Il formato da 10 g ora costa 75 €.");
+                      return;
+                    }
+                    setCarrello(righe => {
+                      if (righe.some(r => r.id === id)) {
+                        return righe.map(r => r.id === id ? { ...r, prezzo, quantita: r.quantita + 1 } : r);
+                      }
+                      return [...righe, { id, nome: `Cherry Pie · Bufalo Plein · ${grammi} g`, prezzo, quantita: 1 }];
+                    });
+                  }}
+                  className="rounded-xl border border-yellow-300 bg-zinc-950 px-3 py-4 text-center hover:border-green-400">
+                  <span className="block text-xl font-black text-white">{grammi} g</span>
+                  <span className="lalinea-price-neon mt-2 block text-xl font-black">{prezzo} €</span>
+                  {grammi === 10 && prezzo === 65 && (
+                    <span className="mt-1 block text-xs font-bold text-yellow-300"><del>75 €</del> · Promo fino a domenica 13/12</span>
+                  )}
+                  <span className="mt-2 block text-xs font-black uppercase text-white">Aggiungi al carrello</span>
+                </button>
+              );
+            })}
+          </div>
+        </div>
+      )}
+
+      {/* Alla scadenza aggiorna anche i 10 g già presenti nel carrello. */}
+      <span hidden ref={nodo => {
+        if (!nodo) return;
+        const nelCarrello = carrello.some(riga => riga.id === idBase + 10 && riga.prezzo === 65);
+        if (!nelCarrello && (categoriaAttiva !== "Premium Filtred" || prezzo10g === 75)) return;
+
+        function aggiorna() {
+          if (Date.now() < finePromo) return;
+          setCarrello(righe => righe.map(riga =>
+            riga.id === idBase + 10 && riga.prezzo === 65 ? { ...riga, prezzo: 75 } : riga
+          ));
+        }
+
+        const timer = window.setTimeout(aggiorna, Math.max(0, finePromo - Date.now()));
+        document.addEventListener("visibilitychange", aggiorna);
+        return () => {
+          window.clearTimeout(timer);
+          document.removeEventListener("visibilitychange", aggiorna);
+        };
+      }} />
+    </>
+  );
+})()}
 {/* PREMIUM FILTRED — NERDS CANDY 120u PREMIUM */}
diff --git a/lib/catalogoMagazzino.ts b/lib/catalogoMagazzino.ts
--- a/lib/catalogoMagazzino.ts
+++ b/lib/catalogoMagazzino.ts
@@ -5,2 +5,14 @@
 export const catalogo: Prodotto[] = [
+  {
+    codice: "cherry-pie-bufalo-plein",
+    nome: "Cherry Pie · Bufalo Plein",
+    unita: "g",
+    formati: [
+      ["261208005",   5,  35, "Cherry Pie · Bufalo Plein · 5 g"],
+      ["261208010",  10,  75, "Cherry Pie · Bufalo Plein · 10 g"],
+      ["261208025",  25, 170, "Cherry Pie · Bufalo Plein · 25 g"],
+      ["261208050",  50, 250, "Cherry Pie · Bufalo Plein · 50 g"],
+      ["261208100", 100, 380, "Cherry Pie · Bufalo Plein · 100 g"],
+    ],
+  },
   {
diff --git a/lib/magazzino.ts b/lib/magazzino.ts
--- a/lib/magazzino.ts
+++ b/lib/magazzino.ts
@@ -49,3 +49,5 @@
     const id = String(riga?.id);
-    const f = formati.get(id);
+    const formato = formati.get(id);
+    const inPromo = id === "261208010" && Date.now() < Date.parse("2026-12-14T00:00:00+01:00");
+    const f = formato && inPromo ? { ...formato, prezzo: 65 } : formato;
     const quantita = riga?.quantita;
PATCH
echo "Cherry Pie pronta in Premium Filtred."
verifica_media
