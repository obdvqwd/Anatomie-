// ---- Dateien holen, mit Anzeige und Neuversuch ----
// Bleibt das Netz stehen, wird neu verbunden und an derselben Stelle weitergeladen. Nichts bricht still ab.
const ID=i=>document.getElementById(i);
const mb=o=>(o/1e6).toFixed(1).replace('.',','),warte=t=>new Promise(r=>setTimeout(r,t));
async function strom(u,melde,neu){let t=[],o=0,ganz=0,zuletzt_=0;for(let v=0;;v++){const ab=new AbortController();let uhr=setTimeout(()=>ab.abort(),25000);
  try{const r=await fetch(u,{signal:ab.signal,...(neu?{cache:'reload'}:{}),...(o?{headers:{Range:`bytes=${o}-`}}:{})});if(!r.ok){const e=Error(u+' fehlt: '+r.status);e.ende=r.status==404;throw e}
   if(o&&r.status!=206){t=[];o=0}const l=+r.headers.get('content-length')||0;ganz=l?l+o:ganz;const b=r.body.getReader();
   for(;;){const{done,value}=await b.read();if(done)break;clearTimeout(uhr);uhr=setTimeout(()=>ab.abort(),25000);t.push(value);o+=value.length;if(o>zuletzt_){zuletzt_=o;v=0}melde?.(o,ganz)}
   clearTimeout(uhr);if(ganz&&o<ganz)throw Error(u+' unvollständig');return t}
  catch(e){clearTimeout(uhr);if(e.ende||v>=4)throw e;melde?.(o,ganz,true);await warte(1000*(v+1))}}}
const auspacken=async t=>new Uint8Array(await new Response(new Blob(t).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
// Passt eine Datei nicht zu teile.js, hat der Browser noch eine alte Fassung gespeichert: dort löschen und neu holen
async function gepackt(u,melde,passt,schon){let b=await auspacken(await(schon||strom(u,melde)));if(!passt||passt(b))return b;
 try{for(const k of await caches.keys())if(k.startsWith('anatolayer-'))await(await caches.open(k)).delete(u,{ignoreSearch:true})}catch(e){}
 b=await auspacken(await strom(u,melde,true));if(!passt(b))throw Error(u+' passt nicht zu teile.js');return b}
// ---- Anzeige am Anfang ----
const LG=5.85e6;let lzeit=performance.now(),lweg=false;
function ladeAnteil(q,text,klein){if(!ID('lbal'))return;ID('lbal').style.width=Math.min(100,q)+'%';ID('lade').setAttribute('aria-valuenow',Math.round(q));if(text)ID('ltext').textContent=text;if(klein!=null)ID('lklein').textContent=klein}
function ladeKoerper(o,g,neu){lzeit=performance.now();lweg=!!neu;const z=Math.max(g||LG,o);ladeAnteil(o/z*85,neu?'Verbindung unterbrochen, es geht gleich weiter':'3D Körper wird geladen: '+Math.floor(o/z*100)+' %',`${mb(o)} von ${mb(z)} MB. Beim nächsten Besuch geht es viel schneller.`)}
const lwacht=setInterval(()=>{if(!ID('lade'))return clearInterval(lwacht);if(!lweg&&!ID('lade').dataset.bau&&performance.now()-lzeit>5000)ID('lklein').textContent='Dein Netz ist gerade langsam. Es lädt weiter, du musst nichts tun.'},1500);
// Letzter Ausweg bei einem Fehler: Speicher dieser Seite leeren und neu laden. Der Lernstand bleibt.
async function ganzNeu(){try{for(const k of await caches.keys())if(k.startsWith('anatolayer-'))await caches.delete(k);for(const r of await navigator.serviceWorker?.getRegistrations()||[])await r.unregister()}catch(e){}location.reload()}
// ---- Kleine Anzeige unten, wenn später etwas nachkommt ----
function nachAnzeige(text,q){const n=ID('nach');if(!n)return;n.hidden=!text;if(text){n.firstElementChild.textContent=text;n.lastElementChild.style.width=Math.round(q*100)+'%'}}
// Der Körper wird sofort angefordert, noch bevor die übrigen Skripte da sind. So bewegt sich der Balken von Anfang an.
let KOERPER=strom('koerper.dat',ladeKoerper);KOERPER.catch(()=>{});
