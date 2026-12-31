// ---- Bewegungssimulator ----
// gelenke.dat enthält je Gelenk und Punkt ein Gewicht: 0 bleibt stehen, 1 dreht im ersten Gelenk mit, 2 auch im zweiten.
// Aus den Drehwinkeln entsteht pro Bild eine Tabelle mit 256 Drehungen je Kette, jeder Punkt nimmt seinen Eintrag.
let GD=null,BW={g:'ell',i:10,t:0,spiel:true,nerv:true,raten:false,auf:false,n:0,zeit:0,phase:0},verformt=new Map();
const gel=()=>GEL.find(g=>g[0]==BW.g),bew=()=>BW.eig||BEW[BW.i],bewegt=()=>tab=='bew'||tab=='gelk'&&!!BW.eig,nurKey=k=>k.split(/[:\/]/)[0];
// Teile eines Muskels aus key/02: Plätze in partes.js. Eigene Netze werden einzeln gefärbt, sonst färbt der Shader den Anteil (siehe punkte3d.js).
const teilNr=k=>(k.match(/\/(\d+)/)?.[1]||'').split('').map(Number),teilName=k=>teilNr(k).map(i=>PARS[nurKey(k)][i][0]),mitTeil=k=>TEILE[nurKey(k)].n+(teilNr(k).length?', '+teilName(k).join(' und '):'');
const beidseits=g=>['rumpf','hals','kiefer'].includes(g);
async function gelenkeLaden(){if(GD)return;GD=await gepackt('gelenke.dat',(o,g)=>nachAnzeige('Bewegungsdaten',o/(g||3e5))).finally(()=>nachAnzeige())}
const BHF='#d8392c',BNF='#e08a45',BRF='#94807c',BNV='#ffd54a';
const bEintrag=p=>{for(const[l,z]of[[bew()[4],2],[bew()[5],1]])for(const x of l){const k=nurKey(x),s=x.split(':')[1];if(k!=p.k||!(s?p.d==s||!p.d:beidseits(BW.g)||p.d!='l'))continue;const nr=teilNr(x),t=nr.length&&parsVon(p);if(!t||nr.includes(PARS[k].indexOf(t)))return[z,x]}return[0,null]},bAktiv=p=>bEintrag(p)[0];
// Anteil eines ungeteilten Netzes, der bei dieser Bewegung arbeitet: [von,bis]
const bAnteil=p=>{if(!ANTEIL[p.k]||versteckt())return null;for(const x of[...bew()[4],...bew()[5]])if(nurKey(x)==p.k){const n=teilNr(x);return n.length?[Math.min(...n),Math.max(...n)+1]:null}return null};
const bDabei=p=>(beidseits(BW.g)||p.d!='l')&&[...bew()[4],...bew()[5]].some(x=>teilNr(x).length&&nurKey(x)==p.k);
const bNerven=()=>new Set(bew()[4].flatMap(k=>nervenVon(nurKey(k))));
const versteckt=()=>BW.raten&&!BW.auf;
// Was im Reiter Bewegen zu sehen ist, wird von zustand() und farb() benutzt
function bZustand(p){const t=TEILE[p.k];if(t.s=='k')return nah(p)?1:.5;if(wahl&&wahl.k==p.k&&t.s=='m'&&(beidseits(BW.g)||p.d!='l')&&!versteckt()&&bAktiv(p)&&(!wahl.x||bEintrag(p)[1]==wahl.x))return 2;if(t.s=='m')return!versteckt()&&(bAktiv(p)||bDabei(p))||p.s>umg?1:0;if(t.s=='n')return BW.nerv&&!versteckt()&&BW.nv?.has(p.k)&&(beidseits(BW.g)||p.d!='l')?1:0;
 if(p.k=='lpat')return BW.g=='knie'&&p.d!='l'?1:0;if(p.k=='achi')return bew()[4].includes('gast')&&p.d!='l'&&!versteckt()?1:0;return 0}
// Knochen, die mit dem Gelenk nichts zu tun haben, werden durchsichtig
function nah(p){const r=TEILE[p.k].r;if(beidseits(BW.g)||BW.g=='schulter'||BW.g=='guertel')return true;if(p.d=='l')return false;return['ell','uarm','hand','finger','daumen'].includes(BW.g)?r=='ar'||r=='ha':r=='be'||r=='fu'||BW.g=='huefte'&&/^(sacr|L\d|d_L)/.test(p.k)}
function bBox(){const b=box(teile.filter(p=>gel()[5].includes(p.k)&&(p.d!='l'||beidseits(BW.g))));if(BW.g=='schulter')return armWeg();if(BW.g=='huefte'){b.max.z+=60;b.min.z+=190}if(BW.g=='knie')b.min.z+=60;if(BW.g=='ell')b.max.z-=20;return b.expandByScalar(BW.g=='kiefer'||BW.g=='finger'||BW.g=='daumen'?14:26)}
// Ausschnitt an der Schulter: der ganze Weg des Arms bis zum Unterarm
function armWeg(){const G=GELENKE[gel()[2]],b=new THREE.Box3(),q=new THREE.Box3(),M=new THREE.Matrix4();for(const t of[0,.5,1]){const T=tabelle(G,t);for(const[i,c,x]of G.l){const p=netz[i];if(c<0||!['hume','radi','scap'].includes(p?.k))continue;const o=Math.round(x/G.u*255)*12;M.set(...T.slice(o,o+12),0,0,0,1);b.union(q.copy(p.b).applyMatrix4(M))}}return b.expandByScalar(12)}
function bFarb(p){const t=TEILE[p.k];if(t.s=='n')return BNV;if(t.s!='m')return null;const a=versteckt()?0:bAktiv(p);return a==2?BHF:a==1?BNF:BRF}
const winkel=(e,t)=>{const a=bew()[2]||[],b=bew()[3]||[],x=h=>Array.isArray(h)?h:null,o={};for(const k of new Set([...Object.keys(a[e]||{}),...Object.keys(b[e]||{})])){const u=a[e]?.[k]||0,v=b[e]?.[k]||0;o[k]=x(u)||x(v)?[0,1,2,3].map(i=>(x(u)?u[i]:u)*(1-t)+(x(v)?v[i]:v)*t):u*(1-t)+v*t}return o};
const _q=new THREE.Quaternion(),_q2=new THREE.Quaternion(),_a=new THREE.Vector3(),_m=new THREE.Matrix4(),_m2=new THREE.Matrix4();
function tabelle(G,t){const n=G.c,T=new Float32Array(n*256*12);for(let c=0;c<n;c++){const P=G.p[c],W=P.map((_,h)=>winkel(h,t));for(let i=0;i<256;i++){const u=i/255*G.u;_m.identity();for(let h=0;h<P.length&&u>h;h++){const f=Math.min(1,u-h),w=W[h];_q.identity();let da=false;for(const a in G.a)if(w[a]){const g=Array.isArray(w[a])?w[a][c]:w[a];_q2.setFromAxisAngle(_a.fromArray(G.a[a]),g*f*Math.PI/180);_q.multiply(_q2);da=true}
   if(!da)continue;const p=P[h];_m2.makeRotationFromQuaternion(_q);_a.set(p[0],p[1],p[2]).applyQuaternion(_q);_m2.setPosition(p[0]-_a.x,p[1]-_a.y,p[2]-_a.z);_m.multiply(_m2)}
  const e=_m.elements,o=(c*256+i)*12;T[o]=e[0];T[o+1]=e[4];T[o+2]=e[8];T[o+3]=e[12];T[o+4]=e[1];T[o+5]=e[5];T[o+6]=e[9];T[o+7]=e[13];T[o+8]=e[2];T[o+9]=e[6];T[o+10]=e[10];T[o+11]=e[14]}}return T}
function pose(t){if(!GD)return;const G=GELENKE[gel()[2]],T=tabelle(G,t);BW.t=t;for(const[i,c,x]of G.l){const p=netz[i];if(!(p.z>0))continue;if(!verformt.has(p))verformt.set(p,null);
  if(c>=0){const o=(c*256+Math.round(x/G.u*255))*12;p.m.matrix.set(T[o],T[o+1],T[o+2],T[o+3],T[o+4],T[o+5],T[o+6],T[o+7],T[o+8],T[o+9],T[o+10],T[o+11],0,0,0,1);p.m.matrixWorldNeedsUpdate=true;continue}
  const g=p.m.geometry,A=g.attributes.position,B=g.attributes.normal;let r=verformt.get(p);if(!r){r={p:A.array.slice(),n:B.array.slice()};verformt.set(p,r);p.m.frustumCulled=false}const P=r.p,N=r.n,a=A.array,b=B.array,n=A.count,ket=G.c>1;
  for(let v=0,j=0;v<n;v++,j+=3){const w=GD[x+v],o=((ket?GD[x+n+v]:0)*256+w)*12,X=P[j],Y=P[j+1],Z=P[j+2],U=N[j],V_=N[j+1],W=N[j+2];a[j]=T[o]*X+T[o+1]*Y+T[o+2]*Z+T[o+3];a[j+1]=T[o+4]*X+T[o+5]*Y+T[o+6]*Z+T[o+7];a[j+2]=T[o+8]*X+T[o+9]*Y+T[o+10]*Z+T[o+11];b[j]=T[o]*U+T[o+1]*V_+T[o+2]*W;b[j+1]=T[o+4]*U+T[o+5]*V_+T[o+6]*W;b[j+2]=T[o+8]*U+T[o+9]*V_+T[o+10]*W}
  A.needsUpdate=true;B.needsUpdate=true;g.boundingSphere=null}
 const m=bew()[6+1],w=Math.round(m[0]+(m[1]-m[0])*t);if($('bgrad')){$('bgrad').textContent=(tab=='gelk'?Math.abs(w):w<0?'Gegenrichtung '+-w:w)+' Grad';if(document.activeElement!=$('bzeit')||BW.spiel)$('bzeit').value=t*100}mal()}
// Alles zurück in die Ausgangslage, bevor ein anderes Gelenk oder ein anderer Reiter drankommt
function streck(){for(const[p,r]of verformt){if(r){const g=p.m.geometry;g.attributes.position.array.set(r.p);g.attributes.normal.array.set(r.n);g.attributes.position.needsUpdate=g.attributes.normal.needsUpdate=true;g.computeBoundingSphere();p.m.frustumCulled=true}else{p.m.matrix.identity();p.m.matrixWorldNeedsUpdate=true}}verformt.clear()}
// Hin, kurz halten, zurück, kurz halten
const HIN=1500,HALT=650,HER=1100,PAUSE=450;let btakt=0;
function lauf(j){if(!bewegt()||!BW.spiel||document.hidden){btakt=0;return}const d=Math.min(60,j-(BW.zeit||j));BW.zeit=j;BW.phase=(BW.phase+d)%(HIN+HALT+HER+PAUSE);const p=BW.phase,s=x=>x*x*(3-2*x);pose(p<HIN?s(p/HIN):p<HIN+HALT?1:p<HIN+HALT+HER?1-s((p-HIN-HALT)/HER):0);btakt=requestAnimationFrame(lauf)}
function spiele(an_){BW.spiel=an_;const b=$('bplay');if(b){b.textContent=an_?'Pause':'Abspielen';b.setAttribute('aria-pressed',String(an_))}if(an_&&!btakt){BW.zeit=0;btakt=requestAnimationFrame(lauf)}}
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&bewegt()&&BW.spiel)spiele(true)});
async function bewegen(neuBlick=true){BW.eig=null;const g=gel(),[,n,,,H,N,x]=bew(),lauf_=++BW.n;streck();solo=null;wahl=null;weg=[];geist=false;schicht=0;farbe='natur';$('farbe').value='natur';for(const s in an)an[s]=+'km'.includes(s);BW.nv=bNerven();nur=new Set([...H,...N].map(nurKey));regler();zeichne();bSchild();
 bPanel();if(neuBlick||BW.g=='schulter')fahr(bBox(),V(...g[6]));
 try{if(!GD)$('bgrad').textContent='lädt';await gelenkeLaden()}catch(e){$('bgrad').textContent='Bewegungsdaten nicht geladen';return}if(lauf_!=BW.n||tab!='bew')return;BW.phase=0;BW.zeit=0;if(matchMedia('(prefers-reduced-motion:reduce)').matches)BW.spiel=false;pose(0);spiele(BW.spiel)}
// Alle Teile des gewählten Muskels: wer arbeitet hier, wer hilft, wer nicht
function teilStand(y){const[,,,,H,N]=bew(),in_=(l,i)=>l.some(x=>nurKey(x)==y&&(!teilNr(x).length||teilNr(x).includes(i)));return el('div',{class:'tst'},...PARS[y].map((q,i)=>{const a=in_(H,i)?2:in_(N,i)?1:0,d=el('span',{class:'punkt'});d.style.background=[BRF,BNF,BHF][a];return el('p',{},d,el('span',{},el('strong',{textContent:q[0]}),': '+['nicht beteiligt','hilft mit','arbeitet'][a],q[3]?el('small',{textContent:'Funktion: '+q[3]}):null))}))}
function bPanel(){const g=gel(),[,n,,,H,N,x]=bew(),zeig=!versteckt();
 const zeile=(k,haupt)=>{const y=nurKey(k),s=k.split(':')[1],t=TEILE[y],nr=teilNr(k),nv=[...new Set(nr.map(i=>PARS[y][i][4]).filter(Boolean))].join(', '),d=el('span',{class:'punkt'});d.style.background=haupt?BHF:BNF;const an_=wahl&&(wahl.x?wahl.x==k:wahl.k==y),kn=el('button',{'aria-pressed':String(!!an_),onclick:()=>{wahl=an_?null:{k:y,alle:true,x:k};wahl?schild(mitTeil(k)):bSchild();bPanel();zeichne()}},d,el('span',{class:'mn'},t.n+(s=='r'?' (rechts)':s=='l'?' (links)':''),nr.length?el('b',{class:'tn',textContent:teilName(k).join(', ')}):null,el('small',{textContent:nv||t.i})));return an_&&PARS[y]?el('div',{},kn,teilStand(y)):kn};
 const gr=el('output',{id:'bgrad'}),zt=el('input',{type:'range',id:'bzeit',min:0,max:100,value:BW.t*100,'aria-label':'Bewegung von Hand steuern',oninput:e=>{const v=+e.target.value/100;spiele(false);pose(v)}});
 $('bf').replaceChildren(el('div',{class:'chips roll'},...GEL.map(q=>el('button',{textContent:q[1],'aria-pressed':String(q[0]==BW.g),onclick:()=>{BW.g=q[0];BW.i=BEW.findIndex(b=>b[0]==q[0]);BW.auf=false;bewegen()}}))),
  el('div',{class:'chips roll zwei'},...BEW.map((b,i)=>b[0]!=BW.g?null:el('button',{textContent:b[1],'aria-pressed':String(i==BW.i),onclick:()=>{BW.i=i;BW.auf=false;bewegen(false)}}))),
  el('div',{class:'spieler'},el('button',{class:'p',id:'bplay',textContent:BW.spiel?'Pause':'Abspielen',onclick:()=>spiele(!BW.spiel)}),zt,gr),
  el('div',{class:'reihe'},el('button',{textContent:'Nerven','aria-pressed':String(BW.nerv),onclick:()=>{BW.nerv=!BW.nerv;bPanel();zeichne()}}),el('button',{textContent:'Erst raten','aria-pressed':String(BW.raten),onclick:()=>{BW.raten=!BW.raten;BW.auf=false;wahl=null;bSchild();bPanel();zeichne()}})),
  el('div',{class:'info'},el('h2',{textContent:g[1]+': '+n}),...(zeig?[el('p',{style:'margin-top:6px',textContent:x}),el('p',{class:'zw',textContent:'Hauptmuskeln und ihr Nerv'}),el('div',{class:'liste mus'},...H.map(k=>zeile(k,true))),...(N.length?[el('p',{class:'zw',textContent:'Helfen mit'}),el('div',{class:'liste mus'},...N.map(k=>zeile(k,false)))]:[]),BW.nerv&&!BW.nv.size?el('p',{class:'mut',style:'margin-top:10px',textContent:'Diese Nerven sind im 3D Modell nicht enthalten.'}):null].filter(Boolean):[el('p',{style:'margin:6px 0 12px',textContent:'Welche Muskeln machen diese Bewegung, und welche Nerven versorgen sie?'}),el('button',{class:'p',textContent:'Aufdecken',onclick:()=>{BW.auf=true;bSchild();bPanel();zeichne();blattAuf('mittel')}})])),
  el('p',{class:'mut',textContent:g[3]+'. '+g[4]+'. Die Darstellung ist vereinfacht.'}));const m=bew()[7];gr.textContent=Math.round(m[0]+(m[1]-m[0])*BW.t)+' Grad'}
// Beschriftung auf der Bühne: Bewegung und Hauptmuskeln, so sieht man sie auch bei kleinem Lernblatt
function bSchild(){schild(gel()[1]+': '+bew()[1]);if(!versteckt())$('schild').append(el('small',{textContent:bew()[4].map(k=>TEILE[nurKey(k)].n.replace(/^Mm?\. /,'')+(teilNr(k).length?' ('+teilName(k).join(', ')+')':'')).join(', ')}))}
function bTippen(p){if(!p||TEILE[p.k].s=='k')return p&&schild(TEILE[p.k].n);if(TEILE[p.k].s=='m'){{const x=bEintrag(p)[1];wahl=wahl?.k==p.k&&wahl.x==x?null:{k:p.k,alle:true,x}};wahl?schild(TEILE[p.k].n+(parsVon(p)?', '+parsVon(p)[0]:'')+': '+(parsVon(p)?.[4]||TEILE[p.k].i)):bSchild();bPanel();zeichne()}else schild(TEILE[p.k].n)}
