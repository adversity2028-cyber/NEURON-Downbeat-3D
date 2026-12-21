// Compact Double DQN. One hidden layer, replay, Huber loss and a periodically frozen target.
const IN=18,HN=40,OUT=8,B=IN*HN,C=B+HN,D=C+HN*OUT,N=D+OUT
let rng=Math.random
const clamp=(x,l,h)=>Math.max(l,Math.min(h,x)),sign=x=>x<0?-1:1
function best(q){let j=0;for(let i=1;i<OUT;i++)if(q[i]>q[j])j=i;return j}
function forward(w,x,h,q){
 for(let i=0,k=0;i<HN;i++){
  let v=w[B+i];for(let j=0;j<IN;j++)v+=x[j]*w[k++]
  h[i]=Math.tanh(v)
 }
 for(let i=0,k=C;i<OUT;i++){
  let v=w[D+i];for(let j=0;j<HN;j++)v+=h[j]*w[k++]
  q[i]=v
 }
 return q
}
class Brain{
 constructor(data,training=false){
  this.w=new Float32Array(data?.w||Array.from({length:N},()=>rng()*.32-.16))
  this.target=this.w.slice();this.replay=[];this.n=data?.n||0;this.round=0;this.training=training
  this.h=new Float32Array(HN);this.q=new Float32Array(OUT)
  this.freq=data?.freq||[1,1,1];this.prev=[];this.stats=data?.stats||[0,0,0,0,0,0,0,0,0]
 }
 export(){return {w:Array.from(this.w),n:this.n,freq:this.freq,stats:this.stats}}
 observe(kind){
  if(this.prev.length)this.stats[this.prev.at(-1)*3+kind]++
  this.prev=[kind];this.freq[kind]++
 }
 choose(x,epsilon,duel,valid=null){
  if(rng()<epsilon)return valid?valid[Math.floor(rng()*valid.length)]:Math.floor(rng()*OUT)
  let q=forward(this.w,x,this.h,this.q)
  if(duel&&this.prev.length&&x[0]<.58){
   const p=this.prev[0]*3,s=this.stats,tot=s[p]+s[p+1]+s[p+2]+6
   // Counter repeated strikes, dashes and jumps, respectively.
   q[4]+=x[9]*1.7*s[p]/tot;q[3]+=x[8]*1.4*s[p+1]/tot;q[6]+=1.25*s[p+2]/tot
  }
  if(valid)return valid.reduce((v,i)=>q[i]>q[v]?i:v)
  return best(q)
 }
 learn(x,a,r,y,done){
  this.n++; if(this.replay.length<2048)this.replay.push([x,a,r,y,done]);else this.replay[this.n%2048]=[x,a,r,y,done]
  let {w,h,q,target,replay}=this
  for(let k=0;k<(this.training?5:12);k++){
   let [u,b,reward,v,end]=k?replay[Math.floor(rng()*replay.length)]:[x,a,r,y,done]
   if(!end){
    let next=best(forward(w,v,h,q))
    reward+=.89*forward(target,v,h,q)[next]
   }
   let diff=reward-forward(w,u,h,q)[b]
   let step=clamp(diff,-1,1)*(this.training?.0016:.00036)
   w[D+b]+=step
   for(let i=0,t=0;i<HN;i++){
    let idx=C+b*HN+i,dg=step*w[idx]*(1-h[i]*h[i])
    w[idx]+=step*h[i];w[B+i]+=dg
    for(let j=0;j<IN;j++)w[t++]+=dg*u[j]
   }
  }
  if(++this.round%200===0)target.set(w)
 }
}

