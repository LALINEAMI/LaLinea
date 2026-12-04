"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";

// LALINEA_NATALE — cambia true in false per spegnere tutte le decorazioni.
const LALINEA_NATALE_ENABLED = true;
const START_AT = Date.parse("2026-12-01T00:00:00+01:00");
const END_AT = Date.parse("2027-01-07T00:00:00+01:00");
const ATLAS_URL = "/lalinea-natale-2026/adesivi.png?v=1c01091e3357";
const ATLAS_WIDTH = 832;
const ATLAS_HEIGHT = 624;
const STICKERS: {name:string;x:number;y:number;w:number;h:number}[] = [
  {
    "name": "babbo-tmax",
    "x": 8,
    "y": 24,
    "w": 192,
    "h": 159
  },
  {
    "name": "pallina-lalinea",
    "x": 233,
    "y": 8,
    "w": 158,
    "h": 192
  },
  {
    "name": "renna-luminarie",
    "x": 425,
    "y": 8,
    "w": 189,
    "h": 192
  },
  {
    "name": "regalo-blu",
    "x": 640,
    "y": 8,
    "w": 176,
    "h": 192
  },
  {
    "name": "biscotto-rider",
    "x": 25,
    "y": 216,
    "w": 157,
    "h": 192
  },
  {
    "name": "merry-spliffmas",
    "x": 216,
    "y": 247,
    "w": 192,
    "h": 130
  },
  {
    "name": "pupazzo-neve",
    "x": 424,
    "y": 239,
    "w": 192,
    "h": 145
  },
  {
    "name": "logo-natalizio",
    "x": 632,
    "y": 262,
    "w": 192,
    "h": 99
  },
  {
    "name": "stella-dorata",
    "x": 15,
    "y": 424,
    "w": 178,
    "h": 192
  },
  {
    "name": "corona-di-natale",
    "x": 217,
    "y": 424,
    "w": 189,
    "h": 192
  },
  {
    "name": "ramo-di-pino",
    "x": 424,
    "y": 470,
    "w": 192,
    "h": 100
  },
  {
    "name": "luminarie",
    "x": 632,
    "y": 494,
    "w": 192,
    "h": 52
  }
];
const CSS = "/* LALINEA_NATALE — stili limitati esclusivamente agli adesivi. */\n#ll-natale26-root{position:fixed!important;inset:0!important;z-index:40!important;overflow:hidden!important;pointer-events:none!important;user-select:none!important;isolation:isolate;contain:layout style;}\n#ll-natale26-root,#ll-natale26-root *{box-sizing:border-box!important;pointer-events:none!important;}\n#ll-natale26-root .ll-natale26-item{position:absolute;display:flex;align-items:center;justify-content:center;margin:0;padding:0;filter:drop-shadow(0 2px 3px #0007);}\n#ll-natale26-root .ll-natale26-sprite{display:block;flex:none;background-repeat:no-repeat;}\n@media print{#ll-natale26-root{display:none!important;}}\n";
const EXCLUDE = 'header,nav,footer,form,button,a,dialog,[role="dialog"],[aria-modal="true"],[inert],[aria-hidden="true"],#ll-carrello,[data-halloween-exclude],[data-natale-exclude]';
type Box = {left:number;top:number;right:number;bottom:number};
type Decoration = {key:string;x:number;y:number;size:number;sticker:number};
const intersects = (a:Box,b:Box,gap=3) => a.left < b.right+gap && a.right+gap > b.left && a.top < b.bottom+gap && a.bottom+gap > b.top;

export default function LaLineaNatale2026() {
  const [active,setActive] = useState(false);
  const [decorations,setDecorations] = useState<Decoration[]>([]);

  useEffect(() => {
    if (!LALINEA_NATALE_ENABLED) return;
    let timer:ReturnType<typeof setTimeout>|undefined;
    const sync = () => {
      if (timer !== undefined) clearTimeout(timer);
      const now = Date.now();
      setActive(now >= START_AT && now < END_AT);
      const next = now < START_AT ? START_AT : END_AT;
      if (next > now) timer = setTimeout(sync,Math.min(next-now,2147483647));
    };
    sync();
    document.addEventListener("visibilitychange",sync);
    window.addEventListener("pageshow",sync);
    return () => {
      if (timer !== undefined) clearTimeout(timer);
      document.removeEventListener("visibilitychange",sync);
      window.removeEventListener("pageshow",sync);
    };
  },[]);

  useEffect(() => {
    if (!active || !LALINEA_NATALE_ENABLED) return;
    let pending=0;
    let stopped=false;
    const root=document.getElementById("ll-natale26-root");
    const visible=(r:DOMRect) => r.width>0 && r.height>0 && r.bottom>0 && r.top<window.innerHeight && r.right>0 && r.left<window.innerWidth;
    const measure=() => {
      pending=0;
      if (stopped) return;
      const compact=window.innerWidth<=640;
      const size=compact?36:48;
      const limit=compact?16:24;
      const obstacles:Box[]=[];
      // Lettura del contenuto: i disegni occupano solo spazi liberi.
      const walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
      let node:Node|null;
      while ((node=walker.nextNode())) {
        if (!node.textContent?.trim()) continue;
        const parent=node.parentElement;
        if (!parent || root?.contains(parent) || parent.closest('script,style,noscript,[hidden],[inert]')) continue;
        const range=document.createRange();
        range.selectNodeContents(node);
        for (const r of Array.from(range.getClientRects())) if (visible(r)) obstacles.push(r);
      }
      document.querySelectorAll<HTMLElement>('button,a,input,select,textarea,video,img,iframe,canvas,header,nav,footer,form,dialog,[role="button"],[role="dialog"],[data-halloween-protect],[data-natale-protect],[aria-modal="true"],[contenteditable="true"]').forEach(element => {
        if (root?.contains(element)) return;
        const r=element.getBoundingClientRect();
        if (visible(r)) obstacles.push(r);
      });
      const result:Decoration[]=[];
      const perContainer=new Map<Element,number>();
      const headings=document.querySelectorAll<HTMLElement>('h1,h2,h3,h4,[role="heading"],p[class*="tracking-"]');
      headings.forEach((heading,index) => {
        if (result.length>=limit || heading.closest(EXCLUDE)) return;
        if (/carrell|checkout|accedi|login|password|pagament|riepilog|totale|conferma ordine/i.test(heading.textContent||"")) return;
        const box=heading.getBoundingClientRect();
        if (!visible(box) || getComputedStyle(heading).visibility!=="visible") return;
        const range=document.createRange();
        range.selectNodeContents(heading);
        const text=range.getBoundingClientRect();
        if (!visible(text)) return;
        const container=heading.closest('article,section,[data-halloween-section],[data-natale-section],div[class*="rounded-3xl"],div[class*="rounded-2xl"]')||heading.parentElement;
        if (!container || container.closest(EXCLUDE)) return;
        const count=perContainer.get(container)||0;
        if (count >= (compact?6:8)) return;
        const card=container.getBoundingClientRect();
        const left=Math.max(card.left+8,12);
        const right=Math.min(card.right-8,window.innerWidth-12);
        const candidates:[number,number][]=[];
        // Piccoli gruppi vicini al titolo, poi gli angoli liberi del riquadro.
        for (let i=0;i<3;i++) candidates.push([text.right+10+i*(size+7),text.top+(Math.min(text.height,size)-size)/2]);
        candidates.push([right-size,card.top+8],[right-size*2-7,card.top+8]);
        candidates.push([right-size,box.bottom+8],[left,box.top-size-8]);
        candidates.push([right-size,box.top+size+14],[right-size,box.top+size*2+24]);
        candidates.push([right-size,card.bottom-size-8],[left,card.bottom-size-8]);
        let placed=0;
        for (const [rawX,rawY] of candidates) {
          if (placed >= (compact?3:4) || count+placed >= (compact?6:8) || result.length>=limit) break;
          const x=Math.round(rawX), y=Math.round(rawY);
          const area={left:x,top:y,right:x+size,bottom:y+size};
          if (x<left || x+size>right || y<Math.max(card.top+3,4) || y+size>Math.min(card.bottom-3,window.innerHeight-4)) continue;
          if (obstacles.some(r=>intersects(area,r))) continue;
          if (result.some(d=>intersects(area,{left:d.x,top:d.y,right:d.x+d.size,bottom:d.y+d.size},7))) continue;
          const hit=document.elementFromPoint(x+size/2,y+size/2);
          if (!hit || !container.contains(hit) || hit.closest(EXCLUDE)) continue;
          result.push({key:`${index}-${placed}`,x,y,size,sticker:result.length%STICKERS.length});
          placed++;
        }
        perContainer.set(container,count+placed);
      });
      setDecorations(previous=>JSON.stringify(previous)===JSON.stringify(result)?previous:result);
    };
    const schedule=() => {
      if (!stopped && !pending) pending=requestAnimationFrame(measure);
    };
    const observer=new MutationObserver(records=>{
      const outside=records.some(record=>{
        if (root && (record.target===root || root.contains(record.target))) return false;
        if (record.type==="childList") {
          const nodes=[...Array.from(record.addedNodes),...Array.from(record.removedNodes)];
          if (nodes.length && nodes.every(n=>n===root || !!root?.contains(n))) return false;
        }
        return true;
      });
      if (outside) schedule();
    });
    observer.observe(document.body,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:["class","style","hidden","aria-hidden"]});
    const resize=typeof ResizeObserver!=="undefined"?new ResizeObserver(schedule):null;
    resize?.observe(document.body);
    schedule();
    window.addEventListener("scroll",schedule,{capture:true,passive:true});
    window.addEventListener("resize",schedule);
    window.addEventListener("pageshow",schedule);
    document.fonts?.addEventListener("loadingdone",schedule);
    return ()=>{
      stopped=true;
      if (pending) cancelAnimationFrame(pending);
      observer.disconnect();
      resize?.disconnect();
      window.removeEventListener("scroll",schedule,true);
      window.removeEventListener("resize",schedule);
      window.removeEventListener("pageshow",schedule);
      document.fonts?.removeEventListener("loadingdone",schedule);
    };
  },[active]);

  if (!active || !LALINEA_NATALE_ENABLED) return null;
  return createPortal(<div id="ll-natale26-root" aria-hidden="true" style={{pointerEvents:"none"}}>
    <style>{CSS}</style>
    {decorations.map(d=>{
      const art=STICKERS[d.sticker];
      const longest=Math.max(art.w,art.h);
      return <span key={d.key} className="ll-natale26-item" data-lalinea-natale={art.name} style={{left:d.x,top:d.y,width:d.size,height:d.size}}>
        <span className="ll-natale26-sprite" style={{width:`${art.w/longest*100}%`,height:`${art.h/longest*100}%`,backgroundImage:`url("${ATLAS_URL}")`,backgroundSize:`${ATLAS_WIDTH/art.w*100}% ${ATLAS_HEIGHT/art.h*100}%`,backgroundPosition:`${art.x/(ATLAS_WIDTH-art.w)*100}% ${art.y/(ATLAS_HEIGHT-art.h)*100}%`}}/>
      </span>;
    })}
  </div>,document.body);
}
