// ---- Bereich „Nerven“: Hautnerven, Dermatome, Plexus ----
const NTAB=['hgeb','derm','plex'],nervTab=()=>NTAB.includes(tab);
// k gewähltes Gebiet oder Nerv, pl Plexus, mu Muskeln dazu, neu: was nach einem Sprung hierher gewählt sein soll
const NS={k:null,pl:'bra',mu:false,neu:null};
const nZeile=id=>{for(const p of PLEXUS)for(const z of p.l)if(z[0]==id)return[p,z];return[null,null]},nFuerHaut=k=>{for(const p of PLEXUS)for(const z of p.l)if(z[7][0]==k||z[7].includes(k)&&z[0]!='isch')return z[0];return null};
const muskelnVon=re=>re?Object.keys(TEILE).filter(k=>TEILE[k].s=='m'&&re.test(TEILE[k].i)):[],KAU=/^N\. mandibularis/;
const hMuskeln=k=>k=='hq_v3'?muskelnVon(KAU):muskelnVon(/^hq_(cal|plm|pll)$/.test(k)?nZeile('tibi_')[1][8]:k=='hq_fsu'?/^N\. fibularis superficialis/:k=='hq_fpr'?/^N\. fibularis profundus/:/^hq_(sap|sur|csl)$/.test(k)?null:nZeile(nFuerHaut(k))[1]?.[8]);
// Gebiet farbig, dazu sein Nerv, bei Dermatomen die Kennmuskeln
function hautFokus(k,mehr=[]){const t=TEILE[k];an[t.s]=1;FOK={w:new Set([k]),n:new Set([...(t.nv||[]),...mehr.filter(x=>TEILE[x]?.s=='n')]),m:new Set([...(t.km||[]),...mehr.filter(x=>TEILE[x]?.s=='m')]),eins:k}}
// Zu welchem Hautgebiet gehört ein Nerv im 3D Modell? Für den Knopf in Entdecken
const nervZu=k=>{if(TEILE[k]?.s!='n'||!hautDa)return null;for(const p of PLEXUS)for(const z of p.l)if(z[9][0]==k)return z[0];return Object.keys(HAUT).find(h=>HAUT[h].nv[0]==k)||null};
// Von überall hierher: k ist ein Hautgebiet, ein Dermatom oder ein Nerv aus einem Plexus
function nZeig(k){const i=TEILE[k]?.s=='q'?'hgeb':TEILE[k]?.s=='d'?'derm':'plex';if(i=='plex')NS.pl=nZeile(k)[0].id;if(TEILE[k]&&RW!='ganz'&&!imOrt(k))setzOrt('ganz');NS.neu=k;if(tab==i){NS.k=k;NS.neu=null;nervSeite()}else hin(i)}
// Fehlt haut.dat, verschwinden Hautgebiete und Dermatome aus den Übungen, alles andere läuft weiter
function hautOhne(){for(const k in TEILE)if(istHaut(k))delete TEILE[k];for(let i=FAELLE.length;i--;)if(!FAELLE[i][7].every(k=>TEILE[k]))FAELLE.splice(i,1);delete SYS.q;delete SYS.d;PW.s=PW.s.filter(s=>s!='q'&&s!='d')}
// ---- Antippen: die ganze Haut reagiert, auch wo sie gerade durchsichtig ist
function nTreffe(x,y){if(!hautDa||tab=='plex'&&!FOK?.w.size)return null;strahl(x,y);const e=an.q?'q':'d';if(FOK&&tab=='plex'){const h=ray.intersectObjects(teile.filter(p=>p.z>=1&&!p.haut&&TEILE[p.k].s!='k').map(p=>p.m))[0];if(h)return h.object.userData.p}
 return ray.intersectObjects(teile.filter(p=>p.haut==e&&(tab!='plex'||FOK.w.has(p.k))).map(p=>p.m))[0]?.object.userData.p||null}
function nTippen(p){if(!p){if(NS.k){NS.k=null;nervSeite(false)}return}
 if(tab=='plex'){const t=TEILE[p.k];if(p.haut)return nZeig(p.k);if(t.s=='n'){const z=PLEXUS.flatMap(q=>q.l).find(z=>z[9][0]==p.k);if(z&&z[0]!=NS.k){NS.pl=nZeile(z[0])[0].id;NS.k=z[0];return nervSeite()}}wahl=t.s=='m'&&wahl?.k!=p.k?{k:p.k,alle:true}:null;zeichne();nSchild(wahl?t.n:null);return}
 if(!p.haut)return;NS.k=NS.k==p.k?null:p.k;nervSeite(!!NS.k)}
// ---- Farben der Nerven, passend zu ihrem Hautgebiet
const NF2={nplb:'#f2d15c',nssc:'#e58ac0',ndsc:'#b58be0',nthl:'#7ed0c4',nthd:'#c9d36a',npec:'#f0a07a',nilh:'#c9a27c',ngls:'#e8788a',nisc:'#f2d15c',nfic:'#6f86f5'};
const nervFarbe=k=>NF2[k]||HF[Object.keys(HAUT).find(h=>HAUT[h].nv[0]==k)]||'#f0d25a',idFarbe=z=>z[7].length&&z[0]!='isch'&&z[0]!='tibi_'&&z[0]!='fibu_'?HF[z[7][0]]:z[9].length?nervFarbe(z[9][0]):'#a79eb0';
// ---- Ausschnitt
const seiteR=ks=>{const l=teile.filter(p=>ks.includes(p.k)&&p.d!='l'&&!p.von);return l.length?l:teile.filter(p=>ks.includes(p.k)&&!p.von)};
function nBox(){if(!nervTab())return null;if(!FOK||FOK.alle&&!FOK.box)return bereich(ort);return FOK.box}
const NBL={fu:V(-.3,-.85,.5),ko:V(-.62,-.78,.06)};
function nFlug(){if(!FOK)return fahr(bereich(ort),(NBL[ort]||VORN).clone());const f=FOK;let r=VORN,l;
 if(f.alle){l=seiteR([...f.n]);f.box=gross(box(l));if(NS.pl=='cer'){f.box=gross(box(seiteR(['nomi','naur','ntrc','nscl','nans'])));return fahr(f.box,V(-.8,-.62,.06))}if(NS.pl=='sac')f.box.min.z=Math.max(f.box.min.z,430);return fahr(f.box,NS.pl=='sac'?HINT:V(-.35,-1,.08))}
 if(tab=='plex'&&!NS.k){f.box=gross(box(seiteR([...f.w])));return fahr(f.box,V(-.8,-.62,.06))}
 l=seiteR([...f.w,...(tab=='hgeb'&&!NS.mu?[]:f.m),...(tab=='plex'&&!f.w.size?f.n:[])]);if(!l.length)return;f.box=gross(box(l));const e=f.eins||[...f.w][0];if(e)r=hautBlick(e);else if(f.m.size){const m=[...f.m][0];r=blick(teile.filter(p=>p.k==m),TEILE[m])}fahr(f.box,r)}
// ---- Seite
const nPunkt=f=>{const d=el('span',{class:'punkt'});d.style.background=f;return d},nSchild=(t,u)=>{schild(t||'');if(t&&u)$('schild').append(el('small',{textContent:u}))};
const nUeben=(s,m)=>{qs=s;GF=null;nurSchwach=false;if(!menge().length)setzOrt('ganz');hin(m)};
const nFragen=ids=>{const von=tab,z=()=>hin(von);hListe(misch(ids).sort((a,b)=>rangF(a)-rangF(b)).slice(0,10),{weiter:()=>nFragen(ids),zurueck:z,name:'Zurück zu den Nerven'})};
const nBlaettern=(l,alle)=>{const w=d=>{const i=l.indexOf(NS.k);NS.k=l[(i+d+l.length)%l.length];nervSeite()};return el('div',{class:'reihe blatt'},el('button',{textContent:'‹','aria-label':'Zurück',onclick:()=>w(-1)}),el('button',{class:'weit',textContent:alle,onclick:()=>{NS.k=null;nervSeite()}}),el('button',{textContent:'›','aria-label':'Weiter',onclick:()=>w(1)}))};
const nSchalter=(t,an_,f)=>el('button',{textContent:t,'aria-pressed':String(!!an_),onclick:f});
function nervSeite(flug=true){const S_=$('nf');solo=null;nur=null;wahl=null;weg=[];geist=false;schicht=0;FOK=null;farbe='natur';$('farbe').value='natur';for(const s in an)an[s]=0;frei=false;ort={ha:'ar',fu:'be'}[RW]&&NS.k?RW:RW;
 if(!hautDa){an.k=1;an.n=1;regler();zeichne();S_.replaceChildren(el('h2',{textContent:'Nerven'}),el('p',{style:'margin-top:8px',textContent:'Die Hautkarte konnte nicht geladen werden. Lade die Seite bitte neu.'}));return}
 (tab=='plex'?plexSeite:hautSeite)(S_);regler();zeichne();if(flug)nFlug();blatt.scrollTop=0}
// Hautnerv und Dermatom gehören zusammen, wenn sie ein Segment teilen. Was sich nur am Rand berührt, würde verwirren.
const REIHE=[['C',8],['Th',12],['L',5],['S',5]].flatMap(([b,n])=>[...Array(n)].map((_,i)=>b+(i+1))),segWeite=t=>{const i=(t.match(/(C|Th|L|S)\d+/g)||[]).map(x=>REIHE.indexOf(x));return i.length?[Math.min(...i),Math.max(...i)]:null};
function gemeinsam(q,d){const a=segWeite(HAUT[q].sg),b=segWeite(DERM[d].n);return a&&b?b[1]>=a[0]&&b[0]<=a[1]:q=='hq_dor'?!!b:!b}
// ---- Hautnerven und Dermatome
function hautSeite(S_){const d=tab=='derm',s=d?'d':'q',T=d?DERM:HAUT,alle=Object.keys(T).filter(k=>k!='phtrig'),k=NS.k;an[s]=1;
 if(k){const t=TEILE[k],mu=d?[]:hMuskeln(k),id=d?null:nFuerHaut(k),gl=d?[]:alle.filter(x=>x!=k&&t.nv.length&&!t.nv.includes('nilh')&&TEILE[x].nv[0]==t.nv[0]),hier=(HLAGE[k].x||[]).filter(x=>d?gemeinsam(x,k):gemeinsam(k,x));hautFokus(k);if(NS.mu)for(const m of mu)FOK.m.add(m);
  nSchild(t.n,d?t.lp:t.sg);const spr=(l)=>el('div',{class:'chips'},...l.map(x=>el('button',{onclick:()=>nZeig(x)},nPunkt(hautFarbe(x)),TEILE[x].kz&&TEILE[x].s=='q'?TEILE[x].n:TEILE[x].n)));
  S_.replaceChildren(nBlaettern(k=='phtrig'?['phtrig']:alle,d?'Alle Dermatome':'Alle Hautnerven'),el('div',{class:'info',style:'margin-top:14px'},el('h2',{textContent:t.n}),standText(k)?el('p',{class:'mut stand',textContent:'Lernstand: '+standText(k)}):null,felder(t),
    el('div',{class:'reihe',style:'margin-top:14px'},kartenZu(k).length&&k!='phtrig'?el('button',{class:'p',textContent:'Frag mich dazu',onclick:()=>hEinzeln(k)}):null,mu.length?nSchalter('Muskeln dazu',NS.mu,()=>{NS.mu=!NS.mu;nervSeite()}):null,id?el('button',{textContent:'Im Plexus zeigen',onclick:()=>nZeig(id)}):null)),
   gl.length?el('p',{class:'zw',textContent:'Derselbe Nerv versorgt auch'}):'',gl.length?spr(gl):'',
   hier.length?el('p',{class:'zw',textContent:d?'Diese Hautnerven liegen hier':'Diese Dermatome liegen hier'}):'',hier.length?spr(hier):'');return}
 nSchild(d?'Dermatome':'Hautnerven');
 const im=alle.filter(x=>imOrt(x)),l=im.length?im:alle,kern=l.filter(istKern),rest=l.filter(x=>!istKern(x)),zeile=x=>el('button',{onclick:()=>{NS.k=x;nervSeite()}},nPunkt(hautFarbe(x)),el('span',{class:'mn'},TEILE[x].n,el('small',{textContent:d?TEILE[x].lp+(TEILE[x].kt?'. '+TEILE[x].kt:''):TEILE[x].sg+'. '+TEILE[x].g}))),ids=[...l.filter(istKern).flatMap(faktenVon),...FAELLE.filter(f=>istNervF(f)&&f[7].some(x=>l.includes(x))).map(f=>'fall|'+f[0])];
 S_.replaceChildren(el('h2',{textContent:d?'Welches Segment ist das?':'Welcher Nerv ist das?'}),el('p',{class:'mut',style:'margin-top:4px',textContent:(RW=='ganz'?'':RWN[RW]+'. ')+(d?'Ein Dermatom ist die Haut, die zu einer Rückenmarkswurzel gehört. Tippe am Körper auf eine Farbe.':'Jede Farbe ist ein Hautnerv. Tippe am Körper darauf.')}),
  el('div',{class:'reihe',style:'margin-top:12px'},el('button',{class:'p',textContent:'Finden üben',onclick:()=>nUeben(s,'find')}),el('button',{class:'p',textContent:'Benennen üben',onclick:()=>nUeben(s,'name')}),ids.length?el('button',{textContent:'Fragen',onclick:()=>nFragen(ids)}):null,nSchalter('Namen am Körper',HNAM,e=>{HNAM=!HNAM;e.currentTarget.setAttribute('aria-pressed',String(HNAM));mal()})),
  el('p',{class:'zw',textContent:'Das Wichtigste'}),el('div',{class:'liste mus'},...(kern.length?kern:l).map(zeile)),
  kern.length&&rest.length?el('details',{class:'mehrinfo'},el('summary',{textContent:d?'Die übrigen Dermatome':'Vertiefung'}),el('div',{class:'liste mus'},...rest.map(zeile))):'',
  el('details',{class:'mehrinfo'},el('summary',{textContent:'Wurzel oder Nerv?'}),wurzelNerv()),el('p',{class:'mut',textContent:d?'Benachbarte Dermatome überlappen, deshalb zeichnet jedes Buch die Grenzen etwas anders. Verlass dich auf die Leitpunkte in der Liste.':'Am Rand überlappen die Gebiete. Geprüft wird deshalb im Testfeld, das nur ein Nerv versorgt. Du siehst es, wenn du einen Nerv auswählst.'}))}
// Die Frage hinter beiden Karten: Sitzt der Schaden an der Wurzel oder weiter außen am Nerv?
const wurzelNerv=()=>el('div',{class:'info'},el('p',{textContent:'Eine Wurzel versorgt einen Streifen Haut und Teile mehrerer Muskeln. Ein Nerv enthält mehrere Wurzeln und versorgt ein eigenes Feld.'}),el('dl',{},...[['Kleinfinger taub','C8: auch der Unterarm innen ist taub. N. ulnaris: nur die Hand.','dm_c8'],['Daumen taub','C6: auch der Unterarm außen, Bizepssehnenreflex schwach. N. medianus: Zeige und Mittelfinger dazu, der Unterarm ist normal.','dm_c6'],['Fuß hebt nicht','L5: auch M. gluteus medius und M. tibialis posterior schwach. N. fibularis communis: beide normal.','dm_l5'],['Unterschenkel innen taub','L4: Patellarsehnenreflex schwach. N. saphenus: Reflex und Kraft normal.','dm_l4']].map(([a,b,k])=>el('div',{},el('dt',{textContent:a}),el('dd',{},b+' ',el('button',{class:'klein',textContent:TEILE[k].n+' zeigen',onclick:()=>nZeig(k)}))))));
// ---- Plexus
const plx=()=>PLEXUS.find(p=>p.id==NS.pl);
function plexSeite(S_){an.q=1;const p=plx(),k=NS.k;
 if(k&&BRAN[k]){const[n,w,x]=BRAN[k],ner=nachUnten(k),l=ner.map(i=>nZeile(i)[1]);FOK={w:new Set(l.flatMap(z=>z[7])),n:new Set([...l.flatMap(z=>z[9]),'nplb']),m:new Set()};nSchild(n,w);
  S_.replaceChildren(nBlaettern(['ts','tm','ti','fl','fm','fp'],p.n),schema(k),el('div',{class:'info',style:'margin-top:14px'},el('h2',{textContent:n}),el('dl',{},feld_('Wurzeln',w),feld_('Merke',x),el('div',{},el('dt',{textContent:'Fasern gehen in'}),el('dd',{},nChips(l))))));return}
 if(k){const z=nZeile(k)[1],mu=muskelnVon(z[8]);FOK={w:new Set(z[7]),n:new Set(z[9]),m:new Set(mu),eins:z[7][0]};nSchild(z[1],segText(z[2],z[3]));
  const mt=[...new Set(mu.map(m=>TEILE[m].n))],haut_=z[7].length?el('div',{},el('dt',{textContent:z[7].length==1?'Hautgebiet':'Hautgebiete'}),el('dd',{class:'chips',style:'margin-top:5px'},...z[7].map(h=>el('button',{onclick:()=>nZeig(h)},nPunkt(hautFarbe(h)),TEILE[h].n)))):null,
   musk=mt.length?el('div',{},el('dt',{textContent:mt.length==1?'Muskel':'Muskeln'}),el('dd',{},mt.length>8?gruppiert(mu):mt.join(', '))):feld_('Muskeln','Keine, rein sensibel');
  S_.replaceChildren(nBlaettern(p.l.map(q=>q[0]),p.n),p.id=='bra'?schema(k):'',el('div',{class:'info',style:'margin-top:14px'},el('h2',{textContent:z[1]}),
   el('dl',{},feld_('Segmente',segText(z[2],z[3])),feld_('Herkunft',z[4]),feld_('Weg und Engstelle',z[5]),musk,feld_('Ausfall',z[6]),haut_),nFrag(z)));return}
 const l3=[...new Set(p.l.flatMap(z=>z[9]))];if(p.id=='bra')l3.unshift('nplb');if(l3.length)FOK={w:new Set(),n:new Set(l3),m:new Set(),alle:true};else FOK={w:new Set(p.l.flatMap(z=>z[7])),n:new Set(),m:new Set(p.l.flatMap(z=>muskelnVon(z[8]))),eins:null};
 nSchild(p.n,p.w);const ids=FAELLE.filter(f=>istNervF(f)&&(f[0]=='x_s_'||p.l.some(z=>f[0]=='x_s_'+z[0]||f[0]=='x_f_'+z[0]||z[9].some(n=>f[7].includes(n))||z[7].some(n=>f[7].includes(n))))).map(f=>'fall|'+f[0]);
 S_.replaceChildren(el('div',{class:'viert'},...PLEXUS.map(q=>nSchalter(q.n.replace('Plexus ','').replace(/^./,c=>c.toUpperCase()),q==p,()=>{NS.pl=q.id;NS.k=null;nervSeite()}))),el('h2',{style:'margin-top:14px',textContent:p.n+', '+p.w}),el('p',{style:'margin-top:6px',textContent:p.x}),
  p.id=='bra'?schema(null):'',el('p',{class:'zw',textContent:p.id=='bra'?'Alle Nerven und ihre Segmente':'Nerven und ihre Segmente'}),balken(p),el('div',{class:'info',style:'margin-top:14px'},el('p',{class:'zw',textContent:'Merke'}),el('p',{textContent:p.e})),
  ids.length?el('button',{class:'p',style:'margin-top:14px;width:100%',textContent:'Diesen Plexus abfragen',onclick:()=>nFragen(ids)}):'')}
const feld_=(n,x)=>x?el('div',{},el('dt',{textContent:n}),el('dd',{textContent:x})):null,nChips=l=>el('div',{class:'chips',style:'margin-top:5px'},...l.map(z=>el('button',{onclick:()=>{NS.k=z[0];nervSeite()}},nPunkt(idFarbe(z)),z[1])));
const nFrag=z=>{const ids=FAELLE.filter(f=>f[0]=='x_s_'+z[0]||f[0]=='x_f_'+z[0]||(z[9][0]||z[7][0])&&f[7].slice(0,2).some(k=>k==z[9][0]||z[7].includes(k))).slice(0,8).map(f=>'fall|'+f[0]);return ids.length?el('button',{class:'p',style:'margin-top:14px',textContent:'Frag mich dazu',onclick:()=>hListe(ids,{zurueck:()=>nZeig(z[0]),name:'Zurück zu den Nerven'})}):null};
// Viele Muskeln nach Gruppen geordnet, damit die Liste lesbar bleibt
function gruppiert(mu){const G={};for(const m of mu){const g=GRUPPEN.flatMap(r=>r[2]).find(g=>g[2].includes(m))?.[0]||'Weitere';(G[g]??=[]).push(TEILE[m].n.replace(/^Mm?\. /,''))}return el('div',{},...Object.entries(G).map(([g,l])=>el('p',{style:'margin:0 0 5px'},el('strong',{textContent:g+': '}),[...new Set(l)].join(', '))))}
// Balken: Spalten sind Segmente, jede Zeile ein Nerv
function balken(p){const n=p.b-p.v+1,sp=SEG.slice(p.v,p.b+1),a=Math.min(...p.l.map(z=>SEG.indexOf(z[2])),p.v),e=Math.max(...p.l.map(z=>SEG.indexOf(z[3])),p.b),S2=SEG.slice(a,e+1),w=S2.length;
 return el('div',{class:'seg'},el('div',{class:'segk'},el('span',{}),el('div',{},...S2.map(s=>el('i',{textContent:s})))),...p.l.map(z=>{const x=S2.indexOf(z[2]),y=S2.indexOf(z[3]),b=el('b',{});b.style.cssText=`left:${x/w*100}%;width:${(y-x+1)/w*100}%;background:${idFarbe(z)}`;const g=el('div',{},b);g.style.backgroundSize=100/w+'% 100%';return el('button',{class:z[10]?'':'neben',onclick:()=>{NS.k=z[0];nervSeite()}},el('span',{textContent:z[1]}),g)}))}
// Schema des Plexus brachialis: Wurzeln, Trunci, Faszikel, Nerven. Antippen zeigt den Weg der Fasern
const SX={C5:[7,24],C6:[7,66],C7:[7,120],C8:[7,174],Th1:[7,216],ts:[30,45],tm:[30,120],ti:[30,195],fp:[56,45],fl:[56,120],fm:[56,195],axil:[86,14],radi_:[86,58],musc:[86,102],medi:[86,146],ulna_:[86,202]},SW={w:12,t:18,f:20,n:27},SN={C5:'C5',C6:'C6',C7:'C7',C8:'C8',Th1:'Th1',ts:'superior',tm:'medius',ti:'inferior',fp:'posterior',fl:'lateralis',fm:'medialis',axil:'Axillaris',radi_:'Radialis',musc:'Musculo\u00adcutaneus',medi:'Medianus',ulna_:'Ulnaris'};
function nachUnten(k){const s=new Set(),lauf_=x=>{for(const y of BRA[x]||[]){if(!BRA[y])s.add(y);lauf_(y)}};lauf_(k);return[...s]}
function schema(k){const vor=new Set(),nach=new Set(),V_=x=>{for(const a in BRA)if(BRA[a].includes(x)&&!vor.has(a+x)){vor.add(a+x);vor.add(a);V_(a)}},N_=x=>{for(const y of BRA[x]||[]){nach.add(x+y);nach.add(y);N_(y)}};
 // Nur Wurzeln zeigen, die der Nerv wirklich führt
 const z=k&&!BRAN[k]?nZeile(k)[1]:null,fuehrt=r=>!z||SEG.indexOf(r)>=SEG.indexOf(z[2])&&SEG.indexOf(r)<=SEG.indexOf(z[3]);if(k){V_(k);if(BRAN[k])N_(k)}
 const an_=x=>x==k||(vor.has(x)||nach.has(x))&&(!/^(C\d|Th1)$/.test(x)||fuehrt(x)),linie=(a,b)=>{const[x,y]=SX[a],[u,v]=SX[b],h=(vor.has(a+b)||nach.has(a+b))&&an_(a)&&an_(b);return`<path class="${h?'an':''}" d="M${x} ${y+16}C${(x+u)/2} ${y+16} ${(x+u)/2} ${v+16} ${u} ${v+16}"/>`};
 const li=[];for(const a in BRA)for(const b of BRA[a])if(SX[a]&&SX[b])li.push([a,b]);const svg=`<svg viewBox="0 0 100 252" preserveAspectRatio="none" aria-hidden="true">${li.map(([a,b])=>linie(a,b)).sort((a,b)=>a.includes('"an"')-b.includes('"an"')).join('')}</svg>`;
 const b=Object.keys(SX).map(x=>{const[X,Y]=SX[x],art=/^(C|Th)/.test(x)?'w':x[0]=='t'?'t':/^f[plm]$/.test(x)?'f':'n',e=el(art=='w'?'span':'button',{class:'k '+art+(k?an_(x)?' an':' aus':''),textContent:SN[x],...(art=='w'?{}:{'aria-pressed':String(x==k),'aria-label':BRAN[x]?BRAN[x][0]:nZeile(x)[1][1],onclick:()=>{NS.k=NS.k==x?null:x;nervSeite()}})});e.style.cssText=`left:${X-SW[art]/2}%;top:${Y}px;width:${SW[art]}%`+(art=='n'?`;--nf:${idFarbe(nZeile(x)[1])}`:'');return e});
 const w=el('div',{class:'schema'},el('div',{class:'skopf'},...[['Wurzeln',7],['Trunci',30],['Faszikel',56],['Nerven',86]].map(([t,x])=>{const s=el('span',{textContent:t});s.style.left=x+'%';return s}))),q=el('div',{class:'sbild',innerHTML:svg});q.append(...b);w.append(q);return w}
