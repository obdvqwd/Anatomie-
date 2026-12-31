// ---- Handy: Lernblatt zum Hochziehen ----
// Auf schmalen Bildschirmen liegt der Lernbereich als Blatt über der Bühne: klein, mittel oder groß.
const schmal=matchMedia('(max-width:760px) and (min-height:521px),(max-width:560px)'),blatt=document.querySelector('aside');let BL='klein';
const blattH=s=>{const h=bu.clientHeight;return Math.round(s=='gross'?h-52:s=='mittel'?Math.min(h*.46,h-250):Math.min(modus()=='find'||tab=='bew'?236:tab=='prf'?192:204,h*.42))};
const setzH=h=>document.documentElement.style.setProperty('--blatt',(schmal.matches?h:0)+'px');
// Während einer Frage gibt es keine Bereichsleiste, sonst landet man aus Versehen woanders am Körper
const frageLaeuft=()=>kartenTab()&&Q.length>0||tab=='prf'&&!!PR&&!PR.fertig;
function leisteModus(){const f=frageLaeuft();$('leiste').classList.toggle('ohneort',f);$('s-mehr').hidden=f||tab!='entd'||!!wahl}
function blattAuf(s){BL=s;document.body.dataset.gr=s;leisteModus();blatt.dataset.gr=s;setzH(blattH(s));$('griff').setAttribute('aria-label',s=='gross'?'Lernblatt verkleinern':'Lernblatt vergrößern');buehneNeu()}
// Die Bühne passt sich nur klein und mittel an. Bei groß bleibt sie, wie sie war.
let letzteH=0;function buehneNeu(){const w=bu.clientWidth,b=schmal.matches?blattH(BL=='gross'?'mittel':BL):0,h=bu.clientHeight-$('leiste').offsetHeight-b;if(w<1||h<1)return;bu.classList.toggle('knapp',schmal.matches&&h<286);ren.setSize(w,h);kam.aspect=w/h;kam.updateProjectionMatrix();letzteH=h;mal()}
{let z=null;const g=$('griff');g.addEventListener('pointerdown',e=>{g.setPointerCapture(e.pointerId);z={y:e.clientY,h:blatt.offsetHeight,t:performance.now(),w:false};blatt.classList.add('zieht')});
 g.addEventListener('pointermove',e=>{if(!z)return;const d=z.y-e.clientY;if(Math.abs(d)>5)z.w=true;if(z.w)setzH(Math.max(90,Math.min(bu.clientHeight-40,z.h+d)))});
 const ende=e=>{if(!z)return;blatt.classList.remove('zieht');const d=z.y-e.clientY,v=d/(performance.now()-z.t),h=z.h+d,L=['klein','mittel','gross'];let i;if(!z.w)i=(L.indexOf(BL)+1)%3;else if(Math.abs(v)>.45)i=Math.max(0,Math.min(2,L.indexOf(BL)+(v>0?1:-1)));else i=L.map((s,j)=>[Math.abs(blattH(s)-h),j]).sort((a,b)=>a[0]-b[0])[0][1];z=null;blattAuf(L[i])};
 g.addEventListener('pointerup',ende);g.addEventListener('pointercancel',ende);g.addEventListener('keydown',e=>{if(e.key=='Enter'||e.key==' '){e.preventDefault();blattAuf(BL=='gross'?'klein':BL=='mittel'?'gross':'mittel')}})}
schmal.addEventListener('change',()=>blattAuf(BL));
// Beim Tippen in ein Feld das Blatt groß machen, damit die Tastatur nichts verdeckt
blatt.addEventListener('focusin',e=>{if(schmal.matches&&/^(text|search)$/.test(e.target.type)&&BL!='gross')blattAuf('gross')});
// Safari soll nicht die ganze Seite zoomen
document.addEventListener('gesturestart',e=>e.preventDefault());
new ResizeObserver(()=>{setzH(blattH(BL));buehneNeu()}).observe(bu);
