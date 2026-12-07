'use strict';
const T=THREE, PI=Math.PI, TAU=PI*2, sin=Math.sin, cos=Math.cos, abs=Math.abs, min=Math.min,max=Math.max, lerp=(a,b,t)=>a+(b-a)*t, clamp=(v,a=0,b=1)=>max(a,min(b,v)), fract=v=>v-Math.floor(v);
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
let sd=314159265; function rand(){sd|=0; sd=sd+0x6D2B79F5|0; let t=Math.imul(sd^sd>>>15,1|sd);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296}
function smooth(a,b,x){const r=clamp((x-a)/(b-a));return r*r*(3-2*r);}
function texture(w,h,func,srgb=true){
 const cv=document.createElement('canvas');cv.width=w;cv.height=h;
 const ctx=cv.getContext('2d');func(ctx,w,h,cv);
 const tex=new T.CanvasTexture(cv);if(srgb)tex.colorSpace=T.SRGBColorSpace;
 tex.anisotropy=8;return tex;
}
function raster(w,h,f,srgb=true){return texture(w,h,(g)=>{const id=g.createImageData(w,h);let k=0;for(let y=0;y<h;y++)for(let x=0;x<w;x++){const j=f(x/w,y/h,x,y);id.data[k++]=j[0];id.data[k++]=j[1];id.data[k++]=j[2];id.data[k++]=j[3]??255;}g.putImageData(id,0,0);},srgb);}
function hash(x,y){return fract(sin(x*127.1+y*311.7)*43758.5453)}
function n2(x,y){let a=Math.floor(x),b=Math.floor(y),i=fract(x),j=fract(y);i=i*i*(3-2*i);j=j*j*(3-2*j);return lerp(lerp(hash(a,b),hash(a+1,b),i),lerp(hash(a,b+1),hash(a+1,b+1),i),j);}
const canvas=document.getElementById('stage');
let R;
try{R=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance',preserveDrawingBuffer:new URLSearchParams(location.search).has('qa')}); if(!R.capabilities.isWebGL2)throw Error('WebGL 2 unavailable');}catch(e){document.getElementById('fail').style.display='block';throw e;}
const scene=new T.Scene(), glassScene=new T.Scene(), postScene=new T.Scene();
scene.background=new T.Color(0x0b1011);scene.fog=new T.FogExp2(0x0e1214,.018);
const qaRender=new URLSearchParams(location.search).has('qa');
const ctx=R.getContext(),dbgRenderer=ctx.getExtension('WEBGL_debug_renderer_info');
const softGPU=!qaRender&&dbgRenderer&&/SwiftShader|llvmpipe|software/i.test(ctx.getParameter(dbgRenderer.UNMASKED_RENDERER_WEBGL)||'');
R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;
R.outputColorSpace=T.SRGBColorSpace;R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.08;
R.autoClear=false;const camera=new T.PerspectiveCamera(34,1,.1,76);
const surface=new T.WebGLRenderTarget(1,1,{type:R.extensions.has('EXT_color_buffer_float')?T.HalfFloatType:T.UnsignedByteType,depthBuffer:true,stencilBuffer:false,minFilter:T.LinearFilter,magFilter:T.LinearFilter});
surface.depthTexture=new T.DepthTexture(1,1,T.UnsignedIntType);
surface.samples=(softGPU||new URLSearchParams(location.search).has('low'))?0:2;
const viewport=new T.Vector2(1,1), envSize=256;
const env=new Float32Array(envSize*envSize/2*4);
function room(dx,dy,dz){
 let nx=dx/(abs(dz)+.01), ny=dy/(abs(dz)+.01);let sky=dz<0?(1-smooth(.36,.395,abs(nx+.23)))*(1-smooth(.31,.37,abs(ny-.41))):0;
 let div=smooth(.008,.027,abs(nx+.23))*smooth(.013,.035,abs(ny-.47));sky*=.34+.66*div;
 let up=Math.pow(max(0,.46*dx+.78*dy+.42*dz),15), fire=Math.pow(max(0,.79*dx+.34*dy-.51*dz),26);
 return [.075+sky*1.15+up*.34+fire*1.1,.086+sky*1.6+up*.36+fire*.44,.103+sky*1.75+up*.27+fire*.12];
}
for(let y=0,k=0;y<envSize/2;y++)for(let x=0;x<envSize;x++){const a=(x+.5)/envSize*TAU-PI,b=(y+.5)/(envSize/2)*PI;const c=room(cos(a)*sin(b),-cos(b),sin(a)*sin(b));env[k++]=c[0];env[k++]=c[1];env[k++]=c[2];env[k++]=1;}
const envTex=new T.DataTexture(env,envSize,envSize/2,T.RGBAFormat,T.FloatType);envTex.mapping=T.EquirectangularReflectionMapping;envTex.needsUpdate=true;
const pm=new T.PMREMGenerator(R);scene.environment=pm.fromEquirectangular(envTex).texture;pm.dispose();
const dir=new T.DirectionalLight('#a4c4d6',1.78);dir.position.set(-4.7,7.5,-5.8);dir.castShadow=true;dir.shadow.mapSize.set(softGPU?1024:1536,softGPU?1024:1536);dir.shadow.camera.left=-7;dir.shadow.camera.right=7;dir.shadow.camera.top=6;dir.shadow.camera.bottom=-6;dir.shadow.normalBias=.013;dir.shadow.bias=-.00025;dir.shadow.radius=4;scene.add(dir);
const fill=new T.DirectionalLight('#b3c9cc',.79);fill.position.set(-3.4,3.2,6);scene.add(fill);
const top=new T.DirectionalLight('#77939f',.48);top.position.set(2,8,-1);scene.add(top);
const warm=new T.PointLight('#ff9b46',13.0,12,2);warm.position.set(2.45,2.96,-2.03);scene.add(warm);
const edgeWarm=new T.PointLight('#e89c52',6.9,9,2);edgeWarm.position.set(-3.9,2.9,3.1);scene.add(edgeWarm);
const strike=new T.PointLight('#83cffa',0,12,2);strike.position.set(.5,2.6,-.45);scene.add(strike);
function mat(color,opt={}){return new T.MeshStandardMaterial({color,roughness:.65,...opt});}
function mesh(geo,material,p=scene,x=0,y=0,z=0,shadows=true){const q=new T.Mesh(geo,material);q.position.set(x,y,z);if(shadows){q.castShadow=true;q.receiveShadow=true;}p.add(q);return q;}
function box(w,h,d,m,p=scene,x=0,y=0,z=0){return mesh(new T.BoxGeometry(w,h,d),m,p,x,y,z);}
function cyl(rt,rb,h,m,p=scene,x=0,y=0,z=0,n=40){return mesh(new T.CylinderGeometry(rt,rb,h,n),m,p,x,y,z);}
function sphere(xr,yr,zr,m,p=scene,x=0,y=0,z=0){const q=mesh(new T.SphereGeometry(1,28,16),m,p,x,y,z,false);q.scale.set(xr,yr,zr);return q;}
function tor(r,rr,m,p=scene,x=0,y=0,z=0,n=72){return mesh(new T.TorusGeometry(r,rr,10,n),m,p,x,y,z);}
function rod(a,b,r,m,p=scene,rb=r,n=8){const d=b.clone().sub(a);const o=cyl(r,rb,d.length(),m,p,0,0,0,n);o.position.copy(a).addScaledVector(d,.5);o.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());return o;}
function curve(points,r,m,p=scene,n=24){return mesh(new T.TubeGeometry(new T.CatmullRomCurve3(points),n,r,5,false),m,p);}
function group(x=0,y=0,z=0,p=scene){let g=new T.Group();g.position.set(x,y,z);p.add(g);return g;}
const noiseGL=`
float hash21(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453123);}
float noise2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash21(i),hash21(i+vec2(1,0)),f.x),mix(hash21(i+vec2(0,1)),hash21(i+vec2(1)),f.x),f.y);}
float fbm(vec2 p){return noise2(p)*.55+noise2(p*2.12+13.)*.26+noise2(p*4.22+4.)*.13+noise2(p*8.33+2.)*.06;}
`;
const crtFrag=`
vec3 glow(sampler2D tex, vec2 uv, vec2 resolution){
 vec2 stepv=4.5/resolution;
 vec3 a=texture2D(tex,uv+stepv*vec2(1,1)).rgb;
 vec3 b=texture2D(tex,uv+stepv*vec2(-1,1)).rgb;
 vec3 c=texture2D(tex,uv+stepv*vec2(1,-1)).rgb;
 vec3 d=texture2D(tex,uv+stepv*vec2(-1,-1)).rgb;
 return .07*(max(a-.85,0.)+max(b-.85,0.)+max(c-.85,0.)+max(d-.85,0.));
}
vec3 grade(vec3 c,vec2 uv){
 float v=1.-.34*dot((uv-.5)*vec2(1.25,1.0),(uv-.5)*vec2(1.25,1.0));
 float grain=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5;
 return c*v+vec3(.0013,.0018,.002)+grain*(.001+.017*min(.62,length(c)));
}
`;
const copyShader=new T.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:{tex:{value:surface.texture},viewport:{value:viewport},dep:{value:surface.depthTexture},focus:{value:10.8}},vertexShader:`varying vec2 q;void main(){q=uv;gl_Position=vec4(position.xy,0.,1.);}`,fragmentShader:`
 varying vec2 q; uniform sampler2D tex;uniform sampler2D dep;uniform float focus;uniform vec2 viewport;
 ${crtFrag}
 void main(){
 float z=texture2D(dep,q).r*2.-1.;
 float d=15.2/(76.1-z*75.9);
 float b=min(5.5,max(0.,d-focus-2.15)*.91);
 vec2 o=vec2(b)/viewport;
 vec3 c=texture2D(tex,q).rgb*.42;
 c+=.145*(texture2D(tex,q+o*vec2(1.,.68)).rgb+texture2D(tex,q+o*vec2(-1.,.68)).rgb+texture2D(tex,q+o*vec2(.71,-1.)).rgb+texture2D(tex,q+o*vec2(-.71,-1.)).rgb);
 c+=glow(tex,q,viewport);gl_FragColor=vec4(grade(c,q),1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`});
postScene.add(new T.Mesh(new T.PlaneGeometry(2,2),copyShader)).children[0].frustumCulled=false;
