let mode='title',previous='',hover='',muted=false,buttons=[],mx=0,my=0
function button(key,x,y,w,h,draw){
 let over=Math.abs(mx-x)<w/2&&Math.abs(my-y)<h/2
 buttons.push({key,x,y,w,h});if(over)hover=key
 tx(x,y);draw(over);pop()
}
function util(){
 button('sound',65,756,62,55,h=>{
  let c=h?ice:white
  path('M-16 -5H-9L-1 -12V12L-9 5H-16Z',null,c,2)
  if(muted)path('M4 -5L15 6M15 -5L4 6',null,c,2)
  else for(let i of [10,16])circ(-2,0,i,null,c,2,-.78,.78)
 })
 button('full',1375,756,62,55,h=>path('M-14 -3V-11H-6 M6 -11H14V-3 M14 3V11H6 M-6 11H-14V3',null,h?ice:white,2))
}
