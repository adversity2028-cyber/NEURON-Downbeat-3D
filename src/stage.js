// Curved tiled courtyards with a different sky, banners and weather for each act.
const schemes=[
 ['#070c19','#283651','#ba5861','#ffe7bd','#ff6344'],
 ['#0c1127','#524165','#e48166','#fff5d4','#ff5737'],
 ['#03101c','#13415d','#5d939f','#fff2d6','#42f2f5'],
 ['#0a0b19','#382c55','#b56579','#fff1d9','#ff774a'],
 ['#11122a','#552b4b','#ea7562','#ffe5ba','#ff7651'],
 ['#0b0c23','#383761','#b95465','#ffcf96','#fd5831'],
 ['#060f22','#1d3652','#668994','#c6f3ff','#54d3ef'],
 ['#080710','#382333','#933b44','#fff1cc','#ff4731']]
let skyTex,nightTex,skyMode=-1,archLights=[],arenaCache=null,skyDrift=0,skyHue=1
const hex=s=>parseInt(s.slice(1),16)
function paintSky(k){
 const prev=g
 skyTex=document.createElement('canvas');skyTex.width=1800;skyTex.height=810;g=skyTex.getContext('2d')
 const [hi,m,horizon,moon,acc]=schemes[k]
 skySeed=419+k
 rect(0,0,1800,H,grad(0,660,hi,m,horizon,hi))
 const mx=k===0?1168:902,my=k===0?324:k===7?209:194,r=k===0?282:k===7?146:119
 for(let j=0;j<410;j++)circ(rand(1800),rand(386),rand(1.38),'#ffefd88d')
 nightTex=skyTex.cloneNode()
 nightTex.getContext('2d').drawImage(skyTex,0,0)
 orb(mx,my,r*2.4,acc+'58');orb(mx,my,r*1.5,moon+'72')
 for(let j of [1.12,1.16,1.46])circ(mx,my,r*j,null,moon+'69',j===1.12?1.4:.75,.16,5.88)
 for(let i=0;i<126;i++){
  let t=i*tau/126,l=r*1.12
  line(mx+l*cos(t),my+l*sin(t),mx+(l+(i%7?4:18))*cos(t),my+(l+(i%7?4:18))*sin(t),moon+'9b',.92)
 }
 circ(mx,my,r,grad(my-r,my+r,moon,k===7?'#ffab7d':moon,acc))
 g.save();g.clip()
 for(let i=0;i<1000;i++)stretch(mx-r+rand(2*r),my-r+rand(2*r),rand(48),rand(23),i%2?'#962f1e11':'#fff6e815')
 if(k===7){circ(mx+3,my-8,r*.95,'#160d1a');orb(mx,my-4,r,'#4a2031c9')}
 pop()
 const ridge=skyTex.cloneNode()
 g=ridge.getContext('2d')
 for(let j=0;j<52;j++){
  let x=rand(1800),y=50+rand(360),l=38+rand(380)
  tx(x,y,1,1,-.055)
  for(let i=0;i<14;i++){
   let xx=rand(l*.56),yy=rand(9)
   path('M'+xx+' '+yy+'q'+l*.23+' -'+(1+rand(9))+' '+l+' -3l-'+l+' 4',j%2?hi+'15':moon+'14')
  }pop()
 }
 for(let i=0;i<4;i++){
  let y=258+i*58
  g.beginPath();g.moveTo(0,H)
  for(let x=0;x<=1810;x+=4)g.lineTo(x,y+cos(x/151+i*6)*53+28*sin(x*.024+i*1.6)+15*sin(x*.05+.1*i)+rand(12))
  g.lineTo(1810,H);g.closePath();g.fillStyle=grad(y-90,y+105,m,hi+'28');g.fill()
 }
 // Dense distant city, antennae and tiled eaves.
 for(let j=0;j<3;j++){
  let base=420+j*76
  for(let x=0;x<1800;){
   let w=14+rand(52),y=base-rand(136)-Math.pow(abs(x-900)/900,2)*152
   let col=[m,hi+'c7',hi][j]
   if(rand()<.13){
    for(let i=0;i<5;i++){
     let u=35+i*7,v=y+i*24-42
     rect(x-u*.55,v,u*1.1,180,col)
     path('M'+(x-u)+' '+v+'q'+u*.6+' -5 '+u+' -22q'+u*.6+' 19 '+u+' 22l-6 5H'+(x-u+6)+'Z',col)
     for(let q=-u*.45;q<u*.5;q+=6)rect(x+q,v+9,2,6,moon+'95')
    }
    line(x,y-41,x,y-119,col,2);x+=41
   }else{
    rect(x,y,w,650,col);rect(x+w*.3,y-12,w*.58,15,col)
    line(x+7,y,x+7,y-31,col,1.5);circ(x+7,y-32,1.4,acc)
    if(rand()<.32)rect(x+3,y+4,1,78,acc+'a6')
    for(let m=0;m<28;m++)rect(x+rand(w),y+rand(157),2+rand(4),1.5,rand()<.4?moon+'96':'#83cde45a')
   }
   x+=w+rand(11)
  }
  rect(0,base-109,1800,200,grad(base-109,base+80,horizon+'00',horizon+'59',hi))
 }
 rect(0,446,1800,400,grad(446,678,hi+'00',hi))
 for(let i=0;i<65000;i++)rect(rand(1800),rand(810),rand(2.1),1,i%2?'#fffac317':'#0d0c1521')
 for(const img of [skyTex,nightTex])img.getContext('2d').drawImage(ridge,0,0)
 g=prev;skyMode=k
}
let activeStart=0
function scenery(k,beat=0,rot=0){
 if(k!==skyMode)paintSky(k)
 skyHue=k;lightPulse=beat;strongPulse=mode==="battle"?Math.exp(-Math.abs(rhythm()-4*Math.round(rhythm()/4))*6):0
 const v=sky.getContext('2d')
 // Four mirrored panels, only one moon. The skyline rotates with camera yaw.
 const pan=Math.atan2(F3[0],-F3[2])*7200/tau+180
 for(let i=Math.floor(pan/1800);i<=Math.floor((pan+W)/1800);i++){
  v.save();v.translate(Math.round(1800*i-pan)+(i%2?1800:0),0)
  if(i%2)v.scale(-1,1)
  v.drawImage(i%4?nightTex:skyTex,0,0);v.restore()
 }
 const [hi,m,l,moon,acc]=schemes[k]
 v.fillStyle='rgba(255,163,114,'+beat*.049+')';v.fillRect(0,0,W,H)
 fog=[1,3,5].map(i=>parseInt(m.slice(i,i+2),16)/255);fogStart=k===0?3:7
 if(!arenaCache||arenaCache.key!==k){
  archLights=[]
  ground(k);const land=count;architecture(k)
  arenaCache={key:k,land,geo:data.slice(0,count)}
  if(gl)count=0
 }else if(!gl){data.set(arenaCache.geo);count=arenaCache.geo.length}
 let hot=hex(acc)
 for(let i=0;i<32;i++){
  let t=i*pi/16
  ring3(0,.018,0,8.12,.05+.08*beat,i%4?0x6b5148:hot,4,t,.173)
  if(!(i%4))ring3(0,.019,0,3.13+beat*.34,.032,hot,6,t-.14,.28)
 }
 if(mode==='battle'&&hero.hp>0){
  let B=rhythm(),t=B-Math.floor(B),r=.45+1.38*t
  if(t<.81)ring3(hero.x,.024,hero.z,r,.042*(1-t),barSlot(Math.floor(B))===0?0xffbc6e:0x925b48,48)
 }
 activeStart=count
}
function ground(k){
 skySeed=325
 let warm=k===7,hot=hex(schemes[k][4])
 box([0,-.24,0],26,.42,26,0x060913)
 for(let i=-7;i<7;i++)for(let j=-7;j<7;j++){
  let p=[i*1.8+.9,-.07,j*1.8+.9]
  box(p,1.784,.14,1.784,warm?0x231d2b:0x1a2133)
  for(let l=0;l<4;l++){
   let x=p[0]+rand(1.52)-.76,z=p[2]+rand(1.5)-.75
   tri([x,.003,z],[x+rand(1.1),.003,z+.014],[x-.16,.003,z+.024],l%2?0x393849:0x101628)
  }
 }
 for(let [r,w,col] of [[8.6,.42,0x090e17],[8.47,.02,hot],[8.18,.03,0xa67853],[8.05,.068,0x754d37],[7.89,.021,0x946949],[3.24,.043,0x937249],[3.12,.022,0x957651],[2.98,.08,0x151424],[1,.028,0x8d6b55]])ring3(0,.009,0,r,w,col,96)
 for(let i=0;i<64;i++){
  let t=tau*i/64,h=i%4?.15:.44
  ring3(0,.013,0,7.86,h,0xad7960,1,t,.0036)
  if(!(i%8))for(let m=0;m<3;m++)ring3(0,.015,0,3.61,.27,0xb3865b,1,t+.016*(m-1),.007)
 }
}
// Layered pagodas around the playable roof. Each has its own depth and silhouette.
function skyline(k){
 for(let i=1;i<24;i++){
  let angle=(i+.13*sin(i*23+k))*tau/24
  const D=forward3(angle),S=side3(angle),far=19+((i*13+k*7)%11)
  const P=(x,h,z=0)=>vec(vec(mul(D,far+z),mul(S,x)),[0,h,0])
  let peak=1.4+((i*17+5*k)%7)*.9,c=i%2?0x131428:0x100f24
  const gold=k===2||k===6?0x69cedf:0xf68953
  if(i%3===1){
   box(P(0,peak*.5-2),2.85,peak+4,2.74,c,angle)
   box(P(.84,peak+.28),.74,.58,1.41,c,angle)
   box(P(.85,peak-.94,-1.38),.046,1.72,.05,gold,angle)
   box(P(-.41,peak+1),.046,2,.05,c,angle)
   for(let j=0;j<5;j++)box(P(-.43,peak-.38-j*.39,-1.38),j%3?.73:1.17,.047,.03,j%2?gold:0x964433,angle)
   continue
  }
  let count=i%3?3:4
  for(let j=0;j<count;j++){
   const y=peak-j*1.39,w=1.14+j*.17
   box(P(0,y-1.07),w*1.47,j===count-1?6:1.56,w*1.47,c,angle)
   for(let f=-2;f<=2;f++)box(P(f*w*.224,y-.53,-w*.74),w*.089,.28,.042,(f+i)%3?gold:0x86302b,angle)
   const rim=(a,s,h)=>P(s*sin(a),h,s*cos(a))
   for(let z=0;z<8;z++){
    let t=z*pi/4,l=t+pi/4
    const corner=z%2?.14:0
    let a=rim(t,w*1.45,y+corner),b=rim(l,w*1.45,y+.14-corner)
    quad(a,b,rim(l,w*.52,y+.71),rim(t,w*.52,y+.71),0x1b2033)
    quad(a,b,vec(b,[0,-.087,0]),vec(a,[0,-.087,0]),0x8b503f)
   }
  }
  tube(P(0,peak+.6),P(0,peak+2.3),.086,0,c,5)
 }
}
function architecture(k){
 skyline(k)
 const col=k===7?0x250f1c:0x431321,hot=k===6?0x92eaff:0xff7141
 for(let i=0;i<12;i++){
  let t=tau*i/12,dir=forward3(t),side=side3(t),P=(x,y,d)=>vec(vec(mul(dir,d),mul(side,x)),[0,y,0])
  if(i%3===0){
   for(let f of [-1,1]){
    let x=f*4.7
    box(P(x,3.4,15),.63,7.2,.66,col,t);box(P(x,1.2,15),.74,2.4,.77,0x100f1f,t)
    box(P(x,2.43,15),.75,.07,.76,0xd79145,t)
    box(P(x,4.13,14.64),.055,3.2,.06,hot,t)
    for(let j=0;j<4;j++){
     let d=15.55+j*.42
     tube(P(0,6.5+.14*j,d),P(5.3*f,6.5+.14*j,d),.19,.19,0x141324,5)
     tube(P(5.29*f,6.5+.14*j,d),P(6.9*f,7+.14*j,d),.19,.055,0x181523,5)
    }
   }
   box(P(0,6.22,15),12.8,.42,.6,col,t);box(P(0,5.21,15),11.4,.27,.32,col,t)
   box(P(0,5.8,14.88),1.05,1.65,.56,0x171018,t)
   for(let j=-1;j<=1;j++)box(P(0,5.83+j*.29,14.58),j===0?.41:.12,.09,.03,0xf4b575,t)
  }
  for(let x of [-2.45,2.45]){
   let y=1.53+(i%3?.4:0)
   box(P(x,.59,9.8),.13,1.2,.13,0x0b1021,t)
   box(P(x,.2,9.8),.43,.38,.43,0x151427,t)
   tube(P(x,1.08,9.8),P(x,y+.27,9.8),.148,.184,hot,6)
   box(P(x,y+.31,9.8),.49,.085,.49,0x120f1e,t)
   archLights.push(P(x,(y+1.42)/2,9.8))
  }
  box(P(0,.6,10.66),5.7,.09,.11,0x171729,t)
  box(P(0,.34,10.66),5.7,.075,.08,0x15122a,t)
  if(i%3){
   const x=2.9
   box(P(x,2.4,12),.124,5.4,.12,0x11111c,t)
   box(P(x,4.62,11.99),1.48,.09,.1,0x15162b,t)
   box(P(x,3.08,12),1.07,3,.04,col,t)
   for(let q of [-1,1])box(P(x+q*.41,3.08,11.96),.014,3,.02,0xb07344,t)
   for(let j=-2;j<3;j++)box(P(x,3.23+j*.15,11.95),.52-abs(j)*.17,.049,.02,0xffbc73,t)
  }
 }
}
function atmosphere(k,power=0){
 const col=schemes[k][4]
 for(let p of archLights){
  let [x,y,z,s]=project(p)
  if(z<camDist-1||x<0||x>W)continue
  if((mode==='title'||shotFor(mode))&&x>180&&x<W-125)continue
  if(mode==='battle'&&units.some(u=>{let [a,b,d,f]=project(pt(u,1));return d>0&&d<z&&abs(x-a)<f*.55&&abs(y-b)<f*1.15}))continue
  orb(x,y,s*(.71+.24*power),col+'93')
  stretch(x,y,s*.09,s*.41,'#fff6c8cf')
  let [,b]=project([p[0],0,p[2]])
  stretch(x,b+3,.16*s,.63*s,col+'4e')
 }
 for(let i=0;i<73;i++){
  let x=(i*187.6+now*(18+(i%7)*4))%1550-50,y=(i*335.43+now*(7+i%5*8))%850-15
  if(k===6||k===7){y=(i*335.43+now*(810+i%6*50))%850;line(x,y,x-8,y+26+i%20,'#babbe343',1.3)}
  else{
   for(let h=0;h<3;h++){
    let j=i*3+h,t=now*(.2+j%4*.07)
    const [u,v,z,s]=project([((j*13.57+t)%22)-11,((j*6.47+t*.8)%6.4)+.12,11*sin(j*19.21)+.7*cos(t)])
    if(z<1.24||u<0||v<0||u>W||v>H)continue
    line(u,v,u+.019*s*sin(now*3+j),v+s*.018,j%3?col+'ba':'#ffedb2d3',clamp(s*.009,1,3.1))
    if(!(j%3))orb(u,v,s*.061,col+'83')
   }
  }
 }
 vignette()
}
function vignette(){
 let v=g.createRadialGradient(720,382,243,718,355,848)
 v.addColorStop(0,'#04061200');v.addColorStop(.76,'#03041024');v.addColorStop(1,'#01020ed4')
 rect(0,0,W,H,v)
}
