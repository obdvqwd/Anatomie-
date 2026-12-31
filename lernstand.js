// ---- Lernstand {key:[Stufe,fällig,zuletzt,Note]} ----
let S={};const LS='anatolayer';
try{S=JSON.parse(localStorage.getItem(LS)||'{}')}catch(e){}
// Abstände in Tagen je Stufe. [Stufe, fällig, zuletzt, Note, Verwechslungen, wie oft nicht gewusst]
const INT=[0,1,3,7,16,35,80],MAXST=INT.length-1;
// Nächste Stufe: gewusst eine hoch (zwei, wenn die Pause viel länger war als geplant), unsicher eine runter, nicht gewusst auf null
function stufeNach(id,n){const s=S[id],v=s?.[0]||0;if(n==0)return 0;if(n==1)return v>1?v-1:Math.min(v,1);return Math.min(v+(v&&s[3]==2&&Date.now()-s[2]>INT[v]*TAG*2.2?2:1),MAXST)}
function werte(id,n,b){const alt=S[id];b??=stufeNach(id,n);const j=Date.now();let d=INT[b]*TAG;if(b>2)d*=.92+Math.random()*.16;   // etwas streuen, damit nicht alles am selben Tag kommt
 const f=j+d;
 S[id]=[b,Math.round(f),j,n,alt?.[4]||[],(alt?.[5]||0)+(n==0)];sichern()}
function verwechselt(id,x){const v=S[id]||[0,Date.now(),Date.now(),0,[],0];v[4]=[x,...(v[4]||[]).filter(y=>y!=x)].slice(0,3);S[id]=v}
function sichern(){try{localStorage.setItem(LS,JSON.stringify(S))}catch(e){}}
// Sicherung als Datei: Lernstand und Prüfungen. Alte Sicherungen (nur Lernstand) lassen sich weiter laden.
const gueltig=id=>typeof id=='string'&&!!(TEILE[id.split('|')[0]]||id.startsWith('fall|'));
$('sichern').onclick=()=>{const l=el('a',{href:URL.createObjectURL(new Blob([JSON.stringify({version:2,s:S,pruefung:PV})],{type:'application/json'})),download:`Anatomie Delta Lernstand ${new Date().toISOString().slice(0,10)}.json`});l.click();setTimeout(()=>URL.revokeObjectURL(l.href),5e3)};
$('holen').onclick=()=>$('datei').click();$('datei').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;try{const d=JSON.parse(await f.text()),o=d.version?d.s:d;let n=0;for(const k in o)if(gueltig(k)&&Array.isArray(o[k])&&o[k].slice(0,4).every(Number.isFinite)&&(!S[k]||o[k][2]>S[k][2])){S[k]=o[k];n++}
 for(const v of d.pruefung||[])if(!PV.some(x=>x.t==v.t))PV.push(v);PV.sort((a,b)=>a.t-b.t);try{localStorage.setItem(LSP,JSON.stringify(PV))}catch(x){}sichern();$('holen').textContent=n+' Einträge übernommen'}catch(x){$('holen').textContent='Datei nicht lesbar'}};
// Den Browser bitten, den Lernstand nicht von selbst zu löschen
navigator.storage?.persist?.().catch(()=>{});
