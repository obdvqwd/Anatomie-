// ---- Feine Netze beim Heranzoomen ----
// fein.dat enthält Knochen, Muskeln, Organe und Gehirn mit doppelt bis dreifach so vielen Dreiecken. Geladen wird sie erst, wenn man nah genug herangeht.
// Steht das Bild, bekommt jede Struktur das feine Netz, sobald ihre Kanten sonst zu sehen wären. Fehlt die Datei, bleibt alles beim groben Netz.
const FN={da:false,laedt:false,K:{},voll:matchMedia('(pointer:coarse)').matches?650000:1500000};
async function feinLaden(){if(FN.laedt)return;FN.laedt=true;const c=navigator.connection;if(c?.saveData||/2g|3g/.test(c?.effectiveType||'')||navigator.deviceMemory<3)return;
 try{const b=await gepackt('fein.dat',(o,g)=>nachAnzeige('Feine Details: '+mb(o)+' von '+mb(g||6.6e6)+' MB',o/(g||6.6e6)),feinLesen);if(b&&tab!='bew')mal()}catch(e){}nachAnzeige()}
// Aufbau der Datei: Länge (3 Bytes), Prüfzahl passend zu NETZE, Liste [Netz, Punkte, Dreiecke, davon Sehne, mit Fasern, Kantenlänge vorher], danach Lage, Dreiecke, Schatten und Sehne, Fasern
function feinLesen(b){if(b[3]!=1+NETZE.reduce((s,n)=>s+n[3],0)%255)return false;const kl=b[0]|b[1]<<8|b[2]<<16,L=JSON.parse(new TextDecoder().decode(b.subarray(4,4+kl)));let v=0,d=0,f=0;for(const k of L){FN.K[k[0]]={nv:k[1],nt:k[2],st:k[3],fa:k[4],e:k[5],v,d,f};v+=k[1];d+=k[2]*3;if(k[4])f+=k[1]}
 for(const i in FN.K)if(NETZE[i][0]=='lipp')delete FN.K[i];   // die Lippen sind selbst geformt
 const o=4+kl;Object.assign(FN,{b,P:[o,o+v*2,o+v*4],nv:v,D:o+v*6,nd:d,E:o+v*6+d*2,F:o+v*7+d*2,nf:f,da:true});return true}
// Weiche Normalen, nach Fläche gewichtet
function normalen(P,I){const N=new Float32Array(P.length);for(let i=0;i<I.length;i+=3){const a=I[i]*3,b=I[i+1]*3,c=I[i+2]*3,x=P[b]-P[a],y=P[b+1]-P[a+1],z=P[b+2]-P[a+2],u=P[c]-P[a],v=P[c+1]-P[a+1],w=P[c+2]-P[a+2],p=y*w-z*v,q=z*u-x*w,r=x*v-y*u;for(const j of[a,b,c]){N[j]+=p;N[j+1]+=q;N[j+2]+=r}}
 for(let i=0;i<N.length;i+=3){const l=Math.hypot(N[i],N[i+1],N[i+2])||1;N[i]/=l;N[i+1]/=l;N[i+2]/=l}return N}
function feinBauen(p){const k=FN.K[p.nr],{b}=FN,n=k.nv,P=new Float32Array(n*3),I=new Uint16Array(k.nt*3),ex=new Uint8Array(n*4),LO=[-330,-240,-14],SC=2*1690/65535;
 for(let a=0;a<3;a++){const s=FN.P[a]+k.v,h=s+FN.nv;let w=0;for(let i=0;i<n;i++){const z=b[s+i]|b[h+i]<<8;w=w+(z>>>1^-(z&1))<<16>>16;P[i*3+a]=w*SC+LO[a]}}
 {const s=FN.D+k.d,h=s+FN.nd;let m=0;for(let i=0;i<I.length;i++){const z=b[s+i]|b[h+i]<<8;I[i]=m-z;if(!z)m++}}
 for(let i=0,s=FN.E+k.v;i<n;i++){const z=b[s+i];ex[i*4]=(z>>3)*8.226;ex[i*4+1]=(z&7)*36.4;ex[i*4+2]=k.fa?b[FN.F+8*FN.nf+k.f+i]:64}
 let F=P;if(k.fa){F=new Float32Array(n*4);for(let a=0;a<4;a++){const s=FN.F+a*2*FN.nf+k.f,h=s+FN.nf;let w=0;for(let i=0;i<n;i++){const z=b[s+i]|b[h+i]<<8;w=w+(z>>>1^-(z&1))<<16>>16;F[i*4+a]=w/5}}}
 const g=new THREE.BufferGeometry(),A=(x,s,q)=>new THREE.BufferAttribute(x,s,q);g.setAttribute('position',A(P,3));g.setAttribute('normal',A(normalen(P,I),3));g.setAttribute('ex',A(ex,4,true));g.setAttribute('fa',A(F,k.fa?4:3));g.setIndex(A(I,1));if(p.grenzen)g.setAttribute('pt',A(anteilWerte(P,p.k,p.grenzen),1));
 g.boundingSphere=p.grob.boundingSphere.clone();g.boundingSphere.radius+=1;
 if(k.st){const h=new THREE.BufferGeometry();for(const a in g.attributes)h.setAttribute(a,g.attributes[a]);h.setIndex(A(I.slice((k.nt-k.st)*3),1));h.boundingSphere=p.sehne?.grob.boundingSphere;p.sehneFein=h}
 p.fein=g}
const netzWahl=(p,f)=>{const g=f?p.fein:p.grob;if(p.m.geometry==g)return false;p.m.geometry=g;if(p.sehne)p.sehne.m.geometry=f&&p.sehneFein||p.sehne.grob;return true};
function allesGrob(){if(FN.da)for(const p of netz)if(p?.fein)netzWahl(p,false)}
// Was braucht im jetzigen Bild das feine Netz? Das Wichtigste zuerst, bis die Grenze für dieses Gerät erreicht ist.
const _fr=new THREE.Frustum(),_fm=new THREE.Matrix4(),_fs=new THREE.Vector3();
function feinWahl(fertig_){const marke=fein.marke;if(bewegt()||!bereit)return fertig_();kam.updateMatrixWorld();_fr.setFromProjectionMatrix(_fm.multiplyMatrices(kam.projectionMatrix,kam.matrixWorldInverse));
 const px=ren.domElement.height/(2*Math.tan(kam.fov*Math.PI/360)),l=[];netz.forEach((p,i)=>{if(!p||!(p.z>=1||p.sehne?.z>=1))return;const s=p.grob.boundingSphere;if(!_fr.intersectsSphere(s))return;const d=Math.max(25,_fs.copy(s.center).distanceTo(kam.position)-s.radius*.8),e=FN.da?FN.K[i]?.e:4;if(e&&e*px/d>7)l.push([p,e*px/d,i])});
 if(!l.length){allesGrob();return fertig_()}if(!FN.da){feinLaden();return fertig_()}
 l.sort((a,b)=>b[1]-a[1]);let n=0;const w=new Set(),bau=[];for(const[p,,i]of l){n+=FN.K[i].nt;if(n>FN.voll)break;p.nr=i;w.add(p);if(!p.fein)bau.push(p)}
 const weiter=()=>{if(marke!=fein.marke)return;const t=performance.now();while(bau.length&&performance.now()-t<10)feinBauen(bau.shift());if(bau.length){requestAnimationFrame(weiter);return}
  let neu=false,z=0;for(const p of netz)if(p?.fein){if(netzWahl(p,w.has(p)))neu=true;z++}
  if(z>220)for(const p of netz)if(p?.fein&&!w.has(p)){p.fein.dispose();p.sehneFein?.dispose();p.fein=p.sehneFein=null}
  if(neu&&!(fein.N&&(fein.an||fein.zwang)))fein.schnell();fertig_()};weiter()}
