let audio,bus,accompaniment,cinema,noise,nextBeat=0,beat=0,flakes=[],effects=[],freeze=0,shake=0,flash=0
function soundOn(){
 if(!window.AudioContext)return
 if(!audio){
  audio=new AudioContext();bus=audio.createGain();bus.gain.value=muted?0:.29;bus.connect(audio.destination)
  accompaniment=audio.createGain();accompaniment.connect(bus)
  cinema=audio.createGain();cinema.connect(bus)
  mixAudio(mode)
  noise=audio.createBuffer(1,audio.sampleRate*.5,audio.sampleRate)
  const data=noise.getChannelData(0);for(let i=0;i<data.length;i++)data[i]=rng()*2-1
 }
 if(audio.state==='suspended')audio.resume()
}
function mixAudio(next){
 if(!audio)return
 const film=!!shotFor(next),t=audio.currentTime
 accompaniment.gain.cancelScheduledValues(t)
 accompaniment.gain.setTargetAtTime(film?0:1,t,film?.031:.077)
 // Disconnect old cues when a scene is skipped so they cannot leak into a silent shot.
 if(cinema){cinema.disconnect();cinema=audio.createGain();cinema.connect(bus)}
 nextBeat=t+.13
}
function tone(a,b,dur,amp=.25,type='sine',delay=0,movie=false){
 if(!audio||muted)return
 let t=audio.currentTime+delay,o,filter,v=audio.createGain()
 if(type==='noise'){
  o=audio.createBufferSource();o.buffer=noise;filter=audio.createBiquadFilter();filter.type='lowpass';o.connect(filter);filter.connect(v)
 }else{o=audio.createOscillator();o.type=type;o.connect(v)}
 let f=filter?filter.frequency:o.frequency
 f.setValueAtTime(a,t);f.exponentialRampToValueAtTime(b||a,t+dur)
 v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(amp,t+Math.min(.011,dur/4));v.gain.exponentialRampToValueAtTime(.0001,t+dur)
 v.connect(movie?cinema:accompaniment);o.start(t);o.stop(t+dur)
}
function bell(n=660){tone(n,n,1.6,.34);tone(n*2,n*2,.73,.08);tone(n,n,1.7,.1,'sine',.22)}
