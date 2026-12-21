let timer=0,skipped=false,impactOn=!matchMedia('(prefers-reduced-motion: reduce)').matches,helpBack='title',showShift=0,lastFrame=performance.now(),accumulator=0
function clearControl(){held.clear();buffer=[]}
function change(k){
 if(mode==='battle'&&k!=='battle')silenceMusic()
 mode=k;mixAudio(k);timer=0;skipped=false;clearControl();accumulator=0
}
function pause(){
 if(['title','pause','end','dead','help','map'].includes(mode))return
 previous=mode;mode='pause';silenceMusic();clearControl();save()
}
function action(k){
 soundOn()
 if(k==='sound'){muted=!muted;if(bus)bus.gain.value=muted?0:.29;return}
 if(k==='full'){
  if(document.fullscreenElement)document.exitFullscreen()
  else document.documentElement.requestFullscreen?.().catch(()=>{})
  return
 }
 if(k==='help'){helpBack=mode;mode='help';return}
 if(k==='back'){mode=helpBack;return}
 if(k==='map'){change('map');return}
 if(k==='movie'){startMovie();return}
 if(k==='home'){finishTransition(true);save();screening=false;change('title');return}
 if(k==='play'){screening=false;duel=false;resetFight();change('room');return}
 if(k==='boss'){arena(7);return}
 if(/^s[1-7]$/.test(k)){arena(+k[1]);return}
 if(k==='retry'){
  if(mode==='pause'&&shotFor(previous))cut(previous)
  else if(mode==='pause'&&['wake','room'].includes(previous))action('play')
  else{finishTransition(true);arena(stage)}
  return
 }
 if(k==='resume'){
  mode=previous;clearControl()
  if(mode==='battle')transport()
  lastFrame=performance.now()
 }
}
function keys(e){
 if(e.ctrlKey||e.altKey||e.metaKey||e.repeat)return
 const k=e.code
 if(k==='Tab'||k==='Space'||k.includes('Arrow'))e.preventDefault()
 if(k==='KeyM')return action('sound')
 if(k==='KeyF')return action('full')
 if(k==='KeyV'){impactOn=!impactOn;mono=0;return}
 if(k==='Escape'){
  if(mode==='pause')action('resume')
  else if(mode==='map')action('home')
  else if(mode==='help')action('back')
  else pause()
  return
 }
 if(mode==='title'){
  let id=({Enter:'play',Space:'play',KeyH:'help',KeyC:'movie',KeyB:'boss',KeyG:'map'})[k]
  if(id)action(id);return
 }
 if(mode==='room'&&['KeyE','Enter','Space'].includes(k)){soundOn();change('wake');bell(290);return}
 if(shotFor(mode)||mode==='wake'){
  if(k==='KeyE'&&timer>.44)skipped=true
  if(screening&&(k==='ArrowRight'||k==='ArrowLeft'))moveMovie(k==='ArrowRight'?1:-1)
  return
 }
 if(mode!=='battle'){
  if(k==='Enter')action(({dead:'retry',end:'home',pause:'resume',help:'back'})[mode]||'back')
  if(k==='KeyH'&&mode==='pause')action('help')
  return
 }
 if(k==='BracketLeft'||k==='BracketRight'){offset=clamp(offset+(k==='BracketLeft'?-.01:.01),-.18,.18);showShift=now+2.1;return}
 held.add(k)
 if(k==='Tab'){let u=rivals(hero);focus=u[(u.indexOf(focus)+1)%u.length];return}
 const name=({KeyQ:'q',KeyR:'r',KeyE:'e',KeyJ:'s',KeyK:'b',Space:'d',ShiftLeft:'d',ShiftRight:'d'})[k]
 if(name)stepInput(name)
}
window.addEventListener('keydown',keys)
window.addEventListener('keyup',e=>held.delete(e.code))
window.addEventListener('blur',pause)
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()})
window.addEventListener('pagehide',save)
function mouse(e){
 let r=canvas.getBoundingClientRect();mx=(e.clientX-r.x)*W/r.width;my=(e.clientY-r.y)*H/r.height
}
canvas.onpointermove=mouse
canvas.oncontextmenu=e=>e.preventDefault()
canvas.onpointerdown=e=>{
 e.preventDefault();mouse(e);soundOn()
 if(mode==='battle'){if(e.button===0||e.button===2)stepInput(e.button===0?'s':'b');return}
 if(e.button!==0)return
 const b=buttons.find(v=>abs(mx-v.x)<v.w/2&&abs(my-v.y)<v.h/2)
 if(b){action(b.key);buttons=[]}
}
function render(dt=0){
 buttons=[];hover='';g.clearRect(0,0,W,H)
 const v=mode==='pause'||mode==='help'&&helpBack==='pause'?previous:mode
 if(v==='battle')battleView(dt)
 else if(v==='title')title()
 else if(v==='room'||v==='wake')wakeRoom()
 else if(shotFor(v)){let temp=mode;mode=v;film();mode=temp}
 else {flush();rect(0,0,W,H,'#060916')}
 if(['pause','map','help','end','dead'].includes(mode)){buttons=[];hover='';pane()}
 canvas.style.cursor=hover?'pointer':mode==='battle'?'crosshair':'default'
 document.querySelector('main').style.filter=mode==='battle'&&impactOn&&mono>0?'grayscale(1) contrast(1.72)':'none'
}
function update(dt){
 if(mode==='pause'||mode==='help')return
 now+=dt;timer+=dt;flash3=Math.max(0,flash3-dt);mono=Math.max(0,mono-dt);kick=Math.max(0,kick-dt)
 if(mode==='battle'){
  if(audio?.state==='suspended')return
  scheduleScore()
  let goal=playhead()
  if(goal-clock>1.32||goal-clock<-.26){transport();goal=clock}
  while(clock+DT*.5<=goal&&mode==='battle'){
   const old=stage;battleStep();if(stage!==old)break
  }
 }else if(mode==='wake'){if(timer>=1.88||skipped)arena(1)}
 else if(shotFor(mode))movieTick()
}
function loop(ms){
 let dt=clamp((ms-lastFrame)*.001,0,.12);lastFrame=ms
 update(dt);render(mode==='pause'||mode==='help'?0:dt)
 requestAnimationFrame(loop)
}
render();requestAnimationFrame(loop)
