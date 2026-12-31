// ---- Materialien und Licht ----
// Alle Oberflächen werden im Shader berechnet, es gibt keine Bilddateien. art sagt, was es ist:
// 0 Knochen, 1 Muskel, 2 Band oder Sehne, 3 Organ, 4 durchsichtig, 6 Gefäß oder Nerv, 8 Knochenpunkt, 9 Auge, 10 Zahn, 11 Knorpel, 12 Lunge, 14 Gehirn, 15 Haut, 16 Hautgebiet zum Durchschauen
const ART={p:8,k:0,m:1,s:2,b:2,a:6,v:6,n:6,o:3,h:14,q:15,d:15};
const KNORPEL=/^(rk|d_|knkn|kthy|mmed|mlat|llag|llaa|lsym)/,artVon=p=>{const k=p.k,s=TEILE[k].s;if(k=='auge')return 9;if(/^[ul]z\d/.test(k))return 10;if(k=='ging')return 3;if(k=='lipp')return 12;if(k=='trac'||k=='bron'||KNORPEL.test(k))return 11;if(/^(lob|lmi|lun)$/.test(k))return 12;return ART[s]};
// Werte, die sich alle Materialien teilen. Die Lichter hängen an der Kamera: Hauptlicht links oben, weiches Licht von vorn, Kante von hinten.
const DICK={value:0},LICHT={dick:DICK,fein:{value:0},eR:{value:new THREE.Vector3(0,0,1)},eF:{value:new THREE.Vector3()},schM:{value:new THREE.Matrix4()},schT:{value:null},schB:{value:.001},schP:{value:1/1024},schN:{value:.5},pxk:{value:.001},hell:{value:1},tst:{value:[new THREE.Vector4(0,0,0,0),new THREE.Vector4(0,0,0,0)]}};
const VS=`uniform float dick,schN;uniform mat4 schM;attribute vec4 ex,fa;
#ifdef TEIL
attribute float pt;varying float vPt;
#endif
varying vec3 vP,vN,vS,vO;varying vec4 vFa;varying vec3 vEx;
void main(){vec3 t=position;
#ifdef LILA
t+=normal*(dick+1.);
#elif ART==6
t+=normal*dick;
#endif
#ifdef TEIL
vPt=pt;
#endif
vec4 w=modelMatrix*vec4(t,1.);vec3 n=normalize(mat3(modelMatrix)*normal);vEx=ex.xyz;vFa=fa;vO=fa.xyz;vS=(schM*vec4(w.xyz+n*schN,1.)).xyz*.5+.5;vec4 p=viewMatrix*w;vP=p.xyz;vN=mat3(viewMatrix)*n;gl_Position=projectionMatrix*p;}`;
const TON=`vec3 ton(vec3 c){c=max(c,0.);c=clamp((c*(2.51*c+.03))/(c*(2.43*c+.59)+.14),0.,1.);return mix(c*12.92,1.055*pow(max(c,vec3(1e-5)),vec3(1./2.4))-.055,step(.0031308,c));}`;
const FS=`uniform vec3 farbe,eR,eF;uniform float fein,schB,schP,pxk,hell;uniform vec4 tst[2];uniform sampler2D schT;
#ifdef TEIL
varying float vPt;uniform vec2 tv;uniform vec3 tf;
#endif
varying vec3 vP,vN,vS,vO;varying vec4 vFa;varying vec3 vEx;
float ha(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float ra(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(ha(i),ha(i+vec3(1,0,0)),f.x),mix(ha(i+vec3(0,1,0)),ha(i+vec3(1,1,0)),f.x),f.y),mix(mix(ha(i+vec3(0,0,1)),ha(i+vec3(1,0,1)),f.x),mix(ha(i+vec3(0,1,1)),ha(i+vec3(1,1,1)),f.x),f.y),f.z);}
// Muster verschwindet, bevor es feiner als ein Bildpunkt wird. w hängt nur vom Abstand ab, deshalb springt beim Drehen nichts.
float weit(float w){return 1.-smoothstep(.14,.60,w);}
float linie(float b,float br){return 1.-smoothstep(0.,br,abs(b-.5));}
// Fuge zwischen zwei Bündeln: innen tief, außen rund
float fuge(float b){float x=2.*b-1.;x*=x;return x/(x+.045);}
`+TON+`
// Ist dieser Punkt vom Licht aus zu sehen?
float schatten(float nl){vec2 e=abs(vS.xy-.5);if(max(e.x,e.y)>.499||vS.z>1.)return 1.;const float D=.24;float z=vS.z-schB*(1.+3.*(1.-clamp(nl,0.,1.)));vec2 o=vec2(schP*.5,-schP*.5);
 return D+(1.-D)*.25*(step(z,texture2D(schT,vS.xy+o.xx).r)+step(z,texture2D(schT,vS.xy+o.xy).r)+step(z,texture2D(schT,vS.xy+o.yx).r)+step(z,texture2D(schT,vS.xy+o.yy).r));}
// Ein Lichtstrahl: matter Anteil (ss: Licht dringt etwas ein, wie bei Gewebe) und Glanz, mu: zweite, feuchte Schicht
vec3 strahl(vec3 N,vec3 G,vec3 V,vec3 L,vec3 a,float r,float mu,vec3 ss){vec3 d=max(dot(N,L)+ss,0.)/((1.+ss)*(1.+ss));N=G;float nl=dot(N,L),nv=max(dot(N,V),.05),l=max(nl,0.),sp=0.;
 if(l>0.){vec3 H=normalize(L+V);float nh=max(dot(N,H),0.),vh=max(dot(V,H),0.),f=.04+.96*pow(1.-vh,5.),q=r*r;q*=q;float t=nh*nh*(q-1.)+1.,k=(r+1.)*(r+1.)*.125;sp=q/(t*t)*f*l/((nv*(1.-k)+k)*(l*(1.-k)+k)*4.);
  if(mu>0.){t=nh*nh*(.0016-1.)+1.;sp+=mu*.0016/(t*t)*f*l*.3;}}
#if ART==16
 sp*=.15;
#elif ART==15
 sp*=.6;
#endif
 return a*d+sp;}
// Höhe der Oberfläche. F: vFa, Fl: wie fein das Muster an dieser Stelle noch zu sehen ist. Nebenbei merkt sie sich die Rauschwerte für die Farbe.
float b1=.5,b2=.5;vec2 Fl;
#if ART==1||ART==2
float hoehe(vec4 F){b1=mix(.5,ra(F.xyz*.32+vec3(F.w*.003)),Fl.x);b2=mix(.5,ra(F.xyz*.95+vec3(F.w*.008)+3.),Fl.y);return .46*fuge(b1)*Fl.x+.12*fuge(b2)*Fl.y;}
#elif ART==0
float hoehe(vec4 F){b1=mix(.5,ra(F.xyz*.55+8.),Fl.x);b2=mix(.5,ra(F.xyz*2.1),Fl.y);return .15*(b1-.5)-.10*smoothstep(.70,.88,b2);}
#elif ART==11||ART==12||ART==3||ART==14
float hoehe(vec4 F){b1=mix(.5,ra(F.xyz*.8),Fl.x);return .07*(b1-.5);}
#endif
void main(){
#if ART==4
 vec3 n0=normalize(vN);float rd=1.-abs(dot(normalize(vP),n0)),al=.035+.5*rd*rd*rd;vec3 gq=farbe*(.35+.9*rd);
#ifdef HUELLE
 al=.26+.6*rd*rd;gq=farbe*(.85+.45*rd);
#endif

 gl_FragColor=fein>.5?vec4(gq*al,al):vec4(ton(gq*hell),al);
#elif ART==8
 if(vEx.y>1.)discard;vec3 pu=vEx.y>.82?vec3(.9):farbe;pu*=.55+.45*abs(dot(normalize(vP),normalize(vN)));gl_FragColor=vec4(fein>.5?pu*1.1:ton(pu*1.1*hell),1.);
#else
 vec3 V=normalize(-vP),N=normalize(vN);
 #if ART==15||ART==16
 // Haut ist geschlossen: am Rand kippt die Normale nie weg, sonst entstehen dunkle Striche
 {float q=dot(N,V);if(q<.05)N=normalize(N+V*(.05-q));}
 #else
 if(dot(N,V)<0.)N=-N;
 #endif
 vec3 G=N;
 vec3 a=farbe,ss=vec3(0.);float r=.5,mu=0.,ao=vEx.x;vec2 dh=vec2(0.);
 #ifdef TEIL
 float tw=max(fwidth(vPt),1e-4),drin=smoothstep(-tw,tw,vPt-tv.x)*smoothstep(-tw,tw,tv.y-vPt);a=mix(tf,a,drin);
 #endif
 #if ART==0||ART==1||ART==2||ART==3||ART==11||ART==12||ART==14
 float px_=pxk*-vP.z;
 // px: Größe eines Bildpunkts auf der Oberfläche in mm. vEx.z: wie dicht das Muster hier liegt (Einheiten je mm).
 // Fasern: vFa.xyz bleibt entlang einer Faser gleich, vFa.w läuft die Faser entlang (mm).
 float di=1.;
 #if ART==1||ART==2
 di=max(vEx.z*4.,.1);
 #endif
 {float px=pxk*-vP.z/max(dot(N,V),.35)*di;
 #if ART==1||ART==2
 Fl=vec2(weit(px*.32),weit(px*.95));
 #elif ART==0
 Fl=vec2(weit(px*.55),weit(px*2.1));
 #else
 Fl=vec2(weit(px*.8),1.);
 #endif
 // Die Neigung wird an drei Stellen genau ausgerechnet, beim Drehen und im Stand gleich
 vec2 g=vec2(hoehe(vFa+dFdx(vFa)),hoehe(vFa+dFdy(vFa)));dh=(g-hoehe(vFa))/clamp(di,.7,3.);}
 #endif
 #if ART==1
 float sm=vEx.y+(b1-.5)*.38+(b2-.5)*.34,se=smoothstep(.36,.66,sm);
 vec3 fl=a*(.70+.26*b1+.20*b2)*mix(.74,1.,smoothstep(0.,.10,abs(b1-.5)+.1*(1.-Fl.x)));
 fl=mix(fl,fl*1.12+vec3(.06,.036,.029),linie(b2,.08)*Fl.y*.16);
 vec3 sn=mix(vec3(.50,.43,.32),vec3(.64,.585,.475),b2)*(.82+.28*b1);
 #ifdef MARK
 sn=mix(sn,farbe,.72);
 #endif
 a=mix(fl,sn,se);dh*=1.-.62*se;r=mix(.52-.12*(b2-.5),.40,se);mu=mix(.20,.38,se);ss=mix(vec3(.34,.10,.06),vec3(.2,.15,.1),se);
 #elif ART==2
 a*=(.80+.26*b1+.16*b2);dh*=.5;r=.42;mu=.4;ss=vec3(.2,.16,.12);
 #elif ART==0
 float n1=ra(vO*.05+4.),po=smoothstep(.70,.88,b2);
 a*=mix(vec3(.84,.76,.65),vec3(1.05,1.02,.98),smoothstep(.15,.85,n1))*(.90+.20*b1)*(1.-.30*po);
 a*=mix(vec3(.66,.47,.33),vec3(1.),smoothstep(.02,.8,ao));r=.56-.12*n1;ss=vec3(.18,.12,.08);mu=.12;
 #elif ART==11
 a*=.88+.14*ra(vO*.07+4.)+.08*b1;r=.38;mu=.3;ss=vec3(.26,.27,.25);
 #elif ART==10
 a*=.92+.1*ra(vO*.3);r=.24;mu=.45;ss=vec3(.3,.26,.2);
 #elif ART==6
 a*=.90+.16*ra(vO*.12);r=.44;mu=0.;ss=vec3(.15,.1,.08);
 #elif ART==9
 vec3 mi=vec3(vO.x<0.?-28.58:27.29,-158.46,1527.28),d=normalize(vO-mi);float wi=acos(clamp(-d.y,-1.,1.)),wk=atan(d.z,d.x);
 float st_=ra(vec3(wk*7.,wi*10.,1.))*.6+ra(vec3(wk*19.,wi*6.,4.))*.5;vec3 iris=mix(vec3(.050,.034,.022),vec3(.17,.105,.058),st_)*mix(1.,1.35,smoothstep(.42,.22,wi));
 vec3 weiss=vec3(.50,.455,.41)*(.92+.1*ra(vO*.4))*mix(1.,.62,smoothstep(.62,1.05,wi));weiss=mix(weiss,vec3(.38,.15,.12),smoothstep(.75,1.15,wi)*.35);
 a=mix(iris,weiss,smoothstep(.53,.61,wi));a*=1.-.5*smoothstep(.07,.0,abs(wi-.55));a=mix(vec3(.006),a,smoothstep(.20,.24,wi));r=.30;mu=0.;ss=vec3(.12,.08,.06)*smoothstep(.55,.65,wi);
 #elif ART==12
 vec3 q=vO+3.*sin(vO.yzx*.13+1.);a*=.84+.20*ra(vO*.03)+.14*b1;a=mix(a,vec3(.13,.05,.06),linie(ra(q*.15),.05)*weit(px_*.16)*.42);r=.42;mu=.6;ss=vec3(.34,.16,.13);
 #elif ART==15||ART==16
 // Haut: matt und ruhig, eine feine dunkle Linie an der Grenze. vEx.y: Abstand zur Grenze (12,75 mm sind 1). tst: Mitte und Radius der Testfelder, auf beiden Körperseiten gleich
 float px_=pxk*-vP.z,ab_=vEx.y*12.75,lw=max(.55,px_*.95),li=1.-smoothstep(lw*.75,lw*1.6,ab_),te=0.,tr=0.;
 for(int i=0;i<2;i++)if(tst[i].w>0.){float e=distance(vec3(-abs(vO.x),vO.yz),tst[i].xyz)-tst[i].w,b=max(tst[i].w*.045,px_*1.3);te=max(te,1.-smoothstep(-px_,px_,e));tr=max(tr,1.-smoothstep(b*.6,b*.6+px_,abs(e)));}

 a*=mix(vec3(.74,.62,.60),vec3(1.),smoothstep(.1,.9,ao));a*=1.-.28*te;a=mix(a,vec3(.80),tr);a=mix(a,vec3(.115,.055,.12),li*.72);r=.76;ss=vec3(.26,.17,.15);
 #else
 // Organe und Gehirn: feucht, leicht fleckig, mit feinen Gefäßen
 vec3 q=vO+7.*sin(vO.yzx*.07+2.);a*=.86+.18*ra(vO*.035)+.12*b1;a=mix(a,vec3(.26,.025,.03),linie(ra(q*.06+3.),.018)*weit(px_*.35)*(ART==14?.5:.34));r=.38;mu=.6;ss=vec3(.30,.13,.10);
 #endif
 {vec3 sx=dFdx(vP),sy=dFdy(vP),r1=cross(sy,N),r2=cross(N,sx);float de=dot(sx,r1);vec3 g_=sign(de)*(dh.x*r1+dh.y*r2);vec3 M=abs(de)*N-g_;float l_=length(M);if(l_>1e-12)N=M/l_;}
 // Glanz folgt der Fläche nur zum Teil, sonst flimmert er auf den Fasern
 G=normalize(G+N*.8);vec3 lo=a*(.10+.20*sqrt(a))*ao;
 if(fein>.5){float nl=dot(N,eR);if(nl>-.4)lo+=strahl(N,G,V,eR,a,r,mu,ss)*eF*schatten(nl);}
 else{vec3 K=normalize(vec3(-.52,.62,.60)),R=normalize(vec3(.80,.30,-.52));float c=clamp(dot(N,normalize(vec3(0.,.40,.92))),-1.,1.),be=acos(c),au=smoothstep(.0,.75,ao);
  // Himmel: gleichmäßige Halbkugel, geschlossen ausgerechnet
  vec3 hi=vec3(.98,1.02,1.08)*(sqrt(max(1.-c*c,0.))+(3.1416-be)*c)*.2122*1.06;
  lo+=strahl(N,G,V,K,a,r,mu,ss)*vec3(2.05,1.90,1.70)*mix(.28,1.,au)+a*hi*mix(.35,1.,ao)+vec3(.009,.0095,.010)*(.7+.5*c)*mix(.4,1.,ao)+vec3(.024)*pow(1.-max(dot(N,V),0.),3.)*ao+strahl(N,G,V,R,a,r,0.,ss)*vec3(.62,.72,.86)*mix(.25,1.,ao);}
 #ifdef MARK
 vec3 le=farbe*.20;
 #ifdef TEIL
 le*=drin;
 #endif
 lo+=le;
 #endif
 #if ART==16
 // Im feinen Bild wird mit linearem Licht gemischt, deshalb decken dunkle Farben dort mehr. So sehen beide Bilder gleich aus.
 float al=.62+.3*pow(1.-max(dot(G,V),0.),2.);if(fein>.5)al=1.-pow(1.-al,mix(1.9,1.,smoothstep(.06,.42,dot(lo,vec3(.3,.6,.1)))));al=max(al,max(li,max(te*.8,tr)));
 #else
 float al=1.;
 #endif
 gl_FragColor=vec4(fein>.5?lo:ton(lo*hell),al);
#endif
}`;
const MAT={},linear=f=>new THREE.Color(f).convertSRGBToLinear();
// Kräftige Lernfarben auf Muskeln und Bändern etwas dunkler, sonst kippt Orange im Licht ins Gelbe
const matt=(f,art)=>{const c=linear(f);if(art==15||art==16)return c.multiplyScalar(.5);return art==1||art==2?c.multiplyScalar(Math.min(1,(art==1?.45:.7)/Math.max(c.r,c.g,c.b))):c};
// f Farbe, art siehe oben, vor: liegt auf einer anderen Fläche, teil=[von,bis,Farbe]: nur dieser Anteil bekommt f, mark: hervorgehoben
const hMAT={},huelleMat=f=>hMAT[f]||(hMAT[f]=neuMat(f,4),hMAT[f].defines.HUELLE='',hMAT[f]);
const mat=(f,art,vor,teil,mark)=>{const s=f+'|'+art+'|'+!!vor+'|'+(teil||'')+'|'+!!mark;return MAT[s]||(MAT[s]=neuMat(f,art,vor,teil,mark))};
function neuMat(f,art,vor,teil,mark){const g=art==4||art==16,m=new THREE.ShaderMaterial({uniforms:{...LICHT,farbe:{value:matt(f,art)}},defines:{ART:art},vertexShader:VS,fragmentShader:FS,side:art==16?THREE.FrontSide:THREE.DoubleSide,transparent:g,depthWrite:!g,extensions:{derivatives:true}});
 if(teil){m.defines.TEIL='';m.uniforms.tv={value:new THREE.Vector2(teil[0],teil[1])};m.uniforms.tf={value:matt(teil[2],art)}}if(mark)m.defines.MARK='';if(f==LILA)m.defines.LILA='';if(vor){m.polygonOffset=true;m.polygonOffsetFactor=-2;m.polygonOffsetUnits=-4}return m}
// ---- Farben ----
const hash=s=>[...s].reduce((a,c)=>(a*31+c.charCodeAt(0))%997,7)/997;
// Natürliche Farben je System: Farbton, Sättigung, Helligkeit und wie stark sie von Struktur zu Struktur schwanken
const NATUR={p:[.91,.7,.55,.02,.07],k:[.105,.33,.74,.004,.012],m:[.013,.44,.318,.004,.02],s:[.112,.30,.74,.004,.012],b:[.112,.27,.74,.004,.012],a:[.992,.78,.40,.004,.02],v:[.612,.46,.42,.004,.02],n:[.125,.78,.62,.004,.02],o:[.02,.44,.55,.01,.03],h:[.018,.30,.70,.012,.03],q:[.95,.15,.8,0,0],d:[.95,.15,.8,0,0]};
const ORGF={lebe:'#7a2f24',gall:'#55803a',milz:'#6d2a45',nier:'#8a3a30',nebe:'#d1a552',panc:'#d9a878',maga:'#cf8d7c',duod:'#cd8a74',jeju:'#d08a7c',ileu:'#c98374',kolo:'#c69079',appe:'#c98374',rekt:'#c4826f',oeso:'#bd7668',lob:'#dba39c',lmi:'#d59c95',lun:'#cd948e',trac:'#d5dcd9',bron:'#ccd5d4',herz:'#9c2b26',blas:'#cf9f86',uret:'#dcbd8c',harn:'#d9b48f',auge:'#f4f4ee',ging:'#9c5a53',thym:'#d6b896',lipp:'#823c35',weis:'#eee5d8',vela:'#7db4d2',v3:'#7db4d2',v4:'#7db4d2',aqua:'#7db4d2',plch:'#b8455a',apul:'#3b5da8',vpul:'#b3302b',knkn:'#aaa594',kthy:'#aeb0a3',kcri:'#b9bbae',sdru:'#b04a40',nopt:'#e6d6a8',chia:'#e6d6a8',trop:'#e6d6a8'};
let farbe='natur';
function farb(p){if(p.haut)return hautFarbe(p.k);const t=TEILE[p.k],g=FOK?.alle&&TEILE[p.k].s=='n'?nervFarbe(p.k):tab=='bew'?bFarb(p):tab=='grup'?gfarb[p.k]&&gBlass()&&wahl.k!=p.k?'#a8979c':gfarb[p.k]:null;if(g)return g;if(farbe=='stand')return STUFEN[stufeVon(p.k)][1];
 if(farbe=='kern'&&t.s!='k'&&!istKern(p.k))return '#4a4152';if(farbe=='nerv'&&t.s=='m')return NERVEN[t.nk][1];
 if(ORGF[p.k])return ORGF[p.k];if(/^[ul]z\d/.test(p.k))return '#d2c8b0';if(KNORPEL.test(p.k))return '#b0b2a5';
 const[h,s,l,dh,dl]=NATUR[t.s],q=hash(p.k)-.5;return '#'+new THREE.Color().setHSL((h+q*dh+1)%1,s,l+q*dl).getHexString()}
