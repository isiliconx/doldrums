const bottleY=1.58;
const bottleProfile=[[-3.80,.0001],[-3.80,.56],[-3.79,.90],[-3.765,1.065],[-3.71,1.19],[-3.61,1.28],[-3.47,1.326],[-3.24,1.346],[-2.85,1.349],[1.25,1.348],[1.67,1.331],[1.97,1.285],[2.198,1.206],[2.39,1.085],[2.56,.926],[2.73,.714],[2.86,.557],[3.015,.439],[3.20,.367],[3.36,.345],[3.55,.344],[3.665,.354],[3.708,.386],[3.77,.409],[3.86,.413],[3.94,.405],[3.99,.375],[4.012,.333],[4.012,.268],[3.975,.24],[3.88,.233],[3.65,.237]];
function radiusAt(x){
 let i=1;while(i<bottleProfile.length-4&&x>bottleProfile[i][0])i++;
 const [a,b]=bottleProfile[i-1],[c,d]=bottleProfile[i];const t=(x-a)/(c-a || 1);
 return lerp(b,d,clamp(t));
}
function revolution(anchors,N=132){
 const p=[],uv=[],faces=[]; const A=[];
 for(let i=0;i<anchors.length-1;i++){
  const b=anchors[i],c=anchors[i+1],d=anchors[min(i+2,anchors.length-1)],a=anchors[max(i-1,0)];
  const n=max(3,Math.ceil(abs(c[0]-b[0])*10));
  for(let j=0;j<n;j++){const t=j/n;
   const travel=lerp(b[0],c[0],t),r=b[1]+t*(.5*(c[1]-a[1])+t*(a[1]-2.5*b[1]+2*c[1]-.5*d[1]+t*(.5*(d[1]-a[1])+1.5*(b[1]-c[1]))));
   A.push([travel,clamp(r,min(b[1],c[1]),max(b[1],c[1]))]);}
 }
 A.push(anchors[anchors.length-1]);
 for(let i=0;i<A.length;i++){
  let [x,r]=A[i];
  for(let j=0;j<=N;j++){
   let a=j/N*TAU;
   const wobble=.004*sin(a*7+x*2.9)+.003*sin(a*3-x*3.2);
   p.push(x,bottleY+(r+wobble)*cos(a),(r+wobble)*sin(a));uv.push((x+3.8)/7.812,j/N);
   if(i<A.length-1&&j<N){let k=i*(N+1)+j;faces.push(k,k+1,k+N+1,k+1,k+N+2,k+N+1);}
  }
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(faces);g.computeVertexNormals();return g;
}
const glassUniform={img:{value:surface.texture},dep:{value:surface.depthTexture},viewport:{value:viewport},power:{value:0},phase:{value:0}};
const glassShader=new T.ShaderMaterial({uniforms:glassUniform,side:T.FrontSide,depthTest:true,depthWrite:true,vertexShader:`
 varying vec3 P; varying vec3 N; varying vec3 vN; varying vec2 bottleUV;
 void main(){vec4 wp=modelMatrix*vec4(position,1.);P=wp.xyz;N=normalize(mat3(modelMatrix)*normal);vN=normalize(normalMatrix*normal);bottleUV=uv;gl_Position=projectionMatrix*viewMatrix*wp;}
 `,fragmentShader:`
 varying vec3 P; varying vec3 N; varying vec3 vN; varying vec2 bottleUV;
 uniform sampler2D img;uniform sampler2D dep;uniform vec2 viewport;uniform float power;uniform float phase;
 ${noiseGL}
 ${crtFrag}
 vec3 mirrorRoom(vec3 r){
  float x=r.x/(abs(r.z)+.038), y=r.y/(abs(r.z)+.04);
  float w=(1.-smoothstep(.30,.36,abs(x+.26)))*(1.-smoothstep(.48,.55,abs(y-.74)))*smoothstep(.07,.46,-r.z);
  float div=smoothstep(.026,.056,abs(x+.26))*smoothstep(.025,.06,abs(y-.75));
  float higher=pow(max(dot(r,normalize(vec3(-.12,.87,.48))),.0),35.);
  float kicker=pow(max(dot(r,normalize(vec3(-.65,.28,-.57))),.0),41.);
  return vec3(.034,.06,.072)+vec3(.37,.64,.80)*w*(.28+.72*div)+vec3(.73,.84,.87)*higher+vec3(.4,.65,.86)*kicker;
 }
 void main(){
  vec2 uv=gl_FragCoord.xy/viewport;
  float opaque=texture2D(dep,uv).r;
  if(gl_FragCoord.z>opaque+.00010)discard;
  vec3 sight=normalize(cameraPosition-P);
  vec3 n=normalize(N+.009*vec3(noise2(P.xz*5.3)-.5,noise2(P.xy*6.4)-.5,noise2(P.yz*6.3)-.5));
  float nd=max(dot(sight,n),.0);
  float f=.021+.64*pow(1.-nd,4.8);
  float profile=1.-smoothstep(.14,.59,P.x+3.64);profile=max(profile,.7*smoothstep(1.65,2.89,P.x));
  float wobble=(noise2(P.xy*7.3)-.5)*.0028;
  vec2 offset=(vN.xy*.0185*(.09+pow(1.-nd,2.15)*1.26+profile*.66)+vec2(wobble,-wobble*.8))*vec2(viewport.y/viewport.x,1.);
  vec2 u=clamp(uv-offset,.001,.999);
  vec3 mid=texture2D(img,u).rgb;
  vec3 transmission=vec3(texture2D(img,clamp(u-offset*.09,.001,.999)).r,mid.g,texture2D(img,clamp(u+offset*.11,.001,.999)).b);
  transmission*=vec3(.829,.979,.969);
  vec3 r=reflect(-sight,n);
  vec3 refl=mirrorRoom(r);
  vec3 fireV=vec3(4.17,2.55,-1.73)-P;
  float fire=pow(max(dot(r,normalize(fireV)),.0),54.)/(.38+dot(fireV,fireV)*.076);
  refl+=vec3(1.95,.69,.21)*fire;
  float rim=pow(1.-nd,9.)*(.09+.10*pow(max(0.,n.y),.66));
  float scratches=smoothstep(.92,.985,fbm(vec2(P.x*1.55,P.y*211.+P.z*138.)))*(.25+f);
  vec2 dropGrid=vec2(bottleUV.x*93.,bottleUV.y*63.);
 vec2 dropId=floor(dropGrid), dropPos=fract(dropGrid);
 vec2 dropCentre=vec2(.13+.74*hash21(dropId+88.),.13+.74*hash21(dropId-52.));
 float bead=(1.-smoothstep(.035,.123,length((dropPos-dropCentre)*vec2(1.,.81))))*smoothstep(.945,.975,hash21(dropId+17.));
 float scatter=.026*pow(1.-nd,2.25)*smoothstep(.4,1.7,P.y);
  float flash=power*pow(max(0.,dot(r,normalize(vec3(.36,.89,-.27)))),4.);
  vec3 c=transmission*(1.-.62*f)+refl*(f+.042)+vec3(.27,.59,.63)*(rim+scatter+scratches*.46+bead*(.019+f*.116))+vec3(.29,.59,.88)*flash*.125;
  c+=glow(img,u,viewport)*.82;
  gl_FragColor=vec4(grade(c,uv),1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
 }
 `});
const bottleMesh=mesh(revolution(bottleProfile),glassShader,glassScene,0,0,0,false);
const corkTex=raster(512,256,(u,v,x,y)=>{
 const coarse=n2(u*40,v*28), pore=n2(u*119,v*87), macro=n2(u*19,v*12), speck=hash(x,y);
 const c=153+coarse*49+macro*35+speck*24-95*smooth(.67,.885,pore)-35*smooth(.60,.91,n2(u*46,v*96));
 return[c,c*.701,c*.442];
});
const corkMat=mat(0xbaa181,{map:corkTex,bumpMap:corkTex,bumpScale:.053,roughness:.88});
let stopper=cyl(.246,.29,.61,corkMat,scene,4.075,bottleY,0,72);stopper.rotation.z=PI/2;
const seal=tor(.356,.045,brassDark,scene,3.587,bottleY,0);seal.rotation.y=PI/2;
for(let i=0;i<5;i++){
 let q=tor(.348+i*.003,.012,ropes,scene,3.537+i*.025,bottleY,0);q.rotation.y=PI/2;
}
const threads=[V(3.57,1.63,.342),V(3.65,1.24,.34),V(3.81,1.01,.48),V(3.99,.247,.54),V(4.29,.091,.53)];
curve(threads,.013,ropes,scene,48);
const waveBase=.835;
function wave(x,z,q){
 const a=2.96*x+1.02*z-7*q,b=5.03*x-2.72*z+10*q,c=1.83*x+3.91*z-6*q,d=10.3*x+8.64*z-19*q;
 const w=.106*sin(a)+.038*sin(a*2+.62)+.064*sin(b)+.064*sin(c)+.013*sin(d);
 const sh=max(0,1-Math.abs(z)*.62);
 return waveBase+w*(.71+.26*sh);
}
const waveGL=`
 float ht(vec2 p,float q){
  float a=2.96*p.x+1.02*p.y-7.*q,b=5.03*p.x-2.72*p.y+10.*q,c=1.83*p.x+3.91*p.y-6.*q,d=10.3*p.x+8.64*p.y-19.*q;
  return .835+(.106*sin(a)+.038*sin(a*2.+.62)+.064*sin(b)+.064*sin(c)+.013*sin(d))*(.71+.26*max(0.,1.-abs(p.y)*.62));
 }
`;
const waveU={q:{value:0},power:{value:0},shipPos:{value:new T.Vector2()}};
const waterShader=new T.ShaderMaterial({uniforms:waveU,side:T.DoubleSide,vertexShader:`
 ${waveGL} uniform float q;varying vec3 P;varying float dist;
 void main(){P=position;P.y=ht(position.xz,q);dist=uv.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(P,1.);}
 `,fragmentShader:`
 ${noiseGL}${waveGL}
 uniform float q;uniform float power;uniform vec2 shipPos;varying vec3 P;varying float dist;
 void main(){
  vec2 p=P.xz,q2=vec2(sin(q),cos(q));
  vec2 dx=vec2(.018,0),dz=dx.yx;
  float hx=(ht(p+dx,q)-ht(p-dx,q))/.036,hz=(ht(p+dz,q)-ht(p-dz,q))/.036;
  float n1=fbm(p*19.+q2*1.73),n2=fbm(p*32.-q2*3.21);
  float nFine=fbm(p*69.+q2*4.2);
  vec3 n=normalize(vec3(-hx+(n1-.5)*.35,1.,-hz+(n2-.5)*.32));
  vec3 v=normalize(cameraPosition-P),r=reflect(-v,n);
  float fr=.020+.65*pow(1.-max(0.,dot(n,v)),5.);
  vec3 light=normalize(vec3(-.37,.77,-.55)),fire=normalize(vec3(4.17,2.55,-1.73)-P);
  float skyl=pow(max(dot(r,light),0.),20.),warm=pow(max(dot(r,fire),0.),44.);
  vec3 c=mix(vec3(.009,.029,.037),vec3(.024,.113,.133),n1*.65+.17);
  c+=vec3(.14,.25,.32)*(fr*.66+.32*skyl);
  c+=vec3(.78,.27,.064)*warm*.63;
  c+=vec3(.19,.34,.64)*(power*(.19+.49*pow(max(0.,dot(r,normalize(vec3(.29,.88,-.19)))),8.)));
  float wav=sin(p.x*2.96+p.y*1.02-q*7.);
  float broad=smoothstep(.934,1.,wav)*smoothstep(.47,.64,n1*.65+n2*.24+nFine*.18);
  float chipped=smoothstep(.94,1.0,wav)*smoothstep(.64,.81,n2*.77+nFine*.28)*.45;
  float surf=smoothstep(.0,.008,min(dist,1.-dist))*smoothstep(.018,.085,min(dist,1.-dist));
  float wall=(1.-smoothstep(.009,.075,min(dist,1.-dist)))*smoothstep(.41,.64,n2);
  vec2 s=p-shipPos;float radius=length(s/vec2(1.72,.48));
  float wake=exp(-abs(radius-.96)*14.)*smoothstep(.44,.7,n1*.72+n2*.5)*(.45+.55*smoothstep(-1.5,.8,s.x));
  float foam=clamp(broad*.72+chipped+wall*.58+wake,0.,.94);
  vec3 cap=vec3(.39,.56,.57)*(.76+power*.63)*(.66+.39*nFine);
  c=mix(c,cap,foam);
  gl_FragColor=vec4(c,1.);
 }
 `});
const gWater=new T.PlaneGeometry(1,1,139,72), pw=gWater.attributes.position;
function waterZ(x){return Math.sqrt(max(.001,(radiusAt(x)-.036)**2-(bottleY-waveBase)**2))*.975;}
gWater.rotateX(-PI/2);for(let i=0;i<pw.count;i++){let x=lerp(-3.665,2.65,pw.getX(i)+.5), z=pw.getZ(i)*2*waterZ(x);pw.setXYZ(i,x,waveBase,z);}gWater.computeBoundingSphere();
mesh(gWater,waterShader,scene,0,0,0,false);
const liquidSide=new T.ShaderMaterial({uniforms:waveU,side:T.DoubleSide,vertexShader:`
 ${waveGL}uniform float q;varying vec3 P;varying float f;
 void main(){P=position;f=uv.y;P.y=mix(P.y,ht(P.xz,q),f);gl_Position=projectionMatrix*modelViewMatrix*vec4(P,1.);}
 `,fragmentShader:`
 ${noiseGL}varying vec3 P;varying float f;uniform float q;uniform float power;
 void main(){float a=fbm(vec2(P.x*14.+P.z*10.,P.y*65.));float v=pow(f,5.);vec3 c=mix(vec3(.005,.012,.014),vec3(.019,.047,.054),a*.62+v*.38);c+=vec3(.042,.10,.12)*a*v;c+=vec3(.04,.088,.108)*v*power;gl_FragColor=vec4(c,1.);}
 `});
function sideWater(){
 const p=[],uv=[],ind=[],N=140,M=17;
 for(const s of [-1,1])for(let i=0;i<=N;i++){const x=lerp(-3.67,2.66,i/N),r=radiusAt(x)-.043,b=bottleY-r;
  for(let j=0;j<=M;j++){const f=j/M,y=lerp(b,waveBase,f);
   p.push(x,y,s*sqrt0(r*r-(y-bottleY)**2)*.981);uv.push(i/N,f);let k=p.length/3-1;
   if(i<N&&j<M)ind.push(k,k+1,k+M+1,k+1,k+M+2,k+M+1);
  }
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ind);return g;
}
function sqrt0(x){return Math.sqrt(max(.0001,x));}
mesh(sideWater(),liquidSide,scene,0,0,0,false);
const clouds=[],stripes=[];
function cloudMap(seed){
 const loops=Array.from({length:9},(_,i)=>[.09+i*.105,.35+hash(i,seed)*.26,.17+hash(i+5,seed)*.14,.21+hash(i+38,seed)*.2]);
 return raster(384,192,(u,v,x,y)=>{
 let A=0;for(const [a,b,r,h] of loops)A=max(A,1-((u-a)/r)**2-((v-b)/h)**2);
 let f=n2(u*13+seed,v*13)*.50+n2(u*30+seed,v*30)*.28+n2(u*71+seed,v*71)*.15+n2(u*119+seed,v*133)*.07;
 let den=smooth(-.01,.46,A+.94*(f-.42)-.30)*(1-smooth(.84,1.,abs(u-.5)*2));
 let shade=67+46*f+21*smooth(.63,.13,v);
 return[shade*.81,shade*.96,shade*1.07,den*255];
 });
}
const cloudMaps=[cloudMap(3),cloudMap(15),cloudMap(37)];
for(let i=0;i<18;i++){
 const x=-2.99+(i%9)*.55+rand()*.19,z=(i<9?-.51:.32)+rand()*.27,y=2.23+rand()*.26+.10*sin(i*1.47);
 const o=sprite(0x6d94a4,.5+rand()*.14,scene,x,y,z,1.02+rand()*.66,.39+rand()*.24,cloudMaps[i%3],T.NormalBlending);o.material.rotation=(rand()-.5)*.42;
 clouds.push({o,x,y,z,r:rand()*TAU});
}
for(let i=0;i<4;i++){
 const x=-2.67+i*1.23;
 const o=sprite(0x5d929d,.24,scene,x,1.07,-.72,2.24,.46,cloudMaps[i%3],T.NormalBlending);
 stripes.push({o,x});
}
const rainN=535,rain=new Float32Array(rainN*6),rainOpacity=new Float32Array(rainN*2),rainData=[];
for(let i=0;i<rainN;i++)rainData.push([rand(),rand(),rand(),rand(),rand()]);
const rainG=new T.BufferGeometry();rainG.setAttribute('position',new T.BufferAttribute(rain,3));rainG.setAttribute('alpha',new T.BufferAttribute(rainOpacity,1));
const weatherU={power:{value:0},pixel:{value:0}};
const fragRain=`
 varying float a;uniform float power;
 void main(){gl_FragColor=vec4(vec3(.32,.53,.63)*(1.+power*.7),a);}`;
const rainMat=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:weatherU,vertexShader:`
 attribute float alpha;varying float a;
 void main(){a=alpha;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
 `,fragmentShader:fragRain});
const rainLines=new T.LineSegments(rainG,rainMat);rainLines.frustumCulled=false;scene.add(rainLines);
const dropsN=386,dropsP=new Float32Array(dropsN*3),dropsA=new Float32Array(dropsN),dropsK=new Float32Array(dropsN),drops=[];
for(let i=0;i<dropsN;i++)drops.push([rand(),rand(),rand(),rand(),rand(),rand()]);
const sprayG=new T.BufferGeometry();sprayG.setAttribute('position',new T.BufferAttribute(dropsP,3));sprayG.setAttribute('alpha',new T.BufferAttribute(dropsA,1));sprayG.setAttribute('sz',new T.BufferAttribute(dropsK,1));
const sprayMat=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:weatherU,vertexShader:`
 attribute float alpha;attribute float sz;uniform float pixel;varying float a;
 void main(){vec4 v=modelViewMatrix*vec4(position,1.);a=alpha;gl_Position=projectionMatrix*v;gl_PointSize=clamp(sz*pixel/-v.z,.65,7.);}
 `,fragmentShader:`
 varying float a;uniform float power;
 void main(){float z=length(gl_PointCoord-.5)*2.;float f=1.-smoothstep(.15,1.,z);gl_FragColor=vec4(vec3(.45,.69,.76)*(1.+.7*power),a*f);}
 `});
const spray=new T.Points(sprayG,sprayMat);spray.frustumCulled=false;scene.add(spray);
const lightning=[];
function makeBolt(x,z,n){
 const g=group(x,0,z), m=new T.MeshBasicMaterial({color:0x9fdaff,transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending});m.color.multiplyScalar(3.25);
 const b=new T.MeshBasicMaterial({color:0x86b8ff,transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending});
 const pp=[V(0,2.57,0)];
 for(let j=1;j<=14;j++){const old=pp[j-1],a=j/14;pp.push(V(old.x+(rand()-.53)*.28,2.59-a*(1.30+n%2*.22),(rand()-.5)*(.12+.18*a)));}
 function draw(nodes,s){
  for(let j=0;j<nodes.length-1;j++){let fade=lerp(1,.36,j/(nodes.length-1));let a=rod(nodes[j],nodes[j+1],s*fade,m,g,s*fade,5);a.castShadow=false;a.receiveShadow=false;let h=rod(nodes[j],nodes[j+1],s*fade*3.6,b,g,s*fade*3.6,5);h.castShadow=false;h.receiveShadow=false;}
 }
 draw(pp,.015);
 for(const i of [3,5,8]){
  const k=[pp[i]],sign=i%3?1:-1;
  for(let j=1;j<6;j++){const old=k[j-1];k.push(V(old.x+(.035+rand()*.112)*sign,old.y-.09-rand()*.075,old.z+(rand()-.5)*.15));}
  draw(k,.007);
 }
 g.visible=false;
 const flashGlow=sprite(0x709eff,0,g,.04,2.25,.012,1.6,1.46);
 lightning.push({g,m,b,flashGlow,x,z});
}
makeBolt(1.51,-.41,0);makeBolt(-1.85,-.40,1);makeBolt(.93,-.50,2);makeBolt(-2.82,-.36,3);
const cue=[4.62,14.87,26.46,37.57];
function pulses(delta){
 return .99*Math.exp(-Math.pow((delta-.063)/.043,2))+.91*Math.exp(-Math.pow((delta-.177)/.051,2))+.48*Math.exp(-Math.pow((delta-.293)/.091,2))+.18*Math.exp(-Math.pow((delta-.43)/.13,2));
}
function updateStorm(t,q){
 let power=0;
 for(let i=0;i<lightning.length;i++){
  const b=lightning[i],d=(t-cue[i]+48)%48,p=d<1.15?pulses(d):0;
  if(p>power){power=p;strike.position.set(b.x,2.59,b.z);}
  b.g.visible=p>.052;b.m.opacity=clamp(p*1.2);b.b.opacity=clamp(p*.32);b.flashGlow.material.opacity=p*.77;
 }
 strike.intensity=power*24;waveU.q.value=q;waveU.power.value=power;glassUniform.power.value=power;weatherU.power.value=power;
 waveU.shipPos.value.set(ship.position.x,ship.position.z);
 for(const v of clouds){
  const o=v.o;o.position.set(v.x+.061*sin(q*3+v.r),v.y+.044*sin(q*4+v.r),v.z+.05*cos(q*6+v.r));
  const proximity=max(.37,1-abs(strike.position.x-v.x)*.23);
  o.material.color.setRGB(.26+power*.70*proximity,.39+power*.98*proximity,.48+power*1.28*proximity);
 }
 for(const v of stripes)v.o.position.x=v.x+.105*sin(q*4+v.x);
 for(let i=0;i<rainN;i++){
  const [a,b,c,d,e]=rainData[i],f=fract(a+q/TAU*(34+Math.floor(28*e))), y=lerp(2.61,.91,f),x=lerp(-3.49,2.26,b)+(f-.5)*.39;
  const z=(c-.5)*2*max(.05,min(.97,sqrt0((radiusAt(x)-.08)**2-(y-bottleY)**2)-.06));let k=i*6;
  rain[k]=x;rain[k+1]=y;rain[k+2]=z;
  rain[k+3]=x-.032-d*.031;rain[k+4]=y+.073+d*.104;rain[k+5]=z-.02-d*.012;
  const a0=(.021+e*.084)*smooth(0,.07,f)*(1-smooth(.90,1,f))*(1+power*.60);
  rainOpacity[i*2]=a0;rainOpacity[i*2+1]=a0*.25;
 }
 rainG.attributes.position.needsUpdate=rainG.attributes.alpha.needsUpdate=true;
 for(let i=0;i<dropsN;i++){
   const [a,b,c,d,e,f]=drops[i],life=fract(a+q/TAU*(42+(e*35|0)));let x,z,y;
   if(i<158){
    const burst=(i%4<2?-1:1);
    x=ship.position.x+burst*1.38+(b-.5)*.72-life*(.16+.62*d);
    z=(c-.5)*1.54+life*(c-.48)*.69;
    y=wave(x,z,q)+life*(1-life)*(1.17+1.38*f);
   }else{
    x=lerp(-3.53,2.42,b)-life*.17;
    z=(c-.5)*2*waterZ(x)*.95;
    y=wave(x,z,q)+life*(1-life)*(.24+.8*f);
   }
   const k=i*3;dropsP[k]=x;dropsP[k+1]=y;dropsP[k+2]=z;
   const buoy=max(0,min(1,1-max(0,abs(z)-waterZ(x))*9));
   dropsA[i]=(.13+d*.52)*sin(PI*life)**.84*buoy;
   dropsK[i]=.013+.03*f;
 }
 sprayG.attributes.position.needsUpdate=sprayG.attributes.alpha.needsUpdate=sprayG.attributes.sz.needsUpdate=true;
 return power;
}
