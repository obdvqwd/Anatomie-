// ---- Haut am 3D Körper: Hautgebiete der Nerven und Dermatome ----
// haut.dat enthält die rechte Hälfte einer neutralen Figur, die linke entsteht durch Spiegeln. Jedes Gebiet ist ein eigenes Teil wie Knochen und Muskeln: antippen, finden, benennen, prüfen.
// Zwei Ebenen liegen auf derselben Fläche: q Hautnerven, d Dermatome. Zu sehen ist immer nur eine.
SYS.q='Hautgebiete';SYS.d='Dermatome';an.q=0;an.d=0;
const HAUTF='#d8c8cb',istHaut=k=>{const s=TEILE[k]?.s;return s=='q'||s=='d'};let hautDa=false;
async function hautDaten(){return gepackt('haut.dat')}
function hautBauen(b){const kl=b[0]|b[1]<<8,K=JSON.parse(new TextDecoder().decode(b.subarray(4,4+kl))),n=K.p,m=K.d*3,SC=1690/65535,LO=[-330,-240,-14];let o=4+kl;
 const lies=(c,f)=>{let w=0;for(let i=0;i<c;i++){const z=b[o+i]|b[o+c+i]<<8;w=w+(z>>>1^-(z&1))&65535;f(i,w)}o+=2*c};
 const P=new Float32Array(n*3),N=new Float32Array(n*3),I=new Uint16Array(m),q=[new Float32Array(n),new Float32Array(n)];
 for(let a=0;a<3;a++)lies(n,(i,w)=>P[i*3+a]=w*SC+LO[a]);for(let a=0;a<2;a++)lies(n,(i,w)=>q[a][i]=w/2047.5-1);
 for(let i=0;i<n;i++){let x=q[0][i],y=q[1][i];const z=1-Math.abs(x)-Math.abs(y);if(z<0){const u=x;x=(1-Math.abs(y))*(u<0?-1:1);y=(1-Math.abs(u))*(y<0?-1:1)}const l=Math.hypot(x,y,z)||1;N[i*3]=x/l;N[i*3+1]=y/l;N[i*3+2]=z/l}
 {let h=0;for(let i=0;i<m;i++){const z=b[o+i]|b[o+m+i]<<8;I[i]=h-z;if(!z)h++}o+=2*m}
 // ex: Schatten in Falten, Abstand zur Grenze (mm mal 20)
 const E={q:new Uint8Array(n*4),d:new Uint8Array(n*4)};for(let i=0;i<n;i++){E.q[i*4]=E.d[i*4]=b[o+i];E.q[i*4+1]=b[o+n+i];E.d[i*4+1]=b[o+2*n+i]}
 const A=(x,s,q_)=>new THREE.BufferAttribute(x,s,q_),spiegel=x=>{const y=x.slice();for(let i=0;i<y.length;i+=3)y[i]=-y[i];return y},ex={q:A(E.q,4,true),d:A(E.d,4,true)};
 const S_=[['r',A(P,3),A(N,3)],['l',A(spiegel(P),3),A(spiegel(N),3)]],L={q:K.q.map(()=>[]),d:K.dm.map(()=>[])};let v=0;for(const[x,y,c]of K.b){L.q[x].push([v,c*3]);L.d[y].push([v,c*3]);v+=c*3}
 for(const e of['q','d'])L[e].forEach((T,j)=>{const k=(e=='q'?K.q:K.dm)[j];if(!TEILE[k]||!T.length)return;const R=new Uint16Array(T.reduce((s,t)=>s+t[1],0));let w=0;for(const[s,c]of T){R.set(I.subarray(s,s+c),w);w+=c}
  const Q=R.slice();for(let i=0;i<Q.length;i+=3){const t=Q[i];Q[i]=Q[i+1];Q[i+1]=t}
  for(const[d,p_,n_]of S_){const g=new THREE.BufferGeometry(),B=new THREE.Box3(),u=V(0,0,0),a=p_.array;g.setAttribute('position',p_);g.setAttribute('normal',n_);g.setAttribute('ex',ex[e]);g.setAttribute('fa',p_);const id=d=='r'?R:Q;g.setIndex(A(id,1));
   for(let i=0;i<id.length;i++)B.expandByPoint(u.set(a[id[i]*3],a[id[i]*3+1],a[id[i]*3+2]));g.boundingBox=B;g.boundingSphere=B.getBoundingSphere(new THREE.Sphere());
   const p={k,d,s:0,haut:e,b:B,grob:g};p.m=new THREE.Mesh(g);p.m.matrixAutoUpdate=false;p.m.visible=false;p.m.userData.p=p;teile.push(p);szene.add(p.m)}});hautDa=true}
// ---- Farben. Nerven wie überall in der App, nur etwas weicher. Dermatome: Hals blau, Brust grün, Lende orange, Kreuzbein rosa
const HF={hq_v1:'#6d8df5',hq_v2:'#a77be8',hq_v3:'#6a49c9',hq_oma:'#8cc63f',hq_omi:'#c06fd0',hq_aur:'#9c36b5',hq_trc:'#d6a0e0',hq_scl:'#b257c6',hq_axi:'#f08c00',hq_rbr:'#58b368',hq_rab:'#3f9f50',hq_rsu:'#2f9e44',hq_muc:'#0c8599',hq_med:'#e0a800',hq_uln:'#1c7ed6',hq_cbm:'#e06f98',hq_cam:'#c2255c',hq_int:'#93a3b8',hq_dor:'#8cbf4d',hq_ihy:'#c9a27c',hq_iin:'#a9744f',hq_gef:'#e2b48c',hq_cfl:'#d9558a',hq_fem:'#3f97e8',hq_sap:'#7cc0f5',hq_obt:'#e8890c',hq_cfp:'#12a0a8',hq_clu:'#a5cf6a',hq_pud:'#0b7285',hq_csl:'#8fa2f2',hq_fsu:'#4263eb',hq_fpr:'#2b3fae',hq_sur:'#c9b037',hq_cal:'#4fc096',hq_plm:'#17a673',hq_pll:'#0a7a58',
 phtrig:'#bfb3c4',dm_c2:'#8f7fd6',dm_c3:'#6f8fe0',dm_c4:'#a3a5f2',dm_c5:'#5b7fd0',dm_c6:'#86b4ef',dm_c7:'#4f93c9',dm_c8:'#8fcfe8',dm_l1:'#eeb04f',dm_l2:'#f6d07f',dm_l3:'#e8954a',dm_l4:'#f3bd6a',dm_l5:'#dc7c42',dm_s1:'#e0688a',dm_s2:'#f2a0b4',dm_s3:'#dd7b98',dm_s4:'#c4597b'};
for(let i=1;i<13;i++)HF['dm_t'+i]=i%2?'#63b797':'#a3dabd';
const hautTon={};function hautFarbe(k){return hautTon[k]??='#'+new THREE.Color(HF[k]||HAUTF).lerp(new THREE.Color(HAUTF),.16).getHexString()}
// ---- Was ist im Blick? w Hautgebiete, n Nerven, m Muskeln. Der übrige Körper wird dann zu Glas.
let FOK=null;const fokus=()=>an.q||an.d?FOK:null;
// Stumme Karte: beim Üben und in der Prüfung verraten die Farben nichts
const stumm=()=>tab=='find'||tab=='name'||tab=='prf'||tab=='wiss';
// Mit dem Schichtenregler kommen die Muskeln unter die Haut dazu, die Farben werden dann durchsichtig
const mitMusk=()=>an.m&&schicht<9&&!stumm();
function hautZustand(p){const t=TEILE[p.k],e=an.q?'q':'d',f=FOK;
 if(p.haut){if(p.haut!=e)return 0;if(f)return f.w.has(p.k)?1:.5;if(wahl&&wahl.k==p.k)return 2;return nur?nur.has(p.k)?1:.5:1}
 if(p.von||p.ort)return 0;if(mitMusk()&&t.s=='m')return wahl?.k==p.k?2:p.s&&p.s<=schicht&&!f?.m.has(p.k)?0:1;if(!f)return t.s=='k'&&(nur||mitMusk())?1:0;
 return t.s=='n'?f.n.has(p.k)?f.alle?1:2:0:t.s=='m'?f.m.has(p.k)?wahl?.k==p.k?2:1:0:t.s=='k'?knNah(p.k,f)?1:.5:0}
// Knochen in der Nähe sind fest, der Rest des Skeletts wird durchsichtig
function knNah(k,f){const t=TEILE[k];if(f.nah===undefined){const r=new Set([...f.w,...f.m,...f.n].map(k=>TEILE[k]?.r));f.nah=f.alle||!f.w.size&&!f.m.size?null:new Set([...r].flatMap(x=>({ar:['ar','ha'],ha:['ar','ha'],be:['be','fu'],fu:['be','fu']})[x]||[x]))}return!f.nah||f.nah.has(t.r)||k=='sacr'&&f.nah.has('be')||k=='coxa'&&f.nah.has('ru')}
function hautMat(p,z){return z==2?mat('#f7c41f',15,false,null,true):z==.5?mat('#cdbbe6',4):fokus()||mitMusk()?mat(hautFarbe(p.k),16):mat(stumm()?HAUTF:hautFarbe(p.k),15)}
function testFelder(){const l=FOK&&(an.q||an.d)&&HTEST[FOK.eins]||[];LICHT.tst.value.forEach((v,i)=>l[i]?v.set(l[i][0],l[i][1],l[i][2],l[i][6]):v.set(0,0,0,0))}
// Blick auf ein Hautgebiet
const hautBlick=k=>V(...HLAGE[k].b);
// ---- Namen auf der Haut und das Testfeld ----
const hk_=el('div',{id:'hnam','aria-hidden':'true',hidden:true});bu.append(hk_);let HNAM=true;
const _hv=new THREE.Vector3(),_hn=new THREE.Vector3(),_hs=new THREE.Vector3();
// Ist die Stelle aus der Richtung (x,y,z) frei zu sehen oder liegt etwas vom Körper davor? Je Würfelseite 5 mal 5 Felder, berechnet beim Bau von hautlage.js
function hFrei(h,x,y,z){const a=Math.abs(x),b=Math.abs(y),c=Math.abs(z);let f,u,v;if(a>=b&&a>=c){f=x>0?0:1;u=y/a;v=z/a}else if(b>=c){f=y>0?2:3;u=x/b;v=z/b}else{f=z>0?4:5;u=x/c;v=y/c}
 const i=f*25+Math.min(4,(v+1)*2.5|0)*5+Math.min(4,(u+1)*2.5|0);return parseInt(h[i>>2],16)>>(i&3)&1}
// Wo Knöpfe und Überschrift liegen, stehen keine Namen. Alle halbe Sekunde neu gemessen
let hkR=[],hkT=-1e3;
function sperre(){const t=performance.now();if(t-hkT>500){hkT=t;const b=cv.getBoundingClientRect();hkR=[...$('steuer').children,$('schichtbox'),$('karte'),$('schild'),...(schmal.matches?document.querySelector('header').children:[])].map(e=>e.getBoundingClientRect()).filter(r=>r.width).map(r=>[r.left-b.left-2,r.top-b.top-2,r.right-b.left+2,r.bottom-b.top+2])}return hkR}
function hautBild(){const e=an.q?'q':an.d?'d':'',f=fokus(),W=cv.clientWidth,H=cv.clientHeight,L=[];if(!hautDa||!e||stumm()&&!f||tab=='bew'||fahrt&&schmal.matches){hk_.hidden=true;return}
 const px=H/(2*Math.tan(kam.fov*Math.PI/360)),da=[...sperre()],gr=e=='d'?schmal.matches?11.5:13:schmal.matches?11:12.5,h_=gr+5,frei_=(x,y,w,h)=>!da.some(r=>x<r[2]&&x+w>r[0]&&y<r[3]&&y+h>r[1]);
 // l: Ort, Richtung, freier Platz, halbe Breite. s: Körperseite
 const lege=(l,s,b)=>{_hv.set(l[0]*s,l[1],l[2]);_hn.set(l[3]*s,l[4],l[5]);_hs.copy(kam.position).sub(_hv);const d=_hs.length(),c=_hs.dot(_hn)/d;if(c<.3||b&&!hFrei(b,_hs.x*s,_hs.y,_hs.z))return null;_hv.project(kam);const x=(_hv.x+1)/2*W,y=(1-_hv.y)/2*H;return x<8||x>W-8||y<8||y>H-8?null:{x,y,p:l[6]*px/d*Math.min(1,c/l[10]),b:l[7]*px/d*Math.min(1,c/l[10])}};
 if(f){for(const k of f.w)if(HTEST[k]&&(f.eins==k||!f.eins))for(const t of HTEST[k])for(const s of[1,-1])if(s>0||f.beide){const x=lege(t,s);if(x)L.push({...x,txt:'Hier testen',stil:'test',rang:9})}}
 else if(HNAM)for(const k in HLAGE)if(TEILE[k].s==e){const txt=TEILE[k].kz||TEILE[k].n,w=txt.length*gr*.52+10,kern=istKern(k),B=[null,null,null];
  // Steht der Name auf der Mittellinie gut, reicht er einmal. Sonst je Seite die Stelle mit dem meisten Platz.
  for(const l of HLAGE[k].l)for(const s of l[8]?[1]:[1,-1]){const x=lege(l,s,l[9]),i=l[8]?0:s>0?1:2;if(x&&x.p*2.2>=h_*.75&&(e=='d'||Math.max(x.p*4.4,x.b*2)>=w*(kern?.62:1))&&!(B[i]?.p>=x.p))B[i]=x}
  if(B[1]&&B[2]&&Math.abs(B[1].x-B[2].x)<w*1.05&&Math.abs(B[1].y-B[2].y)<h_*1.6)B[B[1].p<B[2].p?1:2]=null;
  for(const x of B[0]?[B[0]]:[B[1],B[2]])if(x)L.push({...x,txt,rang:(kern?3:0)+Math.min(x.p,30)*.02})}
 L.sort((a,b)=>b.rang-a.rang||b.p-a.p);let i=0;
 for(const l of L){const w=l.stil?96:l.txt.length*gr*.52+10,h=l.stil?24:h_,x=l.stil?l.x+12:l.x-w/2,y=l.y-h/2;if(!frei_(x,y,w,h))continue;da.push([x,y,x+w,y+h]);let b=hk_.children[i];if(!b){b=el('span',{});hk_.append(b)}i++;if(b.textContent!=l.txt)b.textContent=l.txt;b.className=l.stil||(e=='d'?'dm':'');b.style.cssText=`left:${l.x}px;top:${l.y}px;font-size:${l.stil?13:gr}px`}
 while(hk_.children.length>i)hk_.lastElementChild.remove();hk_.hidden=!i}
{const alt=nachBild;nachBild=()=>{alt();hautBild()}}
