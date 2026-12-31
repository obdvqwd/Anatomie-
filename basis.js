// Kleine Helfer, Systeme und Regionen. Alle Skripte teilen sich dieselben Namen.
const $=i=>document.getElementById(i),TAG=864e5;
// Offener Reiter. Steht hier, weil das Zeichnen schon läuft, bevor alle Skripte geladen sind.
let tab='entd';
const el=(t,p={},...k)=>{const e=document.createElement(t);for(const x in p)x=='class'?e.className=p[x]:x.startsWith('on')?e[x]=p[x]:x.includes('-')?e.setAttribute(x,p[x]):e[x]=p[x];e.append(...k.filter(y=>y!=null));return e};
const misch=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const norm=s=>s.toLowerCase().replace(/ä/g,'a').replace(/ö/g,'o').replace(/ü/g,'u').replace(/ß/g,'ss').replace(/\b(mm|m|os|ossa|nn|n|a|v|vv|aa|lig|proc)\b\.?/g,'').replace(/[^a-z0-9]/g,'');
const SYS={k:'Knochen',p:'Knochenpunkte',m:'Muskeln',s:'Sehnen',b:'Ligamente',a:'Arterien',v:'Venen',n:'Nerven',o:'Organe',h:'Gehirn'};const DUENN='sbavnp';
const REG={ko:'Kopf und Hals',ru:'Rumpf',ar:'Schulter und Arm',ha:'Hand',be:'Hüfte und Bein',fu:'Fuß'};
// Der gewählte Bereich (Leiste am Körper) gilt überall: im Atlas, beim Üben, beim Wissen und in der Prüfung.
const RWN={ganz:'Ganzer Körper',ko:'Kopf und Hals',ru:'Rumpf',ar:'Arm und Hand',ha:'Hand',be:'Bein und Fuß',fu:'Fuß'};
let RW='ganz',NK=true;try{RW=localStorage.getItem('anatolayer-ort')||'ganz';if(!RWN[RW])RW='ganz';NK=localStorage.getItem('anatolayer-umfang')!='alles'}catch(e){}
const setzOrt=r=>{RW=r;try{localStorage.setItem('anatolayer-ort',r)}catch(e){}};
// NK: nur Kern, also nur das Wichtigste (siehe wichtig.js)
const setzKern=x=>{NK=x;try{localStorage.setItem('anatolayer-umfang',x?'kern':'alles')}catch(e){}};
const imOrt=(k,r=RW)=>{const t=TEILE[k].r;return r=='ganz'||t==r||r=='ar'&&t=='ha'||r=='be'&&t=='fu'};
// Hier laufen Karten (siehe karten.js)
const kartenTab=()=>tab=='wiss';
const wahlKnoepfe=(l,an_,f)=>el('div',{class:'chips'},...l.map(([k,n])=>el('button',{textContent:n,'aria-pressed':String(!!an_(k)),onclick:()=>f(k)})));
