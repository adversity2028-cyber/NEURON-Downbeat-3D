const storeKey='neuron:resonance:v1'
let stage=1,hero,echo,units=[],duel=false,clock=0,sync=0,combo=0,record=0,round=0,total=0,finish=-1
let armTrace=[],bits=[],rings=[],words=[],sparks=[],kick=0,flash3=0,mono=0,focus,camYaw=0,camDist=5,cameraArc=.18,camAt=[0,0,0],lastKey=-10
let brain,historyRhythm,sequence='',lastStrike=-99,held=new Set(),buffer=[],activeTime=0
const roster=[[],[[1],[1,1]],[[2,1],[3]],[[1,2],[4]],[[3,1],[2,3]],[[1,1],[2,2],[4]],[[3,2],[1,3],[4,2]],[]]
const chapters=['','잔광의 결','공중 누각','바람의 첨탑','부서진 회랑','적색 경계','폭우의 성문','두 번째 뇌']
const tempi=[0,128,136,144,148,152,160,112]
let disk=true,stored
try{stored=JSON.parse(localStorage.getItem(storeKey))}catch{disk=false}
brain=new Brain(stored?.net?.w?.length===N&&stored.net.w.every(Number.isFinite)?stored.net:pretrained)
historyRhythm=stored?.patterns||{}
offset=clamp(+stored?.offset||0,-.18,.18)
function save(){
 try{localStorage.setItem(storeKey,JSON.stringify({net:brain.export(),patterns:historyRhythm,offset}))}catch{disk=false}
}
function body(id,x,z,type=0){
 let hp=id===0?180:id===1?duel?1090:225:[0,211,178,295,606][type]+stage*14
 return {id,x,z,type,yaw:id>1||duel&&id===1?pi:0,hp,max:hp,team:+(id>1||duel&&id===1),motion:0,stride:0,
  vx:0,vz:0,dash:0,guard:0,stun:0,inv:0,broken:0,hit:0,posture:0,chain:0,
  ready:0,next:0,cd:{q:0,r:0,d:0,b:0},reward:0,lost:0,nextAI:0,lock:0,follow:0}
}
function resetFight(){hero=body(0,-.67,3.8);echo=body(1,1.62,3.75);units=[hero,echo]}
function face(a,b,rate=1){if(b&&dist(a,b)>.04)a.yaw+=delta(bearing(a,b)-a.yaw)*rate}
function rivals(a){return units.filter(u=>u.hp>0&&u.team!==a.team)}
function nearest(a){return rivals(a).sort((p,q)=>dist(p,a)-dist(q,a))[0]}
function spawn(){
 round++
 let list=roster[stage][round-1];total=list.length
 units=[hero,echo]
 for(let i=0;i<total;i++){
  let a=body(i+2,total>1?(i?2.56:-2.04):0,-3.55,list[i])
  if(round>1){
   const r=camYaw+(i?.61:-.53),v=forward3(r)
   a.x=hero.x*.48+v[0]*4.5;a.z=hero.z*.48+v[2]*4.5
  }
  a.next=Math.ceil(beatAt(clock))+4+i*2
  units.push(a);blast(pt(a,.2),'#ff8744',17)
 }
 focus=nearest(hero);face(hero,focus);face(echo,focus)
}
function arena(n){
 if(mode==='battle'&&echo)finishTransition(true)
 duel=n===7;stage=n;screening=false;resetFight()
 bpm=tempi[stage];period=60/bpm
 clock=round=combo=sync=record=0;lastKey=-50;lastStrike=-99;sequence='';finish=-1
 bits=[];rings=[];armTrace=[];words=[];sparks=[];flash3=kick=mono=0
 camYaw=0;cameraArc=.18;camDist=5.4;camAt=pt(hero);echo.nextAI=2
 if(duel){hero.x=echo.x=0;echo.z=-3.7;echo.next=2;focus=echo;face(echo,hero);hero.hp=hero.max=225}
 else spawn()
 change('battle');if(typeof paintSky==='function'&&skyMode!==n)paintSky(n);transport();save()
}
function moveBy(a,r,d){a.x+=sin(r)*d;a.z-=cos(r)*d}
function confine(a){
 let d=Math.hypot(a.x,a.z)
 if(d>7.65){a.x*=7.65/d;a.z*=7.65/d}
}
function stepInput(k){
 if(mode!=='battle'||finish>=0||hero.hp<=0)return
 const b=beatAt(playhead()-offset),gap=abs(b-Math.round(b))*period
 buffer=buffer.filter(e=>e.k!==k)
 buffer.push({k,good:gap<.11,perfect:gap<.055,at:clock,beat:b})
 lastKey=clock
}
function patternKeys(b){return [sequence.slice(-2)+'@'+(Math.round(b)%4),sequence.slice(-1)+'@*']}
function memorize(v,b){
 const kind=v==='b'?1:v==='d'?2:0
 for(let k of patternKeys(b)){
  let s=historyRhythm[k]??=[0,0,0,0,0,0]
  const idx=kind+(b-Math.round(b)>.25||Math.round(b)-b>.25?3:0)
  for(let i=0;i<6;i++)s[i]*=.974
  s[idx]++
 }
 sequence=(sequence+kind).slice(-2)
 lastStrike=clock
}
function prediction(beat){
 for(const k of patternKeys(beat)){
  let r=historyRhythm[k];if(!r)continue
  let sum=r.reduce((a,b)=>a+b,0),i=r.indexOf(Math.max(...r))
  if(sum>2.5&&r[i]/sum>.52)return {action:i%3,late:i>=3,confidence:r[i]/sum}
 }
}
const cutInfo={
 s1:[18,2.65,.08,.226],s2:[20,2.7,.081,.24],s3:[28,2.96,.104,.286],
 q:[38,4.45,.102,.31],r:[27,14,.143,.33],e:[68,20,.15,.43],fin:[71,3.72,.132,.39],
 foe:[12,2.95,.4,.26],wave:[11,18,.66,.24],heavy:[21,3.64,.6,.32]
}
function swing(a,b,k,good=false,land=null){
 const [dmg,range,delay,recover]=cutInfo[k]
 face(a,b)
 a.guard=0
 land??=clock+delay
 a.attack={begin:Math.min(clock,land-.092),land,end:land+(good?Math.min(.76*period,recover):recover),k,b,dmg,range,good}
 a.ready=a.attack.end-.035
 if(a===hero){
  if(!good)clash('strike',.65)
  if(k==='q'||k==='fin')a.inv=.22
  if(k==='q'){burst(a,rose);a.attack.trail=pt(a,1.14)}
 }
}
function doControl(){
 let a=hero
 if(!focus||focus.hp<=0)focus=nearest(hero)
 buffer=buffer.filter(e=>clock-e.at<.155)
 if(a.stun>0||a.broken>0||a.dash>0)return
 let x=+held.has('KeyD')-held.has('KeyA'),z=+held.has('KeyW')-held.has('KeyS'),pace=held.has('KeyX')?2.38:6.1
 const moving=!!(x||z),r=moving?camYaw+Math.atan2(x,z):a.yaw
 let v=moving?pace*(a.attack?.58:a.guard>0?.42:1):0
 if(focus&&z===1&&!x&&dist(a,focus)<1.64)v*=clamp((dist(a,focus)-1.34)/.3,0,1)
 a.vx=mix(a.vx,sin(r)*v,.24);a.vz=mix(a.vz,-cos(r)*v,.24)
 if(!a.attack&&moving&&(!focus||dist(a,focus)>3.33))a.yaw+=delta(r-a.yaw)*.22
 else if(!a.attack)face(a,focus,.18)
 let order=buffer.find(e=>e.k==='b'||e.k==='d')||buffer[0]
 if(!order)return
 const {k,good,perfect,beat}=order
 if(a.ready>clock&&k!=='d'&&k!=='b')return
 buffer.splice(buffer.indexOf(order),1)
 if(k==='d'){
  if(clock<a.cd.d)return
  a.dir=moving?r:camYaw+pi;a.dash=.169;a.inv=.207;a.attack=null;a.guard=0;a.cd.d=clock+(good?.42:.68);a.ready=clock+.14
  clash('dash');burst(a,rose)
 }else if(k==='b'){
  if(clock<a.cd.b)return
  a.guard=.237;a.guardAt=clock;a.guardLift=clock;a.attack=null;a.cd.b=clock+.286;a.ready=clock+.115
  face(a,focus);clash('strike',.48)
 }else{
  if(!focus)return
  let kind=k
  const contact=good?Math.max(clock,beatTime(Math.round(beat))):null
  if(k==='q'||k==='r'){
   if(clock<a.cd[k]){clash('miss');return}
   a.cd[k]=clock+(k==='q'?3:4.5)
  }
  if(k==='e'){
   if(sync<100){clash('miss');return}
   sync=0;mono=.128
   if(!duel&&echo.hp>0&&echo.broken<=0)swing(echo,focus,'e',good,contact)
  }
  if(k==='s'){
   a.chain=clock-a.last<.84?(a.chain+1)%3:0
   kind=focus.broken>0&&dist(a,focus)<4.7?'fin':'s'+(a.chain+1);a.last=clock
  }
  swing(a,focus,kind,good,contact)
  a.attack.perfect=perfect

 }
 memorize(k,beat)
}
function recoverGuard(a){
 a.posture=0;a.broken=1.57;a.guard=0;a.stun=0;a.attack=null;a.series=0;a.deflected=-2
 a.next=Math.ceil(beatAt(clock+1.52))+2
 clash('shatter');blast(pt(a,1.32),'#ffffce',26);word(a,'자세 붕괴','#ffda87')
 if(a!==hero)sync=Math.min(100,sync+18)
}
function addPosture(a,p){
 if(a.broken>0||a.hp<=0)return
 a.posture+=p;a.healAt=clock+1.65
 if(a.posture>=100)recoverGuard(a)
}
function streak(perfect,amount=1){
 combo+=amount;record=Math.max(record,combo);sync=Math.min(100,sync+(perfect?12:8)*amount)
}
function landHit(a,b,m){
 if(b.hp<=0||b.inv>0)return
 const isMe=a===hero,on=b===hero,hitColor=a.id===1?ice:a.id===0?'#ff5b40':'#ffc254'
 let cp=lerp(pt(b,1.24),pt(a,1.39),.24)
 if(b.guard>0&&b.broken<=0){
  let precise=(clock-b.guardAt)<.164
  clash('parry',precise?1.16:.85);blast(cp,'#ffe7a4',precise?27:14)
  rings.push({pos:cp,life:clock,col:'#ffcc70',size:1.32})
  if(on){kick=.137;streak(precise,2);word(b,precise?'완벽 패링':'패링','#ffe4a5');b.cd.b=clock+.05}
  if(b===echo)b.reward+=1.25
  if(a===echo)a.reward-=.9
  b.deflected=clock;b.guard=0;b.inv=.092;b.ready=clock
  addPosture(a,precise?42:29)
  a.hp=Math.max(0,a.hp-(precise?11:5));if(a.hp<=0)a.lost=clock
  if(precise&&impactOn)mono=.068
  return
 }
 let damage=m.dmg*(isMe&&m.good?(m.perfect?1.75:1.42):1)*(b.broken>0?1.32:1)
 if(a===echo)damage*=duel?.69:.45
 if(!a.team&&b.type===4&&b.broken<=0)damage*=.79
 if(duel&&b===echo&&b.broken<=0){
  damage*=m.good?.64:.36
  // A broken stance opens a clean strike. Outside it the blade bites through armour on a beat.
  if(m.k==='e')damage=102
 }
 if(m.k==='fin'){damage=duel?87:94;mono=.112}
 if(isMe){
  if(m.good){streak(m.perfect);word(b,m.perfect?'PERFECT':'GOOD',m.perfect?'#ffe4a0':ice);bell(responsePitch(Math.round(beatAt(m.land))))}
  else combo=0
 }else if(on){combo=0;flash3=.195;b.inv=.235;sync=Math.max(0,sync-4)}
 if(b===echo)echo.reward-=damage*.058
 if(a===echo)echo.reward+=damage*.062
 if(!duel&&on)echo.reward-=.28
 b.hp=Math.max(0,b.hp-damage);b.hit=.154;b.stun=on?.081:.092
 b.knock=bearing(a,b);b.push=m.k==='fin'?10:2.6
 if(b.hp<=0){b.attack=null;b.lost=clock;if(a===echo)a.reward+=1.2}
 if(b.broken<=0)addPosture(b,isMe?(m.good?17:5.5):8)
 if(m.k==='fin'){b.broken=0;b.stun=.34;b.next=Math.ceil(beatAt(clock))+2;b.inv=.21}
 clash('hit',m.good?1.2:.84);blast(pt(b,1.31),hitColor,m.good?19:11)
 kick=Math.max(kick,m.good?.098:.048)
 if(m.k==='q'||m.k==='e'||m.k==='fin')rings.push({pos:pt(b,1),life:clock,col:hitColor,size:2.43})
}
function resolve(a){
 const m=a.attack;if(!m)return
 if(clock<m.land&&a.broken<=0&&m.b&&m.b.hp>0){
  if(clock<m.land-.103||!a.team)face(a,m.b,.25)
  let d=dist(a,m.b),dash=m.k==='q'?5.4:m.k==='fin'?3:1.5
  if(!a.team&&d<m.range+dash&&d>1.54&&m.range<6){
   moveBy(a,a.yaw,Math.min(d-1.5,DT*(m.k==='q'?43:18)))
  }
  if(a.team&&m.land-clock<.105&&m.range<6&&d>1.83)moveBy(a,a.yaw,DT*11)
 }
 // Resolve contact on the note. Only the unguarded damage has a short grace period.
 if(!m.done&&clock+1e-8>=m.land){
  m.done=true;clash('strike',m.good?1.17:.88)
  if(a===hero&&m.good&&m.range<6&&m.b?.hp>0){
   let gap=dist(a,m.b)-m.range
   if(gap>0&&gap<(m.k==='q'?5.4:m.k==='fin'?3:1.5)){
    moveBy(a,bearing(a,m.b),gap+.28);confine(a)
   }
  }
  if(m.trail)sparks.push({a:m.trail,b:pt(a,1.21),at:clock,c:'#ff6846'})
  if(m.k==='r'||m.k==='wave'||m.k==='e')waveFx(a,m)
  for(let b of rivals(a)){
   let ang=abs(delta(bearing(a,b)-a.yaw))
   if(dist(a,b)<=m.range&&(m.k==='e'||ang<(m.range>6?.39:m.k==='s3'?2.35:1.53))){
    if(b===hero&&b.guard<=0&&b.inv<=0){
     m.pending=b;blast(pt(b,1.17),'#ffae48',6)
    }else landHit(a,b,m)
   }
  }
 }
 if(m.pending&&(m.pending.guard>0||clock>=m.land+.074)){
  landHit(a,m.pending,m);m.pending=null
 }
 if(clock>=m.end)a.attack=null
}
function see(a,b){
 let d=dist(a,b)
 return [Math.min(1,d/9),+(d<2.55),+(d<3.6),+(!!b.attack&&!b.attack.done),a.hp/a.max,b.hp/b.max,
 +(a.cd.q<=clock),+(a.cd.r<=clock),+(a.cd.d<=clock),+(a.cd.b<=clock),+(a.cd.d<=clock),
 a.posture/100,b.posture/100,+(!!b.attack),+(b.stun>0),+(!duel&&dist(hero,b)<3),+(b.type===2),+duel]
}
function finishTransition(done,next){
 let a=echo
 if(!a?.state)return
 brain.learn(a.state,a.choice,clamp(a.reward,-4,4),next||a.state,done)
 a.state=null;a.reward=0
}
function choose(a,b,valid){
 let x=see(a,b);finishTransition(false,x);a.state=x
 a.choice=brain.choose(x,duel?.025:.074,false,valid)
 return a.choice
}
function steer(a,b,speed,reach){
 face(a,b,.16)
 let distTo=dist(a,b),d=distTo>reach?speed:distTo<1.28?-speed*.63:0
 if(a.guard>0||a.attack||a.broken>0)d=0
 a.vx=mix(a.vx,d*sin(a.yaw),.12);a.vz=mix(a.vz,-d*cos(a.yaw),.12)
}
function assist(a){
 let b=nearest(a)
 if(!b)return
 if(a.attack||a.guard>0||clock<a.ready){a.vx=a.vz=0;return}
 if(clock-lastKey>3){steer(a,hero,4,2.6);return}
 steer(a,b,4.86,2.1)
 let d=dist(a,b),beat=beatAt(clock)
 if(a.nextAI>beat)return
 let opts=d<3.5?[0,6,3]:[1,2,5]
 if(b.attack&&!b.attack.done&&b.attack.land-clock<.21)opts.push(4)
 if(d>3.1)opts.push(7)
 let k=choose(a,b,opts)
 a.nextAI=Math.ceil(beat+.08)+.68
 if(k===4){a.guard=.225;a.guardAt=clock;return}
 if(k===5||k===7){a.dash=.09;a.dir=bearing(a,b)+(k===7?.89:0);a.inv=.15;return}
 let when=beatTime(Math.ceil(beat-.37)+.5)
 swing(a,b,['s1','q','r','s3','','','s2'][k],false,when)
}
function hostile(a){
 let b=a.id%2===0||duel?hero:nearest(a)||hero
 if(a.attack||a.guard>0){a.vx=a.vz=0;return}
 let d=dist(a,b),isEcho=a===echo,B=beatAt(clock)
 steer(a,b,isEcho?4.4:3.13,a.type===2?5.17:2.34)
 if(!a.series)a.next=nextThreat(a)
 if(a.next-B>1.08)return
 if(a.next-B<.38){a.next=Math.ceil(B+.73);a.series=0;return}
 let k=a.type===2?'wave':a.type>=3?'heavy':'foe'
 if(!a.series&&d>4.3&&k!=='wave'&&!isEcho){a.next++;return}
 if(isEcho&&!a.series){
  const pred=prediction(a.next-1)
  let options=d>4.6?[1,2,5,7]:[0,3,6,1,4]
  if(pred?.action===2&&d>2)options=[1,2]
  let n=choose(a,b,options)
  if(pred&&pred.action===0&&d<4.5&&clock>a.cd.b&&rng()<.72*pred.confidence){
   a.guard=.26+(pred.late?.17:0);a.guardAt=clock;a.cd.b=clock+1.44;a.reward-=.08
  }
  if(n===4&&clock>a.cd.b){a.guard=.246;a.guardAt=clock;a.cd.b=clock+1.59}
  if(a.guard>0){a.choice=4;a.next+=1;return}
  if(n===5||n===7){a.dash=.12;a.inv=.16;a.dir=bearing(a,b)+(n===7?.85:0);a.next+=1;return}
  k=d>5||n===2?'wave':(n===3||pred?.action===1)?'heavy':n===1?'q':n===6?'s2':'s1'
  a.choice=({wave:2,heavy:3,q:1,s2:6,s1:0})[k]
 }
 if(!a.series)a.series=(isEcho?(a.hp<a.max*.5?3:2):a.type===4?3:stage>=3&&rng()<.48?2:1)
 let land=beatTime(a.next)
 swing(a,b,k,false,land)
 if(isEcho)a.attack.dmg=k==='heavy'?30:k==='wave'?20:23
 if(a.type===4)a.attack.dmg=23
 a.attack.repeat=a.series
 if(a.series>1)a.attack.end=land+period*.37
 a.series--
 a.next+=a.series?1:2
}
function battleStep(){
 clock+=DT
 if(finish>=0){
  if(clock-finish>.94){
   if(hero.hp<=0)change('dead')
   else if(duel||round>=roster[stage].length){
    const shot=reel.find(s=>s.after===stage)
    if(shot)cut(shot.id);else arena(stage+1)
   }else{finish=-1;spawn()}
  }
  return
 }
 for(let a of units){
  if(a.hp<=0)continue
  for(let k of ['hit','inv','guard','dash','stun','broken'])a[k]=Math.max(0,a[k]-DT)
  if(clock>a.healAt)a.posture=Math.max(0,a.posture-5*DT)
  if(a===hero)doControl()
  else if(a.broken<=0&&a.stun<=0&&a.dash<=0){
   if(a===echo&&!duel)assist(a);else hostile(a)
  }
  if(a.dash>0)moveBy(a,a.dir,DT*16.22)
  else if(a.stun<=0&&a.broken<=0){
   a.x+=a.vx*DT;a.z+=a.vz*DT
  }
  if(a.push>.01){moveBy(a,a.knock,a.push*DT);a.push*=.91}
  let speed=Math.hypot(a.vx,a.vz)
  a.stride+=DT*(speed>3?speed*3.2:speed*4.2);a.motion=mix(a.motion,a.broken>0||a.stun>0?0:Math.min(1,speed/5.7),.112)
  a.backward=a.vx*sin(a.yaw)-a.vz*cos(a.yaw)<0
  resolve(a);confine(a)
 }
 for(let a of units)for(let b of units){
  if(a.id<=b.id||a.hp<=0||b.hp<=0)continue
  let d=dist(a,b);if(d>.98)continue
  let r=bearing(a,b);moveBy(a,r,-(.98-d)*.51);moveBy(b,r,(.98-d)*.51)
  confine(a);confine(b)
 }
 if(duel&&echo.hp>0&&echo.hp<echo.max*.53&&!echo.awake){
  echo.awake=true;echo.inv=.32;echo.broken=0;echo.posture=0;echo.stun=0
  echo.next=Math.ceil(beatAt(clock))+2;echo.attack=null;echo.series=0;echo.push=0
  clash('shatter',1.4);mono=.16;kick=.31
  blast(pt(echo,1.26),'#ff5537',51)
  rings.push({pos:pt(echo,1.29),life:clock,col:'#ff3c21',size:4.2})
 }
 if(hero.hp<=0||!rivals(hero).length){
  finishTransition(true);save();finish=clock
  if(hero.hp>0){hero.hp=Math.min(hero.max,hero.hp+24);if(!duel)echo.hp=Math.min(echo.max,echo.hp+52)}
  return
 }
 if(echo.hp<=0)finishTransition(true)
}

