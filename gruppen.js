// ---- Funktionelle Gruppen ----
// Übersicht einer Region in Farben, dann einzelne Gruppen freigestellt. GF ist die Gruppe, die gerade geübt wird.
const GFARB=['#e8604c','#f2b134','#4fb286','#4aa3df','#b57be0','#ef8fb5','#9bc53d','#c9a27c'];
const BLICK={v:[-.25,-1,.05],h:[-.25,1,.05],s:[-1,-.3,.05],f:[-.4,-.7,.8],u:[-.2,-.3,-1],b:[-.2,-.8,-.75]};
// Nacken in der Übersicht: links bleibt die oberflächliche Schicht, rechts wird abgetragen. NT ist die oberste Schicht rechts (Gruppe 1 bis 3)
const NACKT=['M. splenius','Lange tiefe','Kurze'],nackenDa=()=>tab=='grup'&&GR==7&&GX==null;let NT=1;
const nackenSicht=p=>p.d=='l'?gruppeVon(p.k)==0:p.k=='lev'?NT<3:gruppeVon(p.k)>=NT;
// Ein gewählter Muskel behält seine Farbe, die anderen der Gruppe werden blass
const gBlass=()=>tab=='grup'&&GX!=null&&wahl;
let GR=0,GX=null,gfarb={},GF=null;
const gruppeVon=k=>GRUPPEN[GR][2].findIndex(g=>g[2].includes(k));
const einseitig=ks=>ks.every(k=>!['ru','ko'].includes(TEILE[k].r));
function gruppen(){solo=null;wahl=null;weg=[];geist=false;schicht=0;for(const s in an)an[s]=+'km'.includes(s);const[n,bx,gs]=GRUPPEN[GR],g=GX==null?null:gs[GX];gfarb={};(g?[g]:gs).forEach((x,i)=>x[2].forEach((k,j)=>gfarb[k]=GFARB[(g?j:i)%GFARB.length]));
 nur=new Set(Object.keys(gfarb));regler();zeichne();schild(g?g[0]:'');const l=teile.filter(p=>(g?g[4]?g[4].includes(p.k):nur.has(p.k):bx.includes(p.k))&&(p.d!='l'||GR>3));fahr(GR<4?box(l).expandByScalar(24):gross(box(l)),V(...BLICK[g?g[3]:GR==7||GR==4?'h':'v']));
 const punkt=f=>{const d=el('span',{class:'punkt'});d.style.background=f;return d};
 const kopf=el('div',{class:'chips roll'},...GRUPPEN.map((r,i)=>el('button',{textContent:r[0],'aria-pressed':String(i==GR),onclick:()=>{GR=i;GX=null;gruppen()}})));
 if(!g){$('gf').replaceChildren(kopf,el('h2',{style:'margin-top:14px',textContent:n}),GR==7?el('div',{class:'nackt'},el('p',{class:'mut',textContent:'Links oberflächlich. Rechts abgetragen bis:'}),el('div',{class:'chips'},...NACKT.map((t,i)=>el('button',{textContent:t,'aria-pressed':String(NT==i+1),onclick:()=>{NT=i+1;gruppen()}})))):'',el('p',{class:'mut',style:'margin:4px 0 10px',textContent:'Jede Farbe ist eine Gruppe. Tippe hier oder am Körper auf eine.'}),el('div',{class:'liste'},...gs.map((x,i)=>el('button',{onclick:()=>{GX=i;gruppen()}},punkt(GFARB[i%GFARB.length]),x[0],el('span',{class:'mut',textContent:' '+x[2].length+(x[2].length==1?' Muskel':' Muskeln')})))));{const a=kopf.querySelector('[aria-pressed=true]');kopf.scrollLeft=a.offsetLeft-kopf.offsetLeft-12};oben();return}
 const w=d=>{GX=(GX+d+gs.length)%gs.length;gruppen()};
 $('gf').replaceChildren(el('div',{class:'reihe blatt'},el('button',{textContent:'‹','aria-label':'Vorige Gruppe',onclick:()=>w(-1)}),el('button',{class:'weit',textContent:'Alle Gruppen: '+n,onclick:()=>{GX=null;gruppen()}}),el('button',{textContent:'›','aria-label':'Nächste Gruppe',onclick:()=>w(1)})),
  el('h2',{style:'margin-top:14px',textContent:g[0]}),el('p',{style:'margin:6px 0 12px',textContent:g[1]}),el('div',{class:'liste',id:'gl'},...g[2].map(k=>el('details',{id:'g_'+k,ontoggle:e=>{if(!e.target.open){if(wahl?.k==k){wahl=null;schild(g[0]);zeichne()}return}document.querySelectorAll('#gl details').forEach(d=>d!=e.target&&(d.open=false));wahl={k,alle:true};schild(TEILE[k].n);zeichne()}},el('summary',{},punkt(gfarb[k]),TEILE[k].n),felder(TEILE[k])))),
  el('button',{class:'p',style:'margin-top:14px;width:100%',textContent:'Diese Gruppe üben',onclick:()=>{GF=g;qs='m';nurSchwach=false;hin('name')}}));oben()}
const oben=()=>document.querySelector('aside').scrollTop=0;
// Antippen am Körper: in der Übersicht öffnet es die Gruppe, in der Gruppe den Muskel
function gruppeTippen(p){if(!p||TEILE[p.k].s!='m')return;if(GX==null){const i=gruppeVon(p.k);if(i>=0){GX=i;gruppen()}}else{const d=$('g_'+p.k);if(d){d.open=true;d.scrollIntoView({block:'nearest'})}else schild(TEILE[p.k].n)}}
