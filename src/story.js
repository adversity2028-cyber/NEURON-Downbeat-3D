// One continuous reel for the title screen, the same shots between playable chapters.
// All sound cues use the scene clock. Background music has its own gain so a heartbeat
// can play in a genuine rest even when a previous chord has a long release.
const reel=[
 {id:'mirror',after:1,key:1,length:7.5,notes:[[.5,'step'],[1.14,'step'],[2.4,659],[3.25,880],[5.42,988],[6.14,1318]]},
 {id:'bond',after:3,key:3,length:10.1,notes:[[.62,'cut'],[1.23,'step'],[1.58,'step'],[1.9,'step'],[3.49,'heart'],[4.34,'heart'],[5.19,'heart'],[7.22,'metal'],[9.1,'breath']]},
 {id:'window',after:5,key:6,length:8.6,notes:[[.77,'breath'],[1.46,'metal'],[3.56,'drop'],[4.84,'drop'],[6.26,'metal'],[7.21,440]]},
 {id:'rain',after:6,key:6,length:10.7,notes:[[.81,659],[1.49,'metal'],[2.42,'heart'],[3.24,'heart'],[4.06,'heart'],[4.88,'heart'],[5.70,'heart'],[6.52,'heart'],[7.34,'heart'],[8.16,'heart'],[8.9,'break'],[9.23,'step']]},
 {id:'farewell',after:7,key:7,length:9.2,notes:[[.6,'metal'],[1.55,'step'],[2.03,'step'],[2.48,'step'],[4.63,'breath']]}
]
let screening=false,storyCue=0
const shotFor=id=>reel.find(r=>r.id===id)
function mix(x,y,t){return x+(y-x)*t}
function flow(t,start,end){let u=clamp((t-start)/(end-start),0,1);return u*u*(3-2*u)}
function segment(t,a,b,c,d){return flow(t,a,b)*(1-flow(t,c,d))}
function scoreCue(k){
 const note=(a,b,d,v,w='sine',delay=0)=>tone(a,b,d,v,w,delay,true)
 if(k==='heart'){
  note(118,49,.19,.79);note(200,64,.1,.14,'triangle')
  note(101,47,.24,.53,'sine',.178);note(155,51,.136,.092,'triangle',.178)
 }else if(k==='step'){note(180,43,.13,.32);note(940,94,.11,.24,'noise')}
 else if(k==='metal'){note(564,550,.33,.125);note(1175,1110,.14,.073,'sine',.03)}
 else if(k==='breath'){note(1620,375,.79,.16,'noise')}
 else if(k==='cut'){note(2060,73,.23,.85,'noise');note(145,27,.7,.56,'triangle')}
 else if(k==='drop'){note(577,1128,.132,.18);note(1049,976,.48,.08,'sine',.082)}
 else if(k==='break'){note(103,29,.74,.79,'triangle');note(4100,69,.57,.64,'noise');note(1658,1640,1.22,.11)}
 else{note(k,k*.999,1.67,.17);note(k*2,k*2,.88,.052)}
}
function movieTick(){
 const s=shotFor(mode)
 if(!s)return
 if(skipped||timer>=s.length){advanceFilm();return}
 while(storyCue<s.notes.length&&timer>=s.notes[storyCue][0])scoreCue(s.notes[storyCue++][1])
}
function advanceFilm(){
 const s=shotFor(mode)
 if(!s)return
 if(screening){
  const next=reel[reel.indexOf(s)+1]
  if(next)cut(next.id)
  else{screening=false;change('end')}
 }else if(s.id==='farewell'){change('end');save()}
 else arena(s.after+1)
}
function startMovie(){
 if(!hero)resetFight()
 screening=true;cut('mirror')
}
function moveMovie(dir){
 let i=reel.findIndex(s=>s.id===mode)
 if(screening&&i>=0){
  if(i+dir>=reel.length)advanceFilm()
  else cut(reel[Math.max(0,i+dir)].id)
 }
}
function filmRain(t,alpha){
 g.save();g.globalAlpha=alpha
 for(let i=0;i<131;i++){
  let x=((i*299-t*175)%1500+1500)%1500,y=(i*234+t*(664+i%21*22))%845
  line(x,y,x-7,y+15+i%39,i%3?'#caf8ff6c':'#bcb3d630',i%2?1.1:2)
 }
 pop()
}
