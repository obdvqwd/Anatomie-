// ---- Feines Bild im Stillstand ----
// Beim Drehen wird schnell gezeichnet. Steht das Bild, kommen nacheinander viele Lichtstrahlen aus leicht verschiedenen Richtungen dazu, jeder mit eigenem Schatten.
// Der Mittelwert ergibt weiche Schatten, dunkle Fugen zwischen den Muskeln und glatte Kanten. Zu sehen ist erst das fertige Bild, es blendet weich über. Das Hauptprogramm ruft nur fein.stopp() und fein.start() auf.
const fein={n:0,N:0,fertig:true,zwang:false,an:true,marke:0};
{const gl=ren.getContext(),kann=ren.capabilities.isWebGL2&&!!(gl.getExtension('EXT_color_buffer_float')||gl.getExtension('EXT_color_buffer_half_float'));
 const TOUCH=matchMedia('(pointer:coarse)').matches,GR=TOUCH?1024:2048,ziel=(w,h,t,tiefe)=>{const r=new THREE.WebGLRenderTarget(w,h,{type:t,format:THREE.RGBAFormat,minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter,depthBuffer:tiefe,stencilBuffer:false});r.texture.generateMipmaps=false;
  // Eigene Tiefentextur, weil der Standard nur 16 Bit hat und dann dünne Schichten flackern
  if(tiefe){const d=r.depthTexture=new THREE.DepthTexture(w,h);d.type=THREE.UnsignedIntType;d.minFilter=d.magFilter=THREE.NearestFilter}return r};
 const sch=new THREE.OrthographicCamera(-1,1,1,-1,0,1);sch.layers.set(1);sch.matrixAutoUpdate=true;let rS=null,rB=null,rA=null,gw=0,gh=0,lauf=0,letzt=0,lang=0;
 if(kann){rS=ziel(GR,GR,THREE.UnsignedByteType,true);LICHT.schT.value=rS.depthTexture;LICHT.schP.value=1/GR}
 else{const t=new THREE.DataTexture(new Uint8Array([255,255,255,255]),1,1,THREE.RGBAFormat);t.needsUpdate=true;LICHT.schT.value=t}
 const tiefe=new THREE.MeshBasicMaterial({colorWrite:false,side:THREE.DoubleSide});
 // Vollbild: aufaddieren und anzeigen
 const bild=new THREE.Scene(),bk=new THREE.OrthographicCamera(-1,1,1,-1,0,1),vb='varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',fl=new THREE.Mesh(new THREE.PlaneGeometry(2,2));fl.frustumCulled=false;bild.add(fl);
 const plus=new THREE.ShaderMaterial({uniforms:{t:{value:null}},vertexShader:vb,fragmentShader:'uniform sampler2D t;varying vec2 u;void main(){gl_FragColor=min(texture2D(t,u),vec4(40.));}',depthTest:false,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneFactor,blendEquation:THREE.AddEquation,blendSrcAlpha:THREE.OneFactor,blendDstAlpha:THREE.OneFactor,transparent:true});
 const zeig=new THREE.ShaderMaterial({uniforms:{t:{value:null},k:{value:1},teil:{value:1},hell:LICHT.hell},vertexShader:vb,fragmentShader:'uniform sampler2D t;uniform float k,hell,teil;varying vec2 u;'+TON+'void main(){vec4 c=texture2D(t,u)*k;float a=clamp(c.a,0.,1.);vec3 f=ton(c.rgb/max(a,1e-3)*hell)*a;gl_FragColor=teil<1.?vec4(f*teil,teil):vec4(f,a);}',depthTest:false,depthWrite:false,transparent:true,blending:THREE.NoBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,blendSrcAlpha:THREE.ZeroFactor,blendDstAlpha:THREE.OneFactor,blendEquation:THREE.AddEquation});
 // Die Lichtstrahlen: Hauptlicht (weicher Schirm), Himmel (Halbkugel von vorn oben), Kante von hinten.
 const strahlen=(()=>{const V3=(x,y,z)=>new THREE.Vector3(x,y,z).normalize(),um=(A,r,phi)=>{const X=V3(...(Math.abs(A.y)<.9?[A.z,0,-A.x]:[1,0,0])),Y=new THREE.Vector3().crossVectors(A,X);return new THREE.Vector3().addScaledVector(A,Math.sqrt(Math.max(0,1-r*r))).addScaledVector(X,r*Math.cos(phi)).addScaledVector(Y,r*Math.sin(phi)).normalize()};
  const K=[],H=[],R_=[],g=2.39996,nk=TOUCH?13:18,nh=TOUCH?18:24,nr=TOUCH?5:6;for(let i=0;i<nk;i++)K.push([um(V3(-.52,.62,.60),Math.sqrt((i+.5)/nk)*.34,i*g),[2.05,1.90,1.70],nk]);
  for(let i=0;i<nh;i++){const d=um(V3(0,.40,.92),Math.sqrt((i+.5)/nh)*.985,i*g),o=.5+.5*d.y;H.push([d,[1.18*(.72+.34*o),1.20*(.70+.40*o),1.24*(.68+.50*o)],nh])}
  for(let i=0;i<nr;i++)R_.push([um(V3(.80,.30,-.52),Math.sqrt((i+.5)/nr)*.2,i*g),[.66,.80,1.0],nr]);
  const L=[K,H,R_],N=nk+nh+nr,z=[0,0,0],o=[];for(let i=0;i<N;i++){let b=0,bw=-9;L.forEach((l,j)=>{const w=(i+1)*l.length/N-z[j];if(z[j]<l.length&&w>bw){bw=w;b=j}});const e=L[b][(z[b]*7)%L[b].length];z[b]++;o.push([e[0],e[1].map(x=>x*N/e[2])])}return o})();
 fein.N=kann?strahlen.length:0;const HALT_=(i,b)=>{let f=1,r=0;while(i>0){f/=b;r+=f*(i%b);i=Math.floor(i/b)}return r};
 const P=new THREE.Vector3(),ri=new THREE.Vector3();
 // Schattenbild aus einer Richtung (Richtung im Blickraum), passend zum sichtbaren Ausschnitt
 function schatten(r){const z=ste.target,d=kam.position.distanceTo(z),hh=d*Math.tan(kam.fov*Math.PI/360),R=Math.min(1050,hh*Math.max(1,kam.aspect)*1.25+12);ri.copy(r).transformDirection(kam.matrixWorld);
  P.copy(z);if(R>900)P.set(0,-90,830);sch.left=-R;sch.right=R;sch.top=R;sch.bottom=-R;sch.near=0;sch.far=2*(R+900);sch.position.copy(P).addScaledVector(ri,R+900);sch.up.set(0,Math.abs(ri.z)>.95?1:0,Math.abs(ri.z)>.95?0:1);sch.lookAt(P);sch.updateProjectionMatrix();sch.updateMatrixWorld();sch.matrixWorldInverse.copy(sch.matrixWorld).invert();
  LICHT.schM.value.multiplyMatrices(sch.projectionMatrix,sch.matrixWorldInverse);const tx=2*R/GR;LICHT.schN.value=tx*1.1+.06;LICHT.schB.value=(tx*.9+.05)/sch.far;
  const al=szene.overrideMaterial;szene.overrideMaterial=tiefe;ren.setRenderTarget(rS);ren.clear();ren.render(szene,sch);ren.setRenderTarget(null);szene.overrideMaterial=al}
 // Schnelles Bild beim Drehen: gleiche Farben und gleiches Licht, nur ohne geworfene Schatten
 fein.schnell=()=>{LICHT.fein.value=0;LICHT.pxk.value=2*Math.tan(kam.fov*Math.PI/360)/ren.domElement.height;ren.render(szene,kam)};
 fein.stopp=()=>{lauf++;fein.marke++;fein.n=0;fein.fertig=!fein.N};
 fein.start=()=>{if(!fein.N||!(fein.an||fein.zwang)||document.hidden)return;const w=ren.domElement.width,h=ren.domElement.height;if(w!=gw||h!=gh||!rB){rB?.depthTexture.dispose();rB?.dispose();rA?.dispose();rB=ziel(w,h,THREE.HalfFloatType,true);rA=ziel(w,h,THREE.HalfFloatType,false);gw=w;gh=h}
  const ich=++lauf;fein.n=0;fein.fertig=false;letzt=0;lang=0;ren.autoClear=false;ren.setRenderTarget(rA);ren.clear();ren.setRenderTarget(null);ren.autoClear=true;
  const schritt=j=>{if(ich!=lauf)return;if(letzt){const dt=j-letzt;lang=dt>170?lang+1:0;if(lang>2&&!fein.zwang){fein.fertig=true;return}}letzt=j;eins();if(fein.n<fein.N)requestAnimationFrame(schritt);else blende(ich,performance.now())};requestAnimationFrame(schritt)};
 // Weicher Übergang vom schnellen zum fertigen Bild
 const DAUER=matchMedia('(prefers-reduced-motion:reduce)').matches?0:420;function blende(ich,t0){const schritt=()=>{if(ich!=lauf)return;const x=Math.min(1,(performance.now()-t0)/Math.max(1,DAUER));if(x<1){fein.schnell();zeigen(x*x*(3-2*x));requestAnimationFrame(schritt)}else{zeigen(1);fein.fertig=true}};schritt()}
 function eins(){const[r,f]=strahlen[fein.n],w=gw,h=gh;schatten(r);LICHT.fein.value=1;LICHT.eR.value.copy(r);LICHT.eF.value.set(...f);const jx=HALT_(fein.n+1,2)-.5,jy=HALT_(fein.n+1,3)-.5;kam.setViewOffset(w,h,jx*1.15,jy*1.15,w,h);
  ren.setRenderTarget(rB);ren.clear();ren.render(szene,kam);kam.clearViewOffset();LICHT.fein.value=0;plus.uniforms.t.value=rB.texture;fl.material=plus;ren.autoClear=false;ren.setRenderTarget(rA);ren.render(bild,bk);ren.setRenderTarget(null);ren.autoClear=true;fein.n++}
 function zeigen(t){zeig.uniforms.t.value=rA.texture;zeig.uniforms.k.value=1/fein.n;zeig.uniforms.teil.value=t;zeig.blending=t<1?THREE.CustomBlending:THREE.NoBlending;fl.material=zeig;ren.autoClear=t>=1;ren.render(bild,bk);ren.autoClear=true}}
// Boden unter den Füßen, fängt nur Schatten auf
const boden=new THREE.Mesh(new THREE.CircleGeometry(620,64),new THREE.ShaderMaterial({uniforms:LICHT,transparent:true,depthWrite:false,side:THREE.FrontSide,vertexShader:'uniform mat4 schM;varying vec3 vS;varying vec2 p;void main(){vec4 w=modelMatrix*vec4(position,1.);p=position.xy;vS=(schM*w).xyz*.5+.5;gl_Position=projectionMatrix*viewMatrix*w;}',
 fragmentShader:'uniform float fein,schB;uniform vec3 eF;uniform sampler2D schT;varying vec3 vS;varying vec2 p;void main(){float s=0.,a=1.-smoothstep(180.,610.,length(p-vec2(0.,60.)));vec2 e=abs(vS.xy-.5);if(fein>.5&&max(e.x,e.y)<.499)s=1.-step(vS.z-schB*2.,texture2D(schT,vS.xy).r);vec3 g=vec3(1.05,.92,1.12);if(fein>.5)gl_FragColor=vec4(.05*(1.-s)*g*eF*a,a*.6);else gl_FragColor=vec4(.17*g*(1.-.6*s),a*.5);}'}));
boden.position.set(0,-60,-5);boden.renderOrder=-1;szene.add(boden);
