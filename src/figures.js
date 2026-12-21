// Procedural biped. Joints, cloth and blade all share the same continuous time base.
function swordPose(a){
 let m=a.attack,t=m?clamp((clock-m.begin)/(m.end-m.begin),0,1):0
 const q=m?clamp((clock-m.begin)/(m.land-m.begin),0,1):0
 const load=m?flow(q,0,.73):0,swing=m?flow(clock,m.land-.072,m.land+.072):0
 const release=m?1-flow(clock,m.land+.113,m.end):0
 const force=load*release
 let side=m&&m.k==='s2'?-1:1
 if(m&&m.k==='s3')side=-1
 let guard=Math.max(clamp((a.guard||0)*16,0,1)*flow(clock-(a.guardAt??-2),-.01,.044),
    (a.deflected!=null&&!m)?1-flow(clock-a.deflected,.046,.191):0)
 let sway=sin(now*2.8+a.id)*.008,run=a.motion||0
 let yaw=1.29+run*.94,tilt=-.47+run*.32
 let power=m&&['q','e','fin','s3'].includes(m.k)
 let hand=[.39,.93+sway+.038*run*cos(a.stride),.012-run*.31]
 if(m){
  let thrust=m.k==='q',over=m.k==='s3'||m.k==='fin'
  let arc=side*mix(1.88,-1.61,swing)
  if(thrust)arc=mix(1.44,-.48,swing)
  let alt=over?mix(1.6,-.41,swing):side>0?mix(.74,-.31,swing):mix(-.24,.92,swing)
  if(over)arc*=.25
  if(thrust)alt*=.1
  yaw=mix(yaw,arc,force)
  tilt=mix(tilt,alt,force)
  hand=lerp(hand,[.12+.53*sin(arc),1.19+.36*alt-.1*swing,.17+.59*cos(arc)],force)
 }
 if(guard){
  yaw=mix(yaw,-1.48,guard);tilt=mix(tilt,.87,guard)
  hand=lerp(hand,[.41,1.09,.49],guard)
 }
 if(a.broken>0){tilt=-.53;yaw=1.47;hand=[.41,.64,.23]}
 return {hand,yaw,tilt,force,swing,side,power,guard}
}
function fighter(a,pose={}){
 const cpu=a.id===1,foe=a.id>1,large=a.type===4,base=pt(a)
 const angle=pose.angle??a.yaw,forward=forward3(angle),right=side3(angle),sz=large?1.28:foe?1.03:1
 const K=cpu?0x091b2c:foe?0x180e1f:0x090f20
 const L=cpu?0xc7e6e7:foe?0x462134:0x252e46
 const M=cpu?0x65849a:foe?0x261631:0x121829
 const A=cpu?(pose.dead?0x3a525e:a.awake?0xff3828:0x47efff):foe?0xff6b2e:0xff2925
 const G=cpu?0xf4ffff:foe?0xffb057:0xf3cda1
 let P=(x,y,z)=>vec(base,mul(vec(mul(right,x),vec([0,y,0],mul(forward,z))),sz))
 let stride=a.stride||0,v=pose.walk??(a.motion||0),run=flow(v,.38,.91),amp=.16+.24*run
 let duck=pose.kneel??(a.broken>0?.89:0),sit=pose.sit||0
 let sp=swordPose(a),{hand,force,swing,side,guard}=sp,sharp=force*sin(pi*swing)
 let hips=.94-.49*duck-.3*sit+.035*abs(cos(stride))*v-.077*v-.111*force-.05*guard+(mode==='battle'?-.032*Math.cos(tau*rhythm())*(1-v)*.5:.009*sin(now*2.46))
 let bend=(pose.bow||0)+.32*run*v+.13*force+.13*duck+.07*guard-(a.stun>0?.16:0)
 const twist=(.76-1.55*swing)*force*side+.25*sin(stride)*v-.13
 const Q=(x,y,z)=>P(x*cos(twist)+z*sin(twist),hips+y-z*bend,y*bend+z*cos(twist)-x*sin(twist))
 let chest=Q(0,.47,0),neck=Q(0,.57,0)
 if(!gl&&!pose.noShadow){
  stamp([a.x,.021,a.z],.65*sz,0x111326,.55);stamp([a.x,.023,a.z],.49*sz,0x070914,.58)
 }
 for(let f of [-1,1]){
  let h=f*sin(stride),rise=Math.max(0,f*cos(stride)),x=f*(.245+.09*force)*(1-v*.44)
  let z=.24*f*(1-v)+amp*h*v+.24*force*f
  if(a.backward)z-=2*amp*h*v
  let y=.079*sz+(.11+run*.127)*rise*v
  if(a.dash>0){z=f*.47;y+=f<0?.23:0}
  let foot=P(x,y,sit?.46:z),hip=P(f*.116,hips,0)
  let mid=lerp(hip,foot,.52),d=sub(foot,hip),knee=vec(mid,mul(unit(cross(right,d)),Math.sqrt(Math.max(.022,.222-dot(d,d)*.25))))
  if(duck>0)knee=lerp(knee,P(.22*f,f===1?.47:.12,f===1?.51:.12),duck)
  if(sit)knee=lerp(knee,P(x,.66,.46),sit)
  tube(hip,knee,.149,.122,cpu?M:K,6)
  tube(knee,foot,.106,.065,M,6)
  tube(lerp(knee,foot,.08),lerp(knee,foot,.74),.116,.074,cpu?L:K,6)
  for(let m of [.17,.24,.72])tube(lerp(knee,foot,m),lerp(knee,foot,m+.036),.118-m*.036,.116-m*.036,m===.17?A:cpu?G:L,6)
  const boot=(h,z)=>vec(vec(foot,mul(forward,z*sz)),[0,h*sz,0])
  tube(boot(-.071,.062),boot(-.042,.062),.085*sz,.09*sz,K,10,1.89,right)
  tube(boot(-.046,.062),boot(.013,.036),.092*sz,.079*sz,M,10,1.76,right)
  tube(boot(-.025,.018),boot(.076,-.012),.082*sz,.065*sz,cpu?M:K,8,1.19,right)
  tube(boot(.048,-.011),boot(.061,-.012),.073*sz,.072*sz,cpu?A:0x89513b,8,1.15,right)
 }
 // Split tails and flaring pleats, with different weights for the silk and plates.
 for(let j=0;j<12;j++){
  let u=j*tau/12,w=u+tau/12+.02
  function flap(t,l){
   let wind=v*.36+.08+.058*sin(now*4+2*t)+.31*sharp
   let trail=(1-cos(t))*.5
   const rad=.185+l*(.23+.105*force)
   return P(rad*sin(t)+l*wind*.15,hips+.04-l*(.365+trail*.33-wind*trail*.5)*(1-.72*duck),cos(t)*rad*.82-wind*trail*l)
  }
  const end=.9+.13*sin(j*5)
  quad(flap(u,0),flap(w,0),flap(w,end),flap(u,end),cpu?(j%3?L:M):j%2?M:K)
  if(j%3===0)quad(flap(u,end-.06),flap(w,end-.06),flap(w,end),flap(u,end),cpu?A:foe?0x852038:0x8b252d)
 }
 tube(Q(0,-.05,0),chest,.185*sz,.298*sz,cpu?M:K,8,.72,right)
 tube(Q(0,.06,0),Q(0,.26,0),.172*sz,.226*sz,L,7,.8,right)
 tube(Q(0,.29,0),neck,.266*sz,.209*sz,L,7,.78,right)
 for(let j=0;j<3;j++){
  let h=j*.043
  tube(Q(0,h,0),Q(0,h+.041,0),.211*sz,.213*sz,j===1?A:M,8,.82,right)
 }
 // Enamel plates, embroidered spine and the paired heartbeat emblem.
 for(let f of [-1,1]){
  for(let j=0;j<3;j++){
   let h=.465-.082*j
   quad(Q(.023*f,h-.106,-.236),Q(.203*f,h,-.157),Q(.197*f,h+.054,-.145),Q(.023*f,h-.052,-.237),j===0?M:cpu?0x9abbd5:K)
  }
  tri(Q(f*.226,.522,.115),Q(-f*.009,.215,.201),Q(.036*f,.468,.234),cpu?0xd9faff:M)
 }
 let gem=Q(0,.381,-.252)
 for(let t of [1,.66])quad(Q(0,.38+.12*t,-.253+.017*t),Q(.087*t,.38,-.253+.017*t),Q(0,.38-.12*t,-.253+.017*t),Q(-.087*t,.38,-.253+.017*t),t===1?G:A)
 // Blade orientation is in the root frame so its edge follows the attack plane.
 if(pose.hand)hand=pose.hand
 hand[1]-=duck*.34+sit*.29
 const grip=P(...hand)
 for(let f of [-1,1]){
  let shoulder=Q(f*.238,.47,0)
  let off=P(-.342-.128*force,.98+.185*v*sin(stride)-.34*duck-.21*sit,-.06+.44*v*cos(stride)-.29*force)
  let palm=f===1?grip:pose.other?P(...pose.other):lerp(off,vec(grip,mul(right,-.124)),Math.max(guard,sp.power?force:0))
  let elbow=vec(lerp(shoulder,palm,.5),vec(mul(right,f*.133),[0,-.134,0]))
  tube(shoulder,elbow,.124*sz,.097*sz,M,6)
  tube(elbow,palm,.101*sz,.054*sz,cpu?L:K,6)
  for(let j=0;j<3;j++){
   let u=j*.187
   tube(lerp(shoulder,elbow,u-.12),lerp(shoulder,elbow,u+.109),(.156-j*.01)*sz,(.154-j*.012)*sz,cpu?L:j===0?K:L,6)
  }
  for(let j=1;j<5;j++){
   let t=.11+j*.11
   tube(lerp(elbow,palm,t),lerp(elbow,palm,t+.024),.11-.044*t,.11-.044*t,cpu?M:0x70605b,6)
  }
  tube(lerp(elbow,palm,.72),lerp(elbow,palm,.79),.079,.078,cpu?A:G,6)
  tube(lerp(elbow,palm,.93),vec(palm,mul(forward,.054)),.077,.057,cpu?K:pose.bare?G:K,6)
 }
 // Layered collar, braided shoulder cords and armour trim.
 for(let f of [-1,1]){
  for(let i=0;i<3;i++){
   let x=f*(.222+i*.018),y=.513-i*.055
   let p=Q(x,y,.11),q=Q(x+f*.138,y-.041,.065),r=Q(x+f*.138,y-.061,-.115),s=Q(x,y,-.136)
   quad(p,q,r,s,cpu?0x97b7cb:foe?0x642734:0x343955)
   tube(q,r,.007,.008,i===0?G:i===2?A:K,4)
   tri(s,r,Q(x+f*.103,y-.118,-.155),cpu?L:M)
  }
  tube(Q(.19*f,.49,-.12),Q(.103*f,.323,-.205),.011,.012,cpu?K:0x9d734f,4)
  tube(Q(.103*f,.323,-.205),Q(.078*f,.244,-.178),.011,.01,A,4)
 }
 let head=vec(neck,mul(forward,.044))
 let tilt=pose.tilt||0
 const T=(x,y,z)=>vec(head,mul(vec(mul(right,x),vec([0,y*cos(tilt)+z*sin(tilt),0],mul(forward,z*cos(tilt)-y*sin(tilt)))),sz))
 tube(T(0,.01,0),T(0,.265,-.016),.099*sz,.157*sz,cpu?M:K,8,1,right)
 if(cpu||foe){
  tube(T(0,.121,0),T(0,.283,-.02),.183*sz,.127*sz,cpu?L:K,7,1,right)
  tube(T(0,.28,-.02),T(0,.313,-.028),.129*sz,.063*sz,cpu?G:M,7)
  for(let f of [-1,1]){
   quad(T(f*.166,.24,.056),T(0,.231,.194),T(0,.071,.172),T(f*.157,.108,.069),K)
   tri(T(f*.164,.2,.073),T(0,.179,.206),T(.01*f,.138,.204),A)
   tri(T(f*.164,.131,.081),T(0,.055,.191),T(f*.058,.007,.104),cpu?G:M)
   tube(T(f*.153,.118,-.043),T(f*.202,.215,-.114),.071,.046,cpu?G:L,5)
   tube(T(f*.161,.162,0),T(f*(cpu?.238:.304),cpu?.32:.486,cpu?-.353:.083),.066,0,cpu?L:G,5)
   if(cpu)tri(T(f*.118,.201,-.12),T(f*.042,.144,-.178),T(f*.202,.27,-.26),A)
  }
 }else{
  // Low lacquered travel hat, hair locks and a cloth half-mask.
  tube(T(0,.044,.032),T(0,.19,.041),.092,.129,0xed9974,7,1,right)
  tube(T(0,.022,.062),T(0,.122,.047),.085,.133,K,8,1.07,right)
  for(let f of [-1,1]){
   tri(T(f*.126,.172,.108),T(f*.086,.139,.167),T(.017*f,.147,.18),0x1e0f1a)
   tube(T(f*.116,.21,-.01),T(f*.148,-.052,.12),.046,0,K,5)
  }
  tube(T(0,.187,0),T(0,.39,-.043),.412,.06,K,28,1,right)
  tube(T(0,.18,0),T(0,.19,0),.417,.417,0xb93724,24,1,right)
  tube(T(0,.173,0),T(0,.178,0),.416,.417,0xdfa35a,24,1,right)
  tube(T(0,.259,0),T(0,.283,0),.302,.264,0x471c28,18,1,right)
  for(let j=0;j<12;j++){let t=j*pi/6;tri(T(.41*sin(t),.19,.41*cos(t)),T(.391*sin(t+.05),.2,.391*cos(t+.05)),T(0,.402,-.043),0x393346)}
  for(let f of [-1,1]){
   tri(T(f*.13,.149,.096),T(f*.052,.14,.176),T(f*.082,.152,.164),0xffcd8b)
   tri(T(f*.142,.168,.061),T(f*.175,-.072,.093),T(f*.129,.147,-.08),0x0b0917)
   tri(T(f*.124,.123,-.08),T(f*.209,-.103,-.19),T(f*.069,.161,-.18),0x120e21)
  }
  tube(T(.333,.198,.012),T(.35,-.088,.05),.009,.007,G,4)
  tube(T(.35,-.085,.05),T(.422,-.23,-.011),.027,.004,A,5)
 }
 tube(Q(0,.485,0),T(0,.043,0),.182,.159,cpu?K:foe?M:0xbb1223,9)
 for(let f of [-1,1]){
  let u,vv
  for(let j=0;j<=23;j++){
   let t=j/23,len=(cpu?1.13:foe?.65:1.54)*(f===1?1:.78)
   let x=t*(.41*f+.32*sin(now*2.44-4*t)+.37*sharp*side)+.045*f
   let h=.555+t*(.19*sin(now*4.6-7*t+f)+.32*v+.1-.47*(pose.dead?1:0))
   let z=-.09-t*len*(1+.43*v)
   let dd=t*t*(bend+.17*duck)*len
   let d=Q(x,h-dd,z),e=Q(x+.034*(1-t),h-dd-(f>0?.138:.079)*(1-t*t*.92),z-.044)
   if(j)quad(u,vv,e,d,cpu?(f>0?A:0x0087ad):foe?0x691226:f>0?0xe61427:0xff572a)
   u=d;vv=e
  }
 }
 if(a.id===0&&!pose.bare&&mode!=='title'){
  let l=P(-.215,hips+.119,.209),r=P(-.421,hips-.202,-1.08)
  tube(l,r,.05,.032,0x20172a,6)
  for(let j of [0,.067,.931,.975])tube(lerp(l,r,j),lerp(l,r,j+.022),.051-j*.014,.05-j*.014,G,6)
 }
 if(a.type>1)for(let f of [-1,1]){
  const arrow=a.type===2
  if(arrow||large){
   for(let j=0;j<4;j++){
    let c=arrow?0xc866ed:0xff9523
    let i=j*.11
    tri(Q(.14*f,.41-i,-.14),Q(f*(.524+i/3),.62-i*1.3,-.35),Q(.234*f,.29-i,-.14),c)
   }
  }
  if(!arrow){
   for(let j=0;j<3;j++){
    let i=j*.11
    tube(Q(.23*f,.49-i,0),Q(.51*f,.4-i,.01),.17,.121,large?0x6b2d2a:0x63506b,6)
    tube(Q(.493*f,.408-i,0),Q(.52*f,.4-i,.01),.13,.133,G,6)
   }
  }
 }
 a.neck=neck;a.handPoint=grip;a.gem=gem
 if(pose.bare)return
 let yaw=sp.yaw,tilt2=sp.tilt
 let dir=vec(mul(forward,cos(tilt2)*cos(yaw)),vec(mul(right,cos(tilt2)*sin(yaw)),mul(Y,sin(tilt2))))
 let edge=unit(cross(dir,right)),blade=vec(grip,mul(dir,1.41*sz))
 tube(vec(grip,mul(dir,-.31)),vec(grip,mul(dir,.133)),.029,.029,K,5)
 tube(vec(grip,mul(dir,.115)),vec(grip,mul(dir,.151)),.099,.093,G,8)
 let l=vec(grip,mul(dir,.146)),tip=vec(blade,mul(edge,.073))
 tube(l,blade,a.type>=3?.099:.034,a.type>=3?.034:.012,0xd3e4f2,4)
 tri(l,blade,tip,0xffffff)
 tube(l,tip,.014,.006,A,4)
 if(mode==='battle'&&armTrace&&a.attack&&clock>a.attack.land-.055&&clock<a.attack.land+.139){
  armTrace.push({a:lerp(l,tip,.29),b:tip,at:clock,id:a.id,hot:a.attack.good})
 }
}
function showTrails(){
 let old={}
 for(let t of armTrace){
  let q=old[t.id]
  if(q&&q.at>t.at-.067&&q.at!==t.at){
   const c=t.id===1?0x45faff:t.id===0?0xff4141:0xffb446
   quad(q.a,q.b,t.b,t.a,c,clamp(1.27-(clock-t.at)*6,.34,1.13))
   quad(lerp(q.a,q.b,.88),q.b,t.b,lerp(t.a,t.b,.88),0xfffada)
  }
  old[t.id]=t
 }
}
