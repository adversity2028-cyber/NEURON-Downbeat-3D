// Original two-movement score. All instruments synthesized here; no files or remote requests.
let mixBus,hall,scoreOut,anchor=0,cursor=0,bpm=144,period=60/144,offset=0,trackAge=0,boosted=false
const palette={},freq=n=>440*2**((n-69)/12)
const audioTime=()=>audio?audio.currentTime:performance.now()/1000
let playLag=0
const playhead=()=>Math.max(0,audioTime()-anchor-playLag)
function orchestra(){
 if(!audio||mixBus)return
 let c=audio
 const comp=c.createDynamicsCompressor()
 comp.threshold.value=-15;comp.ratio.value=4;comp.attack.value=.005;comp.release.value=.21
 bus.disconnect();bus.connect(comp);comp.connect(c.destination)
 mixBus=c.createGain();mixBus.gain.value=.78;mixBus.connect(bus)
 hall=c.createConvolver()
 let ir=c.createBuffer(2,c.sampleRate*1.92,c.sampleRate)
 for(let ch=0;ch<2;ch++){
  let a=ir.getChannelData(ch)
  for(let j=0;j<a.length;j++)a[j]=(Math.random()*2-1)*Math.exp(-4.4*j/a.length)
 }
 hall.buffer=ir
 let wet=c.createGain();wet.gain.value=.51;hall.connect(wet);wet.connect(mixBus)
 // Bowed, brass and open vowel spectra. Three detuned voices give each section width.
 for(let [name,spectrum] of Object.entries({
  strings:[1,.69,.5,.38,.41,.32,.23,.13,.21,.15,.07,.14,.12,.062,.04,.036,.025],
  horn:[.7,1,.8,.6,.41,.23,.14,.079,.04,.028,.021],
  ah:[.65,.37,.2,.49,1,.34,.08,.19,.093,.04,.02],
  oh:[1,.27,.81,.26,.13,.045,.03,.14,.078,.025],
  pulse:[1,.31,.15,.08,.08,.06,.045,.01],
  organ:[1,.58,.05,.41,.07,.11,.02,.3,.01,.024,.043,.013,.03]
 })){
  let im=new Float32Array([0,...spectrum])
  palette[name]=c.createPeriodicWave(new Float32Array(im.length),im)
 }
}
function silenceMusic(){
 if(scoreOut){scoreOut.disconnect();scoreOut=null}
}
function transport(){
 silenceMusic();orchestra()
 if(audio){
  scoreOut=audio.createGain();scoreOut.connect(mixBus)
  scoreOut.connect(hall)
 }
 playLag=audio?clamp((audio.baseLatency||0)+(audio.outputLatency||0)+.006,0,.17):0
 anchor=audioTime()-clock+.035;cursor=Math.max(-8,Math.ceil(beatAt(clock)*4-.06))
 scheduleScore()
}
function voice(type,n,t,d,v,attack=.016,pan=0,spread=0){
 let c=audio,b=c.createStereoPanner(),en=c.createGain()
 t=Math.max(t,c.currentTime)
 b.pan.value=pan;b.connect(scoreOut);en.connect(b)
 en.gain.setValueAtTime(.0001,t);en.gain.linearRampToValueAtTime(v,t+Math.min(attack,d*.34))
 const choral=type==='oh'||type==='ah',long=d>.39||choral
 en.gain.linearRampToValueAtTime(v*(long?.86:.48),t+d*.67)
 en.gain.linearRampToValueAtTime(v*(long?.41:.14),t+d*.95)
 en.gain.exponentialRampToValueAtTime(.0001,t+d+(long?.41:.09))
 let stack=spread?[-1,0,1]:[0]
 for(let i of stack){
  let o=c.createOscillator()
  if(palette[type])o.setPeriodicWave(palette[type]);else o.type=type
  o.frequency.value=freq(n);o.detune.setValueAtTime(i*spread-4,t);o.detune.linearRampToValueAtTime(i*spread,t+.063)
  if(d>.52)for(let j=0;j<d*10;j++)o.detune.linearRampToValueAtTime(i*spread+(j%2?5:-5),t+.12+j*.091)
  if(choral){
   // Parallel vowel formants, with a little portamento into the vowel.
   o.type='sawtooth';o.frequency.setValueAtTime(freq(n)*.979,t);o.frequency.exponentialRampToValueAtTime(freq(n),t+.091)
   for(let [hz,amount] of (type==='ah'?[[752,.77],[1162,.66],[2440,.37]]:[[446,.81],[823,.58],[2382,.35]])){
    let f=c.createBiquadFilter(),a=c.createGain();f.type='bandpass';f.Q.value=4.3
    f.frequency.value=hz+i*26;a.gain.value=amount*1.77;o.connect(f);f.connect(a);a.connect(en)
   }
  }else o.connect(en)
  o.start(t);o.stop(t+d+(long?.45:.12))
 }
}
function drum(t,start,end,d,v,kind='sine',pan=0){
 let c=audio,o,env=c.createGain(),p=c.createStereoPanner(),f
 t=Math.max(t,c.currentTime)
 if(kind==='noise'){
  o=c.createBufferSource();o.buffer=noise
  let eq=c.createBiquadFilter();eq.type='bandpass';eq.Q.value=.63;o.connect(eq);eq.connect(env);f=eq.frequency
 }else{o=c.createOscillator();o.type=kind;o.connect(env);f=o.frequency}
 f.setValueAtTime(start,t);f.exponentialRampToValueAtTime(end,t+d)
 env.gain.setValueAtTime(.001,t);env.gain.linearRampToValueAtTime(v,t+.003);env.gain.exponentialRampToValueAtTime(.0001,t+d+.014)
 p.pan.value=pan;env.connect(p);p.connect(scoreOut);o.start(t);o.stop(t+d+.024)
}
function warDrum(t,v){
 drum(t,125,29,.4,v*1.47);drum(t,207,51,.29,v*.52,'triangle')
 drum(t,1520,125,.29,v*.77,'noise');drum(t,79,52,.69,v*.72)
}
function measure(i,t){
 if(i<0){
  if(i%4===0){
   warDrum(t,.67)
   drum(t,1510,1270,.19,.64,'triangle')
   drum(t,5800,1450,.25,.33,'noise')
  }
  return
 }
 const bar=Math.floor(i/16)%16,j=i%16,beat=j/4,sec=period
 const final=duel,phase=final?echo.hp/echo.max<.53:stage>3
 const root=chord(i/4)
 const third=[22,29,24,27,21].includes(root)?4:3
 let d=final?[0,7,12,19,12,7,third+12,19]:[0,12,7,12,third+12,12,7,19]
 const note=(s,n,b,v,a=.01,p=0,w=0)=>voice(s,n,t,b*sec,v,a,p,w)
 if(!j){
  for(let [idx,n] of [0,third,7].entries()){
   note(final?'organ':'horn',root+12+n,4.7,final?.141:.084,.082,(idx-1)*.34,5)
   note(final?'ah':'strings',root+24+n,4.5,final?.109:.063,.23,(1-idx)*.6,8)
  }
  if(final){
   note('oh',root+12,4.6,.26,.154,-.32,9)
   note('horn',root,3.6,.18,.07,.35,7)
  }
  drum(t,6500,980,.48,.5,'noise');drum(t,79,22,1.22,.93)
 }
 if(!final&&j%8===0)note('strings',root+31+(j?5:0),1.78,.058,.063,.52,9)
 if(final&&j===0)note('ah',root+31,4.4,.149,.21,.15,11)
 if(j%4===0){
  warDrum(t,!j?1.12:j===8?.96:.71)
  drum(t,2230,255,.092,!j?.65:.38,'noise')
  if(!j)note('pulse',root+24,.47,.21,.003)
  if(combo>=4){
   note('strings',root+36+[0,7,12,7][beat],.56,.112,.012,.36,4)
   if(combo>=8)note('horn',root+24+[0,7,12,7][beat],.75,.135,.006,-.24,5)
  }
  if(threatAt(i/4)){
   drum(t,190,44,.31,1.01,'triangle')
   drum(t,5200,790,.22,.91,'noise')
   note('horn',root+19,.59,.24,.008,-.14,4)
  }
  note('pulse',root,.94,final?.29:.44,.006)
  if(!final||phase)note('strings',root+12+(j===12?7:0),.72,.139,.018,-.26,6)
 }
 if(j%4===2&&threatAt(i/4+.5)){
  for(const pitch of [1318,1976,3220])drum(t,pitch,pitch*.985,.27,.42)
  drum(t,7200,4000,.1,.42,'noise')
 }
 if(final){
  if(j%2===0){
   note('strings',root+d[j>>1]+12,.74,.071,.018,.46,9)
   if(j===6||j===14){warDrum(t,.29);drum(t,2800,198,.37,.44,'noise')}
  }
  if(j===0||j===8||j===12){
   const chants=[[62,65,64],[62,60,58],[57,60,62],[61,64,69],[74,72,69],[65,64,62],[65,69,70],[69,67,64]]
   const m=chants[bar%8][j===0?0:j===8?1:2]
   note('strings',m+(phase?12:0),j?.99:2.35,.117,.105,-.33,6)
   note('ah',m-12,j?1.42:2.26,.154,.085,.29,9)
   note('horn',m-12,j?1.11:2.26,.11,.09,-.05,4)
  }
  if(phase&&j%2)note('strings',root+24+d[(j+1)%8],.36,.063,.016,-.48,5)
 }else{
  if(j%2===0||phase){
   let n=root+12+d[(j+(bar%2?2:0))%8]
   note('strings',n,.48,j%2?.059:.105,.014,(j%4<2?.45:-.45),6)
   if(j%2===0)note('pulse',n+12,.37,.147,.005,.48)
  }
  if(j%8===4){
   drum(t,342,133,.21,.7,'triangle');drum(t,4300,870,.32,.9,'noise')
  }
  if(j===6||j===14||j===11&&phase)warDrum(t,.24)
  drum(t,9500,5700,j%4===2?.14:.064,j%2?.13:.27,'noise',j%2?.4:-.4)
  if([0,6,8,12].includes(j)){
   let melody=[[69,72,74,77],[77,76,74,70],[72,69,67,65],[67,69,72,76],[81,77,76,74],[77,76,74,70],[70,69,67,65],[64,67,69,73]]
   let n=melody[bar%8][[0,6,8,12].indexOf(j)]
   note('horn',n-12,j===0?1.7:1.07,.105,.025,-.14,5)
   note('strings',n,j===0?1.62:1.04,.093,.032,.3,6)
  }
 }
 if(bar%4===3&&j>10)drum(t,196+17*(j-10),74,.23,.66,'triangle',.14*(j-13))
}
function scheduleScore(){
 if(!audio||!scoreOut||mode!=='battle'||audio.state!=='running')return
 const t=audioTime()
 if(cursor<beatAt(t-anchor-.24)*4)cursor=Math.ceil(beatAt(t-anchor)*4)
 while(anchor+beatTime(cursor/4)<t+.115){
  measure(cursor,anchor+beatTime(cursor/4));cursor++
 }
}
function clash(kind,power=1){
 if(kind==='strike'){tone(1720,136,.16,.43*power,'noise');tone(271,55,.12,.21*power,'triangle');return}
 if(kind==='parry'||kind==='shatter'){
  for(let n of [932,1401,2201,3183,4197])tone(n,n*.982,kind==='parry'?.55:1.08,.31*power)
  tone(6300,900,.26,.83,'noise');tone(180,40,.39,.8)
 }else if(kind==='dash')tone(1273,50,.23,.5,'noise')
 else if(kind==='miss')tone(167,52,.17,.37,'triangle')
 
 else{tone(219,38,.32,.89*power,'triangle');tone(2310,96,.27,.65*power,'noise');tone(93,33,.41,.79)}
}
