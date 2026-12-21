// World coordinates in metres. Positive Y is up. Heading zero faces -Z.
const W=1440,H=810,DT=1/120, sin=Math.sin,cos=Math.cos,abs=Math.abs
const vec=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],mul=(a,t)=>[a[0]*t,a[1]*t,a[2]*t]
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
const unit=a=>mul(a,1/(Math.sqrt(dot(a,a))||1)),lerp=(a,b,t)=>vec(a,mul(sub(b,a),t)),delta=a=>Math.atan2(sin(a),cos(a))
const forward3=r=>[sin(r),0,-cos(r)],side3=r=>[cos(r),0,sin(r)],Y=[0,1,0],X=[1,0,0],Z=[0,0,1]
const pt=(a,h=0)=>[a.x,h+(a.y||0),a.z],dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),bearing=(a,b)=>Math.atan2(b.x-a.x,a.z-b.z)
const layer=document.querySelector('#space'),sky=document.querySelector('#sky')
let gl=layer.getContext('webgl',{alpha:true,antialias:true,premultipliedAlpha:false,preserveDrawingBuffer:false})
let eye,F3,U3,R3,lens=844,midX=720,midY=405
function camera(pos,to,focal=844,x=720,y=405){
 eye=pos;F3=unit(sub(to,eye));R3=unit(cross(F3,Y));U3=cross(R3,F3);lens=focal;midX=x;midY=y
}
function project(p){
 const d=sub(p,eye),z=dot(d,F3),s=lens/Math.max(.01,z)
 return [midX+s*dot(d,R3),midY-s*dot(d,U3),z,s]
}
// Forward shading + planar reflection + a soft shadow mask. All passes share one rig buffer.
let vbo,fixedVbo,loadedGeo,uni={},fog=[.18,.24,.32],fogStart=10,reflection,shadows
let lightPulse=0,strongPulse=0,songPhase=0
function target3(w,h){
 const tex=gl.createTexture(),f=gl.createFramebuffer(),z=gl.createRenderbuffer()
 gl.bindTexture(gl.TEXTURE_2D,tex)
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null)
 for(let k of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,k,gl.LINEAR)
 for(let k of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE)
 gl.bindFramebuffer(gl.FRAMEBUFFER,f)
 gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,tex,0)
 gl.bindRenderbuffer(gl.RENDERBUFFER,z);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,w,h)
 gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,z)
 if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('Reflection buffer')
 gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.bindTexture(gl.TEXTURE_2D,null)
 return {w,h,f,tex}
}
function gpu(){
 const shader=(k,v)=>{let s=gl.createShader(k);gl.shaderSource(s,v);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s}
 let p=gl.createProgram()
 gl.attachShader(p,shader(gl.VERTEX_SHADER,`
 attribute vec3 pos,col,normal;
 uniform vec3 eye,right,up,front,fog,accent,light,heroPos,aiPos;
 uniform vec4 view;
 uniform float haze,hide,pass,pulse,down;
 varying vec3 P,base,shade;
 void main(){
  P=pos;base=col;
  if(pass==2.){
   gl_Position=vec4((pos.xz-light.xz*pos.y/light.y)/12.,0.,1.);
   shade=vec3(1.);
   return;
  }
  vec3 wp=pos;
  if(pass==1.)wp.y*=-1.;
  vec3 a=wp-eye;float d=dot(a,front);
  gl_Position=vec4(dot(a,right)*view.x+view.z*d,dot(a,up)*view.y+view.w*d,1.003*d-.18027,d);
  if(pos.y>.065 && length(pos.xz)>9. && d<hide)gl_Position=vec4(0.,0.,-1.,0.);
  vec3 V=normalize(eye-pos),N=normalize(normal+vec3(.00001));
  if(dot(N,V)<0.) N=-N;
  float diff=max(0.,dot(N,light));
  float rim=pow(1.-max(0.,dot(N,V)),3.);
  float lum=max(col.r,max(col.g,col.b)),metal=smoothstep(.07,.95,lum);
  float relief=pow(max(0.,dot(normalize(light+V),N)),23.);
  vec3 fill=normalize(vec3(.52,.46,.73));
  float wrap=dot(N,fill)*.45+.53;
  float spec=pow(max(0.,dot(normalize(fill+V),N)),40.);
  vec3 cool=vec3(.25,.64,1.);
  vec3 key=mix(vec3(1.,.77,.53),accent,.24);
  vec3 lit=col*(vec3(.25,.32,.48)+vec3(.43,.55,.72)*wrap+key*diff*1.05);
  lit+=key*(.55*relief+.085*diff)*(metal+.22)+cool*spec*(.12+.35*metal);
  lit+=rim*(key*(.46+.2*pulse)*(.58+diff)+cool*.22);
  vec3 H=heroPos-pos,A=aiPos-pos;
  lit+=max(0.,dot(N,normalize(H)))*vec3(1.,.15,.04)*(.055+.144*pulse)/(1.+dot(H,H));
  lit+=max(0.,dot(N,normalize(A)))*cool*.16/(1.+dot(A,A));
  float emissive=smoothstep(.64,.98,lum)*smoothstep(.25,.51,abs(col.b-col.r));
  lit+=col*emissive*(.53+.6*pulse);
  shade=mix(lit,fog*1.16,smoothstep(haze,40.,d)*.87);
 }`))
 gl.attachShader(p,shader(gl.FRAGMENT_SHADER,`
 precision highp float;
 varying vec3 P,base,shade;
 uniform float pass,pulse,down,nowTime,kind;
 uniform vec3 eye,light,accent,fog,heroPos,aiPos;
 uniform vec2 size;
 uniform sampler2D mirrorTex,shadowTex;
 float hash(vec2 p){
  vec3 q=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));q+=dot(q,q.yzx+33.33);
  return fract((q.x+q.y)*q.z);
 }
 void main(){
  if(pass==2.){gl_FragColor=vec4(1.);return;}
  if(kind==1.){
   vec2 p=P.xz;
   vec2 uv=gl_FragCoord.xy/size;
   vec2 st=p/24.+.5;
   float fiber=hash(floor(p*vec2(6.,103.)));
   float grit=hash(floor(p*vec2(143.,165.)));
   float water=sin(p.y*49.+sin(p.x*11.)+nowTime*2.)*.37+fiber*.63;
   vec2 dv=vec2((fiber-.5)*.002,(water-.32)*.017+(grit-.5)*.003);
   vec4 ref=texture2D(mirrorTex,uv+dv)*.48+texture2D(mirrorTex,uv+dv+.003)*.26+texture2D(mirrorTex,uv+dv-.003)*.26;
   vec3 V=normalize(eye-P);
   float grazing=pow(1.-abs(V.y),2.);
   vec3 refDir=reflect(-V,vec3(0.,1.,0.));
   float shine=pow(max(0.,dot(refDir,light)),9.);
   vec3 wet=mix(vec3(.115,.19,.29),fog*1.75,grazing);
   wet+=vec3(.9,.47,.21)*shine*1.8;
   float r=length(p);
   vec2 tile=abs(fract(p/1.8)-.5);
   float seam=smoothstep(.489,.499,max(tile.x,tile.y));
   vec3 ground=base*vec3(.53,.6,.64)+vec3(.018,.019,.041);
   ground+=mix(wet,ref.rgb,ref.a)*(.275+.36*grazing)*(.85+.19*fiber);
   ground+=vec3((grit-.5)*.032+(fiber-.5)*.017);
   ground*=1.-seam*.66;
   float shadeVal=texture2D(shadowTex,st).r*.42;
   vec2 d=vec2(.0014,.0014);
   shadeVal+=.145*(texture2D(shadowTex,st+d).r+texture2D(shadowTex,st-d).r+texture2D(shadowTex,st+vec2(d.x,-d.y)).r+texture2D(shadowTex,st+vec2(-d.x,d.y)).r);
   vec2 h=p-heroPos.xz,a=p-aiPos.xz;
   float dh=dot(h,h),da=dot(a,a);
   float ao=max(exp(-dh*5.),exp(-da*5.));
   ground*=1.-.62*shadeVal;
   ground*=1.-.77*ao;
   ground+=mix(vec3(1.,.29,.06),accent,.45)*(.05+.068*pulse)*exp(-dh*.59);
   ground+=vec3(.08,.68,.96)*(.05+.08*pulse)*exp(-da*.54);
   ground+=accent*(.075+pulse*.085)*exp(-abs(r-8.16)*3.7);
   if(P.y>.006)ground=mix(ground,base*(.58+.55*pulse+.24*down),.69);
   gl_FragColor=vec4(ground,1.);return;
  }
  gl_FragColor=vec4(shade,1.);
 }`))
 for(let [i,s] of ['pos','col','normal'].entries())gl.bindAttribLocation(p,i,s)
 gl.linkProgram(p);gl.useProgram(p)
 if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p))
 for(let s of 'eye right up front view fog haze hide pass accent light pulse down nowTime heroPos aiPos size mirrorTex shadowTex kind'.split(' '))uni[s]=gl.getUniformLocation(p,s)
 gl.uniform1i(uni.mirrorTex,0);gl.uniform1i(uni.shadowTex,1)
 loadedGeo=null;fixedVbo=gl.createBuffer();vbo=gl.createBuffer()
 for(let i=0;i<3;i++)gl.enableVertexAttribArray(i)
 reflection=target3(576,324);shadows=target3(512,512)
 gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.clearColor(0,0,0,0)
}
if(gl)gpu()
const soft=gl?null:layer.getContext('2d')
layer.addEventListener('webglcontextlost',e=>{e.preventDefault();pause()})
layer.addEventListener('webglcontextrestored',gpu)
let data=new Float32Array(1900000),count=0,lit=1
function tri(a,b,c,k,l=1,n1,n2,n3){
 let r=(k>>16)*l,gr=(k>>8&255)*l,bl=(k&255)*l
 if(!n1)n1=n2=n3=unit(cross(sub(b,a),sub(c,a)))
 for(let p of [a,b,c]){
  let n=p===a?n1:p===b?n2:n3
  data[count++]=p[0];data[count++]=p[1];data[count++]=p[2];data[count++]=r/255;data[count++]=gr/255;data[count++]=bl/255
  data[count++]=n[0];data[count++]=n[1];data[count++]=n[2]
 }
}
function quad(a,b,c,d,k,l=1){tri(a,b,c,k,l);tri(a,c,d,k,l)}
function flush(){
 if(count>data.length)throw Error('Scene capacity')
 if(!gl){raster();count=0;return}
 const clear=(target,pass)=>{
  gl.bindFramebuffer(gl.FRAMEBUFFER,target?.f||null);gl.viewport(0,0,target?.w||layer.width,target?.h||layer.height)
  gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.uniform1f(uni.pass,pass)
 }
 if(!count){clear(null,0);return}
 const hp=hero&&mode!=='title'?pt(hero,.9):[-.51,.9,.38],ap=echo&&mode!=='title'?pt(echo,.9):[.53,.9,-.26]
 const key=unit([-.47,.72,-.82]),accent=[1,3,5].map(i=>parseInt(schemes[skyHue][4].slice(i,i+2),16)/255)
 for(let [k,v] of [['eye',eye],['right',R3],['up',U3],['front',F3],['fog',fog],['accent',accent],['light',key],['heroPos',hp],['aiPos',ap]])gl.uniform3fv(uni[k],v)
 gl.uniform1f(uni.haze,fogStart);gl.uniform1f(uni.nowTime,now);gl.uniform1f(uni.pulse,lightPulse);gl.uniform1f(uni.down,strongPulse)
 gl.uniform2f(uni.size,layer.width,layer.height)
 gl.uniform4f(uni.view,lens/720,lens/405,midX/720-1,1-midY/405)
 const bind=v=>{gl.bindBuffer(gl.ARRAY_BUFFER,v);for(let i=0;i<3;i++)gl.vertexAttribPointer(i,3,gl.FLOAT,false,36,i*12)}
 const draw=(v,first,end,kind=0)=>{
  bind(v);gl.uniform1f(uni.kind,kind)
  gl.uniform1f(uni.hide,v===fixedVbo?camDist-1:0)
  gl.drawArrays(gl.TRIANGLES,first/9,(end-first)/9)
 }
 if(loadedGeo!==arenaCache.geo){bind(fixedVbo);loadedGeo=arenaCache.geo;gl.bufferData(gl.ARRAY_BUFFER,loadedGeo,gl.STATIC_DRAW)}
 bind(vbo);gl.bufferData(gl.ARRAY_BUFFER,data.subarray(0,count),gl.DYNAMIC_DRAW)
 const textures=on=>{
  gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,on?reflection.tex:null)
  gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,on?shadows.tex:null)
 }
 textures(false)
 clear(shadows,2);draw(vbo,activeStart,count)
 clear(reflection,1)
 draw(fixedVbo,arenaCache.land,loadedGeo.length);draw(vbo,activeStart,count)
 clear(null,0);textures(true)
 draw(fixedVbo,0,arenaCache.land,1)
 draw(fixedVbo,arenaCache.land,loadedGeo.length);draw(vbo,0,count)
 count=0
}
// Painter fallback on systems without GPU acceleration.
function raster(){
 let list=[]
 soft.clearRect(0,0,W,H)
 for(let i=0;i<count;i+=27){
  let a=project(data.subarray(i,i+3)),b=project(data.subarray(i+9,i+12)),c=project(data.subarray(i+18,i+21))
  if(Math.min(a[2],b[2],c[2])<.05||Math.min(a[0],b[0],c[0])>W||Math.max(a[0],b[0],c[0])<0)continue
  list.push([a[2]+b[2]+c[2],a,b,c,i])
 }
 list.sort((a,b)=>b[0]-a[0])
 for(let [,a,b,c,i] of list){
  soft.beginPath();soft.moveTo(a[0],a[1]);soft.lineTo(b[0],b[1]);soft.lineTo(c[0],c[1]);soft.closePath()
  soft.fillStyle=soft.strokeStyle='rgb('+[3,4,5].map(j=>Math.floor(data[i+j]*255)).join(',')+')';soft.lineWidth=.57;soft.fill();soft.stroke()
 }
}
function tube(a,b,r,s,k,n=7,aspect=1,hint=X){
 const axis=unit(sub(b,a)),q=unit(cross(axis,abs(dot(axis,hint))>.975?(abs(axis[1])<.88?Y:Z):hint)),p=cross(q,axis)
 let u,v,aa,bb,prevN
 for(let i=0;i<=n;i++){
  let ang=tau*(i+.5)/n,V=vec(mul(p,cos(ang)),mul(q,sin(ang)*aspect))
  u=vec(a,mul(V,r));v=vec(b,mul(V,s))
  const N=unit(vec(V,mul(axis,(r-s)/(Math.hypot(...sub(b,a))||1))))
  if(i){
   tri(aa,bb,v,k,lit,prevN,prevN,N);tri(aa,v,u,k,lit,prevN,N,N);tri(a,aa,u,k,.65*lit);if(s)tri(b,bb,v,k,1.12*lit)
  }
  aa=u;bb=v;prevN=N
 }
}
function box(p,w,h,d,k,r=0){
 let a=mul(side3(r),w*.5),b=mul(forward3(r),d*.5),base=sub(p,[0,h*.5,0]),top=[0,h,0]
 let z=[vec(vec(base,a),b),vec(sub(base,a),b),sub(sub(base,a),b),sub(vec(base,a),b)],t=z.map(v=>vec(v,top))
 for(let i=0;i<4;i++)quad(z[i],z[(i+1)%4],t[(i+1)%4],t[i],k,[.73,1.09,.91,.66][i]*lit)
 quad(...t,k,1.19*lit);quad(...z,k,.52*lit)
}
function ring3(x,y,z,r,w,k,n=64,from=0,len=tau,asp=1){
 let a,b
 for(let i=0;i<=n;i++){
  let t=from+i*len/n,c=cos(t),s=sin(t)*asp
  let d=[x+r*c,y,z+r*s],e=[x+(r-w)*c,y,z+(r-w)*s]
  if(i)quad(a,b,e,d,k)
  a=d;b=e
 }
}
function stamp(p,size,c,aspect=1){ring3(p[0],p[1],p[2],size,size,c,22,0,tau,aspect)}

