function blast(pos,col,num){
 for(let i=0;i<num;i++){
  let a=rng()*tau,t=rng()*9+3
  bits.push({p:pos,v:[cos(a)*t,rng()*10-3,sin(a)*t],col:i%4?col:'#fff9cb',life:.17+rng()*.39,at:clock})
 }
}
function word(a,s,col){words.push({p:pt(a,2.3),at:clock,s,col})}
function burst(a,col){blast(pt(a,.21),col,12)}
function waveFx(a,m){
 let d=forward3(a.yaw)
 sparks.push({a:pt(a,1.17),b:vec(pt(a,1.17),mul(d,Math.min(16,dist(a,m.b)+3))),at:clock,c:a===hero?rose:a===echo?ice:'#ffaa32'})
}
function cameraStep(dt){
 let target=focus?.hp>0?focus:nearest(hero),d=target?dist(hero,target):4
 let ease=1-Math.exp(-dt*7.8)
 if(target&&d>.42)camYaw+=clamp(delta(bearing(hero,target)-camYaw)*ease,-4.7*dt,4.7*dt)
 camDist=mix(camDist,4.32+clamp(d*.194,0,1.96)-(hero.attack?.good?.29:0),ease)
 camAt=lerp(camAt,pt(hero),1-Math.exp(-dt*18))
 let side=side3(camYaw),dir=forward3(camYaw)
 // Slide towards a three-quarter view in a clinch so the two weapons stay readable.
 cameraArc=mix(cameraArc,.18+.94*(1-flow(d,1.35,4.8)),1-Math.exp(-dt*6.6))
 let pos=vec(vec(vec(camAt,mul(dir,-camDist*cos(cameraArc))),mul(side,camDist*sin(cameraArc))),[0,2.82+d*.057,0])
 let dest=vec(vec(camAt,mul(side,.55)),vec(mul(dir,Math.min(d*.58,3.75)),[0,1.19,0]))
 let j=kick*(impactOn?.52:.13)
 camera(vec(pos,[j*sin(clock*192),j*cos(clock*129),0]),dest,894,720,394)
}
function barAt(x,y,w,p,c,reverse=false,h=6){
 rect(x,y,w,h,'#030912cc');rect(x+(reverse?w*(1-p):0),y,w*p,h,c)
}
function combatHUD(){
 const B=rhythm(),pulse=Math.exp(-abs(B-Math.round(B))*11)
 const rival=duel?echo:focus
 rect(0,0,W,135,grad(0,135,'#030611df','#04071200'))
 rect(0,665,W,145,grad(665,H,'#03051000','#040511f9'))
 label('검객',63,46,19,white,'left',700,5)
 label(duel?'E C H O':chapters[stage],1377,46,19,white,'right',700,duel?4:2)
 barAt(62,67,342,hero.hp/hero.max,'#ff5651')
 barAt(62,80,342,hero.posture/100,'#fbc469',false,3)
 if(!duel){
  barAt(62,94,165,echo.hp/echo.max,ice,false,3)
  label('ECHO',238,95,11,ice,'left',600,2)
 }
 if(rival){
  barAt(1036,67,341,clamp(rival.hp/rival.max,0,1),duel?(echo.awake?'#ff4c31':ice):'#ffdb9a',true)
  barAt(1036,80,341,rival.posture/100,'#ffb748',true,3)
 }
 label(duel?'최종 결투':'제 '+stage+' 장    /    '+round+' · '+roster[stage].length,720,49,16,'#fff1ce','center',700,3)
 label(bpm+' BPM',720,77,12,'#efedf5','center',600,3)
 if(combo>1){
  label('× '+combo,68,159,36,'#fff4df','left',900,-1)
  label('CHAIN',71,191,11,'#ffbd79','left',700,4)
 }
 // Look one beat ahead. Gold diamonds are guard notes.
 const upcoming=Math.ceil(B),slot=barSlot(Math.floor(B+.025)),danger=threatAt(upcoming)||threatAt(Math.round(B))&&B-Math.round(B)<.15
 const pulseColor=danger?'#ffb640':'#fff4d9'
 for(let i=0;i<4;i++){
  let x=720+(i-1.5)*28,live=i===slot
  rect(x-10,672,20,live?5:3,live?pulseColor:i===0?'#edb779ad':'#d9e0ef68')
  if(live)orb(x,674,20+9*pulse,danger?'#ff992f94':'#ffdeb777')
 }
 if(B<0)label(String(Math.ceil(-B)),720,599,46+pulse*15,'#fff1d3','center',800)
 else if(danger)label('패 링',720,641,20,'#ffcd71','center',800,3)
 for(let f of [-1,1]){
  line(720+f*30,721,720+f*219,721,'#fff7dc74',1)
  for(let j=0;j<3;j++){
   let dt=j+Math.ceil(B)-B
   let x=720+f*dt*77
   g.save();g.globalAlpha=clamp((3-dt)*.7,0,1)
   const guard=threatAt(upcoming+j)
   diamond(x,721,guard?11:dt<.29?8:5,guard?'#ffb43e':dt<.29?'#fff9d7':f>0?ice:'#ff6957',guard?'#fff3bc':null)
   pop()
  }
 }
 const hot=abs(B-Math.round(B))*period<.11
 orb(720,721,45+31*pulse,hot?'#ffb250aa':'#727ea440')
 diamond(720,721,16+pulse*7,danger?'#9d3c13':'#090c18',hot||danger?pulseColor:'#eaecef')
 diamond(720,721,5+pulse*6,hot?'#fff2c9':'#adacae')
 if(clock<4.4&&stage===1)label('북소리에  좌클릭  베기     ·     금속음 다음 박에  우클릭  패링',720,774,16,'#ffecd0')
 else if(offset&&showShift>now)label('박자 보정   '+Math.round(offset*1000)+' ms',720,774,15,white)
 for(let [i,k,name] of [[0,'q','발도'],[1,'r','검기'],[2,'e',duel?'결전':'합동']]){
  let x=80+i*115,d=k==='e'?Math.max(0,100-sync):Math.max(0,hero.cd[k]-clock)
  let c=d?'#9f9dab':i===2?ice:'#fff1d6'
  diamond(x,729,18,'#0c0e1f',c)
  label(k.toUpperCase(),x,729,14,c,'center',700)
  label(d?k==='e'?Math.floor(sync)+'%':d.toFixed(1):name,x+28,730,16,c,'left',700)
 }
 label('SHIFT   회피      TAB   표적     ESC   정지',1380,732,14,'#cdd1de','right',500,1)
 if(finish>=0&&hero.hp>0&&clock-finish>.29){
  let c=duel?'':round<roster[stage].length?'다음 공세':'공명'
  label(c,720,170,29,'#fff6d1','center',700,9)
 }
}
function feedback(){
 const p=clock
 if(hero.attack?.good&&hero.attack.done&&clock-hero.attack.land<.19){
  let q=1-(clock-hero.attack.land)/.19
  g.save();g.globalAlpha=clamp(q,0,1)*.67
  for(let j=0;j<36;j++){
   let a=j*2.4,r=604+86*sin(j*67)
   line(720+cos(a)*956,408+sin(a)*560,720+cos(a)*r,408+sin(a)*r*.68,j%3?'#fff4c76e':'#ff725099',j%4?1.2:2)
  }
  pop()
 }
 bits=bits.filter(v=>p-v.at<v.life)
 for(let v of bits){
  const t=p-v.at
  let q=u=>project(vec(vec(v.p,mul(v.v,u*.74)),[0,-9*u*u,0]))
  let [x,y,z]=q(t),[a,b]=q(t*.84)
  if(z<.2)continue
  line(x,y,a,b,v.col,2*(1-t/v.life)+.3)
  if(t<.126)orb(x,y,9,v.col+'b1')
 }
 rings=rings.filter(u=>p-u.life<.33)
 for(let u of rings){
  let [x,y,z,s]=project(u.pos),q=(p-u.life)/.33
  if(z<=0)continue
  g.save();g.globalAlpha=1-q;circ(x,y,(.14+q*u.size)*s,null,u.col,4*(1-q)+.1)
  stretch(x,y,s*1.8,s*.34,u.col+'ad');stretch(x,y,s*.12,s*1.46,'#fff4dac9');pop()
 }
 sparks=sparks.filter(v=>p-v.at<.25)
 for(let v of sparks){
  let t=(p-v.at)*4,[x,y,z]=project(v.a),[a,b,h]=project(v.b)
  if(z<0||h<0)continue
  line(x,y,a,b,v.c+'7f',39*(1-t));line(x,y,a,b,'#fffbd8',8*(1-t))
 }
 for(let b of rivals(hero)){
  let [x,y,z,s]=project(pt(b,b.type===4?2.76:2.16))
  if(z<.15||x<32||x>1408){
   let f=sign(sin(bearing(hero,b)-camYaw));diamond(720+661*f,424,10,b.attack?'#ff9b41':'#ffffffab')
   continue
  }
  if(b!==focus&&dist(hero,b)<10)barAt(x-40,y+8,80,b.posture/100,'#ffb748',false,2)
  if(b===focus){diamond(x,y-14,5,'#ffecb6');line(x-10,y-18,x,y-9,'#ffecb6');line(x+10,y-18,x,y-9,'#ffecb6')}
  if(!duel)barAt(x-41,y,82,b.hp/b.max,'#ef6958',false,4)
  if(b.broken>0){label('좌클릭  일격',x,y-48,17,'#fff09e','center',800);continue}
  if(!b.attack||b.attack.done||b.attack.b!==hero)continue
  let m=b.attack,remain=Math.max(0,m.land-clock),v=remain/(m.land-m.begin)
  let color=remain<.163?'#fff9cf':'#ffa535'
  let cy=clamp(y+Math.min(s*.77,126),154,609)
  orb(x,cy,84,'#ff3c195d')
  circ(x,cy,23,null,'#130a18',5);circ(x,cy,23,null,color,2.5)
  circ(x,cy,23+54*v,null,color,3.3)
  diamond(x,cy,9,'#221329',color)
  if(remain<.17)stretch(x,cy,118,19,'#ffdd7496')
  if(b===focus)label('패링'+(m.repeat>1?' ×'+m.repeat:''),x,cy-49-38*v,16,color,'center',800,1)
 }
 words=words.filter(w=>clock-w.at<.52)
 for(let w of words){
  let t=clock-w.at,[x,y,z]=project(w.p)
  if(z<.3)continue
  g.save();g.globalAlpha=Math.min(1,(.52-t)*5)
  g.shadowColor='#160a13';g.shadowBlur=6
  label(w.s,x,clamp(y-57-96*t,115,525),22+6*Math.exp(-22*t),w.col,'center',900,2);pop()
 }
}
function battleView(dt){
 let beat=rhythm(),pulse=Math.exp(-abs(beat-Math.round(beat))*10)
 cameraStep(dt);scenery(stage,pulse,camYaw)
 armTrace=armTrace.filter(t=>clock-t.at<.144)
 for(let a of units){
  if(a===echo&&!duel&&a.hp>0){
   const [x,y,z,s]=project(pt(a,1.1)),[hx,hy,hz]=project(pt(hero,1.1))
   if(z<hz-.42&&abs(x-hx)<.78*s&&abs(y-hy)<1.22*s)continue
  }
  if(a.hp<=0&&clock-a.lost>.76)continue
  lit=a.hit>0?1.8:1
  fighter(a,a.hp<=0?{kneel:1,bow:.64,dead:true}:{});lit=1
 }
 showTrails();flush();atmosphere(stage,pulse)
 if(duel&&echo.awake){
  const [x,y,z,s]=project(pt(echo,1.4))
  if(z>.2)orb(x,y,s*(.53+pulse*.19),'#ff301296')
  rect(0,0,W,H,grad(0,H,'#a51a2525','#36020300','#94091628'))
 }
 if(flash3>0)rect(0,0,W,H,'rgba(198,0,19,'+flash3+')')
 feedback();combatHUD()
}
