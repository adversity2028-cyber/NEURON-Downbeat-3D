// Wordless short scenes run on the same character rigs. Wrist inserts are hand drawn.
function cut(id){
 finishTransition(true);save();duel=false;resetFight();change(id);armTrace=[];storyCue=0
}
function glowBeat(a,f){
 let p=pt(a,1.29),[x,y,,s]=project(p)
 orb(x,y,s*(.22+.17*f),'#ff472af0')
 circ(x,y,6+4*f,'#fff4da')
}
function film(){
 let t=timer,m=mode,s=shotFor(m),k=s.key
 let insert=m==='bond'&&t>=2.81&&t<6.09?'human':m==='bond'&&t>=6.98&&t<8.83?'self':
  m==='window'&&t>=2.74&&t<5.89?'palm':m==='rain'&&t>=1.62&&t<3.65?'grip':m==='farewell'&&t>=4.08&&t<7.19?'silent':''
 if(insert){
  flush()
  if(insert==='palm')palmShot(t-2.74)
  else wristShot(t-({human:2.81,self:6.98,grip:1.62,silent:4.08})[insert],insert)
 }else{
  let h={bare:true},r={bare:true},gap=.78,focusY=1.06,zoom=4.1
  let recoil=flow(t,8.91,9.37)
  if(m==='mirror'){
   for(let [p,d] of [[h,0],[r,.63]]){
    let u=t-d;p.sit=flow(u,.25,.73)
    p.tilt=.44*segment(u,.98,1.68,3.52,4.6)
    p.hand=lerp([.3,.93,.23],[p===h?.2:-.2,1.5,.769],flow(u,3.83,4.85))
   }
   gap=.74;zoom=4.16-.95*flow(t,2,5)
  }else if(m==='window'){
   gap=.86;zoom=3.66
   for(let [p,d] of [[h,0],[r,.61]]){
    let u=t-d,open=flow(u,1.71,2.53),touch=flow(u,5.63,6.57)
    p.tilt=-.18+.23*flow(u,6.91,7.9)
    p.hand=lerp(lerp([.074,1.32+.079*sin(t*22),.42],[.09,1.17,.76],open),[.084,1.34,.235],touch)
    p.other=lerp([-.052,1.32-.071*sin(t*22),.42],[-.32,1,.063],open)
   }
  }else if(m==='rain'){
   gap=1.13-.4*flow(t,.41,1.39)+1.32*recoil
   let f=flow(t,.34,1.55)*(1-recoil)
   let power=segment(t,4.43,7.89,8.9,9.55)
   h.bow=-.34*power;h.kneel=.48*power;r.bow=.22*power
   h.hand=lerp([.3,1.04,.19],[.18,1.19+.16*power,.762],f)
   r.hand=lerp([.3,1.04,.19],[-.17,1.23,.735],f)
   zoom=4.19-.82*power+1.63*recoil
   h.tilt=-.34*power
  }else{
   let end=m==='farewell',fall=flow(t,end?.17:.62,end?.93:1.14),step=flow(t,end?1.24:.72,end?2.76:1.89)
   let bow=flow(t,end?2.76:1.81,end?3.59:2.47),grab=flow(t,end?3.28:2.19,end?4.1:2.79)
   let hurt=end?r:h,other=end?h:r
   let back=end?0:flow(t,6.04,6.9)
   hurt.kneel=fall;hurt.bow=.58*fall-(end?0:.28*flow(t,8.84,9.94));hurt.tilt=-.36*fall
   hurt.hand=[end?-.14:.14,.86,.688];hurt.dead=end&&t>.79
   other.kneel=bow;other.bow=.31*bow;other.tilt=-.24*bow
   other.hand=lerp(lerp([.37,.96,.14],[end?.15:-.15,.943,.7],grab),[.05,1.27,.248],back)
   other.walk=segment(t,end?1.24:.72,end?1.4:.92,end?2.59:1.72,end?2.77:1.89)
   gap=1.65-.954*step;focusY=1-.25*fall;zoom=4.96-1.83*step
  }
  hero.x=-gap;echo.x=gap;hero.z=echo.z=0;hero.yaw=1.68;echo.yaw=-1.68
  hero.stride=echo.stride=t*16
  camera([.21*sin(t*.62),1.24,zoom],[0,focusY,0],968)
  scenery(k)
  if(m==='mirror')box([0,.562,0],6,.14,.42,0x422135)
  fighter(hero,h);fighter(echo,r);flush();atmosphere(k)
  if(m==='mirror'){
   let a=flow(t,1.65,5.23),x=859-144*a,y=152+219*a
   orb(x,y,segment(t,1.63,2.21,6.42,7.49)*54+.05,'#ffc148ad')
   if(t>1.9)diamond(x,y,4,white)
  }
  if(m==='bond'&&t>.46&&t<.88)stretch(425,405,324,19,'#ff6235ce')
  if(m==='window'){
   let [x,y]=project(hero.neck)
   for(let j=0;j<8;j++)stretch(x+38+8*j,y-2*j,14+j*3,7+j,'#efffff35')
   filmRain(t,.49)
  }
  if(m==='rain'){
   let f=segment(t,3.51,7.92,8.91,9.31)
   if(f<.77)glowBeat(hero,abs(sin((t-2.42)*pi/.82)))
   if(f>.16)glowBeat(echo,f)
   if(t>3.58&&t<8.91)for(let j=0;j<11;j++){
    let v=(t*1.46+j/11)%1,[x,y]=project(lerp(pt(hero,1.18),pt(echo,1.22),v))
    orb(x,y+11*sin(v*tau),26,'#ff461de2')
   }
   if(t>=8.91&&t<9.05&&impactOn){rect(0,0,W,H,jet);path('M0 770L715 379 1440 0 724 420Z',white)}
   filmRain(t,.73)
  }
 }
 const alpha=Math.max(1-flow(t,0,.29),flow(t,s.length-(m==='farewell'?1.45:.46),s.length-.04))
 rect(0,0,W,H,'rgba(3,4,9,'+alpha+')')
 rect(0,0,W,78,'#030409');rect(0,732,W,78,'#030409')
}
function wakeRoom(){
 let t=timer
 camera([0,1.51,4.55],[0,.95,0],967)
 scenery(2)
 hero.x=-.9;hero.z=echo.z=0;echo.x=.91;hero.yaw=1.72;echo.yaw=-1.92
 let u=mode==='room'?0:flow(t,.16,1.57)
 fighter(hero,{bare:true,hand:[.09,1.23,.78]});fighter(echo,{bare:true,dead:u<.42,kneel:1-u})
 flush()
 rect(0,0,W,H,'rgba(1,6,23,'+(.81-u*.67)+')')
 orb(720,355,55+u*222,'#60e6ff80');circ(720,355,19,null,ice,3,-1.06,4.23);line(720,330,720,356,ice,3)
 if(mode==='room')label('E     전원 켜기',720,656,20,white,'center',700,4)
 if(mode==='wake')rect(0,0,W,H,'rgba(0,0,0,'+flow(t,1.33,1.87)+')')
}
