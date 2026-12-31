// ---- 3D Bühne ----
const bu=$('buehne'),szene=new THREE.Scene(),kam=new THREE.PerspectiveCamera(32,1,5,9000);kam.up.set(0,0,1);
let ren;try{ren=new THREE.WebGLRenderer({antialias:true,alpha:true})}catch(e){$('ltext').textContent='Dein Browser zeigt hier kein 3D an. Probier es am Computer oder in einem anderen Browser.';throw e}
const SCHARF=Math.min(devicePixelRatio,2);let guete=SCHARF,langsam=0,ruhT=0;ren.setPixelRatio(SCHARF);ren.setClearColor(0,0);ren.outputEncoding=THREE.sRGBEncoding;bu.prepend(ren.domElement);ren.domElement.setAttribute('aria-label','Drehbarer 3D Körper');
szene.add(kam);szene.autoUpdate=true;
const ste=new THREE.OrbitControls(kam,ren.domElement);ste.enableDamping=true;ste.dampingFactor=.085;ste.rotateSpeed=.85;ste.minPolarAngle=.1;ste.maxPolarAngle=Math.PI-.1;ste.enableZoom=false;ste.touches.TWO=-1;
let faellig=false,fahrt=false,zb=0,nachBild=()=>{};
// Restschwung stoppen, sobald eine Kamerafahrt beginnt
const ruhe=()=>{ste.enableDamping=false;ste.update();ste.enableDamping=true};
// Neues Bild bestellen. Gezeichnet wird nur, wenn sich etwas ändert. Danach verfeinert fein.js das stehende Bild.
const mal=()=>{if(faellig)return;faellig=true;requestAnimationFrame(()=>{faellig=false;const j=performance.now(),dt=j-zb;ste.dampingFactor=1-Math.exp(-Math.min(.5,Math.max(.004,dt/1000))*5);
 if(dt<200&&zb){langsam=langsam*.85+dt*.15;
  // Ruckelt es beim Bewegen, wird etwas gröber gezeichnet, im Stillstand ist alles wieder scharf
  if(langsam>34&&guete>1.1){guete=Math.max(1.1,guete*.85);langsam=20;ren.setPixelRatio(guete)}}
 zb=j;fein.stopp();if(ste.enableDamping&&!fahrt)ste.update();const d=kam.position.distanceTo(ste.target);DICK.value=Math.min(1.5,Math.max(0,d-500)*.0006);kam.near=Math.max(.6,Math.min(d*.03,40));kam.updateProjectionMatrix();
 if(ren.getPixelRatio()!=guete)ren.setPixelRatio(guete);fein.schnell();nachBild();clearTimeout(ruhT);ruhT=setTimeout(()=>{if(bewegt()&&BW.spiel)return;if(guete<SCHARF){ren.setPixelRatio(SCHARF);fein.schnell()}feinWahl(fein.start)},170)})};
ste.addEventListener('change',mal);
// Größe der Bühne: siehe handy.js

const teile=[],nach={};   // alle Netze am Körper, siehe laden.js
