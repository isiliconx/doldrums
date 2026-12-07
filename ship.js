const ship=group(-.32,1,0), sailTick=[];
const hullWood=mat(0xc0845a,{map:wood,bumpMap:woodB,bumpScale:.028,roughness:.47});
const hullDark=mat(0x2e211a,{map:wood,bumpMap:woodB,bumpScale:.02,roughness:.51});
const deckMat=mat(0xa9784b,{map:wood,bumpMap:woodB,bumpScale:.023});
const oak=mat(0x6d411f,{map:wood,roughness:.52});
const paint=mat(0xa8925e,{roughness:.46,metalness:.28}), iron=mat(0x292620,{roughness:.68,metalness:.35});
const ropes=mat(0x6a5640,{roughness:.88}), shroud=mat(0x362d25,{roughness:.93});
const canvasCloth=raster(512,256,(u,v,x,y)=>{
 let seam=sin(v*TAU),line=min(fract(u*5),1-fract(u*5));
 let thread=(x%2)*2+(y%2)*3, spots=n2(u*57,v*43)*14+n2(u*6,v*7)*18, edges=Math.exp(-v*21)+Math.exp(-(1-v)*26);
 let c=201+spots+thread+hash(x,y)*8-28*edges-15*(1-smooth(0,.027,line));
 return[c,c*.913,c*.757];
});
const sailMat=new T.MeshPhysicalMaterial({map:canvasCloth,color:0xe8decb,bumpMap:canvasCloth,bumpScale:.014,roughness:.83,side:T.DoubleSide,envMapIntensity:.88,emissive:0x889b9c,emissiveIntensity:.15});
const seamMat=new T.LineBasicMaterial({color:0x695942,transparent:true,opacity:.63});
const pennantMat=mat(0x8c321f,{roughness:.87,side:T.DoubleSide});
const xs=[-1.61,-1.5,-1.28,-.95,-.55,-.12,.32,.73,1.06,1.33,1.54,1.69,1.78];
const widths=[.255,.327,.429,.465,.485,.476,.441,.383,.298,.215,.129,.063,.005];
const sheer=[.302,.268,.227,.201,.183,.184,.198,.222,.251,.281,.332,.385,.415];
function profileAt(x,array){
 let c=0;while(c+1<xs.length-1&&x>xs[c+1])c++;
 return lerp(array[c],array[c+1],clamp((x-xs[c])/(xs[c+1]-xs[c])));
}
function railX(x,b){return profileAt(x,b);}
function hullGeo(ca,cb){
 const pp=[],uv=[],ids=[],A=76,B=14;
 for(let i=0;i<=A;i++){const x=lerp(xs[0],xs[xs.length-1],i/A),w=profileAt(x,widths),s=profileAt(x,sheer);const keel=-.30+.21*Math.pow(abs((x+.12)/2),3);
 for(let j=0;j<=B;j++){let f=lerp(ca,cb,j/B),z=w*Math.pow(max(.001,sin(f*PI)),.79),y=s-(s-keel)*abs(cos(f*PI)); if(f>.5)z=-z; z=w*sin(f*TAU/2); // reparam below: sides meet at keel
 let h=sin(f*PI),sign=f<.5?1:-1;z=sign*w*Math.pow(abs(cos(f*PI)),.83);
 y=s-(s-keel)*h;
 pp.push(x,y,z);uv.push(i/A,f);
 if(i<A&&j<B){const k=i*(B+1)+j;ids.push(k,k+1,k+B+1,k+1,k+B+2,k+B+1);}
 }}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pp,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ids);g.computeVertexNormals();return g;
}
hullWood.side=T.DoubleSide;hullDark.side=T.DoubleSide;
mesh(hullGeo(0,1),hullWood,ship);
const deckPositions=[],deckUV=[],deckInd=[];
for(let j=0;j<=64;j++){let x=lerp(-1.615,1.77,j/64),w=profileAt(x,widths)*.985,s=profileAt(x,sheer);
for(let i=0;i<=8;i++){const z=lerp(-w,w,i/8);deckPositions.push(x,s+.006+.018*sin(i/8*PI),z);deckUV.push(j/64,i/8);if(j<64&&i<8){const k=j*9+i;deckInd.push(k,k+1,k+9,k+1,k+10,k+9);}}}
const deckG=new T.BufferGeometry();deckG.setAttribute('position',new T.Float32BufferAttribute(deckPositions,3));deckG.setAttribute('uv',new T.Float32BufferAttribute(deckUV,2));deckG.setIndex(deckInd);deckG.computeVertexNormals();deckMat.side=T.DoubleSide;mesh(deckG,deckMat,ship);
for(const s of [-1,1]){
 for(const [depth,rad,material] of [[.008,.018,hullDark],[.054,.012,paint],[.13,.012,hullDark],[.207,.008,hullDark],[.276,.005,hullDark]]) {
  let a=[];for(let i=0;i<38;i++){let x=lerp(-1.612,1.782,i/37),w=profileAt(x,widths),y=profileAt(x,sheer),h=clamp(depth/(y+.295)),z=s*w*Math.pow(Math.sqrt(1-h*h),.83);
  a.push(V(x,y-depth,z));}curve(a,rad,material,ship,64);
 }
 let ps=[];for(let i=0;i<=21;i++){let x=lerp(-1.575,1.63,i/21),w=profileAt(x,widths),y=profileAt(x,sheer);ps.push(V(x,y+.112,s*w));if(i%2===0)rod(V(x,y,s*w),V(x,y+.111,s*w),.014,oak,ship,.015,7);}
 curve(ps,.017,oak,ship,64);
 for(let i=0;i<10;i++){const x=-1.37+i*.239;const w=profileAt(x,widths),y=profileAt(x,sheer);
 const o=box(.088,.054,.017,hullDark,ship,x,y-.099,s*(w+.01));o.rotation.y=-.04;
 box(.053,.024,.018,iron,ship,x,y-.096,s*(w+.019));}
}
const transom=box(.034,.26,.49,hullDark,ship,-1.61,.146);transom.rotation.z=-.08;
for(const z of [-.144,0,.144]){
 box(.027,.083,.084,paint,ship,-1.638,.24,z);
 box(.029,.055,.052,mat(0x5d6658,{metalness:.22,roughness:.33}),ship,-1.653,.241,z);
}
box(.49,.12,.57,hullWood,ship,-1.2,.29);box(.52,.039,.6,oak,ship,-1.2,.359);
box(.47,.09,.39,hullWood,ship,.81,.259);box(.52,.033,.44,oak,ship,.81,.312);
for(let i=0;i<7;i++)box(.014,.004,.38,iron,ship,.614+i*.066,.33);
for(let i=0;i<7;i++)box(.44,.006,.015,oak,ship,.81,.333,-.167+i*.052);
const wheel=group(-1.125,.452,.016,ship);
const wheelt=tor(.076,.009,oak,wheel);wheelt.rotation.y=PI/2;
rod(V(-.08,0,0),V(.066,0,0),.014,paint,wheel);
for(let i=0;i<8;i++){let a=i*TAU/8;rod(V(0,0,0),V(0,cos(a)*.096,sin(a)*.096),.007,oak,wheel);}
const bowA=V(1.29,.315,0),bowB=V(2.21,.664,0);
rod(bowA,bowB,.025,oak,ship,.043,13);
rod(V(1.5,.37,.014),V(2.03,.509,.013),.014,oak,ship,.019,8);
for(const z of [-.14,.14])curve([V(1.35,.229,z),V(1.69,.465,z*.71),bowB],.009,ropes,ship);
const masts=[{x:-1.05,h:1.25,b:.706},{x:-.30,h:1.802,b:1.06},{x:.75,h:1.58,b:.94}];
function wire(a,b,droop,r,material=ropes){return curve([a,a.clone().lerp(b,.51).add(V(0,-droop,0)),b],r,material,ship,13);}
function sail(x,y0,y1,w0,w1,billow,seed,style=0){
 const U=26,W=16,g=new T.PlaneGeometry(1,1,U,W);
 const o=mesh(g,style===2?pennantMat:sailMat,ship,0,0,0,false);o.receiveShadow=true;
 const edge=new T.BufferGeometry();edge.setAttribute('position',new T.BufferAttribute(new Float32Array((2*U+2*W+1)*3),3));
 const line=new T.Line(edge,seamMat);line.frustumCulled=false;ship.add(line);
 let uv=g.attributes.uv;
 function evaluate(u,v,phase){
   const a=(u-.5),width=lerp(w0,w1,v);let A=.927,B=.375;
   if(style===2){const x0=x-u*width;return [x0,y1-v*.15+.035*sin(u*12+phase*31)*u,.026*sin(phase*29+u*10)*u];}
   let b=sin(PI*u)**.80*sin(PI*v*.83+.124)*(billow+.022*sin(phase*17+seed));
   b+=.026*sin(u*14+phase*33-v*9+seed)*(.18+v*.72)*sin(PI*u);
   if(style===1){
     const A=[x+.006,1.303,.013], B=[2.08,.626,.025], C=[x-.018,.527,.009];
     const x0=lerp(A[0],B[0],v),y0=lerp(A[1],B[1],v);
     const swell=sin(PI*v)*sin(PI*u);
     return [lerp(x0,C[0],u*v),lerp(y0,C[1],u*v)-swell*.04, .009+b*.69*v+swell*.05];
   }
   const sag=(1-Math.pow(abs(2*a),1.65))*(.084*v-.01);
   const dy=lerp(y1,y0,v)+sag;
   return [x+A*a*width+B*b,dy+.046*a*v+sin(u*9+phase*23+seed)*.008*v,B*a*width-A*b];
 }
 const p=g.attributes.position;
 const update=(q)=>{
  for(let i=0;i<p.count;i++){const a=evaluate(uv.getX(i),1-uv.getY(i),q);p.setXYZ(i,...a);}
  p.needsUpdate=true;g.computeVertexNormals();g.computeBoundingSphere();
  let pos=edge.attributes.position,k=0;
  for(let i=0;i<=U;i++)pos.setXYZ(k++,...evaluate(i/U,0,q));
  for(let j=1;j<=W;j++)pos.setXYZ(k++,...evaluate(1,j/W,q));
  for(let i=U-1;i>=0;i--)pos.setXYZ(k++,...evaluate(i/U,1,q));
  for(let j=W-1;j>=0;j--)pos.setXYZ(k++,...evaluate(0,j/W,q));
  pos.needsUpdate=true;
 };update(0);sailTick.push(update);return o;
}
for(let i=0;i<masts.length;i++){
 const {x,h,b}=masts[i];const y=.28;
 rod(V(x,y,0),V(x-.07,h,0),.024,oak,ship,.044,13);rod(V(x-.06,h-.22,0),V(x-.09,h+.035,0),.014,oak,ship,.023,9);
 cyl(.057,.054,.034,oak,ship,x-.054,h*.72,0,16);
 for(let k=0;k<4;k++)cyl(.034,.034,.014,ropes,ship,x,h*.70+k*.017,0,12);
 const upper=[h*.88,h*.669,h*.489],lower=[h*.714,h*.522,h*.285],scale=[.64,.98,1.13];
 for(let j=0;j<3;j++){
  if(i===0&&j===2)continue;
  const xc=x-.053+j*.014, u=upper[j], l=lower[j], w=b*scale[j], wLower=w*1.08;
  const a=V(xc-.927*w*.53,u+.015,-.375*w*.53),d=V(xc+.927*w*.53,u+.015,.375*w*.53);
  rod(a,d,.012,oak,ship,.013,8);sail(xc,l,u,w,wLower,.12+.04*j,i*4+j);
  wire(V(x-.06,min(h,u+.263),0),a,.013,.006);
  wire(V(x-.06,min(h,u+.263),0),d,.013,.006);
  for(const z of [-1,1]){const pole=V(xc+z*.927*wLower*.50,l,z*.375*wLower*.50);wire(pole,V(x+.15,.24,z*.38),.035,.005);}
 }
 const shTop=V(x-.044,h*.75,0);
 for(const z of [-1,1]){
  const shA=V(x-.25,y,z*.416),shB=V(x+.05,y,z*.403);
  for(let d=0;d<=3;d++)wire(shA.clone().lerp(shB,d/3),shTop,.017,.006,shroud);
  for(let d=1;d<11;d++){const f=d/12;rod(shA.clone().lerp(shTop,f),shB.clone().lerp(shTop,f),.0043,shroud,ship,.0043,5);}
 }
}
sail(.80,.52,1.4,.31,.48,.12,8,1);
sail(-.39,1.68,1.832,.27,.29,.03,1,2);
wire(V(-1.127,1.25,0),V(-.39,1.836,0),.04,.008);
wire(V(-.39,1.836,0),V(.67,1.61,0),.054,.008);
wire(V(.67,1.61,0),bowB,.062,.008);
wire(V(.69,1.32,0),V(1.99,.581,0),.05,.005);
wire(V(-1.09,1.246,0),V(-1.61,.32,0),.05,.005);
const lanternArm=V(-1.43,.64,.37);
rod(V(-1.44,.263,.324),V(-1.44,.64,.324),.017,iron,ship);
rod(V(-1.44,.64,.324),lanternArm,.012,iron,ship);
const pend=group(lanternArm.x,lanternArm.y,lanternArm.z,ship);
rod(V(0,0,0),V(0,-.093,0),.006,iron,pend);
cyl(.045,.049,.018,brassDark,pend,0,-.194,0,10);cyl(.025,.055,.039,iron,pend,0,-.094,0,10);
const lanternCore=new T.MeshBasicMaterial({color:0xffb846});lanternCore.color.multiplyScalar(2.0);
cyl(.039,.038,.079,lanternCore,pend,0,-.148,0,10);
for(let i=0;i<6;i++){const a=i*TAU/6;rod(V(.042*cos(a),-.102,.042*sin(a)),V(.045*cos(a),-.186,.045*sin(a)),.006,iron,pend,.006,6);}
const lanternLight=new T.PointLight(0xffa23a,.86,1.75,2);lanternLight.position.y=-.147;pend.add(lanternLight);
const lanGlow=sprite(0xff8922,.70,pend,0,-.146,.01,.40,.40);
function updateShip(q){
 const x=-.36+.16*sin(2*q)+.062*cos(5*q),z=.035*sin(3*q+1);
 const a=wave(x-1.06,z,q),b=wave(x+1.06,z,q),c=wave(x,z-.27,q),d=wave(x,z+.27,q);
 ship.position.set(x,.859+.60*(wave(x,z,q)-.835)+.032*sin(11*q),z);
 let pitch=(b-a)*.46+.103*sin(7*q+.3),roll=(d-c)*1.16+.151*sin(5*q+1.48)+.042*cos(11*q);
 ship.rotation.set(roll,.08*sin(2*q)-.14,pitch,'YXZ');
 pend.rotation.z=-pitch*1.6+.17*cos(9*q-1);pend.rotation.x=-roll*1.53+.25*sin(7*q-.5);
 lanternLight.intensity=.72+.14*sin(89*q)+.10*sin(103*q+2);lanGlow.material.opacity=.67+.075*sin(103*q);
 for(const s of sailTick)s(q);
}

// Bake rigid deck and hull batches by material. Sails, lines, and pendulum stay live.
function batchRig(root){
 const buckets=new Map();
 for(const o of root.children){
  if(o.isMesh&&o.castShadow&&!Array.isArray(o.material)&&o.geometry.attributes.position){
   const a=buckets.get(o.material)||[];a.push(o);buckets.set(o.material,a);
  }
 }
 for(const [m,arr] of buckets){
  if(arr.length<2)continue;
  const positions=[],normals=[],uv=[],indices=[],p=V(),n=V(),normalMat=new T.Matrix3();
  for(const o of arr){
   const {position,normal,uv:tex}=o.geometry.attributes,ix=o.geometry.index,base=positions.length/3;
   o.updateMatrix();normalMat.getNormalMatrix(o.matrix);
   for(let i=0;i<position.count;i++){
    p.fromBufferAttribute(position,i).applyMatrix4(o.matrix);positions.push(p.x,p.y,p.z);
    if(normal)n.fromBufferAttribute(normal,i).applyMatrix3(normalMat).normalize();else n.set(0,1,0);
    normals.push(n.x,n.y,n.z);uv.push(tex?.getX(i)||0,tex?.getY(i)||0);
   }
   for(let j=0;j<(ix?.count??position.count);j++)indices.push(base+(ix?ix.getX(j):j));
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  g.setAttribute('normal',new T.Float32BufferAttribute(normals,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(indices);g.computeBoundingSphere();
  for(const o of arr){root.remove(o);o.geometry.dispose();}
  mesh(g,m,root);
 }
}
batchRig(ship);
