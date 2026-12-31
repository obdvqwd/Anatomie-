// ---- Seite Gelenke: Übersicht nach Bereich, dann ein Gelenk mit Knochen und Bändern ----
const GL={k:null,m:null,b:null};
// Bewegungen, die zu genau diesem Gelenk gehören. Eigene Einträge: Gelenk, Name, Start, Ende, leer, leer, Text, Grad (gleicher Aufbau wie in bewegungen.js).
const oben7=o=>[{},{},{},{},{},{},{},o],oben6=o=>[{},{},{},{},{},{},o,{}];
const GBEW={
 ao:[['hals','Nicken',oben7({flex:-13}),oben7({flex:13}),[],[],'Nur der Kopf kippt auf dem Atlas, der Atlas bleibt stehen.',[-13,13]],['hals','Seitneigung',oben7({lat:-6}),oben7({lat:6}),[],[],'Wenig Spiel, die Kondylen gleiten zur Seite.',[-6,6]]],
 aa:[['hals','Kopf drehen',oben6({rot:-34}),oben6({rot:34}),[],[],'Atlas und Kopf drehen sich gemeinsam um den Dens axis.',[-34,34]]]};
const GTEIL={zy:['hals'],dis:['rumpf'],tmj:['kiefer'],sc:['guertel'],ac:['guertel'],gh:['schulter'],ell:['ell','uarm'],ru:['uarm'],hg:['hand'],cmc:['daumen'],fin:['finger'],hue:['huefte'],kn:['knie'],osg:['osg'],usg:['usg'],ftm:['usg'],zeh:['zehen']};
const gelBew=g=>GBEW[g.k]||(GTEIL[g.k]||[]).flatMap(x=>BEW.filter(b=>b[0]==x));
// Beim Bewegen sind nur Knochen zu sehen, die Bänder haben keine Bewegungsdaten
const gelKnochen=g=>g.o.filter(k=>TEILE[k]&&!k.startsWith('p_'));
function gelBewBox(g){if(['ao','aa','sc','ac','tmj'].includes(g.k))return gelBox().expandByScalar(g.k=='aa'||g.k=='ao'?14:8);if(g.k=='zy'||g.k=='dis')return box(nurRechts(g.o)).expandByScalar(50);return bBox()}
async function gelSpiel(flug){const g=gelk(),b=GL.b;streck();BW.g=b[0];BW.eig=b;BW.t=0;BW.phase=0;BW.zeit=0;BW.spiel=!matchMedia('(prefers-reduced-motion:reduce)').matches;const n=++BW.n;zeigNur(gelKnochen(g));schild(g.ab+': '+b[1]);if(flug)fahr(gelBewBox(g),V(...(['ao','aa','tmj','sc','ac','zy','dis'].includes(g.k)?g.v:gel()[6])));
 try{await gelenkeLaden()}catch(e){return schild('Bewegungsdaten nicht geladen')}if(n!=BW.n||!bewegt())return;zeichne();pose(0);spiele(BW.spiel)}
function gelStopp(){if(!BW.eig)return;BW.n++;BW.eig=null;streck()}
function gelSpieler(g){const l=gelBew(g);if(!l.length)return el('p',{class:'mut',style:'margin-top:12px',textContent:g.k=='cv'?'Das Heben der Rippen ist im 3D Modell noch nicht animiert.':'Dieses Gelenk bewegt sich kaum, deshalb gibt es keine Animation.'});
 const wahl_=b=>()=>{const neu=!GL.b;GL.m=null;GL.b=GL.b==b?null:b;gelenkSeite(neu||!GL.b)},doppelt=new Set(l.map(b=>b[0])).size>1;
 return el('div',{class:'gbew'},el('p',{class:'zw',textContent:'Bewegung zeigen'}),el('div',{class:'chips'},...l.map(b=>el('button',{'aria-pressed':String(GL.b==b),onclick:wahl_(b)},b[1]))),
  GL.b?el('div',{class:'spieler'},el('button',{class:'p',id:'bplay',textContent:BW.spiel?'Pause':'Abspielen',onclick:()=>spiele(!BW.spiel)}),el('input',{type:'range',id:'bzeit',min:0,max:100,value:0,'aria-label':'Bewegung von Hand steuern',oninput:e=>{const v=+e.target.value/100;spiele(false);pose(v)}}),el('output',{id:'bgrad'})):null,
  GL.b?el('p',{class:'mut',textContent:(g.k=='ftm'?'Der ganze Fuß dreht mit. ':'')+GL.b[6]+' Vereinfacht, ohne Bänder.'}):null)}
const gelk=()=>GELW.find(g=>g.k==GL.k),gelAlle=g=>[...g.o,...g.l].filter(k=>TEILE[k]);
const zeigNur=(ks,g_=true)=>{solo=null;wahl=null;weg=[];schicht=0;FOK=null;farbe='natur';$('farbe').value='natur';for(const s in an)an[s]=0;an.k=1;geist=g_;nur=new Set(ks);frei=false;regler();zeichne()};
const nurRechts=ks=>{const l=teile.filter(p=>ks.includes(p.k)&&!p.von),r=l.filter(p=>p.d!='l');return r.length?r:l};
// Liegt das markierte Band innen, werden die Knochen durchsichtig oder die Bänder davor weggelassen
const GINN=new Set(['lcra','lcrp','lcap','dtmj','dscl']),gelZeigt=g=>{const m=GL.m;return m=='lcap'?[m]:GINN.has(m)?g.l:gelAlle(g).filter(k=>!(m&&(k=='ltec'&&m!=k||k=='ltat'&&(m=='lapi'||m=='p_dens'))))};
function gelBox(){const g=gelk();return g?box(nurRechts(g.z)).expandByScalar(g.k=='sc'?18:['ao','aa','tmj','ac'].includes(g.k)?7:16):null}
const zeile_=(a,b)=>b?el('div',{},el('dt',{textContent:a}),el('dd',{textContent:b})):null;
// Knöpfe, die eine Struktur gelb oder lila markieren
const markKnoepfe=(ks,st,neu_)=>el('div',{class:'chips'},...ks.map(k=>el('button',{textContent:TEILE[k].n.replace(/^Fascia cervicalis, /,''),'aria-pressed':String(st.m==k),onclick:()=>{st.m=st.m==k?null:k;neu_()}})));
const fragKnopf=(ids,weiter,zur)=>el('button',{class:'p',textContent:'Frag mich dazu',onclick:()=>hListe(ids,{zurueck:zur,name:weiter})});
function gelenkSeite(flug=true){const S_=$('jf'),g=gelk();if(!g||!gelBew(g).includes(GL.b))GL.b=null;if(GL.m)GL.b=null;const lief=!!BW.eig;gelStopp();
 if(!g){solo=null;wahl=null;weg=[];nur=null;FOK=null;for(const s in an)an[s]=0;an.k=1;an.b=1;geist=false;schicht=0;farbe='natur';regler();zeichne();schild('Gelenke');ort=RW;frei=false;if(flug)fahr(bereich(RW),VORN);
  const im=GELW.filter(x=>RW=='ganz'||x.r==RW||gr(x.r)==RW),l=im.length?im:GELW,G={};l.forEach(x=>(G[x.r]??=[]).push(x));
  S_.replaceChildren(el('h2',{textContent:'Gelenke'}),el('p',{class:'mut',style:'margin-top:4px',textContent:(RW=='ganz'?'':RWN[RW]+'. ')+'Typ, Gelenkkörper, Bänder und Bewegungen, so wie es im Testat gefragt wird.'}),el('button',{class:'p',style:'margin-top:12px',textContent:'10 Fragen zu Gelenken',onclick:gelFragen}),
   ...Object.entries(G).flatMap(([r,x])=>[el('p',{class:'zw',textContent:GELR[r]}),el('div',{class:'liste mus'},...x.map(j=>el('button',{onclick:()=>{GL.k=j.k;GL.m=GL.b=null;gelenkSeite()}},el('span',{class:'mn'},j.ab,el('small',{textContent:j.n+'. '+j.ty})))))]));if(flug)oben();return}
 if(!GL.b){zeigNur(gelZeigt(g));if(GL.m){wahl={k:GL.m,alle:true};zeichne()}schild(GL.m?TEILE[GL.m].n:g.ab);if(flug||lief)fahr(gelBox(),V(...g.v))}
 const i=GELW.indexOf(g),w=d=>{GL.k=GELW[(i+d+GELW.length)%GELW.length].k;GL.m=GL.b=null;gelenkSeite()},fr=GFRAGEN.filter(f=>f[6].some(k=>g.l.includes(k))||'g_'+g.k==f[0]||g.k=='ao'&&f[0]=='g_disc'||g.k=='zy'&&f[0]=='g_lws'||g.k=='ell'&&f[0]=='g_crad'||g.k=='fin'&&f[0]=='g_mcp'||g.k=='usg'&&f[0]=='g_talu').map(f=>'fall|'+f[0]),bi=GL.b&&BEW.includes(GL.b)?BEW.indexOf(GL.b):g.b?BEW.findIndex(b=>b[0]==g.b[0]&&(!g.b[1]||b[1]==g.b[1])):-1,h=blatt.scrollTop;
 S_.replaceChildren(el('div',{class:'reihe blatt'},el('button',{textContent:'‹','aria-label':'Voriges Gelenk',onclick:()=>w(-1)}),el('button',{class:'weit',textContent:'Alle Gelenke',onclick:()=>{GL.k=null;gelenkSeite()}}),el('button',{textContent:'›','aria-label':'Nächstes Gelenk',onclick:()=>w(1)})),
  el('div',{class:'info',style:'margin-top:14px'},el('h2',{textContent:g.ab}),el('p',{class:'mut',style:'margin-top:4px'},g.n),gelSpieler(g),
   el('dl',{},zeile_('Gelenktyp',g.ty),zeile_('Gelenkkörper',g.ko),zeile_('Bänder',g.ba),zeile_('Bewegungen',g.be),zeile_('Merke',g.me),zeile_('Klinik',g.kl)),
   el('div',{class:'reihe',style:'margin-top:14px'},fr.length?fragKnopf(fr,'Zurück zum Gelenk',()=>hin('gelk')):null,bi>=0?el('button',{textContent:'Muskeln dazu',onclick:()=>{BW.g=BEW[bi][0];BW.i=bi;BW.auf=true;BW.spiel=true;if(BEWORT[RW]&&!BEWORT[RW].includes(BW.g))setzOrt('ganz');hin('bew')}}):null)),
  g.l.length?el('p',{class:'zw',textContent:'Bänder und Scheiben markieren'}):'',g.l.length?markKnoepfe(g.l,GL,()=>gelenkSeite(false)):'',el('p',{class:'zw',textContent:'Knochen und Gelenkflächen markieren'}),markKnoepfe(g.o,GL,()=>gelenkSeite(false)));blatt.scrollTop=flug?0:h;if(GL.b)gelSpiel(flug||!lief)}
function gelFragen(){hListe(misch(GFRAGEN.filter(f=>RW=='ganz'||f[1]==gr(RW)).concat()).map(f=>'fall|'+f[0]).sort((a,b)=>rangF(a)-rangF(b)).slice(0,10),{weiter:gelFragen,zurueck:()=>hin('gelk'),name:'Zurück zu den Gelenken'})}
function gelTippen(p){if(!p)return;const g=gelk();if(!g){const j=GELW.find(x=>x.l.includes(p.k));if(j){GL.k=j.k;GL.m=p.k;gelenkSeite()}else schild(TEILE[p.k].n);return}GL.m=GL.m==p.k||!gelAlle(g).includes(p.k)?null:p.k;gelenkSeite(false)}
