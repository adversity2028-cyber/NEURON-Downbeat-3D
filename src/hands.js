// Matched inserts. The forearm runs in from the left. Two fingertips meet its radial edge at (0,0).
// Only the last shot reverses the camera. All coordinates are drawn directly in the game.
function insertPlate(warm){
 rect(0,0,W,H,grad(42,730,'#050820',warm?'#321535':'#141c44','#050617'))
 for(let i=0;i<73;i++){
  let x=(i*413)%1486,y=100+(i*311)%645,r=13+(i*53)%67
  let color=i%4===0?'#ff7653':i%3?'#6486ef':'#54d6ff'
  orb(x,y,r,color+'20')
  if(i%6===0)stretch(x,y,4,r*4,color+'16')
 }
 stretch(680,460,740,436,warm?'#da434638':'#1e62c52e')
 for(let i=0;i<69;i++)line(265+i*23,719,597+i*23,62,'#7288ee09')
}
function openWrist(cpu,cracked=false){
 const e=cpu?'#172044':'#3e1e38',base=cpu?'#88a3c6':'#cf7658',lit=cpu?'#e0f3ff':'#ffc99d'
 // Far thumb, curled little finger and palm plane.
 path('M126 12L153 -9 228 -77Q258 -91 272 -69L242 -38 224 33Z',base,e,4)
 path('M156 4L239 -74Q256 -80 264 -70L211 -21Z',lit)
 path('M187 47L361 -49Q403 -71 412 -43L340 12 221 86Z',base,e,4)
 path('M224 14L351 -43Q390 -57 404 -43L322 5Z',lit)
 const edge='M-871 20L-367 4 -140 3Q-32 1 26 0L137 4Q184 -10 238 3L311 -5 384 -44Q418 -57 428 -33L390 -3 446 -22Q473 -24 477 -5L406 42 352 71 285 97 136 134 35 129 -103 133 -804 289Z'
 path(edge,base,e,4.5)
 path('M-792 24L-137 6 41 4 139 8Q192 -7 236 6L312 -1 390 -43Q414 -51 423 -34L352 13 334 16 310 26 178 56 134 103 88 95 23 61 -20 64 -123 87 -492 104Z',lit)
 path('M341 34L399 1 448 -18Q465 -19 473 -6L401 34 309 62Z',lit)
 path('M-312 159L-68 94 42 109 87 96 133 108 269 70 368 49 286 95 137 132 15 124 -112 131Z',cpu?'#405889':'#904458')
 path('M265 32L333 21 392 -4M284 70L364 45 389 38M313 -2L339 3M361 9L369 21',null,e,2.8)
 if(cpu){
  path('M-180 2L-124 2 -100 36 -100 120 -169 144Z',jet,'#a3cef1',3)
  path('M-140 7L-113 36 -113 111 -138 128Z',cracked?'#2b3f5b':ice)
  path('M-41 4L-16 10 53 9 77 21 87 91 59 119 0 114 -42 77Z','#b0c8e3','#3f577d',3)
  path('M-34 8L45 11 69 22 52 34 -11 38Z','#e9f9ff')
  path('M91 1L113 14 133 105 142 121M155 9L205 50 263 72 306 56M244 2L267 29 296 15M378 7L392 34M411 -1L424 24',null,e,4)
  circ(191,69,25,jet,'#b1e9ff',4);circ(191,69,12,cracked?'#323340':ice)
  circ(32,85,16,jet,'#507290',3);circ(32,85,7,cracked?'#31334c':ice)
  for(let i=0;i<4;i++)line(-88+i*16,22,-79+i*16,73,e,6)
  if(cracked){
   path('M-57 2L-35 32 -48 56 4 91 -17 129M-48 56L-62 71 -79 69M163 6L194 22 185 35 212 46 207 70M4 91L0 72 13 61',null,ink,3)
   path('M-38 31L-52 56 0 92M165 8L192 22',null,white,1.4)
  }
 }else{
  path('M45 7Q89 29 83 99M101 31L114 81M163 20Q190 59 231 67M248 52L306 34M275 75L332 52',null,'#a84d43',2.4)
  path('M-64 25Q-4 14 69 29L-4 39ZM-77 110L67 97 42 111Z','#ffe4b1aa')
  for(let i=0;i<11;i++)line(-19+i*8,93-i*.5,-30+i*8,101-i*.5,'#974446',1.3)
  path('M-164 10L-84 0 -61 22 -69 128 -145 147Z','#2d1122')
  for(let i=0;i<3;i++){
   tx(-138+i*18,1)
   path('M-16 -2Q4 66 -12 140L4 138Q21 73 0 -2Z',i===1?'#ac182e':'#ef333e',e,2.8)
   path('M-11 5Q-3 31 -4 61',null,'#ffad75',2.6);pop()
  }
  path('M-134 95L-119 83 -99 103 -116 126 -142 109Z','#ffca77',e,3)
  path('M-116 112Q-95 155 -198 205L-184 172 -224 182Q-155 164 -129 111Z','#e23441',e,3)
 }
 path('M-883 -13L-405 -4 -317 -36 -208 -15 -172 -33 -153 5 -183 102 -163 165 -271 207 -279 238 -374 225 -511 319 -910 518Z',cpu?'#37476c':'#130f26','#05091a',5)
 path('M-857 -5L-406 -4 -319 -31 -206 -11 -256 43 -380 28 -701 107Z',cpu?'#91afd2':'#393151')
 path('M-484 190L-196 43 -342 156 -218 119 -306 189 -611 285Z',cpu?'#19284c':'#090a18')
 path('M-390 -7L-288 41 -265 175 -294 214M-222 -2L-184 18 -209 128 -187 163',null,cpu?'#bed8f9':'#806477',5)
 for(let j=0;j<8;j++)line(-346+12*j,115-j*5,-372+12*j,158-j*5,'#a0aadb70',2)
 line(-848,-13,-404,-4,'#bea5c9',3)
}
function sampleHand(cpu,hold){
 const e=cpu?'#111a36':'#431835',skin=cpu?'#97aecc':'#bb684f',lit=cpu?'#edfcff':'#ffcc98'
 // Sleeve and glove. The back two fingers fold in, the index pair extend to the wrist.
 path('M108 -223L303 -289 430 -392 648 -459 967 -625 1041 -211 534 -154 349 -109 231 -61Z',cpu?'#587398':'#161329',e,5)
 path('M199 -245L451 -390 691 -459 549 -375 379 -264 296 -231Z',cpu?'#abc9e5':'#453556')
 path('M388 -273L839 -421 669 -310 903 -319 484 -161 356 -124Z',cpu?'#34446c':'#080820')
 path('M288 -286L327 -304 403 -143 327 -107 268 -201Z',jet,'#8490a6',4)
 for(let i=0;i<5;i++)line(295+i*7,-281-i*4,361+i*6,-141-i*5,i===2?(cpu?ice:rose):'#606384',3)
 path('M101 -137L38 -67 102 -43 118 -20Q127 -9 141 -24L144 -52 158 -38Q184 -20 190 -46L192 -79 223 -107 156 -152Z',skin,e,4)
 path('M96 -95L129 -76 144 -51M128 -115L175 -84 188 -47',null,e,4)
 path('M109 -123L49 -66 32 -9Q23 6 10 0L1 -9 5 -52 43 -125 101 -181Z',skin,e,4)
 path('M52 -78L25 -8 12 -5 16 -47 53 -101Z',lit)
 let silhouette='M305 -293L184 -240 92 -224 6 -161 -55 -67 -63 -22Q-61 1 -42 1L-31 -1 -9 -54 59 -111 125 -110 182 -72 232 -63 274 -102 348 -124Z'
 path(silhouette,skin,e,4.2)
 path('M303 -289L189 -233 93 -220 11 -158 -50 -64 -58 -19 -48 -15 -23 -64 51 -134 105 -152 172 -144 215 -117 276 -143 319 -181Z',lit)
 path('M-47 -72L-7 -59M-58 -30L-27 -21M8 -43L48 -31M13 -152L56 -109M64 -185L121 -149',null,cpu?e:'#894034',2.7)
 if(cpu){
  path('M-23 -110L7 -152 46 -110 11 -79Z',jet,e,2.7)
  path('M-17 -109L12 -143 39 -111 9 -87Z','#9bb6d2')
  line(-55,-45,-28,-36,ice,4);line(10,-23,34,-18,ice,4)
  path('M72 -195L99 -217 171 -230 210 -207 175 -156 108 -158Z','#536f97',e,3)
  path('M81 -193L101 -212 163 -226 147 -202 102 -189Z','#c4edff')
  circ(206,-156,34,jet,'#829cc6',5);circ(206,-156,20,null,ice,4);circ(206,-156,9,'#cdffff')
  path('M229 -238L271 -199 302 -136M223 -216L253 -186 269 -135M140 -83L182 -118',null,e,3.6)
  if(hold){
   // The folded digits close over the forearm rather than resting lightly.
   for(let i=0;i<2;i++){
    tx(91+i*48,-42+i*7,1,1,-.13+i*.08)
    path('M-16 -7L16 -11 28 87 8 144Q-5 162 -20 140L-15 86Z',skin,e,4)
    path('M-10 2L10 -6 16 43 -10 50Z',lit)
    line(-13,71,23,62,jet,7);line(-13,80,23,71,ice,3)
    pop()
   }
  }
 }else{
  path('M-55 -16L-49 -33 -33 -26 -40 -11Q-51 -7 -55 -16ZM8 -8L13 -26 25 -21 22 -7Z','#ffe6cc','#a85b52',1.5)
  path('M33 -122L52 -149M111 -175L128 -166M155 -147L212 -142',null,'#a35a4d',2.5)
  path('M261 -269Q288 -230 305 -115L327 -119Q320 -216 281 -281Z',rose,e,3)
  path('M235 -251L270 -200 283 -105',null,'#ac2435',8)
 }
}
function wristShot(t,which){
 let lost=which==='silent',self=which==='self',grip=which==='grip'
 let down=flow(t,.02,grip?.42:.63),press=flow(t,1.16,1.42)
 const phase=grip?(t-.8)/.82:(t-.68)/.85
 const alive=!lost&&!self&&phase>=0
 let u=phase-Math.floor(phase)
 let beat=alive?Math.exp(-u*8)+.4*Math.exp(-Math.abs(u-.21)*19):0
 insertPlate(!self&&!lost)
 const z=1.05+.055*flow(t,0,2.6)
 tx(lost?792:648,434,z*(lost?-1:1),z,-.079)
 openWrist(lost||self,lost)
 let y=-161*(1-down)+2*beat
 tx(38*(1-down)+(lost?5*(1-press):0),y,1,1,-.083*(1-down))
 sampleHand(!lost,grip&&t>.49)
 pop()
 if(alive){
  orb(-17,1,97+144*beat,'#ff2529bb');orb(-17,1,28+27*beat,'#ffedafdc')
  circ(-17,0,18+143*u,null,'rgba(255,187,121,'+(1-u)+')',3.3)
  circ(-17,0,22+204*u,null,'rgba(255,142,123,'+(1-u)*.45+')',1.9)
  g.save();g.globalAlpha=.34+.66*beat
  path('M-285 0H-92L-58 -5 -49 0 -28 0 -15 -23 -1 43 13 -58 29 7 59 0H235',null,'#ffe6bd',3)
  pop()
 }else if(self&&t>.71){
  let v=segment(t,.71,.87,1.25,1.82)
  g.save();g.globalAlpha=v
  stretch(-12,0,204,22,'#54feffbb');line(-173,0,147,0,ice,2.5);pop()
 }
 pop()
 if(lost){
  // A last speck of coolant slides off. Nothing answers the hand.
  const q=flow(t,.16,2.28)
  circ(687-12*q,393+44*q,3,'#d7fdff')
 }
}
function palmShot(t){
 insertPlate(false)
 for(let i of [0,1]){
  const f=i?-1:1
  tx(i?1015:425,423,f*.53,.53,.04*f)
  openWrist(!!i)
  // Both drops splash. The metal does not give off warmth.
  let dt=t-(i?2.10:.82),x=216,y=dt<0?-Math.min(1020,dt*dt*840):0
  if(dt<0){orb(x,y,43,'#80ddff98');line(x,y,x+2,y-54,'#beffffc2',4);circ(x,y,10,white)}
  else{
   let k=clamp(dt/.66,0,1)
   g.save();g.globalAlpha=1-k
   tx(x,0,1,.18);circ(0,0,k*149,null,'#c4faff',6);pop()
   for(let j=0;j<9;j++)circ(x+(j-4)*29*k,Math.min(0,(k*k-k)*470-(j%3)*10),6-j*.32,white)
   pop()
   if(!i){orb(x,20,116,'#ff6549b3');circ(x,1,10,'#fff8e6');stretch(x,2,44,5,'#ecf7ff')}
   else{
    const r=clamp(dt/.75,0,1)
    circ(x-103*r,7+93*r,9,'#85d8ff')
    line(121,97,112,139,'#bffbff47',4)
   }
  }
  pop()
 }
 filmRain(t,.28)
}
