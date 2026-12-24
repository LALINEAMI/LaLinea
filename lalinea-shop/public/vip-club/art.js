const paths = {
trophy:'<path d="M7 3h10v6c0 3-2 5-5 5s-5-2-5-5V3ZM7 5H3v2c0 3 2 4 4.5 4M17 5h4v2q0 4-4.5 4M12 14v5m-4 2h8m-6-2h4"/>',
home:'<path d="M3 10.1q0-1.6 1.3-2.6l5.5-4.1q2.2-1.75 4.4 0l5.5 4.1Q21 8.5 21 10v8q0 3-3.1 3H15v-5q0-1.6-1.6-1.6h-2.8Q9 14.4 9 16v5H6.1Q3 21 3 18Z"/>',
gift:'<rect x="2.4" y="7.5" width="19.2" height="5" rx="1.7"/><path d="M4.2 12.5V19q0 2 2 2h11.6q2 0 2-2v-6.5M12 7.5V21M12 7.5C11.3 4.3 9.9 2 7.4 2c-3.8 0-3.8 5.5.4 5.5M12 7.5C12.7 4.3 14.1 2 16.6 2c3.8 0 3.8 5.5-.4 5.5"/>',
ticket:'<path d="M3.3 4.8h17.4q1.2 0 1.2 1.2v3.2a2.8 2.8 0 0 0 0 5.6V18q0 1.2-1.2 1.2H3.3q-1.2 0-1.2-1.2v-3.2a2.8 2.8 0 0 0 0-5.6V6q0-1.2 1.2-1.2Z"/><path d="M15.5 5v2m0 4v2m0 4v2M6.5 12h4"/>',
play:'<path d="M8.2 5C4.8 5 3.5 7 2.6 11L1.7 16Q1 20.1 4.1 20c2.4 0 3.4-3.7 5.4-3.7h5c2 0 3.2 3.7 5.4 3.7q3.1.1 2.4-4l-1-5C20.5 7 19 5 15.8 5Z"/><path d="M6 10.7h4m-2-2v4m7.2-.8h.1m2.5-2.5h.1" />',
user:'<circle cx="12" cy="7.6" r="4.3"/><path d="M4 19c0-3.4 3.6-5.2 8-5.2s8 1.8 8 5.2c0 3.3-16 3.3-16 0Z"/>',
bell:'<path d="M9.3 19.7a2.9 2.9 0 0 0 5.4 0M18.5 9.5a6.5 6.5 0 0 0-13 0c0 4-2.4 4.7-2.4 6.2S6 17.4 12 17.4s8.9-.3 8.9-1.7-2.4-2.2-2.4-6.2ZM12 3V1.9"/>',
qr:'<rect x="2.5" y="2.5" width="7" height="7" rx="1.5"/><rect x="14.5" y="2.5" width="7" height="7" rx="1.5"/><rect x="2.5" y="14.5" width="7" height="7" rx="1.5"/><path d="M14.4 14.4h2.5v3h4.5V15m-7 6.5v-1m6.8 1h.1"/>',
eye:'<path d="M1.5 12S5 5 12 5s10.5 7 10.5 7S19 19 12 19 1.5 12 1.5 12Z"/><circle cx="12" cy="12" r="3.1"/>',
hidden:'<path d="M3 3l18 18M6 6.5C3 8.6 1.5 12 1.5 12S5 19 12 19q2 0 3.7-.7M10 5.2q.8-.2 2-.2c7 0 10.5 7 10.5 7s-.7 1.7-2.6 3.6M9.8 10a3 3 0 0 0 4.2 4.2"/>',
gem:'<path d="m3 9 4.1-5H17l4 5-9 11L3 9Zm0 0h18m-9 11L8.7 9 12 4l3.3 5L12 20"/>',
check:'<path d="m4 12 5 5 11-11"/>',
close:'<path d="m6 6 12 12M6 18 18 6"/>',
points:'<path d="M4.1 9.2A8.3 8.3 0 1 1 5 16M2.5 4v6h6M12 7.8V12l3.5 2"/>',
lock:'<rect x="4.5" y="10" width="15" height="11" rx="3"/><path d="M7.5 10V7a4.5 4.5 0 0 1 9 0v3M12 14.5v2"/>',
plus:'<path d="M12 5v14M5 12h14"/>',
key:'<circle cx="9" cy="9" r="6"/><path d="m13.5 13.5 8 8m-4-4 3-3"/>',
bag:'<path d="M7.7 9V7a4.3 4.3 0 1 1 8.6 0v2M6.4 7h11.2q2 0 2.3 2l1 9.5q.2 2.5-2.5 2.5H5.6q-2.7 0-2.5-2.5l1-9.5q.3-2 2.3-2Z"/><path d="M9 12.5a3 3 0 0 0 6 0"/>',
star:'<path d="M10.8 3.2q1.2-2.3 2.4 0l2.2 4.6 5.1.8q2.6.4.7 2.3l-3.7 3.6.8 5.2q.3 2.6-1.9 1.3L12 18.6 7.6 21q-2.2 1.3-1.9-1.3l.8-5.2-3.7-3.6Q1 9 3.5 8.6l5.1-.8Z"/>',
copy:'<rect x="8" y="8" width="13" height="13" rx="3"/><path d="M15 5q0-2-3-2H6Q3 3 3 6v7q0 2 2 2"/>',
reset:'<path d="M4 10a8.3 8.3 0 1 1 1 6M3 4v6h6"/>',
layers:'<path d="m12 2 10 5-10 5L2 7l10-5ZM2 12l10 5 10-5M2 17l10 5 10-5"/>',
info:'<circle cx="12" cy="12" r="9.5"/><path d="M12 11v5m0-9v.1"/>'
}
function icon(name,size=22){return '<svg aria-hidden="true" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.05" stroke-linecap="round" stroke-linejoin="round">'+paths[name]+'</svg>'}
const logo='<img class="brand" alt="LaLinea" src="logo-LaLinea.webp">',sign='<img class="sign" alt="LaLinea" src="firma.webp">';
const gem='<svg aria-hidden="true" viewBox="0 0 30 26" width="24" height="21"><path fill="#faab08" d="M1 9 7 1h16l6 8-14 16Z"/><path fill="#ffdb28" d="M1 9h28l-6-8H7ZM9 9l6 16 6-16Z"/><path fill="#fff49d" d="M9 9h12l-6-8Zm-8 0 6-8 2 8Z"/><path fill="#ffbe05" d="M21 9h8l-6-8Z"/></svg>';
const coin='<svg viewBox="0 0 28 28" aria-hidden="true" width="20" height="20"><circle cx="14" cy="15" r="12" fill="#ef9806"/><circle cx="14" cy="13" r="12" fill="#ffce15"/><circle cx="14" cy="13" r="9.2" fill="#ffb400" stroke="#ffed78" stroke-width="1.7"/><path fill="#fff59a" d="m14 5.9 2.3 4.7 5.2.7-3.8 3.7.9 5-4.6-2.5L9.4 20l.9-5-3.8-3.7 5.2-.7Z"/></svg>';
function art(id) {
 const val={cento:100,due:200,cinque:500,otto:800}[id]
 if(val)return '<div aria-hidden="true" class="pic voucher v'+val+'"><div class="paper backticket"></div><div class="paper frontticket"><img alt="" src="firma.webp"><b>'+val+' €</b><i></i></div></div>';
 return '<div class="pic product"><img alt="" src="'+(id==='key'?'key':'case')+'.webp"></div>'
}
function waves(){
 let lines=''
 for(let i=0;i<56;i++)lines+='<path d="M-10 '+(90+i*3.1)+'C110 '+(390+i*1.6)+' 310 '+(26+i*7.2)+' 565 '+(-83+i*6.4)+'"/>'
 return '<svg class="rays" aria-hidden="true" viewBox="0 0 540 293" preserveAspectRatio="none" fill="none" stroke="#88ceff" stroke-width=".58">'+lines+'</svg>'
}
