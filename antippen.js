// ---- Antippen ----
const ray=new THREE.Raycaster(),cv=ren.domElement;const drehen=()=>{const w=kam.position.clone().sub(ste.target),a=Math.atan2(w.y,w.x),d=WINKEL.map(x=>Math.abs(((a-x+Math.PI*3)%(Math.PI*2))-Math.PI)),i=d.indexOf(Math.min(...d));SICHT[(i+1)%3][1]()};let ab=null,letzt=null;
const koerperteile=()=>teile.filter(p=>p.z>0).map(p=>p.m);
const strahl=(x,y)=>{const r=cv.getBoundingClientRect();ray.setFromCamera(new THREE.Vector2((x-r.left)/r.width*2-1,1-(y-r.top)/r.height*2),kam)};
function treffe(x,y){if(nervTab()){const p=nTreffe(x,y);if(p)return p}strahl(x,y);const l=teile.filter(p=>p.z>=1&&!(istFasz(p.k)&&(tab!='hals'||HS.k))),h=ray.intersectObjects(l.map(p=>p.m));let a=h[0],p=a?.object.userData.p;if(p){const s=h.find(t=>t.object.userData.p.von==p&&t.distance<a.distance+.6&&(!t.object.userData.p.ort||t.point.distanceTo(t.object.userData.p.ort)<t.object.userData.p.rad+1));if(s)return s.object.userData.p}
 // dünne Strukturen großzügig treffen
 if(!p||!DUENN.includes(TEILE[p.k].s)){const d=l.filter(q=>DUENN.includes(TEILE[q.k].s)&&(!an.m||!p||TEILE[p.k].s!='m')).map(q=>q.m);if(d.length)for(const r of[5,10,15])for(let i=0;i<8;i++){strahl(x+Math.cos(i*.785)*r,y+Math.sin(i*.785)*r);const t=ray.intersectObjects(d)[0];if(t&&(!a||t.distance<a.distance+6))return t.object.userData.p}}
 return p||null}
cv.addEventListener('pointerdown',e=>{ab=ab?{x:-99,y:-99}:{x:e.clientX,y:e.clientY}});
addEventListener('pointerup',e=>{const a=ab;ab=null;if(!a||e.target!=cv||e.button||Math.hypot(e.clientX-a.x,e.clientY-a.y)>7)return;const j=performance.now(),x=e.clientX,y=e.clientY;
 if(letzt&&j-letzt.j<330&&Math.hypot(x-letzt.x,y-letzt.y)<24&&!(modus()=='find'&&!fertig||tab=='prf')){letzt=null;strahl(x,y);if(ray.intersectObjects(koerperteile()).length)gleite(punkt(x,y),.42,true);else allesZeigen();return}letzt={j,x,y};tippe(treffe(x,y))});
addEventListener('pointercancel',()=>ab=null);
// Zoomen immer auf die Stelle unter Maus oder Fingern
const MITTE=new THREE.Vector3(0,-95,830),RAUM=new THREE.Box3(new THREE.Vector3(-330,-260,-20),new THREE.Vector3(330,120,1680));
function punkt(x,y){strahl(x,y);const t=ray.intersectObjects(koerperteile())[0];if(t)return t.point.clone();const n=kam.getWorldDirection(new THREE.Vector3());return ray.ray.intersectPlane(new THREE.Plane().setFromNormalAndCoplanarPoint(n,ste.target),new THREE.Vector3())||ste.target.clone()}
function zoome(P,f){const d=kam.position.distanceTo(P),z=kam.position.distanceTo(ste.target);if(f<1&&d*f<14||f>1&&z*f>6500)return;ani++;fahrt=false;frei=true;kam.position.sub(P).multiplyScalar(f).add(P);ste.target.sub(P).multiplyScalar(f).add(P);if(f>1&&z>1100){const k=ste.target.clone();ste.target.lerp(MITTE,Math.min(.5,(z-1100)/2600*(f-1)*4));kam.position.add(ste.target.clone().sub(k))}klemm()}
function klemm(){const a=ste.target.clone();RAUM.clampPoint(a,a);const d=a.sub(ste.target);ste.target.add(d);kam.position.add(d);kam.lookAt(ste.target);mal()}
function schieb(dx,dy,tiefe){ani++;fahrt=false;frei=true;const h=2*(tiefe||kam.position.distanceTo(ste.target))*Math.tan(kam.fov*Math.PI/360)/cv.clientHeight,v=new THREE.Vector3().setFromMatrixColumn(kam.matrix,0).multiplyScalar(-dx*h).addScaledVector(new THREE.Vector3().setFromMatrixColumn(kam.matrix,1),dy*h);kam.position.add(v);ste.target.add(v);klemm()}
function gleite(P,f,mitte){const c0=kam.position.clone(),t0=ste.target.clone(),c1=c0.clone().sub(P).multiplyScalar(f).add(P),t1=mitte?P.clone():t0.clone().sub(P).multiplyScalar(f).add(P);if(mitte)c1.copy(P).addScaledVector(c0.clone().sub(t0).normalize(),Math.max(40,c0.distanceTo(t0)*f));if(c1.distanceTo(P)<14||c1.distanceTo(t1)>6500)return;weich(c0,t0,c1,t1)}
function weich(c0,t0,c1,t1){ruhe();const n=++ani,s=performance.now(),D=matchMedia('(prefers-reduced-motion:reduce)').matches?1:340,sch=j=>{if(n!=ani)return;const q=Math.min(1,Math.max(0,(j-s)/D)),e=1-(1-q)**3;kam.position.lerpVectors(c0,c1,e);ste.target.lerpVectors(t0,t1,e);klemm();if(q<1)requestAnimationFrame(sch)};requestAnimationFrame(sch)}
let rest=0,rollt=false;function roll(){const t=rest*.2;rest-=t;if(rad)zoome(rad.P,Math.exp(t));if(Math.abs(rest)>.002)requestAnimationFrame(roll);else{rest=0;rollt=false}}
let rad=null;cv.addEventListener('wheel',e=>{e.preventDefault();const j=performance.now();if(!rad||j-rad.j>220||Math.hypot(e.clientX-rad.x,e.clientY-rad.y)>4)rad={P:punkt(e.clientX,e.clientY),x:e.clientX,y:e.clientY};rad.j=j;const w=e.deltaY*(e.deltaMode==1?28:e.deltaMode==2?300:1);rest+=Math.max(-160,Math.min(160,w))*(e.ctrlKey?.01:.0026);if(!rollt){rollt=true;requestAnimationFrame(roll)}},{passive:false});
let zwei=null;const paar=e=>{const[a,b]=e.touches;return{x:(a.clientX+b.clientX)/2,y:(a.clientY+b.clientY)/2,d:Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)||1}};
cv.addEventListener('touchstart',e=>{if(e.touches.length==2){zwei=paar(e);zwei.P=punkt(zwei.x,zwei.y)}},{passive:true});
cv.addEventListener('touchmove',e=>{if(e.touches.length!=2||!zwei)return;const n=paar(e);zoome(zwei.P,zwei.d/n.d);const v0=ste.target.clone();schieb(n.x-zwei.x,n.y-zwei.y,Math.max(20,kam.position.distanceTo(zwei.P)));zwei={...n,P:zwei.P}},{passive:true});
cv.addEventListener('touchend',e=>{if(e.touches.length<2)zwei=null},{passive:true});
const mitte=()=>{const r=cv.getBoundingClientRect();return punkt(r.left+r.width/2,r.top+r.height/2)};
const rueck=(x,y)=>{const h=cv.clientHeight*.3,c0=kam.position.clone(),t0=ste.target.clone();schieb(x*h,y*h);const c1=kam.position.clone(),t1=ste.target.clone();kam.position.copy(c0);ste.target.copy(t0);weich(c0,t0,c1,t1)};
// In einer Frage führt der Knopf zurück zur markierten Struktur, sonst zeigt er den ganzen Körper
const markiert=()=>tab=='prf'?PR&&!PR.fertig&&PR.F[PR.i]?.bild?PR.F[PR.i].k:null:(tab=='name'||kartenTab())&&wahl?wahl.k:null;
function zuStruktur(k){fahr(gross(box(rechts(k))),blick(teile.filter(p=>p.k==k),TEILE[k]))}
function allesZeigen(){const k=markiert();if(k)return zuStruktur(k);ort='ganz';fahr(bereich('ganz'))}
const STEUER=[['+','Näher heran',()=>gleite(mitte(),.6)],['−','Weiter weg',()=>gleite(ste.target.clone(),1.65)],['↑','Nach oben',()=>rueck(0,1)],['↓','Nach unten',()=>rueck(0,-1)],['←','Nach links',()=>rueck(1,0)],['→','Nach rechts',()=>rueck(-1,0)]];
$('steuer').append(...[STEUER[0],STEUER[1],[2,'Alles zeigen, in einer Frage zurück zur Markierung',()=>allesZeigen()],[3,'Ansicht wechseln: vorn, hinten, Seite',drehen]].map(([t,n,f],i)=>el('button',{class:i<2?'zoom':i==3?'dreh':'',innerHTML:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+['M12 5v14M5 12h14','M5 12h14','M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5','M4.5 12a7.5 7.5 0 0 1 12.9-5.2L20 9.4M20 4.4v5h-5M19.5 12a7.5 7.5 0 0 1-12.9 5.2L4 14.6M4 19.6v-5h5'][i]+'"/></svg>','aria-label':n,title:n,onclick:f})));
