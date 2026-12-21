// The first two beats are a count-in. Use the same timestamps for score, guards and hits.
const beatTime=n=>(n+2)*period
const beatAt=t=>t/period-2
const rhythm=()=>beatAt(clock)
const barSlot=b=>((Math.round(b)%4)+4)%4
const chord=b=>(duel?[26,26,22,25,26,29,22,21,19,22,26,27,22,19,21,21]:[26,22,29,24,26,22,19,21,26,29,24,31,22,24,25,21])[(Math.floor(b/4)+16)%16]
function nextThreat(a){
 // On beat three the lead answers the player. The second foe covers beat one.
 const slot=a.id===3?0:a.type===4||a.awake?1:2
 return a.next+(slot-barSlot(a.next)+4)%4
}
function threatAt(b){
 return units.some(a=>{
  let m=a.attack
  if(!a.team||a.hp<=0||m?.b!==hero)return false
  // Consecutive hits must be announced before the previous recovery is over.
  let step=Math.round(b-beatAt(m.land))
  return step>=0&&step<(m.repeat||1)&&Math.abs(beatTime(b-step)-m.land)<.001
 })
}
function responsePitch(b){
 return 440*2**((chord(b)+36+[0,7,12,7][barSlot(b)]-69)/12)
}
