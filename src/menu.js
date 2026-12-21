function option(id,x,y,w,text,n,primary=false){
 button(id,x,y,w,50,h=>{
  if(h||primary){
   path('M'+(-w/2-6)+' -21H'+(w/2+11)+'L'+(w/2-8)+' 21H'+(-w/2-17)+'Z',h?'#ff5538':'#f2ebdb')
  }
  let c=h||primary?'#090e1b':'#fff2dc'
  if(n)label(n,-w/2+11,0,13,c,'left',700,1)
  label(text,n?-w/2+56:0,0,19,c,n?'left':'center',700,3)
  if(n)label('↗',w/2-32,0,16,c)
 })
}
function title(){
 camera([-.17+sin(now*.32)*.75,1.23,4.27],[0,1.14,0],1160,1004,433)
 scenery(0,.5+.5*sin(now*3))
 const a=body(0,-.51,.38),b=body(1,.53,-.26)
 a.yaw=-2.29;b.yaw=2.11
 fighter(b);fighter(a);flush();atmosphere(0)
 rect(0,0,W,H,stops(g.createLinearGradient(0,0,1060,0),'#040613fc','#070917dd','#050a1300'))
 rect(0,0,W,136,grad(0,136,'#030410a6','#00001100'))
 rect(0,644,W,166,grad(644,H,'#00001100','#000111c9'))
 label('공   명',109,99,24,'#ffe5c2','left',800,3)
 line(213,99,309,99,'#ff7656',1.7)
 label('DOWNBEAT',329,98,14,'#ffd1af','left',600,6)
 logo()
 label('두 개의 뇌, 하나의 심장',109,351,18,'#e7e2e4','left',500,5)
 const opts=[['play','게임 시작'],['boss','AI와 결투'],['map','장 선택'],['movie','이야기 보기'],['help','조작법']]
 opts.forEach(([k,s],i)=>option(k,247,446+i*57,272,s,'0'+(i+1),i===0&&!(mx<392&&my>473&&my<705)))
 label('3D   /   RHYTHM   ACTION',1296,755,12,'#ece0d2','right',600,4)
 util()
}
function pane(){
 rect(0,0,W,H,'#040812ec')
 const name=({help:'조작법',map:'장 선택',pause:'일시 정지',end:'공 명',dead:'맥박이 멎었다'})[mode]
 label(name,720,143,36,'#fff1db','center',800,5)
 if(mode==='help'){
  let list=[['W A S D','이동  ·  X를 누르며 걷기'],['좌클릭','북소리에 맞춰 베기  /  자세 붕괴 시 일격'],['우클릭','금속음 다음 박에 패링'],['Shift 또는 Space','이동 방향으로 회피'],['Tab','다른 적에 고정'],['Q  /  R','발도 돌진  /  원거리 검기'],['E','공명 100%에서 합동기 또는 결전기'],['[  /  ]','박자 판정 10 ms씩 보정'],['V  /  M','순간 흑백 연출  /  소리'],['Esc  /  F','일시 정지  /  전체 화면']]
  for(let i=0;i<list.length;i++){
   let x=i<5?153:751,y=260+i%5*62
   label(list[i][0],x,y,17,ice,'left',700);label(list[i][1],x+157,y,17,white,'left')
   line(x,y+27,x+517,y+27,'#857d765c',1)
  }
  label('아래 마름모가 가운데서 만날 때 베기   ·   적의 자세 게이지를 채운 다음 가까이서 좌클릭',720,594,17,'#ffdea2')
  option('back',720,688,217,'돌아가기','',true)
 }else if(mode==='map'){
  for(let i=1;i<=7;i++)option('s'+i,720,189+i*55,373,chapters[i],'0'+i)
  option('home',720,679,196,'돌아가기')
 }else if(mode==='pause'){
  option('resume',720,277,244,'계속하기','',true)
  option('retry',720,345,232,shotFor(previous)?'장면 다시 보기':'다시 시작')
  option('help',720,411,232,'조작법')
  option('home',720,477,232,'처음으로')
  label(screening?'← 이전 장면     → 다음 장면     E 건너뛰기':'전투 학습  '+brain.n+'회    /    박자 보정  '+Math.round(offset*1000)+' ms',720,593,17,'#f4dac4')
  if(!disk)label('이 브라우저에서는 기록이 저장되지 않습니다',720,643,15,rose)
 }else{
  if(mode==='dead')label('최고 연속  '+record+'    ·    '+chapters[stage],720,287,19,'#efba7a')
  else {diamond(705,321,8,white);diamond(735,321,8,'#55596b')}
  option(mode==='dead'?'retry':'movie',720,447,252,mode==='dead'?'다시 도전':'이야기 다시 보기','',true)
  option('home',720,514,231,'처음으로')
 }
 util()
}

function logo(){
tx(136,171,.99,1.12);g.transform(1,0,-.205,1,0,0)
 const n='M0 117V0H24L54 63V0H76V117H53L22 53V117Z'
 const glyphs=[n,'M0 117V0H75L70 22H25V47H65L61 68H25V95H72L66 117Z',
 'M0 0H25V95H51V0H76V99L59 117H16L0 101Z',
 'M0 0H62L78 16V54L62 70 83 117H54L36 74H25V117H0Z M25 22V52H52V22Z',
 'M0 16L16 0H61L78 17V100L61 117H17L0 100Z M25 22V95H53V22Z',n]
 for(let i=0;i<6;i++){
  tx(i*87,0);g.fillStyle=white;g.fill(new Path2D(glyphs[i]),'evenodd');pop()
 }
 path('M-26 102L569 20 75 94Z',jet)
 line(-21,107,553,22,'#aaaaaa',.71)
 for(let i=0;i<80;i++){
  let x=(i*149)%510
  line(x,((i*83)%117),x+3+i%21,((i*83)%117)-.65,'#07080954',.83)
 }
 pop()
 tx(668,169,1,1,-.029)
 rect(0,0,39,72,carmine);rect(3,3,33,66,'#251110')
 rect(4,4,31,64,carmine)
 label('共',19,20,24,jet,'center',900);label('鳴',19,50,24,jet,'center',900);pop()
 
}
