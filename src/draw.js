const canvas=document.querySelector('#front')
let g=canvas.getContext('2d'),pi=Math.PI,tau=pi*2,white='#f9faf8',ice='#54f7ff',rose='#ff3532',ink='#090a0b',now=0
function rect(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
function path(d,c,s,l=1){let p=new Path2D(d);if(c){g.fillStyle=c;g.fill(p)}if(s){g.strokeStyle=s;g.lineWidth=l;g.stroke(p)}}
function line(x,y,X,Y,c,l=1){g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.lineWidth=l;g.strokeStyle=c;g.stroke()}
function circ(x,y,r,c,s,l=1,a=0,b=tau){
 g.beginPath();g.arc(x,y,r,a,b)
 if(c){g.fillStyle=c;g.fill()}if(s){g.strokeStyle=s;g.lineWidth=l;g.stroke()}
}
function diamond(x,y,w,c,s){path('M'+x+' '+(y-w)+'l'+w+' '+w+' -'+w+' '+w+' -'+w+' -'+w+'Z',c,s)}
function stops(gr,...colors){colors.forEach((v,i)=>gr.addColorStop(i/(colors.length-1),v));return gr}
function grad(y,end,...c){return stops(g.createLinearGradient(0,y,0,end),...c)}
function orb(x,y,r,c){circ(x,y,r,stops(g.createRadialGradient(x,y,0,x,y,r),c,c.slice(0,7)+'00'))}
function stretch(x,y,w,h,c){g.save();g.translate(x,y);g.scale(w,h);orb(0,0,1,c);g.restore()}
function tx(x,y,s=1,v=s,rot=0){g.save();g.translate(x,y);g.scale(s,v);if(rot)g.rotate(rot)}
function pop(){g.restore()}
function label(str,x,y,size,c=white,align='center',weight=500,spacing=0){
 g.textAlign=align;g.textBaseline='middle';g.fillStyle=c;g.font=weight+' '+size+'px "Malgun Gothic","Apple SD Gothic Neo",Arial,sans-serif'
 g.letterSpacing=spacing+'px';g.fillText(str,x,y);g.letterSpacing='0px'
}
let skySeed=321
function rand(n=1){skySeed=(Math.imul(skySeed,1664525)+1013904223)>>>0;return n*skySeed/4294967296}

// Layered city on ink wash. Static hatching, windows, grain are drawn once per act.
const carmine='#ef3024',jet='#050608',steel='#919698'

