// ---- Prüfung: 20 Fragen, Auflösung und Punkte erst am Ende ----
// Fragearten: name (Wie heißt das Gelbe?), find (antippen), nerv, ansatz, bew (Hauptmuskel einer Bewegung).
const PRN=20,PART={name:'Benennen',find:'Finden',nerv:'Innervation',ansatz:'Ansatz',bew:'Bewegung'},LSP=LS+'-pruefung';
let PR=null,PW={r:'alle',s:['k','m','n'],zeit:0},PV=[],puhr=0;
try{PV=JSON.parse(localStorage.getItem(LSP)||'[]')}catch(e){}
const mmss=s=>Math.floor(s/60)+':'+String(s%60).padStart(2,'0');
const pPool=(s,r)=>Object.keys(TEILE).filter(k=>TEILE[k].s==s&&(r=='alle'||gr(TEILE[k].r)==r)&&!/^(ph|d_|rk|[ul]z)/.test(k));
// Nervennamen ohne Wurzeln vergleichen, damit nie zwei Antworten stimmen
const nervKurz=t=>t.i.replace(/\s*\([^)]*\)/g,'').replace(/,? ?C\d bis Th\d/g,'').trim(),nervWorte=x=>x.toLowerCase().match(/[a-zäöü0-9]{2,}/g).filter(w=>!/^(nn|rr|und|der|die|des|bis|caput|teil|venter|finger|äste|aus|über|etwas|aber|direkte|laterale|spinalnerven|von)$/.test(w));
const wortgleich=(a,b)=>{const x=nervWorte(a),y=new Set(nervWorte(b));return x.some(w=>y.has(w))};
const aehnlich=(a,b)=>{const f=s=>new Set((s.toLowerCase().match(/[a-zäöüß]{4,}/g)||[]).map(w=>w.slice(0,7))),x=f(a),y=f(b);let n=0;x.forEach(w=>y.has(w)&&n++);return n/Math.max(1,Math.min(x.size,y.size))>=.5};
function pNah(k,pool){const m=mitteVon(k),n=new Set([TEILE[k].n]);return pool.filter(x=>x!=k&&!n.has(TEILE[x].n)&&n.add(TEILE[x].n)).map(x=>[x,mitteVon(x).distanceTo(m)]).sort((a,b)=>a[1]-b[1]).map(x=>x[0])}
// Eine Frage bauen. Gibt null zurück, wenn es dafür keine drei sicheren falschen Antworten gibt.
function pFrage(art,k,b){const t=TEILE[k];
 if(art=='find')return INNEN.has(k)?null:{art,k,text:'Tippe an: '+t.n,loes:t.n};
 if(art=='name'){const f=misch(pNah(k,pPool(t.s,'alle')).slice(0,7)).slice(0,3);return f.length<3?null:{art,k,text:'Wie heißt die gelbe Struktur?',loes:t.n,opt:misch([t.n,...f.map(x=>TEILE[x].n)])}}
 if(art=='nerv'){const r=nervKurz(t),o=[];for(const x of[...misch(pNah(k,pPool('m',gr(t.r))).slice(0,30)),...misch(pPool('m','alle'))]){const n=nervKurz(TEILE[x]);if(n.length<60&&!wortgleich(n,r)&&!o.some(y=>wortgleich(n,y)))o.push(n);if(o.length==3)break}return o.length<3||r.length>90?null:{art,k,text:`Welcher Nerv innerviert den ${t.n}?`.replace('den Mm.','die Mm.'),loes:r,opt:misch([r,...o])}}
 if(art=='ansatz'){if(!t.a)return null;const o=[];for(const x of pNah(k,pPool('m',gr(t.r))).slice(0,30)){const a=TEILE[x].a;if(a&&a.length<110&&!aehnlich(a,t.a)&&!o.some(y=>aehnlich(a,y)))o.push(a);if(o.length==3)break}return o.length<3||t.a.length>120?null:{art,k,text:`Wo setzt der ${t.n} an?`.replace('setzt der Mm.','setzen die Mm.'),loes:t.a,opt:misch([t.a,...o])}}
 if(art=='bew'){const[g,n,,,H,N]=BEW[b],ja=new Set([...H,...N].map(nurKey)),r=nurKey(misch([...H])[0]),o=[];for(const x of[...misch([...new Set(BEW.filter(q=>q[0]==g).flatMap(q=>q[4].map(nurKey)))]),...pNah(r,pPool('m',gr(TEILE[r].r))).slice(0,12)])if(!ja.has(x)&&!o.includes(x)&&o.length<3)o.push(x);return o.length<3?null:{art,k:r,b,text:`Welcher Muskel ist ein Hauptmuskel dieser Bewegung? ${GEL.find(q=>q[0]==g)[1]}: ${n}`,loes:TEILE[r].n,opt:misch([r,...o].map(x=>TEILE[x].n))}}
}
const BREG={schulter:'ar',guertel:'ar',ell:'ar',uarm:'ar',hand:'ar',finger:'ar',daumen:'ar',huefte:'be',knie:'be',osg:'be',usg:'be',zehen:'be',rumpf:'ru',hals:'ko',kiefer:'ko'};
function pBauen(){const F=[],da=new Set(),plan=[];
 // Reihum aus den gewählten Bereichen, Muskeln bekommen die meisten Fragearten
 const je_=PW.s.flatMap(s=>s=='m'?[['m','name'],['m','nerv'],['m','find'],['m','bew'],['m','ansatz'],['m','nerv']]:[[s,'name'],[s,'find']]);while(plan.length<PRN)plan.push(...misch(je_));
 const vorrat={},zieh=s=>{if(!vorrat[s]?.length)vorrat[s]=misch(pPool(s,PW.r));return vorrat[s].pop()},bv=misch(BEW.map((_,i)=>i).filter(i=>PW.r=='alle'||BREG[BEW[i][0]]==PW.r));
 for(let v=0;F.length<PRN&&v<900;v++){const[s,art]=plan[v%plan.length],b=art=='bew'?bv.pop():null;if(art=='bew'&&b==null)continue;const k=art=='bew'?null:zieh(s);if(art!='bew'&&(!k||da.has(k+(v<300?'':art))))continue;const f=art=='bew'?pFrageBew(b):pFrage(art,k);if(!f||da.has(f.k+(v<300?'':f.art))||da.has(f.k+f.art))continue;da.add(f.k).add(f.k+f.art);F.push({...f,s:TEILE[f.k].s})}
 return misch(F)}
const pFrageBew=b=>pFrage('bew',nurKey(BEW[b][4][0]),b);
function pruefung(){if(PR&&!PR.fertig){pZeig();return}if(PR?.fertig){pEnde();return}pStart()}
function pRuhe(){solo=null;nur=null;wahl=null;weg=[];geist=false;schicht=0;for(const s in an)an[s]=+'kmb'.includes(s);regler();zeichne();schild('')}
function pStart(){PR=null;clearInterval(puhr);blattAuf('mittel');pRuhe();ort='ganz';fahr(bereich('ganz'),VORN);
 const best=PV.length?Math.max(...PV.map(v=>v.p)):0,ch=(l,an_,f)=>el('div',{class:'chips'},...l.map(([k,n])=>el('button',{textContent:n,'aria-pressed':String(an_(k)),onclick:()=>{f(k);pStart()}})));
 const n=PW.s.reduce((a,s)=>a+pPool(s,PW.r).length,0);
 $('pf').replaceChildren(el('h2',{textContent:'Prüfung'}),el('p',{style:'margin:6px 0 14px',textContent:'20 gemischte Fragen, ein Punkt pro Frage. Ob du richtig liegst, erfährst du erst am Ende. Bestanden ab 12 Punkten (60 %).'}),
  el('p',{class:'zw',textContent:'Bereich'}),ch(Object.entries(RG),k=>PW.r==k,k=>PW.r=k),el('p',{class:'zw',textContent:'Inhalt'}),ch(Object.entries(SYS),k=>PW.s.includes(k),k=>PW.s=PW.s.includes(k)?PW.s.filter(x=>x!=k):[...PW.s,k]),
  el('p',{class:'zw',textContent:'Zeit'}),ch([[0,'Ohne Zeit'],[10,'10 Minuten'],[20,'20 Minuten']],k=>PW.zeit==k,k=>PW.zeit=k),
  el('button',{class:'p',id:'pstart',style:'margin-top:16px;width:100%',disabled:n<4,textContent:n<4?'Bitte mehr Inhalt auswählen':'Prüfung starten',onclick:()=>{const F=pBauen();if(F.length<4){$('pstart').textContent='Zu wenig Fragen, bitte mehr auswählen';return}PR={F,A:Array(F.length).fill(null),i:0,t0:Date.now(),ende:PW.zeit?Date.now()+PW.zeit*6e4:0};clearInterval(puhr);puhr=setInterval(pTick,1000);pZeig()}}),
  ...(PV.length?[el('p',{class:'zw',style:'margin-top:20px',textContent:`Deine letzten Prüfungen, Bestwert ${best} %`}),el('div',{class:'verlauf'},...PV.slice(-10).map(v=>{const b=el('i',{class:v.p>=60?'b2':'b0',title:v.p+' %'});b.style.height=Math.max(4,v.p)+'%';return el('span',{},b,el('small',{textContent:v.p}))}))]:[]));oben()}
function pTick(){if(!PR||PR.fertig)return clearInterval(puhr);const u=$('puhr');if(PR.ende&&Date.now()>=PR.ende){pAbgeben(true);return}if(u)u.textContent=PR.ende?mmss(Math.ceil((PR.ende-Date.now())/1000))+' übrig':mmss(Math.floor((Date.now()-PR.t0)/1000))}
function pZeig(){if(PR.i>=PR.F.length)return pUebersicht();const f=PR.F[PR.i],t=TEILE[f.k];blattAuf(f.art=='find'?'klein':'mittel');
 if(f.art=='bew'){pRuhe();an.m=0;an.b=0;const g=GEL.find(q=>q[0]==BEW[f.b][0]);zeichne();fahr(gross(box(teile.filter(p=>g[5].includes(p.k)&&(p.d!='l'||beidseits(g[0]))))),V(...g[6]))}
 else{kulisse(f.k);const l=teile.filter(p=>p.k==f.k);if(f.art=='find'){if(PR.A[PR.i])wahl={k:PR.A[PR.i],alle:true};zeichne();fahr(bereich(ort),blick(l,t))}else{wahl={k:f.k,alle:true};zeichne();fahr(gross(box(rechts(f.k))),blick(l,t))}regler()}
 schild(f.art=='find'?f.text:'');pBlatt();oben()}
function pBlatt(){const f=PR.F[PR.i],a=PR.A[PR.i],letzte=PR.i==PR.F.length-1,b=el('div',{class:'balken'},el('i',{class:'b2'}));b.firstChild.style.width=(PR.i+1)/PR.F.length*100+'%';
 $('pf').replaceChildren(el('div',{class:'pkopf'},el('button',{textContent:'‹','aria-label':'Vorige Frage',disabled:PR.i==0,onclick:()=>{PR.i--;pZeig()}}),el('div',{},el('strong',{textContent:`Frage ${PR.i+1} von ${PR.F.length}`}),el('span',{id:'puhr',class:'mut'})),el('button',{class:a?'p':'',id:'pweiter',textContent:letzte?'Zur Abgabe':a?'Weiter':'Überspringen',onclick:()=>{PR.i++;pZeig()}})),b,
  el('h3',{style:'margin:14px 0 10px',textContent:f.text}),f.art=='find'?el('p',{id:'pmerk',textContent:a?'Gelb ist deine Auswahl. Du kannst sie noch ändern.':'Dreh den Körper und tippe die Struktur an.'}):el('div',{class:'liste'},...f.opt.map(o=>el('button',{textContent:o,'aria-pressed':String(a==o),onclick:()=>{PR.A[PR.i]=a==o?null:o;pBlatt()}}))));pTick()}
function pTippen(p){if(!PR||PR.fertig||PR.i>=PR.F.length||PR.F[PR.i].art!='find'||!p)return;PR.A[PR.i]=p.k;wahl={k:p.k,alle:true};zeichne();pBlatt()}
function pUebersicht(){pRuhe();blattAuf('mittel');const o=PR.A.filter(a=>!a).length;$('pf').replaceChildren(el('h2',{textContent:'Abgeben?'}),el('p',{style:'margin:6px 0 12px',textContent:o?`${o} ${o==1?'Frage ist':'Fragen sind'} noch offen (gestrichelt). Offene Fragen geben 0 Punkte.`:'Alle Fragen sind beantwortet. Tippe auf eine Nummer, um sie noch einmal anzusehen.'}),el('div',{class:'nummern'},...PR.F.map((_,i)=>el('button',{class:PR.A[i]?'da':'',textContent:i+1,'aria-label':`Frage ${i+1}, ${PR.A[i]?'beantwortet':'offen'}`,onclick:()=>{PR.i=i;pZeig()}}))),el('p',{id:'puhr',class:'mut',style:'margin-top:12px'}),el('button',{class:'p',style:'margin-top:8px;width:100%',textContent:'Prüfung abgeben',onclick:()=>pAbgeben(false)}));pTick();oben()}
const pRichtig=i=>{const f=PR.F[i],a=PR.A[i];return!!a&&(f.art=='find'?a==f.k||TEILE[a].n==f.loes:a==f.loes)};
function pAbgeben(zeitUm){clearInterval(puhr);PR.fertig=true;PR.um=zeitUm;PR.dauer=Math.round((Date.now()-PR.t0)/1000);PR.ok=PR.F.map((_,i)=>pRichtig(i));PR.punkte=PR.ok.filter(Boolean).length;
 // Falsches kommt als „nicht gewusst“ in den Lernstand, damit es beim Üben zuerst drankommt
 PR.F.forEach((f,i)=>{if(!PR.ok[i]&&f.art!='bew'){if(f.art=='find'&&PR.A[i]&&TEILE[PR.A[i]].s==f.s)verwechselt(f.k,PR.A[i]);werte(f.k,0)}});
 PV.push({t:Date.now(),p:Math.round(PR.punkte/PR.F.length*100),n:PR.F.length});PV=PV.slice(-30);try{localStorage.setItem(LSP,JSON.stringify(PV))}catch(e){}sichern();if(tab=='prf')pEnde()}
function pEnde(){pRuhe();blattAuf('gross');const n=PR.F.length,p=PR.punkte,q=Math.round(p/n*100),gut=q>=60,arten=[...new Set(PR.F.map(f=>f.art))],falsch_=PR.F.filter((f,i)=>!PR.ok[i]&&f.art!='bew'&&!/^(ph|d_)/.test(f.k));
 const zeig=(f,i)=>{location.hash='entd';geh('entd');waehle(f.k,null,true)};
 $('pf').replaceChildren(el('div',{class:'ergebnis '+(gut?'gut':'nicht')},el('strong',{textContent:`${p} von ${n} Punkten`}),el('span',{textContent:`${q} %, ${gut?'bestanden':'nicht bestanden'}`}),el('span',{class:'mut',textContent:(PR.um?'Die Zeit ist abgelaufen. ':'')+'Dauer '+mmss(PR.dauer)+' Minuten'})),
  el('p',{class:'zw',textContent:'Nach Frageart'}),...arten.map(a=>{const l=PR.F.map((f,i)=>[f,i]).filter(([f])=>f.art==a),r=l.filter(([,i])=>PR.ok[i]).length,b=el('div',{class:'balken'},el('i',{class:'b2'}));b.firstChild.style.width=r/l.length*100+'%';return el('div',{class:'teil'},el('span',{textContent:PART[a]}),b,el('span',{textContent:`${r} von ${l.length}`}))}),
  el('div',{class:'reihe',style:'margin-top:16px'},el('button',{class:'p',textContent:'Neue Prüfung',onclick:()=>pStart()}),falsch_.length?el('button',{textContent:`Fehler üben (${new Set(falsch_.map(f=>f.k)).size})`,onclick:()=>{const ks=[...new Set(falsch_.map(f=>f.k))];location.hash='name';geh('name');GF=null;Q=ks.map(k=>({k,art:'frei'}));qs=TEILE[ks[0]].s;R={};ges=Q.length;frage()}}):null),
  el('p',{class:'zw',style:'margin-top:18px',textContent:'Alle Fragen, tippen zum Ansehen'}),el('div',{class:'liste loes'},...PR.F.map((f,i)=>{const a=PR.A[i],da=a?(f.art=='find'?TEILE[a].n:a):'nicht beantwortet';return el('button',{class:PR.ok[i]?'ja':'nein',onclick:()=>zeig(f,i)},el('span',{class:'mut',textContent:`${i+1}. ${PR.ok[i]?'Richtig':'Falsch'}, ${PART[f.art]}`}),el('span',{textContent:f.art=='name'?'Wie heißt die gelbe Struktur?':f.text}),PR.ok[i]?el('strong',{textContent:f.loes}):el('span',{},'Du: '+da+' ',el('br'),el('strong',{textContent:'Richtig: '+f.loes})))})));oben()}
