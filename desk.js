const woodPixels=(u,v,x,y)=>{
 const coarse=n2(u*4,v*13)*.6+n2(u*12,v*35)*.4;
 const plank=Math.floor(v*7),pl=fract(v*7);
 const bend=n2(u*4+19,v*26)*.65+n2(u*13,v*47)*.16;
 const knot1=Math.hypot((u-.28)*.15,(v-.42)*1.25),knot2=Math.hypot((u-.76)*.22,(v-.73)*1.25);
 const lines=(.5+.5*sin(390*v+31*bend+14*Math.exp(-knot1*49)+13*Math.exp(-knot2*44)+.7*sin(u*43)));
 const small=n2(u*55,v*460), fleck=hash(x,y);
 let c=68+coarse*48+lines*20+small*18+fleck*10+hash(plank,4)*27;
 c*=.35+.65*smooth(0,.016,min(pl,1-pl));
 c*=1-.55*max(Math.exp(-knot1*100),Math.exp(-knot2*100));
 return [c*.98,c*.62,c*.391];
};
const wood=raster(1024,768,woodPixels), woodB=raster(1024,768,(u,v,x,y)=>{const a=woodPixels(u,v,x,y)[0]*1.47;return [a,a,a]},false);
const deskMat=mat(0xa78160,{map:wood,bumpMap:woodB,bumpScale:.046,roughness:.49,envMapIntensity:.46});
const polish=new T.MeshPhysicalMaterial({map:wood,bumpMap:woodB,bumpScale:.044,roughness:.61,color:0xb3845f,clearcoat:.12,clearcoatRoughness:.44,envMapIntensity:.29});
const darkest=mat(0x392114,{map:wood,bumpMap:woodB,bumpScale:.036});
polish.onBeforeCompile=s=>{
 s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 woodP;').replace('#include <worldpos_vertex>','#include <worldpos_vertex>\nwoodP=(modelMatrix*vec4(transformed,1.)).xyz;');
 s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 woodP;').replace('#include <opaque_fragment>',`float shade=1.-.94*smoothstep(2.8,8.9,length((woodP.xz-vec2(-.3,.0))*vec2(.55,1.)));
 outgoingLight *= shade;
 #include <opaque_fragment>`);
};
box(24,.22,15.4,polish,scene,0,-.115,-2.52);
box(24,.13,13.7,darkest,scene,0,-.26,-1.73);
box(24,.08,13.79,deskMat,scene,0,-.37,-1.76);
box(24,.39,13.62,darkest,scene,0,-.57,-1.78);
const carve=mat(0x372720,{roughness:.34});
for(const z of [5.12,4.99])box(24,.017,.023,carve,scene,0,-.32,z);
const floor=mat(0x2a2521,{map:wood,roughness:.93});
box(70,.15,70,floor,scene,0,-1.94,0);
const wall=mat(0x121719,{roughness:.95});
mesh(new T.PlaneGeometry(38,14),wall,scene,0,5,-7.9,false);
const wall2=mat(0x202724,{roughness:.95});mesh(new T.PlaneGeometry(26,14),wall2,scene,-12,4,-2,false).rotation.y=PI/2;
const windowFrame=mat(0x2d2a24,{roughness:.69});
const softWindow=texture(512,512,(g,w,h)=>{
 let d=g.createLinearGradient(0,0,w,h);d.addColorStop(0,'#7595a2');d.addColorStop(.4,'#243c50');d.addColorStop(1,'#171f32');g.fillStyle=d;g.fillRect(0,0,w,h);
 for(let i=0;i<1200;i++){const x=rand()*w,y=rand()*h,r=rand();g.strokeStyle='rgba(148,192,220,'+(r*.22)+')';g.lineWidth=.4+r;g.beginPath();g.moveTo(x,y);g.lineTo(x+.9,y+2+20*r);g.stroke();}
 for(let i=0;i<70;i++){const x=rand()*w,y=390+rand()*122,r=3+rand()*16;const a=g.createRadialGradient(x,y,0,x,y,r);a.addColorStop(0,i%5?'#e0b67b5c':'#7ab3b85b');a.addColorStop(1,'#b9b99300');g.fillStyle=a;g.fillRect(x-r,y-r,2*r,2*r);}
});
const winGroup=group(-5.5,3.72,-7.72);
box(4.7,6.4,.12,windowFrame,winGroup);
mesh(new T.PlaneGeometry(4.45,6.1),new T.MeshBasicMaterial({map:softWindow,color:0x8f9ca3}),winGroup,0,0,.071,false);
for(const yy of [-2.06,0,2.06])box(4.49,.105,.14,windowFrame,winGroup,0,yy,.13);
for(const xx of [-1.48,0,1.48])box(.1,6.13,.14,windowFrame,winGroup,xx,0,.13);
box(5.05,.145,.38,windowFrame,winGroup,0,-3.18,.22);
const paper=texture(1024,760,(g,w,h)=>{
 const raw=g.createImageData(w,h);let k=0;for(let y=0;y<h;y++)for(let x=0;x<w;x++){
 const u=x/w,v=y/h, dist=min(u,1-u,v,1-v),a=n2(u*14,v*12)+.25*n2(u*66,v*71),b=n2(u*6,v*5),edge=Math.exp(-dist*28);
 const q=207+a*22+b*18-67*edge+hash(x,y)*11;
 raw.data[k++]=q;raw.data[k++]=q*.802+n2(u*22,v*20)*7;raw.data[k++]=q*.53+8;raw.data[k++]=255;
 }g.putImageData(raw,0,0);
 g.save();g.strokeStyle='rgba(62,37,20,.51)';g.lineWidth=1.9;g.strokeRect(27,27,w-54,h-54);g.strokeRect(33,33,w-66,h-66);
 g.strokeStyle='rgba(86,61,31,.31)';g.lineWidth=1;
 for(let x=80;x<w-33;x+=62){g.beginPath();g.moveTo(x,33);g.lineTo(x,h-33);g.stroke();}
 for(let y=88;y<h-33;y+=56){g.beginPath();g.moveTo(33,y);g.lineTo(w-33,y);g.stroke();}
 function land(cx,cy,rx,ry,seed){
   const outline=(extend=0)=>{g.beginPath(); for(let i=0;i<=230;i++){const a=i/230*TAU;let d=.84+.12*sin(a*5+seed)+.08*sin(a*13+seed)+.045*sin(a*29+seed)+.026*sin(a*57+seed),x=cx+cos(a)*(rx+extend)*d,y=cy+sin(a)*(ry+extend)*d; i?g.lineTo(x,y):g.moveTo(x,y);}g.closePath()};
   outline();g.fillStyle='rgba(84,82,44,.27)';g.fill();g.strokeStyle='rgba(60,48,26,.76)';g.lineWidth=2.2;g.stroke();for(let j=1;j<=3;j++){outline(j*4);g.lineWidth=.8;g.strokeStyle='rgba(65,51,32,'+(.24-j*.035)+')';g.stroke();}
 }
 land(305,310,227,176,4);land(721,218,142,86,1);land(681,518,198,103,2);land(571,408,28,18,7);land(525,463,21,13,3);land(419,519,36,22,2);land(797,310,27,12,3);
 g.strokeStyle='rgba(110,63,31,.33)';g.lineWidth=1.0;
 const cx=810,cy=470;for(let i=0;i<16;i++){let a=i/16*TAU;g.beginPath();g.moveTo(cx,cy);g.lineTo(cx+cos(a)*300,cy+sin(a)*240);g.stroke();}
 for(let i=0;i<250;i++){const x=48+rand()*(w-90),y=45+rand()*(h-90);g.fillStyle='rgba(89,77,46,.39)';g.font='10px Georgia';g.fillText((18+(rand()*74|0))+'',x,y);}
 g.fillStyle='#5e452b';g.textAlign='center';g.font='italic 29px Georgia';g.fillText('The Western Reaches',545,653);
 g.font='17px Georgia';g.fillText('SOUNDINGS IN FATHOMS  ·  1857',545,680);
 g.save();g.setLineDash([4,9]);g.strokeStyle='#864c37';g.lineWidth=2.5;g.beginPath();g.moveTo(448,305);g.bezierCurveTo(500,413,655,335,832,435);g.stroke();g.restore();
 g.restore();
});
const paperGeo=new T.PlaneGeometry(5.4,3.45,50,32);
const pa=paperGeo.attributes.position;for(let i=0;i<pa.count;i++){const x=pa.getX(i),y=pa.getY(i),edge=max(0,(abs(x)-2.14)/.57),corn=max(0,(abs(y)-1.23)/.49);pa.setZ(i,.005+.075*edge*edge*(.45+.55*cos(y*2+x))+.074*corn*corn*(.5+.5*sin(x*2.05))+.015*sin(x*2+y*3));}paperGeo.computeVertexNormals();
const parch=mesh(paperGeo,mat(0xe8d1a2,{map:paper,bumpMap:paper,bumpScale:.012,side:T.DoubleSide,roughness:.84}),scene,-2.17,.028,2.03);
parch.rotation.set(-PI/2,0,-.28);
const leather=mat(0x30251c,{roughness:.88,map:wood,bumpMap:woodB,bumpScale:.03});
const leaf=mat(0xa2875c,{roughness:.82,map:wood});
const book1=group(-5.20,.15,-2.85);book1.rotation.y=-.18;
box(2.1,.13,1.42,leaf,book1,0,.08);box(2.2,.045,1.48,leather,book1,0,.015);box(2.2,.055,1.48,leather,book1,0,.168);
for(let i=0;i<6;i++)box(.025,.05,1.5,mat(0x5d432b),book1,-.96+i*.39,.17);
const book2=group(-5.32,.34,-2.91);book2.rotation.y=.14;
box(1.73,.15,1.25,leaf,book2,0,.035);box(1.85,.042,1.34,mat(0x2f2122,{map:wood}),book2,0,-.05);box(1.85,.045,1.34,mat(0x2f2122,{map:wood}),book2,0,.122);
const brass=mat(0xc18a43,{metalness:.78,roughness:.26,envMapIntensity:1.6});
const brassDark=mat(0x725131,{metalness:.78,roughness:.4,envMapIntensity:1.22});
const agedMetal=raster(256,256,(u,v,x,y)=>{let a=113+47*n2(u*34,v*39)+52*n2(u*7,v*5)+hash(x,y)*31;return[a,a*.79,a*.51]});
brass.map=agedMetal;brass.bumpMap=agedMetal;brass.bumpScale=.02;
const compass=group(2.37,.045,2.03);compass.rotation.y=.31;
cyl(.685,.63,.14,brassDark,compass,0,.078);cyl(.698,.698,.058,brass,compass,0,.163);
const dial=texture(512,512,(g,w,h)=>{
 const cx=w/2,cy=h/2;let p=g.createRadialGradient(cx,cy,20,cx,cy,240);p.addColorStop(0,'#ded0a6');p.addColorStop(.82,'#b9a77a');p.addColorStop(1,'#7e6543');g.fillStyle=p;g.fillRect(0,0,w,h);
 for(let i=0;i<9000;i++){let x=rand()*w,y=rand()*h;g.fillStyle=i%3?'#9b7d4d18':'#fcdeb134';g.fillRect(x,y,1+rand()*2,1+rand()*2);}
 for(let i=0;i<144;i++){const a=i*TAU/144, L=i%12===0?28:i%4===0?17:9;g.beginPath();g.strokeStyle='#372c25';g.lineWidth=i%12===0?3:1.3;g.moveTo(cx+cos(a)*234,cy+sin(a)*234);g.lineTo(cx+cos(a)*(234-L),cy+sin(a)*(234-L));g.stroke();}
 for(let i=0;i<8;i++){const a=i*TAU/8,ra=i%2===0?160:115,x=cx+cos(a)*ra,y=cy+sin(a)*ra;g.beginPath();g.moveTo(x,y);g.lineTo(cx+cos(a+1.19)*30,cy+sin(a+1.19)*30);g.lineTo(cx,cy);g.closePath();g.fillStyle='#382b24';g.fill();g.beginPath();g.moveTo(x,y);g.lineTo(cx+cos(a-1.19)*30,cy+sin(a-1.19)*30);g.lineTo(cx,cy);g.closePath();g.fillStyle='#806c4f';g.fill();}
 g.textAlign='center';g.textBaseline='middle';g.fillStyle='#30251d';g.font='bold 43px Georgia';for(const [v,x,y] of [['N',cx,66],['E',447,cy],['S',cx,447],['W',67,cy]])g.fillText(v,x,y);
 g.font='18px Georgia';g.fillText('MERIDIAN',cx,282);g.fillText('LIVERPOOL',cx,309);
});
cyl(.613,.613,.011,mat(0xf0dfb7,{map:dial,roughness:.52}),compass,0,.192);
const ring=tor(.649,.029,brass,compass,0,.193);ring.rotation.x=PI/2;
const ring2=tor(.663,.013,brassDark,compass,0,.12);ring2.rotation.x=PI/2;
const glassDial=cyl(.617,.617,.011,new T.MeshPhysicalMaterial({color:0xd8e2dd,transparent:true,opacity:.14,roughness:.18,clearcoat:1,metalness:.25,depthWrite:false}),compass,0,.228);
const needle=group(0,.209,0,compass);needle.rotation.y=-.41;
function dart(l,b,material,p,sign=1){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([0,.01,sign*l,-b,.01,0,b,.01,0],3));g.computeVertexNormals();const q=mesh(g,material,p,0,0,0,false);return q;}
dart(.49,.055,mat(0x812c25,{side:T.DoubleSide,metalness:.27}),needle);dart(.44,.055,mat(0x676c69,{side:T.DoubleSide,metalness:.36}),needle,-1);
cyl(.037,.035,.021,brass,needle,0,.015);
const chainRoot=group(0,0,0,compass);
for(let i=0;i<17;i++){const q=tor(.048,.009,brassDark,chainRoot,-.69-i*.077,.029,.17+sin(i*.43)*.13,16);q.rotation.x=i%2?PI/2:.64;q.rotation.z=-.24;}
const holder=group(4.17,0,-1.73);
cyl(.51,.57,.061,brassDark,holder,0,.035);cyl(.53,.514,.047,brass,holder,0,.081);
cyl(.198,.35,.13,brassDark,holder,0,.138);cyl(.14,.138,.55,brass,holder,0,.44);
for(let i=0;i<5;i++){const p=tor(.13+i*.013,.012,brass,holder,0,.238+i*.11);p.rotation.x=PI/2;}
cyl(.34,.2,.145,brassDark,holder,0,.72);
cyl(.42,.365,.067,brass,holder,0,.82);const dripTray=tor(.378,.022,brass,holder,0,.86);dripTray.rotation.x=PI/2;
const wax=mat(0xb99870,{roughness:.77}), waxEdge=mat(0xba9b71,{roughness:.68});
cyl(.20,.241,1.18,wax,holder,0,1.443,0,52);sphere(.203,.024,.203,waxEdge,holder,0,2.03,0);
for(let i=0;i<15;i++){
 const a=rand()*TAU,h=.12+rand()*.59,x=cos(a)*.198,z=sin(a)*.198;
 sphere(.018+rand()*.012,h*.49,.028,waxEdge,holder,x,1.994-h*.48,z);
}
const melt=tor(.113,.026,mat(0x9c713a,{roughness:.25}),holder,0,2.035);melt.rotation.x=PI/2;
const wick=mat(0x24211c);curve([V(0,2.024,0),V(.014,2.107,0),V(-.014,2.148,0)],.016,wick,holder,13);
const flamePivot=group(.008,2.124,0,holder);
const fireShape=new T.LatheGeometry([new T.Vector2(0,0),new T.Vector2(.046,.022),new T.Vector2(.081,.089),new T.Vector2(.077,.148),new T.Vector2(.054,.213),new T.Vector2(.034,.267),new T.Vector2(.013,.342),new T.Vector2(0,.425)],38);
const flame=new T.ShaderMaterial({side:T.FrontSide,uniforms:{gain:{value:1.0}},vertexShader:`varying vec3 p; varying vec3 n; void main(){p=position;n=normal; vec3 q=position;q.x+=.41*q.y*q.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(q,1.);}`,fragmentShader:`varying vec3 p;varying vec3 n;uniform float gain;
 void main(){float body=smoothstep(.008,.075,p.y)*(1.-smoothstep(.17,.43,p.y));
 vec3 c=mix(vec3(1.85,.25,.018),vec3(4.5,1.45,.29),body);
 c=mix(c,vec3(.59,1.28,2.35),.45*(1.-smoothstep(.0,.053,p.y)));gl_FragColor=vec4(c*gain*.82,1.);}
 `});
mesh(fireShape,flame,flamePivot,0,0,0,false);
const haloTex=texture(256,256,(g,w,h)=>{const a=g.createRadialGradient(w/2,h/2,0,w/2,h/2,w/2);a.addColorStop(0,'rgba(255,255,255,.65)');a.addColorStop(.12,'rgba(255,255,255,.29)');a.addColorStop(.37,'rgba(255,255,255,.12)');a.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=a;g.fillRect(0,0,w,h);});
function sprite(col,alpha,parent,x,y,z,w,h,map=haloTex,blend=T.AdditiveBlending){const o=new T.Sprite(new T.SpriteMaterial({color:col,opacity:alpha,map,depthWrite:false,transparent:true,blending:blend}));o.position.set(x,y,z);o.scale.set(w,h,1);parent.add(o);return o;}
const flameHalo=sprite(0xff8b27,.8,holder,.017,2.25,0,1.33,1.58);
const cradleMat=mat(0x583520,{roughness:.43,map:wood,bumpMap:woodB,bumpScale:.019});
for(const x of [-2.54,1.61]){
 const g=group(x,.018,0),shape=new T.Shape();
 shape.moveTo(-.81,0);shape.lineTo(.81,0);shape.quadraticCurveTo(.90,.03,.85,.12);
 shape.quadraticCurveTo(.82,.23,.77,.44);shape.quadraticCurveTo(.69,.48,.56,.35);
 shape.quadraticCurveTo(0,.083,-.56,.35);shape.quadraticCurveTo(-.70,.492,-.77,.44);
 shape.quadraticCurveTo(-.88,.19,-.86,.07);shape.quadraticCurveTo(-.86,.02,-.81,0);
 const support=mesh(new T.ExtrudeGeometry(shape,{bevelEnabled:true,bevelThickness:.03,bevelSize:.033,bevelSegments:3,depth:.35,curveSegments:20}),cradleMat,g,-.175,0,0);support.rotation.y=PI/2;
 for(const sign of [-1,1]){
  const line=[];for(let j=0;j<=11;j++){let v=j/11;line.push(V(-.199,.052+.041*v,sign*(.26+.43*v)));}curve(line,.009,brassDark,g,18);
  const screw=cyl(.038,.037,.018,brassDark,g,-.005,.289,sign*.783,18);screw.rotation.x=-sign*.73;
 }
}
const ambientContact=texture(256,128,(g,w,h)=>{let d=g.createRadialGradient(w/2,h/2,0,w/2,h/2,h/2);d.addColorStop(0,'#060404df');d.addColorStop(.6,'#0705047c');d.addColorStop(1,'#06040400');g.fillStyle=d;g.scale(2,1);g.fillRect(0,0,w,h);},false);
const contact=mesh(new T.PlaneGeometry(7.35,2.85),new T.MeshBasicMaterial({map:simpleShadow(),depthWrite:false,transparent:true,opacity:.75}),scene,-.42,.009,.09,false);contact.rotation.x=-PI/2;
function simpleShadow(){return texture(256,128,(g,w,h)=>{g.save();g.translate(w/2,h/2);g.scale(w/2,h/2);let c=g.createRadialGradient(0,0,0,0,0,1);c.addColorStop(0,'#090706de');c.addColorStop(.43,'#0a0707ac');c.addColorStop(1,'#07060500');g.fillStyle=c;g.fillRect(-1,-1,2,2);g.restore();},false);}
function updateDesk(q,power){
 const wave=.14*sin(95*q)+.09*sin(143*q+2)+.07*sin(217*q+.3);
 flamePivot.scale.set(1-wave*.19-power*.14,1+wave*.52-power*.12,1-wave*.19);
 flamePivot.rotation.z=wave*.34-power*.33;
 flame.material;flame.uniforms.gain.value=1+wave*.30+power*.33;
 flameHalo.material.opacity=.76+wave*.16+power*.08;
 warm.position.set(4.17+.037*sin(83*q),2.63,-1.73);
 warm.intensity=13.1*(1+wave*.29+power*.12);
 needle.rotation.y=-.36+.009*sin(11*q);
}
