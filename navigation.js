// ---- Navigation ----
// Alles Wichtige steht direkt in der Leiste. Gruppen und Üben haben Unterseiten, die man oben im Lernblatt umschaltet.
const SEITEN={entd:['entd'],grup:['grup','them','hals'],bew:['bew','gelk'],nerv:['hgeb','derm','plex'],ueben:['find','name','wiss'],prf:['prf']};
const SNAME={hgeb:'Hautnerven',derm:'Dermatome',plex:'Plexus',grup:'Muskeln',them:'Themen',hals:'Hals',bew:'Bewegen',gelk:'Gelenke',find:'Finden',name:'Benennen',wiss:'Wissen'};
const TABS=[['entd','Entdecken','<circle cx="12" cy="5" r="2.6"/><path d="M12 8v7M6 10.5h12M12 15l-3.5 6M12 15l3.5 6"/>'],['grup','Gruppen','<path d="M7 3c-3 5-3 13 0 18M12 3c-1.5 5-1.5 13 0 18M17 3c3 5 3 13 0 18"/>'],['bew','Bewegen','<path d="M5 20l5-9M10 11l8-3"/><circle cx="10" cy="11" r="2.4"/><path d="M19 14a9 9 0 0 1-5 6"/>'],['nerv','Nerven','<path d="M12 2.5v6M12 8.5c0 4-5.5 3-5.5 8v5M12 8.5c0 4 5.5 3 5.5 8v5M12 11v10.5"/><circle cx="12" cy="8.5" r="1.6"/>'],['ueben','Üben','<path d="M4 5h16v11H11l-4 4v-4H4z"/><path d="M8.5 10.5l2.3 2.3 4.7-4.6"/>'],['prf','Prüfung','<path d="M6 3h9l4 4v14H6z"/><path d="M9 13l2.4 2.4L16 11"/>']];
const oberVon=i=>Object.keys(SEITEN).find(b=>SEITEN[b].includes(i)),zuletzt={entd:'entd',grup:'grup',bew:'bew',nerv:'hgeb',ueben:'name',prf:'prf'};
const hin=i=>{if(location.hash.slice(1)!=i)location.hash=i;geh(i)};
$('nav').append(...TABS.map(([i,n,z])=>el('button',{id:'t-'+i,innerHTML:`<svg viewBox="0 0 24 24" aria-hidden="true">${z}</svg><span>${n}</span>`,onclick:()=>{
 if(oberVon(tab)!=i)return hin(zuletzt[i]);
 // Noch einmal auf denselben Bereich tippen führt zu dessen Anfang
 if(i=='entd'){nur=null;abwahl();regler()}else if(tab=='gelk'){GL.k=null;gelenkSeite()}else if(tab=='hals'){HS.k=null;halsSeite()}else if(i=='grup'){tab=='grup'?(GX=null,gruppen()):hin('grup')}else if(i=='nerv'){NS.k=null;nervSeite()}else if(QO){QO=false;unterBau();quiz()}}})));
function geh(i){if(i=='ueben')i=zuletzt.ueben;if(!oberVon(i))i='entd';
 const o=oberVon(i);if(i==tab&&bereit&&$('t-'+o).hasAttribute('aria-current'))return;if(kartenTab()&&bereit){hSchluss();farbe=$('farbe').value}
 tab=i;zuletzt[o]=i;QO=false;TABS.forEach(([t])=>t==o?$('t-'+t).setAttribute('aria-current','page'):$('t-'+t).removeAttribute('aria-current'));
 for(const[s,l]of[['s-entd','entd'],['s-quiz','find name wiss'],['s-grup','grup'],['s-bew','bew'],['s-prf','prf'],['s-them','them'],['s-gel','gelk'],['s-hals','hals'],['s-nerv','hgeb derm plex']])$(s).hidden=!l.split(' ').includes(i);
 $('qwahl').hidden=true;$('qf').hidden=false;if(i!='entd')$('tipp').hidden=true;unterBau();blatt.scrollTop=0;if(!bereit)return;
 if(i!='gelk')BW.eig=null;if(i!='bew'){streck();$('bf').replaceChildren()}if(i!='find'&&i!='name')ziel=null;FOK=null;blattAuf(i=='entd'||i=='find'||i=='bew'?'klein':'mittel');
 if(i=='wiss')wissen();else if(i=='prf')pruefung();else if(i=='entd')setzVor(VA);else if(i=='grup'){GX=null;if(!GRORT[RW]?.includes(GR)&&GRORT[RW])GR=GRORT[RW][0];gruppen()}
 else if(i=='bew'){farbe='natur';const l=BEWORT[RW];if(l&&!l.includes(BW.g)){BW.g=l[0];BW.i=BEW.findIndex(b=>b[0]==BW.g);BW.auf=false}bewegen()}else if(i=='them'){TH=null;themen()}else if(i=='gelk')gelenkSeite();else if(i=='hals')halsSeite();else if(o=='nerv'){NS.k=NS.neu;NS.neu=null;nervSeite()}else{nurSchwach=false;quiz()}}
// Umschalter der Unterseiten. Beim Üben steht daneben die Auswahl: was und wie viel.
function unterBau(){const l=SEITEN[oberVon(tab)];$('unter').hidden=l.length<2;$('unter').classList.remove('weg');
 $('unter').replaceChildren(...l.map(i=>el('button',{textContent:SNAME[i],'aria-pressed':String(i==tab&&!QO),onclick:()=>{if(i==tab&&QO){QO=false;unterBau();quiz()}else hin(i)}})),tab=='find'||tab=='name'?el('button',{id:'uopt',textContent:'Auswahl','aria-pressed':String(QO),onclick:()=>{QO=!QO;unterBau();QO?auswahl():quiz()}}):'')}
// ---- Bereichsleiste: Ganz, Kopf, Rumpf, Arm, Hand, Bein, Fuß
// Welche Gruppen und Gelenke zu einem Bereich gehören, das erste ist der Einstieg
const GRORT={ko:[6,7],ru:[5,4,7],ar:[1,0],ha:[0],be:[2,3],fu:[3]},BEWORT={ko:['hals','kiefer'],ru:['rumpf'],ar:['schulter','guertel','ell','uarm','hand','finger','daumen'],ha:['hand','finger','daumen'],be:['huefte','knie','osg','usg','zehen'],fu:['osg','usg','zehen']};
function ortWahl(r){setzOrt(r);ort=r;frei=false;
 if(tab=='find'||tab=='name'){GF=null;nurSchwach=false;if(!menge().length)qs='m';QO?auswahl():quiz();return}
 if(tab=='wiss')return wissen();
 if(nervTab()){NS.k=null;return nervSeite()}
 if(tab=='them'&&TH==null)return themen();
 if(tab=='gelk'){GL.k=null;GL.m=null;return gelenkSeite()}
 if(tab=='hals'){HS.k=null;HS.m=null;return halsSeite()}
 if(tab=='grup'&&GRORT[r]){GR=GRORT[r][0];GX=null;return gruppen()}
 if(tab=='bew'&&BEWORT[r]){BW.g=BEWORT[r][0];BW.i=BEW.findIndex(b=>b[0]==BW.g);BW.auf=false;return bewegen()}
 if(tab=='prf'&&!PR){pBereich();pStart(false)}
 fahr(bereich(r))}
addEventListener('hashchange',()=>geh(location.hash.slice(1)));
