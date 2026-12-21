// Uses the shipped simulation and learning code. No DOM or playback needed.
const fs=require('node:fs'),assert=require('node:assert/strict')
const read=k=>fs.readFileSync(__dirname+'/src/'+k+'.js','utf8')
const code=read('brain')+'\n'+read('model').split('const layer=')[0]+'\n'+read('grid')+'\n'+read('story')+'\n'+read('duel')
new Function('assert','pretrained',`
 let ice="",rose="",pi=Math.PI,tau=2*pi,seed=81,mode='title',timer=0,skipped=false,bpm,period=1,offset=0,anchor=0,impactOn=true,now=0,showShift=0
 let diskData=null,localStorage={getItem:()=>null,setItem:(k,v)=>{diskData=JSON.parse(v)}}
 const noop=()=>{},clash=noop,word=noop,blast=noop,bell=noop,waveFx=noop,burst=noop,transport=noop,tone=noop
 let parries=0
 const change=k=>{mode=k;timer=0;buffer=[];held.clear();skipped=false}
 const cut=change
 const playhead=()=>clock
 ${code}
 rng=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)
 ;(${checks.toString()})()
`)(assert,JSON.parse(fs.readFileSync(__dirname+'/model.json')))
function checks(){
 // Verify every tempo with buffered early, on-time and slightly late attacks.
 let cases=0
 for(let n=1;n<=7;n++){
  for(let kind of ['s','q','r','e'])for(let error of [-.09,0,.03]){
   arena(n);let b=focus;hero.z=1;hero.x=0;b.x=0;b.z=-1;sync=100
   const note=beatTime(4)
   clock=note+error
   stepInput(kind);doControl()
   const attack=hero.attack
   assert(attack?.good)
   assert(Math.abs(attack.land-(note+Math.max(0,error)))<1e-6)
   const prev=b.hp
   if(error<0){
    clock=note-.003;resolve(hero);assert.equal(b.hp,prev)
   }
   clock=attack.land;resolve(hero);assert(attack.done&&b.hp<prev)
   cases++
  }
  arena(n);let b=focus;b.z=hero.z-2;b.x=hero.x
  swing(b,hero,'foe',false,beatTime(2));b.attack.repeat=3
  assert(!threatAt(1)&&threatAt(2)&&threatAt(3)&&threatAt(4)&&!threatAt(5))
  clock=beatTime(2);resolve(b);assert(b.attack.done);assert.equal(hero.hp,hero.max)
  clock+=.075;resolve(b);assert(hero.hp<hero.max)
 }
 console.log('PASS',cases,'contacts, seven tempi, late guard and combo cues')
 let old=brain.w.slice()
 const advance=n=>{for(let i=0;i<n;i++)battleStep()}
 arena(7);clock=beatTime(0);stepInput('s');assert(buffer[0].perfect);buffer=[];clock+=period/2;stepInput('s');assert(!buffer[0].good)
 arena(7);hero.z=1;echo.z=-1;echo.next=500
 for(let i=0;i<3;i++){
  swing(echo,hero,'s1',false,clock+.32)
  advance(39);stepInput('b');advance(40)
 }
 assert.equal(hero.hp,hero.max);assert(echo.broken>0);assert.equal(combo,6)
 let before=echo.hp;stepInput('s');advance(24);assert(echo.hp<before-80)
 arena(7);stepInput('d');let z=hero.z;advance(12);assert(hero.z>z+.7&&hero.inv>0)
 arena(1);held.add('KeyW');advance(40);assert(hero.z<2.5);held.clear()
 for(let k=0;k<15;k++)memorize('s',k)
 assert(prediction(16)?.action===0)
 console.log('PASS beat windows, triple parry, posture break, execution, movement, learned timing')
 // Play using only buffered commands. Read telegraphs, approach enemies and counter on beats.
 let seen=[],cuts=[],last=-1,inputBeat=-1,elapsed=0,deaths=0,savedN=0,parried=0,seq=0
 arena(1)
 let lastClock=clock
 for(let i=0;i<120*400&&mode!=='end';i++){
  if(mode==='dead'){deaths++;if(deaths>5)break;arena(stage)}
  if(shotFor(mode)){cuts.push(mode);timer=shotFor(mode).length;movieTick();continue}
  if(clock<lastClock){last=-1;inputBeat=-1}
  lastClock=clock
  if(seen.at(-1)!==stage){seen.push(stage);console.log('chapter',stage,'learned',brain.n,'elapsed',elapsed.toFixed(1))}
  const b=nearest(hero),beat=beatAt(clock)
  const next=units.find(u=>u.team===1&&u.hp>0&&u.attack&&!u.attack.done&&u.attack.land>clock&&u.attack.land-clock<.116)
  if(b){
   camYaw=bearing(hero,b)
   if(dist(hero,b)>2.15)held.add('KeyW');else held.clear()
   if(next&&hero.cd.b<=clock&&last!==next.attack.land){
    last=next.attack.land;stepInput('b');parried++
   }else if(Math.abs(beat-Math.round(beat))<.019&&inputBeat!==Math.round(beat)){
    inputBeat=Math.round(beat)
    stepInput(sync===100?'e':dist(hero,b)>5&&clock>=hero.cd.r?'r':clock>=hero.cd.q&&b.broken<=0?'q':'s')
   }
  }
  battleStep();elapsed+=DT
  assert(units.every(a=>Number.isFinite(a.hp+a.x+a.z)&&Math.hypot(a.x,a.z)<8.1))
 }
 console.log(mode,seen,cuts,parried,elapsed.toFixed(1),deaths,brain.n)
 assert.deepEqual(seen,[1,2,3,4,5,6,7]);assert.equal(mode,'end')
 assert.deepEqual(cuts,['mirror','bond','window','rain','farewell'])
 assert(brain.n>25&&brain.w.every(Number.isFinite)&&old.some((v,i)=>v!==brain.w[i]))
 const restored=new Brain(diskData.net);assert.deepEqual(restored.w,brain.w)
 assert.equal(restored.n,brain.n)
 console.log('PASS seven fights, five scenes, trained weights and saved model')
}
