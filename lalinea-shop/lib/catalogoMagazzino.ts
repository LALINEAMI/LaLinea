// Importi in euro. Quantità per confezione in grammi o pezzi.
type Prodotto = { codice: string; nome: string; unita: "g" | "pz" | "digitale";
  formati: [id: string, quantita: number, prezzo: number, descrizione: string][] };

export const catalogo: Prodotto[] = [
  {
    codice: "cherry-pie-bufalo-plein",
    nome: "Cherry Pie · Bufalo Plein",
    unita: "g",
    formati: [
      ["261208005",   5,  35, "Cherry Pie · Bufalo Plein · 5 g"],
      ["261208010",  10,  75, "Cherry Pie · Bufalo Plein · 10 g"],
      ["261208025",  25, 170, "Cherry Pie · Bufalo Plein · 25 g"],
      ["261208050",  50, 250, "Cherry Pie · Bufalo Plein · 50 g"],
      ["261208100", 100, 380, "Cherry Pie · Bufalo Plein · 100 g"],
    ],
  },
  {
    codice: "nerds-candy-120u", nome: "🍬🍇🍓 NERDS CANDY 120u Premium (NERDZ) 🇺🇸", unita: "g",
    formati: [
      ["1204120005", 5, 40, "NERDS CANDY 120u Premium 5 g"],
      ["1204120010", 10, 75, "NERDS CANDY 120u Premium 10 g"],
      ["1204120025", 25, 190, "NERDS CANDY 120u Premium 25 g"],
      ["1204120050", 50, 280, "NERDS CANDY 120u Premium 50 g"],
      ["1204120100", 100, 475, "NERDS CANDY 120u Premium 100 g"],
      ["1204120500", 500, 2000, "NERDS CANDY 120u Premium 500 g"],
      ["1204121000", 1000, 3600, "NERDS CANDY 120u Premium 1 kg"],
      ["1204125000", 5000, 14500, "NERDS CANDY 120u Premium 5 kg"],
    ],
  },
  {
    codice: "hubba-bubba-kush-120u", nome: "🍬🍇🍉 HUBBA BUBBA KUSH 🇺🇸", unita: "g",
    formati: [
      ["261130005", 5, 45, "Hubba Bubba Kush 120u 5G"],
      ["261130010", 10, 75, "Hubba Bubba Kush 120u 10G"],
      ["261130025", 25, 170, "Hubba Bubba Kush 120u 25G"],
      ["261130050", 50, 290, "Hubba Bubba Kush 120u 50G"],
      ["261130100", 100, 450, "Hubba Bubba Kush 120u 100G"],
      ["261130500", 500, 2000, "Hubba Bubba Kush 120u 500G"],
      ["261131000", 1000, 3400, "Hubba Bubba Kush 120u 1K"],
    ],
  },
  {
    codice: "swedish-fish-pancake-73u", nome: "🍊🍣🥞 SWEDISH FISH PANCAKE 🇸🇪", unita: "g",
    formati: [
      ["730005", 5, 35, "Swedish Fish Pancake 73U 5G"],
      ["730010", 10, 65, "Swedish Fish Pancake 73U 10G"],
      ["730025", 25, 150, "Swedish Fish Pancake 73U 25G"],
      ["730050", 50, 220, "Swedish Fish Pancake 73U 50G"],
      ["730100", 100, 400, "Swedish Fish Pancake 73U 100G"],
      ["730500", 500, 1900, "Swedish Fish Pancake 73U 500G"],
      ["731000", 1000, 2900, "Swedish Fish Pancake 73U 1K"],
    ],
  },
  {
    codice: "gorilla-skittlez", nome: "Gorilla Skittlez", unita: "g",
    formati: [
      ["gorilla-skittlez-5g", 5, 35, "Gorilla Skittlez 5g"],
      ["gorilla-skittlez-10g", 10, 70, "Gorilla Skittlez 10g"],
      ["gorilla-skittlez-25g", 25, 165, "Gorilla Skittlez 25g"],
      ["gorilla-skittlez-50g", 50, 280, "Gorilla Skittlez 50g"],
      ["gorilla-skittlez-100g", 100, 530, "Gorilla Skittlez 100g"],
      ["gorilla-skittlez-500g", 500, 1700, "Gorilla Skittlez 500g"],
      ["gorilla-skittlez-1kg", 1000, 3000, "Gorilla Skittlez 1kg"],
    ],
  },
  {
    codice: "runtz-master-alien-cookies", nome: "🍭🍪 RUNTZ X MASTER ALIEN COOKIES 🍪🍭", unita: "g",
    formati: [
      ["runtz-master-alien-cookies-5G", 5, 30, "RUNTZ X MASTER ALIEN COOKIES 5G"],
      ["runtz-master-alien-cookies-10G", 10, 50, "RUNTZ X MASTER ALIEN COOKIES 10G"],
      ["runtz-master-alien-cookies-25G", 25, 110, "RUNTZ X MASTER ALIEN COOKIES 25G"],
      ["runtz-master-alien-cookies-50G", 50, 170, "RUNTZ X MASTER ALIEN COOKIES 50G"],
      ["runtz-master-alien-cookies-100G", 100, 270, "RUNTZ X MASTER ALIEN COOKIES 100G"],
    ],
  },
  {
    codice: "lamponi-120u", nome: "LAMPONI 120U", unita: "g",
    formati: [
      ["maradona-5g", 5, 30, "Maradona 5g"],
      ["maradona-10g", 10, 55, "Maradona 10g"],
      ["maradona-25g", 25, 150, "Maradona 25g"],
      ["maradona-50g", 50, 240, "Maradona 50g"],
      ["maradona-100g", 100, 350, "Maradona 100g"],
    ],
  },
  {
    codice: "voltus-z", nome: "VOLTUS Z", unita: "g",
    formati: [
      ["voltus-z-5G", 5, 35, "Voltus Z 5G"],
      ["voltus-z-10G", 10, 65, "Voltus Z 10G"],
      ["voltus-z-25G", 25, 150, "Voltus Z 25G"],
      ["voltus-z-50G", 50, 220, "Voltus Z 50G"],
      ["voltus-z-100G", 100, 400, "Voltus Z 100G"],
      ["voltus-z-500G", 500, 1900, "Voltus Z 500G"],
      ["voltus-z-1K", 1000, 2900, "Voltus Z 1K"],
    ],
  },
  {
    codice: "fruity-cheese", nome: "🧀FRUITY CHEESE🧀", unita: "g",
    formati: [
      ["fruity-cheese-5G-40", 5, 40, "🧀FRUITY CHEESE🧀 5G"],
      ["fruity-cheese-10G-90", 10, 90, "🧀FRUITY CHEESE🧀 10G"],
      ["fruity-cheese-25G-200", 25, 200, "🧀FRUITY CHEESE🧀 25G"],
      ["fruity-cheese-50G-300", 50, 300, "🧀FRUITY CHEESE🧀 50G"],
      ["fruity-cheese-100G-440", 100, 440, "🧀FRUITY CHEESE🧀 100G"],
      ["fruity-cheese-500G-1600", 500, 1600, "🧀FRUITY CHEESE🧀 500G"],
    ],
  },
  {
    codice: "lemon-cherry-gelato-premium", nome: "LEMON CHERRY GELATO", unita: "g",
    formati: [
      ["lemon-cherry-5g", 5, 40, "Lemon Cherry Gelato By Magic Mountain Farmers 5g"],
      ["lemon-cherry-10g", 10, 70, "Lemon Cherry Gelato By Magic Mountain Farmers 10g"],
      ["lemon-cherry-25g", 25, 160, "Lemon Cherry Gelato By Magic Mountain Farmers 25g"],
      ["lemon-cherry-50g", 50, 270, "Lemon Cherry Gelato By Magic Mountain Farmers 50g"],
      ["lemon-cherry-100g", 100, 430, "Lemon Cherry Gelato By Magic Mountain Farmers 100g"],
      ["lemon-cherry-250g", 250, 900, "Lemon Cherry Gelato By Magic Mountain Farmers 250g"],
      ["lemon-cherry-500g", 500, 1500, "Lemon Cherry Gelato By Magic Mountain Farmers 500g"],
    ],
  },
  {
    codice: "blueberry-premium-73u", nome: "BLUEBERRY PREMIUM 73ü", unita: "g",
    formati: [
      ["blueberry-premium-73u-5g", 5, 45, "BlueBerry Premium 73ü 5g"],
      ["blueberry-premium-73u-7g", 7, 60, "BlueBerry Premium 73ü 7g"],
      ["blueberry-premium-73u-25g", 25, 170, "BlueBerry Premium 73ü 25g"],
      ["blueberry-premium-73u-50g", 50, 250, "BlueBerry Premium 73ü 50g"],
    ],
  },
  {
    codice: "snowheads-90u", nome: "SNOWHEADS 90u", unita: "g",
    formati: [
      ["snowheads-90u-5g", 5, 40, "SNOWHEADS 90u 5g"],
      ["snowheads-90u-10g", 10, 70, "SNOWHEADS 90u 10g"],
      ["snowheads-90u-25g", 25, 160, "SNOWHEADS 90u 25g"],
      ["snowheads-90u-50g", 50, 270, "SNOWHEADS 90u 50g"],
      ["snowheads-90u-100g", 100, 430, "SNOWHEADS 90u 100g"],
      ["snowheads-90u-250g", 250, 900, "SNOWHEADS 90u 250g"],
      ["snowheads-90u-500g", 500, 1500, "SNOWHEADS 90u 500g"],
    ],
  },
  {
    codice: "pink-lemon-120u-premium", nome: "PINK LEMON 120U PREMIUM", unita: "g",
    formati: [
      ["pink-lemon-10G", 10, 60, "PINK LEMON 120U PREMIUM 10G"],
      ["pink-lemon-25G", 25, 130, "PINK LEMON 120U PREMIUM 25G"],
      ["pink-lemon-50G", 50, 215, "PINK LEMON 120U PREMIUM 50G"],
      ["pink-lemon-100G", 100, 400, "PINK LEMON 120U PREMIUM 100G"],
      ["pink-lemon-250G", 250, 760, "PINK LEMON 120U PREMIUM 250G"],
    ],
  },
  {
    codice: "bruce-banner-ff-premium", nome: "Bruce Banner F.F in dischi Premium", unita: "g",
    formati: [
      ["bruce-banner-ff-premium-5G", 5, 50, "BRUCE BANNER F.F IN DISCHI PREMIUM 5G"],
      ["bruce-banner-ff-premium-10G", 10, 90, "BRUCE BANNER F.F IN DISCHI PREMIUM 10G"],
      ["bruce-banner-ff-premium-25G", 25, 200, "BRUCE BANNER F.F IN DISCHI PREMIUM 25G"],
      ["bruce-banner-ff-premium-50G", 50, 380, "BRUCE BANNER F.F IN DISCHI PREMIUM 50G"],
      ["bruce-banner-ff-premium-100G", 100, 600, "BRUCE BANNER F.F IN DISCHI PREMIUM 100G"],
      ["bruce-banner-ff-premium-500G", 500, 2500, "BRUCE BANNER F.F IN DISCHI PREMIUM 500G"],
      ["bruce-banner-ff-premium-1K", 1000, 3500, "BRUCE BANNER F.F IN DISCHI PREMIUM 1K"],
      ["bruce-banner-ff-premium-5K", 5000, 15000, "BRUCE BANNER F.F IN DISCHI PREMIUM 5K"],
    ],
  },
  {
    codice: "gmo", nome: "G.M.O", unita: "g",
    formati: [
      ["gmo-15", 15, 100, "G.M.O 15"],
      ["gmo-5", 5, 40, "G.M.O 5"],
      ["gmo-10", 10, 80, "G.M.O 10"],
      ["gmo-25", 25, 200, "G.M.O 25"],
      ["gmo-50", 50, 275, "G.M.O 50"],
      ["gmo-100", 100, 550, "G.M.O 100"],
      ["gmo-500", 500, 2000, "G.M.O 500"],
    ],
  },
  {
    codice: "tuna-og-static", nome: "TUNA OG STATIC", unita: "g",
    formati: [
      ["tuna-og-static-5g", 5, 50, "TUNA OG STATIC 5g"],
      ["tuna-og-static-10g", 10, 80, "TUNA OG STATIC 10g"],
      ["tuna-og-static-25g", 25, 170, "TUNA OG STATIC 25g"],
      ["tuna-og-static-50g", 50, 330, "TUNA OG STATIC 50g"],
      ["tuna-og-static-100g", 100, 550, "TUNA OG STATIC 100g"],
    ],
  },
  {
    codice: "alien-og-plasma-x1", nome: "ALIEN OG PLASMA X1", unita: "g",
    formati: [
      ["alien-og-plasma-x1-5G", 5, 50, "ALIEN OG PLASMA X1 5G"],
      ["alien-og-plasma-x1-10G", 10, 90, "ALIEN OG PLASMA X1 10G"],
      ["alien-og-plasma-x1-25G", 25, 220, "ALIEN OG PLASMA X1 25G"],
      ["alien-og-plasma-x1-50G", 50, 350, "ALIEN OG PLASMA X1 50G"],
      ["alien-og-plasma-x1-100G", 100, 600, "ALIEN OG PLASMA X1 100G"],
      ["alien-og-plasma-x1-500G", 500, 2500, "ALIEN OG PLASMA X1 500G"],
      ["alien-og-plasma-x1-1K", 1000, 4000, "ALIEN OG PLASMA X1 1K"],
      ["alien-og-plasma-x1-5K", 5000, 18500, "ALIEN OG PLASMA X1 5K"],
    ],
  },
  {
    codice: "cookies-x-runtz", nome: "COOKIES X RUNTZ 2.0", unita: "g",
    formati: [
      ["cookies-runtz-2-5G", 5, 40, "COOKIES X RUNTZ 2.0 PREMIUM STATIC 120ü 5G"],
      ["cookies-runtz-2-10G", 10, 70, "COOKIES X RUNTZ 2.0 PREMIUM STATIC 120ü 10G"],
      ["cookies-runtz-2-17G PROMO LANCIO", 17, 100, "COOKIES X RUNTZ 2.0 PREMIUM STATIC 120ü 17G PROMO LANCIO"],
      ["cookies-runtz-2-25G", 25, 180, "COOKIES X RUNTZ 2.0 PREMIUM STATIC 120ü 25G"],
      ["cookies-runtz-2-50G", 50, 250, "COOKIES X RUNTZ 2.0 PREMIUM STATIC 120ü 50G"],
      ["cookies-runtz-2-100G", 100, 450, "COOKIES X RUNTZ 2.0 PREMIUM STATIC 120ü 100G"],
      ["cookies-runtz-2-250G", 250, 990, "COOKIES X RUNTZ 2.0 PREMIUM STATIC 120ü 250G"],
      ["cookies-runtz-2-500G", 500, 1990, "COOKIES X RUNTZ 2.0 PREMIUM STATIC 120ü 500G"],
      ["cookies-runtz-2-1K", 1000, 3300, "COOKIES X RUNTZ 2.0 PREMIUM STATIC 120ü 1K"],
      ["cookies-runtz-2-2K", 2000, 5600, "COOKIES X RUNTZ 2.0 PREMIUM STATIC 120ü 2K"],
      ["cookies-runtz-2-5K", 5000, 11750, "COOKIES X RUNTZ 2.0 PREMIUM STATIC 120ü 5K"],
      ["cookies-runtz-2-10K", 10000, 23000, "COOKIES X RUNTZ 2.0 PREMIUM STATIC 120ü 10K"],
    ],
  },
  {
    codice: "orange-punch-frozen", nome: "ORANGE PUNCH FROZEN", unita: "g",
    formati: [
      ["orange-5g", 5, 50, "Orange Punch Frozen 5g"],
      ["orange-10g", 10, 80, "Orange Punch Frozen 10g"],
      ["orange-25g", 25, 170, "Orange Punch Frozen 25g"],
      ["orange-50g", 50, 330, "Orange Punch Frozen 50g"],
    ],
  },
  {
    codice: "sour-diesel-x-forbidden-fruit", nome: "SOUR DIESEL X FORBIDDEN FRUIT", unita: "g",
    formati: [
      ["sour-diesel-5g", 5, 50, "Sour Diesel X Forbidden Fruit 5g"],
      ["sour-diesel-10g", 10, 80, "Sour Diesel X Forbidden Fruit 10g"],
      ["sour-diesel-25g", 25, 170, "Sour Diesel X Forbidden Fruit 25g"],
      ["sour-diesel-50g", 50, 330, "Sour Diesel X Forbidden Fruit 50g"],
    ],
  },
  {
    codice: "lemon-static-premium", nome: "LEMON STATIC PREMIUM", unita: "g",
    formati: [
      ["lemon-static-5g", 5, 50, "Lemon Static Premium 5g"],
      ["lemon-static-10g", 10, 80, "Lemon Static Premium 10g"],
      ["lemon-static-25g", 25, 170, "Lemon Static Premium 25g"],
      ["lemon-static-50g", 50, 330, "Lemon Static Premium 50g"],
      ["lemon-static-100g", 100, 550, "Lemon Static Premium 100g"],
    ],
  },
  {
    codice: "cookies-liquid-live-diamonds-dual-tank", nome: "Cookies Liquid Live Diamonds Dual Tank", unita: "g",
    formati: [
      ["cookies-liquid-live-diamonds-dual-tank-1pz", 2, 120, "Cookies Liquid Live Diamonds Dual Tank 2 g - Blueberry Banana + Ridgeline Lantz - 1 confezione"],
      ["cookies-liquid-live-diamonds-dual-tank-3pz", 6, 290, "Cookies Liquid Live Diamonds Dual Tank 2 g - Blueberry Banana + Ridgeline Lantz - 3 confezioni"],
      ["cookies-liquid-live-diamonds-dual-tank-5pz", 10, 320, "Cookies Liquid Live Diamonds Dual Tank 2 g - Blueberry Banana + Ridgeline Lantz - 5 confezioni"],
      ["cookies-liquid-live-diamonds-dual-tank-10pz", 20, 650, "Cookies Liquid Live Diamonds Dual Tank 2 g - Blueberry Banana + Ridgeline Lantz - 10 confezioni"],
    ],
  },
  {
    codice: "gorilla-fondue", nome: "🦧 Gorilla Fondue 🧀", unita: "g",
    formati: [
      ["gorilla-fondue-1g", 1, 30, "Gorilla Fondue 1g"],
      ["gorilla-fondue-2g", 2, 45, "Gorilla Fondue 2g"],
      ["gorilla-fondue-5g", 5, 100, "Gorilla Fondue 5g"],
      ["gorilla-fondue-10g", 10, 180, "Gorilla Fondue 10g"],
    ],
  },
  {
    codice: "whole-melt-sugar-spritz", nome: "WHOLE MELT", unita: "pz",
    formati: [
      ["whole-melt-sugar-spritz-1pz", 1, 120, "WHOLE MELT Sugar Spritz x Melted Strawberry Banana - 1 confezione"],
      ["whole-melt-sugar-spritz-3pz", 3, 290, "WHOLE MELT Sugar Spritz x Melted Strawberry Banana - 3 confezioni"],
      ["whole-melt-sugar-spritz-5pz", 5, 320, "WHOLE MELT Sugar Spritz x Melted Strawberry Banana - 5 confezioni"],
      ["whole-melt-sugar-spritz-10pz", 10, 650, "WHOLE MELT Sugar Spritz x Melted Strawberry Banana - 10 confezioni"],
    ],
  },
  {
    codice: "honey-banana-x-acai-mint", nome: "HONEY BANANA x ACAI MINT", unita: "g",
    formati: [
      ["honey-banana-acai-mint-dual-1-pen-dual", 2, 110, "HONEY BANANA x ACAI MINT 2G DIAMOND + LIVE - 1 PEN DUAL"],
      ["honey-banana-acai-mint-dual-2-pen-dual", 4, 190, "HONEY BANANA x ACAI MINT 2G DIAMOND + LIVE - 2 PEN DUAL"],
      ["honey-banana-acai-mint-dual-3-pen-dual", 6, 270, "HONEY BANANA x ACAI MINT 2G DIAMOND + LIVE - 3 PEN DUAL"],
      ["honey-banana-acai-mint-dual-5-pen-dual", 10, 400, "HONEY BANANA x ACAI MINT 2G DIAMOND + LIVE - 5 PEN DUAL"],
    ],
  },
  {
    codice: "whole-melt-dual-chamber", nome: "WHOLE MELT DUAL CHAMBER", unita: "g",
    formati: [
      ["whole-melt-dual-key-lime-cake-zazaya-1-pen-dual", 2, 110, "WHOLE MELT DUAL CHAMBER - KEY LIME CAKE x ZAZAYA - 1 PEN DUAL"],
      ["whole-melt-dual-key-lime-cake-zazaya-2-pen-dual", 4, 190, "WHOLE MELT DUAL CHAMBER - KEY LIME CAKE x ZAZAYA - 2 PEN DUAL"],
      ["whole-melt-dual-key-lime-cake-zazaya-3-pen-dual", 6, 270, "WHOLE MELT DUAL CHAMBER - KEY LIME CAKE x ZAZAYA - 3 PEN DUAL"],
      ["whole-melt-dual-key-lime-cake-zazaya-5-pen-dual", 10, 400, "WHOLE MELT DUAL CHAMBER - KEY LIME CAKE x ZAZAYA - 5 PEN DUAL"],
    ],
  },
  {
    codice: "rosin-h-homemade-37u", nome: "ROSIN H HOMEMADE 37u", unita: "g",
    formati: [
      ["rosin-2.5G", 2.5, 60, "ROSIN H HOMEMADE 37u 2.5G"],
      ["rosin-5G", 5, 100, "ROSIN H HOMEMADE 37u 5G"],
      ["rosin-10G", 10, 200, "ROSIN H HOMEMADE 37u 10G"],
      ["rosin-25G", 25, 375, "ROSIN H HOMEMADE 37u 25G"],
      ["rosin-50G", 50, 450, "ROSIN H HOMEMADE 37u 50G"],
    ],
  },
  {
    codice: "live-ros-eth-tropicana-cookies-45u", nome: "LIVE ROS ETH TROPICANA COOKIES 45u", unita: "g",
    formati: [
      ["live-ros-eth-tropicana-cookies-45u-1G", 1, 22, "LIVE ROS ETH TROPICANA COOKIES 45u 1G"],
      ["live-ros-eth-tropicana-cookies-45u-3G", 3, 60, "LIVE ROS ETH TROPICANA COOKIES 45u 3G"],
      ["live-ros-eth-tropicana-cookies-45u-5G", 5, 90, "LIVE ROS ETH TROPICANA COOKIES 45u 5G"],
      ["live-ros-eth-tropicana-cookies-45u-10G", 10, 160, "LIVE ROS ETH TROPICANA COOKIES 45u 10G"],
    ],
  },
  {
    codice: "zkittlez-the-original-z", nome: "🍬🌈🍋 ZKITTLEZ (THE ORIGINAL Z) 🇺🇸", unita: "g",
    formati: [
      ["90470035", 3.5, 40, "Zkittlez (The Original Z) · 3,5 g"],
      ["90470050", 5, 55, "Zkittlez (The Original Z) · 5 g"],
      ["90470100", 10, 90, "Zkittlez (The Original Z) · 10 g"],
      ["90470250", 25, 230, "Zkittlez (The Original Z) · 25 g"],
      ["90470500", 50, 325, "Zkittlez (The Original Z) · 50 g"],
      ["90471000", 100, 600, "Zkittlez (The Original Z) · 100 g"],
      ["90475000", 500, 2500, "Zkittlez (The Original Z) · 500 g"],
      ["90480000", 1000, 4600, "Zkittlez (The Original Z) · 1 kg"],
    ],
  },
  {
    codice: "durban-poison", nome: "🌿 Durban Poison 🇿🇦", unita: "g",
    formati: [
      ["45720005", 5, 40, "Durban Poison · 5 g"],
      ["45720010", 10, 75, "Durban Poison · 10 g"],
      ["45720025", 25, 165, "Durban Poison · 25 g"],
      ["45720050", 50, 300, "Durban Poison · 50 g"],
      ["45720100", 100, 410, "Durban Poison · 100 g"],
      ["45720500", 500, 1900, "Durban Poison · 500 g"],
      ["45721000", 1000, 3000, "Durban Poison · 1 kg"],
    ],
  },
  {
    codice: "spaliexotics-tropsanto", nome: "🍊 TROPSANTO 🍄", unita: "g",
    formati: [
      ["7650005", 5, 40, "SPALIEXOTICS - TROPSANTO 5G"],
      ["7650010", 10, 80, "SPALIEXOTICS - TROPSANTO 10G"],
      ["7650015", 15, 130, "SPALIEXOTICS - TROPSANTO 15G"],
      ["7650025", 25, 210, "SPALIEXOTICS - TROPSANTO 25G"],
      ["7650050", 50, 360, "SPALIEXOTICS - TROPSANTO 50G"],
      ["7650100", 100, 440, "SPALIEXOTICS - TROPSANTO 100G"],
      ["7650500", 500, 2000, "SPALIEXOTICS - TROPSANTO 500G"],
      ["7651000", 1000, 3600, "SPALIEXOTICS - TROPSANTO 1KG"],
    ],
  },
  {
    codice: "cali-ita-jack-herer", nome: "🌲🍋 JACK HERER 🍋🌲", unita: "g",
    formati: [
      ["cali-ita-jack-herer-5G", 5, 40, "CALI ITA - JACK HERER 5G"],
      ["cali-ita-jack-herer-10G", 10, 75, "CALI ITA - JACK HERER 10G"],
      ["cali-ita-jack-herer-25G", 25, 165, "CALI ITA - JACK HERER 25G"],
      ["cali-ita-jack-herer-50G", 50, 300, "CALI ITA - JACK HERER 50G"],
      ["cali-ita-jack-herer-100G", 100, 410, "CALI ITA - JACK HERER 100G"],
      ["cali-ita-jack-herer-500G", 500, 1900, "CALI ITA - JACK HERER 500G"],
      ["cali-ita-jack-herer-1KG", 1000, 3000, "CALI ITA - JACK HERER 1KG"],
    ],
  },
  {
    codice: "pineapple-donut", nome: "🍍🍩PINEAPPLE DONUT 🍩🍍", unita: "g",
    formati: [
      ["pineapple-donut-3.5G", 3.5, 35, "CALISPAIN TOP SHELF - PINEAPPLE DONUT 3.5G"],
      ["pineapple-donut-5G", 5, 45, "CALISPAIN TOP SHELF - PINEAPPLE DONUT 5G"],
      ["pineapple-donut-10G", 10, 85, "CALISPAIN TOP SHELF - PINEAPPLE DONUT 10G"],
      ["pineapple-donut-25G", 25, 200, "CALISPAIN TOP SHELF - PINEAPPLE DONUT 25G"],
      ["pineapple-donut-50G", 50, 375, "CALISPAIN TOP SHELF - PINEAPPLE DONUT 50G"],
      ["pineapple-donut-100G", 100, 550, "CALISPAIN TOP SHELF - PINEAPPLE DONUT 100G"],
      ["pineapple-donut-250G", 250, 1250, "CALISPAIN TOP SHELF - PINEAPPLE DONUT 250G"],
      ["pineapple-donut-500G", 500, 2200, "CALISPAIN TOP SHELF - PINEAPPLE DONUT 500G"],
      ["pineapple-donut-1KG", 1000, 3800, "CALISPAIN TOP SHELF - PINEAPPLE DONUT 1KG"],
    ],
  },
  {
    codice: "lemon-cherry-gelato", nome: "LEMON CHERRY GELATO 2.0", unita: "g",
    formati: [
      ["lemon-cherry-gelato-2-5G", 5, 45, "Lemon Cherry Gelato 2.0 5G"],
      ["lemon-cherry-gelato-2-10G", 10, 80, "Lemon Cherry Gelato 2.0 10G"],
      ["lemon-cherry-gelato-2-25G", 25, 180, "Lemon Cherry Gelato 2.0 25G"],
      ["lemon-cherry-gelato-2-50G", 50, 350, "Lemon Cherry Gelato 2.0 50G"],
      ["lemon-cherry-gelato-2-100G", 100, 550, "Lemon Cherry Gelato 2.0 100G"],
      ["lemon-cherry-gelato-2-500G", 500, 2000, "Lemon Cherry Gelato 2.0 500G"],
      ["lemon-cherry-gelato-2-1K", 1000, 3500, "Lemon Cherry Gelato 2.0 1K"],
    ],
  },
  {
    codice: "gorilla-glue-2-calispain", nome: "#GORILLA GLUE 2 CALISPAIN", unita: "g",
    formati: [
      ["gorilla-5g", 5, 40, "#Gorilla Glue 2 CaliSpain 5g"],
      ["gorilla-10g", 10, 70, "#Gorilla Glue 2 CaliSpain 10g"],
      ["gorilla-25g", 25, 190, "#Gorilla Glue 2 CaliSpain 25g"],
      ["gorilla-50g", 50, 300, "#Gorilla Glue 2 CaliSpain 50g"],
      ["gorilla-100g", 100, 520, "#Gorilla Glue 2 CaliSpain 100g"],
    ],
  },
  {
    codice: "tropicana-cookies", nome: "TROPICANA COOKIES CALISPAIN", unita: "g",
    formati: [
      ["tropicana-5g", 5, 50, "Tropicana Cookies CaliSpain 5g"],
      ["tropicana-10g", 10, 80, "Tropicana Cookies CaliSpain 10g"],
      ["tropicana-25g", 25, 175, "Tropicana Cookies CaliSpain 25g"],
      ["tropicana-50g", 50, 300, "Tropicana Cookies CaliSpain 50g"],
      ["tropicana-100g", 100, 550, "Tropicana Cookies CaliSpain 100g"],
      ["tropicana-500g", 500, 2500, "Tropicana Cookies CaliSpain 500g"],
      ["tropicana-1k", 1000, 4000, "Tropicana Cookies CaliSpain 1k"],
    ],
  },
  {
    codice: "lemon-gump", nome: "LEMON GUMP", unita: "g",
    formati: [
      ["lemon-gump-5g", 5, 30, "LEMON GUMP 5g"],
      ["lemon-gump-10g", 10, 60, "LEMON GUMP 10g"],
      ["lemon-gump-25g", 25, 160, "LEMON GUMP 25g"],
      ["lemon-gump-50g", 50, 260, "LEMON GUMP 50g"],
      ["lemon-gump-100g", 100, 440, "LEMON GUMP 100g"],
      ["lemon-gump-500g", 500, 1850, "LEMON GUMP 500g"],
      ["lemon-gump-1kg", 1000, 3500, "LEMON GUMP 1kg"],
    ],
  },
  {
    codice: "laughing-buddha", nome: "LAUGHING BUDDHA", unita: "g",
    formati: [
      ["laughing-buddha-5G", 5, 40, "LAUGHING BUDDHA 5G"],
      ["laughing-buddha-10G", 10, 70, "LAUGHING BUDDHA 10G"],
      ["laughing-buddha-25G", 25, 200, "LAUGHING BUDDHA 25G"],
      ["laughing-buddha-50G", 50, 300, "LAUGHING BUDDHA 50G"],
      ["laughing-buddha-100G", 100, 500, "LAUGHING BUDDHA 100G"],
      ["laughing-buddha-500G", 500, 1900, "LAUGHING BUDDHA 500G"],
      ["laughing-buddha-1K", 1000, 3000, "LAUGHING BUDDHA 1K"],
    ],
  },
  {
    codice: "banana-punch", nome: "🍌🍍 BANANA PUNCH 🥊", unita: "g",
    formati: [
      ["261201305", 5, 30, "BANANA PUNCH 5G"],
      ["261201310", 10, 70, "BANANA PUNCH 10G"],
      ["261201325", 25, 165, "BANANA PUNCH 25G"],
      ["261201350", 50, 290, "BANANA PUNCH 50G"],
      ["261201400", 100, 380, "BANANA PUNCH 100G"],
      ["261201800", 500, 1600, "BANANA PUNCH 500G"],
      ["261202300", 1000, 2700, "BANANA PUNCH 1KG"],
    ],
  },
  {
    codice: "mousse-super-boof", nome: "MOUSSE SUPER BOOF", unita: "g",
    formati: [
      ["mousse-super-boof-15G", 15, 60, "MOUSSE SUPER BOOF 15G"],
      ["mousse-super-boof-33G", 33, 120, "MOUSSE SUPER BOOF 33G"],
      ["mousse-super-boof-66G", 66, 200, "MOUSSE SUPER BOOF 66G"],
      ["mousse-super-boof-100G", 100, 260, "MOUSSE SUPER BOOF 100G"],
      ["mousse-super-boof-500G", 500, 900, "MOUSSE SUPER BOOF 500G"],
      ["mousse-super-boof-1KG", 1000, 1800, "MOUSSE SUPER BOOF 1KG"],
    ],
  },
  {
    codice: "franco-fullgas", nome: "FRANCO FULLGAS", unita: "g",
    formati: [
      ["franco-fullgas-10G", 10, 40, "FRANCO FULLGAS 10G"],
      ["franco-fullgas-25G", 25, 90, "FRANCO FULLGAS 25G"],
      ["franco-fullgas-50G", 50, 180, "FRANCO FULLGAS 50G"],
      ["franco-fullgas-100G", 100, 330, "FRANCO FULLGAS 100G"],
      ["franco-fullgas-500G", 500, 1500, "FRANCO FULLGAS 500G"],
    ],
  },
  {
    codice: "grove-street-og", nome: "GROVE STREET OG", unita: "g",
    formati: [
      ["grove-street-og-5G", 5, 25, "GROVE STREET OG 5G"],
      ["grove-street-og-10G", 10, 40, "GROVE STREET OG 10G"],
      ["grove-street-og-25G", 25, 95, "GROVE STREET OG 25G"],
      ["grove-street-og-50G", 50, 175, "GROVE STREET OG 50G"],
      ["grove-street-og-100G", 100, 320, "GROVE STREET OG 100G"],
      ["grove-street-og-500G", 500, 1450, "GROVE STREET OG 500G"],
      ["grove-street-og-1K", 1000, 2700, "GROVE STREET OG 1K"],
    ],
  },
  {
    codice: "el-rey", nome: "🤴 EL REY 🤴", unita: "g",
    formati: [
      ["el-rey-1G", 1, 90, "🤴 EL REY 🤴 1G"],
      ["el-rey-2G", 2, 170, "🤴 EL REY 🤴 2G"],
      ["el-rey-3.5G", 3.5, 250, "🤴 EL REY 🤴 3.5G"],
      ["el-rey-5G", 5, 300, "🤴 EL REY 🤴 5G"],
      ["el-rey-10G", 10, 400, "🤴 EL REY 🤴 10G"],
      ["el-rey-25G", 25, 900, "🤴 EL REY 🤴 25G"],
    ],
  },
  {
    codice: "sweet-pure", nome: "Sweet Pure", unita: "pz",
    formati: [
      ["650001", 1, 70, "Sweet Pure · 1"],
      ["650002", 2, 140, "Sweet Pure · 2"],
      ["650005", 5, 280, "Sweet Pure · 5"],
    ],
  },
  {
    codice: "egg-huanuco", nome: "EGG HUANUCO", unita: "g",
    formati: [
      ["egg-huanuco-1g", 1, 100, "EGG HUANUCO 1g"],
      ["egg-huanuco-2.5g", 2.5, 220, "EGG HUANUCO 2.5g"],
      ["egg-huanuco-5g", 5, 350, "EGG HUANUCO 5g"],
      ["egg-huanuco-10g", 10, 550, "EGG HUANUCO 10g"],
    ],
  },
  {
    codice: "k-blu-label", nome: "🇮🇳 K BLU LABEL 🇮🇳", unita: "g",
    formati: [
      ["k-blu-label-1G", 1, 30, "K BLU LABEL 1G"],
      ["k-blu-label-2G", 2, 55, "K BLU LABEL 2G"],
      ["k-blu-label-5G", 5, 150, "K BLU LABEL 5G"],
      ["k-blu-label-10G", 10, 230, "K BLU LABEL 10G"],
    ],
  },
  {
    codice: "logo-soda", nome: "LOGO SODA", unita: "g",
    formati: [
      ["logo-soda-1G", 1, 40, "LOGO SODA 1G"],
      ["logo-soda-3G", 3, 120, "LOGO SODA 3G"],
      ["logo-soda-5G", 5, 180, "LOGO SODA 5G"],
      ["logo-soda-10G", 10, 350, "LOGO SODA 10G"],
      ["logo-soda-50G", 50, 1900, "LOGO SODA 50G"],
      ["logo-soda-100G", 100, 3500, "LOGO SODA 100G"],
    ],
  },
  {
    codice: "diesel-colo", nome: "DIESEL COLO", unita: "g",
    formati: [
      ["diesel-colo-1g", 1, 70, "DIESEL COLO 1g"],
      ["diesel-colo-2g", 2, 130, "DIESEL COLO 2g"],
      ["diesel-colo-5g", 5, 240, "DIESEL COLO 5g"],
      ["diesel-colo-10g", 10, 400, "DIESEL COLO 10g"],
    ],
  },
  {
    codice: "bolivian-dollar-logo", nome: "BOLIVIAN DOLLAR LOGO", unita: "g",
    formati: [
      ["bolivian-dollar-1G", 1, 60, "BOLIVIAN DOLLAR LOGO 1G"],
      ["bolivian-dollar-3G", 3, 150, "BOLIVIAN DOLLAR LOGO 3G"],
      ["bolivian-dollar-5G", 5, 220, "BOLIVIAN DOLLAR LOGO 5G"],
      ["bolivian-dollar-10G", 10, 400, "BOLIVIAN DOLLAR LOGO 10G"],
      ["bolivian-dollar-OFFERTA LANCIO 2 A 100€", 2, 100, "BOLIVIAN DOLLAR LOGO OFFERTA LANCIO 2 A 100€"],
    ],
  },
  {
    codice: "tobacco-bio-sheldia", nome: "TOBACCO BIO SHELDIA X JOINT", unita: "g",
    formati: [
      ["tobacco-bio-sheldia-25-5", 30, 5, "TOBACCO BIO SHELDIA X JOINT 25G + 5G OMAGGIO"],
    ],
  },
  {
    codice: "cover-lalinea-ultraresistente", nome: "Cover LaLinea UltraResistente", unita: "pz",
    formati: [
      ["1", 1, 10, "Cover iPhone LaLinea UltraResistente"],
      ["10001", 1, 0, "Cover LaLinea - Riscatto 500 punti"],
    ],
  },
  {
    codice: "portachiavi-in-resina", nome: "Portachiavi in resina", unita: "pz",
    formati: [
      ["10002", 1, 0, "Portachiavi in resina - Riscatto 200 punti"],
    ],
  },
  {
    codice: "calze-lalinea", nome: "CALZE LALINEA", unita: "pz",
    formati: [
      ["10003", 1, 0, "Calze LaLinea - Riscatto 300 punti"],
    ],
  },
  {
    codice: "silver-pack", nome: "SILVER PACK", unita: "pz",
    formati: [
      ["silver-pack", 1, 50, "SILVER PACK"],
    ],
  },
  {
    codice: "gold-pack", nome: "GOLD PACK", unita: "pz",
    formati: [
      ["gold-pack", 1, 150, "GOLD PACK"],
    ],
  },
  {
    codice: "be-a-hero-pack", nome: "BE A HERO PACK", unita: "pz",
    formati: [
      ["be-a-hero-pack", 1, 300, "BE A HERO PACK"],
    ],
  },
  {
    codice: "gift-card", nome: "Gift Card LaLinea", unita: "digitale",
    formati: [
      ["200060", 0, 50, "Gift Card LaLinea da 60 €"],
      ["300060", 0, 0, "Gift Card LaLinea da 60 € — punti VIP"],
      ["200120", 0, 100, "Gift Card LaLinea da 120 €"],
      ["300120", 0, 0, "Gift Card LaLinea da 120 € — punti VIP"],
      ["200275", 0, 250, "Gift Card LaLinea da 275 €"],
      ["300275", 0, 0, "Gift Card LaLinea da 275 € — punti VIP"],
      ["200550", 0, 500, "Gift Card LaLinea da 550 €"],
      ["300550", 0, 0, "Gift Card LaLinea da 550 € — punti VIP"],
      ["201200", 0, 1000, "Gift Card LaLinea da 1200 €"],
      ["301200", 0, 0, "Gift Card LaLinea da 1200 € — punti VIP"],
    ],
  },
];
